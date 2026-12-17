import { Suspense } from "react";
import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  LogIn,
  LogOut as Leaving,
  PawPrint,
  Users,
} from "lucide-react";
import poolPhoto from "@/assets/photos/pool.webp";
import lawnPhoto from "@/assets/photos/park.webp";
import { loadAdmin } from "@/lib/server/crm-data";
import { initialsOf, memberById } from "@/components/crm/team";
import { IST, fmtDate, fmtTime, istDayStart, vaccineState, type Lead, type Pet, type Stay, type TaskMark } from "@/components/crm/model";
import { Earnings } from "./earnings";
import { SignOut } from "./sign-out";
import { Clock } from "./clock";
import { Tasks, type Task } from "./tasks";

export const metadata: Metadata = {
  title: { absolute: "Home | Risho's Paw Lounge" },
};
export const instant = false;

/** The front door of the admin: greeting, money in, then pick the CRM or pet management. */
export default function AdminHome() {
  return (
    <main className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-y-contain bg-(--a-bg)">
      <Suspense
        fallback={
          <p className="p-8 text-[13px] text-(--a-muted-2)">Loading…</p>
        }
      >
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
  const { staff, leads, marks, pets, stays, now } = await loadAdmin();
  const paid = stays
    .filter((s) => s.paidAt && s.amount && s.status !== "cancelled")
    .map((s) => ({ amount: s.amount!, paidAt: s.paidAt! }));
  const toCall = leads.filter((l) => l.status === "details").length;
  const inHouse = stays.filter((s) => s.status === "checked_in").length;
  const today = istDayStart(now);
  const isToday = (t: number) => t >= today && t < today + 86_400_000;
  const arriving = stays.filter(
    (s) => s.status === "booked" && isToday(s.checkIn),
  ).length;
  const leaving = stays.filter(
    (s) => s.status === "checked_in" && isToday(s.checkOut),
  ).length;
  const month = new Date(now + IST);
  const monthStart =
    Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), 1) - IST;
  const visits = leads.filter(
    (l) => l.bookedAt && l.bookedAt >= monthStart,
  ).length;
  const monthName = new Date(now).toLocaleDateString("en-IN", {
    month: "long",
    timeZone: "Asia/Kolkata",
  });
  const me = memberById(staff.id);
  const tasks = buildTasks({ leads, pets, stays, marks, now, me: staff.id, full: staff.full });

  return (
    <div className="mx-auto flex w-full max-w-[960px] flex-1 flex-col px-5 pt-10 pb-6 @xl:pt-14">
      <header className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sun text-[#14204f]">
          <PawPrint className="size-5" strokeWidth={2.4} aria-hidden />
        </span>
        <div className="min-w-0">
          <h1 className="text-[24px] leading-tight font-semibold tracking-[-0.02em] @xl:text-[28px]">
            {greeting(now)}, {staff.name}
          </h1>
          <p className="text-[13px] text-(--a-muted-2)">
            {new Date(now).toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              timeZone: "Asia/Kolkata",
            })}{" "}
            · <Clock />
          </p>
        </div>
        <Tasks open={tasks.open} archive={tasks.archive} full={staff.full} me={staff.id} now={now} />
      </header>

      {staff.full && (
        <div className="mt-8">
          <Earnings paid={paid} now={now} />
        </div>
      )}

      {/* Today at a glance */}
      <div
        className={`grid gap-3 ${staff.full ? "mt-4 grid-cols-2 @5xl:grid-cols-4" : "mt-8 grid-cols-3"}`}
      >
        <Tile
          href="/crm/lounge"
          icon={<PawPrint className="size-4" />}
          label="In the Lounge now"
          value={inHouse}
        />
        <Tile
          href="/crm/lounge"
          icon={<LogIn className="size-4" />}
          label="Arriving today"
          value={arriving}
        />
        <Tile
          href="/crm/lounge"
          icon={<Leaving className="size-4" />}
          label="Going home today"
          value={leaving}
        />
        {staff.full && (
          <Tile
            href="/crm/leads"
            icon={<CalendarCheck className="size-4" />}
            label={`Visits booked in ${monthName}`}
            value={visits}
          />
        )}
      </div>

      {/* The bottom tabs do this job on a phone; the cards are for the laptop. */}
      <div className="hidden @3xl:block">
        <p className="mt-10 mb-3 text-[13px] font-medium text-(--a-muted)">
          Where do you want to work?
        </p>
        <div
          className={staff.full ? "grid gap-4 @xl:grid-cols-2" : "grid gap-4"}
        >
          {staff.full && (
            <Choice
              href="/crm/leads"
              photo={lawnPhoto}
              icon={<Users className="size-5" />}
              title="CRM"
              body="Every lead from the website in one sheet. Call back, book visits, track where they came from."
              stat={`${leads.length} lead${leads.length === 1 ? "" : "s"} · ${toCall} to call back`}
            />
          )}
          <Choice
            href="/crm/lounge"
            photo={poolPhoto}
            icon={<PawPrint className="size-5" />}
            title="Pet management"
            body={`The guests, their bookings and suites, check-in and check-out${staff.full ? ", payments" : ""} and the daily care log.`}
            stat={`${pets.length} guest${pets.length === 1 ? "" : "s"} · ${inHouse} in the Lounge now`}
          />
        </div>
      </div>

      {/* Who is signed in */}
      <footer className="mt-12 flex items-center gap-3 border-t border-(--a-line) pt-5">
        <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-(--a-accent-soft) text-[13px] font-semibold text-navy">
          {me?.photo ? (
            <Image
              src={me.photo}
              alt=""
              fill
              sizes="36px"
              className="object-cover object-top"
            />
          ) : (
            initialsOf(staff.name)
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13.5px] font-semibold">{staff.name}</p>
          {staff.role && <p className="text-[12px] text-(--a-muted-2)">{staff.role}</p>}
        </div>
        <SignOut />
      </footer>
    </div>
  );
}

function Tile({
  href,
  icon,
  label,
  value,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <Link
      href={href}
      className="group relative overflow-hidden rounded-xl border border-(--a-line) bg-(--a-panel) p-4 transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-(--a-muted-2)/40"
    >
      <span className="flex items-center gap-2 text-[12.5px] text-(--a-muted-2)">
        <span className="text-(--a-faint) transition-colors group-hover:text-sun">
          {icon}
        </span>
        {label}
      </span>
      <p className="mt-3 text-[30px] leading-none font-semibold tracking-[-0.03em] tabular-nums">
        {value}
      </p>
    </Link>
  );
}

function Choice({
  href,
  photo,
  icon,
  title,
  body,
  stat,
}: {
  href: string;
  photo: StaticImageData;
  icon: React.ReactNode;
  title: string;
  body: string;
  stat: string;
}) {
  return (
    <Link
      href={href}
      className="group relative flex min-h-[300px] flex-col justify-end overflow-hidden rounded-2xl border border-(--a-line) bg-(--a-panel) transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-sun/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun"
    >
      <Image
        src={photo}
        alt=""
        fill
        sizes="(min-width: 640px) 480px, 100vw"
        placeholder="blur"
        className="object-cover object-[50%_40%] opacity-70 transition-[transform,opacity] duration-700 ease-out group-hover:scale-[1.03] group-hover:opacity-85"
      />
      <span className="absolute inset-0 bg-[linear-gradient(to_top,#000_18%,rgb(0_0_0/0.75)_48%,rgb(0_0_0/0.05)_100%)]" />
      <div className="relative p-6">
        <span className="flex size-10 items-center justify-center rounded-lg bg-white/10 text-white backdrop-blur-md ring-1 ring-white/15">
          {icon}
        </span>
        <h2 className="mt-4 text-[22px] font-semibold tracking-[-0.015em] text-white">
          {title}
        </h2>
        <p className="mt-1.5 max-w-[40ch] text-[13.5px] leading-relaxed text-white/70">
          {body}
        </p>
        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
          <span className="text-[12.5px] font-medium text-white/65">
            {stat}
          </span>
          <span className="flex size-8 items-center justify-center rounded-full bg-white/10 text-white transition-colors group-hover:bg-sun group-hover:text-[#14204f]">
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </span>
        </div>
      </div>
    </Link>
  );
}

/** What needs a person today, read straight from the bookings, guests and leads. Nothing invented. */
function buildTasks({
  leads,
  pets,
  stays,
  marks,
  now,
  me,
  full,
}: {
  leads: Lead[];
  pets: Pet[];
  stays: Stay[];
  marks: TaskMark[];
  now: number;
  me: string;
  full: boolean;
}): { open: Task[]; archive: Task[] } {
  const today = istDayStart(now);
  const tomorrow = today + 86_400_000;
  const day = new Date(today + IST).toISOString().slice(0, 10);
  const petById = new Map(pets.map((p) => [p._id, p]));
  const name = (s: Stay) => petById.get(s.petId)?.name ?? "A guest";
  const guest = (petId: string) => `/crm/guests?open=${petId}`;
  const lead = (id: string) => `/crm/leads?open=${id}`;
  const items: Omit<Task, "assignedTo" | "assignedBy">[] = [];
  const add = (t: Omit<Task, "assignedTo" | "assignedBy">) => items.push(t);

  for (const s of stays) {
    if (s.status === "booked" && s.checkIn < today)
      add({ key: `late-in-${s._id}`, kind: "guest", tone: "red", title: `${name(s)} has not checked in`, detail: `Was due ${fmtDate(s.checkIn)}`, href: guest(s.petId) });
    else if (s.status === "booked" && s.checkIn < tomorrow)
      add({ key: `in-${s._id}`, kind: "guest", tone: "blue", title: `${name(s)} arrives today`, detail: `Check-in ${fmtTime(s.checkIn)}${s.suite ? ` · ${s.suite}` : ""}`, href: guest(s.petId) });
    if (s.status === "checked_in" && s.checkOut < today)
      add({ key: `late-out-${s._id}`, kind: "guest", tone: "red", title: `${name(s)} is past the going-home date`, detail: `Was due ${fmtDate(s.checkOut)}`, href: guest(s.petId) });
    else if (s.status === "checked_in" && s.checkOut < tomorrow)
      add({ key: `out-${s._id}`, kind: "guest", tone: "orange", title: `${name(s)} goes home today`, detail: `Check-out ${fmtTime(s.checkOut)}`, href: guest(s.petId) });
    if (full && s.status === "checked_out" && !s.paidAt)
      add({ key: `unpaid-${s._id}`, kind: "money", tone: "orange", title: `${name(s)}'s stay is not marked paid`, detail: `Went home ${fmtDate(s.leftAt ?? s.checkOut)}`, href: "/crm/bookings" });
  }

  // Vaccines matter for every pet in the Lounge or arriving today.
  const here = new Set(
    stays.filter((s) => s.status === "checked_in" || (s.status === "booked" && s.checkIn < tomorrow)).map((s) => s.petId),
  );
  for (const id of here) {
    const p = petById.get(id);
    if (p && vaccineState(p.vaccinatedUntil, now) === "lapsed")
      add({ key: `vax-${id}-${p.vaccinatedUntil}`, kind: "guest", tone: "red", title: `${p.name}'s vaccines have run out`, detail: `Valid until ${fmtDate(new Date(`${p.vaccinatedUntil}T12:00:00+05:30`).getTime())}`, href: guest(id) });
  }

  for (const l of leads) {
    if (l.status === "visit_booked" && l.visitAt && l.visitAt >= today && l.visitAt < tomorrow)
      add({ key: `visit-${l._id}-${day}`, kind: "lead", tone: "sun", title: `${l.parentName} visits today with ${l.petName}`, detail: l.visitLabel ?? fmtTime(l.visitAt), href: lead(l._id), phone: l.phone });
    if (l.status === "details")
      add({ key: `call-${l._id}`, kind: "lead", tone: "sun", title: `Call back ${l.parentName}`, detail: `${l.petName} · left details, no visit slot yet`, href: lead(l._id), phone: l.phone });
  }

  const byKey = new Map(marks.map((m) => [m.key, m]));
  const rank: Record<string, number> = { red: 0, sun: 1, blue: 2, orange: 3 };
  const open: Task[] = [];
  for (const t of items) {
    const m = byKey.get(t.key);
    if (m?.deleted || m?.done) continue;
    const mine = m?.assignedTo === me;
    // Leads and money are Kuldeep's and Nikhilesh's, unless they hand one to someone.
    if (!full && t.kind !== "guest" && !mine) continue;
    open.push({ ...t, assignedTo: m?.assignedTo, assignedBy: m?.assignedBy, ...(full ? {} : { href: t.kind === "guest" ? t.href : undefined, phone: t.phone }) });
  }
  open.sort((a, b) => Number(b.assignedTo === me) - Number(a.assignedTo === me) || (rank[a.tone] ?? 9) - (rank[b.tone] ?? 9));

  const archive: Task[] = marks
    .filter((m) => m.done && !m.deleted && m.doneAt && m.doneAt > now - 86_400_000)
    .filter((m) => full || m.doneBy === me || m.assignedTo === me)
    .sort((a, b) => (b.doneAt ?? 0) - (a.doneAt ?? 0))
    .map((m) => ({
      key: m.key,
      kind: "guest",
      tone: "grey",
      title: m.title ?? "Done",
      detail: m.detail ?? "",
      doneAt: m.doneAt,
      doneBy: m.doneBy,
      assignedTo: m.assignedTo,
    }));
  return { open, archive };
}
