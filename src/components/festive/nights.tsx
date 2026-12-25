"use client";

import { useState, useSyncExternalStore } from "react";
import { MessageCircle } from "lucide-react";
import { dateOf, dayNumber, isoDay, longDate, monthOf, season, seasonDays, todayInBengaluru } from "@/content/season";
import { openChat, openings } from "@/components/chat/open-chat";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const NOTES: Record<number, string> = {
  [dayNumber("2026-12-25")]: "Christmas",
  [dayNumber(season.newYear)]: "New Year",
};
const noSubscribe = () => () => {};

/**
 * Pick a drop-off day and a pick-up day on an ordinary Monday-to-Sunday calendar.
 * Hands the dates to Kuldeep; nothing is booked here.
 */
export function Nights() {
  // Null in the static page; the real day once it is in the browser.
  const today = useSyncExternalStore<number | null>(noSubscribe, todayInBengaluru, () => null);
  const [drop, setDrop] = useState<number | null>(null);
  const [pick, setPick] = useState<number | null>(null);

  const tap = (d: number) => {
    if (drop === null || pick !== null || d <= drop) {
      setDrop(d);
      setPick(null);
    } else setPick(d);
  };

  const nights = drop !== null && pick !== null ? pick - drop : 0;
  const nightsText = `${nights} ${nights === 1 ? "night" : "nights"}`;
  const send = () =>
    openChat(
      nights
        ? {
            set: { intent: "stay", arrival: isoDay(drop!), nights },
            said: `${longDate(drop!)} to ${longDate(pick!)}, ${nightsText}`,
          }
        : openings.stay,
    );
  const choosing = drop === null || pick !== null ? "drop" : "pick";

  return (
    <section id="nights" aria-labelledby="nights-title" className="section relative bg-cream">
      <div className="wrap grid items-center gap-9 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <h2 id="nights-title" className="h2">
            Which nights are you away?
          </h2>
          <p className="lede mt-5 max-w-md">
            Choose a drop-off day and a pick-up day, then send them to Kuldeep. Our team will confirm whether we have space.
          </p>
          <a href="#book" className="link-draw mt-6 inline-block font-semibold text-navy-deep">
            Visit us first, it&apos;s free
          </a>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-[22px] bg-paper p-3 shadow-[0_30px_60px_-36px_rgb(12_38_28/0.5)] ring-1 ring-line sm:p-7">
            <div className="grid grid-cols-2 gap-3" aria-live="polite">
              {(
                [
                  ["drop", "Drop off", drop],
                  ["pick", "Pick up", pick],
                ] as const
              ).map(([key, label, day]) => (
                <div
                  key={key}
                  className={`rounded-xl px-4 py-3 transition-shadow ${
                    choosing === key && !nights ? "shadow-[inset_0_0_0_2px_var(--navy)]" : "shadow-[inset_0_0_0_1px_var(--line)]"
                  }`}
                >
                  <p className="text-[14px] text-muted-ink">{label}</p>
                  <p className={`mt-0.5 text-[16px] font-semibold sm:text-[18px] ${day === null ? "text-muted-ink" : "text-navy-deep"}`}>
                    {day === null ? "Choose a day" : longDate(day)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-7 text-center text-[13px] font-medium text-muted-ink" aria-hidden>
              {WEEK.map((w) => (
                <span key={w}>{w}</span>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-7 gap-y-1.5" role="group" aria-label={choosing === "drop" ? "Choose your drop-off day" : "Choose your pick-up day"}>
              {seasonDays.map((d, i) => {
                const end = d === drop || d === pick;
                const between = nights > 0 && d > drop! && d < pick!;
                const role = d === drop ? "Drop off" : d === pick ? "Pick up" : null;
                const showMonth = i === 0 || dateOf(d) === "1";
                return (
                  <button
                    key={d}
                    type="button"
                    disabled={today !== null && d < today}
                    aria-pressed={end || between}
                    aria-label={`${longDate(d)}${role ? `, ${role.toLowerCase()}` : ""}`}
                    onClick={() => tap(d)}
                    className="cal-day"
                    data-end={end || undefined}
                    data-between={between || undefined}
                    data-band={nights > 0 && d === drop ? "right" : nights > 0 && d === pick ? "left" : undefined}
                  >
                    <span className="cal-face">
                      <span className="text-[17px] leading-none font-semibold tabular-nums sm:text-[20px]">
                        {dateOf(d)}
                        {showMonth && <span className="ml-1 text-[12px] font-medium sm:text-[14px]">{monthOf(d)}</span>}
                      </span>
                      <span className="h-3 text-[10px] leading-3 tracking-[-0.04em] whitespace-nowrap sm:text-[12px] sm:tracking-normal">{role ?? NOTES[d]}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
              <div>
                <p className="text-[18px] font-semibold text-navy-deep">{nights ? nightsText : "Away longer, or later?"}</p>
                {nights ? (
                  <button
                    type="button"
                    onClick={() => {
                      setDrop(null);
                      setPick(null);
                    }}
                    className="min-h-8 cursor-pointer text-[15px] text-muted-ink underline underline-offset-4 hover:text-navy-deep"
                  >
                    Clear dates
                  </button>
                ) : (
                  <p className="min-h-8 text-[15px] text-muted-ink">Tell Kuldeep your dates.</p>
                )}
              </div>
              <button type="button" onClick={send} className={`btn w-full sm:w-auto ${nights ? "btn-berry" : "btn-ghost text-navy-deep"}`}>
                <MessageCircle className="size-[18px]" aria-hidden />
                {nights ? "Send dates to Kuldeep" : "Ask Kuldeep"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
