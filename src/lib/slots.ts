/** Visit slots. Visits run 24/7, in India Standard Time (UTC+5:30). */

const IST_OFFSET_MIN = 330;
export const BOOKING_WINDOW_DAYS = 14;

export type DayOption = { iso: string; weekday: string; day: string; month: string; isToday: boolean };

/** Today's date in IST as YYYY-MM-DD. */
export function istToday(now = Date.now()) {
  return new Date(now + IST_OFFSET_MIN * 60_000).toISOString().slice(0, 10);
}

export function istHourNow(now = Date.now()) {
  return new Date(now + IST_OFFSET_MIN * 60_000).getUTCHours();
}

export function nextDays(count = BOOKING_WINDOW_DAYS, now = Date.now()): DayOption[] {
  const start = new Date(`${istToday(now)}T00:00:00Z`);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(start.getTime() + i * 86_400_000);
    return {
      iso: d.toISOString().slice(0, 10),
      weekday: i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" }),
      day: d.toLocaleDateString("en-IN", { day: "numeric", timeZone: "UTC" }),
      month: d.toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" }),
      isToday: i === 0,
    };
  });
}

export const slotGroups = [
  { id: "morning", label: "Morning", hours: [6, 7, 8, 9, 10, 11] },
  { id: "afternoon", label: "Afternoon", hours: [12, 13, 14, 15, 16, 17] },
  { id: "evening", label: "Evening", hours: [18, 19, 20, 21, 22, 23] },
  { id: "night", label: "Late night", hours: [0, 1, 2, 3, 4, 5] },
] as const;

export function hourLabel(hour: number) {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:00 ${hour < 12 ? "AM" : "PM"}`;
}

/** Epoch ms for a date (YYYY-MM-DD) and hour, read as IST. */
export function istToEpoch(iso: string, hour: number) {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d, hour) - IST_OFFSET_MIN * 60_000;
}

export function visitLabel(iso: string, hour: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  const date = d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  return `${date}, ${hourLabel(hour)}`;
}

/** A slot must start at least one hour from now and within the booking window. */
export function isBookable(iso: string, hour: number, now = Date.now()) {
  const at = istToEpoch(iso, hour);
  return at >= now + 60 * 60_000 && at <= now + (BOOKING_WINDOW_DAYS + 1) * 86_400_000;
}
