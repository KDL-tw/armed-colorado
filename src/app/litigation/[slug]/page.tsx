import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLitigationCase } from "@/lib/data/queries";
import { statusColorClass } from "@/lib/ui/status-color";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await getLitigationCase(slug);
  return { title: c?.title ?? "Case" };
}

export default async function LitigationDetailPage({ params }: Props) {
  const { slug } = await params;
  const c = await getLitigationCase(slug);
  if (!c) notFound();

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-20 pt-12 md:pt-14">
      <Link href="/litigation" className="text-sm text-amber hover:underline">
        ← Litigation Tracker
      </Link>
      <p
        className={`mt-6 text-xs font-bold uppercase tracking-widest ${statusColorClass(c.status)}`}
      >
        {c.status}
      </p>
      <h1 className="mt-3 font-display text-4xl text-navy md:text-5xl">{c.title}</h1>
      {c.court ? <p className="mt-4 text-lg text-muted">{c.court}</p> : null}
      {c.docket ? (
        <p className="mt-1 text-sm text-muted">Docket {c.docket}</p>
      ) : null}
      {c.filed ? (
        <p className="mt-1 text-sm text-muted">Complaint filed {c.filed}</p>
      ) : null}
      {c.docket_url ? (
        <a
          href={c.docket_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-block text-sm text-oxblood underline underline-offset-4"
        >
          Court docket (official court documents) →
        </a>
      ) : null}

      <section className="mt-10">
        <h2 className="font-display text-3xl text-navy">Overview</h2>
        {c.note ? (
          <p className="mt-3 max-w-2xl border-l-2 border-amber/40 pl-3 text-sm text-muted">
            {c.note}
          </p>
        ) : null}
        <p className="mt-3 leading-relaxed text-muted">{c.summary}</p>
        {c.plaintiffs ? (
          <p className="mt-4 text-sm text-muted">{c.plaintiffs}</p>
        ) : null}
        {c.defendants ? (
          <p className="text-sm text-muted">{c.defendants}</p>
        ) : null}
        {!c.plaintiffs && !c.defendants && c.parties ? (
          <p className="mt-4 text-sm text-muted">{c.parties}</p>
        ) : null}
      </section>

      <section className="mt-10">
        <h2 className="font-display text-3xl text-navy">Timeline</h2>
        <ol className="mt-4 space-y-3 border-l border-navy/15 pl-5">
          {c.timeline.map((item, i) => (
            <li key={`${item.date}-${i}`}>
              <p className="text-xs uppercase tracking-wider text-amber">
                {item.date}
              </p>
              <p className="text-muted">{item.label}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-3xl text-navy">Sources</h2>
        <ul className="mt-3 space-y-2">
          {c.sources.map((s) => (
            <li key={s.url}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-oxblood underline underline-offset-4"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
