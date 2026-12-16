import { day } from "@/content/site";
import entrance from "@/assets/photos/entrance-lawn.webp";
import { SectionPhoto } from "@/components/site/section-photo";

/** A day here, as a still list: the time, then what happens. Nothing moves with the scroll. */
export function DayTimeline() {
  return (
    <section id="a-day-here" aria-labelledby="day-title" className="section on-photo">
      <SectionPhoto src={entrance} position="50% 60%" />
      <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow text-navy">A day here</p>
          <h2 id="day-title" className="h2 mt-4">
            What their day actually looks like.
          </h2>
          <p className="lede mt-6 max-w-md">The same routine for every guest, kept the way you keep it at home.</p>
        </div>

        <ol className="lg:col-span-7">
          {day.map((d) => (
            <li
              key={d.time}
              className="grid grid-cols-[4.5rem_1fr] gap-5 border-t border-line py-8 sm:grid-cols-[6rem_1fr] lg:grid-cols-[8rem_1fr]"
            >
              <span className="font-display text-[26px] leading-none font-medium text-navy lg:text-[32px]">{d.time}</span>
              <div>
                <h3 className="text-[clamp(1.4rem,2.2vw,1.9rem)] leading-tight font-medium text-navy-deep">{d.title}</h3>
                <p className="mt-3 max-w-lg text-[17px] leading-relaxed text-muted-ink">{d.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
