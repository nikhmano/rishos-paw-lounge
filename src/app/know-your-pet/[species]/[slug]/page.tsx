import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, ChevronDown, Flame, Snowflake, Sun, X } from "lucide-react";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/closing";
import { MobileBar } from "@/components/site/mobile-bar";
import { BreedCard } from "@/components/breeds/breed-card";
import { GuideCta } from "@/components/breeds/guide-cta";
import {
  type Breed,
  TILE_TINTS,
  breedHref,
  breedPhotos,
  breeds,
  findBreed,
  formatTemp,
  growthAges,
  speciesLabel,
} from "@/content/breeds";
import { business } from "@/content/site";

export function generateStaticParams() {
  return breeds.map((b) => ({ species: b.species, slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/know-your-pet/[species]/[slug]">): Promise<Metadata> {
  const { species, slug } = await params;
  const b = findBreed(species, slug);
  if (!b) return {};
  const title = `${b.name} Care Guide: Diet, Exercise, Grooming & Health | Risho's Paw Lounge`;
  const description = `${b.tagline}. ${b.name} care: diet, daily exercise, grooming, vet visits, climate and common health issues. Life span ${b.lifespan}.`;
  return {
    title,
    description,
    alternates: { canonical: breedHref(b) },
    openGraph: { title, description, url: breedHref(b) },
  };
}

const SECTIONS = [
  ["about", "About"],
  ["diet", "Diet"],
  ["activity", "Activity"],
  ["vet", "Vet visits"],
  ["grooming", "Grooming"],
  ["health", "Health"],
  ["faq", "FAQ"],
] as const;

export default function BreedGuidePage({ params }: PageProps<"/know-your-pet/[species]/[slug]">) {
  return (
    <>
      <Header />
      <main id="main" className="bg-cream">
        <Suspense fallback={<GuideSkeleton />}>
          <BreedGuide params={params} />
        </Suspense>
      </main>
      <Footer />
      <MobileBar />
    </>
  );
}

/** Shaped like the hero, so nothing jumps when the guide streams in. */
function GuideSkeleton() {
  return (
    <div aria-hidden className="bg-navy-deep pt-24 pb-16 sm:pt-32">
      <div className="wrap grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="h-4 w-40 rounded-full bg-white/10" />
          <div className="h-16 w-3/4 rounded-2xl bg-white/10" />
          <div className="h-6 w-2/3 rounded-full bg-white/10" />
        </div>
        <div className="mx-auto aspect-[4/5] w-full max-w-[280px] rounded-t-[200px] bg-white/10 sm:max-w-[380px] lg:col-span-5 lg:max-w-none" />
      </div>
    </div>
  );
}

async function BreedGuide({ params }: { params: PageProps<"/know-your-pet/[species]/[slug]">["params"] }) {
  const { species, slug } = await params;
  const b = findBreed(species, slug);
  if (!b) notFound();
  const g = b.guide;
  const pet = speciesLabel[b.species].singular;
  const idx = breeds.indexOf(b);
  const others = breeds.filter((x) => x.slug !== b.slug).sort((x, y) => Number(y.species === b.species) - Number(x.species === b.species)).slice(0, 4);

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: g.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Know your pet", item: `${business.url}/know-your-pet` },
        { "@type": "ListItem", position: 2, name: b.name, item: `${business.url}${breedHref(b)}` },
      ],
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
        {/* Hero */}
        <section id="top" data-tone="dark" aria-labelledby="breed-title" className="relative overflow-hidden bg-navy-deep pt-24 text-white sm:pt-32">
          <div aria-hidden className="pointer-events-none absolute -top-40 left-1/3 size-[34rem] rounded-full bg-sun/15 blur-3xl" />
          <div className="wrap relative grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="pb-2 lg:col-span-7 lg:pb-16">
              <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13.5px] text-white/60">
                <Link href="/know-your-pet" className="inline-flex min-h-11 items-center gap-1.5 hover:text-white">
                  <ArrowLeft className="size-4" aria-hidden />
                  Know your pet
                </Link>
                <span aria-hidden>/</span>
                <span>{speciesLabel[b.species].plural}</span>
              </nav>
              <p className="eyebrow mt-4 text-sun">{pet} care guide</p>
              <h1 id="breed-title" className="mt-3 text-[clamp(2.8rem,7vw,5.6rem)] leading-[0.95] font-medium tracking-[-0.02em]">
                {b.name}
              </h1>
              <p className="mt-4 font-display text-[clamp(1.15rem,2vw,1.5rem)] text-white/80 italic">{b.tagline}</p>
              <dl className="mt-8 grid max-w-lg grid-cols-3 gap-2 sm:gap-3">
                {[
                  ["Size", b.size],
                  ["Life span", b.lifespan],
                  ["Coat", g.coat],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-2xl bg-white/[0.07] px-3 py-3 ring-1 ring-white/12 sm:px-4">
                    <dt className="text-[11px] font-semibold tracking-[0.14em] text-white/50 uppercase">{k}</dt>
                    <dd className="mt-1 text-[15px] font-semibold sm:text-[16px]">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="lg:col-span-5">
              <div
                className="relative mx-auto aspect-[4/5] w-full max-w-[280px] overflow-hidden rounded-t-[200px] sm:max-w-[380px] lg:max-w-none"
                style={{ backgroundColor: TILE_TINTS[idx % TILE_TINTS.length] }}
              >
                <Image
                  src={breedPhotos[b.slug]}
                  alt={b.photoAlt}
                  fill
                  priority
                  placeholder="blur"
                  sizes="(min-width: 1024px) 40vw, 90vw"
                  className="object-cover object-top mix-blend-multiply"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Contents: chips on phones, a sticky list on laptops */}
        <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-10 py-10 lg:grid-cols-12 lg:gap-16 lg:py-20">
          <nav aria-label="On this page" className="min-w-0 lg:col-span-3">
            <ul className="-mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] pb-1 [scrollbar-width:none] lg:sticky lg:top-28 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0">
              {SECTIONS.map(([id, label]) => (
                <li key={id} className="shrink-0">
                  <a
                    href={`#${id}`}
                    className="flex min-h-11 items-center rounded-full bg-white px-4 text-[14.5px] font-medium whitespace-nowrap text-navy-deep ring-1 ring-navy/10 transition-colors hover:bg-sun lg:bg-transparent lg:ring-0 lg:hover:bg-white"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0 space-y-16 lg:col-span-9 lg:space-y-24">
            <About b={b} />
            <Diet b={b} />
            <Activity b={b} />
            <Vet b={b} />
            <Grooming b={b} />
            <Health b={b} />
            <Faq b={b} />
          </div>
        </div>

        <section aria-labelledby="more-title" className="pb-16 lg:pb-24">
          <div className="wrap">
            <div className="flex items-end justify-between gap-4">
              <h2 id="more-title" className="font-display text-[clamp(1.6rem,3vw,2.2rem)] font-medium text-navy-deep">
                Explore other breeds
              </h2>
              <Link href="/know-your-pet" className="link-draw shrink-0 text-[15px] font-semibold text-navy">
                All {breeds.length} guides
              </Link>
            </div>
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {others.map((o) => (
                <li key={o.slug}>
                  <BreedCard breed={o} index={breeds.indexOf(o)} />
                </li>
              ))}
            </ul>
          </div>
        </section>

        <GuideCta pet={pet} />
    </>
  );
}

/* ---------- Building blocks ---------- */

function Block({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28">
      <p className="eyebrow text-navy">{eyebrow}</p>
      <h2 id={`${id}-title`} className="mt-3 font-display text-[clamp(1.9rem,4vw,2.9rem)] leading-[1.05] font-medium text-navy-deep">
        {title}
      </h2>
      <div className="mt-7">{children}</div>
    </section>
  );
}

const card = "rounded-[22px] bg-white p-5 ring-1 ring-navy/10 sm:p-6";
const kicker = "text-[12px] font-semibold tracking-[0.16em] text-navy/55 uppercase";

function About({ b }: { b: Breed }) {
  const g = b.guide;
  return (
    <Block id="about" eyebrow="Overview" title={`About the ${b.name}`}>
      <p className="max-w-3xl text-[17px] leading-relaxed text-ink">{g.about}</p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className={card}>
          <p className={kicker}>Climate</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#fde0c8] p-4">
              <Flame className="size-5 text-[#c2410c]" aria-hidden />
              <p className="mt-3 text-[13px] text-navy-deep/70">Heat tolerance</p>
              <p className="font-display text-[26px] leading-tight text-navy-deep">Up to {formatTemp(g.climate.heat)}</p>
            </div>
            <div className="rounded-2xl bg-[#e3e8f7] p-4">
              <Snowflake className="size-5 text-navy" aria-hidden />
              <p className="mt-3 text-[13px] text-navy-deep/70">Cold tolerance</p>
              <p className="font-display text-[26px] leading-tight text-navy-deep">Down to {formatTemp(g.climate.cold)}</p>
            </div>
          </div>
        </div>

        <div className={card}>
          <p className={kicker}>Traits &amp; characteristics</p>
          <ul className="mt-4 space-y-3">
            {g.traits.map((t) => (
              <li key={t.label}>
                <div className="flex items-baseline justify-between text-[14.5px]">
                  <span className="font-medium text-navy-deep">{t.label}</span>
                  <span className="text-navy/55 tabular-nums">
                    {t.score}/5<span className="sr-only"> out of 5</span>
                  </span>
                </div>
                <div className="mt-1.5 grid grid-cols-5 gap-1" aria-hidden>
                  {Array.from({ length: 5 }, (_, i) => (
                    <span key={i} className={i < t.score ? "h-2 rounded-full bg-navy" : "h-2 rounded-full bg-navy/10"} />
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={`${card} mt-4`}>
        <p className={kicker}>Growth by age</p>
        <p className="mt-1 text-[14.5px] text-muted-ink">Ideal height and weight at each stage of life.</p>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          {(["male", "female"] as const).map((sex) => (
            <table key={sex} className="w-full text-left text-[14.5px]">
              <caption className="pb-2 text-left font-display text-[18px] text-navy-deep capitalize">{sex}</caption>
              <thead>
                <tr className="text-[12px] tracking-[0.1em] text-navy/50 uppercase">
                  <th scope="col" className="py-2 font-semibold">Age</th>
                  <th scope="col" className="py-2 font-semibold">Height</th>
                  <th scope="col" className="py-2 font-semibold">Weight</th>
                </tr>
              </thead>
              <tbody>
                {g.growth[sex].map(([h, w], i) => (
                  <tr key={i} className="border-t border-navy/10">
                    <th scope="row" className="py-2.5 pr-2 font-medium text-navy-deep">{growthAges[i]}</th>
                    <td className="py-2.5 pr-2 text-ink tabular-nums">{h}</td>
                    <td className="py-2.5 text-ink tabular-nums">{w}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ))}
        </div>
      </div>
    </Block>
  );
}

function Diet({ b }: { b: Breed }) {
  const d = b.guide.diet;
  return (
    <Block id="diet" eyebrow="Diet & nutrition" title={`Feeding your ${b.name}`}>
      <div className="grid gap-4 md:grid-cols-5">
        <div className={`${card} md:col-span-3`}>
          <p className={kicker}>Nutrient balance</p>
          <ul className="mt-4 space-y-3.5">
            {d.nutrients.map((n) => (
              <li key={n.label}>
                <div className="flex items-baseline justify-between text-[14.5px]">
                  <span className="font-medium text-navy-deep">{n.label}</span>
                  <span className="text-navy/60 tabular-nums">{n.range}</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-navy/10" aria-hidden>
                  <span className="block h-full rounded-full bg-sun-deep" style={{ width: `${n.max * 2}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col justify-between rounded-[22px] bg-sun p-5 text-navy-deep sm:p-6 md:col-span-2">
          <p className="text-[12px] font-semibold tracking-[0.16em] uppercase opacity-70">Calories per day</p>
          <p className="mt-6 font-display text-[clamp(2.4rem,5vw,3.4rem)] leading-none font-medium tabular-nums">{d.kcal}</p>
          <p className="mt-1 text-[15px] font-semibold">kcal</p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className={card}>
          <p className={kicker}>The right meal</p>
          <p className="mt-3 text-[15.5px] leading-relaxed text-ink">{d.meal}</p>
        </div>
        <div className={card}>
          <p className={kicker}>What to avoid</p>
          <p className="mt-3 text-[15.5px] leading-relaxed text-ink">{d.avoid}</p>
        </div>
      </div>

      <div className={`${card} mt-4`}>
        <p className={kicker}>Look for</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {d.lookFor.map((x) => (
            <li key={x} className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3.5 py-1.5 text-[14px] font-medium text-navy-deep">
              <Check className="size-4 text-emerald-600" aria-hidden />
              {x}
            </li>
          ))}
        </ul>
        <p className="mt-5 text-[15.5px] leading-relaxed text-ink">{d.homeCooked.intro}</p>
        <p className="mt-6 font-display text-[19px] text-navy-deep">Two things to get right</p>
        <ol className="mt-3 grid gap-3 md:grid-cols-2">
          {d.homeCooked.steps.map((s, i) => (
            <li key={i} className="flex gap-3 rounded-2xl bg-cream p-4 text-[15px] leading-relaxed text-ink">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-navy font-display text-[14px] text-white">{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
      </div>

      <p className="mt-8 font-display text-[21px] text-navy-deep">Healthy foods to include</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {d.foods.map((f) => (
          <li key={f.name} className={card}>
            <p className="font-semibold text-navy-deep">{f.name}</p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-muted-ink">{f.note}</p>
          </li>
        ))}
      </ul>
    </Block>
  );
}

function Activity({ b }: { b: Breed }) {
  const a = b.guide.activity;
  return (
    <Block id="activity" eyebrow="Training & activity" title={`Keeping your ${b.name} active`}>
      <p className="max-w-3xl text-[17px] leading-relaxed text-ink">{a.intro}</p>
      <ul className="mt-7 grid gap-4 md:grid-cols-3">
        {[
          ["Physical exercise", a.physical],
          ["Mental stimulation", a.mental],
          ["Training", a.training],
        ].map(([t, body], i) => (
          <li key={t} className={card}>
            <span className="font-display text-[14px] text-navy/40">0{i + 1}</span>
            <p className="mt-2 font-display text-[20px] text-navy-deep">{t}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-ink">{body}</p>
          </li>
        ))}
      </ul>
    </Block>
  );
}

function Vet({ b }: { b: Breed }) {
  const v = b.guide.vet;
  return (
    <Block id="vet" eyebrow="Vet visits" title={`Vet visits for your ${b.name}`}>
      <p className="-mt-3 text-[16px] text-muted-ink">What to expect at each stage of life.</p>
      <ol className="relative mt-6 space-y-4 before:absolute before:top-3 before:bottom-3 before:left-[15px] before:w-px before:bg-navy/15">
        {v.stages.map((s) => (
          <li key={s.title} className="relative pl-11">
            <span className="absolute top-5 left-[9px] size-[13px] rounded-full bg-sun ring-4 ring-cream" aria-hidden />
            <div className={card}>
              <p className="flex flex-wrap items-baseline gap-x-3">
                <span className="font-display text-[20px] text-navy-deep">{s.title}</span>
                <span className="text-[14px] text-navy/55">{s.ages}</span>
              </p>
              {s.visits ? (
                <ul className="mt-3 space-y-3">
                  {s.visits.map((x) => (
                    <li key={x.label} className="rounded-2xl bg-cream p-3.5 text-[15px]">
                      <p className="font-semibold text-navy-deep">
                        {x.label} <span className="font-normal text-navy/55">· {x.timing}</span>
                      </p>
                      <p className="mt-1 leading-relaxed text-ink">{x.focus}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <dl className="mt-3 grid gap-3 text-[15px] sm:grid-cols-2">
                  <div>
                    <dt className={kicker}>How often</dt>
                    <dd className="mt-1 leading-relaxed text-ink">{s.frequency}</dd>
                  </div>
                  <div>
                    <dt className={kicker}>Check-up focus</dt>
                    <dd className="mt-1 leading-relaxed text-ink">{s.focus}</dd>
                  </div>
                </dl>
              )}
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-6 rounded-[22px] bg-navy p-5 text-white sm:p-6">
        <p className="text-[12px] font-semibold tracking-[0.16em] text-white/55 uppercase">Vaccination schedule</p>
        <ol className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {v.vaccinations.map((x) => (
            <li key={x.dose} className="rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10">
              <p className="text-[13px] text-sun">{x.dose}</p>
              <p className="mt-1 font-display text-[20px] leading-tight">{x.timing}</p>
            </li>
          ))}
        </ol>
      </div>
    </Block>
  );
}

function Grooming({ b }: { b: Breed }) {
  const [lead, ...rest] = b.guide.care;
  return (
    <Block id="grooming" eyebrow="Grooming & care" title={`Grooming your ${b.name}`}>
      {lead && <p className="max-w-3xl text-[17px] leading-relaxed text-ink">{lead.body}</p>}
      <ul className="mt-7 grid gap-4 md:grid-cols-2">
        {rest.map((c) => (
          <li key={c.topic} className={card}>
            <p className="font-display text-[20px] text-navy-deep">{c.title}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-ink">{c.body}</p>
          </li>
        ))}
      </ul>
    </Block>
  );
}

function Health({ b }: { b: Breed }) {
  const h = b.guide.health;
  return (
    <Block id="health" eyebrow="Health" title="Health conditions to know about">
      <p className="max-w-3xl text-[17px] leading-relaxed text-ink">{h.outlook}</p>
      <ul className="mt-7 space-y-3">
        {h.conditions.map((c) => (
          <li key={c.name}>
            <details className="group rounded-[22px] bg-white ring-1 ring-navy/10 open:ring-navy/20">
              <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-4 p-5 sm:p-6 [&::-webkit-details-marker]:hidden">
                <span>
                  <span className="block font-display text-[20px] text-navy-deep">{c.name}</span>
                  <span className="mt-1 block text-[15px] leading-relaxed text-muted-ink">{c.description}</span>
                </span>
                <ChevronDown className="mt-1 size-5 shrink-0 text-navy transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <div className="grid gap-3 px-5 pb-5 sm:grid-cols-2 sm:px-6 sm:pb-6">
                <div className="rounded-2xl bg-[#fde0c8]/60 p-4">
                  <p className="flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.14em] text-[#9a3412] uppercase">
                    <X className="size-3.5" aria-hidden /> Symptoms
                  </p>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink">{c.symptoms}</p>
                </div>
                <div className="rounded-2xl bg-emerald-50 p-4">
                  <p className="flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.14em] text-emerald-800 uppercase">
                    <Check className="size-3.5" aria-hidden /> What helps
                  </p>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink">{c.prevention}</p>
                </div>
              </div>
            </details>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex gap-2 rounded-2xl bg-white/70 p-4 text-[14px] leading-relaxed text-muted-ink ring-1 ring-navy/10">
        <Sun className="mt-0.5 size-4 shrink-0 text-sun-deep" aria-hidden />
        This guide provides general pet-care information and does not replace advice from a qualified veterinarian.
      </p>
    </Block>
  );
}

function Faq({ b }: { b: Breed }) {
  return (
    <Block id="faq" eyebrow="FAQ" title="Common questions">
      <ul className="divide-y divide-navy/10 rounded-[22px] bg-white px-5 ring-1 ring-navy/10 sm:px-6">
        {b.guide.faq.map((f) => (
          <li key={f.q}>
            <details className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-[16.5px] font-semibold text-navy-deep [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronDown className="size-5 shrink-0 text-navy transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <p className="pb-5 text-[15.5px] leading-relaxed text-ink">{f.a}</p>
            </details>
          </li>
        ))}
      </ul>
    </Block>
  );
}
