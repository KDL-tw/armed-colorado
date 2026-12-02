import type { Metadata } from "next";
import Link from "next/link";
import { getLitigationCases } from "@/lib/data/queries";
import { ContentShell } from "@/components/ContentShell";
import {
  NATIONAL_CASES,
  STATUS_LEGEND,
  type NationalCase,
  type NationalCaseStatus,
} from "@/lib/data/national-cases";

export const metadata: Metadata = {
  title: "Litigation Tracker",
};

/** Status word colors (national section badge + legend). Gold (amber-600) over yellow for WRIT GRANTED: readable on a white background. */
const STATUS_STYLES: Record<NationalCaseStatus, string> = {
  DECIDED: "text-blue-600",
  ACTIVE: "text-green-600",
  "WRIT GRANTED": "text-amber-600",
  "WRIT DENIED": "text-red-600",
  "SCHEDULED FOR CONFERENCE": "text-orange-600",
  "SCHEDULED FOR ARGUMENT": "text-purple-600",
};

function NationalCaseItem({ c }: { c: NationalCase }) {
  return (
    <li className="border-t border-navy/10 pt-6">
      {/* Title (→ official opinion) left, status badge far right — same pattern as the Colorado list */}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-3xl text-navy">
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

      <section className="mt-12">
        <h2 className="font-display text-[33px] text-navy">
          Current Colorado Litigation
        </h2>
        <ul className="mt-6 space-y-6">
          {cases.map((c) => (
            <li key={c.slug} className="border-t border-navy/10 pt-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-3xl text-navy">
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
                <span className="text-xs uppercase tracking-wider text-muted">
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
                <p className="max-w-3xl text-sm text-muted">{c.defendants}</p>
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
      </section>

      <section className="mt-16">
        <h2 className="font-display text-[33px] text-navy">
          National Landmark 2A Cases
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Major Second Amendment decisions of the Supreme Court of the United
          States, in order of decision. Titles link to the official majority
          opinion.
        </p>
        <ul className="mt-6 space-y-6">
          {NATIONAL_CASES.map((c) => (
            <NationalCaseItem key={c.id} c={c} />
          ))}
        </ul>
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
