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

export const petType = v.union(v.literal("dog"), v.literal("cat"), v.literal("other"));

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
  })
    .index("by_status", ["status"])
    .index("by_phone", ["phone"]),
});
