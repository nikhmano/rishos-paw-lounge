"use server";

import { refresh } from "next/cache";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { convexServer, leadsSecret } from "@/lib/server/convex";
import { requireStaff } from "@/lib/server/staff";

const STATUSES = ["details", "visit_booked", "visited", "stay_booked", "no_show", "lost"] as const;
export type LeadStatus = (typeof STATUSES)[number];

export async function updateLead(leadId: string, patch: { status?: string; notes?: string }) {
  if (!(await requireStaff())) throw new Error("Not allowed");
  const status = STATUSES.find((s) => s === patch.status);
  await convexServer().mutation(api.leads.update, {
    secret: leadsSecret(),
    leadId: leadId as Id<"leads">,
    status,
    notes: patch.notes?.slice(0, 2000),
  });
  refresh();
}
