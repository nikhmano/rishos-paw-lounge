"use server";

import { cookies, headers } from "next/headers";
import { after } from "next/server";
import { z } from "zod";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { convexServer, leadsSecret } from "@/lib/server/convex";
import { fbcFromClickId, sendMetaEvent } from "@/lib/server/meta-capi";
import { sendBookingEmails, sendThanksEmail } from "@/lib/server/email";
import { sendToSheet } from "@/lib/server/sheet";
import { sendToCrm } from "@/lib/server/crm";
import { isBookable, istToEpoch, visitLabel } from "@/lib/slots";

const phoneRe = /^(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/;

const detailsSchema = z
  .object({
    petName: z.string().trim().min(1, "Tell us your pet's name").max(60),
    petType: z.enum(["dog", "cat", "other"], { message: "Pick dog, cat or other" }),
    petWeight: z.string().trim().max(40).optional(),
    parentName: z.string().trim().min(2, "Tell us your name").max(80),
    email: z.string().trim().toLowerCase().email("That email doesn't look right").max(120),
    phone: z.string().trim().regex(phoneRe, "Enter a 10-digit Indian mobile number"),
    page: z.string().max(60).default("home"),
    sourceUrl: z.string().max(600).optional(),
    eventId: z.string().max(80),
    attribution: z.record(z.string(), z.string().max(200)).optional(),
  })
  .superRefine((v, ctx) => {
    if (v.petType === "dog" && !v.petWeight) {
      ctx.addIssue({ code: "custom", path: ["petWeight"], message: "Pick a rough weight" });
    }
  });

export type FieldErrors = Partial<Record<string, string>>;
export type DetailsResult =
  | { ok: true; leadId: string; token: string }
  | { ok: false; errors: FieldErrors; message?: string };

async function sign(leadId: string) {
  const data = new TextEncoder().encode(`${leadId}.${leadsSecret()}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest).slice(0, 16))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function requestContext() {
  const h = await headers();
  const c = await cookies();
  const ip =
    h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip");
  return { ip, userAgent: h.get("user-agent"), fbp: c.get("_fbp")?.value, fbc: c.get("_fbc")?.value };
}

function normalisePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return `+91${digits.slice(-10)}`;
}

/** Step 2 of the form: save the contact details so the team can follow up even if no slot is picked. */
export async function saveDetails(input: unknown): Promise<DetailsResult> {
  const parsed = detailsSchema.safeParse(input);
  if (!parsed.success) {
    const errors: FieldErrors = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return { ok: false, errors };
  }
  const d = parsed.data;
  const a = d.attribution ?? {};
  const phone = normalisePhone(d.phone);

  try {
    const { leadId, duplicate } = await convexServer().mutation(api.leads.saveDetails, {
      secret: leadsSecret(),
      parentName: d.parentName,
      email: d.email,
      phone,
      petName: d.petName,
      petType: d.petType,
      petWeight: d.petType === "dog" ? d.petWeight : undefined,
      page: d.page,
      utmSource: a.utm_source,
      utmMedium: a.utm_medium,
      utmCampaign: a.utm_campaign,
      utmContent: a.utm_content,
      utmTerm: a.utm_term,
      fbclid: a.fbclid,
    });

    after(() =>
      sendToSheet({
        leadId,
        stage: "Details left",
        parentName: d.parentName,
        phone,
        email: d.email,
        petName: d.petName,
        petType: d.petType,
        petWeight: d.petType === "dog" ? d.petWeight : undefined,
        page: d.page,
        source: [a.utm_source, a.utm_medium].filter(Boolean).join(" / ") || "Website",
        campaign: a.utm_campaign,
      }),
    );

    after(() =>
      sendToCrm({
        leadId,
        parentName: d.parentName,
        phone,
        email: d.email,
        petName: d.petName,
        petType: d.petType,
        petWeight: d.petType === "dog" ? d.petWeight : undefined,
        page: d.page,
        utmSource: a.utm_source,
        utmMedium: a.utm_medium,
        utmCampaign: a.utm_campaign,
      }),
    );

    // A thank-you email, once per parent (not again if they fill the form a second time).
    if (!duplicate) after(() => sendThanksEmail({ parentName: d.parentName, email: d.email, petName: d.petName }));

    const ctx = await requestContext();
    after(() =>
      sendMetaEvent({
        eventName: "Lead",
        eventId: d.eventId,
        sourceUrl: d.sourceUrl ?? "",
        user: {
          email: d.email,
          phone,
          firstName: d.parentName,
          ip: ctx.ip,
          userAgent: ctx.userAgent,
          fbp: ctx.fbp,
          fbc: ctx.fbc ?? fbcFromClickId(a.fbclid),
          externalId: leadId,
        },
        custom: { pet_type: d.petType, content_name: "Free visit" },
      }),
    );

    return { ok: true, leadId, token: await sign(leadId) };
  } catch (error) {
    console.error("saveDetails failed", error);
    return {
      ok: false,
      errors: {},
      message: "We couldn't save that just now. Please try again, or message us on WhatsApp.",
    };
  }
}

const bookSchema = z.object({
  leadId: z.string().min(1),
  token: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  hour: z.number().int().min(0).max(23),
  eventId: z.string().max(80),
  sourceUrl: z.string().max(600).optional(),
});

export type BookResult = { ok: true; visitLabel: string } | { ok: false; message: string };

/** Step 3: attach a visit slot. This is the moment the lead counts. */
export async function bookVisit(input: unknown): Promise<BookResult> {
  const parsed = bookSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Pick a day and a time." };
  const b = parsed.data;

  if ((await sign(b.leadId)) !== b.token) return { ok: false, message: "Please start the form again." };
  if (!isBookable(b.date, b.hour)) {
    return { ok: false, message: "That time has passed or is too soon. Pick a slot at least an hour from now." };
  }

  const label = visitLabel(b.date, b.hour);
  try {
    const lead = await convexServer().mutation(api.leads.bookVisit, {
      secret: leadsSecret(),
      leadId: b.leadId as Id<"leads">,
      visitAt: istToEpoch(b.date, b.hour),
      visitLabel: label,
    });

    const ctx = await requestContext();
    after(async () => {
      await Promise.allSettled([
        sendToSheet({ leadId: b.leadId, stage: "Visit booked", visit: label }),
        sendToCrm({
          leadId: b.leadId,
          parentName: lead.parentName,
          phone: lead.phone,
          email: lead.email,
          petName: lead.petName,
          petType: lead.petType,
          petWeight: lead.petWeight,
          visitDate: b.date,
          visitTime: `${String(b.hour).padStart(2, "0")}:00`,
        }),
        sendMetaEvent({
          eventName: "Schedule",
          eventId: b.eventId,
          sourceUrl: b.sourceUrl ?? "",
          user: {
            email: lead.email,
            phone: lead.phone,
            firstName: lead.parentName,
            ip: ctx.ip,
            userAgent: ctx.userAgent,
            fbp: ctx.fbp,
            fbc: ctx.fbc ?? fbcFromClickId(lead.fbclid),
            externalId: b.leadId,
          },
          custom: { pet_type: lead.petType, content_name: "Free visit" },
        }),
        sendBookingEmails({
          parentName: lead.parentName,
          email: lead.email,
          phone: lead.phone,
          petName: lead.petName,
          petType: lead.petType,
          petWeight: lead.petWeight,
          visitLabel: label,
          source: [lead.utmSource, lead.utmCampaign].filter(Boolean).join(" / ") || lead.page,
        }),
      ]);
    });

    return { ok: true, visitLabel: label };
  } catch (error) {
    console.error("bookVisit failed", error);
    return { ok: false, message: "We couldn't book that slot just now. Please try again, or message us on WhatsApp." };
  }
}
