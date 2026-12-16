"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { business } from "@/content/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Facts only, all from src/content/site.ts or the brief. The navy band is the place,
// the sun band (just before booking) is why it is safe to book.
const FACTS = {
  navy: ["Pool", "Big lawn", "Covered play yard", "Kennel-hall suites", "Separate cat lounge", `${business.address.area}, ${business.address.city}`],
  sun: [
    `${business.rating.value.toFixed(1)} on Google`,
    `Vet on site 24/7, ${business.vet}`,
    `Behaviourist ${business.behaviourist}`,
    "Visits 24/7",
    "First visit free",
  ],
} as const;

/**
 * A slim band of facts that loops sideways, quickens with the scroll and turns round when
 * you scroll back up. Rests under reduced motion.
 */
export function Marquee({ tone = "navy" }: { tone?: "navy" | "sun" }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const loop = gsap.to(track.current, { xPercent: -50, duration: 60, ease: "none", repeat: -1 });
        let dir = 1;
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            dir = self.direction;
            const boost = Math.min(Math.abs(self.getVelocity()) / 400, 4);
            gsap.to(loop, { timeScale: dir * (1 + boost), duration: 0.25, overwrite: true });
            gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.25, ease: "power2.out" });
          },
        });
        return () => {
          st.kill();
          loop.kill();
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const sun = tone === "sun";
  const facts = FACTS[tone];
  const row = (
    <div className="flex shrink-0 items-center" aria-hidden>
      {[...facts, ...facts].map((f, i) => (
        <span key={i} className="flex items-center">
          <span
            className={`px-[clamp(1.25rem,2.6vw,2.25rem)] text-[13px] font-semibold tracking-[0.18em] whitespace-nowrap uppercase sm:text-[14px] ${
              sun ? "text-navy-deep" : "text-white/90"
            }`}
          >
            {f}
          </span>
          <span className={`size-1.5 shrink-0 rounded-full ${sun ? "bg-navy/45" : "bg-sun"}`} />
        </span>
      ))}
    </div>
  );

  return (
    <div
      ref={root}
      className={`overflow-hidden border-y py-5 sm:py-6 ${sun ? "border-navy/10 bg-sun" : "border-white/10 bg-navy"}`}
      data-tone={sun ? undefined : "dark"}
    >
      <p className="sr-only">{facts.join(". ")}.</p>
      <div ref={track} className="flex w-max will-change-transform">
        {row}
        {row}
      </div>
    </div>
  );
}
