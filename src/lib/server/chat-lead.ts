import "server-only";

import { after } from "next/server";
import { z } from "zod";
import { api } from "../../../convex/_generated/api";
import { convexServer, leadsSecret } from "@/lib/server/convex";
import { sendToCrm } from "@/lib/server/crm";
import { sendBookingEmails } from "@/lib/server/email";
import { fbcFromClickId, sendMetaEvent } from "@/lib/server/meta-capi";
import { requestContext } from "@/lib/server/request-context";
import { sendToSheet } from "@/lib/server/sheet";
import { isBookable, istToEpoch, visitLabel } from "@/lib/slots";

/** What a parent tells Kuldeep. The browser works it out from their answers (see kuldeep-flow.ts). */
export const detailsSchema = z.object({
  petName: z.string().nullable(),
  petType: z.enum(["dog", "cat", "other"]).nullable(),
  petWeight: z.string().nullable(),
  stayDates: z.string().nullable(),
  parentName: z.string().nullable(),
  phone: z.string().nullable(),
  visitDate: z.string().nullable(),
  visitHour: z.number().nullable(),
  notes: z.string().nullable(), // one thing a line
  // Defaults, because a chat kept from before these existed won't have them.
  breed: z.string().nullable().default(null),
  service: z.enum(["boarding", "daycare"]).nullable().default(null),
  stayFrom: z.string().nullable().default(null),
  stayTo: z.string().nullable().default(null),
});
export type Details = z.infer<typeof detailsSchema>;

const LIMITS = { petName: 60, petWeight: 40, stayDates: 120, parentName: 80, notes: 300, breed: 60 } as const;

const indianMobile = (value?: string | null) => {
  const digits = (value ?? "").replace(/\D/g, "").replace(/^(?:91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : null;
};

export const hasVisit = (d?: Details): d is Details & { visitDate: string; visitHour: number } =>
  !!d && d.visitDate !== null && d.visitHour !== null;

const validVisit = (d?: Details) =>
  hasVisit(d) &&
  /^\d{4}-\d{2}-\d{2}$/.test(d.visitDate) &&
  Number.isInteger(d.visitHour) &&
  d.visitHour >= 0 &&
  d.visitHour <= 23 &&
  isBookable(d.visitDate, d.visitHour);

/** Newest answer wins, a blank never wipes what we had, and anything that isn't a real number or slot is dropped. */
export function mergeDetails(known: Details | undefined, said: Details): Details {
  const pick = (k: keyof typeof LIMITS) => (said[k]?.trim() || known?.[k]?.trim() || "").slice(0, LIMITS[k]) || null;
  const stay = isDay(said.stayFrom) ? said : isDay(known?.stayFrom ?? null) ? known : undefined;
  const visit = validVisit(said) ? said : validVisit(known) ? known : undefined;
  return {
    petName: pick("petName"),
    petType: said.petType ?? known?.petType ?? null,
    petWeight: pick("petWeight"),
    stayDates: pick("stayDates"),
    parentName: pick("parentName"),
    phone: indianMobile(said.phone) ?? indianMobile(known?.phone),
    visitDate: visit?.visitDate ?? null,
    visitHour: visit?.visitHour ?? null,
    notes: pick("notes"),
    breed: pick("breed"),
    service: stay?.service ?? null,
    stayFrom: stay?.stayFrom ?? null,
    stayTo: stay && isDay(stay.stayTo) ? stay.stayTo : null,
  };
}

const isDay = (value: string | null) => !!value && /^\d{4}-\d{2}-\d{2}$/.test(value);

const slotKey = (d?: Details) => (d?.phone && hasVisit(d) ? `${d.phone} ${d.visitDate} ${d.visitHour}` : null);

export type SavedEvent = { name: "Lead" | "Schedule"; id: string };

/**
 * Puts the lead, and the visit once a time is chosen, where the booking form puts its own: Convex,
 * the sheet, the lounge CRM, the team's email and Meta. Throws if the lead or the visit can't be saved.
 */
export async function saveChatLead(
  d: Details & { phone: string },
  known: Details | undefined,
  { attribution: a = {}, sourceUrl = "" }: { attribution?: Record<string, string>; sourceUrl?: string },
): Promise<{ events: SavedEvent[]; booked?: string }> {
  const note = [d.stayDates, d.breed, d.notes?.replace(/\n/g, ". ")].filter(Boolean).join(". ") || "Left their number";
  const lead = {
    phone: d.phone,
    parentName: d.parentName ?? undefined,
    petName: d.petName ?? undefined,
    petType: d.petType ?? undefined,
    petWeight: d.petType === "dog" ? (d.petWeight ?? undefined) : undefined,
  };
  const utm = { utmSource: a.utm_source, utmMedium: a.utm_medium, utmCampaign: a.utm_campaign };

  const leadId = await convexServer().mutation(api.leads.fromChat, {
    secret: leadsSecret(),
    ...lead,
    note,
    ...utm,
    utmContent: a.utm_content,
    utmTerm: a.utm_term,
    fbclid: a.fbclid,
  });

  const newVisit = hasVisit(d) && slotKey(d) !== slotKey(known) ? d : null;
  const label = newVisit ? visitLabel(newVisit.visitDate, newVisit.visitHour) : undefined;
  const booked = newVisit
    ? await convexServer().mutation(api.leads.bookVisit, {
        secret: leadsSecret(),
        leadId,
        visitAt: istToEpoch(newVisit.visitDate, newVisit.visitHour),
        visitLabel: label!,
      })
    : null;

  const events: SavedEvent[] = [];
  if (d.phone !== known?.phone) events.push({ name: "Lead", id: `lead-${crypto.randomUUID()}` });
  if (booked) events.push({ name: "Schedule", id: `visit-${crypto.randomUUID()}` });

  const ctx = await requestContext();
  after(() =>
    Promise.allSettled([
      sendToSheet({
        leadId,
        stage: booked ? "Visit booked" : "Details left",
        ...lead,
        visit: label,
        page: `Chat with Kuldeep. ${note}`,
        source: [a.utm_source, a.utm_medium].filter(Boolean).join(" / ") || "Website",
        campaign: a.utm_campaign,
      }),
      sendToCrm({
        leadId,
        ...lead,
        parentName: lead.parentName ?? "Name not given",
        breed: d.breed ?? undefined,
        service: d.service ?? undefined,
        stayFrom: d.stayFrom ?? undefined,
        stayTo: d.stayTo ?? undefined,
        about: [lead.petWeight, d.stayFrom && !d.stayTo && "Nights not decided", d.notes].filter(Boolean).join("\n") || undefined,
        page: "Chat with Kuldeep",
        ...utm,
        ...(newVisit && { visitDate: newVisit.visitDate, visitTime: `${String(newVisit.visitHour).padStart(2, "0")}:00` }),
      }),
      ...(booked && label
        ? [
            sendBookingEmails({
              parentName: booked.parentName,
              email: booked.email,
              phone: booked.phone,
              petName: booked.petName,
              petType: booked.petType,
              petWeight: booked.petWeight,
              visitLabel: label,
              source: "Chat with Kuldeep",
            }),
          ]
        : []),
      ...events.map((e) =>
        sendMetaEvent({
          eventName: e.name,
          eventId: e.id,
          sourceUrl,
          user: {
            phone: d.phone,
            firstName: lead.parentName,
            ip: ctx.ip,
            userAgent: ctx.userAgent,
            fbp: ctx.fbp,
            fbc: ctx.fbc ?? fbcFromClickId(a.fbclid),
            externalId: leadId,
          },
          custom: { pet_type: lead.petType, content_name: "Free visit" },
        }),
      ),
    ]),
  );
  return { events, booked: label };
}
