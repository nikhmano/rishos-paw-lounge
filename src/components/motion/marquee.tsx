"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { PawPrint } from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const WORDS = ["Play", "Run", "Swim", "Wag", "Nap", "Repeat"];

/**
 * The wall mural, as a band: words loop sideways, speed up with the scroll
 * and turn round when you scroll back up. Rests under reduced motion.
 */
export function Marquee({ tone = "navy" }: { tone?: "navy" | "sun" }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const loop = gsap.to(track.current, { xPercent: -50, duration: 32, ease: "none", repeat: -1 });
        let dir = 1;
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            dir = self.direction;
            const boost = Math.min(Math.abs(self.getVelocity()) / 220, 6);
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
  const row = (
    <div className="flex shrink-0 items-center" aria-hidden>
      {[...WORDS, ...WORDS].map((w, i) => (
        <span key={i} className="flex items-center">
          <span
            className={`px-[clamp(1rem,2.5vw,2.25rem)] font-display text-[clamp(2.6rem,7vw,6.5rem)] leading-none font-medium italic ${
              i % 2 ? (sun ? "text-navy-deep" : "text-white") : sun ? "text-navy" : "text-sun"
            }`}
          >
            {w}.
          </span>
          <PawPrint className={`size-[clamp(1.5rem,3vw,2.5rem)] ${sun ? "text-navy/40" : "text-sun/60"}`} strokeWidth={2} />
        </span>
      ))}
    </div>
  );

  return (
    <div
      ref={root}
      className={`overflow-hidden py-[clamp(1.5rem,3.5vw,3rem)] ${sun ? "bg-sun" : "bg-navy"}`}
      role="presentation"
      data-tone={sun ? undefined : "dark"}
    >
      <p className="sr-only">Play. Run. Swim. Wag. Nap. Repeat.</p>
      <div ref={track} className="flex w-max will-change-transform">
        {row}
        {row}
      </div>
    </div>
  );
}
