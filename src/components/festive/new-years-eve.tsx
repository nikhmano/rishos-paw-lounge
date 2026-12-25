import Image from "next/image";
import { MessageCircle } from "lucide-react";
import lawn from "@/assets/photos/festive/side-lawn-palms-night.webp";
import { LightString } from "@/components/festive/light-string";
import { business } from "@/content/site";

// Every line restates a fact already in src/content/site.ts (the day, safety, the team).
const night = [
  ["19:30", "Dinner", "Evening meal and medicines on time, then a slow hour before bed."],
  ["22:00", "Lights out", "Everyone settled, each dog in a suite of their own."],
  ["00:00", "Midnight", `A person on the premises and ${business.vet} on site. If something looks off, a vet sees your pet then, not in the morning.`],
] as const;

// Bursts far off over the palms: x, y and radius in percent of the photo, colour, delay in seconds.
const BURSTS = [
  [67, 13, 9, "#ffd77a", 0],
  [84, 20, 6.5, "#ff7d5c", 2.3],
  [57, 24, 5, "#fff3d8", 4.4],
] as const;

export function NewYearsEve() {
  return (
    <section id="new-year" data-tone="dark" aria-labelledby="new-year-title" className="section relative overflow-hidden bg-navy-deep text-white">
      <LightString swags={6} />
      <div className="wrap grid items-center gap-12 pt-4 lg:grid-cols-12 lg:gap-16">
        <div className="relative lg:col-span-6">
          <div className="relative aspect-[5/4] overflow-hidden rounded-[22px] lg:aspect-square">
            <Image
              src={lawn}
              alt="The side lawn at Risho's at night: lanterns lit along the fence, lights wound round the palms, fireworks far off in the sky"
              fill
              sizes="(min-width: 1024px) 48vw, 100vw"
              className="object-cover object-top"
            />
            <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMin slice" className="absolute inset-0 size-full" aria-hidden>
              {BURSTS.map(([cx, cy, r, color, delay]) => (
                <g key={cx} className="burst" style={{ transformOrigin: `${cx}px ${cy}px`, animationDelay: `${delay}s` }} stroke={color} strokeLinecap="round">
                  {Array.from({ length: 22 }, (_, i) => {
                    const a = (i / 22) * Math.PI * 2;
                    const far = r * (i % 2 ? 1 : 0.72);
                    const p = (k: number) => [cx + Math.cos(a) * far * k, cy + Math.sin(a) * far * k + k * k * r * 0.08].map((v) => v.toFixed(2)).join(" ");
                    return <path key={i} d={`M${p(0.35)}L${p(1)}`} strokeWidth="0.22" strokeDasharray="0.9 0.5" />;
                  })}
                </g>
              ))}
            </svg>
          </div>
        </div>

        <div className="lg:col-span-6">
          <p className="text-[17px] font-medium text-sun">New Year&apos;s Eve</p>
          <h2 id="new-year-title" className="mt-3 text-[clamp(2.1rem,4.4vw,3.6rem)] leading-[1.04] font-medium">
            When the crackers start, they won&apos;t be alone.
          </h2>
          <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-white/80">
            Midnight on the 31st is a hard hour for a nervous dog. Here is how that night goes at Risho&apos;s.
          </p>
          <ol className="mt-8">
            {night.map(([time, title, body]) => (
              <li key={time} className="grid grid-cols-[5.2rem_1fr] gap-4 border-t border-white/20 py-4 sm:grid-cols-[6.5rem_1fr]">
                <span className="font-display text-[26px] leading-none text-sun tabular-nums sm:text-[30px]">{time}</span>
                <div>
                  <h3 className="text-[20px] leading-tight font-medium">{title}</h3>
                  <p className="mt-1 text-[15.5px] leading-relaxed text-white/75">{body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-3 max-w-lg text-[15.5px] leading-relaxed text-white/75">
            Scared of loud noises? Tell us before drop-off. {business.behaviourist}, our behaviourist, helps anxious dogs settle in.
          </p>
          <a href="#book" data-ask="crackers" className="btn btn-sun mt-7">
            <MessageCircle className="size-[18px]" aria-hidden />
            Tell us about your dog
          </a>
        </div>
      </div>
    </section>
  );
}
