const TONES = {
  berry: { light: "#ff6b4a", dark: "#c22a2c", core: "#ffd08a" },
  gold: { light: "#ffdc7c", dark: "#eda52b", core: "#fff6d6" },
  ivory: { light: "#fff3d8", dark: "#eccf9c", core: "#fffaf0" },
} as const;

const pt = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [50 + r * Math.cos(a), 50 + r * Math.sin(a)].map((v) => Number(v.toFixed(2))) as [number, number];
};
const ARMS = [0, 72, 144, 216, 288];

/**
 * The folded paper star that hangs outside homes across Bengaluru at Christmas, lit from inside.
 * Hangs from the top middle of its box: put that point on a string.
 */
export function StarLantern({ tone = "berry", className = "" }: { tone?: keyof typeof TONES; className?: string }) {
  const c = TONES[tone];
  return (
    <svg viewBox="-20 -34 140 178" className={`star-lantern overflow-visible ${className}`} aria-hidden>
      <defs>
        <radialGradient id={`halo-${tone}`}>
          <stop offset="0" stopColor={c.light} stopOpacity="0.55" />
          <stop offset="0.5" stopColor={c.light} stopOpacity="0.16" />
          <stop offset="1" stopColor={c.light} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`core-${tone}`} gradientUnits="userSpaceOnUse" cx="50" cy="50" r="46">
          <stop offset="0" stopColor={c.core} stopOpacity="0.95" />
          <stop offset="0.55" stopColor={c.core} stopOpacity="0.3" />
          <stop offset="1" stopColor={c.core} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="92" fill={`url(#halo-${tone})`} />
      <path d="M50 -34V2" stroke="#e9d7ae" strokeOpacity="0.6" strokeWidth="0.9" />
      {ARMS.map((a) => {
        const tip = pt(50, a), l = pt(20, a - 36), r = pt(20, a + 36);
        return (
          <g key={a}>
            <path d={`M50 50L${l}L${tip}Z`} fill={c.light} />
            <path d={`M50 50L${r}L${tip}Z`} fill={c.dark} />
          </g>
        );
      })}
      <path d={ARMS.map((a, i) => `${i ? "L" : "M"}${pt(50, a)}L${pt(20, a + 36)}`).join("") + "Z"} fill={`url(#core-${tone})`} />
      {/* Punched holes, where the bulb shows through */}
      {ARMS.flatMap((a) => [16, 24, 32].map((r, k) => {
        const [x, y] = pt(r, a);
        return <circle key={`${a}-${r}`} cx={x} cy={y} r={2 - k * 0.45} fill="#fffbe9" />;
      }))}
      {/* Paper tassels from the two feet */}
      {[144, 216].map((a) => {
        const [x, y] = pt(50, a);
        return <path key={a} d={`M${x} ${y}v7m-2.4 0h4.8l1 15h-6.8z`} fill={c.dark} stroke={c.dark} strokeWidth="0.8" />;
      })}
    </svg>
  );
}
