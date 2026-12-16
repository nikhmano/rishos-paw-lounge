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

        <ul className="mt-14 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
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
        <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden p-6 sm:p-8">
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
          className={`pass-stub relative flex w-[92px] shrink-0 flex-col items-center justify-between border-l-2 border-dashed py-6 sm:w-[124px] ${
            night ? "border-white/25 bg-sun text-navy-deep" : "border-navy/25 bg-navy text-white"
          }`}
        >
          <span className="text-[10px] font-semibold tracking-[0.2em] uppercase opacity-70 [writing-mode:vertical-rl]">Passenger</span>
          <span className="font-display text-[20px] font-semibold italic [writing-mode:vertical-rl] sm:text-[24px]">Your pet</span>
          <span className={`barcode h-14 w-10 sm:w-14 ${night ? "" : "barcode-light"}`} aria-hidden />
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
    <li className="relative pt-7">
      {/* The string, from above down to the tag's hole */}
      <svg className="pointer-events-none absolute top-0 left-6 h-9 w-8 overflow-visible" viewBox="0 0 32 36" aria-hidden>
        <path d="M2 0 C 2 14, 24 12, 14 34" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-white/55" />
      </svg>
      <div
        className="tag-wrap h-full origin-top-left transition-transform duration-500 ease-[cubic-bezier(0.3,0.7,0.2,1)] hover:-translate-y-1 hover:rotate-0!"
        style={{ rotate: `${tilt}deg` }}
      >
        <div className={`tag h-full px-5 pt-11 pb-6 ${sun ? "bg-sun" : "bg-cream"} text-navy-deep`}>
          <span
            className={`flex size-10 items-center justify-center rounded-full ${sun ? "bg-navy text-sun" : "bg-sun text-navy-deep"}`}
            aria-hidden
          >
            <Icon className="size-[18px]" strokeWidth={2.2} />
          </span>
          <h3 className="mt-4 font-display text-[20px] leading-tight font-medium">{name}</h3>
          <p className="mt-2 text-[14.5px] leading-relaxed text-navy-deep/70">{body}</p>
        </div>
      </div>
    </li>
  );
}
