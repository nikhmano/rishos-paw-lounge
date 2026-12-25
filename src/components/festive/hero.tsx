import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, Star } from "lucide-react";
import wide from "@/assets/photos/festive/pool-and-lawn-night.webp";
import tall from "@/assets/photos/festive/pool-lawn-portrait-night.webp";
// Free Unsplash licence: photo by Daniel J. Schwarz, unsplash.com/photos/XAfyShV-bAo
import collie from "@/assets/photos/hero-collie.webp";
import { StarLantern } from "@/components/festive/star-lantern";
import { PawTrail } from "@/components/motion/paw-trail";
import { business } from "@/content/site";

type Hung = { x: number; y: number; w: number; tone: "berry" | "gold" | "ivory" };

// Percent of each photo. Every star hangs from the string of bulbs lit into that photo
// (scripts/light-photos.mjs), so it stays on its string at any screen size.
const WIDE: Hung[] = [
  { x: 34.5, y: 16.6, w: 7.4, tone: "berry" },
  { x: 47, y: 15.6, w: 4.4, tone: "gold" },
  { x: 69.8, y: 19.8, w: 5.6, tone: "ivory" },
];
const TALL: Hung[] = [
  { x: 36, y: 25.6, w: 17, tone: "berry" },
  { x: 57, y: 23.2, w: 10.5, tone: "gold" },
];
const TWINKLES_WIDE = [[26.1, 11.6], [29.9, 14.5], [39, 17.6], [43.5, 17], [51, 11.6], [59.5, 14], [63, 17.2], [75, 19.5], [84.5, 16], [90, 13.6]];
const TWINKLES_TALL = [[25, 23.7], [32.5, 25.6], [47.5, 25.8], [62.5, 22.1], [77, 21], [85, 23.4]];

function Hangings({ stars, twinkles }: { stars: Hung[]; twinkles: number[][] }) {
  return (
    <>
      {twinkles.map(([x, y], i) => (
        <span key={i} className="twinkle absolute" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i * 0.9) % 4}s` }} />
      ))}
      {stars.map((s) => (
        <span key={s.x} className="absolute -translate-x-1/2" style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%` }}>
          <StarLantern tone={s.tone} className="w-full" />
        </span>
      ))}
    </>
  );
}

/** The lounge's own lawn after dark, strung with lights and paper stars. */
export function FestiveHero() {
  const common = { alt: "The lawn and dog pool at Risho's Paw Lounge after dark, with string lights along the walls and palms", sizes: "(min-width: 768px) 100vw, 190vw", quality: 90 };
  const { props: desktop } = getImageProps({ ...common, src: wide });
  const { props: phone } = getImageProps({ ...common, src: tall });

  return (
    <section id="top" data-tone="dark" aria-labelledby="hero-title" className="festive-hero relative h-[100svh] min-h-[640px] overflow-hidden bg-[#07120e] text-white">
      <div data-hero-photo className="absolute inset-0 overflow-hidden">
        <picture>
          <source media="(min-width: 768px)" srcSet={desktop.srcSet} sizes={desktop.sizes} />
          {/* eslint-disable-next-line jsx-a11y/alt-text -- art-directed through getImageProps */}
          <img {...phone} loading="eager" fetchPriority="high" className="cover-box" />
        </picture>
        <div className="cover-box hidden md:block" aria-hidden>
          <Hangings stars={WIDE} twinkles={TWINKLES_WIDE} />
        </div>
        <div className="cover-box md:hidden" aria-hidden>
          <Hangings stars={TALL} twinkles={TWINKLES_TALL} />
        </div>
        <div className="hero-shade absolute inset-0" aria-hidden />
      </div>
      <PawTrail targetId="top" />

      <Link
        href="/know-your-pet"
        data-hero-in="2"
        aria-label="Know your pet: breed care guides"
        className="group absolute top-[calc(var(--header-h)+1rem)] right-[max(var(--gutter),calc((100%-var(--wrap))/2))] z-[3] flex items-center gap-3 rounded-full bg-[rgb(7_18_14/0.6)] py-1.5 pr-5 pl-1.5 text-white ring-1 ring-white/20 transition-colors hover:bg-[rgb(7_18_14/0.8)] lg:top-[calc(var(--header-h)+2.5rem)]"
      >
        <span className="relative size-11 shrink-0 overflow-hidden rounded-full ring-2 ring-sun">
          <Image src={collie} alt="" fill sizes="96px" className="object-cover" />
        </span>
        <span className="leading-tight">
          <span className="block font-display text-[17px]">Know your pet</span>
          <span className="mt-0.5 flex items-center gap-1 text-[12.5px] text-white/75">
            Breed care guides
            <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
          </span>
        </span>
      </Link>

      <div className="wrap relative z-[2] flex h-full flex-col justify-end pb-8 lg:pb-14">
        <div className="grid items-end gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <h1 id="hero-title">
              <span data-hero-in="1" className="block font-sans text-[16px] leading-snug font-medium tracking-normal text-white/90 sm:text-[19px]">
                Going away for New Year? Your pet can stay with us in {business.address.area}.
              </span>
              <span
                data-hero-title
                className="mt-3 block text-[clamp(2.9rem,6.9vw,6.6rem)] leading-[0.95] font-medium tracking-[-0.03em] [text-shadow:0_2px_30px_rgb(0_0_0/0.35)]"
              >
                You take the holiday. <em className="text-sun italic">They get the lawn.</em>
              </span>
            </h1>
            <a
              data-hero-in="2"
              href={business.googleReviewsUrl}
              target="_blank"
              rel="noopener"
              className="mt-5 inline-flex min-h-11 items-center gap-2.5 text-[15px] font-medium text-white lg:mt-7"
            >
              <span className="flex gap-0.5 text-sun" aria-hidden>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-current" strokeWidth={0} />
                ))}
              </span>
              <span className="link-draw">
                {business.rating.value.toFixed(1)} from {business.rating.count} Google reviews
              </span>
            </a>
          </div>

          <div data-hero-in="3" className="lg:col-span-4">
            <p className="text-[15.5px] leading-relaxed text-white/90 lg:text-[17px]">
              Days on the grass, nights in a suite of their own, never a cage. A vet on site 24/7.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 lg:mt-6">
              <a href="#nights" data-magnetic className="btn btn-sun flex-1 px-5">
                Pick your nights
                <ArrowDown className="size-4" aria-hidden />
              </a>
              <a href="#book" data-magnetic className="btn btn-ghost flex-1 px-5 text-white">
                Book a free visit
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
