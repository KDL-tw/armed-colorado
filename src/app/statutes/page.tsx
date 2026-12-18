import type { Metadata } from "next";
import { GuideLayout } from "@/components/GuideLayout";

export const metadata: Metadata = {
  title: "Colorado Revised Statutes",
};

const REF_LINK = "font-medium text-oxblood hover:underline";

export default function StatutesPage() {
  return (
    <GuideLayout
      title="Colorado Revised Statutes"
      lede="The Colorado Revised Statutes (C.R.S.) are the codified general and permanent statutes of the Colorado General Assembly — the official, current text of Colorado state law."
    >
      <section>
        <h2 className="font-display text-3xl text-navy">What the CRS is</h2>
        <p className="mt-4">
          When the General Assembly passes a bill and it becomes law, the new or
          amended language is written into the Colorado Revised Statutes (C.R.S.).
          The CRS is the organized, official collection of Colorado&apos;s{" "}
          <strong>general and permanent</strong> laws — as opposed to session laws,
          which are the chronological record of everything passed in a single
          legislative session. If a rule is meant to last and apply across the
          state, it lives in the CRS.
        </p>
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">
          How the CRS is organized
        </h2>
        <p className="mt-4">
          The CRS is arranged from broad to specific:{" "}
          <strong>Titles</strong> (major subject areas) are divided into{" "}
          <strong>Articles</strong>, which are divided into{" "}
          <strong>Parts</strong>, which contain the individual{" "}
          <strong>sections</strong>. A section number reads{" "}
          <strong>Title-Article-Section</strong>.
        </p>
        <p className="mt-4">
          Example: <strong>§ 18-1-101, C.R.S.</strong> is Title 18 (the Colorado
          Criminal Code), Article 1, Section 101. Title 18 is where Colorado&apos;s
          criminal offenses — including firearms offenses — are codified.
        </p>
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">Who maintains it</h2>
        <p className="mt-4">
          The <strong>Office of Legislative Legal Services</strong> (OLLS) edits,
          collates, and revises the laws enacted each session, adds annotations,
          and publishes the CRS. The director of OLLS serves as the{" "}
          <strong>Revisor of Statutes</strong> for statutory publications (under §
          2-3-503(2), C.R.S.). Because the CRS is updated after every legislative
          session, the official text is the version you should rely on — not a
          printed or copied edition that may be out of date.
        </p>
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">Read the CRS</h2>
        <p className="mt-4">
          The official online text is hosted by LexisNexis, the state&apos;s
          current printer. Start with the Colorado General Assembly&apos;s official
          page, which links directly to the full CRS, Colorado Court Rules, the
          Colorado Constitution, and the U.S. Constitution:
        </p>
        <ul className="mt-4 space-y-3">
          <li>
            <a
              href="https://leg.colorado.gov/laws/colorado-revised-statutes"
              target="_blank"
              rel="noopener noreferrer"
              className={REF_LINK}
            >
              Colorado General Assembly — Colorado Revised Statutes (official)
            </a>
          </li>
          <li>
            <a
              href="https://www.lexisnexis.com/hottopics/colorado/sendSearch.asp?source=4900&tocdisplay=on"
              target="_blank"
              rel="noopener noreferrer"
              className={REF_LINK}
            >
              LexisNexis — browse the full CRS text
            </a>
          </li>
        </ul>
        <p className="mt-4 text-sm text-muted">
          Armed Colorado links to the official source rather than republishing the
          statutes here, so you always read the current, authoritative text.
        </p>
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">References</h2>
        <ul className="mt-4 space-y-2">
          <li>
            <a
              href="https://leg.colorado.gov/laws/colorado-revised-statutes"
              target="_blank"
              rel="noopener noreferrer"
              className={REF_LINK}
            >
              Colorado General Assembly — Colorado Revised Statutes
            </a>
          </li>
          <li>
            <a
              href="https://content.leg.colorado.gov/agencies/office-legislative-legal-services/colorado-revised-statutes"
              target="_blank"
              rel="noopener noreferrer"
              className={REF_LINK}
            >
              Office of Legislative Legal Services — Colorado Revised Statutes
            </a>
          </li>
          <li>
            <a
              href="https://content.leg.colorado.gov/agencies/office-legislative-legal-services/revisor-statutes"
              target="_blank"
              rel="noopener noreferrer"
              className={REF_LINK}
            >
              Office of Legislative Legal Services — Revisor of Statutes
            </a>
          </li>
        </ul>
      </section>
    </GuideLayout>
  );
}