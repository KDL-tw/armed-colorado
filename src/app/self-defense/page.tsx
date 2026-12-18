import type { Metadata } from "next";
import { GuideLayout } from "@/components/GuideLayout";

export const metadata: Metadata = { title: "Self-Defense" };

export default function SelfDefensePage() {
  return (
    <GuideLayout title="Self-Defense">
      <p>Coming Soon!</p>
    </GuideLayout>
  );
}