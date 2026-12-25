"use server";

import { z } from "zod";
import { detailsSchema, hasVisit, mergeDetails, saveChatLead, type SavedEvent } from "@/lib/server/chat-lead";
import { allow } from "@/lib/server/rate-limit";
import { requestContext } from "@/lib/server/request-context";

const inputSchema = z.object({
  details: detailsSchema,
  /** What was saved last time, so the same lead or visit isn't announced twice. */
  saved: detailsSchema.optional(),
  sourceUrl: z.string().max(600).optional(),
  attribution: z.record(z.string().max(40), z.string().max(200)).optional(),
});

export type SaveResult = { ok: true; events: SavedEvent[] } | { ok: false; reason: "slot" | "failed" };

/** Saves what a parent told Kuldeep, and books the visit once a time is chosen. */
export async function saveChat(input: unknown): Promise<SaveResult> {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "failed" };
  const { saved, attribution, sourceUrl } = parsed.data;
  const details = mergeDetails(undefined, parsed.data.details);
  const { phone } = details;
  if (!phone) return { ok: false, reason: "failed" };
  // The time they picked has passed while they were answering.
  if (hasVisit(parsed.data.details) && !hasVisit(details)) return { ok: false, reason: "slot" };

  const { ip } = await requestContext();
  if (!allow(`chat:${ip ?? "unknown"}`, 20, 60 * 60_000)) return { ok: false, reason: "failed" };
  try {
    const { events } = await saveChatLead({ ...details, phone }, saved && mergeDetails(undefined, saved), { attribution, sourceUrl });
    return { ok: true, events };
  } catch (e) {
    console.error("Kuldeep couldn't save the lead", e);
    return { ok: false, reason: "failed" };
  }
}
