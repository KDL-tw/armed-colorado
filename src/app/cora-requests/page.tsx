import type { Metadata } from "next";
import { GuideLayout } from "@/components/GuideLayout";

export const metadata: Metadata = {
  title: "How to Submit a Colorado Open Records (CORA) Act Request",
};

const REF_LINK = "font-medium text-oxblood hover:underline";

export default function CoraRequestsPage() {
  return (
    <GuideLayout
      title="How to Submit a Colorado Open Records (CORA) Act Request"
      lede="Request public records from Colorado government agencies — what to ask for, the deadlines and fees agencies must follow, and what to do if you're denied."
    >
      <section>
        <h2 className="font-display text-3xl text-navy">What CORA is</h2>
        <p className="mt-4">
          The Colorado Open Records Act (CORA, C.R.S. §§ 24-72-200.1 to 205)
          requires most public records to be available to the public. A{" "}
          <strong>public record</strong> is most &ldquo;writings&rdquo; made,
          maintained, or kept by a government agency for use in the exercise of
          functions required or authorized by law, or involving the receipt or
          expenditure of public funds (C.R.S. § 24-72-202(6)(a)(I)).{" "}
          <strong>Anyone can request records</strong> — you do not need to explain
          why you want them.
        </p>
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">Before you request</h2>
        <ul className="mt-4 space-y-3 text-muted">
          <li>
            <strong>Find the right custodian.</strong> For cities and counties,
            the clerk is typically the records custodian. For larger agencies, a
            public information officer often handles requests. Check the
            government entity&apos;s website.
          </li>
          <li>
            <strong>Check if it&apos;s already online.</strong> The records you
            want may already be posted by the entity or a previous requester —
            search the entity&apos;s website and open-data portal first.
          </li>
          <li>
            <strong>Be specific.</strong> The more precisely you can describe the
            records, the faster and cheaper the response.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">
          How to submit a request
        </h2>
        <ol className="mt-4 ml-6 list-decimal space-y-4 text-muted">
          <li>
            <strong>Put it in writing.</strong> Send your request by email, fax,
            or mail to the records custodian. Most agencies do not accept requests
            by phone or social media.
          </li>
          <li>
            <strong>Identify yourself.</strong> Include your name and mailing
            address, plus a phone number or email so the custodian can clarify the
            request.
          </li>
          <li>
            <strong>Describe the records specifically.</strong> Include search
            terms and a date range. A specific request is faster and costs less.
          </li>
          <li>
            <strong>Ask for records, not information.</strong> Agencies must
            provide public records that contain information, but they are not
            required to answer questions or create new records.
          </li>
          <li>
            <strong>Ask for digital records in digital format.</strong> If records
            are kept in a sortable format (like a spreadsheet), ask for a
            spreadsheet/CSV; if searchable (like a searchable PDF), ask for that.
          </li>
        </ol>
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">
          Request letter template
        </h2>
        <p className="mt-4">
          The Colorado Freedom of Information Coalition (CFOIC) provides a free,
          downloadable template for writing a CORA (and CCJRA) request letter:{" "}
          <a
            href="https://coloradofoic.org/wp-content/uploads/2019/03/ColoRecordsRequestTemplate.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className={REF_LINK}
          >
            CFOIC request-letter template (PDF)
          </a>
          . If you are not asking for criminal justice records, you can delete the
          CCJRA reference.
        </p>
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">Response time</h2>
        <p className="mt-4">
          For records that are &ldquo;not readily available,&rdquo; CORA presumes a
          &ldquo;reasonable time&rdquo; to be <strong>three working days</strong>{" "}
          or less (C.R.S. § 24-72-203(3)(b)). A custodian may add up to a{" "}
          <strong>seven-working-day extension</strong> (10 working days total) for
          &ldquo;extenuating circumstances,&rdquo; but must give you a written
          explanation during the initial three-day period. The extension cannot
          apply to a request for a single, specifically identified document.
        </p>
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">Fees</h2>
        <ul className="mt-4 space-y-3 text-muted">
          <li>
            <strong>Copies:</strong> no more than <strong>$0.25 per standard-sized
            page</strong> (C.R.S. § 24-72-205(5)(a)). There is no per-page fee for
            digital or electronic formats.
          </li>
          <li>
            <strong>Research &amp; retrieval:</strong> no more than{" "}
            <strong>$41.37 per hour</strong> (effective July 1, 2024), with the{" "}
            <strong>first hour free</strong> (C.R.S. § 24-72-205(6)). An agency may
            only charge this if it published a fee policy before your request.
          </li>
          <li>
            <strong>Ask for a cost estimate</strong> before work begins. Fee waivers
            are discretionary but often available for public-purpose requests
            (journalism, nonprofit, academic research).
          </li>
        </ul>
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">If you&apos;re denied</h2>
        <ul className="mt-4 space-y-3 text-muted">
          <li>
            <strong>Always ask for a written explanation</strong> citing each
            statutory exemption used to withhold the records (C.R.S. §
            24-72-204(4)). If only part of a record is exempt, ask for a redacted
            version.
          </li>
          <li>
            <strong>Last resort — court:</strong> you may petition the district
            court to order the custodian to &ldquo;show cause&rdquo; why the
            records should not be released, but you must give{" "}
            <strong>14 days&apos; written notice</strong> first (3 business days if
            you state an expedited need).
          </li>
        </ul>
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">Watch</h2>
        <div className="mt-4 aspect-video w-full overflow-hidden rounded-lg bg-black">
          <iframe
            className="h-full w-full"
            src="https://www.youtube.com/embed/Int9oN8LBds"
            title="How to Use the Colorado Open Records Act (CORA) to Investigate Governments and Get Documents"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
        <p className="mt-3 text-sm text-muted">
          Watch: &quot;How to Use the Colorado Open Records Act (CORA) to
          Investigate Governments and Get Documents!&quot; by Free State Colorado.
        </p>
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">References</h2>
        <ul className="mt-4 space-y-2">
          <li>
            <a
              href="https://coloradofoic.org/open-government-guide/"
              target="_blank"
              rel="noopener noreferrer"
              className={REF_LINK}
            >
              Colorado FOIC — Guide to Colorado&apos;s Open Records and Open
              Meetings Laws
            </a>
          </li>
          <li>
            <a
              href="https://coloradofoic.org/create-and-send-a-public-records-request/"
              target="_blank"
              rel="noopener noreferrer"
              className={REF_LINK}
            >
              CFOIC — Write a Public Records Request Letter
            </a>
          </li>
          <li>
            <a
              href="https://coloradofoic.org/wp-content/uploads/2019/03/ColoRecordsRequestTemplate.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className={REF_LINK}
            >
              CFOIC — CORA/CCJRA request-letter template (PDF)
            </a>
          </li>
          <li>
            <a
              href="https://coag.gov/media-center/colorado-open-records-act-cora/"
              target="_blank"
              rel="noopener noreferrer"
              className={REF_LINK}
            >
              Colorado Attorney General — Colorado Open Records Act &amp; CCJRA
            </a>
          </li>
          <li>
            <a
              href="https://www.sos.state.co.us/pubs/info_center/cora.html"
              target="_blank"
              rel="noopener noreferrer"
              className={REF_LINK}
            >
              Colorado Secretary of State — CORA
            </a>
          </li>
          <li>
            <a
              href="https://www.youtube.com/watch?v=Int9oN8LBds"
              target="_blank"
              rel="noopener noreferrer"
              className={REF_LINK}
            >
              Video: How to Use CORA (Free State Colorado)
            </a>
          </li>
        </ul>
      </section>
    </GuideLayout>
  );
}