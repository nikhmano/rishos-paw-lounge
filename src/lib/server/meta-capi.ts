import "server-only";

/**
 * Meta Conversions API. Sends the same event the Pixel fires in the browser
 * (same event_id), so ad-blocked and iOS visitors are still counted once.
 * Uses Web Crypto only, so it runs on Node and on Cloudflare Workers.
 */

const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const ACCESS_TOKEN = process.env.META_CAPI_ACCESS_TOKEN;
const GRAPH_VERSION = process.env.META_GRAPH_VERSION ?? "v23.0";
const TEST_CODE = process.env.META_TEST_EVENT_CODE;

async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Meta wants phone numbers as digits with country code, no plus sign. */
function normalisePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 ? `91${digits}` : digits;
}

export type CapiUser = {
  email?: string;
  phone?: string;
  firstName?: string;
  ip?: string | null;
  userAgent?: string | null;
  fbp?: string;
  fbc?: string;
  externalId?: string;
};

export async function sendMetaEvent(input: {
  eventName: "Lead" | "Schedule" | "CompleteRegistration";
  eventId: string;
  sourceUrl: string;
  user: CapiUser;
  custom?: Record<string, unknown>;
}) {
  if (!PIXEL_ID || !ACCESS_TOKEN) return { skipped: true as const };

  const u = input.user;
  const user_data: Record<string, unknown> = {
    client_ip_address: u.ip ?? undefined,
    client_user_agent: u.userAgent ?? undefined,
    fbp: u.fbp,
    fbc: u.fbc,
    country: [await sha256("in")],
  };
  if (u.email) user_data.em = [await sha256(u.email.trim().toLowerCase())];
  if (u.phone) user_data.ph = [await sha256(normalisePhone(u.phone))];
  if (u.firstName) user_data.fn = [await sha256(u.firstName.trim().toLowerCase().split(/\s+/)[0])];
  if (u.externalId) user_data.external_id = [await sha256(u.externalId)];

  const body = {
    data: [
      {
        event_name: input.eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: input.eventId,
        action_source: "website",
        event_source_url: input.sourceUrl,
        user_data,
        custom_data: input.custom,
      },
    ],
    ...(TEST_CODE ? { test_event_code: TEST_CODE } : {}),
  };

  try {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${PIXEL_ID}/events?access_token=${ACCESS_TOKEN}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );
    if (!res.ok) console.error("Meta CAPI error", res.status, await res.text());
    return { ok: res.ok };
  } catch (error) {
    console.error("Meta CAPI request failed", error);
    return { ok: false };
  }
}

/** Build the fbc value from an ad click id when the _fbc cookie is not there yet. */
export function fbcFromClickId(fbclid?: string) {
  return fbclid ? `fb.1.${Date.now()}.${fbclid}` : undefined;
}
