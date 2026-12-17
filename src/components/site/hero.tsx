import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  PawPrint,
  Star,
  Stethoscope,
  Waves,
} from "lucide-react";
import pool from "@/assets/photos/pool-and-lawn.webp";
import vet from "@/assets/photos/vet-dr-poornima.webp";
import { business } from "@/content/site";
import { PawTrail } from "@/components/motion/paw-trail";

/**
 * Full-bleed hero: the pool and lawn fill the screen, the headline sits on it.
 */
export function Hero() {
  return (
    <section
      id="top"
      data-tone="dark"
      aria-labelledby="hero-title"
      className="relative h-[100svh] min-h-[600px] overflow-hidden bg-[#0b0d12] text-white"
    >
      <div data-hero-photo className="absolute inset-0 overflow-hidden">
        <Image
          src={pool}
          alt="Two dogs on the green lawn beside the dog pool at Risho's Paw Lounge"
          fill
          priority
          quality={90}
          placeholder="blur"
          sizes="100vw"
          className="object-cover object-[30%_60%] lg:object-[50%_60%]"
        />
        {/* Shade: dark at the foot for the headline, a little at the top for the nav. */}
        <div
          className="absolute inset-0 bg-[linear-gradient(to_top,rgb(8_10_14/0.92)_0%,rgb(8_10_14/0.55)_38%,rgb(8_10_14/0)_62%),linear-gradient(to_bottom,rgb(8_10_14/0.45)_0%,rgb(8_10_14/0)_18%)] lg:bg-[linear-gradient(to_top,rgb(8_10_14/0.9)_0%,rgb(8_10_14/0.35)_45%,rgb(8_10_14/0)_65%),linear-gradient(to_right,rgb(8_10_14/0.55)_0%,rgb(8_10_14/0)_55%),linear-gradient(to_bottom,rgb(8_10_14/0.45)_0%,rgb(8_10_14/0)_18%)]"
          aria-hidden
        />
      </div>
      <PawTrail targetId="top" />

      {/* Dr Poornima, our vet, invites parents to Know your pet (breed guides) */}
      <Link
        href="/know-your-pet"
        data-hero-in="2"
        aria-label={`Know your pet, with ${business.vet}, our vet`}
        className="group absolute top-[calc(var(--header-h)+1rem)] right-[max(var(--gutter),calc((100%-var(--wrap))/2))] z-[3] flex items-center gap-3 lg:top-[calc(var(--header-h)+2.5rem)]"
      >
        <span className="relative order-2 size-[68px] shrink-0 lg:size-[92px]">
          <span
            className="absolute -inset-1.5 rounded-full bg-sun/30 blur-md transition-opacity duration-300 group-hover:opacity-100 lg:opacity-70"
            aria-hidden
          />
          <Image
            src={vet}
            alt=""
            fill
            quality={95}
            sizes="(min-width: 1024px) 184px, 136px"
            className="rounded-full object-cover object-[50%_18%] ring-[3px] ring-sun transition-transform duration-300 group-hover:scale-[1.04]"
          />
          <span
            className="absolute right-0.5 bottom-0.5 size-4 rounded-full bg-emerald-400 ring-[3px] ring-[#0b0d12] lg:right-1.5 lg:bottom-1.5"
            aria-hidden
          />
        </span>
        <span className="relative order-1 rounded-2xl rounded-br-md bg-white px-4 py-2.5 text-navy shadow-[0_12px_40px_rgb(0_0_0/0.35)] transition-transform duration-300 group-hover:-translate-y-0.5 lg:px-5 lg:py-3.5">
          <span className="block font-display text-[17px] leading-tight font-semibold lg:text-[22px]">
            Know your pet
          </span>
          <span className="mt-0.5 flex items-center gap-1 text-[12.5px] text-navy/70 lg:text-[14px]">
            with {business.vet}
            <ArrowRight
              className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden
            />
          </span>
          <span
            className="absolute top-1/2 -right-1.5 size-3 -translate-y-1/2 rotate-45 bg-white"
            aria-hidden
          />
        </span>
      </Link>

      <div className="wrap relative z-[2] flex h-full flex-col justify-end pb-8 lg:pb-12">
        <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7 xl:col-span-8">
            <a
              data-hero-in="1"
              href={business.googleReviewsUrl}
              target="_blank"
              rel="noopener"
              className="group inline-flex min-h-11 items-center gap-2.5 rounded-full bg-white/10 py-1.5 pr-4 pl-1.5 text-[13.5px] font-medium text-white ring-1 ring-white/20 backdrop-blur-md transition-colors hover:bg-white/15"
            >
              <span
                className="flex size-8 items-center justify-center rounded-full bg-white"
                aria-hidden
              >
                <svg viewBox="0 0 24 24" className="size-4">
                  <path
                    fill="#4285F4"
                    d="M23.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.4 3.62v3h3.87c2.27-2.09 3.58-5.17 3.58-8.65Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.96-1.07 7.95-2.9l-3.87-3c-1.08.72-2.45 1.15-4.08 1.15-3.13 0-5.79-2.11-6.74-4.96h-4v3.1A12 12 0 0 0 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.26 14.29a7.2 7.2 0 0 1 0-4.58v-3.1h-4a12 12 0 0 0 0 10.78l4-3.1Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43A11.97 11.97 0 0 0 1.26 6.61l4 3.1C6.21 6.86 8.87 4.75 12 4.75Z"
                  />
                </svg>
              </span>
              <span className="flex gap-0.5 text-sun" aria-hidden>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="size-3.5 fill-current transition-transform duration-300 group-hover:-translate-y-0.5"
                    strokeWidth={0}
                    style={{ transitionDelay: `${i * 40}ms` }}
                  />
                ))}
              </span>
              <span>
                <b className="font-semibold">
                  {business.rating.value.toFixed(1)}
                </b>{" "}
                from {business.rating.count} Google reviews
              </span>
            </a>

            <h1
              id="hero-title"
              data-hero-title
              className="mt-5 text-[clamp(2.5rem,5.6vw,5.4rem)] leading-[0.98] font-medium tracking-[-0.02em] [text-wrap:balance] [text-shadow:0_2px_30px_rgb(0_0_0/0.25)]"
            >
              Pet boarding in Kengeri with a pool, a lawn and{" "}
              <em className="shimmer italic">a vet on site.</em>
            </h1>
          </div>

          {/* The offer, on frosted glass */}
          <div className="lg:col-span-5 xl:col-span-4">
            <div
              data-hero-in="2"
              className="rounded-[26px] bg-[rgb(10_14_30/0.42)] p-5 ring-1 ring-white/15 backdrop-blur-md sm:p-6"
            >
              <div className="flex items-center gap-3">
                <span className="relative size-12 shrink-0">
                  <Image
                    src={vet}
                    alt=""
                    fill
                    sizes="48px"
                    className="rounded-full object-cover object-top ring-2 ring-sun"
                  />
                  <span
                    className="absolute -right-0.5 -bottom-0.5 size-3.5 rounded-full bg-emerald-400 ring-2 ring-[#151b33]"
                    aria-hidden
                  />
                </span>
                <div className="leading-tight">
                  <p className="text-[15px] font-semibold">{business.vet}</p>
                  <p className="text-[13px] text-white/70">
                    Our vet, on site 24/7
                  </p>
                </div>
              </div>
              <p className="mt-4 text-[15.5px] leading-relaxed text-white/85">
                Days on the grass and in the water, nights in a suite of their
                own, never a cage. The visit is free.
              </p>
              <div
                data-hero-in="3"
                className="mt-5 flex flex-col gap-3 sm:flex-row"
              >
                <a
                  href="#book"
                  data-magnetic
                  className="btn btn-sun flex-1 justify-center px-6 text-[16px]"
                >
                  Book a free visit
                </a>
                <a
                  href="#why"
                  data-magnetic
                  className="btn btn-glass hidden justify-center sm:inline-flex"
                >
                  Look around
                  <ArrowDown className="size-4" aria-hidden />
                </a>
              </div>
            </div>
          </div>
        </div>

        <dl
          data-hero-in="4"
          className="mt-6 hidden grid-cols-3 gap-3 sm:grid lg:mt-8"
        >
          {(
            [
              [Stethoscope, "24/7", "vet on site"],
              [Waves, "Pool", "and a dedicated play area"],
              [PawPrint, "Dogs & cats", "in separate spaces"],
            ] as const
          ).map(([Icon, k, v]) => (
            <div
              key={v}
              className="flex items-center gap-3 rounded-2xl bg-white/[0.07] px-4 py-3 ring-1 ring-white/12 backdrop-blur-md"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sun text-navy-deep">
                <Icon className="size-[18px]" aria-hidden />
              </span>
              <dt className="sr-only">{v}</dt>
              <dd className="font-display text-[clamp(1.1rem,1.6vw,1.4rem)] leading-tight text-white">
                {k}
              </dd>
              <dd className="text-[13.5px] text-white/70">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
