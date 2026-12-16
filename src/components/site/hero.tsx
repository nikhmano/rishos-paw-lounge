import Image from "next/image";
import { ArrowDown, Star } from "lucide-react";
import pool from "@/assets/photos/pool-and-lawn.webp";
import { business } from "@/content/site";
import { PawTrail } from "@/components/motion/paw-trail";

export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative overflow-hidden bg-navy pt-[var(--header-h)] text-white lg:min-h-[100svh]"
    >
      <div className="aurora" aria-hidden>
        <span />
        <span />
        <span />
      </div>
      <PawTrail targetId="top" />

      <div className="wrap relative z-[2] grid items-center gap-8 pt-0 pb-12 lg:min-h-[calc(100svh-var(--header-h))] lg:grid-cols-12 lg:gap-12 lg:py-16">
        {/* Photo first on phones, so the pool and lawn are the first thing an ad click sees. */}
        <div className="-mx-[var(--gutter)] lg:order-2 lg:col-span-6 lg:mx-0">
          <div
            data-hero-photo
            className="photo-frame aspect-[4/3] rounded-none lg:aspect-[4/5] lg:rounded-[14px]"
          >
            <Image
              src={pool}
              alt="Two dogs on the green lawn beside the dog pool at Risho's Paw Lounge"
              fill
              priority
              placeholder="blur"
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="object-cover object-[30%_50%]"
            />
          </div>
        </div>

        <div className="lg:order-1 lg:col-span-6">
          <a
            data-hero-in="1"
            href={business.googleReviewsUrl}
            target="_blank"
            rel="noopener"
            className="group inline-flex min-h-11 items-center gap-2 text-[14px] font-medium text-white/85"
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
            className="mt-3 text-[clamp(2.5rem,6.2vw,5rem)] leading-[0.98] font-medium"
          >
            Pet boarding in Kengeri with a pool, a lawn and <em className="shimmer italic">a vet on site.</em>
          </h1>

          <p
            data-hero-in="2"
            className="mt-6 max-w-[34rem] text-[17px] leading-relaxed text-white/80 md:text-lg"
          >
            Dogs spend the day on the grass and in the water, and the night in a suite of their own, never a
            cage. Our vet, {business.vet}, is here 24/7. See it for yourself first: the visit is free.
          </p>

          <div data-hero-in="3" className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#book" data-magnetic className="btn btn-sun px-7 text-[16px]">
              Book a free visit
            </a>
            <a href="#the-place" data-magnetic className="btn btn-glass">
              See the place
              <ArrowDown className="size-4" aria-hidden />
            </a>
          </div>

          <dl
            data-hero-in="4"
            className="mt-10 grid max-w-[34rem] grid-cols-3 gap-4 border-t border-white/15 pt-6"
          >
            {[
              ["24/7", "vet on site"],
              ["Pool", "and a big lawn"],
              ["Dogs & cats", "in separate spaces"],
            ].map(([k, v]) => (
              <div key={v}>
                <dt className="sr-only">{v}</dt>
                <dd className="font-display text-[clamp(1.25rem,2.4vw,1.75rem)] leading-tight text-white">{k}</dd>
                <dd className="mt-1 text-[13px] text-white/65">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
