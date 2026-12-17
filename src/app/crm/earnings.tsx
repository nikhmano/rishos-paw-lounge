"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { ArrowDownRight, ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { IST, istDayStart, rupees } from "@/components/crm/model";
import { cn } from "@/lib/utils";

type Paid = { amount: number; paidAt: number };
type RangeId = "today" | "week" | "month" | "year" | "custom";

const DAY = 86_400_000;
const RANGES: { id: RangeId; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "This week" },
  { id: "month", label: "This month" },
  { id: "year", label: "This year" },
  { id: "custom", label: "Custom" },
];

/** India-time calendar parts of a moment. */
const parts = (ms: number) => {
  const d = new Date(ms + IST);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), dow: (d.getUTCDay() + 6) % 7 };
};
const istDate = (y: number, m: number, d = 1) => Date.UTC(y, m, d) - IST;
const toInput = (ms: number) => new Date(ms + IST).toISOString().slice(0, 10);
const fromInput = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return istDate(y, m - 1, d);
};

function periodOf(range: RangeId, now: number, from: string, to: string): [number, number] {
  const p = parts(now);
  switch (range) {
    case "today":
      return [istDayStart(now), istDayStart(now) + DAY];
    case "week": {
      const start = istDayStart(now) - p.dow * DAY; // weeks start on Monday
      return [start, start + 7 * DAY];
    }
    case "month":
      return [istDate(p.y, p.m), istDate(p.y, p.m + 1)];
    case "year":
      return [istDate(p.y, 0), istDate(p.y + 1, 0)];
    case "custom": {
      const a = fromInput(from);
      const b = fromInput(to) + DAY;
      return a < b ? [a, b] : [b - DAY, a + DAY];
    }
  }
}

/** Bars for the chart: hours for a day, days up to ~3 months, months beyond. */
function buckets(start: number, end: number): { start: number; end: number; label: string }[] {
  const span = end - start;
  if (span <= DAY)
    return Array.from({ length: 24 }, (_, h) => ({
      start: start + h * 3_600_000,
      end: start + (h + 1) * 3_600_000,
      label: `${h % 12 || 12}${h < 12 ? "am" : "pm"}`,
    }));
  if (span <= 93 * DAY) {
    const out = [];
    for (let t = start; t < end; t += DAY)
      out.push({
        start: t,
        end: t + DAY,
        label: new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }),
      });
    return out;
  }
  const out = [];
  const p = parts(start);
  for (let i = 0; ; i++) {
    const a = istDate(p.y, p.m + i);
    if (a >= end) break;
    out.push({
      start: a,
      end: istDate(p.y, p.m + i + 1),
      label: new Date(a).toLocaleDateString("en-IN", { month: "short", year: "2-digit", timeZone: "Asia/Kolkata" }),
    });
  }
  return out;
}

/* Show or hide the money, remembered on this device (like a banking app). */
const KEY = "rpl-admin-hide-money";
const listeners = new Set<() => void>();
const hiddenStore = {
  get: () => localStorage.getItem(KEY) === "1",
  set: (v: boolean) => {
    localStorage.setItem(KEY, v ? "1" : "0");
    listeners.forEach((l) => l());
  },
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};
const MASK = "₹ ••••";

export function Earnings({ paid, now }: { paid: Paid[]; now: number }) {
  const [range, setRange] = useState<RangeId>("today");
  // Hidden on the server render, so the amount never flashes before the saved choice is read.
  const hidden = useSyncExternalStore(hiddenStore.subscribe, hiddenStore.get, () => true);
  const money = (n: number) => (hidden ? MASK : rupees(n));
  const p = parts(now);
  const [from, setFrom] = useState(() => toInput(istDate(p.y, p.m)));
  const [to, setTo] = useState(() => toInput(now));

  const data = useMemo(() => {
    const [start, end] = periodOf(range, now, from, to);
    const len = end - start;
    const sum = (a: number, b: number) => paid.filter((x) => x.paidAt >= a && x.paidAt < b);
    const cur = sum(start, end);
    const prev = sum(start - len, start);
    const total = cur.reduce((n, x) => n + x.amount, 0);
    const before = prev.reduce((n, x) => n + x.amount, 0);
    const bars = buckets(start, end).map((b) => ({
      ...b,
      value: cur.filter((x) => x.paidAt >= b.start && x.paidAt < b.end).reduce((n, x) => n + x.amount, 0),
      future: b.start > now,
    }));
    return { total, count: cur.length, before, bars, max: Math.max(1, ...bars.map((b) => b.value)) };
  }, [paid, range, now, from, to]);

  const change = data.before > 0 ? Math.round(((data.total - data.before) / data.before) * 100) : null;
  const prevName = { today: "yesterday", week: "last week", month: "last month", year: "last year", custom: "the period before" }[range];

  return (
    <section className="w-full rounded-2xl border border-(--a-line) bg-(--a-panel) p-5 sm:p-6" aria-labelledby="earned-title">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="earned-title" className="mr-auto text-[13px] font-medium text-(--a-muted)">
          Earned
        </h2>
        <div className="flex flex-wrap gap-1 rounded-lg border border-(--a-line) bg-(--a-bg) p-0.5" role="group" aria-label="Period">
          {RANGES.map((r) => (
            <button
              key={r.id}
              aria-pressed={range === r.id}
              onClick={() => setRange(r.id)}
              className={cn(
                "h-7 rounded-md px-2.5 text-[12.5px] font-medium transition-colors",
                range === r.id ? "bg-(--a-active) text-(--a-ink)" : "text-(--a-muted-2) hover:text-(--a-ink)",
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {range === "custom" && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[12.5px] text-(--a-muted-2)">
          <label className="flex items-center gap-2">
            From
            <input
              type="date"
              value={from}
              max={to}
              onChange={(e) => e.target.value && setFrom(e.target.value)}
              className="h-8 rounded-md border border-(--a-line) bg-(--a-bg) px-2 text-(--a-ink)"
            />
          </label>
          <label className="flex items-center gap-2">
            to
            <input
              type="date"
              value={to}
              min={from}
              onChange={(e) => e.target.value && setTo(e.target.value)}
              className="h-8 rounded-md border border-(--a-line) bg-(--a-bg) px-2 text-(--a-ink)"
            />
          </label>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-end gap-x-8 gap-y-3">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-[40px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{money(data.total)}</p>
            <button
              onClick={() => hiddenStore.set(!hidden)}
              aria-pressed={!hidden}
              aria-label={hidden ? "Show amounts" : "Hide amounts"}
              title={hidden ? "Show amounts" : "Hide amounts"}
              className="flex size-8 shrink-0 items-center justify-center rounded-md text-(--a-muted-2) transition-colors hover:bg-(--a-hover) hover:text-(--a-ink)"
            >
              {hidden ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
            </button>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-(--a-muted-2)">
            {change === null ? (
              <>Nothing to compare with {prevName}</>
            ) : (
              <>
                <span className={cn("inline-flex items-center gap-0.5 font-medium", change >= 0 ? "text-[#6fd69a]" : "text-[#ff8f8f]")}>
                  {change >= 0 ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
                  {Math.abs(change)}%
                </span>
                vs {prevName}{hidden ? "" : ` (${rupees(data.before)})`}
              </>
            )}
          </p>
        </div>
        <dl className="flex gap-8 text-[12.5px]">
          <div>
            <dt className="text-(--a-muted-2)">Payments</dt>
            <dd className="mt-0.5 text-[17px] font-semibold tabular-nums">{data.count}</dd>
          </div>
          <div>
            <dt className="text-(--a-muted-2)">Average</dt>
            <dd className="mt-0.5 text-[17px] font-semibold tabular-nums">{hidden ? MASK : data.count ? rupees(data.total / data.count) : "₹0"}</dd>
          </div>
        </dl>
      </div>

      {/* Bars */}
      <div className="mt-5 flex h-24 items-end gap-[3px]" aria-hidden>
        {data.bars.map((b) => (
          <div key={b.start} className="group relative flex h-full flex-1 items-end">
            <div
              className={cn(
                "w-full rounded-t-[3px] transition-colors",
                b.value > 0 && !hidden ? "bg-navy/80 group-hover:bg-navy" : b.future ? "bg-(--a-line-soft)" : "bg-(--a-line)",
              )}
              style={{ height: hidden ? "3px" : b.value > 0 ? `${Math.max(6, (b.value / data.max) * 100)}%` : "3px" }}
            />
            <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 hidden -translate-x-1/2 rounded-md bg-(--a-active) px-2 py-1 text-[11.5px] whitespace-nowrap text-(--a-ink) group-hover:block">
              {b.label}{hidden ? "" : ` · ${rupees(b.value)}`}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-(--a-faint)">
        <span>{data.bars[0]?.label}</span>
        <span>{data.bars[data.bars.length - 1]?.label}</span>
      </div>
      <p className="mt-3 text-[11.5px] text-(--a-faint)">
        Counted from bookings marked paid in Pet management, on the day the money came in.
      </p>
    </section>
  );
}
