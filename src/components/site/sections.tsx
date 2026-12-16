import Image from "next/image";
import { ArrowUpRight, Check, Minus, Star } from "lucide-react";
import playYard from "@/assets/photos/play-yard-mural.webp";
import entrance from "@/assets/photos/entrance-lawn.webp";
import sideLawn from "@/assets/photos/side-lawn-palms.webp";
import kennel from "@/assets/photos/kennel-hall.webp";
import founder from "@/assets/photos/owner-with-frenchie.webp";
import vet from "@/assets/photos/vet-dr-poornima.webp";
import { business, reviews, safety, services } from "@/content/site";

/* ---------- Not a cage ---------- */

const compare = [
  ["Eight hours by the door, waiting", "Lawn, pool and play yard from morning till dinner"],
  ["Two quick walks around the block", "People with them all day, not a camera"],
  ["Bored, so the sofa pays for it", "Tired and happy by the time you collect them"],
  ["You worry all day at work", "Photos on your WhatsApp every day"],
];

export function NotACage() {
  return (
    <section id="why" aria-labelledby="why-title" className="section">
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow text-navy">Why pet parents switch</p>
          <h2 id="why-title" data-split className="h2 mt-4">
            Your flat is small. Our lawn isn&apos;t.
          </h2>
          <p className="lede mt-6">
            Apartment dogs make do with a lift, a corridor and two short walks. Here they get grass under their
            paws, a pool on hot afternoons and other dogs to play with. We&apos;re a short drive from{" "}
            {business.nearbySocieties.slice(0, -1).join(", ")} and {business.nearbySocieties.at(-1)}.
          </p>
          <div data-clip className="photo-frame mt-10 aspect-[16/10]">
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

        <div className="lg:col-span-7 lg:pt-14">
          <div data-rise className="overflow-hidden rounded-2xl bg-paper ring-1 ring-line">
            <div className="grid grid-cols-2 border-b border-line text-[13px] font-semibold uppercase tracking-[0.12em]">
              <div className="px-5 py-4 text-muted-ink sm:px-7">A day home alone</div>
              <div className="bg-navy px-5 py-4 text-sun sm:px-7">A day at Risho&apos;s</div>
            </div>
            {compare.map(([home, here]) => (
              <div key={home} className="grid grid-cols-2 border-b border-line last:border-0">
                <div className="flex gap-3 px-5 py-6 text-[15.5px] leading-snug text-muted-ink sm:px-7 sm:text-[17px]">
                  <Minus className="mt-1 size-4 shrink-0 opacity-60" aria-hidden />
                  {home}
                </div>
                <div className="flex gap-3 bg-navy/[0.04] px-5 py-6 text-[15.5px] leading-snug font-medium text-ink sm:px-7 sm:text-[17px]">
                  <Check className="mt-1 size-4 shrink-0 text-navy" strokeWidth={3} aria-hidden />
                  {here}
                </div>
              </div>
            ))}
          </div>
          <a href="#book" data-magnetic className="btn btn-navy mt-8">
            Book a free visit
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------- The place ---------- */

const facilities = [
  ["Dog pool", "Supervised swims on warm days, right next to the lawn."],
  ["Main lawn", "Soft green grass behind a picket fence, with palms all around."],
  ["Play yard", "Covered, with ramps and agility kit for rainy days."],
  ["Kennel hall suites", "Airy and skylit, one suite per dog for the night."],
  ["Cat lounge", "Indoors, separate from the dogs, with shelves to climb."],
  ["Vet on site", "Dr Poornima is here day and night."],
];

export function ThePlace() {
  return (
    <section id="the-place" aria-labelledby="place-title" className="section bg-sand">
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow text-navy">The place</p>
          <h2 id="place-title" data-split className="h2 mt-4">
            Close to the city, surrounded by farms.
          </h2>
          <p className="lede mt-6">
            Risho&apos;s sits on farmland in Doddabele, off Kengeri, with palms on every side and fresh air your dog
            will notice before you do.
          </p>
          <dl className="mt-10 divide-y divide-line border-y border-line">
            {facilities.map(([name, body]) => (
              <div key={name} className="grid grid-cols-[9.5rem_1fr] gap-4 py-4 sm:grid-cols-[11rem_1fr]">
                <dt className="font-display text-[18px] font-medium text-navy-deep">{name}</dt>
                <dd className="text-[15.5px] leading-snug text-muted-ink">{body}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-7">
          <div data-clip className="photo-frame row-span-2 aspect-[3/4] h-full">
            <Image
              src={entrance}
              alt="The entrance walkway with green turf, white picket fences and a red tiled roof"
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 28vw, 50vw"
              className="object-cover"
            />
          </div>
          <div data-clip className="photo-frame aspect-square">
            <Image
              src={sideLawn}
              alt="A side lawn lined with plants, lanterns and tall coconut palms"
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 28vw, 50vw"
              className="object-cover"
            />
          </div>
          <div data-clip className="photo-frame aspect-square">
            <Image
              src={kennel}
              alt="The bright kennel hall with a skylight and rows of individual suites"
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 28vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Services ---------- */

export function Services() {
  const lead = services.filter((s) => "lead" in s && s.lead);
  const rest = services.filter((s) => !("lead" in s && s.lead));
  return (
    <section id="services" data-tone="dark" aria-labelledby="services-title" className="section bg-navy text-white">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow text-sun">What we do</p>
            <h2 id="services-title" data-split className="mt-4 text-[clamp(2.1rem,4.4vw,3.6rem)] leading-[1.04] font-medium">
              Everything your pet needs, under one roof.
            </h2>
          </div>
        </div>

        <div data-rise className="mt-12 grid gap-4 md:grid-cols-2">
          {lead.map((s) => (
            <a
              key={s.id}
              href="#book"
              className="lift group flex flex-col justify-between rounded-2xl bg-white/[0.06] p-7 ring-1 ring-white/12 hover:bg-white/[0.09] sm:p-9"
            >
              <div>
                <h3 className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-medium">{s.name}</h3>
                <p className="mt-4 max-w-md text-[16.5px] leading-relaxed text-white/75">{s.body}</p>
              </div>
              <span className="mt-8 inline-flex items-center gap-2 text-[15px] font-semibold text-sun">
                Book a free visit
                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </span>
            </a>
          ))}
        </div>

        <ul className="mt-4 grid gap-px overflow-hidden rounded-2xl bg-white/12 ring-1 ring-white/12 sm:grid-cols-2 lg:grid-cols-5">
          {rest.map((s) => (
            <li key={s.id} className="bg-navy p-6">
              <h3 className="font-display text-[19px] font-medium text-white">{s.name}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-white/65">{s.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- People ---------- */

export function People() {
  return (
    <section id="people" aria-labelledby="people-title" className="section">
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <p className="eyebrow text-navy">The people</p>
          <h2 id="people-title" data-split className="h2 mt-4">
            The same faces, every single day.
          </h2>
          <p className="lede mt-6">
            We keep the team small on purpose. Your pet gets to know the people looking after them, and you always
            know who you&apos;re talking to.
          </p>
          <div className="mt-8 rounded-2xl bg-sand p-6">
            <p className="font-display text-[19px] font-medium text-navy-deep">{business.behaviourist}</p>
            <p className="mt-1 text-[14.5px] text-muted-ink">
              Dog psychologist and behaviourist. Helps anxious dogs settle in.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
          {[
            { img: founder, alt: "Risho's founder holding a white French bulldog puppy", name: "Founder", role: "Risho's Paw Lounge" },
            { img: vet, alt: `${business.vet}, the in-house vet, smiling in scrubs with a stethoscope`, name: business.vet, role: "In-house vet, on site 24/7" },
          ].map((p) => (
            <figure key={p.name}>
              <div data-clip className="photo-frame aspect-[4/5]">
                <Image src={p.img} alt={p.alt} fill placeholder="blur" sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
              </div>
              <div className="mt-4">
                <p className="font-display text-[22px] font-medium text-navy-deep">{p.name}</p>
                <p className="mt-1 text-[15px] text-muted-ink">{p.role}</p>
              </div>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Safety ---------- */

export function Safety() {
  return (
    <section id="safety" aria-labelledby="safety-title" className="section bg-sand">
      <div className="wrap">
        <div className="max-w-3xl">
          <p className="eyebrow text-navy">Safety</p>
          <h2 id="safety-title" data-split className="h2 mt-4">
            Six promises. Check every one at your visit.
          </h2>
        </div>
        <ol data-rise className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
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
    <section id="reviews" aria-labelledby="reviews-title" className="section">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow text-navy">Reviews</p>
            <h2 id="reviews-title" data-split className="h2 mt-4">
              Rated {business.rating.value.toFixed(1)} on Google by {business.rating.count} pet parents.
            </h2>
          </div>
          <a href={business.googleReviewsUrl} target="_blank" rel="noopener" className="btn btn-ghost self-start text-navy md:self-auto">
            Read them all on Google <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </div>

        <ul data-rise className="mt-12 columns-1 gap-4 md:columns-2 lg:columns-3">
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
