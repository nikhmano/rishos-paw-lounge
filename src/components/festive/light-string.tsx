const BULBS = ["#f2b632", "#e8503a", "#fff3d8", "#4f9a63"];

/** A string of coloured bulbs across the top edge of a section, in even swags. */
export function LightString({ swags = 5, className = "" }: { swags?: number; className?: string }) {
  const per = 6;
  const drop = 26;
  return (
    <div className={`pointer-events-none absolute inset-x-0 top-0 z-[1] h-14 ${className}`} aria-hidden>
      <svg viewBox={`0 0 ${swags * 100} 56`} preserveAspectRatio="none" className="absolute inset-0 size-full text-[#0a1c15]">
        <path
          d={Array.from({ length: swags }, (_, i) => `M${i * 100} 0Q${i * 100 + 50} ${drop * 2} ${i * 100 + 100} 0`).join("")}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {Array.from({ length: swags * per }, (_, i) => {
        const t = ((i % per) + 0.5) / per;
        const color = BULBS[i % BULBS.length];
        return (
          <span
            key={i}
            className="bulb absolute"
            style={{
              left: `${((Math.floor(i / per) + t) / swags) * 100}%`,
              top: drop * 4 * t * (1 - t),
              color,
              animationDelay: `${(i * 0.83) % 4}s`,
            }}
          />
        );
      })}
    </div>
  );
}
