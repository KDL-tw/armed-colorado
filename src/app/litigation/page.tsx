import type { Metadata } from "next";
import Link from "next/link";
import { getLitigationCases } from "@/lib/data/queries";
import { ContentShell } from "@/components/ContentShell";
import {
  STATUS_LEGEND,
  type NationalCase,
} from "@/lib/data/national-cases";
import { loadNationalCases, CO_CASES_REL } from "@/lib/data/litigation-data";
import { STATUS_STYLES, statusColorClass } from "@/lib/ui/status-color";
import { DataStamp } from "@/components/DataStamp";
import { getDataFreshness } from "@/lib/data/freshness";
import { LitigationStatusFilter } from "./LitigationStatusFilter";

export const metadata: Metadata = {
  title: "Litigation Tracker",
};

// Render per request: the "last checked / last updated" note must reflect the
// case data on disk, which the litigation freshness job rewrites in place —
// a static build would freeze the note at build time.
export const dynamic = "force-dynamic";

function NationalCaseItem({ c }: { c: NationalCase }) {
  return (
    <li
      data-litigation-status={c.status}
      className="border-t border-navy/10 pt-6"
    >
      {/* Title (→ official opinion) left, status badge far right — same pattern as the Colorado list.
          No flex-wrap: a long title must shrink+wrap (min-w-0) rather than push the badge to line 2. */}
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="min-w-0 font-display text-2xl text-navy">
          <a
            href={c.opinionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-oxblood"
          >
            {c.title}
          </a>
        </h3>
        <span
          className={`text-xs font-bold uppercase tracking-wider ${STATUS_STYLES[c.status]}`}
        >
          {c.status}
        </span>
      </div>
      <p className="mt-1 text-sm text-muted">{c.caseNumber}</p>
      {/* Filed date and decided date on ONE line, several spaces apart */}
      <p className="mt-1 flex flex-wrap gap-x-10 text-sm text-muted">
        <span>Filed {c.filed ?? "—"}</span>
        {c.decided ? (
          <span>Decided {c.decided}</span>
        ) : c.argumentDate ? (
          <span>Oral argument {c.argumentDate}</span>
        ) : null}
      </p>
      {c.note ? (
        <p className="mt-2 max-w-3xl border-l-2 border-amber/40 pl-3 text-sm text-muted">
          {c.note}
        </p>
      ) : null}
      <p className="mt-2 max-w-3xl text-sm text-muted">{c.petitioners}</p>
      <p className="max-w-3xl text-sm text-muted">{c.respondents}</p>
      {/* The question the case presents */}
      <p className="mt-2 max-w-3xl text-sm italic text-muted">{c.question}</p>
      <p className="mt-3 max-w-3xl text-muted">{c.summary}</p>
    </li>
  );
}

export default async function LitigationPage() {
  const cases = await getLitigationCases();
  const nationalCases = loadNationalCases();

  // Data freshness for the litigation tracker job (CO cases are the actively
  // tracked list; the job records checks for both case files on every run).
  const casesFresh = await getDataFreshness({ file: CO_CASES_REL });

  // Filter options: every status present in either case list, deduped
  // case-insensitively (CO statuses are lowercase, national ones uppercase)
  // and displayed uppercase to match the status badges.
  const seenStatuses = new Set<string>();
  const statusOptions: string[] = [];
  for (const c of [...cases, ...nationalCases]) {
    const key = c.status.trim().toLowerCase();
    if (!key || seenStatuses.has(key)) continue;
    seenStatuses.add(key);
    statusOptions.push(c.status.trim().toUpperCase());
  }
  statusOptions.sort((a, b) => a.localeCompare(b));

  return (
    <ContentShell width="5xl">
      <p className="text-sm uppercase tracking-[0.2em] text-oxblood">Courts</p>
      <h1 className="mt-3 font-display text-4xl text-navy md:text-5xl">
        2A Litigation Tracker
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Digestible status updates on Second Amendment and firearms litigation
        involving Colorado. Not a substitute for PACER or counsel.
      </p>

      {/* Data freshness for the litigation tracker job */}
      <DataStamp
        checkedAt={casesFresh.checkedAt}
        updatedAt={casesFresh.updatedAt}
        className="mt-4"
      />

      <div className="mt-8">
        <label
          htmlFor="litigation-status-filter"
          className="mb-1 block text-xs uppercase tracking-wider text-muted"
        >
          Filter by Status
        </label>
        <select
          id="litigation-status-filter"
          className="w-full max-w-xs rounded border border-navy/20 px-3 py-2 text-sm outline-none focus:border-navy focus:ring-1 focus:ring-navy"
        >
          <option value="">All Statuses</option>
          {statusOptions.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <LitigationStatusFilter />

      <section className="mt-12">
        <h2 className="font-display text-3xl text-navy">
          Current Colorado Litigation
        </h2>
        <ul id="co-cases-list" className="mt-6 space-y-6">
          {cases.map((c) => (
            <li
              key={c.slug}
              data-litigation-status={c.status}
              className="border-t border-navy/10 pt-6"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="min-w-0 font-display text-2xl text-navy">
                  {c.docket_url ? (
                    <a
                      href={c.docket_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-oxblood"
                    >
                      {c.title}
                    </a>
                  ) : (
                    <Link
                      href={`/litigation/${c.slug}`}
                      className="hover:text-oxblood"
                    >
                      {c.title}
                    </Link>
                  )}
                </h2>
                <span
                  className={`text-xs font-bold uppercase tracking-wider ${statusColorClass(c.status)}`}
                >
                  {c.status}
                </span>
              </div>
              {c.docket ? (
                <p className="mt-1 text-sm text-muted">{c.docket}</p>
              ) : null}
              {c.filed ? (
                <p className="mt-1 text-sm text-muted">
                  Complaint filed {c.filed}
                </p>
              ) : null}
              {c.plaintiffs ? (
                <p className="mt-2 max-w-3xl text-sm text-muted">
                  {c.plaintiffs}
                </p>
              ) : null}
              {c.defendants ? (
                <p className="max-w-3xl text-sm text-muted">
                  {c.defendants}
                </p>
              ) : null}
              {!c.plaintiffs && !c.defendants && c.parties ? (
                <p className="mt-2 max-w-3xl text-sm text-muted">
                  {c.parties}
                </p>
              ) : null}
              {c.note ? (
                <p className="mt-2 max-w-3xl border-l-2 border-amber/40 pl-3 text-sm text-muted">
                  {c.note}
                </p>
              ) : null}
              <p className="mt-3 max-w-3xl text-muted">{c.summary}</p>
              <Link
                href={`/litigation/${c.slug}`}
                className="mt-2 inline-block text-sm text-amber hover:underline"
              >
                Case details →
              </Link>
            </li>
          ))}
        </ul>
        <p
          data-litigation-empty-for="co-cases-list"
          className="mt-6 text-sm text-muted"
          style={{ display: "none" }}
        >
          No Colorado cases match this status.
        </p>
      </section>

      <section className="mt-16">
        <h2 className="font-display text-3xl text-navy">
          National Landmark 2A Cases
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Major Second Amendment decisions of the Supreme Court of the United
          States, in order of decision. Titles link to the official majority
          opinion.
        </p>
        <ul id="national-cases-list" className="mt-6 space-y-6">
          {nationalCases.map((c) => (
            <NationalCaseItem key={c.id} c={c} />
          ))}
        </ul>
        <p
          data-litigation-empty-for="national-cases-list"
          className="mt-6 text-sm text-muted"
          style={{ display: "none" }}
        >
          No national cases match this status.
        </p>
      </section>

      {/* Legend at the bottom of the page */}
      <section className="mt-16">
        <h2 className="font-display text-2xl text-navy">Status legend</h2>
        <dl className="mt-4 max-w-3xl">
          {STATUS_LEGEND.map((s) => (
            <div
              key={s.status}
              className="grid grid-cols-1 gap-x-6 gap-y-1 border-t border-navy/10 py-3 first:border-t-0 sm:grid-cols-[max-content_1fr]"
            >
              <dt
                className={`whitespace-nowrap text-sm font-bold uppercase tracking-wider ${STATUS_STYLES[s.status]}`}
              >
                {s.status}
              </dt>
              <dd className="text-sm text-muted">{s.description}</dd>
            </div>
          ))}
        </dl>
      </section>
    </ContentShell>
  );
}