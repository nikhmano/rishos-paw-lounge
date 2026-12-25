import Image from "next/image";
import { ArrowUpRight, HeartHandshake, Star, Stethoscope } from "lucide-react";
import sideLawn from "@/assets/photos/side-lawn-palms.webp";
import kennel from "@/assets/photos/kennel-hall.webp";
import vet from "@/assets/photos/vet-dr-poornima.webp";
import randhir from "@/assets/photos/randhir-maney.webp";
import handler from "@/assets/photos/senior-pet-handler.webp";
import suresh from "@/assets/photos/pet-handler-suresh.webp";
import pool from "@/assets/photos/pool-and-lawn.webp";
import poolClose from "@/assets/photos/pool-palms.webp";
import park from "@/assets/photos/park.webp";
import agility from "@/assets/photos/agility-area.webp";
import { SectionPhoto } from "@/components/site/section-photo";
import { PhotoLine, type HungPhoto } from "@/components/site/photo-line";
import { SantaCap } from "@/components/festive/santa-cap";
import { season } from "@/content/season";
import { business, reviews } from "@/content/site";

/* ---------- The place ---------- */

const facilities = [
  ["Dog pool", "Supervised swims on warm days, right next to the lawn."],
  ["Main lawn", "Soft green grass behind a picket fence, with palms all around."],
  ["Play yard", "Covered, with ramps and agility kit for rainy days."],
  ["Kennel hall suites", "Airy and skylit, one suite per dog for the night."],
  ["Cat lounge", "Indoors, separate from the dogs, with shelves to climb."],
  ["Vet on site", "Dr Poornima is here day and night."],
];

const placePhotos: HungPhoto[] = [
  { src: poolClose, alt: "The dog pool under tall coconut palms, with a paw logo on its floor and Splash. Play. Repeat. on the wall", name: "Pool" },
  { src: park, alt: "The park under the palms, with paw-shaped stepping stones on the grass", name: "5000 Sqft playyard" },
  { src: sideLawn, alt: "A side lawn lined with plants, lanterns and tall coconut palms", name: "Entrance facade" },
  { src: agility, alt: "The covered agility area: blue floor, ramps, paw prints and a painted cat on the wall", name: "Agility area" },
  { src: kennel, alt: "The bright kennel hall with a skylight and rows of individual suites", name: "Kennel hall" },
];

export function ThePlace() {
  return (
    <section id="the-place" aria-labelledby="place-title" className="section on-photo">
      <SectionPhoto src={pool} position="30% 40%" />
      <div className="wrap">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="eyebrow text-navy">The place</p>
            <h2 id="place-title" className="h2 mt-4">
              Close to the city, surrounded by farms.
            </h2>
            <p className="lede mt-6">
              Risho&apos;s sits on farmland in Doddabele, off Kengeri, with palms on every side and fresh air your dog
              will notice before you do.
            </p>
          </div>
          <dl className="divide-y divide-line border-y border-line lg:col-span-7">
            {facilities.map(([name, body]) => (
              <div key={name} className="grid grid-cols-[9.5rem_1fr] gap-4 py-4 sm:grid-cols-[11rem_1fr]">
                <dt className="font-display text-[18px] font-medium text-navy-deep">{name}</dt>
                <dd className="text-[15.5px] leading-snug text-muted-ink">{body}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Desktop: one line of five. Smaller screens: two lines, three then two. */}
        <div className="mt-16 hidden lg:block">
          <PhotoLine photos={placePhotos} sizes="230px" />
        </div>
        <div className="mt-14 space-y-12 lg:hidden">
          <PhotoLine photos={placePhotos.slice(0, 3)} sizes="(min-width: 640px) 30vw, 33vw" />
          <div className="mx-auto max-w-[66%]">
            <PhotoLine photos={placePhotos.slice(3)} sizes="(min-width: 640px) 30vw, 33vw" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- People ---------- */

export function People() {
  const roster = [
    {
      icon: Stethoscope,
      name: business.vet,
      photo: vet,
      role: "In-house vet",
      body: "On site day and night. Vaccinations and check-ups during the stay.",
      tag: "24/7",
    },
    {
      icon: HeartHandshake,
      name: business.behaviourist,
      photo: randhir,
      role: "Dog psychologist and behaviourist",
      body: "Helps anxious dogs settle in, and works on pulling, reactivity and manners.",
      tag: "Behaviour",
    },
    {
      icon: HeartHandshake,
      name: business.handler,
      photo: handler,
      role: "Senior pet handler",
      body: "Looks after your fur babies throughout the day.",
      tag: "Care",
    },
    {
      icon: HeartHandshake,
      name: business.petHandler,
      photo: suresh,
      role: "Pet handler",
      body: "Looks after your fur babies throughout the day.",
      tag: "Care",
    },
  ];
  return (
    <section id="people" aria-labelledby="people-title" className="section on-photo lg:py-[clamp(3.5rem,9vh,8rem)]!">
      <SectionPhoto src={kennel} position="50% 40%" />
      <div className="wrap grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-6">
          <p className="eyebrow text-navy">The people</p>
          <h2 id="people-title" className="h2 mt-4">
            The same faces, every single day.
          </h2>
          <p className="lede mt-6 max-w-xl">
            We keep the team small on purpose. Your pet gets to know the people looking after them, and you always
            know who you&apos;re talking to.
          </p>

          <ul className="mt-10 border-t border-navy/15">
            {roster.map((p) => (
              <li
                key={p.name}
                className="group flex items-start gap-5 border-b border-navy/15 py-6 transition-colors duration-300 hover:bg-white/50"
              >
                <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-navy ring-2 ring-sun">
                  <Image src={p.photo} alt="" fill sizes="48px" className="object-cover object-top" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="font-display text-[clamp(1.4rem,2vw,1.75rem)] leading-tight font-medium text-navy-deep">{p.name}</h3>
                    <span className="rounded-full bg-sun/25 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-navy-deep uppercase">
                      {p.tag}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] font-semibold tracking-[0.14em] text-navy/60 uppercase">{p.role}</p>
                  <p className="mt-2 max-w-lg text-[16px] leading-relaxed text-muted-ink">{p.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* The four of them, each in an arch, two by two */}
        <div className="mx-auto grid w-full max-w-[520px] grid-cols-2 gap-4 sm:gap-6 lg:col-span-6">
          {[
            { src: vet, name: business.vet, role: "In-house vet", alt: `${business.vet}, the in-house vet, smiling in scrubs with a stethoscope`, pos: "50% 30%", live: true, cap: { x: 53, y: 19.5, w: 32, tilt: 3 } },
            { src: randhir, name: business.behaviourist, role: "Dog psychologist", alt: `${business.behaviourist}, the dog psychologist, holding a white French bulldog puppy`, pos: "40% 35%", live: false, cap: { x: 54.8, y: 11, w: 35, tilt: 2 } },
            { src: handler, name: business.handler, role: "Senior pet handler", alt: `${business.handler}, the senior pet handler, in a Risho's Paw Lounge shirt holding a black puppy`, pos: "50% 30%", live: false, cap: { x: 51.5, y: 19, w: 31, tilt: -2, flip: true } },
            { src: suresh, name: business.petHandler, role: "Pet handler", alt: `${business.petHandler}, a pet handler, in a cap and a Risho's Paw Lounge shirt`, pos: "50% 30%", live: false, cap: { x: 52, y: 30, w: 35, tilt: 5 } },
          ].map((m) => (
            <figure key={m.name} className="group relative">
              <div className="relative aspect-[3/4] overflow-hidden rounded-t-full rounded-b-[20px] bg-navy shadow-[0_30px_60px_-30px_rgb(18_28_74/0.6)] ring-4 ring-cream">
                <Image
                  src={m.src}
                  alt={m.alt}
                  fill
                  sizes="(min-width: 1024px) 250px, 45vw"
                  className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.3,0.7,0.2,1)] group-hover:scale-[1.03]"
                  style={{ objectPosition: m.pos }}
                />
                {m.live && (
                  <span className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-cream px-2.5 py-1 text-[10.5px] sm:px-3 sm:py-1.5 sm:text-[11.5px] font-semibold whitespace-nowrap text-navy-deep shadow-[0_10px_24px_-10px_rgb(18_28_74/0.5)]">
                    <span className="relative flex size-2">
                      <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/70 motion-reduce:animate-none" />
                      <span className="relative size-2 rounded-full bg-emerald-500" />
                    </span>
                    On site · 24/7
                  </span>
                )}
              </div>
              {/* Outside the arch's crop, so a tall cap can rise past the frame; grows with the photo on hover. */}
              {season.on && (
                <div className="pointer-events-none absolute inset-x-0 top-0 aspect-[3/4] transition-transform duration-700 ease-[cubic-bezier(0.3,0.7,0.2,1)] group-hover:scale-[1.03]">
                  <SantaCap id={m.name.replace(/\W/g, "")} fit={m.cap} />
                </div>
              )}
              <figcaption className="mt-3 px-0.5 sm:mt-4">
                <span className="block font-display text-[clamp(0.9rem,1.4vw,1.15rem)] leading-tight font-medium text-navy-deep">{m.name}</span>
                <span className="mt-0.5 block text-[12px] text-muted-ink sm:text-[13px]">{m.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}


/* ---------- Reviews ---------- */

const REVIEW_TONES = ["bg-cream text-navy-deep", "bg-navy text-white", "bg-sun text-navy-deep"] as const;

export function Reviews() {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="section on-photo lg:py-[clamp(3.5rem,9vh,8rem)]!">
      <SectionPhoto src={sideLawn} position="50% 70%" />
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
        {/* The score */}
        <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <p className="eyebrow text-navy">Reviews</p>
          <h2 id="reviews-title" className="sr-only">
            Rated {business.rating.value.toFixed(1)} on Google by {business.rating.count} pet parents.
          </h2>
          <p aria-hidden className="mt-2 font-display text-[clamp(7rem,13vw,11rem)] leading-[0.85] font-medium tracking-tight text-navy-deep">
            {business.rating.value.toFixed(1)}
          </p>
          <div className="mt-3 flex gap-1 text-sun-deep" aria-hidden>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="size-7 fill-current" />
            ))}
          </div>
          <p aria-hidden className="mt-5 max-w-xs font-display text-[clamp(1.4rem,2vw,1.75rem)] leading-snug text-navy-deep">
            on Google, from {business.rating.count} pet parents.
          </p>
          <a href={business.googleReviewsUrl} target="_blank" rel="noopener" className="btn btn-navy mt-8">
            Read them all on Google <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </div>

        {/* The wall */}
        <ul className="-mx-[var(--gutter)] flex snap-x snap-mandatory items-start gap-3 overflow-x-auto px-[var(--gutter)] pb-4 [scrollbar-width:none] sm:mx-0 sm:block sm:columns-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:col-span-8 [&::-webkit-scrollbar]:hidden">
          {reviews.map((r, i) => {
            const tone = REVIEW_TONES[[0, 1, 2, 1, 2, 0][i % 6]];
            const dark = tone.includes("bg-navy");
            return (
              <li
                key={r.name}
                className={`group relative w-[84%] shrink-0 snap-center break-inside-avoid overflow-hidden rounded-[22px] p-6 sm:mb-4 sm:w-auto shadow-[0_20px_40px_-26px_rgb(18_28_74/0.5)] ring-1 ring-navy/10 transition-transform duration-500 ease-[cubic-bezier(0.3,0.7,0.2,1)] hover:-translate-y-1 ${tone}`}
              >
                <span
                  aria-hidden
                  className={`pointer-events-none absolute -top-6 right-4 font-display text-[130px] leading-none select-none ${
                    dark ? "text-white/10" : "text-navy/10"
                  }`}
                >
                  &ldquo;
                </span>
                <div className={`flex gap-0.5 ${dark ? "text-sun" : "text-sun-deep"} ${tone.includes("bg-sun") ? "text-navy-deep!" : ""}`} aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, k) => (
                    <Star key={k} className="size-4 fill-current" aria-hidden />
                  ))}
                </div>
                <blockquote className="relative mt-3 font-display text-[17.5px] leading-snug">{r.text}</blockquote>
                <div className="mt-5 flex items-center gap-3">
                  <span
                    aria-hidden
                    className={`flex size-10 items-center justify-center rounded-full font-display text-[17px] font-semibold ${
                      dark ? "bg-sun text-navy-deep" : "bg-navy text-sun"
                    }`}
                  >
                    {r.name.charAt(0)}
                  </span>
                  <p className="text-[14px] leading-tight">
                    <span className="block font-semibold">{r.name}</span>
                    <span className={dark ? "text-white/65" : "opacity-65"}>{r.pets}</span>
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
