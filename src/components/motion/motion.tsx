"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { READY_EVENT } from "./loader";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const $$ = <T extends Element = HTMLElement>(sel: string) => gsap.utils.toArray<T>(sel);

/**
 * The page's motion layer. Components only tag elements with data attributes:
 *
 *   data-hero-in="n"   hero entrance, in order n, after the loader
 *   data-hero-title    hero h1, split into masked words
 *   data-hero-photo    hero photo frame: full-bleed on load, frames itself on scroll
 *   data-split         heading: lines rise out of a mask on enter
 *   data-light         paragraph: words light up as it scrolls through
 *   data-clip          photo frame: wipes up from the bottom, photo settles from 1.3x
 *   data-rise          container: its direct children rise in, staggered
 *   data-pop="deg"     photo pops in like a polaroid, landing at deg rotation
 *   data-parallax="n"  img drifts n% against the scroll
 *   data-line          border/rule draws from the left
 *   data-count="5.0"   number counts up on enter
 *   data-magnetic      button leans toward the pointer
 *   data-giant         footer wordmark: letters rise one by one
 *
 * Everything sits behind prefers-reduced-motion: with it on, nothing moves and all is visible.
 */
export function Motion() {
  useGSAP(() => {
    const html = document.documentElement;
    html.classList.add("m-live");
    const mm = gsap.matchMedia();

    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 1024px)",
        fine: "(pointer: fine)",
      },
      (ctx) => {
        const { motion, desktop, fine } = ctx.conditions as Record<string, boolean>;
        if (!motion) {
          gsap.set("[data-hero-in], [data-hero-title], [data-hero-photo]", { opacity: 1, clearProps: "transform" });
          return;
        }

        /* ---------- Hero entrance, after the loader ---------- */
        const heroTitle = document.querySelector<HTMLElement>("[data-hero-title]");
        const heroPhoto = document.querySelector<HTMLElement>("[data-hero-photo]");
        const heroBits = $$("[data-hero-in]").sort(
          (a, b) => Number(a.dataset.heroIn) - Number(b.dataset.heroIn),
        );
        const intro = gsap.timeline({ paused: true });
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
        /* ---------- Hero scroll-out: the photo frames itself and zooms ----------
           The photo is full-bleed from the first frame (no opening animation, by the owner's
           call); the explicit start keeps it full-bleed whenever the page sits at the top. */
        if (heroPhoto) {
          const img = heroPhoto.querySelector("img");
          gsap
            .timeline({ scrollTrigger: { trigger: "#top", start: "top top", end: "bottom top", scrub: 0.4 } })
            .fromTo(
              heroPhoto,
              { clipPath: "inset(0% 0% 0% 0% round 0px)" },
              {
                clipPath: desktop ? "inset(7% 5% 14% 5% round 28px)" : "inset(5% 4% 14% 4% round 20px)",
                ease: "none",
                immediateRender: false,
              },
              0,
            )
            .fromTo(img, { scale: 1 }, { scale: 1.18, ease: "none", immediateRender: false }, 0)
            .fromTo("#top .wrap", { yPercent: 0, opacity: 1 }, { yPercent: -18, opacity: 0, ease: "none", immediateRender: false }, 0);
        }

        const play = () => intro.play();
        if (window.__rplReady) play();
        else window.addEventListener(READY_EVENT, play, { once: true });

        /* ---------- Headings: lines rise out of a mask ---------- */
        $$("[data-split]").forEach((el) => {
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 110,
                rotate: 2,
                duration: 1.2,
                stagger: 0.1,
                ease: "expo.out",
                scrollTrigger: { trigger: el, start: "top 86%", once: true },
              }),
          });
        });

        /* ---------- Paragraphs: words light up with the scroll ---------- */
        $$("[data-light]").forEach((el) => {
          const split = SplitText.create(el, { type: "words" });
          gsap.fromTo(
            split.words,
            { opacity: 0.16 },
            {
              opacity: 1,
              stagger: 0.08,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: 0.6 },
            },
          );
        });

        /* ---------- Photos: wipe up, settle from 1.3x ---------- */
        ScrollTrigger.batch("[data-clip]", {
          start: "top 88%",
          once: true,
          onEnter: (batch) => {
            gsap.fromTo(
              batch,
              { clipPath: "inset(100% 0% 0% 0%)", y: 50 },
              { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 1.4, stagger: 0.12, ease: "expo.out" },
            );
            gsap.fromTo(
              batch.map((b) => (b as HTMLElement).querySelector("img")),
              { scale: 1.3 },
              { scale: 1, duration: 1.8, stagger: 0.12, ease: "expo.out", clearProps: "transform" },
            );
          },
        });
        gsap.set("[data-clip]", { clipPath: "inset(100% 0% 0% 0%)" });

        /* ---------- Groups: children rise in ---------- */
        $$("[data-rise]").forEach((el) => {
          gsap.from(el.children, {
            y: 48,
            opacity: 0,
            duration: 1.05,
            stagger: 0.09,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          });
        });

        /* ---------- Polaroid pop ---------- */
        $$("[data-pop]").forEach((el) => {
          const deg = Number(el.dataset.pop || 0);
          gsap.fromTo(
            el,
            { scale: 0.4, rotate: deg * 4, y: 80, opacity: 0 },
            {
              scale: 1,
              rotate: deg,
              y: 0,
              opacity: 1,
              duration: 1.3,
              ease: "back.out(1.5)",
              scrollTrigger: { trigger: el, start: "top 90%", once: true },
            },
          );
        });

        /* ---------- Parallax ---------- */
        $$("[data-parallax]").forEach((el) => {
          const n = Number(el.dataset.parallax || 8);
          gsap.fromTo(
            el,
            { yPercent: -n },
            {
              yPercent: n,
              ease: "none",
              scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });

        /* ---------- Rules draw in ---------- */
        $$("[data-line]").forEach((el) => {
          gsap.fromTo(
            el,
            { "--line": 0 },
            { "--line": 1, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } },
          );
        });

        /* ---------- Count-ups ---------- */
        $$("[data-count]").forEach((el) => {
          const end = parseFloat(el.dataset.count!);
          const decimals = (el.dataset.count!.split(".")[1] ?? "").length;
          const o = { v: 0 };
          gsap.to(o, {
            v: end,
            duration: 1.6,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
            onUpdate: () => {
              el.textContent = o.v.toFixed(decimals);
            },
          });
        });

        /* ---------- Footer wordmark ---------- */
        $$("[data-giant]").forEach((el) => {
          const split = SplitText.create(el, { type: "chars", mask: "chars" });
          gsap.from(split.chars, {
            yPercent: 100,
            duration: 1.4,
            stagger: 0.05,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 95%", once: true },
          });
        });

        /* ---------- Nav hides on the way down, returns on the way up ---------- */
        const header = document.querySelector<HTMLElement>("[data-nav]");
        if (header) {
          const show = gsap.quickTo(header, "yPercent", { duration: 0.45, ease: "power3.out" });
          ScrollTrigger.create({
            start: 0,
            end: "max",
            onUpdate: (self) => {
              if (self.scroll() < 400 || self.direction === -1) show(0);
              else show(-110);
            },
          });
        }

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

        // Fonts change line breaks: re-measure once they're in.
        document.fonts?.ready.then(() => ScrollTrigger.refresh());
      },
    );

    return () => mm.revert();
  });

  return null;
}
