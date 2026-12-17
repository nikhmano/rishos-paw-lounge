import { mutation, query } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import { assertServer } from "./guard";
import { notify } from "./tasks";

/** The parent's details form, reached by the private link sent after they pay. */

export const byToken = query({
  args: { secret: v.string(), token: v.string() },
  handler: async (ctx, { secret, token }) => {
    assertServer(secret);
    if (token.length < 16) return null;
    const pet = await ctx.db
      .query("pets")
      .withIndex("by_formToken", (q) => q.eq("formToken", token))
      .unique();
    if (!pet) return null;
    return {
      name: pet.name,
      type: pet.type,
      parentName: pet.parentName,
      breed: pet.breed,
      sex: pet.sex,
      birthDate: pet.birthDate,
      weight: pet.weight,
      vaccinatedUntil: pet.vaccinatedUntil,
      diet: pet.diet,
      medical: pet.medical,
      behaviour: pet.behaviour,
      notes: pet.notes,
      done: Boolean(pet.formDoneAt),
      photoUrl: pet.photoId ? await ctx.storage.getUrl(pet.photoId) : null,
    };
  },
});

export const uploadUrl = mutation({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    assertServer(secret);
    return await ctx.storage.generateUploadUrl();
  },
});

export const submit = mutation({
  args: {
    secret: v.string(),
    token: v.string(),
    photoId: v.optional(v.id("_storage")),
    breed: v.optional(v.string()),
    sex: v.optional(v.union(v.literal("male"), v.literal("female"))),
    birthDate: v.optional(v.string()),
    weight: v.optional(v.string()),
    vaccinatedUntil: v.optional(v.string()),
    diet: v.optional(v.string()),
    medical: v.optional(v.string()),
    behaviour: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, { secret, token, photoId, ...fields }) => {
    assertServer(secret);
    const pet = await ctx.db
      .query("pets")
      .withIndex("by_formToken", (q) => q.eq("formToken", token))
      .unique();
    if (!pet)
      throw new ConvexError(
        "This link has expired. Please ask the team for a new one.",
      );
    if (!photoId && !pet.photoId)
      throw new ConvexError("Please add a photo of your pet.");
    const now = Date.now();
    // Replacing the photo: the old file goes.
    if (photoId && pet.photoId && pet.photoId !== photoId)
      await ctx.storage.delete(pet.photoId);
    await ctx.db.patch(pet._id, {
      ...fields,
      ...(photoId ? { photoId } : {}),
      formDoneAt: pet.formDoneAt ?? now,
      updatedAt: now,
    });
    if (!pet.formDoneAt)
      await notify(ctx, {
        key: `form-${pet._id}`,
        kind: "guest",
        tone: "green",
        title: `${pet.parentName} filled in ${pet.name}'s details`,
        detail: "Photo, food, medical and behaviour are on the profile now",
        href: `/crm/guests?open=${pet._id}`,
        phone: pet.phone,
      });
    return pet._id;
  },
});
