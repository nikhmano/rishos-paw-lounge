import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { UserButton } from "@clerk/nextjs";
import { api } from "../../../convex/_generated/api";
import { convexServer, leadsSecret } from "@/lib/server/convex";
import { requireStaff } from "@/lib/server/staff";
import { LeadsTable, type LeadRow } from "./leads-table";
import { Wordmark } from "@/components/site/header";
import { clerkConfigured } from "@/lib/server/clerk-config";

const TARGET = Number(process.env.MONTHLY_LEAD_TARGET ?? 45);

export const instant = false;

export default function CrmPage() {
  return (
    <main className="wrap py-8">
      <header className="flex items-center justify-between gap-4">
        <Wordmark />
        <div className="flex items-center gap-4">
          <span className="hidden text-[14px] font-semibold text-muted-ink sm:inline">Leads</span>
          {clerkConfigured && <UserButton />}
        </div>
      </header>
      <Suspense fallback={<p className="mt-16 text-muted-ink">Loading leads…</p>}>
        <Dashboard />
      </Suspense>
    </main>
  );
}

const IST = 330 * 60_000;
/** The time of this request (the page is rendered per request, after connection()). */
const requestTime = () => Date.now();
function istMonthStart(now: number) {
  const d = new Date(now + IST);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) - IST;
}

async function Dashboard() {
  await connection(); // leads are per-request, never prerendered
  const staff = await requireStaff();
  if (!staff) redirect(clerkConfigured ? "/crm/sign-in" : "/");

  const leads = (await convexServer().query(api.leads.list, { secret: leadsSecret() })) as LeadRow[];
  const now = requestTime();
  const monthStart = istMonthStart(now);
  const thisMonth = leads.filter((l) => l._creationTime >= monthStart);
  const counted = thisMonth.filter((l) => l.bookedAt && l.bookedAt >= monthStart);
  const followUp = leads.filter((l) => l.status === "details");
  const visited = thisMonth.filter((l) => ["visited", "stay_booked"].includes(l.status));
  const stays = thisMonth.filter((l) => l.status === "stay_booked");
  const pct = Math.min(100, Math.round((counted.length / TARGET) * 100));
  const monthName = new Date(now + IST).toLocaleDateString("en-IN", { month: "long", timeZone: "UTC" });

  const bySource = new Map<string, { leads: number; booked: number }>();
  for (const l of thisMonth) {
    const key = [l.utmSource, l.utmCampaign].filter(Boolean).join(" / ") || "Direct / organic";
    const row = bySource.get(key) ?? { leads: 0, booked: 0 };
    row.leads++;
    if (l.bookedAt) row.booked++;
    bySource.set(key, row);
  }

  return (
    <>
      <section className="mt-10 grid gap-4 lg:grid-cols-12">
        <div className="rounded-2xl bg-navy p-7 text-white lg:col-span-6">
          <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-sun">{monthName}: visits booked</p>
          <p className="mt-3 font-display text-6xl font-medium">
            {counted.length}
            <span className="text-2xl text-white/60"> / {TARGET}</span>
          </p>
          <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-white/15">
            <div className="h-full rounded-full bg-sun transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-3 text-[14px] text-white/70">
            {counted.length >= TARGET ? "Target reached." : `${TARGET - counted.length} to go this month.`}
          </p>
        </div>
        {[
          { label: "To call back", value: followUp.length, hint: "Gave details, no slot picked" },
          { label: "Visited", value: visited.length, hint: "This month" },
          { label: "Stays booked", value: stays.length, hint: "This month" },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl bg-paper p-6 ring-1 ring-line lg:col-span-2">
            <p className="text-[13px] font-semibold text-muted-ink">{k.label}</p>
            <p className="mt-2 font-display text-4xl font-medium text-navy-deep">{k.value}</p>
            <p className="mt-2 text-[12.5px] text-muted-ink">{k.hint}</p>
          </div>
        ))}
      </section>

      {bySource.size > 0 && (
        <section className="mt-4 rounded-2xl bg-paper p-6 ring-1 ring-line">
          <h2 className="text-[18px] font-medium text-navy-deep">Where this month&apos;s leads came from</h2>
          <table className="mt-4 w-full text-left text-[14px]">
            <thead className="text-muted-ink">
              <tr>
                <th className="py-2 font-semibold">Source / campaign</th>
                <th className="py-2 text-right font-semibold">Leads</th>
                <th className="py-2 text-right font-semibold">Visits booked</th>
              </tr>
            </thead>
            <tbody>
              {[...bySource.entries()]
                .sort((a, b) => b[1].booked - a[1].booked)
                .map(([k, v]) => (
                  <tr key={k} className="border-t border-line">
                    <td className="py-2.5">{k}</td>
                    <td className="py-2.5 text-right tabular-nums">{v.leads}</td>
                    <td className="py-2.5 text-right font-semibold tabular-nums">{v.booked}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </section>
      )}

      <section className="mt-8">
        <LeadsTable leads={leads} />
      </section>
    </>
  );
}
