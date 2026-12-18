"use client";
import { useEffect } from "react";

/**
 * Client-side status filter for the /litigation tracker case lists.
 *
 * Follows the BillTableClient pattern: the server component renders the
 * <select id="litigation-status-filter"> and every case <li> carrying
 * data-litigation-status; this component attaches the change listener and
 * toggles row visibility. Matching is a case-insensitive exact match on the
 * status string, so the lowercase CO statuses ("active") and the uppercase
 * national statuses ("ACTIVE") share one filter option.
 *
 * Each case list also has an empty-state paragraph
 * (data-litigation-empty-for="<list id>", hidden by default) that is shown
 * when the active filter matches nothing in that list.
 */
export function LitigationStatusFilter() {
  useEffect(() => {
    const select = document.getElementById(
      "litigation-status-filter"
    ) as HTMLSelectElement | null;

    function applyFilter() {
      const value = (select?.value || "").trim().toLowerCase();

      document
        .querySelectorAll<HTMLLIElement>("li[data-litigation-status]")
        .forEach((li) => {
          const status = (li.getAttribute("data-litigation-status") || "")
            .trim()
            .toLowerCase();
          li.style.display = !value || status === value ? "" : "none";
        });

      document
        .querySelectorAll<HTMLElement>("[data-litigation-empty-for]")
        .forEach((el) => {
          const list = document.getElementById(
            el.getAttribute("data-litigation-empty-for") || ""
          );
          const anyVisible = list
            ? Array.from(
                list.querySelectorAll<HTMLLIElement>(
                  "li[data-litigation-status]"
                )
              ).some((li) => li.style.display !== "none")
            : false;
          el.style.display = anyVisible ? "none" : "";
        });
    }

    select?.addEventListener("change", applyFilter);
    return () => select?.removeEventListener("change", applyFilter);
  }, []);

  return null;
}