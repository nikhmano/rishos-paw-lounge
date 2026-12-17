"use client";

import { forwardRef, useState } from "react";
import { CalendarDays, ChevronRight, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { IST } from "@/components/crm/model";
import { RangePicker, prettyDay } from "../range-picker";

export type StayAskValue = {
  kind: "boarding" | "daycare";
  from?: string;
  to?: string;
  amount: string;
};

export const todayIst = (now: number) =>
  new Date(now + IST).toISOString().slice(0, 10);

const DAY = 86_400_000;
const daysBetween = (a: string, b: string) =>
  Math.round((Date.parse(b) - Date.parse(a)) / DAY);

/** How long the stay is, in words: "3 nights" or "2 days". */
export function stayWords(v: StayAskValue) {
  if (!v.from || !v.to) return "";
  const n = daysBetween(v.from, v.to);
  if (v.kind === "boarding") return `${n} night${n === 1 ? "" : "s"}`;
  return `${n + 1} day${n === 0 ? "" : "s"}`;
}

export const rangeWords = (v: StayAskValue) =>
  v.from
    ? v.to && v.to !== v.from
      ? `${prettyDay(v.from)} – ${prettyDay(v.to)}`
      : prettyDay(v.from)
    : "";

/** Checks the answers; returns what's missing, or null. */
export function stayAskError(v: StayAskValue, amountLabel = "the amount") {
  if (!v.from || !v.to) return "Pick the dates.";
  if (v.kind === "boarding" && v.to <= v.from)
    return "A stay needs at least one night: pick a later last day.";
  const n = Number(v.amount.replace(/,/g, ""));
  if (!v.amount.trim() || !Number.isFinite(n) || n < 0)
    return `Type ${amountLabel}.`;
  return null;
}

/** Boarding or day care, the days (first to last), and the amount. */
export const StayAsk = forwardRef<
  HTMLInputElement,
  {
    value: StayAskValue;
    onChange: (v: StayAskValue) => void;
    now: number;
    amountLabel: string;
  }
>(function StayAsk({ value, onChange, now, amountLabel }, amountRef) {
  const [picking, setPicking] = useState(false);
  const set = (patch: Partial<StayAskValue>) =>
    onChange({ ...value, ...patch });

  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="text-[13px] font-medium text-(--a-muted)">
          Stay
        </legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(
            [
              ["boarding", "Boarding", "Stays overnight", Moon],
              ["daycare", "Day care", "Goes home each day", Sun],
            ] as const
          ).map(([id, label, hint, Icon]) => (
            <button
              key={id}
              type="button"
              aria-pressed={value.kind === id}
              onClick={() => set({ kind: id })}
              className={cn(
                "flex items-center gap-3 rounded-xl border p-3 text-left transition-[border-color,background-color] duration-200",
                value.kind === id
                  ? "border-sun/60 bg-sun/10"
                  : "border-(--a-line) bg-(--a-panel) hover:border-(--a-muted-2)",
              )}
            >
              <Icon
                className={cn(
                  "size-5 shrink-0",
                  value.kind === id ? "text-sun" : "text-(--a-muted-2)",
                )}
                aria-hidden
              />
              <span className="min-w-0">
                <span className="block text-[14.5px] font-semibold">
                  {label}
                </span>
                <span className="block text-[12px] text-(--a-muted-2)">
                  {hint}
                </span>
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <span className="text-[13px] font-medium text-(--a-muted)">Dates</span>
        <button
          type="button"
          onClick={() => setPicking(true)}
          className="mt-2 flex h-14 w-full items-center gap-3 rounded-xl border border-(--a-line) bg-(--a-bg) px-4 text-left transition-colors hover:border-(--a-muted-2)"
        >
          <CalendarDays className="size-5 shrink-0 text-sun" aria-hidden />
          <span className="min-w-0 flex-1">
            {value.from ? (
              <>
                <span className="block text-[15px] font-medium tabular-nums">
                  {rangeWords(value)}
                </span>
                <span className="block text-[12px] text-(--a-muted-2)">
                  {stayWords(value)}
                </span>
              </>
            ) : (
              <span className="text-[15px] text-(--a-faint)">
                First day to last day
              </span>
            )}
          </span>
          <ChevronRight className="size-4 text-(--a-muted-2)" aria-hidden />
        </button>
      </div>

      <div>
        <label
          className="text-[13px] font-medium text-(--a-muted)"
          htmlFor="stay-amount"
        >
          {amountLabel}
        </label>
        <div className="relative mt-2">
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[26px] font-semibold text-(--a-muted-2)">
            ₹
          </span>
          <input
            ref={amountRef}
            id="stay-amount"
            inputMode="numeric"
            autoComplete="off"
            value={value.amount}
            onChange={(e) =>
              set({ amount: e.target.value.replace(/[^\d,]/g, "") })
            }
            placeholder="0"
            className="h-16 w-full rounded-xl border border-(--a-line) bg-(--a-bg) pr-4 pl-11 text-[28px] font-semibold tabular-nums outline-none placeholder:text-(--a-faint) focus:border-sun/60"
          />
        </div>
      </div>

      <RangePicker
        open={picking}
        ahead
        title="Stay dates"
        doneLabel="Use these dates"
        from={value.from}
        to={value.to}
        today={todayIst(now)}
        onClose={() => setPicking(false)}
        onPick={(from, to) => {
          set({ from, to });
          setPicking(false);
        }}
      />
    </div>
  );
});
