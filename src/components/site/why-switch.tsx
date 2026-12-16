"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Check, Minus } from "lucide-react";
import playYard from "@/assets/photos/play-yard-mural.webp";
import { business } from "@/content/site";
import sideLawn from "@/assets/photos/side-lawn-palms.webp";
import { SectionPhoto } from "@/components/site/section-photo";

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
type Side = "home" | "here";

export function WhySwitch() {
  const root = useRef<HTMLElement>(null);
  // Set by whichever layout is live: moves the section to one side when a toggle is pressed.
  const go = useRef<(side: Side) => void>(() => {});
  // The tapping-hand hint shows until the visitor has used the toggle once.
  const [touched, setTouched] = useState(false);
  const pick = (side: Side) => {
    setTouched(true);
    go.current(side);
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const q = gsap.utils.selector(root);
      const items = q<HTMLElement>("[data-row]");
      const tracks = q<HTMLElement>("[data-track]");
      const tallies = q<HTMLElement>("[data-tally]");

      // Count the rows that have flipped, and point both toggles at the side most rows show.
      const sync = () => {
        const done = items.filter((row) => Number(gsap.getProperty(row.querySelector("[data-bg]"), "scaleX")) > 0.6).length;
        tallies.forEach((t) => (t.textContent = String(done)));
        const on: Side = done >= rows.length / 2 ? "here" : "home";
        tracks.forEach((t) => {
          t.dataset.on = on;
          t.querySelectorAll<HTMLButtonElement>("[data-side]").forEach((b) =>
            b.setAttribute("aria-pressed", String(b.dataset.side === on)),
          );
        });
      };

      // Put each row back on its home-alone face.
      const toHome = () => {
        items.forEach((row) => {
          gsap.set(row.querySelector("[data-bg]"), { scaleX: 0 });
          gsap.set(row.querySelector("[data-home]"), { yPercent: 0, opacity: 1 });
          gsap.set(row.querySelector("[data-here]"), { yPercent: 105, opacity: 0 });
        });
        sync();
      };
      const flip = (row: HTMLElement) =>
        gsap
          .timeline()
          .to(row.querySelector("[data-bg]"), { scaleX: 1, ease: "power3.inOut", duration: 1 }, 0)
          .to(row.querySelector("[data-home]"), { yPercent: -105, opacity: 0, ease: "power3.in", duration: 0.5 }, 0.1)
          .to(row.querySelector("[data-here]"), { yPercent: 0, opacity: 1, ease: "power3.out", duration: 0.6 }, 0.45);

      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 1024px)", () => {
        toHome();
        const knob = q("[data-variant=wide] [data-knob]")[0] as HTMLElement;
        const track = q("[data-variant=wide]")[0] as HTMLElement;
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
          onUpdate: sync,
        });
        items.forEach((row, i) => tl.add(flip(row), i * 1.1));
        tl.to(knob, { x: travel, duration: tl.duration(), ease: "none" }, 0);
        tl.fromTo(q("[data-photo] img"), { scale: 1.2 }, { scale: 1, duration: tl.duration() }, 0);

        // A press scrolls through the held section, so the rows flip exactly as they do on scroll.
        go.current = (side) => {
          const st = tl.scrollTrigger;
          if (!st) return;
          const top = side === "here" ? st.end : st.start;
          if (window.__lenis) window.__lenis.scrollTo(top, { duration: 1.8 });
          else window.scrollTo({ top, behavior: "smooth" });
        };
      });

      mm.add("(prefers-reduced-motion: no-preference) and (max-width: 1023px)", () => {
        toHome();
        const flips = items.map((row) => {
          const t = flip(row).pause();
          t.eventCallback("onUpdate", sync);
          return t;
        });
        const triggers = items.map((row, i) =>
          // Late on purpose: the toggle and its tapping hand get the screen first, and a row only
          // flips by itself once it has nearly scrolled past without a tap.
          ScrollTrigger.create({ trigger: row, start: "top 42%", end: "top 18%", scrub: 0.5, animation: flips[i] }),
        );

        // Once the visitor taps the toggle, it is theirs: the rows stop following the scroll.
        go.current = (side) => {
          triggers.forEach((st) => st.kill());
          flips.forEach((t, i) =>
            gsap.to(t, {
              progress: side === "here" ? 1 : 0,
              duration: 0.8,
              delay: (side === "here" ? i : flips.length - 1 - i) * 0.12,
              ease: "power2.inOut",
              overwrite: true,
            }),
          );
        };
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        // No scroll timeline here, so the wide knob is placed by hand.
        const knob = q("[data-variant=wide] [data-knob]")[0] as HTMLElement;
        const track = q("[data-variant=wide]")[0] as HTMLElement;
        const place = () =>
          gsap.set(knob, { x: track.dataset.on === "here" ? track.offsetWidth - knob.offsetWidth - 8 : 0 });
        sync();
        place();
        go.current = (side) => {
          items.forEach((row) => {
            gsap.set(row.querySelector("[data-bg]"), { scaleX: side === "here" ? 1 : 0 });
            gsap.set(row.querySelector("[data-home]"), { yPercent: 0, opacity: side === "here" ? 0 : 1 });
            gsap.set(row.querySelector("[data-here]"), { yPercent: 0, opacity: side === "here" ? 1 : 0 });
          });
          sync();
          place();
        };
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
      data-tone="dark"
      aria-labelledby="why-title"
      className="on-photo flex items-center py-24 lg:min-h-[100svh] lg:py-0 lg:pt-20"
    >
      <SectionPhoto src={sideLawn} position="50% 35%" />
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

          <Toggle variant="wide" hint={!touched} onPick={pick} className="mt-8 hidden lg:flex" />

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

/**
 * The home / Risho's switch. Two copies sit in the page (beside the heading on desktop, above the
 * rows on phones); the section's script keeps both in step. On desktop the knob is moved by the
 * scroll timeline, on phones by CSS from data-on.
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
              ? "w-[146px]"
              : "w-[116px] transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] group-data-[on=here]:translate-x-[116px]"
          }`}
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
