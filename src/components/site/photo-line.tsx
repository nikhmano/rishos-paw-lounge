import Image, { type StaticImageData } from "next/image";

export type HungPhoto = { src: StaticImageData; alt: string; name: string };

// A different lean for every frame, so the line looks hung by hand.
const TILTS = [-2.5, 1.8, -1.2, 2.4, -1.8, 1.2];
// How far the string sags, in px, at its middle.
const SAG = 14;

/** Height of the string at a point x (0 to 1 across the row): a parabola, 0 at the ends. */
const dropAt = (x: number) => SAG * (1 - (2 * x - 1) ** 2);

/**
 * Photos pegged to a sagging string with a few fairy lights, like a line of prints
 * drying in a studio. Polaroid frames, a sun-yellow peg on each, the place's name
 * in the bottom margin. A frame straightens and lifts under the pointer.
 */
export function PhotoLine({ photos, sizes }: { photos: HungPhoto[]; sizes: string }) {
  const n = photos.length;
  // Lights sit between the frames and just inside each end.
  const lights = [0.04, ...photos.slice(1).map((_, i) => (i + 1) / n), 0.96];

  return (
    <div className="relative pt-3">
      <svg
        className="pointer-events-none absolute inset-x-0 top-0 h-[34px] w-full overflow-visible"
        viewBox="0 0 100 34"
        preserveAspectRatio="none"
        aria-hidden
      >
        {/* Control point at twice the sag: a quadratic peaks halfway to it. */}
        <path
          d={`M0 12 Q50 ${12 + SAG * 2} 100 12`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          className="text-navy/45"
        />
      </svg>

      {lights.map((x, i) => (
        <span
          key={i}
          aria-hidden
          className={`fairy-light absolute size-2 -translate-x-1/2 rounded-full ${i % 2 ? "bg-white" : "bg-sun"}`}
          style={{ left: `${x * 100}%`, top: 12 + dropAt(x) - 1, animationDelay: `${(i * 0.7) % 2.4}s` }}
        />
      ))}

      <ul className="relative grid gap-5 sm:gap-8 lg:gap-10" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {photos.map((p, i) => {
          const x = (i + 0.5) / n;
          return (
            <li key={p.name} className="flex justify-center" style={{ paddingTop: dropAt(x) }}>
              <figure
                className="group relative w-[88%] max-w-[220px] origin-top bg-white p-2 pb-0 shadow-[0_18px_34px_-16px_rgb(18_28_74/0.45),0_2px_4px_rgb(18_28_74/0.08)] transition-transform duration-500 ease-[cubic-bezier(0.3,0.7,0.2,1)] hover:-translate-y-1.5 hover:rotate-0! sm:p-2.5 sm:pb-0"
                style={{ rotate: `${TILTS[i % TILTS.length]}deg` }}
              >
                {/* The peg */}
                <span
                  aria-hidden
                  className="absolute -top-3.5 left-1/2 z-[1] h-7 w-2.5 -translate-x-1/2 rounded-[3px] bg-sun shadow-[inset_-2px_0_0_rgb(0_0_0/0.12),0_2px_3px_rgb(18_28_74/0.25)]"
                >
                  <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-navy/70" />
                </span>
                <div className="relative aspect-[4/5] overflow-hidden bg-sand">
                  <Image
                    src={p.src}
                    alt={p.alt}
                    fill
                    placeholder="blur"
                    sizes={sizes}
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                </div>
                <figcaption className="py-2.5 text-center font-display text-[14px] font-medium text-navy-deep italic sm:py-3 sm:text-[16px]">
                  {p.name}
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
