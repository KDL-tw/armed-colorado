import type { GunBillCatalogEntry, GunBillCatalogYear } from './types';
import fs from 'fs';
import path from 'path';

const CATALOG_FILE = 'gun-bill-catalog-20260828.json';
const CATALOG_2027_FILE = 'gun-bill-catalog-2027.json';
const CATALOG_PATH = path.join(process.cwd(), 'data', CATALOG_FILE);
const CATALOG_2027_PATH = path.join(process.cwd(), 'data', CATALOG_2027_FILE);

/** Repo-relative path of the catalog file, for data-freshness lookups. */
export const GUN_BILL_CATALOG_REL = `data/${CATALOG_FILE}`;
/** Repo-relative path of the 2027-session catalog (written by the billwatch job). */
export const GUN_BILL_CATALOG_2027_REL = `data/${CATALOG_2027_FILE}`;

function readCatalogFile(filePath: string): GunBillCatalogYear[] {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return [];
  }
}

/**
 * Load catalog data from the server: the historical catalog plus the
 * 2027-session catalog when the billwatch job has created it. The 2027 file
 * does not exist until the session starts, so the merge is a no-op today.
 */
export async function loadGunBillCatalog(): Promise<GunBillCatalogYear[]> {
  let historical: GunBillCatalogYear[] = [];
  try {
    historical = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
  } catch (error) {
    console.error('Error loading catalog from file:', error);
  }
  const session2027 = fs.existsSync(CATALOG_2027_PATH)
    ? readCatalogFile(CATALOG_2027_PATH)
    : [];
  return [...historical, ...session2027];
}

/**
 * Which catalog file the freshness stamp should follow: the 2027-session file
 * once the billwatch job has created it (the actively-updated file during the
 * session), otherwise the historical catalog.
 */
export function getGunBillStampFile(): string {
  return fs.existsSync(CATALOG_2027_PATH)
    ? GUN_BILL_CATALOG_2027_REL
    : GUN_BILL_CATALOG_REL;
}

/**
 * Get catalog for a specific year
 */
export function getYearData(
  catalog: GunBillCatalogYear[],
  year: number
): GunBillCatalogEntry[] {
  const yearData = catalog.find((y) => y.year === year);
  return yearData?.bills || [];
}
