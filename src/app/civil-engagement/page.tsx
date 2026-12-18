import type { Metadata } from "next";
import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";

export const metadata: Metadata = {
  title: "Civil Engagement",
};

const HOW_TOS = [
  {
    href: "/vote",
    title: "Register to vote in Colorado",
    description:
      "Register to vote or update your Colorado voter registration online, by mail, or in person — with the deadline that applies to each method.",
  },
  {
    href: "/read-a-bill",
    title: "How to read a legislative bill",
    description:
      "Follow a bill from introduction to law with a step-by-step diagram, then learn to read bill numbers, titles, sponsors, sections, and statutory language using a real example.",
  },
  {
    href: "/testifying",
    title: "How to testify at the Colorado Legislature",
    description:
      "Testify in person or remotely at Senate and House committee hearings. All testimony requires registration.",
  },
  {
    href: "/cora-requests",
    title: "How to submit a Colorado Open Records (CORA) Act request",
    description:
      "Request public records from Colorado government agencies — what to ask for, response deadlines, fees, and what to do if you're denied.",
  },
  {
    href: "/statutes",
    title: "Colorado Revised Statutes",
    description:
      "What the Colorado Revised Statutes (C.R.S.) are, how they are organized and maintained, and where to read the full text of Colorado's codified laws.",
  },
];

export default function CivilEngagementPage() {
  return (
    <GuideLayout
      title="Civil Engagement"
      lede="Practical guides to participating in Colorado democracy — read a bill, testify at the legislature, request public records, register to vote, and find Colorado statutes."
    >
      <div className="mt-2 divide-y divide-navy/10 border-y border-navy/10">
        {HOW_TOS.map((item, index) => (
          <Link
            key={item.href}
            href={item.href}
            className="guide-row group flex items-baseline gap-4 px-2 py-6 transition-colors hover:bg-cream sm:gap-6 sm:px-4"
          >
            <span
              aria-hidden="true"
              className="font-display text-xl text-silver-muted transition-colors group-hover:text-oxblood"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-2xl text-navy underline-offset-4 transition-colors group-hover:text-oxblood group-hover:underline">
                {item.title}
              </h2>
              <p className="mt-1.5 text-sm">{item.description}</p>
            </div>
            <span
              aria-hidden="true"
              className="text-xl text-silver-muted transition group-hover:translate-x-1 group-hover:text-oxblood"
            >
              →
            </span>
          </Link>
        ))}
      </div>
    </GuideLayout>
  );
}