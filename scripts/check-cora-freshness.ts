/**
 * CORA link-health + figure-drift monitor.
 *
 * Quarterly GitHub Actions job (.github/workflows/cora-freshness.yml):
 *   1. Link health — the 6 reference URLs on /cora-requests still resolve.
 *   2. Figure drift — the 4 statutory figures hardcoded in
 *      src/app/cora-requests/page.tsx still match the CO AG reference page.
 *
 * Monitoring only: writes no data file, commits nothing. Broken links (404/410)
 * or figures present-but-different → exit 1 (the workflow opens a GitHub issue).
 * Uncertain results (bot-walls, 403/202/5xx, timeouts, restructured pages) are
 * noted but never alerted — infrastructure problems must not masquerade as
 * content changes.
 *
 * Run: npx tsx scripts/check-cora-freshness.ts
 */

const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
const TIMEOUT_MS = 30_000;
const COAG_URL = "https://coag.gov/media-center/colorado-open-records-act-cora/";

/** The 6 references linked from /cora-requests (keep in sync with page.tsx). */
const LINKS = [
  "https://coloradofoic.org/open-government-guide/",
  "https://coloradofoic.org/create-and-send-a-public-records-request/",
  "https://coloradofoic.org/wp-content/uploads/2019/03/ColoRecordsRequestTemplate.pdf",
  COAG_URL,
  "https://www.sos.state.co.us/pubs/info_center/cora.html",
  "https://www.youtube.com/watch?v=Int9oN8LBds",
];

/**
 * The 4 statutory figures hardcoded in src/app/cora-requests/page.tsx, with
 * context-anchored regexes (value + unit, never a bare number) run against the
 * normalized CO AG page. Each regex captures the figure's value; the figure is
 * "match" when any captured value equals `expected`, "changed" when values are
 * captured but none match, "not-found" when nothing matches (restructured or
 * unreachable — could not verify, NOT changed). When page.tsx is intentionally
 * updated, update `expected` here in the same commit.
 */
const FIGURES = [
  {
    label: "copies fee ($0.25 per page)",
    expected: "0.25",
    re: /\$\s*([\d.,]+)\s*per\s+(?:[a-z-]+\s+){0,2}page/gi,
  },
  {
    label: "research & retrieval fee ($41.37 per hour)",
    expected: "41.37",
    re: /\$\s*([\d.,]+)\s*per\s+(?:[a-z-]+\s+){0,2}hour/gi,
  },
  {
    label: "response deadline (three working days)",
    expected: "3",
    re: /(\d+)\s+working\s+days/gi,
  },
  {
    label: "extension (seven-working-day)",
    expected: "7",
    re: /(\d+)[-\s]*working[-\s]*day\s+extension/gi,
  },
];

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  ensp: " ", emsp: " ", thinsp: " ", hellip: "…", mdash: "—", ndash: "–",
  lsquo: "\u2018", rsquo: "\u2019", ldquo: "\u201C", rdquo: "\u201D",
  laquo: "«", raquo: "»", sect: "§", para: "¶", deg: "°", plusmn: "±",
  times: "×", divide: "÷", eacute: "é", agrave: "à", ccedil: "ç",
};

const NUMBER_WORDS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/**
 * HTML → plain text: strip script/style + tags, decode entities, normalize
 * typographic dashes (U+2010 etc.) to ASCII "-", collapse whitespace, and fold
 * number-words ("three" → "3") so reformatting never reads as a content change.
 */
function normalize(html: string): string {
  return html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(#[xX][0-9a-f]+|#\d+|[a-z]+);/gi, (m, ent: string) => {
      if (ent[0] === "#") {
        const code =
          ent[1] === "x" || ent[1] === "X"
            ? parseInt(ent.slice(2), 16)
            : parseInt(ent.slice(1), 10);
        return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : m;
      }
      return NAMED_ENTITIES[ent.toLowerCase()] ?? m;
    })
    .replace(/[\u2010\u2011\u2012\u2013\u2014\u2212\uFE58\uFF0D]/g, "-")
    .replace(/[\u00a0\u2000-\u200b\u202f\ufeff]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten)\b/gi, (w) =>
      String(NUMBER_WORDS.indexOf(w.toLowerCase()) + 1),
    );
}

type FetchResult = { status: number; body: string; error?: string };

/** Fetch with browser UA + timeout; `attempts` > 1 retries with 2s/4s backoff. */
async function fetchUrl(
  url: string,
  opts: { readBody?: boolean; attempts?: number } = {},
): Promise<FetchResult> {
  const attempts = opts.attempts ?? 1;
  let lastError = "";
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": UA,
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
        redirect: "follow",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!opts.readBody) {
        void res.body?.cancel();
        return { status: res.status, body: "" };
      }
      const body = await res.text();
      // Retry on non-200 status when readBody is set and attempts > 1.
      // CO AG bot-walls with HTTP 202 + empty body — a successful fetch, not an exception.
      // A genuine 404 is caught by the separate link-health check, so this does not mask breakage.
      if (res.status !== 200 && attempt < attempts) {
        lastError = `HTTP ${res.status}`;
        await new Promise((r) => setTimeout(r, 2000 * attempt));
        continue;
      }
      return { status: res.status, body };
    } catch (e) {
      lastError = e instanceof Error ? e.message : String(e);
      if (attempt < attempts) await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
  return { status: 0, body: "", error: lastError };
}

/** 2xx/3xx = alive; 404/410 = broken; everything else (403/202/5xx/timeout) = uncertain. */
function classifyLink(status: number): "alive" | "broken" | "uncertain" {
  if (status >= 200 && status < 400) return "alive";
  if (status === 404 || status === 410) return "broken";
  return "uncertain";
}

type FigureStatus = "match" | "changed" | "not-found";
type FigureResult = { label: string; expected: string; status: FigureStatus; found?: string };

function checkFigures(text: string): FigureResult[] {
  return FIGURES.map((f) => {
    const values = [...text.matchAll(f.re)].map((m) => m[1].replace(/,/g, ""));
    if (values.length === 0) return { label: f.label, expected: f.expected, status: "not-found" };
    if (values.some((v) => v === f.expected))
      return { label: f.label, expected: f.expected, status: "match" };
    return { label: f.label, expected: f.expected, status: "changed", found: values[0] };
  });
}

/** In-memory guard against normalization/matching regressions (runs every check). */
function selfTest(): void {
  const assert = (cond: boolean, msg: string): void => {
    if (!cond) throw new Error(`self-test failed: ${msg}`);
  };

  const t = normalize(
    '<div class="x">Making hard copies of documents &#36;0.25 per page; staff time $41.37 per hour. ' +
      "Respond within seven\u2010working\u2010day extension &amp; three working days.</div>",
  );
  assert(t.includes("$0.25 per page"), "entity decode + tag strip");
  assert(t.includes("7-working-day extension"), "U+2010 → ASCII hyphen + number-word fold");
  assert(t.includes("3 working days"), "number-word fold");
  assert(t.includes("& 3 working days"), "named entity decode + number-word fold");

  const ok = checkFigures(
    normalize("<p>$0.25 per page, $41.37 per hour, three working days, seven-working-day extension</p>"),
  );
  assert(ok.every((r) => r.status === "match"), "all four figures match");

  const changed = checkFigures(
    normalize("<p>$0.30 per page, $41.37 per hour, 5 working days, ten-working-day extension</p>"),
  );
  assert(changed[0].status === "changed" && changed[0].found === "0.30", "fee drift detected");
  assert(changed[2].status === "changed" && changed[2].found === "5", "deadline drift detected");
  assert(changed[3].status === "changed" && changed[3].found === "10", "extension drift detected");

  const reworded = checkFigures(
    normalize(
      "<p>$0.25 per standard-sized page, $41.37 per hour for staff, 3 working days, 7-working-day extension</p>",
    ),
  );
  assert(reworded[0].status === "match", "reworded fee still matches");

  const absent = checkFigures(normalize("<p>The agency denies your request.</p>"));
  assert(absent.every((r) => r.status === "not-found"), "absent figures are not-found, not changed");

  const multi = checkFigures(
    normalize("<p>respond within 3 working days, up to 10 working days total</p>"),
  );
  assert(multi[2].status === "match", "any-equal match ignores unrelated numbers");
}

async function main(): Promise<number> {
  selfTest(); // fail fast on a script bug before any network call
  console.log(`CORA freshness check — ${new Date().toISOString()}\n`);

  // 1. Link health
  console.log("Link health (6 references):");
  const broken: string[] = [];
  const uncertain: string[] = [];
  for (const url of LINKS) {
    const r = await fetchUrl(url);
    const verdict = classifyLink(r.status);
    const tag = verdict === "alive" ? "alive   " : verdict === "broken" ? "BROKEN " : "uncertain";
    console.log(`  [${tag}] ${r.status || "ERR"} ${url}${r.error ? ` (${r.error})` : ""}`);
    if (verdict === "broken") broken.push(url);
    if (verdict === "uncertain") uncertain.push(`${url} (HTTP ${r.status || "ERR"}${r.error ? `, ${r.error}` : ""})`);
  }

  // 2. Figure drift vs the CO AG reference (retry 3× with backoff — it bot-walls intermittently)
  console.log("\nFigure drift (CO AG reference):");
  const page = await fetchUrl(COAG_URL, { readBody: true, attempts: 3 });
  const changed: FigureResult[] = [];
  const unverifiable: FigureResult[] = [];
  if (page.status !== 200 || !page.body) {
    console.log(
      `  [could not verify] CO AG page unreachable (HTTP ${page.status || "ERR"}${page.error ? `, ${page.error}` : ""}) after 3 attempts — figures not checked.`,
    );
    FIGURES.forEach((f) => unverifiable.push({ label: f.label, expected: f.expected, status: "not-found" }));
  } else {
    const text = normalize(page.body);
    for (const r of checkFigures(text)) {
      if (r.status === "match") console.log(`  [match]     ${r.label}`);
      else if (r.status === "changed") {
        console.log(`  [CHANGED]   ${r.label} — expected ${r.expected}, found ${r.found}`);
        changed.push(r);
      } else {
        console.log(`  [not found] ${r.label} — could not verify (page restructured?)`);
        unverifiable.push(r);
      }
    }
  }

  // 3. Verdict — fail only on broken links or figures present-but-different.
  const notes = [...uncertain, ...unverifiable.map((r) => `${r.label}: could not verify`)];
  if (notes.length > 0) {
    console.log("\nNotes (uncertain — not failures):");
    notes.forEach((n) => console.log(`  - ${n}`));
  }

  if (broken.length === 0 && changed.length === 0) {
    console.log("\nRESULT: PASS");
    return 0;
  }
  console.log(
    `\nRESULT: FAIL — ${broken.length} broken link(s), ${changed.length} drifted figure(s).`,
  );
  return 1;
}

main()
  .then((code) => process.exit(code))
  .catch((e) => {
    console.error(`check-cora-freshness: unexpected error: ${e instanceof Error ? e.message : e}`);
    process.exit(2);
  });
