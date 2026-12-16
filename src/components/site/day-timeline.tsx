"use client";

import { useEffect, useRef, useState } from "react";
import { day } from "@/content/site";
import { cn } from "@/lib/utils";
import entrance from "@/assets/photos/entrance-lawn.webp";
import { SectionPhoto } from "@/components/site/section-photo";

/**
 * The page's moment: a large clock pinned on the left that changes as each
 * part of the day scrolls past. Every step stays readable without it.
 */
export function DayTimeline() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const current = day[active];

  return (
    <section id="a-day-here" data-tone="dark" aria-labelledby="day-title" className="section on-photo">
      <SectionPhoto src={entrance} position="50% 60%" />
      <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+48px)]">
            <p className="eyebrow text-navy">A day here</p>
            <h2 id="day-title" className="h2 mt-4">
              What their day actually looks like.
            </h2>
            <p className="lede mt-6 max-w-md">The same routine for every guest, kept the way you keep it at home.</p>
            <div className="mt-10 hidden lg:block" aria-hidden>
              <div className="relative h-[11rem] overflow-hidden">
                {/* Keyed so only the current time is in the DOM; it slides up once on each change. */}
                <span
                  key={current.time}
                  className="clock-in absolute inset-0 font-display text-[10rem] leading-none font-medium tracking-[-0.04em] text-navy"
                >
                  {current.time}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-sun-deep" />
                <span className="text-[15px] font-semibold text-ink">{current.title}</span>
              </div>
              <div className="mt-6 flex gap-1.5">
                {day.map((d, i) => (
                  <span
                    key={d.time}
                    className={cn("h-1 flex-1 rounded-full transition-colors duration-500", i <= active ? "bg-navy" : "bg-line")}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <ol className="lg:col-span-7">
          {day.map((d, i) => (
            <li
              key={d.time}
              ref={(el) => {
                refs.current[i] = el;
              }}
              data-index={i}
              className={cn(
                "grid grid-cols-[4.5rem_1fr] gap-5 border-t border-line py-8 transition-opacity duration-500 sm:grid-cols-[6rem_1fr] lg:min-h-[34vh] lg:grid-cols-1 lg:py-12",
                i === active ? "lg:opacity-100" : "lg:opacity-40",
              )}
            >
              <span className="font-display text-[26px] leading-none font-medium text-navy lg:hidden">{d.time}</span>
              <div>
                <h3 className="text-[clamp(1.5rem,2.4vw,2.1rem)] leading-tight font-medium text-navy-deep">{d.title}</h3>
                <p className="mt-3 max-w-lg text-[17px] leading-relaxed text-muted-ink">{d.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
