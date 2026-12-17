"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type Chip<T> = { id: string; label: string; test: (row: T) => boolean };

/**
 * The phone version of a sheet: a search box, filter chips with counts, and one
 * card per row. Tapping a card opens the same record panel as the sheet.
 */
export function PhoneList<T>({
  rows,
  rowId,
  search,
  chips,
  card,
  onOpen,
  action,
  empty,
  placeholder = "Search",
}: {
  rows: T[];
  rowId: (row: T) => string;
  search: (row: T) => string;
  chips?: Chip<T>[];
  card: (row: T) => ReactNode;
  onOpen: (row: T) => void;
  action?: ReactNode;
  empty: string;
  placeholder?: string;
}) {
  const [q, setQ] = useState("");
  const [chip, setChip] = useState(chips?.[0]?.id ?? "");
  const active = chips?.find((c) => c.id === chip);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((r) => (!active || active.test(r)) && (!needle || search(r).toLowerCase().includes(needle)));
  }, [rows, q, active, search]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 space-y-3 border-b border-(--a-line) px-4 pt-3 pb-3">
        <div className="flex gap-2">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-(--a-muted-2)" aria-hidden />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={placeholder}
              aria-label={placeholder}
              className="h-11 w-full rounded-xl border border-(--a-line) bg-(--a-panel) pr-10 pl-9 text-[15px] outline-none placeholder:text-(--a-muted-2) focus:border-navy/60"
            />
            {q && (
              <button
                type="button"
                onClick={() => setQ("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-1 flex size-9 -translate-y-1/2 items-center justify-center text-(--a-muted-2)"
              >
                <X className="size-4" />
              </button>
            )}
          </label>
          {action}
        </div>
        {chips && (
          <div className="-mx-4 flex gap-2 overflow-x-auto overscroll-x-contain px-4 [scrollbar-width:none]" role="group" aria-label="Filter">
            {chips.map((c) => {
              const n = rows.filter(c.test).length;
              const on = c.id === chip;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setChip(c.id)}
                  className={cn(
                    "flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium transition-colors",
                    on ? "border-transparent bg-(--a-ink) text-black" : "border-(--a-line) text-(--a-muted)",
                  )}
                >
                  {c.label}
                  <span className={cn("tabular-nums", on ? "text-black/55" : "text-(--a-faint)")}>{n}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <ul className="min-h-0 flex-1 space-y-2 overflow-x-hidden overflow-y-auto overscroll-y-contain px-4 pt-3 pb-6">
        {shown.length === 0 && <li className="py-12 text-center text-[14px] text-(--a-muted-2)">{q ? "Nothing matches that." : empty}</li>}
        {shown.map((r) => (
          <li key={rowId(r)}>
            <div
              role="button"
              tabIndex={0}
              onClick={(e) => {
                // Buttons inside the card (call, check in) act on their own.
                if ((e.target as HTMLElement).closest("button, a, input, form")) return;
                onOpen(r);
              }}
              onKeyDown={(e) => e.key === "Enter" && e.target === e.currentTarget && onOpen(r)}
              className="block w-full cursor-pointer rounded-2xl border border-(--a-line) bg-(--a-panel) p-4 text-left transition-colors outline-none active:bg-(--a-hover) focus-visible:border-navy/60"
            >
              {card(r)}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Wide sheet on a laptop, phone cards everywhere else (decided by the frame's width, not the screen's). */
export function SheetOrCards({ sheet, cards }: { sheet: ReactNode; cards: ReactNode }) {
  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col @3xl:hidden">{cards}</div>
      <div className="hidden min-h-0 flex-1 flex-col @3xl:flex">{sheet}</div>
    </>
  );
}
