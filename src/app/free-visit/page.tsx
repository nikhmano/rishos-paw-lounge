import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Check, MessageCircle, Phone, Star } from "lucide-react";
import { BookingForm } from "@/components/booking/booking-form";
import { Wordmark } from "@/components/site/header";
import { MobileBar } from "@/components/site/mobile-bar";
import { business, fullAddress, reviews, visitSteps, whatsappLink } from "@/content/site";
import pool from "@/assets/photos/pool-and-lawn.webp";
import kennel from "@/assets/photos/kennel-hall.webp";
import yard from "@/assets/photos/play-yard-mural.webp";
import palms from "@/assets/photos/side-lawn-palms.webp";
import vet from "@/assets/photos/vet-dr-poornima.webp";

/*
 * Site 2: the opt-in page for Meta ads. One job: book the free visit.
 * No navigation, nothing to wander off to. The form is on the first screen on every device.
 */

export const metadata: Metadata = {
  title: "Book a free visit | Risho's Paw Lounge, Kengeri",
  description:
    "See the pool, the lawn and the suites before you book. Free visit, any time of day, vet on site 24/7. Price list emailed when you book.",
  alternates: { canonical: "/free-visit" },
  robots: { index: false, follow: true },
};

const facts = [
  "Vet on site, day and night",
  "Pool and a big lawn on a farm",
  "Own suite at night, never a cage",
  "Cats in their own lounge",
];

const photos = [
  { src: pool, alt: "The dog pool beside the lawn" },
  { src: kennel, alt: "The skylit kennel hall with the suites" },
  { src: yard, alt: "The covered play yard with its painted wall" },
  { src: palms, alt: "The side lawn lined with palms" },
];

export default function FreeVisitPage() {
  return (
    <>
      <main id="main">
        {/* First screen: the promise on the left, the form on the right (under the headline on phones) */}
        <section id="top" data-tone="dark" className="relative overflow-hidden bg-navy-deep text-white">
          <Image src={pool} alt="" fill priority quality={90} sizes="100vw" className="object-cover object-[50%_60%]" />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(100deg,rgb(14_22_60/0.94)_0%,rgb(14_22_60/0.82)_45%,rgb(14_22_60/0.55)_100%)]" />
          <div className="wrap relative pt-6 pb-16 sm:pb-20 lg:pb-24">
            <div className="flex items-center justify-between gap-4">
              <Link href="/" aria-label="Risho's Paw Lounge home">
                <Wordmark invert />
              </Link>
              <a
                href={`tel:${business.phoneE164}`}
                className="hidden items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-[14px] font-semibold ring-1 ring-white/20 transition-colors hover:bg-white/20 sm:inline-flex"
              >
                <Phone className="size-4 text-sun" aria-hidden />
                {business.phoneDisplay}
              </a>
            </div>

            <div className="mt-10 grid items-start gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-6 lg:pt-4">
                <a
                  href={business.googleReviewsUrl}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-[13.5px] ring-1 ring-white/20 backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  <span className="flex gap-0.5 text-sun" aria-hidden>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="size-3.5 fill-current" />
                    ))}
                  </span>
                  <span>
                    <strong className="font-semibold">{business.rating.value.toFixed(1)}</strong> from {business.rating.count} Google reviews
                  </span>
                </a>
                <h1 className="mt-6 font-display text-[clamp(2.3rem,5vw,4.2rem)] leading-[1.02] font-medium tracking-[-0.02em] [text-shadow:0_2px_24px_rgb(10_16_48/0.45)]">
                  See where your pet would stay. <span className="text-sun italic">The visit is free.</span>
                </h1>
                <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-white/80">
                  Pet boarding and day care in {business.address.locality}, off {business.address.area}. Walk the lawn, the pool and
                  the suites with your pet, any time of day. The price list comes to your inbox when you book.
                </p>
                <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                  {facts.map((f) => (
                    <li key={f} className="flex items-center gap-3 text-[15.5px]">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-sun text-navy-deep">
                        <Check className="size-3.5" strokeWidth={3} aria-hidden />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 hidden items-center gap-3 lg:flex">
                  <span className="relative size-12 overflow-hidden rounded-full ring-2 ring-sun">
                    <Image src={vet} alt="" fill sizes="48px" className="object-cover object-top" />
                  </span>
                  <p className="text-[14.5px] leading-snug text-white/75">
                    <strong className="font-semibold text-white">{business.vet}</strong>, our vet, is on site 24/7.
                    <br />
                    Every guest must be up to date on core vaccines.
                  </p>
                </div>
              </div>

              <div id="book" className="on-light min-w-0 scroll-mt-6 text-ink lg:col-span-6">
                <BookingForm page="/free-visit" />
              </div>
            </div>
          </div>
        </section>

        {/* What parents say */}
        <section aria-labelledby="fv-reviews" className="bg-cream py-16 sm:py-20">
          <div className="wrap">
            <h2 id="fv-reviews" className="max-w-2xl font-display text-[clamp(1.8rem,3.4vw,2.8rem)] leading-[1.08] font-medium text-navy-deep">
              {business.rating.count} pet parents, {business.rating.value.toFixed(1)} on Google.
            </h2>
            <ul className="-mx-[var(--gutter)] mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--gutter)] pb-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden">
              {reviews.slice(0, 3).map((r) => (
                <li key={r.name} className="w-[84%] shrink-0 snap-center rounded-[22px] bg-white p-6 ring-1 ring-navy/10 sm:w-auto">
                  <div className="flex gap-0.5 text-sun-deep" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, k) => (
                      <Star key={k} className="size-4 fill-current" aria-hidden />
                    ))}
                  </div>
                  <blockquote className="mt-3 font-display text-[17px] leading-snug text-navy-deep">{r.text}</blockquote>
                  <p className="mt-4 text-[14px] text-muted-ink">
                    <span className="font-semibold text-navy-deep">{r.name}</span> · {r.pets}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* The place, in four photos */}
        <section aria-labelledby="fv-place" className="bg-white py-16 sm:py-20">
          <div className="wrap">
            <h2 id="fv-place" className="max-w-2xl font-display text-[clamp(1.8rem,3.4vw,2.8rem)] leading-[1.08] font-medium text-navy-deep">
              What you&apos;ll walk through at the visit.
            </h2>
            <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {photos.map((p) => (
                <li key={p.alt} className="group relative aspect-[4/5] overflow-hidden rounded-[20px] bg-navy">
                  <Image
                    src={p.src}
                    alt={p.alt}
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.3,0.7,0.2,1)] group-hover:scale-[1.03]"
                  />
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How the visit works, and the last push */}
        <section aria-labelledby="fv-steps" data-tone="dark" className="bg-navy py-16 text-white sm:py-20">
          <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <h2 id="fv-steps" className="font-display text-[clamp(1.8rem,3.4vw,2.8rem)] leading-[1.08] font-medium">
                How the free visit works.
              </h2>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#book" className="btn btn-sun">
                  Book a free visit
                </a>
                <a
                  href={whatsappLink("Hi! I'd like to visit Risho's Paw Lounge.")}
                  target="_blank"
                  rel="noopener"
                  className="btn btn-ghost text-white"
                >
                  <MessageCircle className="size-4" aria-hidden />
                  WhatsApp us
                </a>
              </div>
            </div>
            <ol className="space-y-7 lg:col-span-7">
              {visitSteps.map(([title, body], i) => (
                <li key={title} className="grid grid-cols-[2.5rem_1fr] gap-4">
                  <span className="flex size-10 items-center justify-center rounded-full bg-sun font-display text-[17px] font-semibold text-navy-deep">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-[21px] font-medium">{title}</h3>
                    <p className="mt-1 text-[15.5px] leading-relaxed text-white/70">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className="bg-navy-deep pt-10 pb-28 text-[13.5px] text-white/60 sm:pb-10">
        <div className="wrap flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 {business.name} · {fullAddress}
          </p>
          <p className="flex gap-5">
            <a href={`tel:${business.phoneE164}`} className="hover:text-white">
              {business.phoneDisplay}
            </a>
            <Link href="/privacy" className="hover:text-white">
              Privacy policy
            </Link>
          </p>
        </div>
      </footer>
      <MobileBar />
    </>
  );
}
