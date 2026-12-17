import {
  internalMutation,
  mutation,
  query,
  type MutationCtx,
} from "./_generated/server";
import { v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import { assertServer } from "./guard";

const DAY = 24 * 60 * 60 * 1000;
const IST = 330 * 60_000;
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/* India-time wording, written out by hand so it reads the same on every runtime. */
const ist = (ms: number) => new Date(ms + IST);
const dayStart = (ms: number) => {
  const d = ist(ms);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - IST;
};
const fmtDate = (ms: number) => {
  const d = ist(ms);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};
const fmtTime = (ms: number) => {
  const d = ist(ms);
  const h = d.getUTCHours();
  return `${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};

export type Note = {
  key: string;
  kind: "guest" | "lead" | "money";
  tone: string;
  title: string;
  detail: string;
  href?: string;
  phone?: string;
};

/** Save a notification once. If it was ever saved (even ticked or deleted), leave it alone. */
export async function notify(
  ctx: MutationCtx,
  note: Note,
  assign?: { assignedTo: string; assignedBy: string },
) {
  const old = await ctx.db
    .query("taskMarks")
    .withIndex("by_key", (q) => q.eq("key", note.key))
    .unique();
  const now = Date.now();
  if (!old)
    return await ctx.db.insert("taskMarks", {
      ...note,
      ...assign,
      createdAt: now,
      updatedAt: now,
    });
  // A row made by the earlier version (a tick or an assignment, no words yet): fill the words in.
  if (!old.title)
    await ctx.db.patch(old._id, { ...note, createdAt: old.createdAt ?? now });
}

export const callBack = (l: Doc<"leads">): Note => ({
  key: `call-${l._id}`,
  kind: "lead",
  tone: "sun",
  title: `Call back ${l.parentName}`,
  detail: `${l.petName} · left details, no visit slot yet`,
  href: `/crm/leads?open=${l._id}`,
  phone: l.phone,
});

/** The one-hour call window. The website promises a call back; this is the team's own clock. */
export const CALL_WITHIN = 60 * 60_000;

/** A website lead nobody called in the hour after it came in. */
async function missedCall(ctx: MutationCtx, l: Doc<"leads">) {
  const came = l.cameAt ?? l._creationTime;
  if (l.calledAt || l.petId || l.page.startsWith("inbound: ")) return;
  if (l.status !== "details" && l.status !== "visit_booked") return;
  if (Date.now() < came + CALL_WITHIN) return;
  // Whoever the call-back was handed to gets it too; Kuldeep and Nikhilesh see every notification.
  const handed = await ctx.db
    .query("taskMarks")
    .withIndex("by_key", (q) => q.eq("key", `call-${l._id}`))
    .unique();
  await notify(
    ctx,
    {
      key: `late-call-${l._id}`,
      kind: "lead",
      tone: "red",
      title: `Not called in time: ${l.parentName}`,
      detail: `${l.petName} · came in ${fmtDate(came)}, ${fmtTime(came)}. Call now.`,
      href: `/crm/leads?open=${l._id}`,
      phone: l.phone,
    },
    handed?.assignedTo
      ? {
          assignedTo: handed.assignedTo,
          assignedBy: handed.assignedBy ?? "kuldeep",
        }
      : undefined,
  );
}

/** Runs an hour after a website lead comes in (scheduled when it is saved). */
export const checkCall = internalMutation({
  args: { leadId: v.id("leads") },
  handler: async (ctx, { leadId }) => {
    const l = await ctx.db.get(leadId);
    if (l) await missedCall(ctx, l);
  },
});

export const visitBooked = (
  l: Doc<"leads">,
  visitAt: number,
  label?: string,
): Note => ({
  key: `visit-${l._id}-${visitAt}`,
  kind: "lead",
  tone: "sun",
  title: `${l.parentName} booked a visit with ${l.petName}`,
  detail: label ?? `${fmtDate(visitAt)}, ${fmtTime(visitAt)}`,
  href: `/crm/leads?open=${l._id}`,
  phone: l.phone,
});

/** Look over guests, bookings and leads, and save any new notification. Never removes one. */
async function sweep(ctx: MutationCtx) {
  const now = Date.now();
  const today = dayStart(now);
  const tomorrow = today + DAY;
  const [pets, stays, leads] = await Promise.all([
    ctx.db.query("pets").take(2000),
    ctx.db.query("stays").order("desc").take(2000),
    ctx.db
      .query("leads")
      .withIndex("by_status", (q) => q.eq("status", "details"))
      .take(1000),
  ]);
  const booked = await ctx.db
    .query("leads")
    .withIndex("by_status", (q) => q.eq("status", "visit_booked"))
    .take(1000);
  const petById = new Map(pets.map((p) => [p._id, p]));
  const name = (s: Doc<"stays">) => petById.get(s.petId)?.name ?? "A guest";
  const guest = (id: string) => `/crm/guests?open=${id}`;
  const notes: Note[] = [];

  for (const s of stays) {
    if (s.status === "booked" && s.checkIn < today)
      notes.push({
        key: `late-in-${s._id}`,
        kind: "guest",
        tone: "red",
        title: `${name(s)} has not checked in`,
        detail: `Was due ${fmtDate(s.checkIn)}`,
        href: guest(s.petId),
      });
    else if (s.status === "booked" && s.checkIn < tomorrow)
      notes.push({
        key: `in-${s._id}`,
        kind: "guest",
        tone: "blue",
        title: `${name(s)} arrives today`,
        detail: `Check-in ${fmtTime(s.checkIn)}${s.suite ? ` · ${s.suite}` : ""}`,
        href: guest(s.petId),
      });
    if (s.status === "checked_in" && s.checkOut < today)
      notes.push({
        key: `late-out-${s._id}`,
        kind: "guest",
        tone: "red",
        title: `${name(s)} is past the going-home date`,
        detail: `Was due ${fmtDate(s.checkOut)}`,
        href: guest(s.petId),
      });
    else if (s.status === "checked_in" && s.checkOut < tomorrow)
      notes.push({
        key: `out-${s._id}`,
        kind: "guest",
        tone: "orange",
        title: `${name(s)} goes home today`,
        detail: `Check-out ${fmtTime(s.checkOut)}`,
        href: guest(s.petId),
      });
    if (s.status === "checked_out" && !s.paidAt)
      notes.push({
        key: `unpaid-${s._id}`,
        kind: "money",
        tone: "orange",
        title: `${name(s)}'s stay is not marked paid`,
        detail: `Went home ${fmtDate(s.leftAt ?? s.checkOut)}`,
        href: "/crm/bookings",
      });
  }

  // Vaccines matter for every pet in the Lounge or arriving today.
  const here = new Set(
    stays
      .filter(
        (s) =>
          s.status === "checked_in" ||
          (s.status === "booked" && s.checkIn < tomorrow),
      )
      .map((s) => s.petId),
  );
  for (const id of here) {
    const p = petById.get(id);
    if (!p?.vaccinatedUntil) continue;
    if (new Date(`${p.vaccinatedUntil}T23:59:59+05:30`).getTime() < now)
      notes.push({
        key: `vax-${id}-${p.vaccinatedUntil}`,
        kind: "guest",
        tone: "red",
        title: `${p.name}'s vaccines have run out`,
        detail: `Valid until ${fmtDate(new Date(`${p.vaccinatedUntil}T12:00:00+05:30`).getTime())}`,
        href: guest(id),
      });
  }

  // A parent who left details but stopped before picking a slot. Ten minutes' grace,
  // so someone still on the form isn't raised as a call-back.
  for (const l of leads)
    if (l._creationTime < now - 10 * 60_000) notes.push(callBack(l));

  // Backup for the scheduled check: website leads still not called an hour on (last two days).
  for (const l of [...leads, ...booked])
    if ((l.cameAt ?? l._creationTime) > now - 2 * DAY) await missedCall(ctx, l);

  const day = new Date(today + IST).toISOString().slice(0, 10);
  for (const l of booked)
    if (l.visitAt && l.visitAt >= today && l.visitAt < tomorrow)
      notes.push({
        key: `visit-${l._id}-${day}`,
        kind: "lead",
        tone: "sun",
        title: `${l.parentName} visits today with ${l.petName}`,
        detail: l.visitLabel ?? fmtTime(l.visitAt),
        href: `/crm/leads?open=${l._id}`,
        phone: l.phone,
      });

  for (const n of notes) await notify(ctx, n);
}

/** Run by Home on every load, and by the cron, so nothing is missed between visits. */
export const sync = mutation({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    assertServer(secret);
    await sweep(ctx);
  },
});

export const sweepNow = internalMutation({
  args: {},
  handler: async (ctx) => sweep(ctx),
});

/** Every saved notification. */
export const marks = query({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    assertServer(secret);
    return await ctx.db.query("taskMarks").take(2000);
  },
});

/** Tick, untick, assign or delete one notification. */
export const mark = mutation({
  args: {
    secret: v.string(),
    key: v.string(),
    by: v.string(),
    done: v.optional(v.boolean()),
    deleted: v.optional(v.boolean()),
    assignedTo: v.optional(v.union(v.string(), v.null())),
  },
  handler: async (ctx, { secret, key, by, done, deleted, assignedTo }) => {
    assertServer(secret);
    const now = Date.now();
    const row = await ctx.db
      .query("taskMarks")
      .withIndex("by_key", (q) => q.eq("key", key))
      .unique();
    const patch = {
      ...(done === true ? { done: true, doneAt: now, doneBy: by } : {}),
      ...(done === false
        ? { done: false, doneAt: undefined, doneBy: undefined }
        : {}),
      ...(deleted === true ? { deleted: true } : {}),
      ...(assignedTo !== undefined
        ? {
            assignedTo: assignedTo ?? undefined,
            assignedBy: assignedTo ? by : undefined,
          }
        : {}),
      updatedAt: now,
    };
    if (row) await ctx.db.patch(row._id, patch);
    else await ctx.db.insert("taskMarks", { key, ...patch });
  },
});

/**
 * Hourly: ticked notifications older than 24 hours are wiped. Only the key stays behind,
 * marked deleted, so the same notification can't be raised a second time.
 */
export const purgeArchive = internalMutation({
  args: {},
  handler: async (ctx) => {
    const old = await ctx.db
      .query("taskMarks")
      .withIndex("by_doneAt", (q) =>
        q.gt("doneAt", 0).lt("doneAt", Date.now() - DAY),
      )
      .take(500);
    for (const m of old) {
      if (!m.done) continue;
      await ctx.db.replace(m._id, {
        key: m.key,
        deleted: true,
        updatedAt: Date.now(),
      });
    }
  },
});
