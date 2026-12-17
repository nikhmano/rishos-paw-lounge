"use client";

import { useEffect, useRef, useState } from "react";
import { day } from "@/content/site";
import Image from "next/image";
import { SunMoon } from "lucide-react";
import entrance from "@/assets/photos/entrance-lawn.webp";
import lawn from "@/assets/photos/side-lawn-palms.webp";
import { SectionPhoto } from "@/components/site/section-photo";

/**
 * How the light falls on the lawn photo at each step: a colour wash (blended over the photo),
 * how strong it is, and a filter on the photo itself.
 */
const LIGHT = [
  { wash: "linear-gradient(180deg, #ff8a4a 0%, #ffb877 40%, #ffd9a0 100%)", blend: "soft-light", o: 1, filter: "brightness(0.97) saturate(1.1) sepia(0.28)" }, // 7:00 sunrise
  { wash: "linear-gradient(180deg, #ffe2a8 0%, transparent 70%)", blend: "soft-light", o: 0.6, filter: "brightness(1.04) saturate(1.08)" }, // 8:30
  { wash: "linear-gradient(180deg, #bfe3ff 0%, transparent 60%)", blend: "soft-light", o: 0.5, filter: "brightness(1.08) saturate(1.18)" }, // 10:00 full sun
  { wash: "linear-gradient(180deg, #3a4f8a 0%, #1c2c6b 100%)", blend: "multiply", o: 0.35, filter: "brightness(0.92) saturate(0.85)" }, // 13:00 lights low
  { wash: "linear-gradient(180deg, #ffb347 0%, #ff8a3d 60%, #c9682e 100%)", blend: "soft-light", o: 0.9, filter: "brightness(1.02) saturate(1.25) sepia(0.18)" }, // 16:00 golden hour
  { wash: "linear-gradient(180deg, #2a3878 0%, #b5517a 45%, #f08a5d 75%, #3a2a4a 100%)", blend: "multiply", o: 0.75, filter: "brightness(0.8) saturate(1.1)" }, // 19:30 sunset
  { wash: "linear-gradient(180deg, #060b2a 0%, #0f1a4a 60%, #1c2c6b 100%)", blend: "multiply", o: 0.92, filter: "brightness(0.55) saturate(0.6) hue-rotate(10deg)" }, // 22:00 night
] as const;

/** Lanterns in the photo (percent of the frame), lit after dusk. */
const LANTERNS = [
  [21.5, 57.5], [26.5, 48.5], [69, 49.5], [81, 66], [25, 85], [51.5, 52],
] as const;

const STARS = [
  [48, 6], [56, 14], [62, 4], [70, 10], [78, 5], [86, 12], [92, 4], [60, 22], [74, 19], [88, 22], [53, 27],
] as const;

/** The step of the routine a pet is in at a given minute of the day. Before the morning walk: still lights out. */
function stepAt(m: number) {
  let found = day.length - 1;
  day.forEach((d, i) => {
    if (hourOf(d.time) * 60 <= m) found = i;
  });
  return found;
}

const pad = (n: number) => String(n).padStart(2, "0");
const clock = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

function hourOf(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h + m / 60;
}

/** Where the sun sits, in percent of the frame: rises bottom-left at 6, sets bottom-right at 20. */
function sunAt(h: number) {
  const f = Math.min(1, Math.max(0, (h - 6) / 14));
  return { x: 50 - 44 * Math.cos(Math.PI * f), y: 44 - 38 * Math.sin(Math.PI * f) };
}

/** A day here: a sky the sun crosses, one stop per step. Hover or tap a time to move it there. */
export function DayTimeline() {
  const [step, setStep] = useState(0);
  // A time the visitor typed or dragged to, in minutes after midnight; null when they picked a step.
  const [mins, setMins] = useState<number | null>(null);
  // True when the time came from the "this time tomorrow" button.
  const [tomorrow, setTomorrow] = useState(false);
  const touched = useRef(false);
  const box = useRef<HTMLElement>(null);

  // Walks through the day on its own while on screen, until someone picks a time.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number | undefined;
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(timer);
      if (e.isIntersecting && !touched.current) {
        timer = window.setInterval(() => {
          if (touched.current) return window.clearInterval(timer);
          setStep((a) => (a + 1) % day.length);
        }, 3200);
      }
    });
    if (box.current) io.observe(box.current);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, []);


  /** The time right now at the lounge (Bengaluru), so it works from anywhere. */
  const nowInBengaluru = () => {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
    return get("hour") * 60 + get("minute");
  };

  const thisTimeTomorrow = () => {
    choose(nowInBengaluru());
    setTomorrow(true);
  };

  const choose = (m: number) => {
    touched.current = true;
    setTomorrow(false);
    setMins(((m % 1440) + 1440) % 1440);
  };

  const active = mins === null ? step : stepAt(mins);
  const h = mins === null ? hourOf(day[active].time) : mins / 60;
  const night = h >= 21 || h < 6.25;
  const lit = h >= 19 || h < 6.25;
  const sun = sunAt(Math.min(Math.max(h, 6), 20));
  const light = LIGHT[active];

  return (
    <section ref={box} id="a-day-here" aria-labelledby="day-title" className="section on-photo lg:py-[clamp(3.5rem,9vh,8rem)]!">
      <SectionPhoto src={entrance} position="50% 60%" />
      <div className="wrap grid gap-6 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-8">
        <div className="lg:col-span-5">
          <p className="eyebrow text-navy">A day here</p>
          <h2 id="day-title" className="h2 mt-4">
            What their day actually looks like.
          </h2>
          <p className="lede mt-6 max-w-md">
            The same routine for every guest, kept the way you keep it at home. Pick any time and see where they&apos;d be.
          </p>
        </div>

        {/* The lawn, lit by the hour */}
        <div className="lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:flex lg:flex-col">
          <div
            className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-navy-deep shadow-[0_30px_60px_-30px_rgb(18_28_74/0.55)] ring-1 ring-navy/10 lg:aspect-auto lg:flex-1"
            role="img"
            aria-label={`The side lawn at ${mins === null ? day[active].time : clock(mins)}: ${day[active].title}`}
          >
            <Image
              src={lawn}
              alt=""
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover"
              style={{ objectPosition: "60% 45%", filter: light.filter, transition: "filter 1.1s ease" }}
            />

            {/* Colour of the hour, cross-faded */}
            {LIGHT.map((l, i) => (
              <div
                key={i}
                aria-hidden
                className="absolute inset-0"
                style={{
                  background: l.wash,
                  mixBlendMode: l.blend,
                  opacity: i === active ? l.o : 0,
                  transition: "opacity 1.1s ease",
                }}
              />
            ))}

            {/* Stars */}
            <div aria-hidden className="absolute inset-0" style={{ opacity: night ? 1 : 0, transition: "opacity 1.1s ease" }}>
              {STARS.map(([x, y], i) => (
                <span
                  key={i}
                  className="star absolute rounded-full bg-white"
                  style={{ left: `${x}%`, top: `${y}%`, width: i % 3 ? 2 : 3, height: i % 3 ? 2 : 3, animationDelay: `${i * 0.35}s` }}
                />
              ))}
            </div>

            {/* Sunlight: a glow from above the frame, never a disc on the photo, moving with the hour */}
            <span
              aria-hidden
              className="pointer-events-none absolute h-[90%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen"
              style={{
                left: `${sun.x}%`,
                top: `${sun.y - 34}%`,
                opacity: night ? 0 : lit ? 0.75 : 0.6,
                background: `radial-gradient(closest-side, ${lit ? "rgb(255 170 100 / 0.95)" : "rgb(255 244 205 / 0.95)"}, ${
                  lit ? "rgb(255 140 80 / 0.35)" : "rgb(255 236 170 / 0.3)"
                } 45%, transparent)`,
                transition: "left 1.1s cubic-bezier(0.3,0.7,0.2,1), top 1.1s cubic-bezier(0.3,0.7,0.2,1), opacity 0.9s ease",
              }}
            />
            {/* Its reflection: a warm sheen on the lawn, on the side the light comes from */}
            <span
              aria-hidden
              className="pointer-events-none absolute h-[26%] w-[55%] -translate-x-1/2 rounded-[50%] mix-blend-soft-light"
              style={{
                left: `${100 - sun.x * 0.6 - 10}%`,
                top: "70%",
                opacity: night ? 0 : 0.85,
                background: `radial-gradient(closest-side, ${lit ? "#ffb070" : "#fff6d0"}, transparent)`,
                transition: "left 1.1s cubic-bezier(0.3,0.7,0.2,1), opacity 0.9s ease",
              }}
            />

            {/* Moon */}
            <span
              aria-hidden
              className="absolute size-9 rounded-full"
              style={{
                left: "82%",
                top: night ? "9%" : "24%",
                opacity: night ? 1 : 0,
                background: "#fbefc4",
                boxShadow: "inset -9px -3px 0 0 #e9d699, 0 0 24px 6px rgb(251 239 196 / 0.35)",
                transition: "top 1.2s cubic-bezier(0.3,0.7,0.2,1), opacity 0.9s ease",
              }}
            />

            {/* Lanterns glow after dusk */}
            {LANTERNS.map(([x, y], i) => (
              <span
                key={i}
                aria-hidden
                className="lantern absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ffe7a6]"
                style={{ left: `${x}%`, top: `${y}%`, opacity: lit ? 1 : 0, transition: `opacity 0.8s ease ${i * 0.12}s` }}
              />
            ))}

            {/* Soft vignette so the label reads on every light */}
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_40%,transparent_55%,rgb(6_10_30/0.35))]" />

            {/* What's happening now */}
            <div className="absolute top-4 left-4 flex items-baseline gap-3 rounded-full bg-white/85 px-4 py-2 text-navy-deep backdrop-blur-sm">
              <span className="font-display text-[22px] leading-none font-semibold tabular-nums">
                {mins === null ? day[active].time : clock(mins)}
              </span>
              <span className="text-[13px] font-medium">{day[active].title}</span>
            </div>
          </div>
        </div>

        {/* Any time of day: under the photo on phones, so the slider sits right below what it changes */}
        <div className="lg:col-span-5 lg:col-start-1 lg:row-start-2">
          <div className="rounded-[18px] bg-white/85 p-4 text-navy-deep ring-1 ring-navy/10 backdrop-blur-sm sm:p-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <label htmlFor="day-time" className="text-[15px] font-semibold">
                Pick any time:
              </label>
              <input
                id="day-time"
                type="time"
                value={clock(mins ?? Math.round(hourOf(day[active].time) * 60))}
                onChange={(e) => {
                  const [hh, mm] = e.target.value.split(":").map(Number);
                  if (!Number.isNaN(hh)) choose(hh * 60 + (mm || 0));
                }}
                className="h-11 rounded-full border border-navy/20 bg-cream px-4 font-display text-[20px] font-semibold tabular-nums text-navy-deep outline-none focus-visible:ring-2 focus-visible:ring-sun"
              />
              <button
                type="button"
                onClick={thisTimeTomorrow}
                aria-pressed={tomorrow}
                className="btn-tomorrow group"
              >
                <SunMoon className="size-4 transition-transform duration-500 group-hover:rotate-180" strokeWidth={2.2} aria-hidden />
                This time tomorrow
              </button>
            </div>
            <input
              type="range"
              min={0}
              max={1430}
              step={10}
              value={mins ?? Math.round(hourOf(day[active].time) * 60)}
              onChange={(e) => choose(Number(e.target.value))}
              aria-label="Drag through the day"
              className="day-range mt-4 w-full"
            />
            <div className="mt-1 flex justify-between text-[11px] font-semibold tracking-[0.15em] text-navy/50 uppercase" aria-hidden>
              <span>Midnight</span>
              <span>Noon</span>
              <span>Midnight</span>
            </div>
            <div className="mt-4 border-t border-dashed border-navy/20 pt-4" aria-live="polite">
              <p className="text-[13px] font-semibold tracking-[0.12em] text-navy/60 uppercase">
                {tomorrow
                  ? `This time tomorrow (${clock(mins ?? 0)}), your dog would be at`
                  : `At ${clock(mins ?? Math.round(hourOf(day[active].time) * 60))}, your dog would be at`}
              </p>
              {/* Every answer sits in the same cell, so the box is always as tall as the longest one. */}
              <div className="mt-1 grid">
                {day.map((d, i) => (
                  <div
                    key={d.time}
                    aria-hidden={i !== active}
                    className="col-start-1 row-start-1 transition-opacity duration-300 ease-out"
                    style={{ opacity: i === active ? 1 : 0 }}
                  >
                    <p className="font-display text-[24px] leading-tight font-medium text-navy-deep">{d.title}</p>
                    <p className="mt-1 text-[15px] leading-relaxed text-muted-ink">{d.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
