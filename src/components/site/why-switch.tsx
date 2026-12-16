"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { Check, Minus } from "lucide-react";
import playYard from "@/assets/photos/play-yard-mural.webp";
import { business } from "@/content/site";
import sideLawn from "@/assets/photos/side-lawn-palms.webp";
import { SectionPhoto } from "@/components/site/section-photo";

gsap.registerPlugin(useGSAP);

const rows = [
  ["Eight hours by the door, waiting", "Lawn, pool and play yard from morning till dinner"],
  ["Two quick walks around the block", "People with them all day, not a camera"],
  ["Bored, so the sofa pays for it", "Tired and happy by the time you collect them"],
  ["You worry all day at work", "Photos on your WhatsApp every day"],
] as const;

type Side = "home" | "here";

/**
 * "Why pet parents switch": four rows that start on a day home alone. A tapping hand points
 * at "At Risho's"; a click flips the rows to a day here. Nothing moves with the scroll.
 * Without JavaScript the Risho's side shows, with the home-alone line small and struck through.
 */
export function WhySwitch() {
  const root = useRef<HTMLElement>(null);
  const go = useRef<(side: Side) => void>(() => {});
  // The tapping-hand hint shows until the visitor has used the toggle once.
  const [touched, setTouched] = useState(false);
  const pick = (side: Side) => {
    setTouched(true);
    go.current(side);
  };

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const items = q<HTMLElement>("[data-row]");
      const tracks = q<HTMLElement>("[data-track]");
      const tallies = q<HTMLElement>("[data-tally]");
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // The toggle answers the click at once; the count follows the rows as they flip.
      const setOn = (on: Side) =>
        tracks.forEach((t) => {
          t.dataset.on = on;
          t.querySelectorAll<HTMLButtonElement>("[data-side]").forEach((b) =>
            b.setAttribute("aria-pressed", String(b.dataset.side === on)),
          );
        });
      const sync = () => {
        const done = items.filter((row) => Number(gsap.getProperty(row.querySelector("[data-bg]"), "scaleX")) > 0.6).length;
        tallies.forEach((t) => (t.textContent = String(done)));
      };

      // Every row starts on its home-alone face.
      items.forEach((row) => {
        gsap.set(row.querySelector("[data-bg]"), { scaleX: 0 });
        gsap.set(row.querySelector("[data-home]"), { yPercent: 0, opacity: 1 });
        gsap.set(row.querySelector("[data-strike]"), { scaleX: 0 });
        gsap.set(row.querySelector("[data-here]"), { yPercent: 105, opacity: 0 });
      });
      setOn("home");
      sync();

      // Each row: a line scratches through the home-alone text, a beat, then the row turns navy
      // and the Risho's line comes up.
      const flips = items.map((row) =>
        gsap
          .timeline({ paused: true, onUpdate: sync })
          .to(row.querySelector("[data-strike]"), { scaleX: 1, ease: "power2.inOut", duration: 0.45 }, 0)
          .to(row.querySelector("[data-bg]"), { scaleX: 1, ease: "power3.inOut", duration: 0.7 }, 0.7)
          .to(row.querySelector("[data-home]"), { yPercent: -105, opacity: 0, ease: "power3.in", duration: 0.35 }, 0.75)
          .to(row.querySelector("[data-here]"), { yPercent: 0, opacity: 1, ease: "power3.out", duration: 0.5 }, 1),
      );
      let queued: gsap.core.Tween[] = [];

      go.current = (side) => {
        // The toggle moves first (its CSS slide is 0.3 s); the rows start once it has landed.
        setOn(side);
        queued.forEach((c) => c.kill());
        if (still) {
          flips.forEach((t) => t.progress(side === "here" ? 1 : 0));
          sync();
          return;
        }
        queued = flips.map((t, i) =>
          side === "here"
            ? gsap.delayedCall(0.35 + i * 0.18, () => void t.timeScale(1).play())
            : gsap.delayedCall(0.35 + (flips.length - 1 - i) * 0.1, () => void t.timeScale(1.6).reverse()),
        );
      };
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
      className="section on-photo"
    >
      <SectionPhoto src={sideLawn} position="50% 35%" />
      <div className="wrap grid w-full items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow text-navy">Why pet parents switch</p>
          <h2 id="why-title" className="h2 mt-4">
            Your flat is small. Our lawn isn&apos;t.
          </h2>
          <p className="lede mt-6">
            Apartment dogs get a lift, a corridor and two short walks. Ours get a lawn, a pool and friends to
            play with, a short drive from {societies}.
          </p>

          <Toggle variant="wide" hint={!touched} onPick={pick} className="mt-8 hidden lg:flex" />

          <div
            data-photo
            className="photo-frame mt-10 aspect-[16/9] lg:aspect-[16/8]"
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
          <Toggle variant="narrow" hint={!touched} onPick={pick} className="mb-6 flex lg:hidden" />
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
                  <span className="relative text-[16.5px] leading-snug text-muted-ink sm:text-[18px]">
                    {home}
                    <span
                      data-strike
                      className="absolute top-1/2 right-[-4px] left-[-4px] -mt-px h-[2px] origin-left rounded-full bg-navy-deep"
                    />
                  </span>
                  <span className="ml-auto hidden text-[12px] font-semibold tracking-[0.14em] text-muted-ink/70 uppercase sm:block">
                    Home alone
                  </span>
                </div>

                <div data-here className="absolute inset-0 flex items-center gap-4 px-6 sm:px-8">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sun text-navy-deep">
                    <Check className="size-[18px]" strokeWidth={3} aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] leading-[1.5] text-white/55">
                      <span className="sr-only">Instead of: </span>
                      <span className="strike-mid">{home}</span>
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

/**
 * The home / Risho's switch. Two copies sit in the page (beside the heading on desktop, above the
 * rows on phones); the section's script keeps both in step. The knob slides by CSS from
 * data-on.
 */
function Toggle({
  variant,
  hint,
  onPick,
  className,
}: {
  variant: "wide" | "narrow";
  hint: boolean;
  onPick: (side: Side) => void;
  className?: string;
}) {
  return (
    <div className={`items-center gap-5 sm:gap-6 ${className ?? ""}`}>
      <div
        data-track
        data-variant={variant}
        data-on="here"
        role="group"
        aria-label="Show a day"
        className={`group relative flex h-14 shrink-0 items-center rounded-full bg-sand p-1 ring-1 ring-line ${
          variant === "wide" ? "w-[300px]" : "w-[240px]"
        }`}
      >
        <span
          data-knob
          aria-hidden
          className={`absolute top-1 left-1 h-12 rounded-full bg-navy shadow-[0_8px_20px_-8px_rgb(18_28_74/0.6)] ${
            variant === "wide"
              ? "w-[146px] group-data-[on=here]:translate-x-[146px]"
              : "w-[116px] group-data-[on=here]:translate-x-[116px]"
          } transition-transform duration-300 ease-[cubic-bezier(0.3,0.7,0.2,1)]`}
        />
        {(
          [
            ["home", "Home alone"],
            ["here", "At Risho\u2019s"],
          ] as const
        ).map(([side, label]) => (
          <button
            key={side}
            type="button"
            data-side={side}
            aria-pressed={side === "here"}
            onClick={() => onPick(side)}
            className={`relative z-[1] h-12 flex-1 cursor-pointer rounded-full text-center text-[14px] font-semibold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
              side === "home"
                ? "text-white group-data-[on=here]:text-muted-ink group-data-[on=here]:hover:text-navy"
                : "text-muted-ink hover:text-navy group-data-[on=here]:text-sun group-data-[on=here]:hover:text-sun"
            }`}
          >
            {label}
          </button>
        ))}

        {/* A hand that keeps tapping "At Risho's" while the rows are still on home alone. */}
        {hint && (
          <span
            aria-hidden
            className="tap-hint pointer-events-none absolute top-[62%] left-[75%] z-[2] transition-opacity duration-300 group-data-[on=here]:opacity-0"
          >
            <span className="tap-hint-ring" />
            <svg className="tap-hint-hand" viewBox="0 0 24 24" width="34" height="34" fill="#fff" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 9.5V4a2 2 0 0 0-4 0v10" />
              <path d="M10 9a2 2 0 0 1 4 0v1" />
              <path d="M14 10a2 2 0 0 1 4 0v1" />
              <path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-6-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L6 14V4a2 2 0 0 1 4 0v5.5Z" />
            </svg>
          </span>
        )}
      </div>
      <p className="font-display whitespace-nowrap text-navy-deep">
        <span data-tally className="text-[40px] leading-none font-medium tabular-nums sm:text-[44px]">
          {rows.length}
        </span>
        <span className="text-[22px] text-muted-ink"> / {rows.length}</span>
      </p>
    </div>
  );
}
