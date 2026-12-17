import { internalMutation, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { assertServer } from "./guard";

const DAY = 24 * 60 * 60 * 1000;

/** Every mark, for the server to lay over the To do items it works out. */
export const marks = query({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    assertServer(secret);
    return await ctx.db.query("taskMarks").take(2000);
  },
});

/** Tick, untick, assign or delete one item. */
export const mark = mutation({
  args: {
    secret: v.string(),
    key: v.string(),
    by: v.string(),
    done: v.optional(v.boolean()),
    deleted: v.optional(v.boolean()),
    assignedTo: v.optional(v.union(v.string(), v.null())),
    title: v.optional(v.string()),
    detail: v.optional(v.string()),
  },
  handler: async (ctx, { secret, key, by, done, deleted, assignedTo, title, detail }) => {
    assertServer(secret);
    const now = Date.now();
    const row = await ctx.db
      .query("taskMarks")
      .withIndex("by_key", (q) => q.eq("key", key))
      .unique();
    const patch = {
      ...(done === true ? { done: true, doneAt: now, doneBy: by, title, detail } : {}),
      ...(done === false ? { done: false, doneAt: undefined, doneBy: undefined } : {}),
      ...(deleted === true ? { deleted: true } : {}),
      ...(assignedTo !== undefined ? { assignedTo: assignedTo ?? undefined, assignedBy: assignedTo ? by : undefined } : {}),
      updatedAt: now,
    };
    if (row) await ctx.db.patch(row._id, patch);
    else await ctx.db.insert("taskMarks", { key, ...patch });
  },
});

/** Hourly: ticked items older than 24 hours leave the archive for good. */
export const purgeArchive = internalMutation({
  args: {},
  handler: async (ctx) => {
    const old = await ctx.db
      .query("taskMarks")
      .withIndex("by_doneAt", (q) => q.gt("doneAt", 0).lt("doneAt", Date.now() - DAY))
      .take(500);
    for (const m of old) if (m.done) await ctx.db.delete(m._id);
  },
});
