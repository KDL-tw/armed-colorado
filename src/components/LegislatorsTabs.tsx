"use client";

import { useEffect, useState } from "react";
import type { CommitteeCatalog } from "@/lib/committee/types";
import CommitteeList from "./CommitteeList";

export type TabId = "house" | "senate";

const TABS: { id: TabId; label: string }[] = [
  { id: "house", label: "House Committees" },
  { id: "senate", label: "Senate Committees" },
];

interface LegislatorsTabsProps {
  catalog: CommitteeCatalog;
  initialTab: TabId;
}

export default function LegislatorsTabs({ catalog, initialTab }: LegislatorsTabsProps) {
  const [tab, setTab] = useState<TabId>(initialTab);

  // Deep-link: ?tab=house|senate. Keep the URL in sync so a reload or
  // share lands on the same tab. history.replaceState avoids history spam.
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    window.history.replaceState(null, "", url.toString());
  }, [tab]);

  const house = catalog.committees.filter((c) => c.chamber === "house");
  const senate = catalog.committees.filter((c) => c.chamber === "senate");

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={
                "cursor-pointer rounded-md px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-amber " +
                (active
                  ? "bg-oxblood text-white"
                  : "bg-white text-navy hover:bg-slate-100 border border-slate-300")
              }
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <CommitteeList committees={tab === "house" ? house : senate} />
    </div>
  );
}
