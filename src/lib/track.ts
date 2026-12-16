"use client";

type Fbq = (...args: unknown[]) => void;

declare global {
  interface Window {
    fbq?: Fbq;
  }
}

export function newEventId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

/** Fire a Meta Pixel event in the browser. The server sends the same eventId via CAPI. */
export function trackPixel(
  event: string,
  params: Record<string, unknown> = {},
  eventId?: string,
) {
  if (typeof window === "undefined" || !window.fbq) return;
  window.fbq("track", event, params, eventId ? { eventID: eventId } : undefined);
}

const ATTR_KEY = "rpl_attr";
const ATTR_FIELDS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "fbclid",
] as const;

export type Attribution = Partial<Record<(typeof ATTR_FIELDS)[number], string>>;

/** Keep the first ad click's UTM tags for the whole visit, even after scrolling or reloading. */
export function captureAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  const stored = sessionStorage.getItem(ATTR_KEY);
  const params = new URLSearchParams(window.location.search);
  const fresh: Attribution = {};
  for (const key of ATTR_FIELDS) {
    const value = params.get(key);
    if (value) fresh[key] = value.slice(0, 200);
  }
  if (Object.keys(fresh).length) {
    sessionStorage.setItem(ATTR_KEY, JSON.stringify(fresh));
    return fresh;
  }
  return stored ? (JSON.parse(stored) as Attribution) : {};
}
