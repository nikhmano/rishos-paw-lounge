/**
 * The Christmas and New Year theme. One switch: set `on` to false and the home page goes back
 * to its everyday look, hero and colours included.
 */
export const season = {
  on: true,
  /** The calendar's first and last day (India time): a Monday and a Sunday, so its weeks line up. */
  from: "2026-12-21",
  to: "2027-01-10",
  newYear: "2027-01-01",
} as const;

const DAY = 86_400_000;
export const dayNumber = (iso: string) => Math.round(Date.parse(`${iso}T00:00:00Z`) / DAY);

export const isoDay = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);

/** Every day on the calendar, as day numbers. */
export const seasonDays = Array.from(
  { length: dayNumber(season.to) - dayNumber(season.from) + 1 },
  (_, i) => dayNumber(season.from) + i,
);

const fmt = (o: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...o });
  return (n: number) => f.format(new Date(n * DAY));
};
export const weekday = fmt({ weekday: "short" });
export const dateOf = fmt({ day: "numeric" });
export const monthOf = fmt({ month: "short" });
export const longDate = (n: number) => `${weekday(n)} ${dateOf(n)} ${monthOf(n)}`;

/** Today at the lounge (Bengaluru), as a day number. Browser only: the page itself is static. */
export const todayInBengaluru = () => dayNumber(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date()));
