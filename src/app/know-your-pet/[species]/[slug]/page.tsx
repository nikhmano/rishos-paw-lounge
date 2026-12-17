import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Brain,
  CalendarDays,
  Check,
  Dumbbell,
  GraduationCap,
  HeartPulse,
  Mars,
  MessageCircle,
  Plus,
  Snowflake,
  Stethoscope,
  Sun,
  Syringe,
  Venus,
} from "lucide-react";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/closing";
import { MobileBar } from "@/components/site/mobile-bar";
import { BreedCard } from "@/components/breeds/breed-card";
import { GuideCta } from "@/components/breeds/guide-cta";
import { GuideTabs } from "@/components/breeds/guide-tabs";
import vetPhoto from "@/assets/photos/vet-dr-poornima.webp";
import {
  type Breed,
  breedHref,
  breedPhotos,
  breeds,
  findBreed,
  formatTemp,
  growthAges,
  speciesLabel,
} from "@/content/breeds";
import { business, whatsappLink } from "@/content/site";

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

const TABS = [
  ["about", "About"],
  ["diet", "Diet"],
  ["activity", "Activity"],
  ["vet", "Vet visits"],
  ["care", "Care"],
  ["health", "Health"],
  ["faq", "FAQs"],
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

/** Shaped like the top of the guide, so nothing jumps when it streams in. */
function GuideSkeleton() {
  return (
    <div aria-hidden className="pt-[calc(var(--header-h)+5rem)] pb-16">
      <div className="wrap flex flex-col items-center gap-4">
        <div className="h-14 w-2/3 max-w-md rounded-2xl bg-navy/[0.06]" />
        <div className="h-5 w-1/2 max-w-xs rounded-full bg-navy/[0.06]" />
        <div className="mt-8 aspect-[4/5] w-full max-w-[340px] rounded-[32px] bg-navy/[0.05]" />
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
  const others = breeds
    .filter((x) => x.slug !== b.slug)
    .sort((x, y) => Number(y.species === b.species) - Number(x.species === b.species))
    .slice(0, 4);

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
      <div aria-hidden className="h-(--header-h)" />
      <GuideTabs tabs={TABS} />
      <About b={b} />
      <Climate b={b} />
      <Diet b={b} pet={pet} />
      <Activity b={b} />
      <Vet b={b} />
      <VisitBanner pet={pet} />
      <Care b={b} />
      <Health b={b} />
      <Faq b={b} pet={pet} />

      <section aria-labelledby="more-title" className="pt-4 pb-16 lg:pb-24">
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

/** Centred, spaced capitals: the guide's section heading. */
function Heading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2
      id={`${id}-title`}
      className="text-center text-[clamp(1rem,1.6vw,1.2rem)] font-semibold tracking-[0.18em] text-navy-deep uppercase"
    >
      {children}
    </h2>
  );
}

/** The studio photo on a soft disc; its white background melts into the disc. */
function BreedPhoto({ b, className, sizes, priority }: { b: Breed; className?: string; sizes: string; priority?: boolean }) {
  return (
    <div className={`relative aspect-[4/5] ${className ?? ""}`}>
      <div aria-hidden className="absolute inset-x-[6%] top-[14%] bottom-[2%] rounded-full bg-sun/25" />
      <Image
        src={breedPhotos[b.slug]}
        alt={b.photoAlt}
        fill
        priority={priority}
        placeholder="blur"
        quality={95}
        sizes={sizes}
        className="object-contain mix-blend-multiply"
      />
    </div>
  );
}

const panel = "rounded-[22px] bg-white ring-1 ring-navy/10";

/* About: name, about text, male / female, photo, size, life span, coat and traits */
function About({ b }: { b: Breed }) {
  const g = b.guide;
  const adult = 3; // growthAges[3] is "Adult"
  return (
    <section id="about" aria-labelledby="breed-title" className="scroll-mt-[calc(var(--header-h)+80px)] pt-6 pb-12 lg:pt-10 lg:pb-16">
      <div className="wrap">
        <nav aria-label="Breadcrumb" className="flex items-center justify-center gap-2 text-[13.5px] text-muted-ink">
          <Link href="/know-your-pet" className="inline-flex min-h-11 items-center gap-1.5 hover:text-navy">
            <ArrowLeft className="size-4" aria-hidden />
            Know your pet
          </Link>
          <span aria-hidden>/</span>
          <span>{speciesLabel[b.species].plural}</span>
        </nav>

        <div className="relative mt-2 text-center">
          <p
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-[58%] overflow-hidden font-display text-[clamp(3.4rem,11vw,9.5rem)] leading-none font-medium tracking-[0.02em] whitespace-nowrap text-navy/[0.05] uppercase select-none"
          >
            {b.name}
          </p>
          <h1 id="breed-title" className="relative font-display text-[clamp(2.6rem,6vw,4.6rem)] leading-[1] font-medium tracking-[-0.02em] text-navy-deep">
            {b.name}
          </h1>
          <p className="relative mt-4 text-[clamp(1.05rem,1.6vw,1.3rem)] text-muted-ink">{b.tagline}.</p>
        </div>

        <div className="mt-10 grid items-center gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-8">
          {/* Photo first on a phone */}
          <div className="lg:order-2 lg:col-span-4">
            <BreedPhoto b={b} priority sizes="(min-width: 1024px) 30vw, 80vw" className="mx-auto w-full max-w-[340px] lg:max-w-none" />
          </div>

          <div className="lg:order-1 lg:col-span-4">
            <h2 className="text-[14px] font-semibold tracking-[0.16em] text-navy-deep uppercase">About the {b.name}</h2>
            <p className="mt-3 text-[16px] leading-relaxed text-muted-ink">{g.about}</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {(["male", "female"] as const).map((sex) => {
                const [h, w] = g.growth[sex][adult];
                const Icon = sex === "male" ? Mars : Venus;
                return (
                  <div key={sex} className="rounded-[20px] bg-sun/15 p-4 ring-1 ring-sun/30">
                    <p className="flex items-center gap-2 text-[13px] font-semibold tracking-[0.12em] text-navy-deep uppercase">
                      <Icon className="size-4 text-navy" aria-hidden />
                      {sex}
                    </p>
                    <dl className="mt-2 space-y-0.5 text-[14px] text-muted-ink">
                      <div>
                        <dt className="inline">Ideal height: </dt>
                        <dd className="inline font-medium text-navy-deep tabular-nums">{h}</dd>
                      </div>
                      <div>
                        <dt className="inline">Ideal weight: </dt>
                        <dd className="inline font-medium text-navy-deep tabular-nums">{w}</dd>
                      </div>
                    </dl>
                  </div>
                );
              })}
            </div>
            <details className="group mt-3 rounded-[20px] bg-white ring-1 ring-navy/10">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 text-[14px] font-semibold text-navy [&::-webkit-details-marker]:hidden">
                Height and weight at every age
                <Plus className="size-4 transition-transform group-open:rotate-45" aria-hidden />
              </summary>
              <div className="grid gap-4 px-4 pb-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {(["male", "female"] as const).map((sex) => (
                  <table key={sex} className="w-full text-left text-[13px]">
                    <caption className="pb-1 text-left font-display text-[15px] text-navy-deep capitalize">{sex}</caption>
                    <tbody>
                      {g.growth[sex].map(([h, w], i) => (
                        <tr key={i} className="border-t border-navy/10">
                          <th scope="row" className="py-1.5 pr-2 font-medium text-navy-deep">{growthAges[i]}</th>
                          <td className="py-1.5 pr-2 text-ink tabular-nums">{h}</td>
                          <td className="py-1.5 text-ink tabular-nums">{w}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ))}
              </div>
            </details>
          </div>

          <div className="lg:order-3 lg:col-span-4">
            <div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-4 rounded-[28px] bg-[#fbefd2] p-4 sm:gap-6 sm:p-6">
              <dl className="space-y-3">
                {[
                  ["Size", b.size],
                  ["Life span", b.lifespan],
                  ["Coat", g.coat],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-2xl bg-white/80 px-3.5 py-3 ring-1 ring-navy/[0.07]">
                    <dt className="text-[12.5px] text-muted-ink">{k}</dt>
                    <dd className="mt-0.5 text-[15.5px] font-semibold text-navy-deep">{v}</dd>
                  </div>
                ))}
              </dl>
              <div>
                <p className="font-display text-[18px] leading-tight text-navy-deep">Traits &amp; characteristics</p>
                <ul className="mt-3 space-y-3.5">
                  {g.traits.map((t) => (
                    <li key={t.label}>
                      <p className="text-[14px] font-medium text-navy-deep">
                        {t.label}
                        <span className="sr-only">: {t.score} out of 5</span>
                      </p>
                      <div className="mt-1.5 grid grid-cols-5 gap-1" aria-hidden>
                        {Array.from({ length: 5 }, (_, i) => (
                          <span key={i} className={i < t.score ? "h-1.5 rounded-full bg-sun-deep" : "h-1.5 rounded-full bg-navy/10"} />
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Climate: two wide cards, warm and cool */
function Climate({ b }: { b: Breed }) {
  const c = b.guide.climate;
  const cards = [
    { Icon: Sun, label: "Heat tolerance", value: `Up to ${formatTemp(c.heat)}`, tone: "bg-[linear-gradient(110deg,#fde6c8,#f9c98a)]", icon: "text-sun-deep" },
    { Icon: Snowflake, label: "Cold tolerance", value: `Down to ${formatTemp(c.cold)}`, tone: "bg-[linear-gradient(110deg,#e6ebf8,#c3cdee)]", icon: "text-navy" },
  ];
  return (
    <section aria-label="Climate" className="pb-14 lg:pb-20">
      <div className="wrap grid gap-4 md:grid-cols-2 md:gap-6">
        {cards.map(({ Icon, label, value, tone, icon }) => (
          <div key={label} className="flex overflow-hidden rounded-[22px] bg-white ring-1 ring-navy/10">
            <span className="flex w-20 shrink-0 items-center justify-center sm:w-28">
              <Icon className={`size-10 sm:size-12 ${icon}`} strokeWidth={1.6} aria-hidden />
            </span>
            <div className={`flex-1 px-5 py-5 sm:px-6 sm:py-6 ${tone}`}>
              <p className="text-[15px] text-navy-deep/80">{label}</p>
              <p className="mt-1 font-display text-[clamp(1.8rem,3.4vw,2.6rem)] leading-none font-medium text-navy-deep tabular-nums">{value}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const NUTRIENT_TONES = ["#e6dcc0", "#ecbfae", "#f6c11d", "#bfe8ee", "#8aa05c"];

/* Diet: nutrient balance, the right meal, what to avoid, home cooking and good foods */
function Diet({ b, pet }: { b: Breed; pet: string }) {
  const d = b.guide.diet;
  return (
    <section id="diet" aria-labelledby="diet-title" className="scroll-mt-[calc(var(--header-h)+80px)] pb-14 lg:pb-20">
      <div className="wrap">
        <Heading id="diet">Best diet for a {b.name}</Heading>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <ul className={`${panel} space-y-4 p-5 sm:p-7 lg:col-span-5`}>
            {d.nutrients.map((n, i) => (
              <li key={n.label}>
                <p className="text-[14px] text-muted-ink">{n.label}</p>
                <div className="mt-1 flex items-center gap-4">
                  <span className="w-28 shrink-0 font-display text-[clamp(1.4rem,2.2vw,1.75rem)] leading-none font-medium text-navy-deep tabular-nums">
                    {n.range}
                  </span>
                  <span className="h-3 rounded-full" style={{ width: `${Math.max(8, n.max * 1.6)}%`, backgroundColor: NUTRIENT_TONES[i % NUTRIENT_TONES.length] }} aria-hidden />
                </div>
              </li>
            ))}
            <li className="border-t border-navy/10 pt-4">
              <p className="text-[14px] text-muted-ink">Calories a day</p>
              <p className="mt-1 font-display text-[clamp(1.6rem,2.6vw,2.1rem)] leading-none font-medium text-navy-deep tabular-nums">
                {d.kcal} <span className="text-[0.55em] text-muted-ink">kcal</span>
              </p>
            </li>
          </ul>

          <div className="lg:col-span-7 lg:pt-4">
            <h3 className="font-display text-[clamp(1.4rem,2.4vw,1.9rem)] leading-tight text-navy-deep">Must-have meal for a healthy {pet}</h3>
            <p className="mt-3 text-[16px] leading-relaxed text-muted-ink">{d.meal}</p>
            <h3 className="mt-8 font-display text-[clamp(1.2rem,2vw,1.5rem)] text-navy-deep">What to avoid?</h3>
            <p className="mt-3 text-[16px] leading-relaxed text-muted-ink">{d.avoid}</p>
            <p className="mt-6 text-[14px] font-semibold text-navy-deep">Look for</p>
            <ul className="mt-2 grid gap-3 sm:grid-cols-2">
              {d.lookFor.map((x) => (
                <li key={x} className={`${panel} flex items-center gap-3 px-4 py-3.5 text-[15px] font-medium text-navy-deep`}>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sun/30">
                    <Check className="size-4 text-navy" aria-hidden />
                  </span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 grid gap-8 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <h3 className="font-display text-[clamp(1.4rem,2.4vw,1.9rem)] leading-tight text-navy-deep">Home-cooked food your {pet} might love</h3>
            <p className="mt-3 text-[16px] leading-relaxed text-muted-ink">{d.homeCooked.intro}</p>
          </div>
          <div className="rounded-[28px] bg-[#e8f1e0] p-6 sm:p-8 lg:col-span-6 lg:rounded-l-[200px] lg:pl-24">
            <p className="text-[15px] font-semibold text-navy-deep">Two must-follow steps for home-cooked food</p>
            <ol className="mt-4 space-y-4">
              {d.homeCooked.steps.map((s, i) => (
                <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-ink">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-navy font-display text-[14px] text-white">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-6">
          {d.foods.map((f, i) => (
            <li key={f.name} className="flex gap-3">
              <span aria-hidden className="w-11 shrink-0 text-center font-display text-[4.2rem] leading-[0.8] font-medium text-navy/15">{i + 1}</span>
              <div>
                <p className="font-display text-[20px] text-navy-deep">{f.name}</p>
                <p className="mt-1.5 text-[14px] leading-relaxed text-muted-ink">{f.note}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* Training & activity: intro on a sky card, then mental, physical, training */
function Activity({ b }: { b: Breed }) {
  const a = b.guide.activity;
  const cards = [
    { Icon: Brain, title: "Mental exercise", body: a.mental },
    { Icon: Dumbbell, title: "Physical exercise", body: a.physical },
    { Icon: GraduationCap, title: "Training", body: a.training },
  ];
  return (
    <section id="activity" aria-labelledby="activity-title" className="scroll-mt-[calc(var(--header-h)+80px)] pb-14 lg:pb-20">
      <div className="wrap">
        <Heading id="activity">Training &amp; activity for a {b.name}</Heading>
        <p className="mx-auto mt-8 max-w-4xl rounded-[22px] bg-[#e4f1f8] px-6 py-5 text-center text-[16px] leading-relaxed text-ink sm:px-8">
          {a.intro}
        </p>
        <ul className="mt-6 grid gap-4 md:grid-cols-3 md:gap-6">
          {cards.map(({ Icon, title, body }) => (
            <li key={title} className="rounded-[22px] bg-[#f0f7fb] p-6 ring-1 ring-navy/[0.06]">
              <span className="flex size-12 items-center justify-center rounded-full bg-sun text-navy-deep">
                <Icon className="size-6" aria-hidden />
              </span>
              <p className="mt-4 font-display text-[21px] text-navy-deep">{title}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-ink">{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* Vet visits: life stages around the photo, then the vaccination strip */
function Vet({ b }: { b: Breed }) {
  const v = b.guide.vet;
  const stage = (s: Breed["guide"]["vet"]["stages"][number]) => (
    <li key={s.title} className="rounded-[22px] bg-white/80 p-5 ring-1 ring-navy/[0.06]">
      <p className="font-display text-[19px] text-navy-deep">
        {s.title} <span className="text-[15px] text-muted-ink">({s.ages})</span>
      </p>
      {s.visits ? (
        <ul className="mt-3 space-y-3">
          {s.visits.map((x) => (
            <li key={x.label} className="flex gap-3 text-[14.5px] leading-relaxed text-muted-ink">
              <CalendarDays className="mt-0.5 size-5 shrink-0 text-navy/60" aria-hidden />
              <span>
                <b className="font-semibold text-navy-deep">{x.label}</b> · {x.timing}. {x.focus}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <dl className="mt-3 space-y-3 text-[14.5px] leading-relaxed text-muted-ink">
          <div className="flex gap-3">
            <dt>
              <CalendarDays className="mt-0.5 size-5 text-navy/60" aria-hidden />
              <span className="sr-only">How often</span>
            </dt>
            <dd>{s.frequency}</dd>
          </div>
          <div className="flex gap-3">
            <dt>
              <Stethoscope className="mt-0.5 size-5 text-navy/60" aria-hidden />
              <span className="sr-only">Check-up focus</span>
            </dt>
            <dd>{s.focus}</dd>
          </div>
        </dl>
      )}
    </li>
  );
  const half = Math.ceil(v.stages.length / 2);
  return (
    <section id="vet" aria-labelledby="vet-title" className="scroll-mt-[calc(var(--header-h)+80px)] bg-[#e8f1e0] py-14 lg:py-20">
      <div className="wrap">
        <Heading id="vet">Vet visits</Heading>
        <div className="mt-10 grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
          <ul className="space-y-4 lg:col-span-4">{v.stages.slice(0, half).map(stage)}</ul>
          <BreedPhoto b={b} sizes="(min-width: 1024px) 30vw, 70vw" className="mx-auto hidden w-full max-w-[360px] lg:col-span-4 lg:block" />
          <ul className="space-y-4 lg:col-span-4">{v.stages.slice(half).map(stage)}</ul>
        </div>

        <p className="mt-12 text-center font-display text-[20px] text-navy-deep">Vaccination schedule</p>
        <ol className="mx-auto mt-4 flex max-w-4xl flex-wrap overflow-hidden rounded-[20px] bg-white ring-1 ring-navy/10 sm:flex-nowrap">
          <li aria-hidden className="hidden items-center justify-center bg-[#c9dcbb] px-6 sm:flex">
            <Syringe className="size-7 text-navy-deep" strokeWidth={1.6} />
          </li>
          {v.vaccinations.map((x) => (
            <li key={x.dose} className="w-1/2 border-navy/10 px-5 py-4 not-first:border-l sm:w-auto sm:flex-1 [&:nth-child(4)]:border-l-0 sm:[&:nth-child(4)]:border-l">
              <p className="text-[13px] text-muted-ink">{x.dose}</p>
              <p className="mt-0.5 font-display text-[19px] text-navy-deep">{x.timing}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* A soft invitation between the vet and the care sections */
function VisitBanner({ pet }: { pet: string }) {
  return (
    <section aria-label="Visit Risho's Paw Lounge" className="py-12 lg:py-16">
      <div className="wrap">
        <div className="flex flex-col items-start gap-5 rounded-[24px] bg-[linear-gradient(100deg,#ffffff_0%,#fbefd2_100%)] p-6 ring-1 ring-navy/10 sm:flex-row sm:items-center sm:p-7">
          <span className="relative size-16 shrink-0 overflow-hidden rounded-full ring-2 ring-sun">
            <Image src={vetPhoto} alt="" fill sizes="128px" quality={95} className="object-cover object-top" />
          </span>
          <div className="flex-1">
            <p className="font-display text-[clamp(1.3rem,2.4vw,1.7rem)] leading-tight text-navy-deep">
              {business.vet}, our vet, is on site 24/7.
            </p>
            <p className="mt-1 text-[15px] text-muted-ink">Come and see where your {pet} would stay. The visit is free.</p>
          </div>
          <Link href="/#book" className="btn btn-navy justify-center max-sm:w-full">
            Book a free visit
          </Link>
        </div>
      </div>
    </section>
  );
}

/* Grooming & care: alternating cream arches, like the design */
function Care({ b }: { b: Breed }) {
  return (
    <section id="care" aria-labelledby="care-title" className="scroll-mt-[calc(var(--header-h)+80px)] pb-14 lg:pb-20">
      <div className="wrap">
        <Heading id="care">Grooming &amp; care for a {b.name}</Heading>
        <ul className="mt-10 grid gap-4 md:grid-cols-2 md:gap-x-6 md:gap-y-5">
          {b.guide.care.map((c, i) => {
            const arch = i % 4 === 0 || i % 4 === 3;
            return (
              <li
                key={c.topic}
                className={
                  arch
                    ? `bg-[#f4efdc] p-6 sm:p-8 ${i % 4 === 0 ? "rounded-[28px] md:rounded-r-[160px] md:pr-16" : "rounded-[28px] md:rounded-l-[160px] md:pl-16"}`
                    : "rounded-[28px] p-6 ring-1 ring-navy/10 sm:p-8"
                }
              >
                <p className="font-display text-[21px] text-navy-deep">{c.title}</p>
                <p className="mt-2 text-[15.5px] leading-relaxed text-muted-ink">{c.body}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* Health: lilac cards on either side of the photo */
function Health({ b }: { b: Breed }) {
  const h = b.guide.health;
  const card = (c: Breed["guide"]["health"]["conditions"][number]) => (
    <li key={c.name} className="rounded-[22px] bg-[#f5f0fb] p-5 ring-1 ring-[#e6dcf4]">
      <p className="flex items-center gap-2.5 font-display text-[19px] text-navy-deep">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#e6dcf4]">
          <HeartPulse className="size-4 text-navy" aria-hidden />
        </span>
        {c.name}
      </p>
      <p className="mt-2 text-[14.5px] leading-relaxed text-ink">{c.description}</p>
      <dl className="mt-3 space-y-2 text-[14px] leading-relaxed">
        <div>
          <dt className="font-semibold text-navy-deep">Symptoms:</dt>
          <dd className="text-muted-ink">{c.symptoms}</dd>
        </div>
        <div>
          <dt className="font-semibold text-navy-deep">How to avoid:</dt>
          <dd className="text-muted-ink">{c.prevention}</dd>
        </div>
      </dl>
    </li>
  );
  const half = Math.ceil(h.conditions.length / 2);
  return (
    <section id="health" aria-labelledby="health-title" className="scroll-mt-[calc(var(--header-h)+80px)] pb-14 lg:pb-20">
      <div className="wrap">
        <Heading id="health">Health conditions for a {b.name}</Heading>
        <div className="mt-10 grid items-center gap-4 lg:grid-cols-12 lg:gap-8">
          <ul className="space-y-4 lg:col-span-4">{h.conditions.slice(0, half).map(card)}</ul>
          <BreedPhoto b={b} sizes="(min-width: 1024px) 30vw, 70vw" className="mx-auto hidden w-full max-w-[360px] lg:col-span-4 lg:block" />
          <ul className="space-y-4 lg:col-span-4">{h.conditions.slice(half).map(card)}</ul>
        </div>
        <p className="mx-auto mt-10 max-w-2xl text-center text-[16px] leading-relaxed font-medium text-navy-deep">{h.outlook}</p>
        <p className="mx-auto mt-4 max-w-2xl text-center text-[13.5px] leading-relaxed text-muted-ink">
          This guide gives general pet-care information and does not replace advice from a qualified vet.
        </p>
      </div>
    </section>
  );
}

/* FAQs: questions on the left, a way to ask on the right */
function Faq({ b, pet }: { b: Breed; pet: string }) {
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-[calc(var(--header-h)+80px)] pb-14 lg:pb-20">
      <div className="wrap">
        <Heading id="faq">FAQs</Heading>
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <ul className="space-y-3 lg:col-span-7">
            {b.guide.faq.map((f) => (
              <li key={f.q}>
                <details className={`${panel} group`}>
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[16px] font-medium text-navy-deep [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sun/30 transition-transform group-open:rotate-45">
                      <Plus className="size-4 text-navy" aria-hidden />
                    </span>
                  </summary>
                  <p className="px-5 pb-5 text-[15.5px] leading-relaxed text-muted-ink">{f.a}</p>
                </details>
              </li>
            ))}
          </ul>
          <div className="lg:col-span-5">
            <div className="sticky top-[calc(var(--header-h)+90px)] rounded-[28px] bg-white p-7 text-center ring-1 ring-navy/10">
              <span className="relative mx-auto block size-20 overflow-hidden rounded-full ring-2 ring-sun">
                <Image src={vetPhoto} alt="" fill sizes="160px" quality={95} className="object-cover object-top" />
              </span>
              <p className="mt-4 font-display text-[clamp(1.7rem,3vw,2.2rem)] leading-tight text-navy-deep">Any questions?</p>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-ink">
                Ask us about your {b.name} on WhatsApp, or bring your questions to the free visit and meet {business.vet}.
              </p>
              <div className="mt-6 flex flex-col gap-3">
                <a
                  href={whatsappLink(`Hi Risho's, I have a question about my ${b.name}.`)}
                  target="_blank"
                  rel="noopener"
                  className="btn btn-navy justify-center"
                >
                  <MessageCircle className="size-4" aria-hidden />
                  Ask on WhatsApp
                </a>
                <Link href="/#book" className="btn btn-sun justify-center">
                  Book a free visit for your {pet}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
