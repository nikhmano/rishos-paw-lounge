import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, PawPrint, Users } from "lucide-react";
import { loadAdmin } from "@/lib/server/crm-data";
import { clerkConfigured } from "@/lib/server/clerk-config";
import { IST } from "@/components/crm/model";
import { Earnings } from "./earnings";
import { SignOut } from "./sign-out";

export const metadata: Metadata = { title: { absolute: "Admin | Risho's Paw Lounge" } };
export const instant = false;

/** The front door of the admin: greeting, money in, then pick the CRM or pet management. */
export default function AdminHome() {
  return (
    <main className="flex min-h-0 flex-1 flex-col overflow-auto bg-(--a-bg)">
      <Suspense fallback={<p className="p-8 text-[13px] text-(--a-muted-2)">Loading…</p>}>
        <Home />
      </Suspense>
    </main>
  );
}

function greeting(now: number) {
  const h = new Date(now + IST).getUTCHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

async function Home() {
  const { staff, leads, pets, stays, now } = await loadAdmin();
  const paid = stays
    .filter((s) => s.paidAt && s.amount && s.status !== "cancelled")
    .map((s) => ({ amount: s.amount!, paidAt: s.paidAt! }));
  const toCall = leads.filter((l) => l.status === "details").length;
  const inHouse = stays.filter((s) => s.status === "checked_in").length;
  const initials = staff.name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto flex w-full max-w-[880px] flex-1 flex-col px-5 pt-10 pb-6 sm:pt-14">
      <header className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sun text-[#14204f]">
          <PawPrint className="size-5" strokeWidth={2.4} aria-hidden />
        </span>
        <div>
          <h1 className="text-[24px] leading-tight font-semibold tracking-[-0.02em] sm:text-[28px]">
            {greeting(now)}, {staff.name}
          </h1>
          <p className="text-[13px] text-(--a-muted-2)">
            {new Date(now).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" })} ·
            Risho&apos;s Paw Lounge
          </p>
        </div>
      </header>

      <div className="mt-8">
        <Earnings paid={paid} now={now} />
      </div>

      <p className="mt-10 mb-3 text-[13px] font-medium text-(--a-muted)">Where do you want to work?</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice
          href="/crm/leads"
          icon={<Users className="size-5" />}
          title="CRM"
          body="Every lead from the website in one sheet. Call back, book visits, track where they came from."
          stat={`${leads.length} lead${leads.length === 1 ? "" : "s"} · ${toCall} to call back`}
        />
        <Choice
          href="/crm/lounge"
          icon={<PawPrint className="size-5" />}
          title="Pet management"
          body="The guests, their bookings and suites, check-in and check-out, payments and the daily care log."
          stat={`${pets.length} guest${pets.length === 1 ? "" : "s"} · ${inHouse} in the Lounge now`}
        />
      </div>

      {/* Who is signed in */}
      <footer className="mt-12 flex items-center gap-3 border-t border-(--a-line) pt-5">
        <span className="flex size-9 items-center justify-center rounded-full bg-(--a-accent-soft) text-[13px] font-semibold text-navy">
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13.5px] font-semibold">{staff.name}</p>
          <p className="text-[12px] text-(--a-muted-2)">{staff.role}</p>
        </div>
        <SignOut clerk={clerkConfigured} />
      </footer>
    </div>
  );
}

function Choice({ href, icon, title, body, stat }: { href: string; icon: React.ReactNode; title: string; body: string; stat: string }) {
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-2xl border border-(--a-line) bg-(--a-panel) p-6 transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-navy/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
    >
      <span className="flex size-10 items-center justify-center rounded-lg bg-(--a-accent-soft) text-navy">{icon}</span>
      <h2 className="mt-5 text-[19px] font-semibold tracking-[-0.01em]">{title}</h2>
      <p className="mt-1.5 text-[13.5px] leading-relaxed text-(--a-muted)">{body}</p>
      <div className="mt-6 flex items-center justify-between border-t border-(--a-line-soft) pt-4">
        <span className="text-[12.5px] font-medium text-(--a-muted-2)">{stat}</span>
        <ArrowRight className="size-4 text-(--a-faint) transition-transform group-hover:translate-x-1 group-hover:text-navy" aria-hidden />
      </div>
    </Link>
  );
}
