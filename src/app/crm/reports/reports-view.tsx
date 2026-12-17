"use client";

import { useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Monitor } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CALL_WITHIN,
  cameAt,
  rupees,
  sourceOf,
  type Lead,
  type Pet,
  type Stay,
} from "@/components/crm/model";
import {
  RANGES,
  buckets,
  istDate,
  parts,
  periodOf,
  toInput,
  type RangeId,
} from "../earnings";
import { RangePicker, prettyDay } from "../range-picker";

const DAY = 86_400_000;
const pct = (a: number, b: number) =>
  b > 0 ? Math.round((a / b) * 100) : null;
const inside = (t: number | undefined, [a, b]: [number, number]) =>
  t !== undefined && t >= a && t < b;
const visitedStatus = new Set(["visited", "stay_booked"]);

/** Everything counted for one period. */
function measure(leads: Lead[], stays: Stay[], period: [number, number]) {
  const came = leads.filter((l) => inside(cameAt(l), period));
  const booked = leads.filter((l) => inside(l.bookedAt, period));
  // A lead added to the Lounge counts as visited too (the team only adds pets they have met).
  const visited = leads.filter(
    (l) =>
      (visitedStatus.has(l.status) || l.petId) &&
      inside(l.visitAt ?? cameAt(l), period),
  );
  const live = stays.filter((s) => s.status !== "cancelled");
  const staysMade = live.filter((s) => inside(s._creationTime, period));
  const paid = live.filter((s) => s.amount && inside(s.paidAt, period));
  const earned = paid.reduce((n, s) => n + (s.amount ?? 0), 0);
  const web = came.filter((l) => !l.page.startsWith("inbound: "));
  const calledInTime = web.filter(
    (l) => l.calledAt && l.calledAt - cameAt(l) <= CALL_WITHIN,
  );
  const waits = web
    .filter((l) => l.calledAt)
    .map((l) => l.calledAt! - cameAt(l))
    .sort((a, b) => a - b);
  const nights = staysMade
    .filter((s) => s.kind === "boarding")
    .reduce(
      (n, s) => n + Math.max(0, Math.round((s.checkOut - s.checkIn) / DAY)),
      0,
    );
  return {
    came,
    booked,
    visited,
    staysMade,
    paid,
    earned,
    web,
    calledInTime,
    waits,
    nights,
  };
}

export function ReportsView({
  leads,
  stays,
  now,
}: {
  leads: Lead[];
  pets: Pet[];
  stays: Stay[];
  now: number;
}) {
  const [range, setRange] = useState<RangeId>("month");
  const p = parts(now);
  const [from, setFrom] = useState(() => toInput(istDate(p.y, p.m)));
  const [to, setTo] = useState(() => toInput(now));
  const [picking, setPicking] = useState(false);
  const [source, setSource] = useState<string>("all");

  const sources = useMemo(
    () => [...new Set(leads.map(sourceOf))].sort(),
    [leads],
  );
  const r = useMemo(() => {
    const period = periodOf(range, now, from, to);
    const len = period[1] - period[0];
    const prevPeriod: [number, number] = [period[0] - len, period[0]];
    const pool =
      source === "all" ? leads : leads.filter((l) => sourceOf(l) === source);
    // Stays follow the filter through the lead that became the guest.
    const petIds = new Set(pool.map((l) => l.petId).filter(Boolean));
    const stayPool =
      source === "all" ? stays : stays.filter((s) => petIds.has(s.petId));
    const cur = measure(pool, stayPool, period);
    const prev = measure(pool, stayPool, prevPeriod);
    const bars = buckets(period[0], period[1]).map((b) => ({
      label: b.label,
      future: b.start > now,
      leads: cur.came.filter((l) => inside(cameAt(l), [b.start, b.end])).length,
      visits: cur.booked.filter((l) => inside(l.bookedAt, [b.start, b.end]))
        .length,
    }));
    // The funnel follows the leads that came in during the period, wherever they are now.
    const cohort = cur.came;
    const funnel = [
      ["Came in", cohort.length],
      ["Visit booked", cohort.filter((l) => l.bookedAt).length],
      [
        "Visited",
        cohort.filter((l) => visitedStatus.has(l.status) || l.petId).length,
      ],
      [
        "Stay booked",
        cohort.filter((l) => l.status === "stay_booked" || l.petId).length,
      ],
    ] as const;
    const bySource = [...new Set(cohort.map(sourceOf))]
      .map((s) => {
        const ls = cohort.filter((l) => sourceOf(l) === s);
        return {
          name: s,
          leads: ls.length,
          visits: ls.filter((l) => l.bookedAt).length,
          stays: ls.filter((l) => l.status === "stay_booked" || l.petId).length,
        };
      })
      .sort((a, b) => b.leads - a.leads);
    const byCampaign = [
      ...new Set(
        cohort
          .map(
            (l) =>
              l.utmCampaign ||
              (l.page.startsWith("inbound: ") ? "" : `Page: ${l.page}`),
          )
          .filter(Boolean),
      ),
    ]
      .map((c) => {
        const ls = cohort.filter(
          (l) => (l.utmCampaign || `Page: ${l.page}`) === c,
        );
        return {
          name: c,
          leads: ls.length,
          visits: ls.filter((l) => l.bookedAt).length,
          stays: ls.filter((l) => l.status === "stay_booked" || l.petId).length,
        };
      })
      .sort((a, b) => b.leads - a.leads);
    return { cur, prev, bars, funnel, bySource, byCampaign };
  }, [leads, stays, range, now, from, to, source]);

  const prevName = {
    today: "yesterday",
    week: "last week",
    month: "last month",
    year: "last year",
    custom: "the period before",
  }[range];
  const { cur, prev } = r;
  const median = cur.waits.length
    ? cur.waits[Math.floor(cur.waits.length / 2)]
    : null;
  const boarding = cur.staysMade.filter((s) => s.kind === "boarding").length;

  return (
    <>
      {/* On a phone frame: this is a computer screen. */}
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center @3xl:hidden">
        <Monitor className="size-8 text-(--a-muted-2)" aria-hidden />
        <p className="text-[15px] font-semibold">Open this on a computer</p>
        <p className="max-w-[280px] text-[13px] text-(--a-muted-2)">
          Reporting and analytics needs a wide screen.
        </p>
      </div>

      <div className="hidden min-h-0 flex-1 overflow-y-auto @3xl:block">
        <div className="mx-auto max-w-[1240px] px-8 py-7">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              className="flex gap-0.5 rounded-lg border border-(--a-line) bg-(--a-panel) p-0.5"
              role="group"
              aria-label="Period"
            >
              {RANGES.map((x) => (
                <button
                  key={x.id}
                  aria-pressed={range === x.id}
                  onClick={() =>
                    x.id === "custom" ? setPicking(true) : setRange(x.id)
                  }
                  className={cn(
                    "h-8 rounded-md px-3 text-[13px] font-medium transition-colors",
                    range === x.id
                      ? "bg-(--a-active) text-(--a-ink)"
                      : "text-(--a-muted-2) hover:text-(--a-ink)",
                  )}
                >
                  {x.label}
                </button>
              ))}
            </div>
            {range === "custom" && (
              <button
                onClick={() => setPicking(true)}
                className="h-9 rounded-lg border border-(--a-line) bg-(--a-panel) px-3 text-[13px] tabular-nums hover:bg-(--a-hover)"
              >
                {prettyDay(from)}
                {to !== from && ` – ${prettyDay(to)}`}
              </button>
            )}
            <label className="ml-auto flex items-center gap-2 text-[13px] text-(--a-muted)">
              Source
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="h-9 rounded-lg border border-(--a-line) bg-(--a-panel) px-2.5 text-[13px] text-(--a-ink) outline-none"
              >
                <option value="all">All sources</option>
                {sources.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          <RangePicker
            open={picking}
            from={range === "custom" ? from : undefined}
            to={range === "custom" ? to : undefined}
            today={toInput(now)}
            onClose={() => setPicking(false)}
            onPick={(a, b) => {
              setFrom(a);
              setTo(b);
              setRange("custom");
              setPicking(false);
            }}
          />

          {/* Headline numbers */}
          <div className="mt-6 grid grid-cols-3 gap-3 @6xl:grid-cols-6">
            <Kpi
              label="New leads"
              value={cur.came.length}
              before={prev.came.length}
              prevName={prevName}
            />
            <Kpi
              label="Visits booked"
              value={cur.booked.length}
              before={prev.booked.length}
              prevName={prevName}
            />
            <Kpi
              label="Visited"
              value={cur.visited.length}
              before={prev.visited.length}
              prevName={prevName}
            />
            <Kpi
              label="Stays booked"
              value={cur.staysMade.length}
              before={prev.staysMade.length}
              prevName={prevName}
            />
            <Kpi
              label="Earned"
              value={cur.earned}
              before={prev.earned}
              prevName={prevName}
              money
            />
            <Kpi
              label="Called within an hour"
              value={pct(cur.calledInTime.length, cur.web.length) ?? 0}
              before={pct(prev.calledInTime.length, prev.web.length) ?? 0}
              prevName={prevName}
              unit="%"
              empty={cur.web.length === 0}
            />
          </div>

          {/* Leads and visits over time */}
          <Card title="Leads and visits booked" className="mt-3">
            <Bars bars={r.bars} />
          </Card>

          <div className="mt-3 grid gap-3 @5xl:grid-cols-2">
            <Card
              title="From lead to stay"
              note="The leads that came in during these dates, and how far they have got."
            >
              <div className="space-y-3">
                {r.funnel.map(([label, n], i) => {
                  const top = r.funnel[0][1];
                  const share = pct(n, top);
                  const step = i > 0 ? pct(n, r.funnel[i - 1][1]) : null;
                  return (
                    <div key={label}>
                      <div className="flex items-baseline justify-between text-[13px]">
                        <span className="font-medium">{label}</span>
                        <span className="tabular-nums">
                          <span className="text-[16px] font-semibold">{n}</span>
                          {step !== null && (
                            <span className="ml-2 text-(--a-muted-2)">
                              {step}% of the step before
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-(--a-hover)">
                        <div
                          className="h-full rounded-full bg-sun transition-[width] duration-700 ease-out"
                          style={{
                            width: `${share ?? 0}%`,
                            opacity: 1 - i * 0.16,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card title="Where leads come from">
              <Table rows={r.bySource} empty="No leads in these dates." />
            </Card>

            <Card title="Lounge">
              <dl className="grid grid-cols-3 gap-y-5">
                <Stat label="Nights booked" value={cur.nights} />
                <Stat
                  label="Boarding · day care"
                  value={`${boarding} · ${cur.staysMade.length - boarding}`}
                />
                <Stat
                  label="Average stay"
                  value={
                    boarding
                      ? `${(cur.nights / boarding).toFixed(1)} nights`
                      : "-"
                  }
                />
                <Stat label="Payments" value={cur.paid.length} />
                <Stat
                  label="Average payment"
                  value={
                    cur.paid.length ? rupees(cur.earned / cur.paid.length) : "-"
                  }
                />
                <Stat label="Earned" value={rupees(cur.earned)} />
              </dl>
            </Card>

            <Card
              title="Calling back"
              note="Website leads only: the team has an hour to call each one."
            >
              <dl className="grid grid-cols-3 gap-y-5">
                <Stat label="Website leads" value={cur.web.length} />
                <Stat
                  label="Called within an hour"
                  value={cur.calledInTime.length}
                />
                <Stat
                  label="Not called yet"
                  value={cur.web.filter((l) => !l.calledAt).length}
                />
                <Stat
                  label="Typical wait"
                  value={median === null ? "-" : waitWords(median)}
                />
                <Stat
                  label="Fastest"
                  value={cur.waits.length ? waitWords(cur.waits[0]) : "-"}
                />
                <Stat
                  label="Slowest"
                  value={
                    cur.waits.length
                      ? waitWords(cur.waits[cur.waits.length - 1])
                      : "-"
                  }
                />
              </dl>
            </Card>
          </div>

          <Card
            title="Campaigns and pages"
            className="mt-3"
            note="Meta ad campaigns by name; website leads without one by the page they used."
          >
            <Table
              rows={r.byCampaign}
              empty="No website leads in these dates."
            />
          </Card>
        </div>
      </div>
    </>
  );
}

function waitWords(ms: number) {
  const m = Math.round(ms / 60_000);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h} h ${m % 60} min` : `${Math.round(h / 24)} days`;
}

function Card({
  title,
  note,
  className,
  children,
}: {
  title: string;
  note?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-(--a-line) bg-(--a-panel) p-5",
        className,
      )}
    >
      <h2 className="text-[14px] font-semibold">{title}</h2>
      {note && (
        <p className="mt-0.5 text-[12.5px] text-(--a-muted-2)">{note}</p>
      )}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Kpi({
  label,
  value,
  before,
  prevName,
  money = false,
  unit = "",
  empty = false,
}: {
  label: string;
  value: number;
  before: number;
  prevName: string;
  money?: boolean;
  unit?: string;
  empty?: boolean;
}) {
  const change =
    before > 0 ? Math.round(((value - before) / before) * 100) : null;
  return (
    <div className="rounded-2xl border border-(--a-line) bg-(--a-panel) p-4">
      <p className="text-[12.5px] text-(--a-muted-2)">{label}</p>
      <p className="mt-2 text-[30px] leading-none font-semibold tracking-[-0.03em] tabular-nums">
        {empty ? "-" : money ? rupees(value) : `${value}${unit}`}
      </p>
      <p className="mt-2 flex items-center gap-1 text-[12px] text-(--a-muted-2)">
        {change === null ? (
          <>Nothing to compare with {prevName}</>
        ) : (
          <>
            <span
              className={cn(
                "inline-flex items-center font-medium",
                change >= 0 ? "text-[#6fd69a]" : "text-[#ff8f8f]",
              )}
            >
              {change >= 0 ? (
                <ArrowUpRight className="size-3.5" />
              ) : (
                <ArrowDownRight className="size-3.5" />
              )}
              {Math.abs(change)}%
            </span>
            vs {prevName}
          </>
        )}
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[12px] text-(--a-muted-2)">{label}</dt>
      <dd className="mt-1 text-[18px] font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

function Table({
  rows,
  empty,
}: {
  rows: { name: string; leads: number; visits: number; stays: number }[];
  empty: string;
}) {
  if (!rows.length)
    return <p className="text-[13px] text-(--a-faint)">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.leads));
  return (
    <table className="w-full text-[13px]">
      <thead>
        <tr className="text-left text-[12px] text-(--a-muted-2)">
          <th className="pb-2 font-medium">Source</th>
          <th className="pb-2 text-right font-medium">Leads</th>
          <th className="pb-2 text-right font-medium">Visits</th>
          <th className="pb-2 text-right font-medium">Stays</th>
          <th className="pb-2 text-right font-medium">Lead to stay</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-(--a-line-soft)">
        {rows.map((r) => (
          <tr key={r.name}>
            <td className="py-2.5 pr-3">
              <span className="block truncate font-medium">{r.name}</span>
              <span className="mt-1 block h-1 overflow-hidden rounded-full bg-(--a-hover)">
                <span
                  className="block h-full rounded-full bg-sun/70"
                  style={{ width: `${(r.leads / max) * 100}%` }}
                />
              </span>
            </td>
            <td className="py-2.5 text-right tabular-nums">{r.leads}</td>
            <td className="py-2.5 text-right tabular-nums">{r.visits}</td>
            <td className="py-2.5 text-right tabular-nums">{r.stays}</td>
            <td className="py-2.5 text-right text-(--a-muted) tabular-nums">
              {pct(r.stays, r.leads) ?? 0}%
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Bars({
  bars,
}: {
  bars: { label: string; leads: number; visits: number; future: boolean }[];
}) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...bars.map((b) => Math.max(b.leads, b.visits)));
  const every = Math.ceil(bars.length / 12);
  return (
    <div>
      <div
        className="relative flex h-[200px] items-end gap-[3px] border-b border-(--a-line)"
        onPointerLeave={() => setHover(null)}
      >
        {[0.25, 0.5, 0.75].map((f) => (
          <span
            key={f}
            className="pointer-events-none absolute inset-x-0 border-t border-(--a-line-soft)"
            style={{ bottom: `${f * 100}%` }}
          />
        ))}
        {bars.map((b, i) => (
          <div
            key={i}
            onPointerEnter={() => setHover(i)}
            className={cn(
              "relative flex h-full flex-1 items-end justify-center gap-[2px]",
              b.future && "opacity-30",
            )}
          >
            <span
              className="w-full max-w-[14px] rounded-t-[3px] bg-(--a-muted-2)/60 transition-[height] duration-500"
              style={{ height: `${(b.leads / max) * 100}%` }}
            />
            <span
              className="w-full max-w-[14px] rounded-t-[3px] bg-sun transition-[height] duration-500"
              style={{ height: `${(b.visits / max) * 100}%` }}
            />
            {hover === i && (
              <span className="pointer-events-none absolute bottom-full z-10 mb-2 min-w-[130px] rounded-lg border border-(--a-line) bg-(--a-bg) px-3 py-2 text-[12px] whitespace-nowrap shadow-[0_12px_32px_rgb(0_0_0/0.6)]">
                <span className="block font-medium">{b.label}</span>
                <span className="mt-1 flex justify-between gap-4 text-(--a-ink-2)">
                  Leads <span className="tabular-nums">{b.leads}</span>
                </span>
                <span className="flex justify-between gap-4 text-sun">
                  Visits booked <span className="tabular-nums">{b.visits}</span>
                </span>
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-[3px] text-[11px] text-(--a-faint)">
        {bars.map((b, i) => (
          <span key={i} className="flex-1 truncate text-center">
            {i % every === 0 ? b.label : ""}
          </span>
        ))}
      </div>
      <p className="mt-3 flex gap-4 text-[12px] text-(--a-muted-2)">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-(--a-muted-2)/60" /> Leads
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-sun" /> Visits booked
        </span>
      </p>
    </div>
  );
}
