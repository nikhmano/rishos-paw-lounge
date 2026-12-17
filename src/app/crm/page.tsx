import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, PawPrint, Users } from "lucide-react";
import { loadLeads, loadLounge } from "@/lib/server/crm-data";

export const metadata: Metadata = { title: { absolute: "Admin | Risho's Paw Lounge" } };
export const instant = false;

/** The front door of the admin: pick the CRM or the pet management software. */
export default function AdminHome() {
  return (
    <main className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-auto bg-(--a-panel) px-5 py-14">
      <span className="flex size-12 items-center justify-center rounded-xl bg-sun text-[#14204f]">
        <PawPrint className="size-6" strokeWidth={2.4} aria-hidden />
      </span>
      <h1 className="mt-5 text-center text-[26px] font-semibold tracking-[-0.02em]">Risho&apos;s Paw Lounge</h1>
      <p className="mt-1.5 text-center text-[14px] text-(--a-muted-2)">Where do you want to work?</p>

      <div className="mt-10 grid w-full max-w-[760px] gap-4 sm:grid-cols-2">
        <Choice
          href="/crm/leads"
          icon={<Users className="size-5" />}
          title="CRM"
          body="Every lead from the website in one sheet. Call back, book visits, track where they came from."
          stat={
            <Suspense fallback={<StatLine>Loading…</StatLine>}>
              <LeadStat />
            </Suspense>
          }
        />
        <Choice
          href="/crm/lounge"
          icon={<PawPrint className="size-5" />}
          title="Pet management"
          body="The guests, their bookings and suites, check-in and check-out, and the daily care log."
          stat={
            <Suspense fallback={<StatLine>Loading…</StatLine>}>
              <LoungeStat />
            </Suspense>
          }
        />
      </div>
    </main>
  );
}

function Choice({
  href,
  icon,
  title,
  body,
  stat,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  body: string;
  stat: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-2xl border border-(--a-line) bg-(--a-bg) p-6 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:border-navy/25 hover:shadow-[0_18px_40px_-20px_rgb(18_28_74/0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
    >
      <span className="flex size-10 items-center justify-center rounded-lg bg-(--a-accent-soft) text-navy">{icon}</span>
      <h2 className="mt-5 text-[19px] font-semibold tracking-[-0.01em]">{title}</h2>
      <p className="mt-1.5 text-[13.5px] leading-relaxed text-(--a-muted)">{body}</p>
      <div className="mt-6 flex items-center justify-between border-t border-(--a-line-soft) pt-4">
        {stat}
        <ArrowRight className="size-4 text-(--a-faint) transition-transform group-hover:translate-x-1 group-hover:text-navy" aria-hidden />
      </div>
    </Link>
  );
}

function StatLine({ children }: { children: React.ReactNode }) {
  return <span className="text-[12.5px] font-medium text-(--a-muted-2)">{children}</span>;
}

async function LeadStat() {
  const { leads } = await loadLeads();
  const toCall = leads.filter((l) => l.status === "details").length;
  return (
    <StatLine>
      {leads.length} lead{leads.length === 1 ? "" : "s"} · {toCall} to call back
    </StatLine>
  );
}

async function LoungeStat() {
  const { pets, stays } = await loadLounge();
  const inHouse = stays.filter((s) => s.status === "checked_in").length;
  return (
    <StatLine>
      {pets.length} guest{pets.length === 1 ? "" : "s"} · {inHouse} in the Lounge now
    </StatLine>
  );
}
