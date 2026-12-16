"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import sideLawn from "@/assets/photos/side-lawn-palms.webp";
import { SectionPhoto } from "@/components/site/section-photo";
import { safety } from "@/content/site";

const R = 52;
const C = 2 * Math.PI * R;

/** Safety as a visit checklist: tick each promise; a ring fills as you go. */
export function Safety() {
  const [done, setDone] = useState<boolean[]>(() => safety.map(() => false));
  const count = done.filter(Boolean).length;
  const all = count === safety.length;

  const toggle = (i: number) => setDone((d) => d.map((v, j) => (j === i ? !v : v)));

  return (
    <section id="safety" aria-labelledby="safety-title" className="section on-photo lg:py-[clamp(3.5rem,9vh,8rem)]!">
      <SectionPhoto src={sideLawn} />
      <div className="wrap grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow text-navy">Safety</p>
          <h2 id="safety-title" className="h2 mt-4">
            Six promises. Check every one at your visit.
          </h2>
          <p className="lede mt-6 max-w-md">Bring this list with you. Tick each one off as you see it for yourself.</p>

          <div className="mt-10 flex items-center gap-6">
            {/* Progress ring */}
            <div className="relative size-[124px] shrink-0">
              <svg viewBox="0 0 124 124" className="size-full -rotate-90" aria-hidden>
                <circle cx="62" cy="62" r={R} fill="none" stroke="currentColor" strokeWidth="8" className="text-navy/10" />
                <circle
                  cx="62"
                  cy="62"
                  r={R}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinecap="round"
                  className={all ? "text-sun" : "text-navy"}
                  style={{
                    strokeDasharray: C,
                    strokeDashoffset: C * (1 - count / safety.length),
                    transition: "stroke-dashoffset 0.7s cubic-bezier(0.3,0.7,0.2,1), color 0.4s ease",
                  }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-navy-deep">
                <span className="font-display text-[34px] leading-none font-semibold tabular-nums">{count}</span>
                <span className="mt-1 text-[11px] font-semibold tracking-[0.16em] text-navy/55 uppercase">of {safety.length}</span>
              </div>
            </div>

            <div aria-live="polite">
              <p className="font-display text-[22px] leading-tight font-medium text-navy-deep">
                {all ? "All six. Now see them for real." : count === 0 ? "Tap a promise to tick it." : `${count} checked, ${safety.length - count} to go.`}
              </p>
              <a href="#book" className={`btn mt-4 ${all ? "btn-sun" : "btn-navy"}`}>
                {all ? "Come check all six in person" : "Book a free visit"}
                <ArrowRight className="size-4" aria-hidden />
              </a>
            </div>
          </div>
        </div>

        {/* The checklist, on paper */}
        <div className="lg:col-span-7">
          <div className="checklist relative rounded-[20px] bg-cream px-5 py-4 shadow-[0_30px_60px_-30px_rgb(18_28_74/0.5)] ring-1 ring-navy/10 sm:px-8 sm:py-6">
            <div className="flex items-baseline justify-between border-b-2 border-navy pb-3">
              <p className="text-[12px] font-semibold tracking-[0.2em] text-navy uppercase">Visit checklist</p>
              <p className="font-display text-[14px] text-navy/60 italic">Risho&apos;s Paw Lounge</p>
            </div>
            <ol>
              {safety.map((s, i) => {
                const on = done[i];
                return (
                  <li key={s.title} className="border-b border-dashed border-navy/20 last:border-b-0">
                    <button
                      type="button"
                      onClick={() => toggle(i)}
                      aria-pressed={on}
                      className="group flex w-full cursor-pointer items-start gap-4 py-4 text-left"
                    >
                      {/* Box with a hand-drawn tick */}
                      <span
                        className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border-2 transition-colors duration-300 ${
                          on ? "border-navy bg-sun" : "border-navy/35 bg-white group-hover:border-navy"
                        }`}
                      >
                        <svg viewBox="0 0 24 24" className="size-6 overflow-visible" aria-hidden>
                          <path
                            d="M4 12.5 C 6 14, 8 16.5, 9.5 18.5 C 12 13, 15.5 8, 21 3.5"
                            fill="none"
                            stroke="#121c4a"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            pathLength={1}
                            style={{
                              strokeDasharray: 1,
                              strokeDashoffset: on ? 0 : 1,
                              transition: "stroke-dashoffset 0.45s cubic-bezier(0.3,0.7,0.2,1)",
                            }}
                          />
                        </svg>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline gap-3">
                          <span className="font-display text-[14px] text-navy/45 tabular-nums">0{i + 1}</span>
                          <span className="relative font-display text-[clamp(1.15rem,1.6vw,1.4rem)] leading-tight font-medium text-navy-deep">
                            {s.title}
                            <span
                              aria-hidden
                              className="absolute top-1/2 left-0 h-[2px] w-full origin-left rounded-full bg-sun-deep transition-transform duration-500 ease-[cubic-bezier(0.3,0.7,0.2,1)]"
                              style={{ transform: `scaleX(${on ? 1 : 0})` }}
                            />
                          </span>
                        </span>
                        <span
                          className={`mt-1 block text-[15px] leading-relaxed transition-colors duration-300 ${
                            on ? "text-navy/45" : "text-muted-ink"
                          }`}
                        >
                          {s.body}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
