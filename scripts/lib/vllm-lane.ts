/**
 * vllm-lane.ts — shared local vLLM qwen4 lane client + container lifecycle.
 *
 * Used by the local LLM jobs (update-litigation.ts, fetch-billwatch-2027.ts).
 * Lifecycle per the owner's design (2026-12-17): if the lane is already up
 * (almost certainly a Hermes profile is using it) use it and NEVER stop it; if
 * it is down, start it, do the work, then stop it. We only ever stop a
 * container we started ourselves.
 *
 * Local-first: every call hits the local vLLM lane, no cloud LLM. Run from the
 * repo root via `npx tsx scripts/<job>.ts`; this module is a plain relative
 * import (not from src/), so the jobs stay standalone.
 */
import { execFileSync } from 'child_process';

// --- lane config ------------------------------------------------------------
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
 *   started it so shutdownVllm() stops it afterwards.
 */
async function ensureVllmUp(): Promise<boolean> {
  if (await vllmHealthy()) return true;
  if (vllmContainerRunning()) {
    console.log('[vllm-lane] container up, model loading — waiting for health');
    return waitForVllmHealthy(VLLM_START_TIMEOUT_MS);
  }
  console.log(`[vllm-lane] lane down — starting ${VLLM_CONTAINER} via make up`);
  try {
    execFileSync('make', ['up', `SVC=${VLLM_CONTAINER}`], {
      cwd: VLLM_DIR,
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 120_000,
    });
  } catch (err) {
    console.warn(`[vllm-lane] make up failed: ${err instanceof Error ? err.message : String(err)}`);
    return false;
  }
  vllmStartedByUs = true;
  return waitForVllmHealthy(VLLM_START_TIMEOUT_MS);
}

/** Stop the lane ONLY if this run started it. Never touches a pre-existing lane. */
export function shutdownVllm(): void {
  if (!vllmStartedByUs) return;
  console.log('[vllm-lane] stopping lane (we started it this run)');
  try {
    execFileSync('podman', ['stop', VLLM_CONTAINER], { stdio: ['ignore', 'pipe', 'ignore'], timeout: 120_000 });
  } catch (err) {
    console.warn(`[vllm-lane] podman stop failed: ${err instanceof Error ? err.message : String(err)}`);
  }
  vllmStartedByUs = false;
}

/** One chat completion against the local vLLM lane. Returns text or null. */
export async function llmChat(prompt: string, maxTokens = 400): Promise<string | null> {
  if (!(await ensureVllmUp())) {
    console.warn('[vllm-lane] lane unavailable — skipped (retry next run)');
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
      console.warn(`[vllm-lane] HTTP ${res.status} — skipped (retry next run)`);
      return null;
    }
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return (data.choices?.[0]?.message?.content || '').trim() || null;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn(`[vllm-lane] FAILED (${msg}) — skipped, will retry next run`);
    return null;
  }
}