import { ArrowRight } from "lucide-react";
import sideLawn from "@/assets/photos/side-lawn-palms.webp";
import { SectionPhoto } from "@/components/site/section-photo";
import { safety } from "@/content/site";

/** Safety as a visit checklist, every promise already ticked. */
export function Safety() {
  return (
    <section id="safety" aria-labelledby="safety-title" className="section on-photo lg:py-[clamp(3.5rem,9vh,8rem)]!">
      <SectionPhoto src={sideLawn} />
      <div className="wrap grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="min-w-0 lg:col-span-5">
          <p className="eyebrow text-navy">Safety</p>
          <h2 id="safety-title" className="h2 mt-4">
            Six promises. Check every one at your visit.
          </h2>
          <p className="lede mt-6 max-w-md">All six, kept every day. Come and see each one for yourself.</p>

          <div className="mt-10 flex flex-wrap items-center gap-6">
            {/* A full ring: six of six */}
            <div className="relative size-[124px] shrink-0">
              <svg viewBox="0 0 124 124" className="size-full" aria-hidden>
                <circle cx="62" cy="62" r="52" fill="none" stroke="currentColor" strokeWidth="8" className="text-sun" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-navy-deep">
                <span className="font-display text-[34px] leading-none font-semibold tabular-nums">{safety.length}</span>
                <span className="mt-1 text-[11px] font-semibold tracking-[0.16em] text-navy/55 uppercase">of {safety.length}</span>
              </div>
            </div>
            <div>
              <p className="font-display text-[22px] leading-tight font-medium text-navy-deep">Every box ticked.</p>
              <a href="#book" className="btn btn-sun mt-4">
                Come check them in person
                <ArrowRight className="size-4" aria-hidden />
              </a>
            </div>
          </div>
        </div>

        {/* The checklist, on paper */}
        <div className="lg:col-span-7">
          <div className="checklist relative rounded-[20px] bg-cream px-5 py-4 shadow-[0_30px_60px_-30px_rgb(18_28_74/0.5)] ring-1 ring-navy/10 sm:px-8 sm:py-6">
            <div className="flex items-baseline justify-between border-b-2 border-navy pb-3">
              <p className="text-[12px] font-semibold tracking-[0.2em] text-navy uppercase">Visit checklist</p>
              <p className="font-display text-[14px] text-navy/60 italic">Risho&apos;s Paw Lounge</p>
            </div>
            <ol>
              {safety.map((s, i) => (
                <li key={s.title} className="flex items-start gap-4 border-b border-dashed border-navy/20 py-4 last:border-b-0">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border-2 border-navy bg-sun" aria-label="Ticked">
                    <svg viewBox="0 0 24 24" className="size-6 overflow-visible" aria-hidden>
                      <path
                        d="M4 12.5 C 6 14, 8 16.5, 9.5 18.5 C 12 13, 15.5 8, 21 3.5"
                        fill="none"
                        stroke="#121c4a"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-baseline gap-3">
                      <span className="font-display text-[14px] text-navy/45 tabular-nums">0{i + 1}</span>
                      <span className="font-display text-[clamp(1.15rem,1.6vw,1.4rem)] leading-tight font-medium text-navy-deep">{s.title}</span>
                    </p>
                    <p className="mt-1 text-[15px] leading-relaxed text-muted-ink">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
