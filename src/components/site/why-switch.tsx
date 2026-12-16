"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Check, Minus } from "lucide-react";
import playYard from "@/assets/photos/play-yard-mural.webp";
import { business } from "@/content/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const rows = [
  ["Eight hours by the door, waiting", "Lawn, pool and play yard from morning till dinner"],
  ["Two quick walks around the block", "People with them all day, not a camera"],
  ["Bored, so the sofa pays for it", "Tired and happy by the time you collect them"],
  ["You worry all day at work", "Photos on your WhatsApp every day"],
] as const;

/**
 * "Why pet parents switch": the section holds on desktop while each row flips from a day
 * home alone to a day at Risho's, the toggle slides across and the count runs to 4.
 * Phones flip each row as it crosses the screen. Without motion, the Risho's side shows,
 * with the home-alone line kept small and struck through.
 */
export function WhySwitch() {
  const root = useRef<HTMLElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const q = gsap.utils.selector(root);
      const items = q<HTMLElement>("[data-row]");

      // Put each row back on its home-alone face.
      const toHome = () => {
        items.forEach((row) => {
          gsap.set(row.querySelector("[data-bg]"), { scaleX: 0 });
          gsap.set(row.querySelector("[data-home]"), { yPercent: 0, opacity: 1 });
          gsap.set(row.querySelector("[data-here]"), { yPercent: 105, opacity: 0 });
        });
      };
      const flip = (row: HTMLElement) =>
        gsap
          .timeline()
          .to(row.querySelector("[data-bg]"), { scaleX: 1, ease: "power3.inOut", duration: 1 }, 0)
          .to(row.querySelector("[data-home]"), { yPercent: -105, opacity: 0, ease: "power3.in", duration: 0.5 }, 0.1)
          .to(row.querySelector("[data-here]"), { yPercent: 0, opacity: 1, ease: "power3.out", duration: 0.6 }, 0.45);

      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 1024px)", () => {
        toHome();
        const knob = q("[data-knob]")[0];
        const track = q("[data-track]")[0] as HTMLElement;
        const travel = () => track.offsetWidth - knob.offsetWidth - 8;

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=220%",
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
          // Follow the eased animation, not the raw scroll, so the count matches the rows.
          onUpdate: () => {
            const done = items.filter((row) => Number(gsap.getProperty(row.querySelector("[data-bg]"), "scaleX")) > 0.6).length;
            if (count.current) count.current.textContent = String(done);
            track.dataset.on = done >= rows.length / 2 ? "here" : "home";
          },
        });
        items.forEach((row, i) => tl.add(flip(row), i * 1.1));
        tl.to(knob, { x: travel, duration: tl.duration(), ease: "none" }, 0);
        tl.fromTo(q("[data-photo] img"), { scale: 1.2 }, { scale: 1, duration: tl.duration() }, 0);
      });

      mm.add("(prefers-reduced-motion: no-preference) and (max-width: 1023px)", () => {
        toHome();
        items.forEach((row) => {
          const t = flip(row);
          t.pause();
          ScrollTrigger.create({
            trigger: row,
            start: "top 78%",
            end: "top 48%",
            scrub: 0.5,
            animation: t,
          });
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  const [last, ...firstReversed] = [...business.nearbySocieties].reverse();
  const societies = `${firstReversed.reverse().join(", ")} and ${last}`;

  return (
    <section
      ref={root}
      id="why"
      aria-labelledby="why-title"
      className="relative flex items-center bg-cream py-24 lg:min-h-[100svh] lg:py-0 lg:pt-20"
    >
      <div className="wrap grid w-full items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow text-navy">Why pet parents switch</p>
          <h2 id="why-title" data-split className="h2 mt-4">
            Your flat is small. Our lawn isn&apos;t.
          </h2>
          <p className="lede mt-6">
            Apartment dogs get a lift, a corridor and two short walks. Ours get a lawn, a pool and friends to
            play with, a short drive from {societies}.
          </p>

          {/* The switch itself: slides from home to Risho's as the rows flip. */}
          <div className="mt-8 hidden items-center gap-6 lg:flex" aria-hidden>
            <div
              data-track
              data-on="home"
              className="group relative flex h-14 w-[300px] items-center rounded-full bg-sand p-1 ring-1 ring-line"
            >
              <span
                data-knob
                className="absolute top-1 left-1 h-12 w-[146px] rounded-full bg-navy shadow-[0_8px_20px_-8px_rgb(18_28_74/0.6)]"
              />
              <span className="relative z-[1] flex-1 text-center text-[14px] font-semibold text-white transition-colors duration-300 group-data-[on=here]:text-muted-ink">
                Home alone
              </span>
              <span className="relative z-[1] flex-1 text-center text-[14px] font-semibold text-muted-ink transition-colors duration-300 group-data-[on=here]:text-sun">
                At Risho&apos;s
              </span>
            </div>
            <p className="font-display text-navy-deep">
              <span ref={count} className="text-[44px] leading-none font-medium tabular-nums">
                0
              </span>
              <span className="text-[22px] text-muted-ink"> / {rows.length}</span>
            </p>
          </div>

          <div
            data-photo
            className="photo-frame mt-10 aspect-[16/9] lg:aspect-[16/8] [@media(min-width:1024px)_and_(max-height:860px)]:hidden"
          >
            <Image
              src={playYard}
              alt="The covered play yard with an agility ramp and a mural that reads Play. Run. Wag. Repeat."
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 38vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <ol className="grid gap-3">
            {rows.map(([home, here], i) => (
              <li
                key={home}
                data-row
                className="relative h-[112px] overflow-hidden rounded-2xl bg-paper ring-1 ring-line sm:h-[104px]"
              >
                <span data-bg className="absolute inset-0 origin-left bg-navy" aria-hidden />

                <div
                  data-home
                  className="absolute inset-0 flex items-center gap-4 px-6 opacity-0 sm:px-8"
                  aria-hidden
                >
                  <span className="font-display text-[15px] text-muted-ink/70 tabular-nums">0{i + 1}</span>
                  <Minus className="size-4 shrink-0 text-muted-ink/60" />
                  <span className="text-[16.5px] leading-snug text-muted-ink sm:text-[18px]">{home}</span>
                  <span className="ml-auto hidden text-[12px] font-semibold tracking-[0.14em] text-muted-ink/70 uppercase sm:block">
                    Home alone
                  </span>
                </div>

                <div data-here className="absolute inset-0 flex items-center gap-4 px-6 sm:px-8">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sun text-navy-deep">
                    <Check className="size-[18px]" strokeWidth={3} aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] text-white/55 line-through decoration-white/40">
                      <span className="sr-only">Instead of: </span>
                      {home}
                    </span>
                    <span className="mt-0.5 block text-[16.5px] leading-snug font-medium text-white sm:text-[18px]">
                      {here}
                    </span>
                  </span>
                </div>
              </li>
            ))}
          </ol>
          <a href="#book" data-magnetic className="btn btn-navy mt-8">
            Book a free visit
          </a>
        </div>
      </div>
    </section>
  );
}
