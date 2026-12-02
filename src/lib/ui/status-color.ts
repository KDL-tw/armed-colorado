import type { NationalCaseStatus } from "@/lib/data/national-cases";

/**
 * Status word colors for the litigation pages.
 *
 * The National Landmark 2A Cases section uses the six NationalCaseStatus
 * values (exact map below). The Current Colorado Litigation section statuses
 * are free-form strings driven by the litigation_cases data (Supabase or
 * fallback, e.g. "active", "ACTIVE (STAYED)"), matched by keyword via
 * statusColorClass.
 *
 * Gold (amber-600) is used for WRIT GRANTED over yellow for readability on
 * a white background.
 */
export const STATUS_STYLES: Record<NationalCaseStatus, string> = {
  DECIDED: "text-blue-600",
  ACTIVE: "text-green-600",
  "WRIT GRANTED": "text-amber-600",
  "WRIT DENIED": "text-red-600",
  "SCHEDULED FOR CONFERENCE": "text-orange-600",
  "SCHEDULED FOR ARGUMENT": "text-purple-600",
};

/**
 * Map a free-form status string to a color class. First match wins; an
 * unrecognized status falls back to text-muted rather than guessing a color.
 * Checked in priority order: closed-on-the-merits (blue) > procedural
 * scheduling (purple/orange) > writ-granted (amber) > terminated negatively
 * (red) > live/pending (green).
 */
export function statusColorClass(status: string): string {
  const s = status.toLowerCase().trim();
  if (s.includes("decided") || s.includes("judgment")) return STATUS_STYLES.DECIDED;
  if (
    s.includes("scheduled for argument") ||
    s.includes("set for argument") ||
    s.includes("argument scheduled")
  ) {
    return STATUS_STYLES["SCHEDULED FOR ARGUMENT"];
  }
  if (
    s.includes("scheduled for conference") ||
    s.includes("conference scheduled")
  ) {
    return STATUS_STYLES["SCHEDULED FOR CONFERENCE"];
  }
  if (s.includes("writ granted") || s.includes("certiorari granted")) {
    return STATUS_STYLES["WRIT GRANTED"];
  }
  if (
    /(dismissed|dropped|denied|lost|terminated|closed|withdrawn)/.test(s)
  ) {
    return STATUS_STYLES["WRIT DENIED"]; // same semantics: closed without a merits win
  }
  if (
    s.includes("active") ||
    s.includes("stayed") ||
    s.includes("pending") ||
    s.includes("open") ||
    s.includes("ongoing")
  ) {
    return STATUS_STYLES.ACTIVE;
  }
  return "text-muted";
}
