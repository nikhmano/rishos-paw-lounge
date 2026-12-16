"use client";

import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(SplitText, useGSAP);

const $$ = <T extends Element = HTMLElement>(sel: string) => gsap.utils.toArray<T>(sel);

/**
 * The page's motion layer. Components only tag elements with data attributes:
 *
 *   data-hero-in="n"   hero entrance, in order n, on load
 *   data-hero-title    hero h1, split into masked words
 *   data-hero-photo    hero photo frame: full-bleed, no motion (owner's call)
 *   data-magnetic      button leans toward the pointer
 *
 * Nothing moves with the scroll (owner's call): only the hero's entrance on load and the
 * magnetic buttons under a mouse. Behind prefers-reduced-motion nothing moves at all.
 */
export function Motion() {
  useGSAP(() => {
    const html = document.documentElement;
    html.classList.add("m-live");
    const mm = gsap.matchMedia();

    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        fine: "(pointer: fine)",
      },
      (ctx) => {
        const { motion, fine } = ctx.conditions as Record<string, boolean>;
        if (!motion) {
          gsap.set("[data-hero-in], [data-hero-title], [data-hero-photo]", { opacity: 1, clearProps: "transform" });
          return;
        }

        /* ---------- Hero entrance, on load ---------- */
        const heroTitle = document.querySelector<HTMLElement>("[data-hero-title]");
        const heroBits = $$("[data-hero-in]").sort(
          (a, b) => Number(a.dataset.heroIn) - Number(b.dataset.heroIn),
        );
        // Plays on its own as soon as it is built: nothing has to remember to start it.
        const intro = gsap.timeline();
        if (heroTitle) {
          gsap.set(heroTitle, { opacity: 1 });
          const split = SplitText.create(heroTitle, { type: "lines,words", mask: "lines" });
          intro.from(split.words, { yPercent: 115, rotate: 4, duration: 1.1, stagger: 0.045, ease: "expo.out" }, 0.1);
        }
        intro.fromTo(
          heroBits,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: "power3.out" },
          0.35,
        );
        /* ---------- Magnetic buttons (mouse only) ---------- */
        if (fine) {
          $$("[data-magnetic]").forEach((el) => {
            const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
            const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
            const move = (e: PointerEvent) => {
              const r = el.getBoundingClientRect();
              x((e.clientX - (r.left + r.width / 2)) * 0.28);
              y((e.clientY - (r.top + r.height / 2)) * 0.36);
            };
            const leave = () => {
              gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)" });
            };
            el.addEventListener("pointermove", move);
            el.addEventListener("pointerleave", leave);
          });
        }

      },
    );

    return () => mm.revert();
  });

  return null;
}
