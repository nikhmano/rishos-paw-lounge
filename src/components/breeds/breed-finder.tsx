"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { BreedCard } from "@/components/breeds/breed-card";
import { type Species, breeds } from "@/content/breeds";
import { business, whatsappLink } from "@/content/site";
import { cn } from "@/lib/utils";

const FILTERS: { id: "all" | Species; label: string }[] = [
  { id: "all", label: "All" },
  { id: "dogs", label: "Dogs" },
  { id: "cats", label: "Cats" },
];

/** Search by name or nickname (Lab, GSD, Desi dog), filter by dogs or cats. */
export function BreedFinder() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | Species>("all");

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return breeds.filter(
      (b) =>
        (filter === "all" || b.species === filter) &&
        (!needle || [b.name, ...(b.aliases ?? [])].some((n) => n.toLowerCase().includes(needle))),
    );
  }, [q, filter]);

  const count = (id: "all" | Species) => (id === "all" ? breeds.length : breeds.filter((b) => b.species === id).length);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Find your pet&apos;s breed</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-navy/45" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Try “Labrador” or “Persian”"
            className="h-14 w-full rounded-full bg-white pr-12 pl-12 text-[16px] text-navy-deep ring-1 ring-navy/15 shadow-[0_14px_30px_-24px_rgb(18_28_74/0.6)] outline-none placeholder:text-navy/40 focus:ring-2 focus:ring-sun [&::-webkit-search-cancel-button]:hidden"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-navy/60 hover:bg-navy/5"
            >
              <X className="size-4" aria-hidden />
            </button>
          )}
        </label>
        <div role="group" aria-label="Show guides for" className="flex gap-1 rounded-full bg-white p-1 ring-1 ring-navy/15">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "flex h-12 flex-1 items-center justify-center gap-1.5 rounded-full px-5 text-[15px] font-semibold transition-colors sm:flex-none",
                filter === f.id ? "bg-navy text-white" : "text-navy-deep/70 hover:bg-navy/5",
              )}
            >
              {f.label}
              <span className={cn("text-[12px] tabular-nums", filter === f.id ? "text-sun" : "text-navy/40")}>{count(f.id)}</span>
            </button>
          ))}
        </div>
      </div>

      <p role="status" className="mt-6 text-[13px] font-semibold tracking-[0.16em] text-navy/55 uppercase">
        {shown.length} {shown.length === 1 ? "guide" : "guides"}
      </p>

      {shown.length ? (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {shown.map((b) => (
            <li key={b.slug}>
              <BreedCard breed={b} index={breeds.indexOf(b)} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 rounded-[24px] bg-white p-8 text-center ring-1 ring-navy/10">
          <p className="font-display text-[22px] text-navy-deep">No guide for that breed yet.</p>
          <p className="mt-2 text-[15px] text-muted-ink">
            Ask us about your pet on WhatsApp or call {business.phoneDisplay}.
          </p>
          <a
            href={whatsappLink(`Hi Risho's, I have a question about my ${q.trim() || "pet"}.`)}
            target="_blank"
            rel="noopener"
            className="btn btn-navy mt-5"
          >
            Ask on WhatsApp
          </a>
        </div>
      )}
    </div>
  );
}
