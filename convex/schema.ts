import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const leadStatus = v.union(
  v.literal("details"), // gave contact details, has not picked a slot yet
  v.literal("visit_booked"), // picked a visit slot: this is the counted lead
  v.literal("visited"),
  v.literal("stay_booked"),
  v.literal("no_show"),
  v.literal("lost"),
);

export const petType = v.union(
  v.literal("dog"),
  v.literal("cat"),
  v.literal("other"),
);

export const stayKind = v.union(v.literal("boarding"), v.literal("daycare"));

export const stayStatus = v.union(
  v.literal("booked"),
  v.literal("checked_in"),
  v.literal("checked_out"),
  v.literal("cancelled"),
);

export const logKind = v.union(
  v.literal("meal"),
  v.literal("walk"),
  v.literal("swim"),
  v.literal("play"),
  v.literal("meds"),
  v.literal("potty"),
  v.literal("vet"),
  v.literal("note"),
);

export default defineSchema({
  leads: defineTable({
    parentName: v.string(),
    email: v.string(),
    phone: v.string(),
    petName: v.string(),
    petType,
    petWeight: v.optional(v.string()),
    status: leadStatus,
    visitAt: v.optional(v.number()),
    visitLabel: v.optional(v.string()),
    notes: v.optional(v.string()),
    // attribution
    page: v.string(),
    utmSource: v.optional(v.string()),
    utmMedium: v.optional(v.string()),
    utmCampaign: v.optional(v.string()),
    utmContent: v.optional(v.string()),
    utmTerm: v.optional(v.string()),
    fbclid: v.optional(v.string()),
    bookedAt: v.optional(v.number()),
    updatedAt: v.number(),
    /** Set by the team when they correct a lead: how it came, and when it came in. */
    source: v.optional(v.string()),
    cameAt: v.optional(v.number()),
    /** First time someone on the team called or messaged (or moved the lead on). Stops the call timer. */
    calledAt: v.optional(v.number()),
    /** Set once the lead has been added to the Lounge as a guest. */
    petId: v.optional(v.id("pets")),
  })
    .index("by_status", ["status"])
    .index("by_phone", ["phone"]),

  /** Every guest the Lounge has looked after, with the parent's contact. */
  pets: defineTable({
    name: v.string(),
    type: petType,
    breed: v.optional(v.string()),
    sex: v.optional(v.union(v.literal("male"), v.literal("female"))),
    birthDate: v.optional(v.string()), // YYYY-MM-DD
    weight: v.optional(v.string()),
    parentName: v.string(),
    phone: v.string(),
    email: v.optional(v.string()),
    vaccinatedUntil: v.optional(v.string()), // YYYY-MM-DD, core vaccines
    diet: v.optional(v.string()),
    medical: v.optional(v.string()),
    behaviour: v.optional(v.string()),
    notes: v.optional(v.string()),
    leadId: v.optional(v.id("leads")),
    /** The pet's photo (required in the parent's details form). */
    photoId: v.optional(v.id("_storage")),
    /** The parent's details form: its private link, when it was sent, when they filled it in. */
    formToken: v.optional(v.string()),
    formSentAt: v.optional(v.number()),
    formDoneAt: v.optional(v.number()),
    updatedAt: v.number(),
  })
    .index("by_phone", ["phone"])
    .index("by_formToken", ["formToken"]),

  /** A booking: a boarding stay or a day-care day. */
  stays: defineTable({
    petId: v.id("pets"),
    kind: stayKind,
    suite: v.optional(v.string()),
    checkIn: v.number(), // planned arrival (ms)
    checkOut: v.number(), // planned departure (ms)
    status: stayStatus,
    arrivedAt: v.optional(v.number()),
    leftAt: v.optional(v.number()),
    /** What the parent pays for this booking, in rupees (entered by staff). */
    amount: v.optional(v.number()),
    /** When the payment was received. Earnings are counted on this date. */
    paidAt: v.optional(v.number()),
    notes: v.optional(v.string()),
    updatedAt: v.number(),
  })
    .index("by_pet", ["petId"])
    .index("by_status", ["status"])
    .index("by_paidAt", ["paidAt"]),

  /** What happened during a stay: meals, walks, swims, meds, notes. */
  careLogs: defineTable({
    petId: v.id("pets"),
    stayId: v.optional(v.id("stays")),
    kind: logKind,
    note: v.optional(v.string()),
    by: v.optional(v.string()),
    at: v.number(),
  })
    .index("by_pet", ["petId"])
    .index("by_at", ["at"]),

  /**
   * The To do notifications. Each is saved once, when it first appears (a new lead, a booked
   * visit, an arrival today...), with who it is assigned to and whether it was ticked or deleted.
   * Ticked items sit in the archive for 24 hours, then the hourly clean-up deletes them.
   */
  taskMarks: defineTable({
    key: v.string(),
    done: v.optional(v.boolean()),
    doneAt: v.optional(v.number()),
    doneBy: v.optional(v.string()),
    deleted: v.optional(v.boolean()),
    assignedTo: v.optional(v.string()),
    assignedBy: v.optional(v.string()),
    // Saved the moment the notification first appears, so it never changes or vanishes
    // when a lead or booking changes later. Only a tick or a delete takes it away.
    title: v.optional(v.string()),
    detail: v.optional(v.string()),
    kind: v.optional(
      v.union(v.literal("guest"), v.literal("lead"), v.literal("money")),
    ),
    tone: v.optional(v.string()),
    href: v.optional(v.string()),
    phone: v.optional(v.string()),
    createdAt: v.optional(v.number()),
    updatedAt: v.number(),
  })
    .index("by_key", ["key"])
    .index("by_doneAt", ["doneAt"]),
});
