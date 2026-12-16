import { BedDouble, Cat, Clock3, Gift, HeartHandshake, MapPin, Star, Stethoscope, Tent, Trees, Waves, type LucideIcon } from "lucide-react";
import { business } from "@/content/site";

type Fact = { icon: LucideIcon; label: string };

// Facts only, all from src/content/site.ts or the brief.
const PLACE: Fact[] = [
  { icon: Waves, label: "Dog pool" },
  { icon: Trees, label: "Big lawn" },
  { icon: Tent, label: "Covered play yard" },
  { icon: BedDouble, label: "A suite per dog" },
  { icon: Cat, label: "Separate cat lounge" },
  { icon: MapPin, label: `${business.address.area}, ${business.address.city}` },
];
const TRUST: Fact[] = [
  { icon: Star, label: `${business.rating.value.toFixed(1)} on Google` },
  { icon: Stethoscope, label: `${business.vet}, vet on site 24/7` },
  { icon: HeartHandshake, label: `Behaviourist ${business.behaviourist}` },
  { icon: Clock3, label: "Visits 24/7" },
  { icon: Gift, label: "First visit free" },
];

/**
 * Two ribbons crossing at an angle, one sun and one navy, each gliding slowly on its own
 * (never with the scroll) in opposite directions. Hover pauses both; under reduced motion
 * they stand still. `tone="navy"` leads with the place, `tone="sun"` with the reasons to trust it.
 */
export function Marquee({ tone = "navy" }: { tone?: "navy" | "sun" }) {
  const [front, back] = tone === "sun" ? [TRUST, PLACE] : [PLACE, TRUST];
  return (
    <div className="ribbons relative h-[190px] overflow-hidden bg-cream sm:h-[250px]" aria-label="At a glance" role="region">
      <p className="sr-only">{[...front, ...back].map((f) => f.label).join(". ")}.</p>
      <Ribbon facts={back} tone="navy" className="top-[34%] rotate-[3deg]" reverse />
      <Ribbon facts={front} tone="sun" className="top-[64%] -rotate-[3.5deg]" />
    </div>
  );
}

function Ribbon({
  facts,
  tone,
  className,
  reverse = false,
}: {
  facts: Fact[];
  tone: "navy" | "sun";
  className?: string;
  reverse?: boolean;
}) {
  const sun = tone === "sun";
  // Enough copies to cover the widest screen twice over, so the loop never shows a gap.
  const run = [...facts, ...facts, ...facts];
  const row = (
    <div className="flex shrink-0 items-center" aria-hidden>
      {run.map(({ icon: Icon, label }, i) => (
        <span key={i} className="flex items-center gap-3 px-5 sm:gap-4 sm:px-8">
          <span
            className={`flex size-8 shrink-0 items-center justify-center rounded-full sm:size-10 ${
              sun ? "bg-navy text-sun" : "bg-sun text-navy-deep"
            }`}
          >
            <Icon className="size-4 sm:size-5" strokeWidth={2.2} />
          </span>
          <span
            className={`font-display text-[19px] font-medium whitespace-nowrap italic sm:text-[26px] ${
              sun ? "text-navy-deep" : "text-white"
            }`}
          >
            {label}
          </span>
        </span>
      ))}
    </div>
  );
  return (
    <div
      className={`absolute left-[-10%] w-[120%] -translate-y-1/2 overflow-hidden py-3 shadow-[0_18px_40px_-22px_rgb(18_28_74/0.55)] sm:py-4 ${
        sun ? "bg-sun" : "bg-navy"
      } ${className ?? ""}`}
    >
      <div className={`ribbon-track flex w-max ${reverse ? "ribbon-reverse" : ""}`}>
        {row}
        {row}
      </div>
    </div>
  );
}
