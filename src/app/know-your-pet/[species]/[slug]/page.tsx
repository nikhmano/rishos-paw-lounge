import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Poppins } from "next/font/google";
import { createElement, Suspense } from "react";
import { notFound } from "next/navigation";
import {
  Activity as Pulse,
  Bone,
  CalendarDays,
  Check,
  Droplet,
  Ear,
  Eye,
  HeartPulse,
  Mars,
  MessageCircle,
  Plus,
  Scale,
  ShieldPlus,
  Smile,
  Stethoscope,
  Syringe,
  Venus,
  Wind,
} from "lucide-react";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/closing";
import { MobileBar } from "@/components/site/mobile-bar";
import { BreedCard } from "@/components/breeds/breed-card";
import { GuideTabs } from "@/components/breeds/guide-tabs";
import { Art } from "@/components/breeds/art";
import { breedArt, climateArt, type BreedArt } from "@/content/guide-art";
import { type Breed, breedHref, breeds, findBreed, formatTemp, growthAges, speciesLabel } from "@/content/breeds";
import { business, whatsappLink } from "@/content/site";

/* The breed guide, stitched from the Figma "Risho's website" frames. */

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });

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
  ["vet", "Vet visit"],
  ["care", "Care"],
  ["disease", "Disease"],
  ["faq", "FAQs"],
] as const;

/** The Figma's own colours. */
const C = {
  ink: "text-[#323232]",
  body: "text-[#757575]",
  blush: "bg-[#FEEFEC]",
};

/** The Figma frame is 1440 wide with 56px sides: content is 1328. */
const FRAME = "mx-auto w-full max-w-[calc(1328px+var(--gutter)*2)] px-(--gutter)";
const anchor = "scroll-mt-[calc(var(--header-h)+84px)]";

export default function BreedGuidePage({ params }: PageProps<"/know-your-pet/[species]/[slug]">) {
  return (
    // One root, so a route change scrolls to its top and never to the footer.
    <div>
      <Header />
      <main id="main" className={`bg-white ${poppins.className} [&_:is(h1,h2,h3)]:[font-family:inherit]`}>
        <Suspense fallback={<div aria-hidden className="h-[120vh]" />}>
          <BreedGuide params={params} />
        </Suspense>
      </main>
      <Footer />
      <MobileBar />
    </div>
  );
}

async function BreedGuide({ params }: { params: PageProps<"/know-your-pet/[species]/[slug]">["params"] }) {
  const { species, slug } = await params;
  const b = findBreed(species, slug);
  const art = b && breedArt[b.slug];
  if (!b || !art) notFound();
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
      <About b={b} art={art} />
      <Climate b={b} />
      <Diet b={b} art={art} pet={pet} />
      <Activity b={b} art={art} />
      <Vet b={b} art={art} />
      <VetBanner art={art} pet={pet} />
      <Care b={b} art={art} />
      <Disease b={b} art={art} />
      <VetBanner art={art} pet={pet} />
      <Faq b={b} art={art} />

      <section aria-labelledby="more-title" className="pb-16 lg:pb-24">
        <div className={FRAME}>
          <div className="flex items-end justify-between gap-4">
            <h2 id="more-title" className={`text-[clamp(1.4rem,2.4vw,1.9rem)] font-semibold ${C.ink}`}>
              Explore other breeds
            </h2>
            <Link href="/know-your-pet" className={`shrink-0 text-[15px] font-medium underline underline-offset-4 ${C.ink}`}>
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
    </>
  );
}

/** Spaced capitals, centred: every section title in the Figma. */
function Heading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2
      id={`${id}-title`}
      className={`text-center text-[clamp(1.05rem,1.7vw,1.4rem)] font-semibold tracking-[0.12em] uppercase ${C.ink}`}
    >
      {children}
    </h2>
  );
}

/* ---------- About ---------- */

function About({ b, art }: { b: Breed; art: BreedArt }) {
  const g = b.guide;
  const adult = 3; // growthAges[3] is "Adult"
  const heroLeft = ((art.hero.x - 56) / 1328) * 100;
  const heroWidth = (art.hero.w / 1328) * 100;
  return (
    <section id="about" aria-labelledby="breed-title" className={`${anchor} overflow-x-clip pt-6 pb-12 lg:pt-12 lg:pb-16`}>
      <div className={FRAME}>
        <div className="relative text-center">
          <p
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-[-0.1em] overflow-hidden text-[clamp(2.6rem,7vw,4.6rem)] leading-none font-semibold tracking-[0.12em] whitespace-nowrap text-[#F66C51]/10 uppercase select-none"
          >
            {b.name}
          </p>
          <h1 id="breed-title" className={`relative text-[clamp(2.1rem,4.3vw,3.4rem)] leading-[1.1] font-semibold ${C.ink}`}>
            {b.name}
          </h1>
          <p className={`relative mt-4 text-[clamp(1rem,1.5vw,1.35rem)] ${C.body}`}>{b.tagline}.</p>
        </div>

        <div className="relative mt-8 lg:mt-6 lg:min-h-[480px]">
          {/* The Figma's cut-out sits over the cards and the panel */}
          {/* Phones: the photo alone, full width */}
          <Image
            src={art.hero.layers[art.hero.layers.length - 1].f}
            alt={b.photoAlt}
            priority
            quality={90}
            sizes="(max-width: 520px) 100vw, 420px"
            className="mx-auto h-auto w-full max-w-[420px] lg:hidden"
          />
          <div
            aria-hidden
            className="pointer-events-none mx-auto hidden w-full max-w-[520px] lg:absolute lg:block lg:top-[-12px] lg:z-10 lg:mx-0 lg:max-w-none lg:[left:var(--l)] lg:[width:var(--w)]"
            style={{ "--l": `${heroLeft}%`, "--w": `${heroWidth}%` } as React.CSSProperties}
          >
            <Art art={art.hero} alt="" priority vw={100} className="w-full" />
          </div>

          <div className="mt-6 grid gap-8 lg:mt-0 lg:grid-cols-[39%_1fr_34.4%] lg:items-start lg:pt-10">
            <div>
              <h2 className={`text-[20px] font-semibold uppercase ${C.ink}`}>About {b.name}</h2>
              <p className={`mt-3 text-[16px] leading-[1.55] lg:text-[17px] ${C.body}`}>{g.about}</p>
              <div className="mt-8 grid grid-cols-2 gap-3 lg:gap-6">
                {(["male", "female"] as const).map((sex) => {
                  const [h, w] = g.growth[sex][adult];
                  const Icon = sex === "male" ? Mars : Venus;
                  return (
                    <div key={sex} className={`flex gap-3 rounded-2xl ${C.blush} px-4 py-5 lg:gap-4 lg:px-5`}>
                      <Icon className={`mt-5 size-7 shrink-0 ${C.ink}`} strokeWidth={1.6} aria-hidden />
                      <div className="min-w-0">
                        <p className={`text-[16px] font-semibold uppercase ${C.ink}`}>{sex}</p>
                        <p className={`mt-1 text-[14px] leading-snug lg:text-[15px] ${C.body}`}>
                          Ideal height: <span className={C.ink}>{h}</span>
                        </p>
                        <p className={`text-[14px] leading-snug lg:text-[15px] ${C.body}`}>
                          Ideal weight: <span className={C.ink}>{w}</span>
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <details className="group relative z-20 mt-3">
                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center text-[13px] font-semibold text-[#F66C51] underline underline-offset-2 [&::-webkit-details-marker]:hidden">
                  View for all ages
                </summary>
                <div className="grid gap-4 rounded-2xl bg-white p-4 ring-1 ring-[#F66C51]/20 sm:grid-cols-2">
                  {(["male", "female"] as const).map((sex) => (
                    <table key={sex} className="w-full text-left text-[13px]">
                      <caption className={`pb-1 text-left text-[14px] font-semibold capitalize ${C.ink}`}>{sex}</caption>
                      <tbody>
                        {g.growth[sex].map(([h, w], i) => (
                          <tr key={i} className="border-t border-[#eee]">
                            <th scope="row" className={`py-1.5 pr-2 font-medium ${C.ink}`}>
                              {growthAges[i]}
                            </th>
                            <td className={`py-1.5 pr-2 tabular-nums ${C.body}`}>{h}</td>
                            <td className={`py-1.5 tabular-nums ${C.body}`}>{w}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ))}
                </div>
              </details>
            </div>

            <div aria-hidden className="hidden lg:block" />

            <div className="-mx-(--gutter) bg-[#FDEFED] px-(--gutter) py-6 lg:mx-0 lg:mt-[-24px] lg:mr-[calc(var(--gutter)*-1-max(0px,(100vw-1328px-var(--gutter)*2)/2))] lg:rounded-l-[40px] lg:py-8 lg:pr-[calc(var(--gutter)+max(0px,(100vw-1328px-var(--gutter)*2)/2))] lg:pl-6">
              <div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-5 lg:gap-10">
                <dl className="space-y-4">
                  {[
                    ["Size", b.size],
                    ["Life span", b.lifespan],
                    ["Coat", g.coat],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-md border border-[#E3D3D0] px-3 py-3">
                      <dt className={`text-[14px] ${C.body}`}>{k}</dt>
                      <dd className={`mt-1 text-[16px] font-semibold ${C.ink}`}>{v}</dd>
                    </div>
                  ))}
                </dl>
                <div>
                  <p className={`text-[19px] leading-tight font-semibold lg:text-[20px] ${C.ink}`}>Traits &amp; Characteristics</p>
                  <ul className="mt-4 space-y-4 lg:space-y-5">
                    {g.traits.map((t) => (
                      <li key={t.label}>
                        <p className={`text-[16px] font-medium ${C.ink}`}>
                          {t.label}
                          <span className="sr-only">: {t.score} out of 5</span>
                        </p>
                        <div className="mt-2 flex gap-1" aria-hidden>
                          {Array.from({ length: 5 }, (_, i) => (
                            <span key={i} className={`h-2 w-9 ${i < t.score ? "bg-[#A9E01C]" : "bg-[#D3D3D3]"}`} />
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
      </div>
    </section>
  );
}

/* ---------- Heat and cold ---------- */

function Climate({ b }: { b: Breed }) {
  const c = b.guide.climate;
  const cards = [
    { icon: climateArt.sun, art: climateArt.heat, label: "Heat Tolerance", value: formatTemp(c.heat) },
    { icon: climateArt.snow, art: climateArt.cold, label: "Cold Tolerance", value: formatTemp(c.cold) },
  ];
  return (
    <section aria-label="Climate" className="pb-16 lg:pb-24">
      <div className={`${FRAME} grid gap-4 md:grid-cols-2 md:gap-8`}>
        {cards.map((k) => (
          <div key={k.label} className="flex h-28 overflow-hidden rounded-[22px] bg-white shadow-[0_8px_40px_-12px_rgb(0_0_0/0.12)]">
            <Image src={k.icon} alt="" quality={90} sizes="135px" className="h-full w-auto shrink-0" />
            <div className="relative flex-1">
              <Image src={k.art} alt="" fill quality={90} sizes="(min-width: 768px) 513px, 70vw" className="object-cover object-left" />
              <div className="relative px-6 py-4 lg:px-8">
                <p className={`text-[18px] lg:text-[20px] ${C.ink}`}>{k.label}</p>
                <p className={`mt-1 flex items-baseline gap-1.5 ${C.ink}`}>
                  <span className="text-[14px]">Upto</span>
                  <span className="text-[30px] leading-none font-semibold tabular-nums lg:text-[34px]">{k.value}</span>
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Diet ---------- */

const BAR: [RegExp, string][] = [
  [/carb/i, "#DDD7B6"],
  [/protein/i, "#E8B8AC"],
  [/fat/i, "#DCE14B"],
  [/vitamin|mineral|essential/i, "#B7F6F7"],
  [/fib/i, "#6C8B2C"],
];
const barColour = (label: string) => BAR.find(([re]) => re.test(label))?.[1] ?? "#D3D3D3";

function Diet({ b, art, pet }: { b: Breed; art: BreedArt; pet: string }) {
  const d = b.guide.diet;
  return (
    <section id="diet" aria-labelledby="diet-title" className={`${anchor} pb-16 lg:pb-24`}>
      <div className={FRAME}>
        <Heading id="diet">Best diet for {b.name}</Heading>

        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-[44%_1fr] lg:gap-[2.7rem]">
          <div className="relative flex items-center gap-5 lg:block">
            {/* The Figma clips the bowl at the nutrient column: 210 of its 585px */}
            <div className="-ml-(--gutter) w-[36%] shrink-0 overflow-hidden lg:absolute lg:top-0 lg:left-0 lg:ml-0 lg:w-[35.9%]">
              <Art art={art.diet} vw={110} className="w-[278.6%] max-w-none" />
            </div>
            <dl className="relative min-w-0 flex-1 space-y-3 lg:ml-[40%] lg:pt-4">
              {d.nutrients.map((n) => (
                <div key={n.label}>
                  <dt className={`text-[15px] tracking-wide lg:text-[16px] ${C.body}`}>{n.label}</dt>
                  <dd className="mt-1 flex items-center gap-4">
                    <span className={`shrink-0 text-[22px] font-semibold tracking-[0.06em] whitespace-nowrap tabular-nums ${C.ink}`}>{n.range}</span>
                    <span
                      aria-hidden
                      className="h-3.5 min-w-0 rounded-full"
                      style={{ width: `${Math.max(30, n.max * 4.1)}px`, backgroundColor: barColour(n.label) }}
                    />
                  </dd>
                </div>
              ))}
              <div>
                <dt className={`text-[15px] tracking-wide lg:text-[16px] ${C.body}`}>Total Kcal</dt>
                <dd className={`mt-1 text-[22px] font-semibold tracking-[0.06em] tabular-nums ${C.ink}`}>{d.kcal}</dd>
              </div>
            </dl>
          </div>

          <div className="lg:pt-10">
            <h3 className={`text-[22px] lg:text-[24px] ${C.ink}`}>Must have meal for a healthy {pet}</h3>
            <p className={`mt-4 text-[16px] leading-[1.55] lg:text-[17px] ${C.body}`}>{d.meal}</p>
            <h3 className={`mt-10 text-[18px] ${C.ink}`}>What to avoid?</h3>
            <p className={`mt-4 text-[16px] leading-[1.55] lg:text-[17px] ${C.body}`}>{d.avoid}</p>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {d.lookFor.map((x) => (
                <li key={x} className="flex items-center gap-3 rounded-2xl bg-white px-5 py-5 shadow-[0_4px_30px_-8px_rgb(0_0_0/0.12)]">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#E6F3F2]">
                    <Check className="size-4 text-[#05837F]" aria-hidden />
                  </span>
                  <span className={`text-[16px] font-medium ${C.ink}`}>{x}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Organic homely food */}
      <div className="relative mt-16 overflow-x-clip lg:mt-24">
        <div className={`${FRAME} grid gap-8 lg:grid-cols-[52%_1fr]`}>
          <div className="relative z-10">
            <h3 className={`text-[22px] lg:text-[24px] ${C.ink}`}>Organic homely food that your pet might love</h3>
            <p className={`mt-4 text-[16px] leading-[1.55] lg:text-[17px] ${C.body}`}>{d.homeCooked.intro}</p>
            <p className={`mt-8 text-[17px] font-medium ${C.ink}`}>Two must follow steps for home cooked food</p>
            <ol className={`mt-4 list-decimal space-y-3 pl-6 text-[16px] leading-[1.55] lg:text-[17px] ${C.body}`}>
              {d.homeCooked.steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          </div>
          <div className="relative -mr-(--gutter) min-h-[260px] lg:min-h-[480px]">
            <div aria-hidden className="absolute inset-y-0 right-0 left-[2%] rounded-l-[999px] bg-[#E9F6E5]" />
            <Art art={art.veg} vw={110} className="relative top-[4%] w-[120%] max-w-none lg:w-[939px]" />
          </div>
        </div>
        <ol className={`${FRAME} mt-12 grid gap-8 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4 lg:gap-6`}>
          {d.foods.map((f, i) => (
            <li key={f.name} className="flex gap-3">
              <span aria-hidden className="w-12 shrink-0 text-[76px] leading-[0.9] font-bold text-[#CCCCCC]">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className={`text-[19px] font-medium ${C.ink}`}>{f.name}</p>
                  {art.foods[i] && <Art art={art.foods[i]} vw={14} className="w-12 shrink-0" />}
                </div>
                <p className={`mt-2 text-[14px] leading-[1.5] ${C.body}`}>{f.note}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Training and activity ---------- */

function Activity({ b, art }: { b: Breed; art: BreedArt }) {
  const a = b.guide.activity;
  const cards = [
    { title: "Make Your Pet a Smarty Pants!", body: a.mental },
    { title: "Pawsome Physical Fitness", body: a.physical },
    { title: "Professional Pet Training", body: a.training },
  ].slice(0, Math.max(2, art.toys.length));
  return (
    <section id="activity" aria-labelledby="activity-title" className={`${anchor} overflow-x-clip pb-16 lg:pb-24`}>
      <div className={FRAME}>
        <div className="relative">
          <Art art={art.peek} vw={70} className="mx-auto mb-4 w-[72%] lg:absolute lg:top-[-30px] lg:left-[-180px] lg:mb-0 lg:w-[513px]" />
          <div className="relative lg:ml-[20.5%]">
            <Heading id="activity">Training &amp; activity for {b.name}</Heading>
            <p className={`mt-8 rounded-2xl bg-[#E7F7FD] px-6 py-5 text-[16px] leading-[1.55] lg:text-[17px] ${C.body}`}>{a.intro}</p>
          </div>
        </div>
        <ul className={`relative mt-16 grid gap-16 lg:mt-24 lg:gap-8 ${cards.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
          {cards.map((c, i) => (
            <li key={c.title} className="relative rounded-2xl bg-[#F0FAFE] px-6 pt-[76px] pb-8">
              {art.toys[i] && (
                <div
                  className="absolute bottom-[calc(100%-48px)] left-1/2 w-(--w) max-w-[80%] -translate-x-1/2"
                  style={{ "--w": `${art.toys[i].w}px` } as React.CSSProperties}
                >
                  <Art art={art.toys[i]} vw={55} className="w-full" />
                </div>
              )}
              <h3 className={`text-[20px] ${C.ink}`}>{c.title}</h3>
              <p className={`mt-4 text-[15px] leading-[1.55] ${C.body}`}>{c.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Vet visits ---------- */

type Stage = Breed["guide"]["vet"]["stages"][number];

function StageCard({ s }: { s: Stage }) {
  return (
    <li className="rounded-lg bg-[#F9FDF9] px-6 py-6">
      <p className={`text-[19px] font-medium ${C.ink}`}>
        {s.title} ({s.ages}):
      </p>
      {s.visits ? (
        <ul className={`mt-4 list-disc space-y-1.5 pl-5 text-[14.5px] leading-[1.5] ${C.body}`}>
          {s.visits.map((v) => (
            <li key={v.label}>
              <span className={`font-medium ${C.ink}`}>{v.label}</span> ({v.timing}): {v.focus}
            </li>
          ))}
        </ul>
      ) : (
        <dl className={`mt-4 space-y-4 text-[15px] leading-[1.45] ${C.body}`}>
          <div className="flex gap-4">
            <dt>
              <CalendarDays className="size-6 text-[#757575]" strokeWidth={1.3} aria-hidden />
              <span className="sr-only">How often</span>
            </dt>
            <dd>{s.frequency}</dd>
          </div>
          <div className="flex gap-4">
            <dt>
              <Stethoscope className="size-6 text-[#757575]" strokeWidth={1.3} aria-hidden />
              <span className="sr-only">Check-up focus</span>
            </dt>
            <dd>{s.focus}</dd>
          </div>
        </dl>
      )}
    </li>
  );
}

function Vet({ b, art }: { b: Breed; art: BreedArt }) {
  const v = b.guide.vet;
  const half = Math.ceil(v.stages.length / 2);
  return (
    <section id="vet" aria-labelledby="vet-title" className={`${anchor} bg-[#E9F6E5] py-14 lg:py-20`}>
      <div className={FRAME}>
        <Heading id="vet">Vet visits</Heading>
        <div className="mt-10 grid items-center gap-6 lg:grid-cols-[26%_1fr_26%] lg:gap-6">
          <ul className="space-y-6 lg:order-1">
            {v.stages.slice(0, half).map((s) => (
              <StageCard key={s.title} s={s} />
            ))}
          </ul>
          <Art art={art.vet} vw={90} className="mx-auto w-full max-w-[643px] lg:order-2" />
          <ul className="space-y-6 lg:order-3">
            {v.stages.slice(half).map((s) => (
              <StageCard key={s.title} s={s} />
            ))}
          </ul>
        </div>

        <p className={`mt-12 text-center text-[19px] ${C.ink}`}>Vaccination Schedule</p>
        <ol className="mx-auto mt-5 grid max-w-[1032px] grid-cols-2 overflow-hidden rounded-xl border border-[#D3D3D3] bg-white sm:flex">
          <li aria-hidden className="hidden items-center justify-center bg-[#BCD1B5] px-7 sm:flex">
            <Syringe className="size-8 rotate-45 text-[#323232]" strokeWidth={1.2} />
          </li>
          {v.vaccinations.map((x, i) => (
            <li
              key={x.dose}
              className={`border-[#D3D3D3] px-6 py-4 sm:flex-1 sm:border-l ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t sm:border-t-0" : ""}`}
            >
              <p className={`text-[13px] ${C.body}`}>{x.dose}</p>
              <p className={`mt-1 text-[18px] font-semibold ${C.ink}`}>{x.timing}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** The Figma's doctor banner, in Risho's words: one vet, on site. */
function VetBanner({ art, pet }: { art: BreedArt; pet: string }) {
  return (
    <section aria-label="Vet on site" className="py-14 lg:py-16">
      <div className={FRAME}>
        <div className="relative flex flex-col gap-5 rounded-2xl bg-[linear-gradient(90deg,#ffffff_0%,#B6E3EC_100%)] px-6 pt-6 pb-7 sm:flex-row sm:items-center sm:gap-10 sm:py-7 sm:pr-14 sm:pl-[200px]">
          <Art art={art.doctor} vw={36} className="w-28 sm:absolute sm:bottom-0 sm:left-10 sm:w-[143px]" />
          <div className="flex-1">
            <p className={`text-[clamp(1.35rem,2.3vw,2rem)] leading-tight font-medium ${C.ink}`}>A vet on site, day and night.</p>
            <p className={`mt-2 text-[16px] lg:text-[19px] ${C.body}`}>
              {business.vet} is a few steps from every {pet}. Book your free visit now!
            </p>
          </div>
          <Link
            href="/#book"
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-white px-12 text-[17px] font-semibold text-[#05837F] transition-transform hover:-translate-y-0.5 active:translate-y-0"
          >
            Book Now
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- Grooming and care ---------- */

function CareText({ c, className }: { c?: Breed["guide"]["care"][number]; className?: string }) {
  if (!c) return null;
  return (
    <div className={className}>
      <h3 className={`text-[20px] ${C.ink}`}>{c.title}</h3>
      <p className={`mt-3 text-[15px] leading-[1.55] lg:text-[16px] ${C.body}`}>{c.body}</p>
    </div>
  );
}

function Care({ b, art }: { b: Breed; art: BreedArt }) {
  const care = b.guide.care;
  const pick = (t: string) => care.find((c) => c.topic === t);
  const [g0, g1, g2] = art.groom;
  const nails = pick("nails");
  const period = pick("period");
  // Row 2 and row 3 each carry one plain topic; breeds without one of them move the other up.
  const plainA = nails ?? period;
  const plainB = nails ? period : undefined;
  const arch = "bg-[#F5F3DD]";
  return (
    <section id="care" aria-labelledby="care-title" className={`${anchor} overflow-x-clip pb-6 lg:pb-10`}>
      <div className={FRAME}>
        <Heading id="care">Essential grooming and care for {b.name}</Heading>
      </div>

      {/* Row 1: one long arch: grooming, the pet, brushing and bathing */}
      <div className={`mt-10 ${arch} lg:rounded-r-[220px]`}>
        <div className={`${FRAME} grid items-center gap-8 py-10 lg:grid-cols-[36%_1fr_31%] lg:py-12`}>
          <CareText c={pick("grooming")} />
          {g0 && <Art art={g0} vw={80} className="mx-auto w-full max-w-[400px]" />}
          <CareText c={pick("bathing")} />
        </div>
      </div>

      {/* Row 2: ears in a half arch, one plain topic */}
      <div className="mt-8 grid items-center gap-8 lg:grid-cols-2">
        <div className={`${arch} lg:rounded-r-[220px]`}>
          <div className="grid items-center gap-6 px-(--gutter) py-10 sm:grid-cols-[38%_1fr] lg:ml-auto lg:max-w-[calc(664px+var(--gutter))] lg:pr-16 lg:pl-0">
            {g1 && <Art art={g1} vw={55} className="mx-auto w-full max-w-[240px] sm:mx-0" />}
            <CareText c={pick("ears")} />
          </div>
        </div>
        <CareText c={plainA} className="px-(--gutter) lg:max-w-[640px] lg:pr-(--gutter) lg:pl-10" />
      </div>

      {/* Row 3: one plain topic, dental in a half arch with the pet */}
      <div className="mt-8 grid items-center gap-8 lg:grid-cols-2">
        <div className="order-2 lg:order-1">
          <CareText c={plainB} className="px-(--gutter) lg:ml-auto lg:max-w-[calc(664px+var(--gutter))] lg:pr-10" />
        </div>
        <div className={`order-1 ${arch} lg:order-2 lg:rounded-l-[220px]`}>
          <div className="grid items-center gap-6 px-(--gutter) py-10 sm:grid-cols-[1fr_36%] lg:max-w-[calc(664px+var(--gutter))] lg:pl-16">
            <CareText c={pick("dental")} />
            {g2 && <Art art={g2} vw={55} className="mx-auto w-full max-w-[240px] sm:mx-0" />}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Disease ---------- */

const CONDITION_ICONS: [RegExp, typeof Eye][] = [
  [/eye|retina|cataract|pra\b|glaucoma|entropion|cherry/i, Eye],
  [/hip|elbow|joint|dysplasia|luxat|patella|arthritis|spine|disc|ivdd/i, Bone],
  [/thyroid/i, Pulse],
  [/heart|cardio|mitral/i, HeartPulse],
  [/respirat|breath|brachy|trachea|airway/i, Wind],
  [/kidney|urinary|renal|flutd|bladder/i, Droplet],
  [/\bear/i, Ear],
  [/dental|teeth|gum|tooth/i, Smile],
  [/obes|weight/i, Scale],
];
const conditionIcon = (name: string) => CONDITION_ICONS.find(([re]) => re.test(name))?.[1] ?? ShieldPlus;
function ConditionIcon({ name, className }: { name: string; className: string }) {
  return createElement(conditionIcon(name), { className, strokeWidth: 1.4, "aria-hidden": true });
}

type Condition = Breed["guide"]["health"]["conditions"][number];

function ConditionCard({ c }: { c: Condition }) {
  return (
    <li className="rounded-lg bg-[#FBF6FF] px-4 py-5">
      <p className={`flex items-center gap-3 text-[19px] ${C.ink}`}>
        <ConditionIcon name={c.name} className="size-5 shrink-0" />
        {c.name}
      </p>
      <p className={`mt-3 text-[15px] leading-[1.45] ${C.ink}`}>{c.description}</p>
      <dl className="mt-3 space-y-2 text-[15px] leading-[1.45]">
        <div>
          <dt className={`font-medium ${C.ink}`}>Symptoms:</dt>
          <dd className={C.body}>{c.symptoms}</dd>
        </div>
        <div>
          <dt className={`font-medium ${C.ink}`}>How to avoid:</dt>
          <dd className={C.body}>{c.prevention}</dd>
        </div>
      </dl>
    </li>
  );
}

/** The small labelled dot beside the pet, as in the Figma. */
function ConditionTag({ c, side }: { c: Condition; side: "l" | "r" }) {
  const dot = (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#F0E2FE]">
      <ConditionIcon name={c.name} className="size-5" />
    </span>
  );
  return (
    <li aria-hidden className={`hidden items-center gap-3 py-2 text-[17px] lg:flex ${side === "l" ? "justify-end text-right" : ""} ${C.ink}`}>
      {side === "r" && dot}
      {c.name}
      {side === "l" && dot}
    </li>
  );
}

function Disease({ b, art }: { b: Breed; art: BreedArt }) {
  const h = b.guide.health;
  const [c0, c1, c2, c3] = h.conditions;
  const lead = "#555";
  return (
    <section id="disease" aria-labelledby="disease-title" className={`${anchor} pt-10 pb-4 lg:pt-16`}>
      <div className={FRAME}>
        <Heading id="disease">Health conditions for {b.name}</Heading>
        <div className="relative mt-10 grid items-center gap-6 lg:grid-cols-[31.5%_1fr_31.5%]">
          <ul className="space-y-6 lg:order-1">
            {c0 && <ConditionCard c={c0} />}
            {c0 && <ConditionTag c={c0} side="l" />}
            {c2 && <ConditionTag c={c2} side="l" />}
            {c2 && <ConditionCard c={c2} />}
          </ul>
          <div className="relative lg:order-2">
            <Art art={art.health} vw={85} className="mx-auto w-full max-w-[520px]" alt={b.photoAlt} />
            <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden size-full lg:block">
              {["M-6 44 C 6 38, 14 50, 32 48", "M-6 62 C 6 70, 14 56, 30 60", "M106 46 C 94 54, 88 40, 70 44", "M106 62 C 96 56, 90 72, 72 66"].map((d) => (
                <path key={d} d={d} stroke={lead} strokeWidth="1.2" strokeDasharray="5 5" fill="none" vectorEffect="non-scaling-stroke" />
              ))}
            </svg>
          </div>
          <ul className="space-y-6 lg:order-3">
            {c1 && <ConditionCard c={c1} />}
            {c1 && <ConditionTag c={c1} side="r" />}
            {c3 && <ConditionTag c={c3} side="r" />}
            {c3 && <ConditionCard c={c3} />}
          </ul>
        </div>
        <p className={`mx-auto mt-10 max-w-[620px] text-center text-[16px] leading-[1.55] font-medium lg:text-[17px] ${C.ink}`}>{h.outlook}</p>
        <p className={`mx-auto mt-3 max-w-[620px] text-center text-[13px] leading-[1.5] ${C.body}`}>
          General pet-care information. It does not replace advice from a qualified vet.
        </p>
      </div>
    </section>
  );
}

/* ---------- FAQs ---------- */

function Faq({ b, art }: { b: Breed; art: BreedArt }) {
  return (
    <section id="faq" aria-labelledby="faq-title" className={`${anchor} pt-6 pb-16 lg:pb-24`}>
      <div className={FRAME}>
        <Heading id="faq">FAQ&rsquo;s</Heading>
        <div className="mt-10 grid gap-12 lg:grid-cols-[57%_1fr] lg:gap-[6%] lg:px-[3%]">
          <ul className="space-y-4">
            {b.guide.faq.map((f) => (
              <li key={f.q}>
                <details className="group rounded-lg border border-[#E5E5E5] bg-white">
                  <summary
                    className={`flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-[17px] lg:text-[18px] [&::-webkit-details-marker]:hidden ${C.ink}`}
                  >
                    {f.q}
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#B6E3EC] transition-transform group-open:rotate-45">
                      <Plus className="size-5 text-white" strokeWidth={2.2} aria-hidden />
                    </span>
                  </summary>
                  <p className={`px-6 pb-5 text-[15.5px] leading-[1.55] ${C.body}`}>{f.a}</p>
                </details>
              </li>
            ))}
          </ul>
          <div className="text-center lg:pt-[160px]">
            <Art art={art.faq} vw={60} className="mx-auto w-[min(80%,394px)]" />
            <p className={`text-[clamp(2rem,3.4vw,2.8rem)] leading-tight font-semibold ${C.ink}`}>Any Questions?</p>
            <p className={`mx-auto mt-4 max-w-[380px] text-[15px] leading-[1.55] ${C.body}`}>
              Ask us anything about your {b.name} on WhatsApp, or bring your questions to the free visit and meet {business.vet}.
            </p>
            <a
              href={whatsappLink(`Hi Risho's, I have a question about my ${b.name}.`)}
              target="_blank"
              rel="noopener"
              className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#05837F] px-12 text-[17px] font-semibold text-white transition-transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <MessageCircle className="size-5" aria-hidden />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
