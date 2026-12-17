"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Dates are "YYYY-MM-DD" strings throughout, read as plain calendar days. */
type Day = string;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const key = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
const parts = (s: Day) => s.split("-").map(Number) as [number, number, number];
export const prettyDay = (s?: Day) => {
  if (!s) return "";
  const [y, m, d] = parts(s);
  return `${String(d).padStart(2, "0")} ${MONTHS[m - 1].slice(0, 3)} ${y}`;
};

/**
 * "Pick your dates": tap the first day, then the last (tap one day twice for a single day).
 * For earnings, days after `today` can't be picked (nothing earned there yet); with `ahead`,
 * for a stay, days before today can't.
 */
export function RangePicker({
  open,
  from,
  to,
  today,
  onClose,
  onPick,
  ahead = false,
  title = "Pick your dates",
  doneLabel = "Show these dates",
}: {
  doneLabel?: string;
  ahead?: boolean;
  title?: string;
  open: boolean;
  from?: Day;
  to?: Day;
  today: Day;
  onClose: () => void;
  onPick: (from: Day, to: Day) => void;
}) {
  const [a, setA] = useState<Day | undefined>(from);
  const [b, setB] = useState<Day | undefined>(to);
  const [hover, setHover] = useState<Day | null>(null);
  const start = parts(to ?? today);
  const [view, setView] = useState<[number, number]>([start[0], start[1] - 1]);
  const [shownFor, setShownFor] = useState(open);

  // Each time it opens, start from the range in use.
  if (open !== shownFor) {
    setShownFor(open);
    if (open) {
      setA(from);
      setB(to);
      const p = parts(to ?? today);
      setView([p[0], p[1] - 1]);
    }
  }

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open, onClose]);

  if (!open) return null;

  const [vy, vm] = view;
  const first = new Date(Date.UTC(vy, vm, 1)).getUTCDay();
  const cells = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(Date.UTC(vy, vm, 1 - first + i));
    return { day: d.toISOString().slice(0, 10), n: d.getUTCDate(), inMonth: d.getUTCMonth() === vm };
  });
  const [ty] = parts(today);
  const years = Array.from({ length: ahead ? 3 : 6 }, (_, i) => (ahead ? ty + i : ty - 5 + i));
  const blocked = (d: Day) => (ahead ? d < today : d > today);
  const monthOff = (y: number, m: number) => (ahead ? key(y, m + 1, 1) <= today : key(y, m, 1) > today);
  const atLatest = !ahead && key(vy, vm + 1, 1) > today;
  const atEarliest = ahead && key(vy, vm, 1) <= today;

  // While only the first day is set, the hovered day previews the range.
  const end = b ?? (a && hover && hover >= a ? hover : undefined);
  const pick = (d: Day) => {
    if (!a || b || d < a) {
      setA(d);
      setB(undefined);
    } else setB(d);
  };
  const move = (by: number) => {
    const d = new Date(Date.UTC(vy, vm + by, 1));
    setView([d.getUTCFullYear(), d.getUTCMonth()]);
  };

  const root = document.querySelector(".admin");
  const dialog = (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/60 motion-safe:animate-[fade-in_200ms_ease-out_both]" />
      <div
        role="dialog"
        aria-modal
        aria-labelledby="pick-dates-title"
        className="relative w-full max-w-[400px] overflow-hidden rounded-2xl border border-(--a-line) bg-(--a-panel) shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)] motion-safe:animate-[task-in_280ms_cubic-bezier(0.22,1,0.36,1)_both]"
      >
        <div className="flex items-center justify-between border-b border-(--a-line) px-6 py-4">
          <h2 id="pick-dates-title" className="text-[14px] font-semibold tracking-[0.04em] uppercase">
            {title}
          </h2>
          <button onClick={onClose} aria-label="Close" className="-mr-2 flex size-10 items-center justify-center rounded-md text-(--a-muted) hover:bg-(--a-hover)">
            <X className="size-5" />
          </button>
        </div>

        <div className="px-6 pt-4 pb-5">
          <p className="text-[13.5px] text-(--a-muted)">{a && !b ? "Now tap the last day." : "Tap the first day, then the last day."}</p>
          <p className="mt-3 flex h-11 items-center rounded-lg border border-(--a-line) bg-(--a-bg) px-3.5 text-[15px] tabular-nums" aria-live="polite">
            {a ? (
              <>
                {prettyDay(a)}
                {b && b !== a && <span className="text-(--a-muted-2)">&nbsp;–&nbsp;</span>}
                {b && b !== a && prettyDay(b)}
              </>
            ) : (
              <span className="text-(--a-faint)">First day</span>
            )}
          </p>

          <div className="mt-2 rounded-xl border border-(--a-line) bg-(--a-bg) p-2.5">
            <div className="flex items-center justify-between gap-1">
              <button
                onClick={() => move(-1)}
                disabled={atEarliest}
                aria-label="Previous month"
                className="flex size-10 items-center justify-center rounded-md text-(--a-ink-2) hover:bg-(--a-hover) disabled:opacity-30"
              >
                <ChevronLeft className="size-5" />
              </button>
              <div className="flex items-center gap-3">
                <label className="relative flex items-center">
                  <span className="sr-only">Month</span>
                  <select
                    value={vm}
                    onChange={(e) => setView([vy, Number(e.target.value)])}
                    className="h-9 appearance-none rounded-md bg-transparent pr-6 pl-2 text-[14.5px] font-semibold text-(--a-ink) outline-none hover:bg-(--a-hover)"
                  >
                    {MONTHS.map((m, i) => (
                      <option key={m} value={i} disabled={monthOff(vy, i)}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-1 size-4 text-(--a-muted-2)" aria-hidden />
                </label>
                <label className="relative flex items-center">
                  <span className="sr-only">Year</span>
                  <select
                    value={vy}
                    onChange={(e) => setView([Number(e.target.value), vm])}
                    className="h-9 appearance-none rounded-md bg-transparent pr-6 pl-2 text-[14.5px] font-semibold text-(--a-ink) outline-none hover:bg-(--a-hover)"
                  >
                    {years.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-1 size-4 text-(--a-muted-2)" aria-hidden />
                </label>
              </div>
              <button
                onClick={() => move(1)}
                disabled={atLatest}
                aria-label="Next month"
                className="flex size-10 items-center justify-center rounded-md text-(--a-ink-2) hover:bg-(--a-hover) disabled:opacity-30"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>

            <div className="mt-1 grid grid-cols-7 text-center text-[12px] font-semibold text-(--a-muted-2)">
              {WEEK.map((w) => (
                <span key={w} className="py-2">
                  {w}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-y-1" onMouseLeave={() => setHover(null)}>
              {cells.map(({ day, n, inMonth }) => {
                const future = blocked(day);
                const isStart = day === a;
                const isEnd = day === end;
                const inside = a && end && day > a && day < end;
                const edge = isStart || isEnd;
                return (
                  <button
                    key={day}
                    type="button"
                    disabled={future}
                    onClick={() => pick(day)}
                    onMouseEnter={() => setHover(day)}
                    aria-pressed={edge}
                    aria-label={prettyDay(day)}
                    className={cn(
                      "relative h-11 text-[14px] tabular-nums transition-colors",
                      !inMonth && "text-(--a-faint)",
                      inMonth && !future && "text-(--a-ink)",
                      future && "text-(--a-faint) opacity-40",
                      inside && "bg-sun/12",
                      isStart && end && end !== a && "rounded-l-full bg-sun/12",
                      isEnd && a && end !== a && "rounded-r-full bg-sun/12",
                    )}
                  >
                    <span
                      className={cn(
                        "mx-auto flex size-11 items-center justify-center rounded-full",
                        edge && "bg-sun font-semibold text-[#14204f]",
                        !edge && !future && "hover:bg-(--a-hover)",
                      )}
                    >
                      {n}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex gap-3 border-t border-(--a-line) px-6 py-4">
          <button onClick={onClose} className="h-12 flex-1 rounded-xl border border-(--a-line) text-[15px] font-medium text-(--a-ink) hover:bg-(--a-hover)">
            Cancel
          </button>
          <button
            disabled={!a}
            onClick={() => a && onPick(a, b ?? a)}
            className="h-12 flex-1 rounded-xl bg-sun text-[15px] font-semibold text-[#14204f] transition-opacity disabled:opacity-35"
          >
            {doneLabel}
          </button>
        </div>
      </div>
    </div>
  );
  // Above any sliding panel it's opened from (a panel's slide would trap a fixed box inside it).
  return root ? createPortal(dialog, root) : dialog;
}
