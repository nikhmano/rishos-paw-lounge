import { ArrowRight, Cat, GraduationCap, PartyPopper, PawPrint, Scissors, Stethoscope, type LucideIcon } from "lucide-react";
import kennel from "@/assets/photos/kennel-hall.webp";
import { SectionPhoto } from "@/components/site/section-photo";
import { business, services } from "@/content/site";

/* ---------- What we do: two boarding passes and five luggage tags ---------- */

// Every field reads from the service descriptions in site.ts; nothing here is a new fact.
const passFields: Record<string, { stay: string; includes: string }> = {
  boarding: { stay: "Overnight, for trips away", includes: "Lawn · Pool · Own suite" },
  daycare: { stay: "Drop-off to pickup", includes: "Small-group play · Afternoon nap" },
};
const tagIcons: Record<string, LucideIcon> = {
  cats: Cat,
  vet: Stethoscope,
  training: GraduationCap,
  grooming: Scissors,
  parties: PartyPopper,
};
const TAG_TILTS = [-2, 1.5, -1, 2, -1.5];

export function Services() {
  const lead = services.filter((s) => "lead" in s && s.lead);
  const rest = services.filter((s) => !("lead" in s && s.lead));
  return (
    <section id="services" data-tone="dark" aria-labelledby="services-title" className="section on-photo on-navy text-white">
      <SectionPhoto src={kennel} />
      <div className="wrap">
        <p className="eyebrow text-sun">What we do</p>
        <h2 id="services-title" className="mt-4 max-w-3xl text-[clamp(2.1rem,4.4vw,3.6rem)] leading-[1.04] font-medium">
          Everything your pet needs, under one roof.
        </h2>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {lead.map((s, i) => (
            <BoardingPass key={s.id} id={s.id} n={i + 1} name={s.name} body={s.body} />
          ))}
        </div>

        <ul className="relative -mx-[var(--gutter)] mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gutter)] pb-4 [scrollbar-width:none] sm:mx-0 sm:mt-14 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-x-5 sm:gap-y-8 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-5 [&::-webkit-scrollbar]:hidden">
          {/* One rope for the whole row on desktop; each string hangs from it. */}
          <svg
            aria-hidden
            viewBox="0 0 1000 20"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -inset-x-4 top-0 hidden h-5 w-[calc(100%+2rem)] -translate-y-1 overflow-visible lg:block"
          >
            <path
              d="M0 2 Q100 16 200 4 Q300 16 400 4 Q500 16 600 4 Q700 16 800 4 Q900 16 1000 2"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
              className="text-white/50"
            />
          </svg>
          {rest.map((s, i) => (
            <LuggageTag key={s.id} id={s.id} name={s.name} body={s.body} tilt={TAG_TILTS[i % TAG_TILTS.length]} sun={i % 2 === 1} />
          ))}
        </ul>
      </div>
    </section>
  );
}

// Fixed star positions for the night pass (percent of the main part), so it renders the same every time.
const STARS = [
  [8, 14, 2], [22, 8, 1.5], [36, 18, 1], [48, 6, 2], [58, 22, 1.5], [14, 34, 1], [44, 40, 1.5],
  [30, 52, 1], [6, 62, 1.5], [52, 70, 1], [20, 84, 2], [40, 90, 1], [62, 56, 1], [66, 86, 1.5],
] as const;

function BoardingPass({ id, n, name, body }: { id: string; n: number; name: string; body: string }) {
  const f = passFields[id];
  const night = id === "boarding";
  const ink = night ? "text-white" : "text-navy-deep";
  const soft = night ? "text-white/60" : "text-navy/60";
  return (
    <a href="#book" className="pass-wrap group block h-full transition-transform duration-500 ease-[cubic-bezier(0.3,0.7,0.2,1)] hover:-translate-y-1.5">
      <article className={`pass flex h-full overflow-hidden ${night ? "pass-night" : "pass-day"} ${ink}`}>
        {/* Main part */}
        <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden p-5 sm:p-8">
          {night ? (
            <>
              {STARS.map(([x, y, r], i) => (
                <span
                  key={i}
                  aria-hidden
                  className="star absolute rounded-full bg-white"
                  style={{ left: `${x}%`, top: `${y}%`, width: r * 2, height: r * 2, animationDelay: `${(i * 0.37) % 3}s` }}
                />
              ))}
              <Moon />
            </>
          ) : (
            <SunDisc />
          )}

          <div className={`relative flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase ${soft}`}>
            <PawPrint className={`size-3.5 ${night ? "text-sun" : "text-navy"}`} strokeWidth={2.4} aria-hidden />
            Boarding pass · No. 0{n}
          </div>

          <p className={`relative mt-4 text-[12px] font-semibold tracking-[0.2em] uppercase ${night ? "text-sun" : "text-sun-deep"}`}>
            {night ? "Night flight" : "Day trip"}
          </p>
          <h3 className="relative mt-1 max-w-[60%] font-display text-[clamp(2rem,3.2vw,2.8rem)] leading-[0.95] font-medium">
            {name}
          </h3>

          <dl
            className={`relative mt-7 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-dashed py-5 text-[15px] ${
              night ? "border-white/20" : "border-navy/20"
            }`}
          >
            <Field k="From" v="Your flat" night={night} />
            <Field k="To" v={`${business.address.locality}, ${business.address.area}`} night={night} />
            <Field k="Stay" v={f?.stay ?? ""} night={night} />
            <Field k="Includes" v={f?.includes ?? ""} night={night} />
          </dl>

          <p className={`relative mt-5 text-[15.5px] leading-relaxed ${night ? "text-white/75" : "text-muted-ink"}`}>{body}</p>

          <span
            className={`relative mt-auto inline-flex items-center gap-2 pt-6 text-[15px] font-semibold ${night ? "text-sun" : "text-navy"}`}
          >
            Book a free visit
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </span>
        </div>

        {/* Tear-off stub */}
        <div
          className={`pass-stub relative flex w-16 shrink-0 flex-col items-center justify-between border-l-2 border-dashed py-5 sm:w-[124px] sm:py-6 ${
            night ? "border-white/25 bg-sun text-navy-deep" : "border-navy/25 bg-navy text-white"
          }`}
        >
          <span className="hidden text-[10px] font-semibold tracking-[0.2em] uppercase opacity-70 [writing-mode:vertical-rl] sm:block">Passenger</span>
          <span className="font-display text-[17px] font-semibold italic [writing-mode:vertical-rl] sm:text-[24px]">Your pet</span>
          <span className={`barcode h-12 w-8 sm:h-14 sm:w-14 ${night ? "" : "barcode-light"}`} aria-hidden />
        </div>
      </article>
    </a>
  );
}

/** A crescent moon with a soft glow, drawn as a disc with a bite taken out. */
function Moon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      className="moon pointer-events-none absolute -top-4 right-2 size-[130px] transition-transform duration-700 ease-[cubic-bezier(0.3,0.7,0.2,1)] group-hover:-rotate-12 sm:-top-6 sm:right-4 sm:size-[170px]"
    >
      <defs>
        <mask id="moon-bite">
          <rect width="100" height="100" fill="#fff" />
          <circle cx="64" cy="38" r="34" fill="#000" />
        </mask>
      </defs>
      <g mask="url(#moon-bite)">
        <circle cx="50" cy="50" r="36" fill="#fbe9a6" />
        <circle cx="36" cy="62" r="5" fill="#f1d77a" />
        <circle cx="28" cy="44" r="3" fill="#f1d77a" />
        <circle cx="46" cy="76" r="3.5" fill="#f1d77a" />
      </g>
    </svg>
  );
}

/** A sun with slowly turning rays. */
function SunDisc() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      className="pointer-events-none absolute -top-8 -right-6 size-[160px] sm:-top-10 sm:-right-8 sm:size-[200px]"
    >
      <g className="sun-rays" style={{ transformOrigin: "50px 50px" }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x="48" y="4" width="4" height="15" rx="2" fill="#f6c11d" transform={`rotate(${i * 30} 50 50)`} />
        ))}
      </g>
      <circle cx="50" cy="50" r="24" fill="#f6c11d" />
      <circle cx="50" cy="50" r="24" fill="url(#sun-shine)" />
      <defs>
        <radialGradient id="sun-shine" cx="0.38" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#fff3c4" stopOpacity="0.9" />
          <stop offset="0.6" stopColor="#fff3c4" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}

function Field({ k, v, night }: { k: string; v: string; night: boolean }) {
  return (
    <div className="min-w-0">
      <dt className={`text-[10.5px] font-semibold tracking-[0.18em] uppercase ${night ? "text-white/55" : "text-navy/55"}`}>{k}</dt>
      <dd className="mt-1 font-medium">{v}</dd>
    </div>
  );
}

function LuggageTag({ id, name, body, tilt, sun }: { id: string; name: string; body: string; tilt: number; sun: boolean }) {
  const Icon = tagIcons[id] ?? PawPrint;
  return (
    <li className="relative w-[80%] shrink-0 snap-center pt-9 sm:w-auto">
      {/* The string, from the rope down to the tag's hole */}
      <svg className="pointer-events-none absolute top-0 left-6 h-11 w-8 overflow-visible" viewBox="0 0 32 44" aria-hidden>
        <path d="M6 0 C 6 16, 22 18, 14 42" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-white/60" />
      </svg>
      {/* Hangs from its hole: tilted at rest, swings when the pointer arrives. */}
      <div className="tag-wrap group/tag relative h-full" style={{ rotate: `${tilt}deg`, transformOrigin: "38px 18px" }}>
        <div
          className={`tag relative h-full overflow-hidden px-5 pt-11 ${
            id === "vet" || id === "training" ? "pb-16" : "pb-6"
          } ${sun ? "bg-sun" : "bg-cream"} text-navy-deep`}
        >
          <TagScene id={id} sun={sun} />
          <span
            className={`relative flex size-10 items-center justify-center rounded-full ${sun ? "bg-navy text-sun" : "bg-sun text-navy-deep"}`}
            aria-hidden
          >
            <Icon className="size-[18px]" strokeWidth={2.2} />
          </span>
          <h3 className="relative mt-4 font-display text-[20px] leading-tight font-medium">{name}</h3>
          <p className="relative mt-2 text-[14.5px] leading-relaxed text-navy-deep/70">{body}</p>
        </div>
        <TagTopper id={id} />
      </div>
    </li>
  );
}

/** Things that sit on or over a tag's edge, outside its clipped shape. */
function TagTopper({ id }: { id: string }) {
  if (id === "cats") {
    // A cat sitting on the tag: head and ears over the top edge, tail down the side.
    return (
      <svg aria-hidden viewBox="0 0 120 120" className="pointer-events-none absolute -top-[46px] right-4 h-[120px] w-[120px]">
        <path d="M96 62 C 118 66, 120 92, 106 112" fill="none" stroke="#121c4a" strokeWidth="7" strokeLinecap="round" />
        <path d="M30 62 L36 22 L52 40 L68 40 L84 22 L90 62 Z" fill="#121c4a" />
        <ellipse cx="60" cy="58" rx="32" ry="20" fill="#121c4a" />
        <g className="cat-eyes" style={{ transformOrigin: "60px 52px" }}>
          <ellipse cx="48" cy="52" rx="4.5" ry="5.5" fill="#f6c11d" />
          <ellipse cx="72" cy="52" rx="4.5" ry="5.5" fill="#f6c11d" />
          <ellipse cx="48" cy="52" rx="1.4" ry="4" fill="#121c4a" />
          <ellipse cx="72" cy="52" rx="1.4" ry="4" fill="#121c4a" />
        </g>
        <path d="M57 62 L60 65 L63 62" fill="none" stroke="#f6c11d" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === "parties") {
    // A party hat on the corner, with its bobble.
    return (
      <svg aria-hidden viewBox="0 0 60 70" className="party-hat pointer-events-none absolute -top-9 right-3 h-[70px] w-[60px]">
        <path d="M30 8 L52 64 L8 64 Z" fill="#f6c11d" stroke="#121c4a" strokeWidth="2" strokeLinejoin="round" />
        <path d="M22 28 L38 28 M17 42 L43 42 M12 56 L48 56" stroke="#121c4a" strokeWidth="3" strokeLinecap="round" />
        <circle cx="30" cy="7" r="6" fill="#fff" stroke="#121c4a" strokeWidth="2" />
      </svg>
    );
  }
  return null;
}

/** A small scene inside the tag, behind the text. */
function TagScene({ id, sun }: { id: string; sun: boolean }) {
  const ink = sun ? "#121c4a" : "#1c2c6b";
  if (id === "vet") {
    // A heartbeat that keeps tracing across the tag.
    return (
      <svg aria-hidden viewBox="0 0 200 40" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-3 h-10 w-full opacity-35">
        <path
          className="heartbeat"
          d="M0 22 H60 L70 22 L78 6 L88 36 L96 14 L102 22 H200"
          fill="none"
          stroke={ink}
          strokeWidth="2.2"
          strokeLinejoin="round"
          strokeLinecap="round"
          pathLength={100}
        />
      </svg>
    );
  }
  if (id === "training") {
    // A tennis ball that bounces when the tag is hovered.
    return (
      <svg aria-hidden viewBox="0 0 40 40" className="tennis-ball pointer-events-none absolute right-4 bottom-4 size-9">
        <circle cx="20" cy="20" r="17" fill="#d9e85a" stroke={ink} strokeWidth="1.6" />
        <path d="M5 13 C 14 17, 14 23, 5 27 M35 13 C 26 17, 26 23, 35 27" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === "grooming") {
    // Soap bubbles drifting up.
    return (
      <span aria-hidden className="pointer-events-none absolute inset-0">
        {[
          [78, 8, 0],
          [64, 10, 1.4],
          [86, 7, 2.6],
          [72, 6, 3.6],
        ].map(([x, size, delay], i) => (
          <span
            key={i}
            className="bubble absolute bottom-0 rounded-full border border-white/90 bg-white/30"
            style={{ left: `${x}%`, width: size * 2.6, height: size * 2.6, animationDelay: `${delay}s` }}
          />
        ))}
      </span>
    );
  }
  if (id === "parties") {
    // Confetti scattered over the tag.
    const bits = [
      [12, 70, "#f6c11d", 20], [30, 84, "#1c2c6b", -30], [52, 76, "#e2554f", 45], [70, 88, "#1c2c6b", 10],
      [84, 72, "#f6c11d", -15], [62, 64, "#e2554f", 60], [22, 92, "#e2554f", -50], [90, 90, "#1c2c6b", 35],
    ] as const;
    return (
      <span aria-hidden className="pointer-events-none absolute inset-0">
        {bits.map(([x, y, c, r], i) => (
          <span
            key={i}
            className="absolute h-2 w-1 rounded-[1px]"
            style={{ left: `${x}%`, top: `${y}%`, background: c, rotate: `${r}deg` }}
          />
        ))}
      </span>
    );
  }
  return null;
}
