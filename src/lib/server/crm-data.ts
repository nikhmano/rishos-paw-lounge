import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { api } from "../../../convex/_generated/api";
import { convexServer, leadsSecret } from "./convex";
import { requireStaff } from "./staff";
import { clerkConfigured } from "./clerk-config";
import type { CareLog, Lead, Pet, Stay } from "@/components/crm/model";

/** Staff only, per request. Sends anyone else to sign in. */
async function gate() {
  await connection(); // never prerendered
  const staff = await requireStaff();
  if (!staff) redirect(clerkConfigured ? "/crm/sign-in" : "/");
  return staff;
}

export async function loadLeads() {
  await gate();
  const leads = (await convexServer().query(api.leads.list, { secret: leadsSecret() })) as unknown as Lead[];
  return { leads, now: Date.now() };
}

export async function loadLounge() {
  await gate();
  const data = await convexServer().query(api.lounge.overview, { secret: leadsSecret() });
  return {
    pets: data.pets as unknown as Pet[],
    stays: data.stays as unknown as Stay[],
    logs: data.logs as unknown as CareLog[],
    now: Date.now(),
  };
}

/** Everything the admin front door shows: who is signed in, leads, guests and bookings. */
export async function loadAdmin() {
  const staff = await gate();
  const [leads, lounge] = await Promise.all([
    convexServer().query(api.leads.list, { secret: leadsSecret() }),
    convexServer().query(api.lounge.overview, { secret: leadsSecret() }),
  ]);
  return {
    staff,
    leads: leads as unknown as Lead[],
    pets: lounge.pets as unknown as Pet[],
    stays: lounge.stays as unknown as Stay[],
    now: Date.now(),
  };
}
