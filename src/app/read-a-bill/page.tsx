import type { Metadata } from "next";
import { GuideLayout } from "@/components/GuideLayout";
import { BillProcessDiagram } from "@/components/BillProcessDiagram";

export const metadata: Metadata = {
  title: "How to Read a Legislative Bill",
};

const REF_LINK = "font-medium text-oxblood hover:underline";

export default function ReadABillPage() {
  return (
    <GuideLayout
      title="How to Read a Legislative Bill from the Colorado Legislature"
      lede="Follow a bill from introduction to law, then learn to read the bill itself — number, title, sponsors, sections, and statutory language — using a real example."
    >
      <section>
        <h2 className="font-display text-3xl text-navy">
          How a bill becomes a law
        </h2>
        <p className="mt-4">
          Every bill moves through the same path: it is introduced in one
          chamber, passes through readings and a committee, crosses over to the
          other chamber, and finally reaches the Governor. The diagram below
          traces that path, including the detours — a conference committee when
          the chambers disagree, and a vote of the people when a bill is
          referred to them.
        </p>
        <BillProcessDiagram />
        <ul className="mt-4 space-y-3 text-muted">
          <li>
            <strong>First chamber:</strong> A bill starts in either the House or
            the Senate. It is introduced, read for the first time, assigned to a
            committee, heard and voted on by that committee, then given a second
            reading (debate and amendments) and a third reading (a final recorded
            vote).
          </li>
          <li>
            <strong>Second chamber:</strong> If the bill passes, it moves to the
            other chamber, where it repeats the same steps.
          </li>
          <li>
            <strong>Conference committee:</strong> If the second chamber amends
            the bill and the first chamber rejects those amendments, a conference
            committee of members from both chambers tries to reach agreement. Any
            agreement must be adopted by both chambers.
          </li>
          <li>
            <strong>Governor:</strong> The Governor can sign the bill, let it
            become law without a signature, or veto it. A veto can be overridden
            by two-thirds of the members of each chamber.
          </li>
          <li>
            <strong>Referred to the people:</strong> A bill referred to the
            people is not acted on by the Governor — an election is held, and the
            bill is approved or fails.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">
          Anatomy of a bill — worked example
        </h2>
        <p className="mt-4">
          The General Assembly&apos;s Office of Legislative Legal Services (OLLS)
          teaches bill-reading with a short example bill,{" "}
          <strong>HB25-1987</strong>, which would change the state cactus to the
          tree cholla and designate the golden pothos as the state house plant.
          Every component below appears on that bill.
        </p>
        <div className="mt-4 space-y-4">
          <div className="border border-navy/10 p-4">
            <p className="font-semibold text-navy">Bill number</p>
            <p className="mt-1 text-sm text-muted">
              <strong>HOUSE BILL 25-1987</strong> — the chamber (House or Senate)
              and the bill&apos;s number in that session. The drafting number
              (LLS NO. 25-6789.01) identifies the OLLS drafter.
            </p>
          </div>
          <div className="border border-navy/10 p-4">
            <p className="font-semibold text-navy">Sponsorship</p>
            <p className="mt-1 text-sm text-muted">
              The <strong>House Sponsorship</strong> and{" "}
              <strong>Senate Sponsorship</strong> lines list the prime sponsor and
              co-sponsors in each chamber.
            </p>
          </div>
          <div className="border border-navy/10 p-4">
            <p className="font-semibold text-navy">Committees</p>
            <p className="mt-1 text-sm text-muted">
              The <strong>House Committees</strong> and{" "}
              <strong>Senate Committees</strong> lines name the committees of
              reference the bill is assigned to.
            </p>
          </div>
          <div className="border border-navy/10 p-4">
            <p className="font-semibold text-navy">Title</p>
            <p className="mt-1 text-sm text-muted">
              &ldquo;A BILL FOR AN ACT CONCERNING THE DESIGNATION OF OFFICIAL
              STATE FLORA.&rdquo; The title states the bill&apos;s subject in
              caps.
            </p>
          </div>
          <div className="border border-navy/10 p-4">
            <p className="font-semibold text-navy">Bill summary</p>
            <p className="mt-1 text-sm text-muted">
              A short note describing what the bill does as introduced: it changes
              the state cactus to the tree cholla and designates the golden pothos
              as the state house plant.
            </p>
          </div>
          <div className="border border-navy/10 p-4">
            <p className="font-semibold text-navy">Sections</p>
            <p className="mt-1 text-sm text-muted">
              The body is divided into numbered sections. On HB25-1987:{" "}
              <strong>SECTION 1</strong> amends C.R.S. 24-80-915 (the state
              cactus); <strong>SECTION 2</strong> adds the state house plant;{" "}
              <strong>SECTION 3</strong> makes a $10.00 appropriation; and{" "}
              <strong>SECTION 4</strong> is the effective-date clause.
            </p>
          </div>
          <div className="border border-navy/10 p-4">
            <p className="font-semibold text-navy">Effective date</p>
            <p className="mt-1 text-sm text-muted">
              Most bills take effect at 12:01 a.m. on the day after the
              ninety-day period following final adjournment of the General
              Assembly — unless a referendum petition is filed, in which case the
              people decide at the next election.
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">
          How amendments are marked
        </h2>
        <p className="mt-4">
          Bills use consistent marks to show what changed and how:
        </p>
        <ul className="mt-4 space-y-2 text-muted">
          <li>
            <strong>Shading (highlighting)</strong> denotes a House amendment.
          </li>
          <li>
            <strong>Double underlining</strong> denotes a Senate amendment.
          </li>
          <li>
            <strong>Capital letters or bold/italic numbers</strong> indicate new
            material added to existing law.
          </li>
          <li>
            <strong>Dashes through words or numbers</strong> indicate deletions
            from existing law.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">
          Reading the statutory citation
        </h2>
        <p className="mt-4">
          When a bill amends existing law, it cites the statute by a hierarchy of
          levels. Reading{" "}
          <code className="rounded bg-cream px-1.5 py-0.5 text-sm text-navy">
            37-90-137 (4) (b) (II) (C)
          </code>{" "}
          from the outside in:
        </p>
        <ul className="mt-4 space-y-2 text-muted">
          <li>
            <strong>37</strong> — title
          </li>
          <li>
            <strong>90</strong> — article
          </li>
          <li>
            <strong>137</strong> — section
          </li>
          <li>
            <strong>(4)</strong> — subsection
          </li>
          <li>
            <strong>(b)</strong> — paragraph
          </li>
          <li>
            <strong>(II)</strong> — subparagraph
          </li>
          <li>
            <strong>(C)</strong> — sub-subparagraph
          </li>
        </ul>
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">Bill versions</h2>
        <p className="mt-4">
          A bill goes through several named versions as it moves. Knowing which
          version you are reading tells you how far it has gotten:
        </p>
        <ul className="mt-4 space-y-2 text-muted">
          <li>
            <strong>Printed</strong> — as introduced; no committee or floor
            action.
          </li>
          <li>
            <strong>Engrossed</strong> — referred out of committee and passed
            second reading in the chamber of origin.
          </li>
          <li>
            <strong>Reengrossed</strong> — passed third reading in the chamber of
            origin; how it is introduced in the opposite chamber.
          </li>
          <li>
            <strong>Revised</strong> — referred out of committee and passed
            second reading in the opposite chamber.
          </li>
          <li>
            <strong>Rerevised</strong> — passed third reading in the opposite
            chamber.
          </li>
          <li>
            <strong>Enrolled</strong> — conference committee report (if any)
            adopted by both chambers, signed by the Speaker and President, and
            transmitted to the Governor.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">Watch</h2>
        <div className="mt-4 aspect-video w-full overflow-hidden rounded-lg bg-black">
          <iframe
            className="h-full w-full"
            src="https://www.youtube.com/embed/PCBLZMJk5gQ"
            title="How a Bill Becomes a Law in Colorado"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
        <p className="mt-3 text-sm text-muted">
          Watch: &quot;How a Bill Becomes a Law in Colorado&quot; by the Colorado
          Channel.
        </p>
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">References</h2>
        <ul className="mt-4 space-y-2">
          <li>
            <a
              href="https://content.leg.colorado.gov/sites/default/files/how_a_bill_becomes_a_law_accessible.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className={REF_LINK}
            >
              How a Bill Becomes Law in Colorado (official flowchart, PDF)
            </a>
          </li>
          <li>
            <a
              href="https://content.leg.colorado.gov/sites/default/files/anatomy-of-a-bill-accessible_0.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className={REF_LINK}
            >
              Anatomy of a Bill (OLLS — uses HB25-1987, PDF)
            </a>
          </li>
          <li>
            <a
              href="https://content.leg.colorado.gov/sites/default/files/bill_key_0.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className={REF_LINK}
            >
              Bill Key (statutory numbering, shading, versions, PDF)
            </a>
          </li>
          <li>
            <a
              href="https://content.leg.colorado.gov/agencies/office-legislative-legal-services/resources-guides"
              target="_blank"
              rel="noopener noreferrer"
              className={REF_LINK}
            >
              OLLS Resources &amp; Guides
            </a>
          </li>
          <li>
            <a
              href="https://content.leg.colorado.gov/content/citizens-guide-effective-legislative-participation"
              target="_blank"
              rel="noopener noreferrer"
              className={REF_LINK}
            >
              A Citizen&apos;s Guide to Effective Legislative Participation
            </a>
          </li>
          <li>
            <a
              href="https://www.youtube.com/watch?v=PCBLZMJk5gQ"
              target="_blank"
              rel="noopener noreferrer"
              className={REF_LINK}
            >
              Video: How a Bill Becomes a Law in Colorado (Colorado Channel)
            </a>
          </li>
        </ul>
      </section>
    </GuideLayout>
  );
}