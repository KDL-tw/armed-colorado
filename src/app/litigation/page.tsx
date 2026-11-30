import type { Metadata } from "next";
import Link from "next/link";
import { getLitigationCases } from "@/lib/data/queries";
import { ContentShell } from "@/components/ContentShell";

export const metadata: Metadata = {
  title: "Litigation Tracker",
};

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

      <ul className="mt-12 space-y-6">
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
                  <Link href={`/litigation/${c.slug}`} className="hover:text-oxblood">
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
              <p className="mt-2 max-w-3xl text-sm text-muted">{c.plaintiffs}</p>
            ) : null}
            {c.defendants ? (
              <p className="max-w-3xl text-sm text-muted">{c.defendants}</p>
            ) : null}
            {!c.plaintiffs && !c.defendants && c.parties ? (
              <p className="mt-2 max-w-3xl text-sm text-muted">{c.parties}</p>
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
    </ContentShell>
  );
}
