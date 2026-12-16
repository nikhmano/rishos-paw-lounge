import Image from "next/image";
import { ArrowUpRight, HeartHandshake, Star, Stethoscope } from "lucide-react";
import entrance from "@/assets/photos/entrance-lawn.webp";
import sideLawn from "@/assets/photos/side-lawn-palms.webp";
import kennel from "@/assets/photos/kennel-hall.webp";
import vet from "@/assets/photos/vet-dr-poornima.webp";
import pool from "@/assets/photos/pool-and-lawn.webp";
import playYard from "@/assets/photos/play-yard-mural.webp";
import { SectionPhoto } from "@/components/site/section-photo";
import { PhotoLine, type HungPhoto } from "@/components/site/photo-line";
import { business, reviews, safety } from "@/content/site";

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
  { src: pool, alt: "The dog pool beside the lawn, with a paw print painted on the pool deck", name: "Pool + Park" },
  { src: sideLawn, alt: "A side lawn lined with plants, lanterns and tall coconut palms", name: "Main lawn" },
  { src: playYard, alt: "The covered play yard with an agility ramp and a painted mural", name: "Play yard" },
  { src: kennel, alt: "The bright kennel hall with a skylight and rows of individual suites", name: "Kennel hall" },
  { src: entrance, alt: "The entrance walkway with green turf, white picket fences and a red tiled roof", name: "The way in" },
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
      role: "In-house vet",
      body: "On site day and night. Vaccinations and check-ups during the stay.",
      tag: "24/7",
    },
    {
      icon: HeartHandshake,
      name: business.behaviourist,
      role: "Dog psychologist and behaviourist",
      body: "Helps anxious dogs settle in, and works on pulling, reactivity and manners.",
      tag: "Behaviour",
    },
  ];
  return (
    <section id="people" aria-labelledby="people-title" className="section on-photo lg:py-[clamp(3.5rem,9vh,8rem)]!">
      <SectionPhoto src={kennel} position="50% 40%" />
      <div className="wrap grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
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
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-navy text-sun transition-transform duration-500 ease-[cubic-bezier(0.3,0.7,0.2,1)] group-hover:-rotate-12">
                  <p.icon className="size-5" strokeWidth={2} aria-hidden />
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

        {/* Dr Poornima, in an arch */}
        <figure className="relative mx-auto w-full max-w-[420px] lg:col-span-5 lg:mr-0">
          <div aria-hidden className="absolute -inset-x-3 top-10 -bottom-6 rounded-t-full bg-sun/70 sm:-inset-x-6" />
          <div className="group relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[22px] bg-navy shadow-[0_30px_60px_-30px_rgb(18_28_74/0.6)] ring-4 ring-cream">
            <Image
              src={vet}
              alt={`${business.vet}, the in-house vet, smiling in scrubs with a stethoscope`}
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 420px, 90vw"
              className="object-cover object-[50%_30%] transition-transform duration-700 ease-[cubic-bezier(0.3,0.7,0.2,1)] group-hover:scale-[1.03]"
            />
          </div>

          <span className="absolute top-[18%] left-2 flex items-center gap-2 rounded-full bg-cream px-4 py-2 text-[13px] font-semibold text-navy-deep shadow-[0_10px_24px_-10px_rgb(18_28_74/0.5)] sm:-left-8">
            <span className="relative flex size-2.5">
              <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/70 motion-reduce:animate-none" />
              <span className="relative size-2.5 rounded-full bg-emerald-500" />
            </span>
            On site · 24/7
          </span>

          <figcaption className="absolute right-2 -bottom-5 rounded-2xl bg-navy px-5 py-3 text-white shadow-[0_14px_30px_-12px_rgb(18_28_74/0.7)] sm:-right-6">
            <span className="flex items-center gap-2 font-display text-[19px] font-medium">
              <Stethoscope className="size-4 text-sun" strokeWidth={2.2} aria-hidden />
              {business.vet}
            </span>
            <span className="mt-0.5 block text-[12.5px] text-white/70">In-house vet</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/* ---------- Safety ---------- */

export function Safety() {
  return (
    <section id="safety" aria-labelledby="safety-title" className="section on-photo">
      <SectionPhoto src={sideLawn} />
      <div className="wrap">
        <div className="max-w-3xl">
          <p className="eyebrow text-navy">Safety</p>
          <h2 id="safety-title" className="h2 mt-4">
            Six promises. Check every one at your visit.
          </h2>
        </div>
        <ol className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {safety.map((s, i) => (
            <li key={s.title} className="border-t-2 border-navy pt-6">
              <span className="font-display text-[15px] font-semibold text-navy/60">0{i + 1}</span>
              <h3 className="mt-2 text-[24px] leading-tight font-medium text-navy-deep">{s.title}</h3>
              <p className="mt-3 text-[16px] leading-relaxed text-muted-ink">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Reviews ---------- */

export function Reviews() {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="section on-photo">
      <SectionPhoto src={sideLawn} position="50% 70%" />
      <div className="wrap">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow text-navy">Reviews</p>
            <h2 id="reviews-title" className="h2 mt-4">
              Rated {business.rating.value.toFixed(1)} on Google by {business.rating.count} pet parents.
            </h2>
          </div>
          <a href={business.googleReviewsUrl} target="_blank" rel="noopener" className="btn btn-ghost self-start text-navy md:self-auto">
            Read them all on Google <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </div>

        <ul className="mt-12 columns-1 gap-4 md:columns-2 lg:columns-3">
          {reviews.map((r) => (
            <li key={r.name} className="mb-4 break-inside-avoid rounded-2xl bg-paper p-7 ring-1 ring-line">
              <div className="flex gap-0.5 text-sun-deep" aria-label="5 out of 5 stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-current" aria-hidden />
                ))}
              </div>
              <blockquote className="mt-4 text-[17px] leading-relaxed text-ink">{r.text}</blockquote>
              <p className="mt-5 text-[14px] text-muted-ink">
                <span className="font-semibold text-ink">{r.name}</span> · {r.pets}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
