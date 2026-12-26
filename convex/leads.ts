import { mutation, query, type MutationCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { ConvexError, v } from "convex/values";
import { leadStatus, petType, stayKind } from "./schema";
import { assertServer } from "./guard";
import { CALL_WITHIN, callBack, notify, visitBooked } from "./tasks";
import { internal } from "./_generated/api";

const DAY = 24 * 60 * 60 * 1000;
const CHAT_NOTE = "Chat with Kulu: ";
/** The assistant's earlier name, still on older leads. */
const OLD_CHAT_NOTE = "Chat with Kuldeep: ";

export const saveDetails = mutation({
  args: {
    secret: v.string(),
    parentName: v.string(),
    email: v.string(),
    phone: v.string(),
    petName: v.string(),
    petType,
    petWeight: v.optional(v.string()),
    page: v.string(),
    utmSource: v.optional(v.string()),
    utmMedium: v.optional(v.string()),
    utmCampaign: v.optional(v.string()),
    utmContent: v.optional(v.string()),
    utmTerm: v.optional(v.string()),
    fbclid: v.optional(v.string()),
  },
  handler: async (ctx, { secret, ...lead }) => {
    assertServer(secret);
    const now = Date.now();

    // Same phone within 30 days: update that lead instead of creating a duplicate.
    const existing = await ctx.db
      .query("leads")
      .withIndex("by_phone", (q) => q.eq("phone", lead.phone))
      .order("desc")
      .first();

    if (existing && now - existing._creationTime < 30 * DAY) {
      await ctx.db.patch(existing._id, { ...lead, updatedAt: now });
      return { leadId: existing._id, duplicate: true };
    }

    const leadId = await ctx.db.insert("leads", {
      ...lead,
      status: "details",
      updatedAt: now,
    });
    // An hour from now, if nobody has called, it goes into the To do bell as missed.
    await ctx.scheduler.runAfter(CALL_WITHIN, internal.tasks.checkCall, {
      leadId,
    });
    return { leadId, duplicate: false };
  },
});

/**
 * A lead from Kulu, the website's guided chat. Called again when a visit is added or changed.
 * If the parent already has a lead from the form or the team, only the chat's note is added to it.
 */
export const fromChat = mutation({
  args: {
    secret: v.string(),
    phone: v.string(),
    parentName: v.optional(v.string()),
    petName: v.optional(v.string()),
    petType: v.optional(petType),
    petWeight: v.optional(v.string()),
    note: v.string(),
    utmSource: v.optional(v.string()),
    utmMedium: v.optional(v.string()),
    utmCampaign: v.optional(v.string()),
    utmContent: v.optional(v.string()),
    utmTerm: v.optional(v.string()),
    fbclid: v.optional(v.string()),
  },
  handler: async (ctx, { secret, note, ...said }) => {
    assertServer(secret);
    const now = Date.now();
    const existing = await ctx.db
      .query("leads")
      .withIndex("by_phone", (q) => q.eq("phone", said.phone))
      .order("desc")
      .first();

    if (existing && now - existing._creationTime < 30 * DAY) {
      // One chat line per lead, replaced as the chat goes on. What the team wrote stays.
      const theirs = (existing.notes ?? "")
        .split("\n")
        .filter(
          (line) =>
            line &&
            !line.startsWith(CHAT_NOTE) &&
            !line.startsWith(OLD_CHAT_NOTE),
        );
      const known = Object.fromEntries(
        Object.entries(said).filter(([, value]) => value !== undefined),
      );
      await ctx.db.patch(existing._id, {
        ...(existing.page === "chat" && existing.status === "details"
          ? known
          : {}),
        notes: [...theirs, CHAT_NOTE + note].join("\n"),
        updatedAt: now,
      });
      return existing._id;
    }

    const leadId = await ctx.db.insert("leads", {
      ...said,
      parentName: said.parentName ?? "Name not given",
      petName: said.petName ?? "Pet",
      petType: said.petType ?? "other",
      email: "",
      page: "chat",
      status: "details",
      notes: CHAT_NOTE + note,
      updatedAt: now,
    });
    await ctx.scheduler.runAfter(CALL_WITHIN, internal.tasks.checkCall, {
      leadId,
    });
    return leadId;
  },
});

/** A lead the team took down themselves: a call, a walk-in, a WhatsApp. Same phone as an open lead: returns that one. */
export const addInbound = mutation({
  args: {
    secret: v.string(),
    parentName: v.string(),
    phone: v.string(),
    email: v.optional(v.string()),
    petName: v.string(),
    petType,
    source: v.string(),
    visitAt: v.optional(v.number()),
    visitLabel: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (
    ctx,
    { secret, email, source, visitAt, visitLabel, ...lead },
  ) => {
    assertServer(secret);
    const now = Date.now();
    const existing = await ctx.db
      .query("leads")
      .withIndex("by_phone", (q) => q.eq("phone", lead.phone))
      .order("desc")
      .first();
    // A walk-in has already visited: the visit is now, and there is no one to call back.
    const walkIn = source === "Walk-in";
    if (existing && now - existing._creationTime < 30 * DAY) {
      // Same parent again: keep one lead, but move it on with what just happened.
      const early =
        existing.status === "details" ||
        existing.status === "visit_booked" ||
        existing.status === "no_show" ||
        existing.status === "lost";
      if (walkIn && early)
        await ctx.db.patch(existing._id, {
          status: "visited",
          visitAt: now,
          visitLabel: "Walked in",
          bookedAt: existing.bookedAt ?? now,
          updatedAt: now,
        });
      else if (
        visitAt &&
        (existing.status === "details" ||
          existing.status === "lost" ||
          existing.status === "no_show")
      ) {
        await ctx.db.patch(existing._id, {
          status: "visit_booked",
          visitAt,
          visitLabel,
          bookedAt: existing.bookedAt ?? now,
          updatedAt: now,
        });
        await notify(ctx, visitBooked(existing, visitAt, visitLabel));
      }
      return { leadId: existing._id, duplicate: true };
    }
    const leadId = await ctx.db.insert("leads", {
      ...lead,
      email: email ?? "",
      page: `inbound: ${source}`,
      status: walkIn ? "visited" : visitAt ? "visit_booked" : "details",
      ...(walkIn
        ? { visitAt: now, visitLabel: "Walked in", bookedAt: now }
        : visitAt
          ? { visitAt, visitLabel, bookedAt: now }
          : {}),
      updatedAt: now,
    });
    const made = (await ctx.db.get(leadId))!;
    if (!walkIn)
      await notify(
        ctx,
        visitAt ? visitBooked(made, visitAt, visitLabel) : callBack(made),
      );
    return { leadId, duplicate: false };
  },
});

export const bookVisit = mutation({
  args: {
    secret: v.string(),
    leadId: v.id("leads"),
    visitAt: v.number(),
    visitLabel: v.string(),
  },
  handler: async (ctx, { secret, leadId, visitAt, visitLabel }) => {
    assertServer(secret);
    const lead = await ctx.db.get(leadId);
    if (!lead) throw new ConvexError("Lead not found");
    const now = Date.now();
    await ctx.db.patch(leadId, {
      visitAt,
      visitLabel,
      status: lead.status === "details" ? "visit_booked" : lead.status,
      bookedAt: lead.bookedAt ?? now,
      updatedAt: now,
    });
    await notify(ctx, visitBooked(lead, visitAt, visitLabel));
    return { ...lead, visitAt, visitLabel };
  },
});

/** The team corrects a lead: anything they took down wrong, how it came, when it came in. */
export const edit = mutation({
  args: {
    secret: v.string(),
    leadId: v.id("leads"),
    parentName: v.string(),
    phone: v.string(),
    email: v.string(),
    petName: v.string(),
    petType,
    source: v.string(),
    cameAt: v.number(),
    visitAt: v.union(v.number(), v.null()),
    visitLabel: v.optional(v.string()),
  },
  handler: async (ctx, { secret, leadId, visitAt, visitLabel, ...fields }) => {
    assertServer(secret);
    const lead = await ctx.db.get(leadId);
    if (!lead) throw new ConvexError("Lead not found");
    const now = Date.now();
    await ctx.db.patch(leadId, {
      ...fields,
      ...(visitAt === null
        ? { visitAt: undefined, visitLabel: undefined }
        : visitAt !== lead.visitAt
          ? { visitAt, visitLabel, bookedAt: lead.bookedAt ?? now }
          : {}),
      updatedAt: now,
    });
  },
});

export const get = query({
  args: { secret: v.string(), leadId: v.id("leads") },
  handler: async (ctx, { secret, leadId }) => {
    assertServer(secret);
    return await ctx.db.get(leadId);
  },
});

export const list = query({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    assertServer(secret);
    return await ctx.db.query("leads").order("desc").take(1000);
  },
});

export const update = mutation({
  args: {
    secret: v.string(),
    leadId: v.id("leads"),
    status: v.optional(leadStatus),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, { secret, leadId, status, notes }) => {
    assertServer(secret);
    const lead = await ctx.db.get(leadId);
    if (!lead) throw new ConvexError("Lead not found");
    await ctx.db.patch(leadId, {
      updatedAt: Date.now(),
      ...(status ? { status } : {}),
      // Moving a lead on means someone has been in touch.
      ...(status && status !== lead.status && !lead.calledAt
        ? { calledAt: Date.now() }
        : {}),
      ...(notes !== undefined ? { notes } : {}),
    });
  },
});

/** Add a lead to the Lounge as a guest (once). Returns the pet's id. */
/** Someone tapped Call or WhatsApp on the lead: the first time stops its call timer. */
export const markCalled = mutation({
  args: { secret: v.string(), leadId: v.id("leads") },
  handler: async (ctx, { secret, leadId }) => {
    assertServer(secret);
    const lead = await ctx.db.get(leadId);
    if (!lead || lead.calledAt) return;
    await ctx.db.patch(leadId, { calledAt: Date.now() });
  },
});

export const toPet = mutation({
  args: { secret: v.string(), leadId: v.id("leads") },
  handler: async (ctx, { secret, leadId }) => {
    assertServer(secret);
    return await leadToPet(ctx, leadId);
  },
});

/**
 * "Add to Lounge" (or a payment coming in): the pet becomes a guest with its booking for those
 * dates and the amount collected, the lead is booked in as a stay, and the parent's details form
 * gets its private link. Returns the pet and that link's token.
 */
export const toGuestStay = mutation({
  args: {
    secret: v.string(),
    leadId: v.id("leads"),
    kind: stayKind,
    checkIn: v.number(),
    checkOut: v.number(),
    amount: v.number(),
  },
  handler: async (ctx, { secret, leadId, kind, checkIn, checkOut, amount }) => {
    assertServer(secret);
    if (checkOut <= checkIn)
      throw new ConvexError("The last day must be after the first.");
    if (!(amount >= 0))
      throw new ConvexError("The amount must be zero or more.");
    const now = Date.now();
    const petId = await leadToPet(ctx, leadId);
    await ctx.db.insert("stays", {
      petId,
      kind,
      checkIn,
      checkOut,
      amount,
      ...(amount > 0 ? { paidAt: now } : {}),
      status: "booked",
      updatedAt: now,
    });
    const lead = await ctx.db.get(leadId);
    if (lead)
      await ctx.db.patch(leadId, {
        status: "stay_booked",
        calledAt: lead.calledAt ?? now,
        updatedAt: now,
      });
    const pet = await ctx.db.get(petId);
    const token = pet?.formToken ?? crypto.randomUUID().replace(/-/g, "");
    if (pet && !pet.formDoneAt)
      await ctx.db.patch(petId, { formToken: token, formSentAt: now });
    return { petId, token, formDone: Boolean(pet?.formDoneAt) };
  },
});

/** Make the lead's pet a Lounge guest (once). Returns the pet's id. */
export async function leadToPet(ctx: MutationCtx, leadId: Id<"leads">) {
  {
    const lead = await ctx.db.get(leadId);
    if (!lead) throw new ConvexError("Lead not found");
    if (lead.petId && (await ctx.db.get(lead.petId))) return lead.petId;
    const now = Date.now();
    const petId = await ctx.db.insert("pets", {
      name: lead.petName,
      type: lead.petType,
      weight: lead.petWeight,
      parentName: lead.parentName,
      phone: lead.phone,
      email: lead.email,
      leadId,
      updatedAt: now,
    });
    await ctx.db.patch(leadId, { petId, updatedAt: now });
    return petId;
  }
}
