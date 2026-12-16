import Image from "next/image";
import { ArrowDown, Star } from "lucide-react";
import pool from "@/assets/photos/pool-and-lawn.webp";
import { business } from "@/content/site";
import { PawTrail } from "@/components/motion/paw-trail";

/**
 * Full-bleed hero: the pool and lawn fill the screen, the headline sits on it.
 * On scroll the photo pulls in to a rounded card (motion.tsx, data-hero-photo).
 */
export function Hero() {
  return (
    <section
      id="top"
      data-tone="dark"
      aria-labelledby="hero-title"
      className="relative h-[100svh] min-h-[600px] overflow-hidden bg-navy-deep text-white"
    >
      <div data-hero-photo className="absolute inset-0 overflow-hidden">
        <Image
          src={pool}
          alt="Two dogs on the green lawn beside the dog pool at Risho's Paw Lounge"
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="object-cover object-[62%_50%] lg:object-[50%_55%]"
        />
        {/* Shade: dark at the foot for the headline, a little at the top for the nav. */}
        <div
          className="absolute inset-0 bg-[linear-gradient(to_top,rgb(18_28_74/0.92)_0%,rgb(18_28_74/0.55)_38%,rgb(18_28_74/0)_62%),linear-gradient(to_bottom,rgb(18_28_74/0.45)_0%,rgb(18_28_74/0)_18%)] lg:bg-[linear-gradient(to_top,rgb(18_28_74/0.9)_0%,rgb(18_28_74/0.35)_45%,rgb(18_28_74/0)_65%),linear-gradient(to_right,rgb(18_28_74/0.55)_0%,rgb(18_28_74/0)_55%),linear-gradient(to_bottom,rgb(18_28_74/0.45)_0%,rgb(18_28_74/0)_18%)]"
          aria-hidden
        />
      </div>
      <PawTrail targetId="top" />

      <div className="wrap relative z-[2] flex h-full flex-col justify-end pb-10 lg:pb-14">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <a
              data-hero-in="1"
              href={business.googleReviewsUrl}
              target="_blank"
              rel="noopener"
              className="group inline-flex min-h-11 items-center gap-2 text-[14px] font-medium text-white/90"
            >
              <span className="flex gap-0.5 text-sun" aria-hidden>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="size-4 fill-current transition-transform duration-300 group-hover:-translate-y-0.5"
                    style={{ transitionDelay: `${i * 40}ms` }}
                  />
                ))}
              </span>
              <span className="link-draw">
                {business.rating.value.toFixed(1)} on Google · {business.rating.count} reviews
              </span>
            </a>

            <h1
              id="hero-title"
              data-hero-title
              className="mt-2 text-[clamp(2.6rem,6.4vw,6rem)] leading-[0.95] font-medium tracking-[-0.015em] [text-wrap:balance]"
            >
              Pet boarding in Kengeri with a pool, a lawn and <em className="shimmer italic">a vet on site.</em>
            </h1>
          </div>

          <div className="lg:col-span-4 lg:pb-2">
            <p data-hero-in="2" className="max-w-[26rem] text-[16.5px] leading-relaxed text-white/85">
              Days on the grass and in the water, nights in a suite of their own, never a cage. Our vet,{" "}
              {business.vet}, is here 24/7. The visit is free.
            </p>
            <div data-hero-in="3" className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a href="#book" data-magnetic className="btn btn-sun px-7 text-[16px]">
                Book a free visit
              </a>
              <a href="#why" data-magnetic className="btn btn-glass">
                Look around
                <ArrowDown className="size-4" aria-hidden />
              </a>
            </div>
          </div>
        </div>

        <dl
          data-hero-in="4"
          className="mt-8 hidden grid-cols-3 gap-6 border-t border-white/20 pt-5 sm:grid lg:mt-12"
        >
          {[
            ["24/7", "vet on site"],
            ["Pool", "and a big lawn"],
            ["Dogs & cats", "in separate spaces"],
          ].map(([k, v]) => (
            <div key={v} className="flex items-baseline gap-3">
              <dt className="sr-only">{v}</dt>
              <dd className="font-display text-[clamp(1.2rem,2vw,1.6rem)] leading-tight text-white">{k}</dd>
              <dd className="text-[13.5px] text-white/70">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
