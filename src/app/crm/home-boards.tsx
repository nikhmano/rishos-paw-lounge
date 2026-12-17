"use client";

import { useState } from "react";
import { CalendarRange, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CareLog, Pet, Stay } from "@/components/crm/model";
import { TodayBoard } from "./lounge/today-board";
import { BookingsView } from "./bookings/bookings-view";

type Data = { pets: Pet[]; stays: Stay[]; logs: CareLog[]; now: number };

/**
 * Today and Bookings, right on Home, one at a time.
 * On a phone they grow with the page (Home does the scrolling, so their own scroll boxes are
 * undone below); on a laptop the bookings sheet keeps its own height so the grid can scroll.
 */
export function HomeBoards(data: Data) {
  const [view, setView] = useState<"today" | "bookings">("today");
  return (
    <section aria-label="Today and bookings" className="mt-8">
      <div role="tablist" aria-label="Today or bookings" className="flex gap-1 rounded-xl border border-(--a-line) bg-(--a-panel) p-1">
        {(
          [
            ["today", "Today", Sun],
            ["bookings", "Bookings", CalendarRange],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            role="tab"
            aria-selected={view === id}
            onClick={() => setView(id)}
            className={cn(
              "flex h-10 flex-1 items-center justify-center gap-2 rounded-lg text-[14px] font-medium transition-colors",
              view === id ? "bg-(--a-active) text-(--a-ink)" : "text-(--a-muted-2) hover:text-(--a-ink)",
            )}
          >
            <Icon className={cn("size-4", view === id && "text-sun")} aria-hidden />
            {label}
          </button>
        ))}
      </div>

      <div
        key={view}
        className={cn(
          "-mx-5 mt-3 flex flex-col motion-safe:animate-[task-in_320ms_cubic-bezier(0.22,1,0.36,1)_both]",
          // Phone: let the board grow with the page instead of scrolling inside itself.
          // (overflow-x "hidden" would turn "visible" back into a scroll box that swallows the swipe, so clip.)
          "@max-3xl:[&_.flex-1]:flex-none @max-3xl:[&_.min-h-0]:min-h-fit @max-3xl:[&_.overflow-y-auto]:overflow-y-visible @max-3xl:[&_.overflow-y-auto]:overflow-x-clip @max-3xl:[&_.overscroll-contain]:overscroll-auto",
          view === "bookings" && "@3xl:h-[78vh] @3xl:rounded-xl @3xl:border @3xl:border-(--a-line) @3xl:mx-0 @3xl:overflow-hidden",
        )}
      >
        {view === "today" ? <TodayBoard {...data} /> : <BookingsView {...data} />}
      </div>
    </section>
  );
}
