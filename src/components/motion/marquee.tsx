import { business } from "@/content/site";

// Facts only, all from src/content/site.ts or the brief. The navy band is the place,
// the sun band (just before booking) is why it is safe to book.
const FACTS = {
  navy: ["Pool", "Big lawn", "Covered play yard", "Kennel-hall suites", "Separate cat lounge", `${business.address.area}, ${business.address.city}`],
  sun: [
    `${business.rating.value.toFixed(1)} on Google`,
    `Vet on site 24/7, ${business.vet}`,
    `Behaviourist ${business.behaviourist}`,
    "Visits 24/7",
    "First visit free",
  ],
} as const;

/** A slim, still band of facts, centred and wrapping on small screens. */
export function Marquee({ tone = "navy" }: { tone?: "navy" | "sun" }) {
  const sun = tone === "sun";
  const facts = FACTS[tone];
  return (
    <div
      className={`border-y py-5 sm:py-6 ${sun ? "border-navy/10 bg-sun" : "border-white/10 bg-navy"}`}
      data-tone={sun ? undefined : "dark"}
    >
      <ul className="wrap flex flex-wrap items-center justify-center gap-x-6 gap-y-3 sm:gap-x-9">
        {facts.map((f) => (
          <li
            key={f}
            className={`flex items-center gap-6 text-[12.5px] font-semibold tracking-[0.18em] whitespace-nowrap uppercase sm:gap-9 sm:text-[13.5px] ${
              sun ? "text-navy-deep" : "text-white/90"
            }`}
          >
            <span className={`size-1.5 shrink-0 rounded-full ${sun ? "bg-navy/45" : "bg-sun"}`} aria-hidden />
            {f}
          </li>
        ))}
      </ul>
    </div>
  );
}
