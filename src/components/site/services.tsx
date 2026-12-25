import Image from "next/image";
import { ArrowRight } from "lucide-react";
import kennel from "@/assets/photos/kennel-hall.webp";
import lawnByDay from "@/assets/photos/pool-lawn-portrait.webp";
import lawnByNight from "@/assets/photos/festive/pool-lawn-portrait-night.webp";
import { LightString } from "@/components/festive/light-string";
import { season } from "@/content/season";
import { services } from "@/content/site";

/* ---------- What we do: the same lawn by day and by night, and what else is here ---------- */

const pictures = {
  daycare: { src: lawnByDay, alt: "The pool and lawn in daylight, with a small dog at the water's edge", ask: "daycare", link: "Plan a day" },
  boarding: season.on
    ? { src: lawnByNight, alt: "The same pool and lawn after dark, lit by lamps and string lights", ask: "stay", link: "Plan a stay" }
    : { src: kennel, alt: "The kennel hall, with a suite for each dog", ask: "stay", link: "Plan a stay" },
};

export function Services() {
  const pick = (id: keyof typeof pictures) => ({ ...services.find((s) => s.id === id)!, ...pictures[id] });
  const rest = services.filter((s) => !("lead" in s));
  return (
    <section id="services" data-tone="dark" aria-labelledby="services-title" className="section on-photo on-navy text-white">
      {season.on && <LightString swags={6} />}
      <div className="wrap">
        <h2 id="services-title" className="max-w-3xl text-[clamp(2.1rem,4.4vw,3.6rem)] leading-[1.04] font-medium">
          For the day, or for the whole trip.
        </h2>

        <div className="mt-10 grid gap-x-3 gap-y-12 md:grid-cols-2 lg:mt-14">
          {[pick("daycare"), pick("boarding")].map((s, i) => (
            <a key={s.id} href="#book" data-ask={s.ask} className="group block">
              <div className={`overflow-hidden rounded-2xl ${i ? "md:rounded-l-none" : "md:rounded-r-none"}`}>
                <Image
                  src={s.src}
                  alt={s.alt}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="aspect-[4/3] w-full object-cover object-[50%_72%] transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-[1.03]"
                />
              </div>
              <h3 className="mt-6 text-[clamp(1.7rem,2.6vw,2.3rem)] leading-tight font-medium">{s.name}</h3>
              <p className="mt-3 max-w-[34em] text-[17px] leading-relaxed text-white/80">{s.body}</p>
              <span className="mt-4 inline-flex min-h-11 items-center gap-2 text-[17px] font-semibold text-sun">
                {s.link}
                <ArrowRight className="size-[18px] transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </span>
            </a>
          ))}
        </div>

        <div className="mt-14 grid gap-8 lg:mt-20 lg:grid-cols-12 lg:gap-16">
          <h3 className="text-[clamp(1.5rem,2.2vw,1.9rem)] leading-tight font-medium lg:col-span-4">While they&apos;re here.</h3>
          <dl className="grid gap-x-12 gap-y-7 sm:grid-cols-2 lg:col-span-8">
            {rest.map((s) => (
              <div key={s.id}>
                <dt className="font-display text-[20px] font-medium">{s.name}</dt>
                <dd className="mt-1.5 text-[16px] leading-relaxed text-white/75">{s.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
