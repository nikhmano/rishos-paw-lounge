/**
 * Relights the lounge's own daytime photos for the festive theme: moonlit base, then warm bulbs
 * on strings whose light falls on the walls, lawn and palms around them.
 * Run: node scripts/light-photos.mjs   (writes src/assets/photos/festive/*.webp)
 *      node scripts/light-photos.mjs side-lawn-palms   (one photo only)
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const IN = "src/assets/photos/";
const OUT = "src/assets/photos/festive/";
const SCALE = 2;
const WARM = [1.0, 0.66, 0.3];

/** Points along a string that sags between two pegs. */
const strand = ([x1, y1], [x2, y2], n, sag) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + sag * 4 * t * (1 - t)];
  });
/** Lights wound round a trunk, from top to bottom. */
const wrap = ([x1, y1], [x2, y2], width, turns) =>
  Array.from({ length: turns }, (_, k) =>
    [-0.42, -0.14, 0.14, 0.42].map((o) => {
      const t = (k + 0.5 + o * 0.5) / turns;
      return [x1 + (x2 - x1) * t + o * width, y1 + (y2 - y1) * t];
    }),
  ).flat();
const line = (pts, per, sag) => pts.slice(1).flatMap((p, i) => strand(pts[i], p, per[i] ?? per[0], sag));

// Garden lamps in the side lawn photo: frosted tubes that glow whole. x, y, width, height.
const TUBES = [[252, 966, 41, 88], [278, 839, 15, 41], [288.5, 765, 11, 25], [289, 795, 9, 21], [863, 780, 30, 45], [668, 725, 6, 9], [522.5, 649, 10, 15]];

const jobs = [
  {
    file: "pool-and-lawn",
    wires: [
      [[352, 72], [806, 62], 78], [[806, 62], [1172, 134], 62], [[1172, 134], [1470, 40], 40],
    ],
    strings: [
      ...strand([352, 72], [806, 62], 17, 78), ...strand([806, 62], [1172, 134], 14, 62), ...strand([1172, 134], [1470, 40], 10, 40),
    ],
    small: [
      ...line([[325, 299], [383, 306], [467, 314], [571, 325], [709, 340], [946, 362]], [4, 5, 6, 8, 12], 9),
      ...line([[946, 362], [1068, 460], [1190, 552], [1320, 650], [1448, 748]], [9, 9, 9, 9], 9),
      ...line([[190, 578], [428, 650], [790, 752], [990, 806]], [13, 19, 10], 9),
      ...wrap([797, 0], [838, 345], 26, 17), ...wrap([914, 0], [928, 352], 17, 17),
    ],
    lamps: [[1066, 488], [412, 680], [782, 782], [425, 321], [643, 351], [828, 381], [178, 334], [295, 318]],
    pool: [320, 455, 190, 80],
  },
  {
    file: "pool-lawn-portrait",
    wires: [[[250, 338], [778, 262], 70], [[778, 262], [1100, 330], 50]],
    strings: [...strand([250, 338], [778, 262], 13, 70), ...strand([778, 262], [1100, 330], 8, 50)],
    small: [
      ...line([[232, 677], [283, 690], [363, 708], [475, 734], [640, 769], [1005, 846]], [3, 4, 6, 8, 14], 11),
      ...line([[0, 962], [92, 1018], [358, 1200], [735, 1430]], [5, 15, 18], 12),
      ...wrap([772, 240], [842, 800], 38, 25),
    ],
    lamps: [[74, 1040], [340, 1225], [984, 1050], [555, 768], [795, 855], [322, 711], [55, 691]],
    pool: [175, 850, 230, 90],
  },
  {
    file: "side-lawn-palms",
    wires: [[[285, 240], [716, 130], 60], [[716, 130], [1040, 40], 50]],
    strings: [],
    skipWires: true,
    small: [
      ...line([[487, 580], [571, 588], [764, 604], [1086, 640]], [6, 11, 15], 13),
      ...line([[290, 474], [558, 482]], [16], 3),
      ...wrap([1010, 0], [1086, 330], 26, 14),
      ...wrap([737, 330], [752, 515], 9, 9), ...wrap([518, 350], [522, 470], 11, 7),
    ],
    lamps: [[239, 690], [286, 606], [562, 594], [745, 610], [394, 512], [272, 1000], [285, 860], [293, 780], [878, 805], [671, 730], [527, 657], [850, 538]],
    tubes: TUBES,
  },
];
// The same lawn on an ordinary night: only the lamps that are really on the walls and in the beds.
jobs.push({ ...jobs[2], out: "side-lawn-palms-lamps", small: [] });
const only = process.argv[2];

const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);

await mkdir(OUT, { recursive: true });
for (const j of jobs.filter((x) => !only || x.file === only)) {
  const { data, info } = await sharp(`${IN}${j.file}.webp`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  // Light map at quarter size: soft anyway, and sixteen times quicker.
  const q = 4, lw = Math.ceil(w / q), lh = Math.ceil(h / q);
  const map = new Float32Array(lw * lh);
  const add = (list, power, r) => {
    for (const [lx, ly] of list)
      for (let y = 0; y < lh; y++)
        for (let x = 0; x < lw; x++) {
          const dx = x * q - lx, dy = (y * q - ly) * 0.85;
          map[y * lw + x] += power / (1 + (dx * dx + dy * dy) / (r * r)) ** 1.5;
        }
  };
  add(j.strings, 0.2, 46);
  add(j.small, 0.17, 26);
  add(j.lamps, 1.1, 46);
  const light = await sharp(Buffer.from(Uint8Array.from(map, (v) => clamp((v / 3) * 255))), { raw: { width: lw, height: lh, channels: 1 } })
    .resize(w, h, { kernel: "cubic", fit: "fill" }).toColourspace("b-w").raw().toBuffer();

  // Where the pool water is, softened so its edge never looks cut out.
  const water = Buffer.alloc(w * h);
  if (j.pool) {
    const [px, py, prx, pry] = j.pool;
    for (let i = 0; i < w * h; i++) {
      const r = data[i * 3] / 255, g = data[i * 3 + 1] / 255, b = data[i * 3 + 2] / 255;
      const d = (((i % w) - px) / prx) ** 2 + ((Math.floor(i / w) - py) / pry) ** 2;
      const teal = Math.max(0, Math.min(1, (g - r - 0.03) * 14)) * Math.max(0, Math.min(1, (b - r + 0.03) * 14));
      water[i] = clamp(255 * teal * Math.max(0, Math.min(1, (1.5 - d) * 1.6)));
    }
  }
  const glow = await sharp(water, { raw: { width: w, height: h, channels: 1 } }).median(5).blur(2.2).toColourspace("b-w").raw().toBuffer();

  const out = Buffer.alloc(w * h * 3);
  for (let i = 0; i < w * h; i++) {
    const r = data[i * 3] / 255, g = data[i * 3 + 1] / 255, b = data[i * 3 + 2] / 255;
    const lum = 0.3 * r + 0.55 * g + 0.15 * b;
    const y = Math.floor(i / w);
    // Flatten the noon sun: pull bright patches down towards the shade.
    const flat = lum > 0.001 ? (0.62 * lum ** 0.8) / lum : 0;
    const sky = Math.max(0, Math.min(1, (b - r - 0.1) * 5)) * Math.max(0, Math.min(1, (lum - 0.42) * 5)) * (y < h * 0.42 ? 1 : 0);
    const amb = 0.36 * (1 - 0.45 * sky);
    const L = (light[i] / 255) * 3 * (1 - sky);
    const pool = (glow[i] / 255) * 0.42;
    const ch = [r, g, b];
    const moon = [0.5, 0.72, 1.12], poolC = [0.35, 1, 0.95];
    for (let c = 0; c < 3; c++) {
      const alb = (lum + (ch[c] - lum) * 0.8) * flat;
      const v = alb * (amb * moon[c] + L * WARM[c] * 1.15 + pool * poolC[c]);
      // Filmic shoulder keeps the lamps from clipping.
      out[i * 3 + c] = clamp(255 * (1 - Math.exp(-v * 1.75)) ** 0.92);
    }
  }

  const S = SCALE;
  const dot = ([x, y], r, glow) =>
    `<circle cx="${x * S}" cy="${y * S}" r="${glow * S}" fill="url(#g)"/><circle cx="${x * S}" cy="${y * S}" r="${r * S}" fill="#fff1c9"/>`;
  const wires = j.skipWires ? "" : j.wires.map(([a, b, sag]) =>
    `<path d="M${a[0] * S} ${a[1] * S} Q${((a[0] + b[0]) / 2) * S} ${((a[1] + b[1]) / 2 + sag * 2) * S} ${b[0] * S} ${b[1] * S}" fill="none" stroke="#0a0f12" stroke-width="${1.6 * S}"/>`).join("");
  // A lamp is a bright heart that fades into its own glow, not a hard dot.
  const inTube = ([x, y]) => (j.tubes ?? []).some(([tx, ty, tw, th]) => x > tx - 4 && x < tx + tw + 4 && y > ty - 4 && y < ty + th + 4);
  const lamps = !j.tubes
    ? j.lamps.map((p) => dot(p, 3, 30)).join("")
    : j.lamps.map(([x, y]) => `<circle cx="${x * S}" cy="${y * S}" r="${30 * S}" fill="url(#g)"/>${inTube([x, y]) ? "" : `<circle cx="${x * S}" cy="${y * S}" r="${8 * S}" fill="url(#h)"/>`}`).join("") +
      j.tubes.map(([x, y, tw, th]) => `<rect x="${x * S}" y="${y * S}" width="${tw * S}" height="${th * S}" rx="${tw * 0.2 * S}" fill="url(#t)"/><ellipse cx="${(x + tw / 2) * S}" cy="${(y + th / 2) * S}" rx="${tw * 1.7 * S}" ry="${th * 1.05 * S}" fill="url(#g)"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * S}" height="${h * S}"><defs><radialGradient id="g"><stop offset="0" stop-color="#ffc869" stop-opacity=".85"/><stop offset=".3" stop-color="#ffa53d" stop-opacity=".32"/><stop offset="1" stop-color="#ff8a1f" stop-opacity="0"/></radialGradient><radialGradient id="h"><stop offset="0" stop-color="#fff6dc"/><stop offset=".3" stop-color="#ffe3a3" stop-opacity=".9"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient><linearGradient id="t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffb95c" stop-opacity=".75"/><stop offset=".5" stop-color="#ffeec4" stop-opacity=".95"/><stop offset="1" stop-color="#ffb95c" stop-opacity=".75"/></linearGradient></defs>${wires}${j.small.map((p) => dot(p, 1.25, 8)).join("")}${j.strings.map((p) => dot(p, 3, 20)).join("")}${lamps}</svg>`;
  await sharp(out, { raw: { width: w, height: h, channels: 3 } })
    .resize(w * S, h * S, { kernel: "lanczos3" })
    .composite([{ input: Buffer.from(svg), blend: "screen" }])
    .webp({ quality: 80 })
    .toFile(`${OUT}${j.out ?? `${j.file}-night`}.webp`);
  console.log(j.file, w * S, h * S);
}
