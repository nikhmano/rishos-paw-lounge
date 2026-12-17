"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { headers } from "next/headers";
import { business } from "@/content/site";
import { sendDetailsFormEmail } from "@/lib/server/email";
import { ConvexError } from "convex/values";
import { z } from "zod";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { convexServer, leadsSecret } from "@/lib/server/convex";
import { requireStaff } from "@/lib/server/staff";
import { LEAD_SOURCES } from "@/components/crm/model";

export type Result = { ok: true; id?: string } | { ok: false; error: string };

const STATUSES = ["details", "visit_booked", "visited", "stay_booked", "no_show", "lost"] as const;
export type LeadStatus = (typeof STATUSES)[number];

/** Run a staff-only Convex call; turn its errors into a message the screen can show. */
async function staffCall(fn: (secret: string) => Promise<unknown>, needFull = false): Promise<Result> {
  const staff = await requireStaff();
  if (!staff) return { ok: false, error: "Please sign in again." };
  if (needFull && !staff.full) return { ok: false, error: "Only Kuldeep or Nikhilesh can do that." };
  try {
    const out = await fn(leadsSecret());
    refresh();
    return { ok: true, id: typeof out === "string" ? out : undefined };
  } catch (e) {
    if (e instanceof ConvexError) return { ok: false, error: String(e.data) };
    console.error(e);
    return { ok: false, error: "That didn't save. Try again." };
  }
}

const clip = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((s) => (s ? s : undefined));

/* ---------------------------------------------------------------- to do */

/** Tick, untick, assign or delete a To do item. Assigning and deleting are for Kuldeep and Nikhilesh. */
export async function markTask(
  key: string,
  change: { done?: boolean; deleted?: boolean; assignedTo?: string | null; title?: string; detail?: string },
) {
  const staff = await requireStaff();
  if (!staff) return { ok: false, error: "Please sign in again." } satisfies Result;
  const full = change.deleted !== undefined || change.assignedTo !== undefined;
  return staffCall(
    (secret) =>
      convexServer().mutation(api.tasks.mark, {
        secret,
        key: key.slice(0, 200),
        by: staff.id,
        done: change.done,
        deleted: change.deleted,
        assignedTo: change.assignedTo,
      }),
    full,
  );
}

/* ---------------------------------------------------------------- leads */

export async function updateLead(leadId: string, patch: { status?: string; notes?: string }) {
  const status = STATUSES.find((s) => s === patch.status);
  return staffCall((secret) =>
    convexServer().mutation(api.leads.update, {
      secret,
      leadId: leadId as Id<"leads">,
      status,
      notes: patch.notes?.slice(0, 2000),
    }),
    true,
  );
}

/** Call or WhatsApp was tapped on a lead. No page refresh: the timer stops on the next load. */
export async function markCalled(leadId: string) {
  const staff = await requireStaff();
  if (!staff) return;
  await convexServer()
    .mutation(api.leads.markCalled, { secret: leadsSecret(), leadId: leadId as Id<"leads"> })
    .catch(() => {});
}

const inboundSchema = z.object({
  parentName: z.string().trim().min(1, "Add the parent's name").max(80),
  phone: z.string().trim().min(6, "Add a phone number").max(20),
  email: clip(120),
  petName: z.string().trim().min(1, "Add the pet's name").max(60),
  petType: z.enum(["dog", "cat", "other"]),
  source: z.enum(LEAD_SOURCES),
  visitAt: z.number().int().positive().optional(),
  visitLabel: clip(80),
  notes: clip(2000),
});

/** Add a lead that came in by call, walk-in or message. Kuldeep and Nikhilesh only. */
export async function addLead(input: z.input<typeof inboundSchema>): Promise<Result & { duplicate?: boolean }> {
  const parsed = inboundSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." };
  let duplicate = false;
  const res = await staffCall(async (secret) => {
    const out = await convexServer().mutation(api.leads.addInbound, { secret, ...parsed.data });
    duplicate = out.duplicate;
    return out.leadId;
  }, true);
  return res.ok ? { ...res, duplicate } : res;
}

const editSchema = z.object({
  parentName: z.string().trim().min(1, "Add the parent's name").max(80),
  phone: z.string().trim().min(6, "Add a phone number").max(20),
  email: z.string().trim().max(120),
  petName: z.string().trim().min(1, "Add the pet's name").max(60),
  petType: z.enum(["dog", "cat", "other"]),
  source: z.string().trim().min(1, "Pick a source").max(60),
  cameAt: z.number().int().positive(),
  visitAt: z.number().int().positive().nullable(),
  visitLabel: z.string().trim().max(80).optional(),
});

/** Correct anything on a lead. Kuldeep and Nikhilesh only. */
export async function editLead(leadId: string, input: z.input<typeof editSchema>) {
  const parsed = editSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." } satisfies Result;
  return staffCall(
    (secret) => convexServer().mutation(api.leads.edit, { secret, leadId: leadId as Id<"leads">, ...parsed.data }),
    true,
  );
}

/**
 * "Add to Lounge": the pet becomes a guest with a booking for the dates picked and the amount
 * collected, and the parent is sent their details form (email here; WhatsApp from the phone).
 */
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick the dates");
const stayAsk = z.object({
  kind: z.enum(["boarding", "daycare"]),
  from: day,
  to: day,
  amount: z.number().finite().min(0, "Type the amount collected").max(10_000_000),
});

/** A calendar day at an India time (hours, minutes) as a moment. */
const istAt = (d: string, h: number) => {
  const [y, m, dd] = d.split("-").map(Number);
  return Date.UTC(y, m - 1, dd, h) - 330 * 60_000;
};

export async function addToLounge(
  leadId: string,
  input: z.input<typeof stayAsk>,
): Promise<Result & { formUrl?: string; emailed?: boolean; formDone?: boolean }> {
  const staff = await requireStaff();
  if (!staff?.full) return { ok: false, error: "Only Kuldeep or Nikhilesh can do that." };
  const parsed = stayAsk.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." };
  const { kind, from, to, amount } = parsed.data;
  if (kind === "boarding" && to <= from) return { ok: false, error: "A stay needs at least one night: pick a later last day." };
  // Default hours; the booking's times can be changed in Bookings.
  const checkIn = kind === "boarding" ? istAt(from, 12) : istAt(from, 9);
  const checkOut = kind === "boarding" ? istAt(to, 12) : istAt(to, 18);
  try {
    const secret = leadsSecret();
    const lead = await convexServer().query(api.leads.get, { secret, leadId: leadId as Id<"leads"> });
    if (!lead) return { ok: false, error: "That lead is gone." };
    const r = await convexServer().mutation(api.leads.toGuestStay, {
      secret,
      leadId: leadId as Id<"leads">,
      kind,
      checkIn,
      checkOut,
      amount,
    });
    const formUrl = `${await origin()}/welcome/${r.token}`;
    const emailed = !r.formDone && Boolean(lead.email);
    if (emailed)
      after(() => sendDetailsFormEmail({ parentName: lead.parentName, email: lead.email!, petName: lead.petName, url: formUrl }));
    refresh();
    return { ok: true, id: r.petId, formUrl, emailed, formDone: r.formDone };
  } catch (e) {
    if (e instanceof ConvexError) return { ok: false, error: String(e.data) };
    console.error(e);
    return { ok: false, error: "That didn't save. Try again." };
  }
}

/** This site's own address, as the browser reached it (so a link works on staging too). */
async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return business.url;
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function leadToGuest(leadId: string) {
  return staffCall((secret) => convexServer().mutation(api.leads.toPet, { secret, leadId: leadId as Id<"leads"> }), true);
}

/* ---------------------------------------------------------------- guests */

const date = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .optional()
  .or(z.literal("").transform(() => undefined));

const petSchema = z.object({
  name: z.string().trim().min(1, "Add the pet's name").max(60),
  type: z.enum(["dog", "cat", "other"]),
  breed: clip(80),
  sex: z
    .enum(["male", "female", ""])
    .optional()
    .transform((s) => (s ? s : undefined)),
  birthDate: date,
  weight: clip(20),
  parentName: z.string().trim().min(1, "Add the parent's name").max(80),
  phone: z.string().trim().min(6, "Add a phone number").max(20),
  email: clip(120),
  vaccinatedUntil: date,
  diet: clip(1000),
  medical: clip(1000),
  behaviour: clip(1000),
  notes: clip(2000),
});

export async function savePet(petId: string | null, form: Record<string, string>): Promise<Result> {
  const parsed = petSchema.safeParse(form);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." };
  return staffCall((secret) =>
    petId
      ? convexServer().mutation(api.lounge.updatePet, { secret, petId: petId as Id<"pets">, ...parsed.data })
      : convexServer().mutation(api.lounge.createPet, { secret, ...parsed.data }),
  );
}

/* ---------------------------------------------------------------- bookings */

const staySchema = z.object({
  petId: z.string().min(1, "Pick a guest"),
  kind: z.enum(["boarding", "daycare"]),
  suite: clip(40),
  checkIn: z.number().finite(),
  checkOut: z.number().finite(),
  amount: z.number().finite().min(0).max(10_000_000).optional(),
  notes: clip(2000),
});

export async function createStay(input: z.input<typeof staySchema>): Promise<Result> {
  const parsed = staySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." };
  const { petId, ...rest } = parsed.data;
  const staff = await requireStaff();
  if (!staff?.full) rest.amount = undefined; // the team books stays; money is set by Kuldeep or Nikhilesh
  return staffCall((secret) =>
    convexServer().mutation(api.lounge.createStay, { secret, petId: petId as Id<"pets">, ...rest }),
  );
}

const stayPatch = z.object({
  status: z.enum(["booked", "checked_in", "checked_out", "cancelled"]).optional(),
  suite: z.string().trim().max(40).optional(),
  checkIn: z.number().finite().optional(),
  checkOut: z.number().finite().optional(),
  notes: z.string().trim().max(2000).optional(),
  amount: z.number().finite().min(0).max(10_000_000).optional(),
  paid: z.boolean().optional(),
});

export async function updateStay(stayId: string, patch: z.input<typeof stayPatch>): Promise<Result> {
  const parsed = stayPatch.safeParse(patch);
  if (!parsed.success) return { ok: false, error: "Check the booking." };
  const money = parsed.data.amount !== undefined || parsed.data.paid !== undefined;
  return staffCall(
    (secret) => convexServer().mutation(api.lounge.updateStay, { secret, stayId: stayId as Id<"stays">, ...parsed.data }),
    money,
  );
}

/* ---------------------------------------------------------------- care log */

const logSchema = z.object({
  petId: z.string().min(1),
  stayId: z.string().optional(),
  kind: z.enum(["meal", "walk", "swim", "play", "potty", "meds", "vet", "note"]),
  note: clip(500),
});

export async function addCareLog(input: z.input<typeof logSchema>): Promise<Result> {
  const parsed = logSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the entry." };
  const staff = await requireStaff();
  const { petId, stayId, ...rest } = parsed.data;
  return staffCall((secret) =>
    convexServer().mutation(api.lounge.addLog, {
      secret,
      petId: petId as Id<"pets">,
      stayId: stayId as Id<"stays"> | undefined,
      by: staff?.name,
      ...rest,
    }),
  );
}
