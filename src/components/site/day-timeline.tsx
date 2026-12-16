"use client";

import { useEffect, useRef, useState } from "react";
import { day } from "@/content/site";
import entrance from "@/assets/photos/entrance-lawn.webp";
import { SectionPhoto } from "@/components/site/section-photo";

/** Sky colours for each step of the day, top then horizon. */
const SKIES = [
  ["#8cc2ee", "#ffd8a8"], // 7:00 early light
  ["#79b6ee", "#d8ecff"], // 8:30
  ["#4a9fe9", "#bfe2ff"], // 10:00 bright
  ["#5d8fc4", "#b9cfe6"], // 13:00 lights low
  ["#5b9be0", "#ffd496"], // 16:00 golden
  ["#2a3878", "#f08a5d"], // 19:30 sunset
  ["#0b1238", "#1f2c66"], // 22:00 night
] as const;

const W = 400;
const H = 260;
const HORIZON = 206;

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

/** Where the sun sits at a given hour: rises bottom-left at 6, sets bottom-right at 20. */
function sunAt(h: number) {
  const f = Math.min(1, Math.max(0, (h - 6) / 14));
  return { x: W / 2 - 165 * Math.cos(Math.PI * f), y: HORIZON - 150 * Math.sin(Math.PI * f) };
}

/** A day here: a sky the sun crosses, one stop per step. Hover or tap a time to move it there. */
export function DayTimeline() {
  const [step, setStep] = useState(0);
  // A time the visitor typed or dragged to, in minutes after midnight; null when they picked a step.
  const [mins, setMins] = useState<number | null>(null);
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

  const pick = (i: number) => {
    touched.current = true;
    setMins(null);
    setStep(i);
  };

  const choose = (m: number) => {
    touched.current = true;
    setMins(((m % 1440) + 1440) % 1440);
  };

  const active = mins === null ? step : stepAt(mins);
  const h = mins === null ? hourOf(day[active].time) : mins / 60;
  const night = h >= 21 || h < 6.25;
  const sun = sunAt(Math.min(Math.max(h, 6), 20));
  const dusk = h >= 19 || h < 6.25;
  const nap = day[active].title.toLowerCase().includes("nap") || night;

  return (
    <section ref={box} id="a-day-here" aria-labelledby="day-title" className="section on-photo">
      <SectionPhoto src={entrance} position="50% 60%" />
      <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow text-navy">A day here</p>
          <h2 id="day-title" className="h2 mt-4">
            What their day actually looks like.
          </h2>
          <p className="lede mt-6 max-w-md">The same routine for every guest, kept the way you keep it at home.</p>

          {/* The sky */}
          <div className="sticky top-20 z-10 mt-10 lg:top-28">
            <div className="relative overflow-hidden rounded-[22px] shadow-[0_30px_60px_-30px_rgb(18_28_74/0.55)] ring-1 ring-navy/10">
              <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`${day[active].time}, ${day[active].title}`}>
                <defs>
                  {SKIES.map(([top, low], i) => (
                    <linearGradient key={i} id={`sky-${i}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor={top} />
                      <stop offset="0.8" stopColor={low} />
                    </linearGradient>
                  ))}
                  <radialGradient id="sun-glow">
                    <stop offset="0" stopColor="#fff3c4" stopOpacity="0.9" />
                    <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Skies cross-fade */}
                {SKIES.map((_, i) => (
                  <rect
                    key={i}
                    width={W}
                    height={H}
                    fill={`url(#sky-${i})`}
                    style={{ opacity: i === active ? 1 : 0, transition: "opacity 0.9s ease" }}
                  />
                ))}

                {/* Stars at night */}
                <g style={{ opacity: night ? 1 : 0, transition: "opacity 0.9s ease" }}>
                  {[
                    [40, 30], [90, 60], [150, 24], [210, 50], [260, 20], [330, 44], [370, 80], [120, 100], [300, 110], [60, 130],
                  ].map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r={i % 3 ? 1.1 : 1.7} fill="#fff" className="star" style={{ animationDelay: `${i * 0.4}s` }} />
                  ))}
                </g>

                {/* The sun's path and the stops on it */}
                <path
                  d={`M${W / 2 - 165} ${HORIZON} A165 150 0 0 1 ${W / 2 + 165} ${HORIZON}`}
                  fill="none"
                  stroke="#fff"
                  strokeOpacity={night ? 0.18 : 0.55}
                  strokeWidth="1.5"
                  strokeDasharray="3 6"
                />
                {day.map((d, i) => {
                  const hh = hourOf(d.time);
                  if (hh >= 21) return null;
                  const p = sunAt(hh);
                  return (
                    <circle
                      key={d.time}
                      cx={p.x}
                      cy={p.y}
                      r={3}
                      fill="#fff"
                      opacity={i === active ? 0 : night ? 0.3 : 0.8}
                      className="cursor-pointer"
                      onClick={() => pick(i)}
                    />
                  );
                })}

                {/* Sun */}
                <g
                  style={{
                    transform: `translate(${sun.x}px, ${sun.y}px)`,
                    opacity: night ? 0 : 1,
                    transition: "transform 1s cubic-bezier(0.3,0.7,0.2,1), opacity 0.6s ease",
                  }}
                >
                  <circle r="42" fill="url(#sun-glow)" />
                  <g className="sun-rays">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <rect key={i} x="-1.5" y="-28" width="3" height="9" rx="1.5" fill={dusk ? "#ffb36b" : "#f6c11d"} transform={`rotate(${i * 30})`} />
                    ))}
                  </g>
                  <circle r="15" fill={dusk ? "#ff9f5a" : "#f6c11d"} style={{ transition: "fill 0.9s ease" }} />
                </g>

                {/* Moon */}
                <g
                  style={{
                    transform: `translate(300px, ${night ? 62 : 130}px)`,
                    opacity: night ? 1 : 0,
                    transition: "transform 1.1s cubic-bezier(0.3,0.7,0.2,1), opacity 0.8s ease",
                  }}
                >
                  <circle r="34" fill="url(#sun-glow)" opacity="0.5" />
                  <path d="M6 -16 A17 17 0 1 0 10 14 A13 13 0 1 1 6 -16 Z" fill="#fbe9a6" />
                </g>

                {/* The lawn, the pool and a suite */}
                <path d={`M0 ${HORIZON} Q100 ${HORIZON - 14} 200 ${HORIZON - 4} T${W} ${HORIZON - 8} V${H} H0 Z`} fill={night ? "#1d3b2c" : dusk ? "#3f6b3a" : "#5e9a4a"} style={{ transition: "fill 0.9s ease" }} />
                <path d={`M0 ${HORIZON + 22} Q140 ${HORIZON + 8} ${W} ${HORIZON + 26} V${H} H0 Z`} fill={night ? "#16301f" : dusk ? "#345a30" : "#4c8640"} style={{ transition: "fill 0.9s ease" }} />
                <ellipse cx="110" cy={HORIZON + 30} rx="48" ry="9" fill={night ? "#2a4d7a" : "#6fc3ea"} style={{ transition: "fill 0.9s ease" }} />
                <g style={{ opacity: day[active].title.toLowerCase().includes("pool") ? 1 : 0, transition: "opacity 0.6s" }}>
                  <path d="M86 236 q6 -4 12 0 M112 232 q6 -4 12 0" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" className="ripple" />
                </g>

                {/* The suite: window lights up in the evening, zzz at nap and night */}
                <g transform={`translate(290 ${HORIZON - 30})`}>
                  <path d="M0 22 L24 2 L48 22 V48 H0 Z" fill="#faf6ee" />
                  <path d="M-4 24 L24 0 L52 24" fill="none" stroke="#1c2c6b" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
                  <path d="M16 48 V32 a8 8 0 0 1 16 0 V48 Z" fill={dusk ? "#f6c11d" : "#1c2c6b"} style={{ transition: "fill 0.9s ease" }} />
                  <g style={{ opacity: nap ? 1 : 0, transition: "opacity 0.6s" }} className="zzz" fill="#fff" fontFamily="var(--font-display)" fontStyle="italic" fontWeight="600">
                    <text x="44" y="-2" fontSize="11">z</text>
                    <text x="52" y="-12" fontSize="14">z</text>
                    <text x="62" y="-24" fontSize="17">z</text>
                  </g>
                </g>
              </svg>

              {/* What's happening now */}
              <div className="absolute top-4 left-4 flex items-baseline gap-3 rounded-full bg-white/85 px-4 py-2 text-navy-deep backdrop-blur-sm">
                <span key={active} className="day-pop font-display text-[22px] leading-none font-semibold tabular-nums">
                  {mins === null ? day[active].time : clock(mins)}
                </span>
                <span className="text-[13px] font-medium">{day[active].title}</span>
              </div>
            </div>

            {/* Any time of day */}
            <div className="mt-4 rounded-[18px] bg-white/85 p-4 text-navy-deep ring-1 ring-navy/10 backdrop-blur-sm sm:p-5">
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
                  At {clock(mins ?? Math.round(hourOf(day[active].time) * 60))}, your baby is probably at
                </p>
                <p key={active} className="day-pop mt-1 font-display text-[24px] leading-tight font-medium text-navy-deep">
                  {day[active].title}
                </p>
                <p className="mt-1 text-[15px] leading-relaxed text-muted-ink">{day[active].body}</p>
              </div>
            </div>
          </div>
        </div>

        <ol className="lg:col-span-7">
          {day.map((d, i) => {
            const on = i === active;
            return (
              <li key={d.time} className="border-t border-line">
                <button
                  type="button"
                  onClick={() => pick(i)}
                  onMouseEnter={() => pick(i)}
                  aria-pressed={on}
                  className="group grid w-full cursor-pointer grid-cols-[4.5rem_1fr] gap-5 py-7 text-left sm:grid-cols-[6rem_1fr] lg:grid-cols-[8rem_1fr]"
                >
                  <span
                    className={`font-display text-[26px] leading-none font-medium transition-colors duration-300 lg:text-[32px] ${
                      on ? "text-sun-deep" : "text-navy"
                    }`}
                  >
                    {d.time}
                  </span>
                  <span className={`block transition-transform duration-500 ease-[cubic-bezier(0.3,0.7,0.2,1)] ${on ? "translate-x-2" : ""}`}>
                    <span className="flex items-center gap-3">
                      <span
                        aria-hidden
                        className={`size-2.5 shrink-0 rounded-full transition-all duration-300 ${on ? "scale-100 bg-sun" : "scale-0 bg-sun"}`}
                      />
                      <span className="font-display text-[clamp(1.4rem,2.2vw,1.9rem)] leading-tight font-medium text-navy-deep">{d.title}</span>
                    </span>
                    <span className={`mt-3 block max-w-lg text-[17px] leading-relaxed transition-colors duration-300 ${on ? "text-navy-deep" : "text-muted-ink"}`}>
                      {d.body}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
