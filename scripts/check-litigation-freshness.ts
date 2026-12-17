/**
 * Litigation tracker freshness monitor.
 *
 * Daily GitHub Actions job (.github/workflows/litigation-freshness.yml):
 *   1. SCOTUS pending cases — fetch the docket page, alert when the latest
 *      docket entry is newer than the baseline (the last entry the tracker
 *      data reflects). Catches status moves like SCHEDULED FOR ARGUMENT →
 *      Argued → DECIDED.
 *   2. Colorado federal dockets — fetch each CourtListener docket page with
 *      ?order_by=desc (latest entry first), alert when the latest entry is
 *      newer than the baseline.
 *   3. New case discovery — CourtListener API search for "second amendment"
 *      colorado (type=r, federal dockets), filtered to Colorado federal
 *      courts, compared against the known case list; alert on anything new.
 *
 * Monitoring only: writes no data file, commits nothing. A detected change →
 * exit 1 (the workflow opens a GitHub issue). The BASELINES below are the last
 * docket entry each tracker file reflects — when you update
 * src/lib/data/fallback.ts or src/lib/data/national-cases.ts, update the
 * matching baseline in the SAME commit (same discipline as the CORA monitor's
 * `expected` figures).
 *
 * Known limitations (by design, per the 2026-12-17 design spec):
 *   - Langston v. Humphreys (CO state court) is NOT checked — state dockets
 *     are not machine-readable.
 *   - New SCOTUS cases are NOT discovered — SCOTUS has no search API.
 *   - Comparison is date-granular: a docket entry added on the same day as
 *     the baseline is not flagged (rare; upgrade to entry-number comparison
 *     if it ever matters).
 *   - Discovery search covers district-level RECAP dockets; appellate-only
 *     cases (e.g. a 10th Cir. appeal with no district docket in RECAP) may
 *     not surface.
 *
 * Run: npx tsx scripts/check-litigation-freshness.ts
 * Env: COURTTLISTENER_API_TOKEN — required for the discovery check; the job
 *      exits 1 without it (a monitor that cannot search is not a pass).
 */

const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
const TIMEOUT_MS = 30_000;

// ---------------------------------------------------------------------------
// Monitored cases + baselines (keep in sync with the tracker data files)
// ---------------------------------------------------------------------------

/** Pending SCOTUS cases. Baseline = last docket entry the tracker reflects. */
const SCOTUS_CASES = [
  {
    id: "khaya-v-cook-county",
    title: "Khaya v. Cook County (No. 25-238)",
    docketUrl: "https://www.supremecourt.gov/docket/docketfiles/html/public/25-238.html",
    // national-cases.ts source comment cites "Sep 04 2026 — SET FOR ARGUMENT"
    // as the latest entry it reflects.
    baseline: "Sep 04 2026",
  },
];

/** Colorado federal cases. Docket URLs mirror src/lib/data/fallback.ts docket_url. */
const CO_CASES = [
  {
    id: "garcia-v-polis",
    title: "Garcia v. Polis",
    docketUrl: "https://www.courtlistener.com/docket/67846039/rocky-mountain-gun-owners-v-polis/",
    // fallback.ts timeline ends "2023-11 Preliminary injunction denied; appeal
    // to 10th Circuit" — the tracker reflects nothing after Nov 2023.
    baseline: "Nov 30, 2023",
  },
  {
    id: "del-toro-v-polis",
    title: "Del Toro v. Polis",
    docketUrl: "https://www.courtlistener.com/docket/71251750/del-toro-v-polis/",
    // fallback.ts says "Motion practice ongoing — check CourtListener / PACER"
    // and pins no entry; baseline = latest entry as of script creation
    // (2026-12-17). The monitor watches for entries after this date.
    baseline: "Dec 4, 2026",
  },
  {
    id: "doj-v-denver",
    title: "DOJ v. Denver & Colorado",
    docketUrl: "https://www.courtlistener.com/docket/73295484/united-states-v-city-and-county-of-denver-colorado/",
    // fallback.ts timeline ends "2026-10-30 Consolidated into 1:26-cv-01929"
    // — the tracker reflects the Oct 30, 2026 consolidation order.
    baseline: "Oct 30, 2026",
  },
];

/**
 * Cases the tracker already knows about, for the discovery comparison.
 * Docket numbers + case names, normalized at compare time. NAGR v. Polis is
 * deliberately NOT here — it is the example of a case the monitor should flag.
 */
const KNOWN_CASES: { docket: string; names: string[] }[] = [
  { docket: "1:23-cv-02563", names: ["garcia v polis", "rocky mountain gun owners v polis"] },
  { docket: "1:25-cv-02725", names: ["del toro v polis"] },
  { docket: "1:26-cv-01929", names: ["united states v city and county of denver colorado", "doj v denver"] },
  { docket: "1:26-cv-01950", names: ["united states v state of colorado"] },
  { docket: "2025cv31185", names: ["langston v humphreys"] }, // state case; never in a federal search
  // National landmark cases (SCOTUS) — not federal district dockets, listed so
  // a stray search hit on them is never reported as "new".
  { docket: "", names: ["united states v miller", "district of columbia v heller", "mcdonald v city of chicago", "new york state rifle & pistol association inc v bruen", "garland v cargill", "united states v rahimi", "bondi v vanderstok", "smith & wesson brands inc v estados Unidos mexicanos", "united states v hemani", "wolford v lopez", "khaya v cook county"] },
];

/** Colorado federal courts for the discovery filter (D. Colo. + 10th Cir.). */
const CO_COURTS = new Set(["cod", "ca10"]);

/**
 * Discovery recency guard: only flag dockets filed on/after this date.
 * The query "second amendment" colorado also matches "Second Amendment to
 * Consent Decree" and "Second Amended Complaint" in older dockets (verified
 * 2026-12-17: a 1983 environmental case and others surfaced as false
 * positives). The tracker's scope is the post-Bruen (2022+) wave of Colorado
 * 2A litigation; older matches are noise. Adjust if the tracker's scope widens.
 */
const DISCOVERY_MIN_FILED = "2022-01-01";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** HTML → pipe-delimited plain text (tags → "|", entities decoded, whitespace folded). */
function stripTags(html: string): string {
  return html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, "|")
    .replace(/&nbsp;?/gi, " ")
    .replace(/&shy;/gi, "")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\|+/g, "|")
    .replace(/\s+/g, " ");
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** Parse "Sep 04 2026" (SCOTUS) or "Dec 8, 2026" (CourtListener) → UTC ms, or null. */
function parseDocketDate(s: string): number | null {
  const m = s.match(/([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})/);
  if (!m) return null;
  const mon = MONTHS.indexOf(m[1].toLowerCase());
  if (mon < 0) return null;
  return Date.UTC(Number(m[3]), mon, Number(m[2]));
}

/** Normalize a case name or docket number for comparison. */
function norm(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

type FetchResult = { status: number; body: string; error?: string };

/** Fetch with browser UA + timeout; retries with 2s/4s backoff. */
async function fetchUrl(url: string, headers: Record<string, string> = {}): Promise<FetchResult> {
  let lastError = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", ...headers },
        redirect: "follow",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const body = await res.text();
      if (res.status !== 200 && attempt < 3) {
        lastError = `HTTP ${res.status}`;
        await new Promise((r) => setTimeout(r, 2000 * attempt));
        continue;
      }
      return { status: res.status, body };
    } catch (e) {
      lastError = e instanceof Error ? e.message : String(e);
      if (attempt < 3) await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
  return { status: 0, body: "", error: lastError };
}

/** Latest SCOTUS docket entry: "Mon DD YYYY" tokens are entry dates (header dates use full month names). */
function scotusLatestEntry(html: string): { date: string; text: string } | null {
  const txt = stripTags(html);
  const re = /\b([A-Z][a-z]{2} \d{2} \d{4})\b/g;
  let last: { date: string; text: string } | null = null;
  let m: RegExpExecArray | null;
  while ((m = re.exec(txt)) !== null) {
    const after = txt.slice(m.index + m[1].length, m.index + m[1].length + 220).replace(/^[\s|]+/, "").trim();
    last = { date: m[1], text: after };
  }
  return last;
}

/** Latest CourtListener docket entry (page fetched with ?order_by=desc → first row is newest). */
function clLatestEntry(html: string): { docNum: string; date: string; text: string } | null {
  const i = html.indexOf("docket-entry-table");
  if (i < 0) return null;
  const txt = stripTags(html.slice(i, i + 40000));
  const m = txt.match(/\|(\d+)\|[^|]*\|[^|]*?([A-Z][a-z]{2} \d{1,2}, \d{4})/);
  if (!m) return null;
  const start = (m.index ?? 0) + m[0].length;
  const text = txt.slice(start, start + 220).replace(/^[\s|]+/, "").trim();
  return { docNum: m[1], date: m[2], text };
}

/** In-memory guard against parsing/matching regressions (runs before any network call). */
function selfTest(): void {
  const assert = (cond: boolean, msg: string): void => {
    if (!cond) throw new Error(`self-test failed: ${msg}`);
  };

  // Date parsing, both source formats.
  assert(parseDocketDate("Sep 04 2026") === Date.UTC(2026, 8, 4), "SCOTUS date parse");
  assert(parseDocketDate("Dec 8, 2026") === Date.UTC(2026, 11, 8), "CourtListener date parse");
  assert(parseDocketDate("not a date") === null, "non-date rejected");
  assert(parseDocketDate("Sep 04 2026")! < parseDocketDate("Dec 8, 2026")!, "date ordering");

  // SCOTUS entry extraction: entry dates are "Mon DD YYYY"; header dates ("August 29, 2025") must not match.
  const scotus = scotusLatestEntry(
    "<table><tr><td>Docketed:</td><td>August 29, 2025</td></tr>" +
      "<tr><td>Sep 04 2026</td><td>SET FOR ARGUMENT on Wednesday, December 2, 2026.</td></tr>" +
      "<tr><td>Dec 02 2026</td><td>Argued. For petitioners: Peter A. Patterson.</td></tr></table>",
  );
  assert(scotus !== null && scotus.date === "Dec 02 2026", "SCOTUS latest entry = last Mon DD YYYY token");
  assert(scotus !== null && scotus.text.startsWith("Argued."), "SCOTUS entry text");

  // CourtListener entry extraction (desc order → first row newest).
  const cl = clLatestEntry(
    '<div class="docket-entry-table"><div class="row">|95| | Dec 8, 2026 | | |NOTICE of Supplemental Authorities (Entered: 12/08/2026)|</div></div>',
  );
  assert(cl !== null && cl.docNum === "95" && cl.date === "Dec 8, 2026", "CourtListener latest entry");
  assert(cl !== null && cl.text.startsWith("NOTICE"), "CourtListener entry text");

  // Known-case matching.
  const known = (docket: string, name: string): boolean => {
    const d = norm(docket);
    const n = norm(name);
    return KNOWN_CASES.some((k) => (k.docket && k.docket === d) || k.names.includes(n));
  };
  assert(known("1:23-cv-02563", "Garcia v. Polis"), "known by docket");
  assert(known("", "ROCKY MOUNTAIN GUN OWNERS v. POLIS"), "known by alt case name");
  assert(known("", "National Association for Gun Rights v. Polis") === false, "NAGR v. Polis is NOT known");
  assert(known("1:99-cv-99999", "Some Random Case") === false, "unknown docket + name");
}

// ---------------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------------

type Change = { case: string; detail: string; url: string };
type Note = string;

async function checkScotus(changes: Change[], notes: Note[]): Promise<void> {
  console.log("SCOTUS pending cases:");
  for (const c of SCOTUS_CASES) {
    const r = await fetchUrl(c.docketUrl);
    if (r.status !== 200 || !r.body) {
      const n = `${c.title}: could not verify (HTTP ${r.status || "ERR"}${r.error ? `, ${r.error}` : ""})`;
      console.log(`  [could not verify] ${n}`);
      notes.push(n);
      continue;
    }
    const entry = scotusLatestEntry(r.body);
    if (!entry) {
      const n = `${c.title}: could not verify (no docket entries parsed — page restructured?)`;
      console.log(`  [could not verify] ${n}`);
      notes.push(n);
      continue;
    }
    const live = parseDocketDate(entry.date);
    const base = parseDocketDate(c.baseline);
    if (live !== null && base !== null && live > base) {
      console.log(`  [CHANGED] ${c.title}: latest entry ${entry.date} (baseline ${c.baseline})`);
      console.log(`            "${entry.text.slice(0, 160)}"`);
      changes.push({
        case: c.title,
        detail: `SCOTUS docket moved past baseline (${c.baseline}). Latest entry ${entry.date}: ${entry.text.slice(0, 300)}`,
        url: c.docketUrl,
      });
    } else {
      console.log(`  [ok] ${c.title}: latest entry ${entry.date} (baseline ${c.baseline}) — no change`);
    }
  }
}

async function checkCoDockets(changes: Change[], notes: Note[]): Promise<void> {
  console.log("\nColorado federal dockets (CourtListener):");
  for (const c of CO_CASES) {
    const r = await fetchUrl(`${c.docketUrl}?order_by=desc`);
    if (r.status !== 200 || !r.body) {
      const n = `${c.title}: could not verify (HTTP ${r.status || "ERR"}${r.error ? `, ${r.error}` : ""})`;
      console.log(`  [could not verify] ${n}`);
      notes.push(n);
      continue;
    }
    const entry = clLatestEntry(r.body);
    if (!entry) {
      const n = `${c.title}: could not verify (no docket entries parsed — page restructured?)`;
      console.log(`  [could not verify] ${n}`);
      notes.push(n);
      continue;
    }
    const live = parseDocketDate(entry.date);
    const base = parseDocketDate(c.baseline);
    if (live !== null && base !== null && live > base) {
      console.log(`  [CHANGED] ${c.title}: latest entry doc#${entry.docNum} ${entry.date} (baseline ${c.baseline})`);
      console.log(`            "${entry.text.slice(0, 160)}"`);
      changes.push({
        case: c.title,
        detail: `New docket entry since baseline (${c.baseline}): doc#${entry.docNum}, ${entry.date}: ${entry.text.slice(0, 300)}`,
        url: c.docketUrl,
      });
    } else {
      console.log(`  [ok] ${c.title}: latest entry doc#${entry.docNum} ${entry.date} (baseline ${c.baseline}) — no change`);
    }
  }
}

async function checkDiscovery(changes: Change[], notes: Note[], token: string | undefined): Promise<void> {
  console.log("\nNew case discovery (CourtListener API):");
  if (!token) {
    const n = "COURTLISTENER_API_TOKEN not set — discovery check could not run";
    console.log(`  [SKIPPED] ${n}`);
    notes.push(n);
    return;
  }
  const url =
    "https://www.courtlistener.com/api/rest/v4/search/?q=%22second+amendment%22+colorado&type=r&format=json&pageSize=20";
  const r = await fetchUrl(url, { Authorization: `Token ${token}`, Accept: "application/json" });
  if (r.status !== 200 || !r.body) {
    const n = `discovery: could not verify (HTTP ${r.status || "ERR"}${r.error ? `, ${r.error}` : ""})`;
    console.log(`  [could not verify] ${n}`);
    notes.push(n);
    return;
  }
  let data: { results?: Record<string, unknown>[] };
  try {
    data = JSON.parse(r.body);
  } catch {
    const n = "discovery: could not verify (response is not JSON — bot wall?)";
    console.log(`  [could not verify] ${n}`);
    notes.push(n);
    return;
  }
  const results = data.results ?? [];
  const knownDockets = new Set(KNOWN_CASES.map((k) => norm(k.docket)).filter(Boolean));
  const knownNames = new Set(KNOWN_CASES.flatMap((k) => k.names.map(norm)));
  let found = 0;
  for (const item of results) {
    // v4 type=r result schema is camelCase: caseName, docketNumber, court_id,
    // court (display name), dateFiled, docket_absolute_url.
    const caseName = String(item.caseName ?? "");
    const docketNumber = String(item.docketNumber ?? "");
    const courtId = String(item.court_id ?? "");
    const courtName = String(item.court ?? "");
    // Scope: Colorado federal courts only (D. Colo. = cod, 10th Cir. = ca10).
    if (!CO_COURTS.has(courtId)) continue;
    // Recency guard: skip pre-2022 dockets (consent-decree/amended-complaint noise).
    const dateFiled = String(item.dateFiled ?? "");
    if (!dateFiled || dateFiled < DISCOVERY_MIN_FILED) continue;
    if (knownDockets.has(norm(docketNumber)) || knownNames.has(norm(caseName))) continue;
    found++;
    const relUrl = String(item.docket_absolute_url ?? "");
    const absUrl = relUrl ? `https://www.courtlistener.com${relUrl}` : "";
    console.log(`  [NEW CASE] ${caseName} (${docketNumber}, ${courtName})`);
    changes.push({
      case: caseName || docketNumber || "unknown",
      detail: `New Colorado federal 2A docket not in the tracker: ${caseName}${docketNumber ? `, ${docketNumber}` : ""}${courtName ? `, ${courtName}` : ""} (filed ${String(item.dateFiled ?? "?")})`,
      url: absUrl,
    });
  }
  if (found === 0) console.log(`  [ok] no new Colorado federal 2A dockets in ${results.length} search result(s)`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main(): Promise<number> {
  selfTest(); // fail fast on a script bug before any network call
  console.log(`Litigation tracker freshness check — ${new Date().toISOString()}\n`);

  const changes: Change[] = [];
  const notes: Note[] = [];

  await checkScotus(changes, notes);
  await checkCoDockets(changes, notes);
  await checkDiscovery(changes, notes, process.env.COURTLISTENER_API_TOKEN);

  if (notes.length > 0) {
    console.log("\nNotes (could not verify — not content changes):");
    notes.forEach((n) => console.log(`  - ${n}`));
  }

  const tokenMissing = !process.env.COURTLISTENER_API_TOKEN;
  if (changes.length === 0 && !tokenMissing) {
    console.log("\nRESULT: PASS");
    return 0;
  }
  const reasons = [
    changes.length > 0 ? `${changes.length} change(s) detected` : null,
    tokenMissing ? "COURTLISTENER_API_TOKEN not set" : null,
  ].filter(Boolean);
  console.log(`\nRESULT: FAIL — ${reasons.join("; ")}.`);
  if (changes.length > 0) {
    console.log("\nChanges:");
    changes.forEach((c, i) => console.log(`  ${i + 1}. ${c.case}\n     ${c.detail}\n     ${c.url}`));
  }
  return 1;
}

main()
  .then((code) => process.exit(code))
  .catch((e) => {
    console.error(`check-litigation-freshness: unexpected error: ${e instanceof Error ? e.message : e}`);
    process.exit(2);
  });