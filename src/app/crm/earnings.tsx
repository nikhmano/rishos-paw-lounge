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
    // Running totals, so a quiet day still reads as a line that climbs when money comes in.
    const prevBy = bars.map((b) =>
      prev.filter((x) => x.paidAt >= b.start - len && x.paidAt < b.end - len).reduce((n, x) => n + x.amount, 0),
    );
    const points = bars.map((b, i) => ({
      label: b.label,
      value: bars.slice(0, i + 1).reduce((n, x) => n + x.value, 0),
      prev: prevBy.slice(0, i + 1).reduce((n, x) => n + x, 0),
      future: b.future,
    }));
    return { total, count: cur.length, before, points };
  }, [paid, range, now, from, to]);

  const change = data.before > 0 ? Math.round(((data.total - data.before) / data.before) * 100) : null;
  const prevName = { today: "yesterday", week: "last week", month: "last month", year: "last year", custom: "the period before" }[range];

  return (
    <section className="w-full rounded-2xl border border-(--a-line) bg-(--a-panel) p-5 @xl:p-6" aria-labelledby="earned-title">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="earned-title" className="mr-auto text-[13px] font-medium text-(--a-muted)">
          Earned
        </h2>
        <div className="-mx-1 flex max-w-full gap-1 overflow-x-auto rounded-lg border border-(--a-line) bg-(--a-bg) p-0.5 [scrollbar-width:none] @xl:mx-0" role="group" aria-label="Period">
          {RANGES.map((r) => (
            <button
              key={r.id}
              aria-pressed={range === r.id}
              onClick={() => setRange(r.id)}
              className={cn(
                "h-7 shrink-0 rounded-md px-2.5 text-[12.5px] font-medium whitespace-nowrap transition-colors",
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
            <p className="text-[44px] leading-none font-semibold tracking-[-0.035em] @xl:text-[52px] tabular-nums">{money(data.total)}</p>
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

      <Chart points={data.points} hidden={hidden} prevName={prevName} />
      <p className="mt-3 text-[11.5px] text-(--a-faint)">
        Counted from bookings marked paid in Pet management, on the day the money came in.
      </p>
    </section>
  );
}

type Point = { label: string; value: number; prev: number; future: boolean };

/** Smooth path through points (monotone-ish cubic), in a 0..W x 0..H box. */
function smooth(pts: [number, number][]) {
  if (!pts.length) return "";
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const cx = (x1 - x0) / 2;
    d += ` C${x0 + cx},${y0} ${x1 - cx},${y1} ${x1},${y1}`;
  }
  return d;
}

const W = 1000;
const H = 180;
const PAD = 8;

function Chart({ points, hidden, prevName }: { points: Point[]; hidden: boolean; prevName: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const n = points.length;
  const max = Math.max(1, ...points.map((p) => Math.max(p.value, p.prev))) * 1.12;
  const x = (i: number) => (n <= 1 ? W / 2 : (i / (n - 1)) * W);
  const y = (v: number) => (hidden ? H - PAD : H - PAD - (v / max) * (H - PAD * 2));
  const past = points.filter((p) => !p.future);
  const line = smooth(past.map((p, i) => [x(i), y(p.value)]));
  const area = past.length ? `${line} L${x(past.length - 1)},${H} L${x(0)},${H} Z` : "";
  const prevLine = smooth(points.map((p, i) => [x(i), y(p.prev)]));
  const last = past.length - 1;
  const h = hover ?? null;

  return (
    <div className="mt-6">
      <div
        className="relative h-[180px] w-full touch-none"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setHover(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1)))));
        }}
        onPointerLeave={() => setHover(null)}
        aria-hidden
      >
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
          <defs>
            <linearGradient id="earn-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--color-sun, #f6c11d)" stopOpacity="0.28" />
              <stop offset="1" stopColor="var(--color-sun, #f6c11d)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="var(--a-line-soft)" vectorEffect="non-scaling-stroke" />
          ))}
          <line x1="0" x2={W} y1={H - 0.5} y2={H - 0.5} stroke="var(--a-line)" vectorEffect="non-scaling-stroke" />
          {!hidden && (
            <path d={prevLine} fill="none" stroke="var(--a-muted-2)" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
          )}
          <path d={area} fill="url(#earn-fill)" />
          <path d={line} fill="none" stroke="#f6c11d" strokeWidth="2.25" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          {h !== null && <line x1={x(h)} x2={x(h)} y1="0" y2={H} stroke="var(--a-muted-2)" strokeOpacity="0.5" vectorEffect="non-scaling-stroke" />}
        </svg>

        {/* "Now" dot at the end of the line, as HTML so it stays round */}
        {last >= 0 && (
          <span
            className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sun shadow-[0_0_0_4px_rgb(246_193_29/0.18),0_0_18px_rgb(246_193_29/0.6)]"
            style={{ left: `${(x(last) / W) * 100}%`, top: `${(y(past[last].value) / H) * 100}%` }}
          />
        )}

        {h !== null && points[h] && (
          <div
            className="pointer-events-none absolute top-0 z-10 min-w-[150px] rounded-lg border border-(--a-line) bg-(--a-panel) px-3 py-2 text-[12px] shadow-[0_12px_32px_rgb(0_0_0/0.6)]"
            style={{
              left: `${(x(h) / W) * 100}%`,
              transform: `translateX(${h / Math.max(1, n - 1) > 0.7 ? "-100%" : h / Math.max(1, n - 1) < 0.3 ? "0" : "-50%"}) translateY(calc(-100% - 8px))`,
            }}
          >
            <p className="font-medium text-(--a-ink)">{points[h].label}</p>
            <p className="mt-1 flex items-center justify-between gap-4 text-(--a-ink-2)">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-sun" /> So far
              </span>
              <span className="tabular-nums">{points[h].future ? "-" : hidden ? MASK : rupees(points[h].value)}</span>
            </p>
            <p className="mt-0.5 flex items-center justify-between gap-4 text-(--a-muted-2)">
              <span className="flex items-center gap-1.5">
                <span className="h-0 w-2 border-t border-dashed border-(--a-muted-2)" /> {prevName[0].toUpperCase() + prevName.slice(1)}
              </span>
              <span className="tabular-nums">{hidden ? MASK : rupees(points[h].prev)}</span>
            </p>
          </div>
        )}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-(--a-faint)">
        <span>{points[0]?.label}</span>
        <span className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-3 rounded bg-sun" /> This period
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-0 w-3 border-t border-dashed border-(--a-muted-2)" /> {prevName[0].toUpperCase() + prevName.slice(1)}
          </span>
        </span>
        <span>{points[n - 1]?.label}</span>
      </div>
    </div>
  );
}
