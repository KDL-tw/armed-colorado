import type { Metadata } from "next";
import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";

export const metadata: Metadata = {
  title: "Civil Engagement",
};

const HOW_TOS = [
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
];

export default function CivilEngagementPage() {
  return (
    <GuideLayout
      title="Civil Engagement"
      lede="Practical guides to participating in Colorado democracy: read a bill, testify at the legislature, and request public records."
    >
      <div className="mt-2 space-y-4">
        {HOW_TOS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="block border border-navy/10 p-5 transition hover:border-amber"
          >
            <h2 className="font-display text-2xl text-navy">{item.title}</h2>
            <p className="mt-2 text-sm text-muted">{item.description}</p>
          </Link>
        ))}
      </div>
    </GuideLayout>
  );
}