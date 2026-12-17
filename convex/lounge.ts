import { mutation, query } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import type { MutationCtx } from "./_generated/server";
import { logKind, petType, stayKind, stayStatus } from "./schema";
import { assertServer } from "./guard";

const DAY = 24 * 60 * 60 * 1000;

const petFields = {
  name: v.string(),
  type: petType,
  breed: v.optional(v.string()),
  sex: v.optional(v.union(v.literal("male"), v.literal("female"))),
  birthDate: v.optional(v.string()),
  weight: v.optional(v.string()),
  parentName: v.string(),
  phone: v.string(),
  email: v.optional(v.string()),
  vaccinatedUntil: v.optional(v.string()),
  diet: v.optional(v.string()),
  medical: v.optional(v.string()),
  behaviour: v.optional(v.string()),
  notes: v.optional(v.string()),
};

/** Everything the Lounge screens need in one read: guests, bookings, recent care logs. */
export const overview = query({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    assertServer(secret);
    const [pets, stays, logs] = await Promise.all([
      ctx.db.query("pets").order("desc").take(2000),
      ctx.db.query("stays").order("desc").take(2000),
      ctx.db
        .query("careLogs")
        .withIndex("by_at", (q) => q.gt("at", Date.now() - 14 * DAY))
        .order("desc")
        .take(2000),
    ]);
    // Each pet's photo as a link the screens can show.
    const withPhotos = await Promise.all(
      pets.map(async (p) => ({
        ...p,
        photoUrl: p.photoId ? await ctx.storage.getUrl(p.photoId) : null,
      })),
    );
    return { pets: withPhotos, stays, logs };
  },
});

export const createPet = mutation({
  args: { secret: v.string(), ...petFields },
  handler: async (ctx, { secret, ...pet }) => {
    assertServer(secret);
    return await ctx.db.insert("pets", { ...pet, updatedAt: Date.now() });
  },
});

export const updatePet = mutation({
  args: { secret: v.string(), petId: v.id("pets"), ...petFields },
  handler: async (ctx, { secret, petId, ...pet }) => {
    assertServer(secret);
    const current = await ctx.db.get(petId);
    if (!current) throw new ConvexError("Guest not found");
    // The team's edit form covers the profile; the photo and the parent's form stay as they are.
    await ctx.db.replace(petId, {
      ...pet,
      leadId: current.leadId,
      photoId: current.photoId,
      formToken: current.formToken,
      formSentAt: current.formSentAt,
      formDoneAt: current.formDoneAt,
      updatedAt: Date.now(),
    });
  },
});

/** A suite holds one guest at a time: refuse a booking that overlaps another in the same suite. */
async function assertSuiteFree(
  ctx: MutationCtx,
  suite: string | undefined,
  checkIn: number,
  checkOut: number,
  ignore?: Id<"stays">,
) {
  if (!suite) return;
  const name = suite.trim().toLowerCase();
  for (const status of ["booked", "checked_in"] as const) {
    const live = await ctx.db
      .query("stays")
      .withIndex("by_status", (q) => q.eq("status", status))
      .take(1000);
    const clash = live.find(
      (s) =>
        s._id !== ignore &&
        s.suite?.trim().toLowerCase() === name &&
        s.checkIn < checkOut &&
        checkIn < s.checkOut,
    );
    if (clash) {
      const pet = await ctx.db.get(clash.petId);
      throw new ConvexError(
        `${suite} is taken by ${pet?.name ?? "another guest"} for part of those dates.`,
      );
    }
  }
}

export const createStay = mutation({
  args: {
    secret: v.string(),
    petId: v.id("pets"),
    kind: stayKind,
    suite: v.optional(v.string()),
    checkIn: v.number(),
    checkOut: v.number(),
    amount: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, { secret, ...stay }) => {
    assertServer(secret);
    if (!(await ctx.db.get(stay.petId)))
      throw new ConvexError("Guest not found");
    if (stay.checkOut <= stay.checkIn)
      throw new ConvexError("Check-out must be after check-in.");
    if (stay.amount !== undefined && !(stay.amount >= 0))
      throw new ConvexError("Amount must be zero or more.");
    await assertSuiteFree(ctx, stay.suite, stay.checkIn, stay.checkOut);
    return await ctx.db.insert("stays", {
      ...stay,
      status: "booked",
      updatedAt: Date.now(),
    });
  },
});

export const updateStay = mutation({
  args: {
    secret: v.string(),
    stayId: v.id("stays"),
    status: v.optional(stayStatus),
    suite: v.optional(v.string()),
    checkIn: v.optional(v.number()),
    checkOut: v.optional(v.number()),
    notes: v.optional(v.string()),
    amount: v.optional(v.number()),
    /** true: mark paid now (keeps the first payment date); false: undo the payment. */
    paid: v.optional(v.boolean()),
  },
  handler: async (ctx, { secret, stayId, paid, ...patch }) => {
    assertServer(secret);
    const stay = await ctx.db.get(stayId);
    if (!stay) throw new ConvexError("Booking not found");
    const next = {
      ...stay,
      ...Object.fromEntries(
        Object.entries(patch).filter(([, x]) => x !== undefined),
      ),
    };
    if (next.checkOut <= next.checkIn)
      throw new ConvexError("Check-out must be after check-in.");
    if (patch.amount !== undefined && !(patch.amount >= 0))
      throw new ConvexError("Amount must be zero or more.");
    if (paid === true && (next.amount === undefined || next.amount <= 0))
      throw new ConvexError("Add the amount first.");
    if (next.status === "booked" || next.status === "checked_in") {
      await assertSuiteFree(
        ctx,
        next.suite,
        next.checkIn,
        next.checkOut,
        stayId,
      );
    }
    const now = Date.now();
    await ctx.db.patch(stayId, {
      ...patch,
      ...(patch.status === "checked_in" && !stay.arrivedAt
        ? { arrivedAt: now }
        : {}),
      ...(patch.status === "checked_out" ? { leftAt: now } : {}),
      ...(paid === true
        ? { paidAt: stay.paidAt ?? now }
        : paid === false
          ? { paidAt: undefined }
          : {}),
      updatedAt: now,
    });
  },
});

export const addLog = mutation({
  args: {
    secret: v.string(),
    petId: v.id("pets"),
    stayId: v.optional(v.id("stays")),
    kind: logKind,
    note: v.optional(v.string()),
    by: v.optional(v.string()),
  },
  handler: async (ctx, { secret, ...log }) => {
    assertServer(secret);
    if (!(await ctx.db.get(log.petId)))
      throw new ConvexError("Guest not found");
    return await ctx.db.insert("careLogs", { ...log, at: Date.now() });
  },
});
