/** Where a cap sits on a portrait: brim centre and width in percent of the frame, tilt in degrees. */
export type CapFit = { x: number; y: number; w: number; tilt: number; flip?: boolean };

/** A felt Santa cap with a fur brim. The brim's centre is the point it is placed and turned by. */
export function SantaCap({ id, fit }: { id: string; fit: CapFit }) {
  const u = (n: string) => `cap-${id}-${n}`;
  return (
    <svg
      viewBox="0 0 200 180"
      aria-hidden
      className="pointer-events-none absolute overflow-visible"
      style={{
        left: `${fit.x}%`,
        top: `${fit.y}%`,
        width: `${fit.w}%`,
        transform: `translate(-50%, -80%) rotate(${fit.tilt}deg) scaleX(${fit.flip ? -1 : 1})`,
        transformOrigin: "50% 80%",
      }}
    >
      <defs>
        <linearGradient id={u("felt")} x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0" stopColor="#8f1519" />
          <stop offset="0.3" stopColor="#c4262a" />
          <stop offset="0.6" stopColor="#b01e22" />
          <stop offset="1" stopColor="#740f14" />
        </linearGradient>
        <linearGradient id={u("fur")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbf7ef" />
          <stop offset="0.55" stopColor="#e9e2d5" />
          <stop offset="1" stopColor="#b9afa0" />
        </linearGradient>
        <radialGradient id={u("pom")} cx="0.4" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#fdfaf3" />
          <stop offset="0.6" stopColor="#e6dece" />
          <stop offset="1" stopColor="#a99f8f" />
        </radialGradient>
        <filter id={u("fluff")} x="-15%" y="-40%" width="130%" height="180%">
          <feTurbulence type="fractalNoise" baseFrequency="0.16" numOctaves="3" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="9" result="d" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.36  0 0 0 0 0.32  0 0 0 0 0.27  0.9 0 0 0 -0.3" result="s" />
          <feComposite in="s" in2="d" operator="in" result="shade" />
          <feMerge><feMergeNode in="d" /><feMergeNode in="shade" /></feMerge>
          <feGaussianBlur stdDeviation="0.45" />
        </filter>
        <filter id={u("soft")} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" /></filter>
        <clipPath id={u("clip")}><path d={BODY} /></clipPath>
      </defs>
      {/* Shade the brim throws on the forehead */}
      <path d="M22 156Q100 178 178 156" fill="none" stroke="#1a0d08" strokeOpacity="0.45" strokeWidth="14" filter={`url(#${u("soft")})`} />
      <path d={BODY} fill={`url(#${u("felt")})`} />
      <g clipPath={`url(#${u("clip")})`} filter={`url(#${u("soft")})`} fill="none" strokeLinecap="round">
        <path d="M112 22C128 46 150 62 172 90" stroke="#4f080c" strokeOpacity="0.75" strokeWidth="13" />
        <path d="M58 132C62 92 78 60 104 34" stroke="#e8554f" strokeOpacity="0.6" strokeWidth="13" />
        <path d="M132 134C134 108 126 84 112 62" stroke="#5c0a0e" strokeOpacity="0.6" strokeWidth="10" />
        <path d="M10 138Q100 122 190 138" stroke="#4f080c" strokeOpacity="0.65" strokeWidth="14" />
      </g>
      <circle cx="187" cy="108" r="17" fill={`url(#${u("pom")})`} filter={`url(#${u("fluff")})`} />
      <path d="M14 134Q100 114 186 134Q198 139 194 152Q191 165 178 163Q100 148 22 163Q9 165 6 152Q2 139 14 134Z" fill={`url(#${u("fur")})`} filter={`url(#${u("fluff")})`} />
    </svg>
  );
}

const BODY = "M18 146C20 96 44 30 92 14C132 2 170 34 182 66C190 84 194 94 193 106L178 108C172 92 164 82 154 76C170 98 180 120 182 146Z";
