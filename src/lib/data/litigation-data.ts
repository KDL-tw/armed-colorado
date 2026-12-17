/**
 * Litigation case data loader.
 *
 * The /litigation tracker's case data lives in JSON files under data/litigation/
 * so the local litigation freshness job can update them in place (commit + push
 * → live on the next request). These JSON files are the SOURCE OF TRUTH for
 * case content; the hand-authored FALLBACK_CASES / NATIONAL_CASES TypeScript
 * constants are legacy seed data and are no longer read by the page.
 *
 * Server-only (fs). Do not import from a client component.
 */
import fs from "fs";
import path from "path";
import type { LitigationCase } from "./fallback";
import type { NationalCase } from "./national-cases";

const DATA_DIR = path.join(process.cwd(), "data", "litigation");
const CO_CASES_PATH = path.join(DATA_DIR, "co-cases.json");
const NATIONAL_CASES_PATH = path.join(DATA_DIR, "national-cases.json");

/** Repo-relative paths, for data-freshness lookups. */
export const CO_CASES_REL = "data/litigation/co-cases.json";
export const NATIONAL_CASES_REL = "data/litigation/national-cases.json";

function readJson<T>(filePath: string, label: string): T[] {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8")) as T[];
  } catch (error) {
    console.error(`Error loading ${label} from ${filePath}:`, error);
    return [];
  }
}

/** Colorado federal/state cases shown in "Current Colorado Litigation". */
export function loadCoCases(): LitigationCase[] {
  return readJson<LitigationCase>(CO_CASES_PATH, "CO litigation cases");
}

/** National landmark 2A cases shown in "National Landmark 2A Cases". */
export function loadNationalCases(): NationalCase[] {
  return readJson<NationalCase>(NATIONAL_CASES_PATH, "national cases");
}