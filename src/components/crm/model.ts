/** Shapes and labels shared by the CRM and Lounge screens (plain data, safe on client and server). */

export type Lead = {
  _id: string;
  _creationTime: number;
  parentName: string;
  email: string;
  phone: string;
  petName: string;
  petType: string;
  petWeight?: string;
  status: string;
  visitAt?: number;
  visitLabel?: string;
  notes?: string;
  page: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  bookedAt?: number;
  updatedAt: number;
  petId?: string;
  source?: string;
  cameAt?: number;
  calledAt?: number;
};

/** A website lead must be called within this long of filling the form. */
export const CALL_WITHIN = 60 * 60_000;

/**
 * The call deadline of a website lead nobody has called yet (filled the form in the last day,
 * not lost, not booked, not a guest). Leads the team added themselves have already talked.
 */
export function callBy(l: Lead, now: number): number | null {
  if (l.calledAt || l.petId || l.page.startsWith("inbound: ")) return null;
  if (l.status !== "details" && l.status !== "visit_booked") return null;
  const came = l.cameAt ?? l._creationTime;
  if (now - came > 24 * 60 * 60_000) return null;
  return came + CALL_WITHIN;
}

/** When the lead came in: the time the team set, else when it was saved. */
export const cameAt = (l: Lead) => l.cameAt ?? l._creationTime;

/** How the lead came: what the team set, else the ad tags, else how it was added. */
export function sourceOf(l: Lead) {
  if (l.source) return l.source;
  const utm = [l.utmSource, l.utmMedium].filter(Boolean).join(" / ");
  if (utm) return utm;
  if (l.page.startsWith("inbound: ")) return l.page.slice(9);
  return "Website";
}

export type Pet = {
  _id: string;
  _creationTime: number;
  name: string;
  type: "dog" | "cat" | "other";
  breed?: string;
  sex?: "male" | "female";
  birthDate?: string;
  weight?: string;
  parentName: string;
  phone: string;
  email?: string;
  vaccinatedUntil?: string;
  diet?: string;
  medical?: string;
  behaviour?: string;
  notes?: string;
  leadId?: string;
  /** The pet's photo, from the parent's details form. */
  photoUrl?: string | null;
  formToken?: string;
  formSentAt?: number;
  formDoneAt?: number;
  updatedAt: number;
};

export type Stay = {
  _id: string;
  _creationTime: number;
  petId: string;
  kind: "boarding" | "daycare";
  suite?: string;
  checkIn: number;
  checkOut: number;
  status: "booked" | "checked_in" | "checked_out" | "cancelled";
  arrivedAt?: number;
  leftAt?: number;
  amount?: number;
  paidAt?: number;
  notes?: string;
  updatedAt: number;
};

/** Where a lead the team added by hand came from. */
/** Every choice the Edit form offers for Source. */
export const EDIT_SOURCES = ["Website", "Meta ad", "Phone call", "Walk-in", "WhatsApp", "Instagram", "Google", "Referral", "Other"];

export const LEAD_SOURCES = ["Phone call", "Walk-in", "WhatsApp", "Instagram", "Google", "Referral", "Other"] as const;

export type TaskMark = {
  _id: string;
  key: string;
  done?: boolean;
  doneAt?: number;
  doneBy?: string;
  deleted?: boolean;
  assignedTo?: string;
  assignedBy?: string;
  title?: string;
  detail?: string;
  kind?: "guest" | "lead" | "money";
  tone?: string;
  href?: string;
  phone?: string;
  createdAt?: number;
};

export type CareLog = {
  _id: string;
  petId: string;
  stayId?: string;
  kind: string;
  note?: string;
  by?: string;
  at: number;
};

export type Tone = "navy" | "sun" | "green" | "orange" | "grey" | "blue" | "red";

export const LEAD_STATUS: Record<string, { label: string; tone: Tone }> = {
  details: { label: "To call back", tone: "sun" },
  visit_booked: { label: "Visit booked", tone: "navy" },
  visited: { label: "Visited", tone: "blue" },
  stay_booked: { label: "Stay booked", tone: "green" },
  no_show: { label: "No-show", tone: "orange" },
  lost: { label: "Lost", tone: "grey" },
};

export const STAY_STATUS: Record<string, { label: string; tone: Tone }> = {
  booked: { label: "Booked", tone: "navy" },
  checked_in: { label: "In the Lounge", tone: "green" },
  checked_out: { label: "Gone home", tone: "grey" },
  cancelled: { label: "Cancelled", tone: "red" },
};

export const PET_TYPE: Record<string, string> = { dog: "Dog", cat: "Cat", other: "Other" };
export const STAY_KIND: Record<string, string> = { boarding: "Boarding", daycare: "Day care" };

export const LOG_KIND: Record<string, string> = {
  meal: "Meal",
  walk: "Walk",
  swim: "Swim",
  play: "Play",
  potty: "Potty",
  meds: "Meds",
  vet: "Vet check",
  note: "Note",
};

/* ---------------- time, always India */

export const IST = 330 * 60_000;
const TZ = "Asia/Kolkata";

export const fmtDate = (ms?: number) =>
  ms ? new Date(ms).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: TZ }) : "";
export const fmtDateTime = (ms?: number) =>
  ms
    ? new Date(ms).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        timeZone: TZ,
      })
    : "";
export const fmtTime = (ms?: number) =>
  ms ? new Date(ms).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: TZ }) : "";

/** ms → "YYYY-MM-DDTHH:mm" in India time, for <input type="datetime-local"> */
export function toLocalInput(ms: number) {
  return new Date(ms + IST).toISOString().slice(0, 16);
}
/** "YYYY-MM-DDTHH:mm" read as India time → ms */
export function fromLocalInput(s: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(s);
  if (!m) return NaN;
  return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) - IST;
}
/** Start of the India day that contains ms */
export function istDayStart(ms: number) {
  const d = new Date(ms + IST);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - IST;
}

/** Nights between two times (at least 1 for boarding), days for day care. */
export function stayLength(s: Pick<Stay, "checkIn" | "checkOut" | "kind">) {
  const days = Math.max(1, Math.round((istDayStart(s.checkOut) - istDayStart(s.checkIn)) / 86_400_000));
  return s.kind === "daycare" ? `${days} day${days > 1 ? "s" : ""}` : `${days} night${days > 1 ? "s" : ""}`;
}

/** Whole years and months since a YYYY-MM-DD birth date. */
export function ageFrom(birth?: string, now = Date.now()) {
  if (!birth) return "";
  const b = new Date(`${birth}T00:00:00Z`).getTime();
  if (Number.isNaN(b)) return "";
  const months = Math.floor((now - b) / (30.44 * 86_400_000));
  if (months < 0) return "";
  if (months < 12) return `${months} mo`;
  return `${Math.floor(months / 12)} yr${months >= 24 ? "s" : ""}${months % 12 ? ` ${months % 12} mo` : ""}`;
}

/** Vaccines: ok, due within 30 days, or lapsed, on a given day. */
export function vaccineState(until: string | undefined, now: number): "ok" | "soon" | "lapsed" | "unknown" {
  if (!until) return "unknown";
  const t = new Date(`${until}T23:59:59+05:30`).getTime();
  if (t < now) return "lapsed";
  if (t - now < 30 * 86_400_000) return "soon";
  return "ok";
}

export const waLink = (phone: string, text: string) =>
  `https://wa.me/${phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}?text=${encodeURIComponent(text)}`;

/** ₹ in Indian grouping, no paise: ₹1,25,000 */
export const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
