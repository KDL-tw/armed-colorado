/**
 * update-litigation.ts — Litigation tracker update job.
 *
 * Maintains data/litigation/co-cases.json and data/litigation/national-cases.json
 * — the source-of-truth files the /litigation page reads via
 * src/lib/data/litigation-data.ts. Per run:
 *
 *   1. MONITOR existing cases.
 *        CO cases: fetch docket_url + "?order_by=desc" (CourtListener), take the
 *        latest docket entry, compare its date against the case's last timeline
 *        date. SCOTUS cases: fetch docketUrl (supremecourt.gov), take the latest
 *        entry, compare against decided/argumentDate. A docket that moved past
 *        what the case reflects is a change.
 *   2. DECISION handling. When the latest entry shows a decision (SCOTUS opinion
 *      delivered / judgment, or a CO final judgment), fetch the opinion text
 *      (opinionUrl PDF when it is a real opinion; otherwise the docket entry
 *      text), have the LOCAL vLLM qwen4 lane write a 3-5 sentence decision
 *      summary, and update status/decided/summary. Merely-argued or routine
 *      filings append a timeline entry (CO) / note instead of rewriting the summary.
 *   3. DISCOVER new cases.
 *        CO federal: CourtListener API search q="second amendment" colorado
 *        (type=r), filtered to court_id in {cod, ca10}, dateFiled >= 2022-01-01,
 *        skipping cases already in the JSON.
 *        SCOTUS: the CourtListener RECAP archive does NOT index Supreme Court
 *        dockets (verified 2026-12-17: type=r/d with court=scotus return 0), so
 *        new cert grants are discovered from the Court's own Granted & Noted
 *        List PDF (supremecourt.gov/orders/<YY>grantednotedlist.pdf), filtered to
 *        2A case names and skipping case numbers already tracked.
 *        Requires COURTLISTENER_API_TOKEN for the CO search; without it the CO
 *        discovery is skipped (SCOTUS discovery and all monitoring need no token).
 *   4. FORMAT new cases to the site's JSON shape, drafting summary/parties via
 *      the LOCAL vLLM qwen4 lane from the docket text, and mark them with a note
 *      so a human can review.
 *   5. WRITE the JSON files and commit + push ONLY when content actually changed.
 *      No-op runs write nothing and exit 0 (standing no-flood rule).
 *
 * LOCAL-FIRST: every LLM call hits the local vLLM qwen4 lane
 * (http://localhost:8065/v1/chat/completions, model qwen4-35b-a3b-fp8). The lane
 * is the owner's GPU inference service. Lifecycle: if it is already up (a Hermes
 * profile is using it) the job uses it and never stops it; if it is down the job
 * starts it via `make up`, works, then stops it. A timeout/failure skips that
 * case for this run and retries next run. NO cloud LLM calls — this is why the
 * job runs on this box, not CI.
 *
 * Self-contained: no imports from src/ (node:fs, node:path, node:child_process,
 * global fetch only). Run from the repo root.
 *
 * Usage: npx tsx scripts/update-litigation.ts [--dry-run]
 *   --dry-run  print detections without writing or committing.
 * Env: COURTLISTENER_API_TOKEN — required for CO-federal discovery; SCOTUS
 *      discovery and all monitoring run without it.
 */

import * as fs from 'fs';
import * as path from 'path';
import { execFileSync } from 'child_process';

// --- config -----------------------------------------------------------------
const UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const TIMEOUT_MS = 30_000;
const CO_CASES_REL = 'data/litigation/co-cases.json';
const NATIONAL_CASES_REL = 'data/litigation/national-cases.json';
const CL_SEARCH =
  'https://www.courtlistener.com/api/rest/v4/search/?q=%22second+amendment%22+colorado&type=r&format=json&pageSize=20';
/** Colorado federal courts for the discovery filter (D. Colo. + 10th Cir.). */
const CO_COURTS = new Set(['cod', 'ca10']);
/** Discovery recency guard: only flag dockets filed on/after this date. */
const DISCOVERY_MIN_FILED = '2022-01-01';
// --- LLM backend: local vLLM qwen4 lane (NOT ollama) ------------------------
// qwen3:8b on CPU runs <1 tok/s (>360s for a 400-token draft) and the only way
// to speed it up is un-isolating CPUs 32-127, which are load-bearing for the
// GPU/vLLM lane (isolcpus=32-127). The vLLM qwen4 lane answers in ~1s and is
// local (satisfies the local-first mandate). Using it is a read-only API call
// against an existing service — no GPU/kernel/podman config is changed.
const VLLM_URL = 'http://localhost:8065/v1/chat/completions';
const VLLM_HEALTH_URL = 'http://localhost:8065/v1/models';
const VLLM_MODEL = 'qwen4-35b-a3b-fp8';
const VLLM_CONTAINER = 'qwen4-35b-a3b-fp8';
const VLLM_DIR = '/home/noether/vllm-podman';
// Generous ceiling; the lane answers in ~1s. A genuine hang still skips + retries.
const LLM_TIMEOUT_MS = 360_000;
// Cold-start budget: model load + GPU init + flashinfer autotune can take minutes.
const VLLM_START_TIMEOUT_MS = 600_000;
const VLLM_POLL_INTERVAL_MS = 5_000;
const AUTO_NOTE = 'AUTO-ADDED by update-litigation.ts — verify parties/dates before relying on this entry.';

/** 2A case-name filter for the SCOTUS Granted & Noted List (case names are CAPS). */
const SCOTUS_2A_RE =
  /\b(RIFLE|RIFLES|PISTOL|PISTOLS|GUN|GUNS|FIREARM|FIREARMS|SECOND AMENDMENT|MAGAZINE|MAGAZINES|BRUEN|HELLER|ASSAULT WEAPON|ASSAULT WEAPONS|SILENCER|SILENCERS|SUPPRESSOR|SUPPRESSORS)\b/;

// --- types ------------------------------------------------------------------
interface TimelineItem { date: string; label: string }
interface SourceLink { label: string; url: string }

interface CoCase {
  slug: string;
  title: string;
  court: string | null;
  docket: string | null;
  filed?: string | null;
  docket_url?: string | null;
  note?: string | null;
  plaintiffs?: string | null;
  defendants?: string | null;
  status: string;
  summary: string;
  timeline: TimelineItem[];
  sources: SourceLink[];
  updated_at?: string;
}

interface NationalCase {
  id: string;
  title: string;
  caseNumber: string;
  filed: string | null;
  decided: string | null;
  argumentDate?: string;
  /** ISO date of the latest docket entry this record already reflects. The
   *  monitoring baseline. Distinct from argumentDate (the SCHEDULED argument
   *  date), which must not double as the baseline — otherwise an argument held
   *  on its own scheduled date never registers as a change (Khaya). */
  lastDocketDate?: string | null;
  opinionUrl: string;
  docketUrl: string;
  petitioners: string;
  respondents: string;
  question: string;
  status: string;
  summary: string;
  note?: string;
}

interface GnlEntry {
  caseNumber: string; // "26-452" (consolidation suffix stripped)
  code: string;       // "CFX"
  name: string;       // "DAVENPORT V. ASSOCIATION OF NEW JERSEY RIFLE & PISTOL CLUBS, INC."
  court?: string;
  granted?: string;   // "12/16/26"
  argumentDate?: string;
}

// --- helpers ----------------------------------------------------------------
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** HTML → pipe-delimited plain text (tags → "|", entities decoded, whitespace folded). */
function stripTags(html: string): string {
  return html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, '|')
    .replace(/&nbsp;?/gi, ' ')
    .replace(/&shy;/gi, '')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\|+/g, '|')
    .replace(/\s+/g, ' ');
}

/** Parse "Sep 04 2026" / "Dec 8, 2026" / "June 23, 2022" → UTC ms, or null. */
function parseDocketDate(s: string): number | null {
  const m = s.match(/([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})/);
  if (!m) return null;
  const mon = MONTHS.indexOf(m[1].toLowerCase());
  if (mon < 0) return null;
  return Date.UTC(Number(m[3]), mon, Number(m[2]));
}

/**
 * Parse a baseline date from tracker data → UTC ms, or null. Handles the
 * month-name formats above plus the ISO-ish timeline dates ("2023-10-01",
 * "2023-11", "2026"). Coarse dates resolve to the END of their period so a
 * docket entry inside the already-reflected period is not flagged (conservative;
 * avoids false positives on coarse timeline entries like "2026").
 */
function parseBaselineDate(s: string | null | undefined): number | null {
  if (!s) return null;
  const named = parseDocketDate(s);
  if (named !== null) return named;
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  m = s.match(/^(\d{4})-(\d{2})/);
  if (m) {
    const y = Number(m[1]); const mo = Number(m[2]);
    return Date.UTC(y, mo, 0); // last day of that month (month is 1-indexed here)
  }
  m = s.match(/^(\d{4})$/);
  if (m) return Date.UTC(Number(m[1]), 11, 31); // Dec 31 of that year
  return null;
}

/** Normalize a case name or docket number for comparison. */
function norm(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

type FetchResult = { status: number; body: string; error?: string };

/** Fetch with browser UA + timeout; retries with 2s/4s backoff. */
async function fetchUrl(url: string, headers: Record<string, string> = {}): Promise<FetchResult> {
  let lastError = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', ...headers },
        redirect: 'follow',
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
  return { status: 0, body: '', error: lastError };
}

const TMP_DIR = process.env.TMPDIR || '/tmp';
let tmpCounter = 0;

/** Fetch a binary resource (PDF) to a temp file; returns the path or null. */
async function fetchToTempFile(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA },
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    const p = path.join(TMP_DIR, `litigation-${Date.now()}-${tmpCounter++}.pdf`);
    fs.writeFileSync(p, buf);
    return p;
  } catch {
    return null;
  }
}

/** pdftotext -layout a PDF file → text, or null on failure. */
function pdfToText(pdfPath: string): string | null {
  try {
    return execFileSync('pdftotext', ['-layout', pdfPath, '-'], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  } catch {
    return null;
  }
}

/** Latest SCOTUS docket entry: "Mon DD YYYY" tokens are entry dates. */
function scotusLatestEntry(html: string): { date: string; text: string } | null {
  const txt = stripTags(html);
  const re = /\b([A-Z][a-z]{2} \d{2} \d{4})\b/g;
  let last: { date: string; text: string } | null = null;
  let m: RegExpExecArray | null;
  while ((m = re.exec(txt)) !== null) {
    const after = txt.slice(m.index + m[1].length, m.index + m[1].length + 220).replace(/^[\s|]+/, '').trim();
    last = { date: m[1], text: after };
  }
  return last;
}

/** Latest CourtListener docket entry (page fetched with ?order_by=desc → first row newest). */
function clLatestEntry(html: string): { docNum: string; date: string; text: string } | null {
  const i = html.indexOf('docket-entry-table');
  if (i < 0) return null;
  const txt = stripTags(html.slice(i, i + 40000));
  const m = txt.match(/\|(\d+)\|[^|]*\|[^|]*?([A-Z][a-z]{2} \d{1,2}, \d{4})/);
  if (!m) return null;
  const start = (m.index ?? 0) + m[0].length;
  const text = txt.slice(start, start + 220).replace(/^[\s|]+/, '').trim();
  return { docNum: m[1], date: m[2], text };
}

/** Decision signal in a docket entry (SCOTUS opinion delivered / judgment). */
function isScotusDecision(text: string): boolean {
  return /delivered the[^|]{0,40}opinion|opinion of the Court|Judgment (REVERSED|AFFIRMED|REMANDED|VACATED|GRANTED)/i.test(text);
}

/** Decision signal in a CO docket entry (final judgment / SJ ruling / case disposed).
 *  Matches the court's ruling, not a party's motion: "granting/denying summary
 *  judgment" and "summary judgment granted/denied" are decisions; a bare "motion
 *  for summary judgment" is a request and must not match. */
function isCoDecision(text: string): boolean {
  return /final judgment|judgment (is )?entered|judgment on verdict|case (is )?(dismissed|closed)|dismissed with prejudice|judgment for (plaintiff|defendant)|(granting|denying) summary judgment|summary judgment (is )?(granted|denied)/i.test(text);
}

/**
 * Strip the "(Attachments: # 1 ..., # 2 ...)" block from a docket entry.
 * Attachment DESCRIPTIONS routinely name other cases' orders ("Order Granting
 * Summary Judgment", "Final Judgment") filed as supplemental authority — e.g.
 * Garcia doc#95 attaches Ortega v. Lujan Grisham (D.N.M.) judgment text. Those
 * must not trigger a decision on the host case. Match only the entry's own
 * action text.
 */
function stripAttachments(text: string): string {
  return text.replace(/\(Attachments?:?[\s\S]*$/i, '').trim();
}

/** "Dec 4, 2026" / "Sep 04 2026" → "2026-12-04" ISO date, or null. */
function toIsoDate(s: string): string | null {
  const ms = parseDocketDate(s);
  if (ms === null) return null;
  return new Date(ms).toISOString().slice(0, 10);
}

const LONG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "12/16/26" (Granted & Noted List M/D/YY) → "December 16, 2026", or null. */
function toLongDate(mdY: string): string | null {
  const m = mdY.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2})$/);
  if (!m) return null;
  const mon = Number(m[1]);
  if (mon < 1 || mon > 12) return null;
  return `${LONG_MONTHS[mon - 1]} ${Number(m[2])}, ${2000 + Number(m[3])}`;
}

/** "Dec 02 2026" (SCOTUS docket) → "December 2, 2026", or null. */
function toLongFromDocket(s: string): string | null {
  const ms = parseDocketDate(s);
  if (ms === null) return null;
  const d = new Date(ms);
  return `${LONG_MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

/** "2023-08-07" (CourtListener dateFiled) → "August 7, 2023"; passthrough if unparseable. */
function isoToLong(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return iso;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return `${LONG_MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

/** ALL-CAPS case name → title case, keeping acronyms (U.S., DOJ) and " v. " lowercase. */
function titleCase(s: string): string {
  const lower = new Set(['v.', 'of', 'and', 'the', 'for', 'in', 'on', 'at', 'by', 'de']);
  return s
    .split(/\s+/)
    .map((w, i) => {
      const core = w.replace(/[^A-Za-z]/g, '');
      if (core.length > 1 && core === core.toUpperCase()) return w === 'INC.' ? 'Inc.' : w; // acronym
      const lw = w.toLowerCase();
      if (i > 0 && lower.has(lw)) return lw;
      return lw.charAt(0).toUpperCase() + lw.slice(1);
    })
    .join(' ');
}

/** Truncate docket text to a timeline label. */
function timelineLabel(text: string): string {
  const t = text.replace(/\s+/g, ' ').trim();
  return t.length > 160 ? `${t.slice(0, 157)}...` : t;
}

// --- local vLLM qwen4 lane --------------------------------------------------
// Lifecycle per the owner's design (2026-12-17): if the lane is already up
// (almost certainly a Hermes profile is using it) use it and NEVER stop it; if
// it is down, start it, do the work, then stop it. We only ever stop a
// container we started ourselves.
let vllmStartedByUs = false;

/** True when the OpenAI-compatible endpoint answers (model loaded + ready). */
async function vllmHealthy(): Promise<boolean> {
  try {
    const res = await fetch(VLLM_HEALTH_URL, { signal: AbortSignal.timeout(5_000) });
    return res.ok;
  } catch {
    return false;
  }
}

/** True when the podman container is in the running state. */
function vllmContainerRunning(): boolean {
  try {
    const out = execFileSync('podman', ['inspect', '-f', '{{.State.Running}}', VLLM_CONTAINER], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return out === 'true';
  } catch {
    return false;
  }
}

/** Poll the health endpoint until ready or the budget expires. */
async function waitForVllmHealthy(budgetMs: number): Promise<boolean> {
  const deadline = Date.now() + budgetMs;
  while (Date.now() < deadline) {
    if (await vllmHealthy()) return true;
    await new Promise((r) => setTimeout(r, VLLM_POLL_INTERVAL_MS));
  }
  return vllmHealthy();
}

/**
 * Ensure the lane can serve a request. Returns true when ready.
 * - Already healthy → ready (pre-existing; we will not stop it).
 * - Container up but model still loading → wait it out (not ours to stop).
 * - Container down → start it via the owner's `make up`, wait, and mark that WE
 *   started it so shutdownLane() stops it afterwards.
 */
async function ensureVllmUp(): Promise<boolean> {
  if (await vllmHealthy()) return true;
  if (vllmContainerRunning()) {
    console.log('[litigation] vLLM container up, model loading — waiting for health');
    return waitForVllmHealthy(VLLM_START_TIMEOUT_MS);
  }
  console.log(`[litigation] vLLM lane down — starting ${VLLM_CONTAINER} via make up`);
  try {
    execFileSync('make', ['up', `SVC=${VLLM_CONTAINER}`], {
      cwd: VLLM_DIR,
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 120_000,
    });
  } catch (err) {
    console.warn(`[litigation] make up failed: ${err instanceof Error ? err.message : String(err)}`);
    return false;
  }
  vllmStartedByUs = true;
  return waitForVllmHealthy(VLLM_START_TIMEOUT_MS);
}

/** Stop the lane ONLY if this run started it. Never touches a pre-existing lane. */
function shutdownVllm(): void {
  if (!vllmStartedByUs) return;
  console.log('[litigation] stopping vLLM lane (we started it this run)');
  try {
    execFileSync('podman', ['stop', VLLM_CONTAINER], { stdio: ['ignore', 'pipe', 'ignore'], timeout: 120_000 });
  } catch (err) {
    console.warn(`[litigation] podman stop failed: ${err instanceof Error ? err.message : String(err)}`);
  }
  vllmStartedByUs = false;
}

/** One chat completion against the local vLLM lane. Returns text or null. */
async function llmChat(prompt: string, maxTokens = 400): Promise<string | null> {
  if (!(await ensureVllmUp())) {
    console.warn('[litigation] vLLM lane unavailable — skipped (retry next run)');
    return null;
  }
  try {
    const res = await fetch(VLLM_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: VLLM_MODEL,
        messages: [{ role: 'user', content: prompt }],
        stream: false,
        max_tokens: maxTokens,
        temperature: 0.3,
      }),
      signal: AbortSignal.timeout(LLM_TIMEOUT_MS),
    });
    if (!res.ok) {
      console.warn(`[litigation] vLLM HTTP ${res.status} — skipped (retry next run)`);
      return null;
    }
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return (data.choices?.[0]?.message?.content || '').trim() || null;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn(`[litigation] vLLM FAILED (${msg}) — skipped, will retry next run`);
    return null;
  }
}

/** Extract a JSON object from an LLM reply (strips markdown fences). */
function extractJson(text: string): Record<string, unknown> | null {
  const t = text.replace(/```json/gi, '').replace(/```/g, '').trim();
  const start = t.indexOf('{');
  const end = t.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(t.slice(start, end + 1)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/** 3-5 sentence decision summary from opinion/docket text. */
async function decisionSummary(title: string, text: string): Promise<string | null> {
  const prompt = [
    'You are writing a factual decision summary of a court case for a public litigation tracker.',
    'Write exactly 3-5 sentences describing the procedural history, the holding, and the vote/author if known.',
    '',
    'STRICT RULES:',
    '- Factual only. No advocacy, no opinion about the merits or the Second Amendment.',
    '- Base it on the material below; do not invent facts.',
    '',
    `Case: ${title}`,
    `Material (docket entry / opinion text):\n${text.slice(0, 4000)}`,
    '',
    'Write the 3-5 sentence decision summary now (output only the summary):',
  ].join('\n');
  return llmChat(prompt, 500);
}

/** Draft summary + parties + question for a new case from docket text. */
async function draftCase(kind: 'co' | 'scotus', title: string, text: string): Promise<Record<string, string> | null> {
  const partyKeys = kind === 'co' ? 'plaintiffs' : 'petitioners';
  const otherKeys = kind === 'co' ? 'defendants' : 'respondents';
  const prompt = [
    'You are drafting a litigation-tracker entry for a new court case.',
    'Based ONLY on the docket text below, return a JSON object with these keys:',
    `  "summary": a 3-4 sentence factual summary of what the case is about,`,
    `  "${partyKeys}": the ${kind === 'co' ? 'plaintiff' : 'petitioner'} line (e.g. "Plaintiffs: ..."),`,
    `  "${otherKeys}": the ${kind === 'co' ? 'defendant' : 'respondent'} line (e.g. "Defendants: ..."),`,
    '  "question": the question presented, one sentence.',
    '',
    'STRICT RULES:',
    '- Factual only. No advocacy, no opinion about the merits or the Second Amendment.',
    '- Do not invent facts not present in the docket text.',
    '- Output ONLY the JSON object, no markdown, no commentary.',
    '',
    `Case: ${title}`,
    `Docket text:\n${text.slice(0, 4000)}`,
    '',
    'Return the JSON object now:',
  ].join('\n');
  const reply = await llmChat(prompt, 600);
  if (!reply) return null;
  const json = extractJson(reply);
  if (!json) return null;
  const out: Record<string, string> = {};
  for (const k of ['summary', partyKeys, otherKeys, 'question']) {
    if (typeof json[k] === 'string') out[k] = (json[k] as string).trim();
  }
  return Object.keys(out).length > 0 ? out : null;
}

// --- check record (inline copy of src/lib/data/check-record.ts — self-contained) ---
function recordCheck(files: string[], result: string): void {
  const p = path.join(process.cwd(), '.cache', 'freshness.json');
  let rec: Record<string, { checkedAt: string; result: string }> = {};
  if (fs.existsSync(p)) {
    try { rec = JSON.parse(fs.readFileSync(p, 'utf8')); } catch { rec = {}; }
  }
  const now = new Date().toISOString();
  for (const f of files) rec[f] = { checkedAt: now, result };
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(rec, null, 2) + '\n');
}

// --- known-case sets (derived from the JSON, for discovery dedupe) ----------
function knownCoKeys(coCases: CoCase[]): { dockets: Set<string>; names: Set<string> } {
  const dockets = new Set<string>();
  const names = new Set<string>();
  for (const c of coCases) {
    const d = String(c.docket || '');
    // matchAll: a consolidated entry lists several dockets ("1:26-cv-01929 (lead
    // case, consolidated with 1:26-cv-01950)") — every one is already tracked.
    for (const dm of d.matchAll(/\d:\d{2}-cv-\d+/g)) dockets.add(norm(dm[0]));
    if (c.title) names.add(norm(c.title));
  }
  return { dockets, names };
}

function knownScotusNumbers(nationalCases: NationalCase[]): Set<string> {
  const nums = new Set<string>();
  for (const c of nationalCases) {
    for (const m of String(c.caseNumber || '').matchAll(/\d{2}-\d+/g)) nums.add(m[0]);
  }
  return nums;
}

// --- monitoring -------------------------------------------------------------
type Detection = { kind: 'co' | 'scotus'; slug: string; detail: string };

async function monitorCoCases(coCases: CoCase[], dryRun: boolean): Promise<Detection[]> {
  const detections: Detection[] = [];
  console.log('Colorado cases (CourtListener dockets):');
  for (const c of coCases) {
    const url = String(c.docket_url || '');
    if (!url.includes('courtlistener.com/docket/')) {
      console.log(`  [skip] ${c.title}: docket_url is not a CourtListener docket (${url || 'none'})`);
      continue;
    }
    const r = await fetchUrl(`${url}?order_by=desc`);
    if (r.status !== 200 || !r.body) {
      console.log(`  [could not verify] ${c.title}: HTTP ${r.status || 'ERR'}${r.error ? `, ${r.error}` : ''}`);
      continue;
    }
    const entry = clLatestEntry(r.body);
    if (!entry) {
      console.log(`  [could not verify] ${c.title}: no docket entries parsed — page restructured?`);
      continue;
    }
    const lastTimeline = c.timeline.length > 0 ? c.timeline[c.timeline.length - 1].date : null;
    const baseline = parseBaselineDate(lastTimeline);
    const live = parseDocketDate(entry.date);
    if (baseline === null || live === null) {
      console.log(`  [could not verify] ${c.title}: unparseable baseline (${lastTimeline}) or entry date (${entry.date})`);
      continue;
    }
    if (live > baseline) {
      // Match the decision signal on the entry's OWN action text only. Attachment
      // descriptions name other cases' orders filed as supplemental authority and
      // must not mark the host case decided (Garcia doc#95 → Ortega v. Lujan
      // Grisham, D.N.M.).
      const decision = isCoDecision(stripAttachments(entry.text));
      const detail = `doc#${entry.docNum} ${entry.date}${decision ? ' [DECISION]' : ''}: ${stripAttachments(entry.text).slice(0, 200)}`;
      console.log(`  [CHANGED] ${c.title}: ${detail}`);
      detections.push({ kind: 'co', slug: c.slug, detail });
      if (!dryRun) await applyCoChange(c, entry, decision);
    } else {
      console.log(`  [ok] ${c.title}: latest entry doc#${entry.docNum} ${entry.date} (baseline ${lastTimeline}) — no change`);
    }
  }
  return detections;
}

/** Apply a CO docket change: decision → rewrite summary; else append timeline. */
async function applyCoChange(c: CoCase, entry: { docNum: string; date: string; text: string }, decision: boolean): Promise<void> {
  const iso = toIsoDate(entry.date) || entry.date;
  if (decision) {
    const summary = await decisionSummary(c.title, entry.text);
    if (summary) {
      c.summary = summary;
      c.status = 'decided';
      c.timeline.push({ date: iso, label: timelineLabel(entry.text) });
      console.log(`    → rewrote summary + status=decided for ${c.slug}`);
      return;
    }
    console.warn(`    → decision detected but LLM summary unavailable — appended timeline only (retry next run)`);
  }
  // Avoid duplicate timeline entries for the same date.
  if (!c.timeline.some((t) => t.date === iso)) {
    c.timeline.push({ date: iso, label: timelineLabel(entry.text) });
    console.log(`    → appended timeline entry ${iso} for ${c.slug}`);
  }
}

async function monitorNationalCases(nationalCases: NationalCase[], dryRun: boolean): Promise<Detection[]> {
  const detections: Detection[] = [];
  console.log('\nNational/SCOTUS cases (supremecourt.gov dockets):');
  for (const c of nationalCases) {
    if (String(c.status).toUpperCase() === 'DECIDED') continue; // already decided — nothing to monitor
    const url = String(c.docketUrl || '');
    if (!url.includes('supremecourt.gov/docket')) {
      console.log(`  [skip] ${c.title}: docketUrl is not a SCOTUS docket page`);
      continue;
    }
    const r = await fetchUrl(url);
    if (r.status !== 200 || !r.body) {
      console.log(`  [could not verify] ${c.title}: HTTP ${r.status || 'ERR'}${r.error ? `, ${r.error}` : ''}`);
      continue;
    }
    const entry = scotusLatestEntry(r.body);
    if (!entry) {
      console.log(`  [could not verify] ${c.title}: no docket entries parsed — page restructured?`);
      continue;
    }
    const baselineSrc = c.lastDocketDate || c.decided || null;
    const baseline = parseBaselineDate(baselineSrc);
    const live = parseDocketDate(entry.date);
    if (live === null) {
      console.log(`  [could not verify] ${c.title}: unparseable entry date (${entry.date})`);
      continue;
    }
    // baseline === null means nothing has been recorded as reflected yet (a newly
    // added case, or one predating the lastDocketDate field) — treat the latest
    // entry as new so the argument/decision registers, then stamp lastDocketDate.
    if (baseline === null || live > baseline) {
      const decision = isScotusDecision(entry.text);
      const detail = `${entry.date}${decision ? ' [DECISION]' : ''}: ${entry.text.slice(0, 200)}`;
      console.log(`  [CHANGED] ${c.title}: ${detail}`);
      detections.push({ kind: 'scotus', slug: c.id, detail });
      if (!dryRun) await applyScotusChange(c, entry, decision);
    } else {
      console.log(`  [ok] ${c.title}: latest entry ${entry.date} (baseline ${baselineSrc}) — no change`);
    }
  }
  return detections;
}

/** Apply a SCOTUS docket change: decision → rewrite summary; else update note/status. */
async function applyScotusChange(c: NationalCase, entry: { date: string; text: string }, decision: boolean): Promise<void> {
  const iso = toIsoDate(entry.date) || entry.date;
  if (decision) {
    // Prefer a real opinion PDF; pending cases carry the docket page as opinionUrl.
    let text = entry.text;
    if (c.opinionUrl && c.opinionUrl.endsWith('.pdf') && !c.opinionUrl.includes('/docket/')) {
      const pdf = await fetchToTempFile(c.opinionUrl);
      if (pdf) {
        const t = pdfToText(pdf);
        try { fs.unlinkSync(pdf); } catch { /* best effort */ }
        if (t) text = t;
      }
    }
    const summary = await decisionSummary(c.title, text);
    if (summary) {
      c.summary = summary;
      c.status = 'DECIDED';
      c.decided = toLongFromDocket(entry.date) || entry.date;
      c.lastDocketDate = iso;
      console.log(`    → rewrote summary + status=DECIDED for ${c.id}`);
      return;
    }
    // Decision detected but LLM unavailable: do NOT advance the baseline, so
    // the decision summary is retried on the next run.
    console.warn(`    → decision detected but LLM summary unavailable — will retry next run`);
    return;
  }
  // Merely argued / routine filing: record in the note, leave the summary intact.
  const stamp = `${entry.date}: ${timelineLabel(entry.text)}`;
  c.note = c.note ? `${c.note} ${stamp}` : stamp;
  // Argued-but-undecided maps to ACTIVE (legend: "Pending before the Court
  // after argument, awaiting a decision"). 'ARGUED' is not a NationalCaseStatus
  // and has no STATUS_STYLES entry, so it must not be written.
  if (/^argued/i.test(entry.text)) c.status = 'ACTIVE';
  c.lastDocketDate = iso;
  console.log(`    → noted docket movement for ${c.id}`);
}

// --- discovery: CO federal (CourtListener) ----------------------------------
interface ClSearchHit {
  caseName: string;
  docketNumber: string;
  courtId: string;
  courtName: string;
  dateFiled: string;
  absUrl: string;
}

async function discoverCoFederal(token: string | undefined, known: { dockets: Set<string>; names: Set<string> }): Promise<ClSearchHit[]> {
  console.log('\nNew CO-federal case discovery (CourtListener API):');
  if (!token) {
    console.log('  [SKIPPED] COURTLISTENER_API_TOKEN not set — CO-federal discovery could not run');
    return [];
  }
  const r = await fetchUrl(CL_SEARCH, { Authorization: `Token ${token}`, Accept: 'application/json' });
  if (r.status !== 200 || !r.body) {
    console.log(`  [could not verify] HTTP ${r.status || 'ERR'}${r.error ? `, ${r.error}` : ''}`);
    return [];
  }
  let data: { results?: Record<string, unknown>[] };
  try {
    data = JSON.parse(r.body);
  } catch {
    console.log('  [could not verify] response is not JSON — bot wall?');
    return [];
  }
  const hits: ClSearchHit[] = [];
  for (const item of data.results ?? []) {
    const caseName = String(item.caseName ?? '');
    const docketNumber = String(item.docketNumber ?? '');
    const courtId = String(item.court_id ?? '');
    const dateFiled = String(item.dateFiled ?? '');
    if (!CO_COURTS.has(courtId)) continue;
    if (!dateFiled || dateFiled < DISCOVERY_MIN_FILED) continue;
    if (known.dockets.has(norm(docketNumber)) || known.names.has(norm(caseName))) continue;
    const relUrl = String(item.docket_absolute_url ?? '');
    hits.push({
      caseName,
      docketNumber,
      courtId,
      courtName: String(item.court ?? ''),
      dateFiled,
      absUrl: relUrl ? `https://www.courtlistener.com${relUrl}` : '',
    });
  }
  if (hits.length === 0) console.log(`  [ok] no new Colorado federal 2A dockets in ${(data.results ?? []).length} result(s)`);
  else for (const h of hits) console.log(`  [NEW CASE] ${h.caseName} (${h.docketNumber}, ${h.courtName}, filed ${h.dateFiled})`);
  return hits;
}

// --- discovery: SCOTUS (Granted & Noted List PDF) ---------------------------
function currentTermYear(now = new Date()): number {
  // October Term: Oct–Dec belongs to the current year, Jan–Sep to the prior year.
  return now.getMonth() >= 9 ? now.getFullYear() : now.getFullYear() - 1;
}

function parseGrantedNotedList(text: string): GnlEntry[] {
  const entries: GnlEntry[] = [];
  let cur: GnlEntry | null = null;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (/^NOTE:/.test(line)) break; // the NOTE section lists already-disposed cases — not new grants
    const m = line.match(/^(\d{2}-\d+)(?:\)\d)?\s+([CAQ][SFOTM][XYH])\s+(.+)$/);
    if (m) {
      cur = { caseNumber: m[1], code: m[2], name: m[3].trim() };
      entries.push(cur);
      continue;
    }
    if (!cur) continue;
    const court = line.match(/Court:\s*([^G]*?)\s{2,}Granted:/) || line.match(/Court:\s*(.+?)(?:\s{2,}|$)/);
    const granted = line.match(/Granted:\s*(\d{1,2}\/\d{1,2}\/\d{2,4})/);
    const arg = line.match(/Argument Date:\s*(\d{1,2}\/\d{1,2}\/\d{2,4})/);
    if (court) cur.court = court[1].trim();
    if (granted) cur.granted = granted[1];
    if (arg) cur.argumentDate = arg[1];
  }
  return entries;
}

async function discoverScotus(knownNumbers: Set<string>): Promise<GnlEntry[]> {
  console.log('\nNew SCOTUS case discovery (Granted & Noted List PDF):');
  const yy = String(currentTermYear() % 100).padStart(2, '0');
  const url = `https://www.supremecourt.gov/orders/${yy}grantednotedlist.pdf`;
  const pdf = await fetchToTempFile(url);
  if (!pdf) {
    console.log(`  [could not verify] could not fetch ${url}`);
    return [];
  }
  const text = pdfToText(pdf);
  try { fs.unlinkSync(pdf); } catch { /* best effort */ }
  if (!text) {
    console.log('  [could not verify] pdftotext failed or PDF unreadable');
    return [];
  }
  const entries = parseGrantedNotedList(text);
  const hits = entries.filter(
    (e) => SCOTUS_2A_RE.test(e.name) && !knownNumbers.has(e.caseNumber),
  );
  if (hits.length === 0) console.log(`  [ok] no new 2A cert grants in ${entries.length} Granted & Noted List entries`);
  else for (const h of hits) console.log(`  [NEW CASE] No. ${h.caseNumber} ${h.name} (granted ${h.granted ?? '?'}${h.argumentDate ? `, argument ${h.argumentDate}` : ''})`);
  return hits;
}

// --- formatting new cases ---------------------------------------------------
async function formatNewCoCase(hit: ClSearchHit): Promise<CoCase | null> {
  if (!hit.absUrl) return null;
  const r = await fetchUrl(hit.absUrl);
  if (r.status !== 200 || !r.body) return null;
  const entry = clLatestEntry(r.body);
  const text = entry ? entry.text : stripTags(r.body).slice(0, 3000);
  const draft = await draftCase('co', hit.caseName, text);
  if (!draft || !draft.summary) return null;
  const filedIso = hit.dateFiled; // already YYYY-MM-DD from the API
  const slug = hit.caseName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  return {
    slug: slug || `co-${hit.docketNumber}`,
    title: hit.caseName,
    court: hit.courtName || 'U.S. District Court',
    docket: hit.docketNumber,
    filed: isoToLong(filedIso),
    docket_url: hit.absUrl,
    note: AUTO_NOTE,
    plaintiffs: draft.plaintiffs || null,
    defendants: draft.defendants || null,
    status: 'active',
    summary: draft.summary,
    timeline: [{ date: filedIso, label: `Complaint filed (${hit.docketNumber})` }],
    sources: [{ label: 'CourtListener docket', url: hit.absUrl }],
  };
}

async function formatNewScotusCase(entry: GnlEntry): Promise<NationalCase | null> {
  const caseNo = entry.caseNumber;
  const docketUrl = `https://www.supremecourt.gov/docket/docketfiles/html/public/${caseNo}.html`;
  const r = await fetchUrl(docketUrl);
  if (r.status !== 200 || !r.body) return null;
  const text = stripTags(r.body).slice(0, 4000);
  const draft = await draftCase('scotus', entry.name, text);
  if (!draft || !draft.summary) return null;
  const term = currentTermYear();
  const argLong = entry.argumentDate ? toLongDate(entry.argumentDate) : null;
  return {
    id: `scotus-${caseNo}`,
    title: titleCase(entry.name),
    caseNumber: `No. ${caseNo}, October Term ${term}`,
    filed: null,
    decided: null,
    argumentDate: argLong || undefined,
    opinionUrl: docketUrl,
    docketUrl,
    petitioners: draft.petitioners || 'Petitioners: (see docket)',
    respondents: draft.respondents || 'Respondents: (see docket)',
    question: draft.question || '',
    status: entry.argumentDate ? 'SCHEDULED FOR ARGUMENT' : 'WRIT GRANTED',
    summary: draft.summary,
    note: AUTO_NOTE,
  };
}

// --- self-test (in-memory guard, runs before any network call) --------------
function selfTest(): void {
  const assert = (cond: boolean, msg: string): void => {
    if (!cond) throw new Error(`self-test failed: ${msg}`);
  };
  assert(parseDocketDate('Sep 04 2026') === Date.UTC(2026, 8, 4), 'SCOTUS date parse');
  assert(parseDocketDate('Dec 8, 2026') === Date.UTC(2026, 11, 8), 'CourtListener date parse');
  assert(parseBaselineDate('2023-10-01') === Date.UTC(2023, 9, 1), 'ISO full date');
  assert(parseBaselineDate('2023-11') === Date.UTC(2023, 10, 30), 'ISO year-month → end of month');
  assert(parseBaselineDate('2026') === Date.UTC(2026, 11, 31), 'ISO year → Dec 31');
  assert(parseBaselineDate('June 23, 2022') === Date.UTC(2022, 5, 23), 'named month baseline');
  assert(parseDocketDate('Sep 04 2026')! < parseDocketDate('Dec 8, 2026')!, 'date ordering');
  assert(toIsoDate('Dec 4, 2026') === '2026-12-04', 'ISO date conversion');
  assert(isScotusDecision('Judgment REVERSED and case REMANDED. Thomas, J., delivered the opinion of the Court'), 'SCOTUS decision detected');
  assert(!isScotusDecision('Argued. For petitioners: ...'), 'argument is not a decision');
  assert(isCoDecision('FINAL JUDGMENT entered in favor of defendant'), 'CO decision detected');
  assert(!isCoDecision('NOTICE of Supplemental Authorities'), 'routine filing is not a decision');
  // Garcia doc#95 regression: attachment descriptions name ANOTHER case's order
  // (Ortega v. Lujan Grisham, D.N.M.) and must not mark the host case decided.
  const garciaDoc95 = 'NOTICE of Supplemental Authorities by Plaintiffs Alicia Garcia, Rocky Mountain Gun Owners (Attachments: # 1 Exhibit 1 - Order Granting Summary Judgment, # 2 Exhibit 2 - Final Judgment, # 3 Exhibit 3 - Order Granting Stipulated Injunction)(McCoy, Michael) (Entered: 12/08/2026)';
  assert(isCoDecision(garciaDoc95), 'raw Garcia text WOULD false-positive (documents the bug)');
  assert(!isCoDecision(stripAttachments(garciaDoc95)), 'Garcia attachment block stripped → not a decision');
  assert(stripAttachments(garciaDoc95).startsWith('NOTICE of Supplemental Authorities'), 'strip keeps the entry action');
  assert(isCoDecision(stripAttachments('ORDER GRANTING SUMMARY JUDGMENT (Attachments: # 1 Proposed Judgment)')), 'real CO order still detected after stripping');
  assert(!isCoDecision('MOTION for summary judgment by Defendant'), 'a party\'s SJ motion is a request, not a decision');
  const gnl = parseGrantedNotedList(
    '26-452     CFX   DAVENPORT V. ASSOCIATION OF NEW JERSEY RIFLE & PISTOL CLUBS, INC.\n' +
      '                 Court: USCA-3                       Granted: 12/16/26\n',
  );
  assert(gnl.length === 1 && gnl[0].caseNumber === '26-452' && gnl[0].granted === '12/16/26', 'granted/noted list parse');
  assert(SCOTUS_2A_RE.test('DAVENPORT V. ASSOCIATION OF NEW JERSEY RIFLE & PISTOL CLUBS, INC.'), 'Davenport matches 2A filter');
  assert(!SCOTUS_2A_RE.test('RISEANDSHINE CORP. V. PEPSICO, INC.'), 'non-2A case rejected');
  assert(knownScotusNumbers([{ caseNumber: 'No. 25-238, October Term 2025 (consolidated with Grant v. Higgins, No. 25-566)' } as NationalCase]).has('25-566'), 'consolidated number extracted');
  const coKnown = knownCoKeys([{ docket: '1:26-cv-01929 (lead case, consolidated with 1:26-cv-01950)', title: 'DOJ v. Denver & Colorado' } as CoCase]);
  assert(coKnown.dockets.has(norm('1:26-cv-01950')), 'consolidated CO docket tracked');
  assert(!coKnown.dockets.has(norm('1:23-cv-01998')), 'untracked CO docket not known');
}

// --- main -------------------------------------------------------------------
async function main(): Promise<number> {
  const dryRun = process.argv.includes('--dry-run');
  selfTest();
  console.log(`Litigation tracker update — ${new Date().toISOString()}${dryRun ? ' [DRY RUN]' : ''}\n`);

  const coPath = path.join(process.cwd(), CO_CASES_REL);
  const natPath = path.join(process.cwd(), NATIONAL_CASES_REL);
  let coCases: CoCase[] = [];
  let nationalCases: NationalCase[] = [];
  try {
    coCases = JSON.parse(fs.readFileSync(coPath, 'utf8')) as CoCase[];
  } catch (err) {
    console.error(`[litigation] ${CO_CASES_REL} unreadable: ${err}`);
    return 1;
  }
  try {
    nationalCases = JSON.parse(fs.readFileSync(natPath, 'utf8')) as NationalCase[];
  } catch (err) {
    console.error(`[litigation] ${NATIONAL_CASES_REL} unreadable: ${err}`);
    return 1;
  }

  const detections: Detection[] = [];
  detections.push(...(await monitorCoCases(coCases, dryRun)));
  detections.push(...(await monitorNationalCases(nationalCases, dryRun)));

  // Discovery.
  const coKnown = knownCoKeys(coCases);
  const newCo = await discoverCoFederal(process.env.COURTLISTENER_API_TOKEN, coKnown);
  const newScotus = await discoverScotus(knownScotusNumbers(nationalCases));

  if (dryRun) {
    console.log('\n--- DRY RUN: no files written, nothing committed ---');
    console.log(`Detections: ${detections.length} docket change(s); ${newCo.length} new CO case(s); ${newScotus.length} new SCOTUS case(s).`);
    return 0;
  }

  // Format + append new cases (vLLM drafts; failures skip and retry next run).
  let coAdded = 0;
  let natAdded = 0;
  for (const hit of newCo) {
    const formatted = await formatNewCoCase(hit);
    if (formatted) {
      coCases.push(formatted);
      coKnown.dockets.add(norm(formatted.docket || ''));
      coKnown.names.add(norm(formatted.title));
      coAdded++;
      console.log(`[litigation] added CO case: ${formatted.title}`);
    } else {
      console.warn(`[litigation] CO case draft unavailable — skipped (retry next run): ${hit.caseName}`);
    }
  }
  const natKnown = knownScotusNumbers(nationalCases);
  for (const entry of newScotus) {
    const formatted = await formatNewScotusCase(entry);
    if (formatted) {
      nationalCases.push(formatted);
      natKnown.add(entry.caseNumber);
      natAdded++;
      console.log(`[litigation] added SCOTUS case: ${formatted.title}`);
    } else {
      console.warn(`[litigation] SCOTUS case draft unavailable — skipped (retry next run): No. ${entry.caseNumber}`);
    }
  }

  // All LLM work is done. Release the lane if WE started it this run; a
  // pre-existing lane (a Hermes profile is using it) is left untouched.
  shutdownVllm();

  const coChanged = detections.some((d) => d.kind === 'co') || coAdded > 0;
  const natChanged = detections.some((d) => d.kind === 'scotus') || natAdded > 0;

  if (!coChanged && !natChanged) {
    recordCheck([CO_CASES_REL, NATIONAL_CASES_REL], 'up-to-date');
    console.log('\n[litigation] no content changes — nothing committed (clean no-op run)');
    return 0;
  }

  if (coChanged) fs.writeFileSync(coPath, JSON.stringify(coCases, null, 2) + '\n');
  if (natChanged) fs.writeFileSync(natPath, JSON.stringify(nationalCases, null, 2) + '\n');
  recordCheck([CO_CASES_REL, NATIONAL_CASES_REL], 'updated');
  console.log(`\n[litigation] wrote ${coChanged ? CO_CASES_REL : ''}${coChanged && natChanged ? ' + ' : ''}${natChanged ? NATIONAL_CASES_REL : ''}`);

  try {
    const addPaths = [coChanged ? CO_CASES_REL : null, natChanged ? NATIONAL_CASES_REL : null].filter(Boolean) as string[];
    execFileSync('git', ['add', ...addPaths], { cwd: process.cwd(), stdio: 'pipe' });
    execFileSync('git', ['commit', '-m', 'data(litigation): tracker update (freshness job)'], { cwd: process.cwd(), stdio: 'pipe' });
    execFileSync('git', ['push', 'origin', 'main'], { cwd: process.cwd(), stdio: 'pipe' });
    console.log('[litigation] committed + pushed');
  } catch (err) {
    console.error(`[litigation] commit/push FAILED: ${err}`);
    return 1;
  }
  return 0;
}

main()
  .then((code) => process.exit(code))
  .catch((e) => {
    console.error(`update-litigation: unexpected error: ${e instanceof Error ? e.message : e}`);
    process.exit(2);
  });