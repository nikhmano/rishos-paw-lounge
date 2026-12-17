import { after } from "next/server";
import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { api } from "../../../convex/_generated/api";
import { convexServer, leadsSecret } from "./convex";
import { requireStaff } from "./staff";
import type { CareLog, Lead, Pet, Stay, TaskMark } from "@/components/crm/model";

/** Staff only, per request. Sends anyone else to sign in. */
async function gate() {
  await connection(); // never prerendered
  const staff = await requireStaff();
  if (!staff) redirect("/crm/sign-in");
  return staff;
}

/** Money stays with Kuldeep and Nikhilesh: strip it before it reaches anyone else's screen. */
const forStaff = (stays: Stay[], full: boolean) =>
  full ? stays : stays.map((s) => ({ ...s, amount: undefined, paidAt: undefined }));

export async function loadLeads() {
  const staff = await gate();
  if (!staff.full) redirect("/crm");
  const leads = (await convexServer().query(api.leads.list, { secret: leadsSecret() })) as unknown as Lead[];
  return { leads, now: Date.now() };
}

export async function loadLounge() {
  const staff = await gate();
  const data = await convexServer().query(api.lounge.overview, { secret: leadsSecret() });
  return {
    pets: data.pets as unknown as Pet[],
    stays: forStaff(data.stays as unknown as Stay[], staff.full),
    logs: data.logs as unknown as CareLog[],
    full: staff.full,
    now: Date.now(),
  };
}

/** Everything the front door shows: who is signed in, leads, guests and bookings. */
export async function loadAdmin() {
  const staff = await gate();
  // Raise any notification that has come up since the last look, after the screen is sent so it
  // never slows a screen down. The cron does the same every 5 minutes, and new leads raise theirs at once.
  after(() => convexServer().mutation(api.tasks.sync, { secret: leadsSecret() }).catch(() => {}));
  // Everyone's bell can hold a lead Kuldeep assigned to them, so leads are read for all;
  // only the To do items built from them reach a screen that isn't Kuldeep's or Nikhilesh's.
  const [leads, lounge, marks] = await Promise.all([
    convexServer().query(api.leads.list, { secret: leadsSecret() }),
    convexServer().query(api.lounge.overview, { secret: leadsSecret() }),
    convexServer().query(api.tasks.marks, { secret: leadsSecret() }),
  ]);
  return {
    staff,
    leads: leads as unknown as Lead[],
    marks: marks as unknown as TaskMark[],
    pets: lounge.pets as unknown as Pet[],
    stays: forStaff(lounge.stays as unknown as Stay[], staff.full),
    logs: lounge.logs as unknown as CareLog[],
    now: Date.now(),
  };
}

/** Reporting and analytics: Kuldeep and Nikhilesh only. Leads, guests and bookings with money. */
export async function loadReports() {
  const staff = await gate();
  if (!staff.full) redirect("/crm");
  const [leads, lounge] = await Promise.all([
    convexServer().query(api.leads.list, { secret: leadsSecret() }),
    convexServer().query(api.lounge.overview, { secret: leadsSecret() }),
  ]);
  return {
    leads: leads as unknown as Lead[],
    pets: lounge.pets as unknown as Pet[],
    stays: lounge.stays as unknown as Stay[],
    now: Date.now(),
  };
}
