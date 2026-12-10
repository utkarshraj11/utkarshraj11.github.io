// The character field: a ridge of mountains, chaparral hills and a small navel
// orange grove under Riverside's sky. Pure: no DOM. `buildWorld` lays out the
// land for a grid size; `renderFrame` fills a grid of characters and colour
// slots for one moment in time.
import { C } from './palette';
import type { SkyMoment } from './sun';

// ---------- noise ----------

const hash = (x: number, y: number, s = 0) => {
  let h = (x * 374761393 + y * 668265263 + s * 2246822519) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const fade = (t: number) => t * t * (3 - 2 * t);
function noise2(x: number, y: number, s: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  const u = fade(xf), v = fade(yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x: number, y: number, s: number, oct = 3) {
  let sum = 0, amp = 0.5, norm = 0;
  for (let i = 0; i < oct; i++) { sum += noise2(x, y, s + i * 17) * amp; norm += amp; x *= 2.03; y *= 2.03; amp *= 0.5; }
  return sum / norm;
}

// ---------- world ----------

interface Tree { cx: number; cy: number; hw: number; hh: number; back: boolean; id: number }
interface Palm { x: number; top: number; lean: number; id: number }

export interface World {
  cols: number;
  rows: number;
  far: Float32Array;   // top row of the far ridge, per column
  near: Float32Array;  // top row of the near hills
  farPeak: number;     // highest far-ridge row (smallest number)
  horizon: number;     // row the sun sets behind
  trees: Tree[];
  palms: Palm[];
}

const SEED = 11;

export function buildWorld(cols: number, rows: number): World {
  const far = new Float32Array(cols + 2);
  const near = new Float32Array(cols + 2);
  const farBase = rows * 0.62, farAmp = rows * 0.34;
  const nearBase = rows * 0.74, nearAmp = rows * 0.09;
  let farPeak = rows;
  for (let c = 0; c < cols + 2; c++) {
    // A long sweep plus ridgelines: the San Bernardino range seen from town.
    const ridge = fbm(c * 0.014, 3.1, SEED, 3);
    const crest = 1 - Math.abs(noise2(c * 0.04, 9.7, SEED + 5) * 2 - 1);
    far[c] = farBase - farAmp * (0.2 + 1.5 * (ridge - 0.35) + 0.4 * crest * crest);
    near[c] = nearBase - nearAmp * (0.4 + 1.1 * (fbm(c * 0.045, 21.3, SEED + 9, 3) - 0.35));
    farPeak = Math.min(farPeak, far[c]);
  }

  const trees: Tree[] = [];
  const ground = rows - 1;
  // Back row: smaller, set against the hills.
  const backHH = Math.max(1, rows * 0.055), backHW = 3.3;
  const frontHH = Math.max(1.4, rows * 0.095), frontHW = 5.6;
  let id = 0;
  for (let x = 4 + hash(1, 2, SEED) * 4; x < cols + 6; x += 10.5 + hash(x | 0, 3, SEED) * 3) {
    trees.push({ cx: x, cy: ground - frontHH * 2 - backHH - 1.2, hw: backHW, hh: backHH, back: true, id: id++ });
  }
  for (let x = 2 + hash(5, 6, SEED) * 6; x < cols + 8; x += 17 + hash(x | 0, 7, SEED) * 4) {
    trees.push({ cx: x, cy: ground - frontHH - 0.6, hw: frontHW, hh: frontHH, back: false, id: id++ });
  }

  // Two fan palms, like the ones lining Victoria Avenue.
  const palms: Palm[] = (cols < 90 ? [0.84] : [0.15, 0.81]).map((f, i) => ({
    x: Math.round(cols * f + (hash(i, 9, SEED) - 0.5) * 6),
    top: Math.max(1, Math.round(rows * 0.12)),
    lean: (i ? -1 : 1) * (1.2 + hash(i, 10, SEED)),
    id: i,
  }));

  let mean = 0;
  for (let c = 0; c < cols; c++) mean += far[c];
  const horizon = mean / Math.max(1, cols) - 0.5;
  return { cols, rows, far, near, farPeak, horizon, trees, palms };
}

// ---------- frame ----------

export interface Grid { chars: string[]; colors: Uint8Array }
export const makeGrid = (n: number): Grid => ({ chars: new Array<string>(n).fill(' '), colors: new Uint8Array(n) });

export interface Wind { x: number; y: number; energy: number }
export interface Drop { x: number; y: number; vy: number; resting: number; key: number }

export interface FrameState {
  t: number;            // seconds since start
  reveal: number;       // 0 → 1 while the field resolves on load
  moment: SkyMoment;
  wind: Wind | null;
  drops: Drop[];
  picked: Set<number>;  // fruit taken off the trees (cell keys)
}

const PALM = [
  '  \\ \\|/ /  ',
  "'-.\\\\|//.-'",
  ' ---=#=--- ',
  "  / /#\\ \\  ",
  " '  /#\\  ' ",
  '     #     ',
];
const LIT = ['*', ':', '+', '*', "'"];
const MID = ['%', '&', '*', '%', '&'];
const SHADE = ['#', '8', '%', '#', '@'];
const RUSTLE = ["'", '`', ',', '"', '~', '.'];
const CLOUD = ['.', ':', '-', '=', '+', '*'];
const ROCK = [':', '.', ':', "'", '.', ':'];
const BRUSH = [';', ',', ';', '"', ',', ':', ';'];
const NOISE = ['.', ':', '+', '*', '%', '#', '=', '-'];

/** Season of the navel orange: ripe fruit in winter and spring, blossom in March and April. */
function season(month: number) {
  const ripe = month >= 10 || month <= 3;
  return { fruit: ripe ? 0.2 : 0.07, ripe, blossom: month === 2 || month === 3 ? 0.07 : 0, snow: month === 11 || month <= 2 };
}

export const fruitKey = (c: number, r: number) => r * 10000 + c;

/** Is cell (c, r) inside tree `tr`'s canopy? Returns its edge value (0 centre, 1 rim) or -1. */
function canopy(tr: Tree, c: number, r: number) {
  const dx = (c - tr.cx) / tr.hw, dy = (r - tr.cy) / tr.hh;
  const e = dx * dx + dy * dy;
  const rough = 1 + (hash(c, r, tr.id + 40) - 0.5) * 0.5;
  return e < rough ? e / rough : -1;
}

export function isFruit(tr: Tree, c: number, r: number, month: number) {
  const e = canopy(tr, c, r);
  return !tr.back && e >= 0 && e < 0.68 && hash(c, r, 77) < season(month).fruit;
}

export function renderFrame(w: World, g: Grid, s: FrameState) {
  const { cols, rows, far, near } = w;
  const { moment: m, t } = s;
  const sea = season(m.month);
  const night = 1 - Math.min(1, Math.max(0, (m.sunAlt + 14) / 12));
  const set = (i: number, ch: string, col: number) => { g.chars[i] = ch; g.colors[i] = col; };
  g.chars.fill(' ');

  // Sun / moon placement: azimuth across the width (east on the left, looking south), altitude up from the horizon.
  const skyX = (az: number) => ((az - 60) / 240) * cols;
  const skyY = (alt: number) => w.horizon - (alt / 55) * (w.horizon - 1.5);
  const sun = { x: skyX(m.sunAz), y: skyY(m.sunAlt) };
  const moonAlt = Math.min(52, 18 + (-m.sunAlt - 8) * 0.9);
  const moon = { x: skyX((m.sunAz + 180) % 360), y: skyY(moonAlt) };
  const lightFromLeft = sun.x < cols / 2;
  const gust = t * 1.3;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (r >= near[c]) {
        // Chaparral hills: a dense brush band, so it reads as a mass in front of the ridge.
        const depth = r - near[c];
        const h = hash(c, r, 3);
        if (depth < 1) set(i, slopeChar(near, c), C.Near);
        else if (h < 0.4 - depth * 0.05) set(i, BRUSH[Math.floor(h * 100) % BRUSH.length], C.NearFill);
      } else if (r >= far[c]) {
        // Far ridge: outline plus a rock texture that thins out downhill; snow-capped near the peaks in winter.
        const depth = r - far[c];
        const edge = depth < 1 || r < Math.max(far[c - 1] ?? far[c], far[c + 1]) - 0.2;
        const snowy = sea.snow && far[c] - w.farPeak < rows * 0.1 && depth < 2;
        const h = hash(c, r, 5);
        if (edge) set(i, slopeChar(far, c), snowy ? C.Snow : C.Far);
        else if (snowy && h < 0.6) set(i, h < 0.3 ? '*' : "'", C.Snow);
        else if (h < 0.34 - depth * 0.04) set(i, ROCK[Math.floor(h * 100) % ROCK.length], C.FarFill);
      } else {
        // Sky: clouds drift east to west in the upper sky, stars come out at night.
        const lift = Math.max(0, (w.horizon - 2 - r) / Math.max(1, w.horizon - 2)); // 0 at the horizon, 1 at the top
        const n = fbm((c + t * 0.9) * 0.03, r * 0.28 + 4, SEED + 30, 3);
        const d = (n - 0.6) / 0.4 * Math.min(1, lift * 2.2);
        if (d > 0) {
          const k = Math.min(CLOUD.length - 1, Math.floor(d * CLOUD.length * 1.3));
          set(i, CLOUD[k], k >= 3 ? C.CloudLit : C.Cloud);
        } else if (night > 0.05) {
          const h = hash(c, r, 13);
          if (h < 0.022 * night) {
            const tw = Math.sin(t * (1.5 + h * 90) + c) > 0.82;
            set(i, tw ? '+' : h < 0.006 ? '*' : '.', C.Star);
          }
        }
      }
    }
  }

  // Sun and moon only paint sky cells, so they set behind the ridge.
  const sky: Put = (i, ch, col) => { if (Math.floor(i / cols) < far[i % cols]) set(i, ch, col); };
  if (m.sunAlt > -3) drawSun(w, sun.x, sun.y, sky);
  else if (night > 0.4) drawMoon(w, moon.x, moon.y, m.moonPhase, sky);

  // Palms (behind the grove, in front of the hills).
  for (const p of w.palms) drawPalm(w, p, s, set);

  // The grove: back row first, so the front row covers it.
  for (const tr of w.trees) {
    const x0 = Math.max(0, Math.floor(tr.cx - tr.hw - 1)), x1 = Math.min(cols - 1, Math.ceil(tr.cx + tr.hw + 1));
    const y0 = Math.max(0, Math.floor(tr.cy - tr.hh - 1)), y1 = Math.min(rows - 1, Math.ceil(tr.cy + tr.hh + 1));
    for (let r = y0; r <= y1; r++) for (let c = x0; c <= x1; c++) {
      const e = canopy(tr, c, r);
      if (e < 0) continue;
      const i = r * cols + c;
      const h = hash(c, r, tr.id + 90);
      const dx = (c - tr.cx) / tr.hw, dy = (r - tr.cy) / tr.hh;
      const lit = 0.5 + (lightFromLeft ? -dx : dx) * 0.32 - dy * 0.3 + (h - 0.5) * 0.2 - night * 0.25;
      // Wind: the pointer, plus a slow gust rolling across the grove.
      let rustle = Math.sin(c * 0.12 - gust) > 0.975 ? 0.4 : 0;
      if (s.wind) {
        const wx = c - s.wind.x, wy = (r - s.wind.y) * 2;
        rustle += s.wind.energy * Math.max(0, 1 - Math.hypot(wx, wy) / 9);
      }
      if (tr.back) {
        // Back row: sparse, pale crowns, so the front row stands in front of them.
        if (e > 0.78) set(i, dx < -0.55 ? '(' : dx > 0.55 ? ')' : dy < 0 ? '.' : ' ', C.LeafFar);
        else if (h < 0.5) set(i, h < 0.2 ? '*' : ':', C.LeafFar);
        continue;
      }
      if (rustle > 0 && hash(c, r, Math.floor(t * 8)) < rustle) { set(i, RUSTLE[Math.floor(h * RUSTLE.length)], C.LeafLit); continue; }
      // Rounded crown: the rim is drawn as an outline, ( ) at the sides, a soft top, a shaded underside.
      if (e > 0.72) {
        const rim = Math.abs(dx) > 0.62 && Math.abs(dy) < 0.75 ? (dx < 0 ? '(' : ')') : dy < 0 ? (h < 0.5 ? '.' : '-') : '_';
        set(i, rim, dy < 0 && lit > 0.45 ? C.LeafLit : C.Leaf);
        continue;
      }
      if (sea.blossom && hash(c, r, 55) < sea.blossom) { set(i, '*', C.Blossom); continue; }
      if (isFruit(tr, c, r, m.month) && lit > 0.42 && !s.picked.has(fruitKey(c, r))) { set(i, 'o', sea.ripe ? C.Fruit : C.Unripe); continue; }
      // Interior: light glyphs where the sun hits, dense glyphs in shade.
      const ramp = lit > 0.66 ? LIT : lit < 0.36 ? SHADE : MID;
      set(i, ramp[Math.floor(h * ramp.length)], lit > 0.66 ? C.LeafLit : lit < 0.36 ? C.LeafShade : C.Leaf);
    }
    if (!tr.back) {
      // Short trunk under the canopy.
      const cx = Math.round(tr.cx);
      for (let r = Math.ceil(tr.cy + tr.hh * 0.55); r < rows - 1; r++) {
        if (cx < 0 || cx >= cols) continue;
        set(r * cols + cx, r === rows - 2 ? '|' : ')', C.Trunk);
      }
    }
  }

  // Ground.
  const gr = rows - 1;
  for (let c = 0; c < cols; c++) {
    const h = hash(c, gr, 21);
    set(gr * cols + c, h < 0.62 ? '_' : h < 0.8 ? '.' : h < 0.92 ? ',' : '_', C.Ground);
  }

  // Fallen oranges.
  for (const d of s.drops) {
    const c = Math.round(d.x), r = Math.min(gr, Math.round(d.y));
    if (c < 0 || c >= cols || r < 0) continue;
    set(r * cols + c, d.resting > 6 ? 'o' : r >= gr ? 'o' : 'O', C.Fruit);
  }

  // On load the land resolves out of flickering noise, bottom first.
  if (s.reveal < 1) {
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const thr = 0.6 * hash(c, r, 99) + 0.4 * (1 - r / rows);
      if (s.reveal >= thr) continue;
      if (g.chars[i] !== ' ' && s.reveal > thr - 0.22) set(i, NOISE[Math.floor(hash(c, r, Math.floor(t * 20)) * NOISE.length)], C.Noise);
      else g.chars[i] = ' ';
    }
  }
}

function slopeChar(top: Float32Array, c: number) {
  const l = top[Math.max(0, c - 1)], r = top[c + 1];
  const s = r - l;
  if (s < -0.7) return '/';
  if (s > 0.7) return '\\';
  if (top[c] < l && top[c] <= r) return '^';
  return s < -0.25 ? '/' : s > 0.25 ? '\\' : top[c] - Math.floor(top[c]) < 0.5 ? '-' : '_';
}

type Put = (i: number, ch: string, col: number) => void;

function drawSun(w: World, sx: number, sy: number, set: Put) {
  const rx = 3, ry = 1.5;
  const RAY = ['-', '\\', '|', '/'];
  for (let r = Math.floor(sy - ry * 2.3); r <= Math.ceil(sy + ry * 2.3); r++) {
    if (r < 0 || r >= w.rows) continue;
    for (let c = Math.floor(sx - rx * 2.3); c <= Math.ceil(sx + rx * 2.3); c++) {
      if (c < 0 || c >= w.cols) continue;
      const dx = (c - sx) / rx, dy = (r - sy) / ry, d = Math.hypot(dx, dy);
      const i = r * w.cols + c;
      if (d <= 1) set(i, d < 0.55 ? '@' : 'O', C.Sun);
      else if (d > 1.35 && d < 2.2) {
        const a = Math.atan2(dy, dx) / (Math.PI / 4);
        const k = Math.round(a);
        if (Math.abs(a - k) < 0.16) set(i, RAY[((k % 4) + 4) % 4], C.Sun);
      }
    }
  }
}

function drawMoon(w: World, mx: number, my: number, phase: number, set: Put) {
  const illum = (1 - Math.cos(phase * 2 * Math.PI)) / 2;
  if (illum < 0.06) return;
  const rx = 2.2, ry = 1.1, waxing = phase < 0.5;
  for (let r = Math.floor(my - ry); r <= Math.ceil(my + ry); r++) {
    if (r < 0 || r >= w.rows) continue;
    for (let c = Math.floor(mx - rx); c <= Math.ceil(mx + rx); c++) {
      if (c < 0 || c >= w.cols) continue;
      const dx = (c - mx) / rx, dy = (r - my) / ry;
      if (dx * dx + dy * dy > 1) continue;
      // Terminator: the lit part grows from the right while waxing, shrinks to the left while waning.
      const half = Math.sqrt(Math.max(0, 1 - dy * dy));
      const edge = half * Math.cos(phase * 2 * Math.PI);
      const lit = waxing ? dx > edge : dx < -edge;
      if (lit) set(r * w.cols + c, 'o', C.Moon);
    }
  }
}

function drawPalm(w: World, p: Palm, s: FrameState, set: Put) {
  const { rows, cols } = w;
  let push = Math.sin(s.t * 0.7 + p.id * 2) * 0.6;
  if (s.wind) push += s.wind.energy * Math.max(0, 1 - Math.abs(s.wind.x - p.x) / 14) * 1.6;
  const headRow = p.top;
  const trunkTop = headRow + 3;
  // Trunk: a gentle lean from the base to the head.
  const xAt = (r: number) => p.x + p.lean * (1 - (r - trunkTop) / (rows - 1 - trunkTop));
  for (let r = trunkTop; r < rows - 1; r++) {
    const x = Math.round(xAt(r)), nx = Math.round(xAt(r + 1));
    if (x < 0 || x >= cols) continue;
    set(r * cols + x, nx === x ? '|' : nx < x ? '/' : '\\', C.PalmTrunk);
  }
  const hx = Math.round(xAt(trunkTop)) - 5;
  PALM.forEach((line, k) => {
    const r = headRow - 1 + k;
    if (r < 0 || r >= rows) return;
    const shift = k < 2 ? Math.round(push * (2 - k) * 0.7) : 0;
    for (let j = 0; j < line.length; j++) {
      const ch = line[j];
      if (ch === ' ') continue;
      const c = hx + j + shift;
      if (c < 0 || c >= cols) continue;
      set(r * cols + c, ch, ch === '#' ? C.PalmTrunk : C.Palm);
    }
  });
}

/** Which tree, if any, is under (c, r)? */
export function treeAt(w: World, c: number, r: number) {
  let best: Tree | null = null;
  for (const tr of w.trees) if (canopy(tr, Math.round(c), Math.round(r)) >= 0 || Math.hypot((c - tr.cx) / tr.hw, (r - tr.cy) / tr.hh) < 1.25) {
    if (!best || !tr.back) best = tr; // front row wins
  }
  return best;
}

/** The ripe fruit on `tr` nearest to (c, r) that hasn't been picked. */
export function nearestFruit(w: World, tr: Tree, c: number, r: number, month: number, picked: Set<number>) {
  let best: { c: number; r: number } | null = null, bd = Infinity;
  for (let y = Math.floor(tr.cy - tr.hh); y <= Math.ceil(tr.cy + tr.hh); y++) for (let x = Math.floor(tr.cx - tr.hw); x <= Math.ceil(tr.cx + tr.hw); x++) {
    if (!isFruit(tr, x, y, month) || picked.has(fruitKey(x, y))) continue;
    // Skip fruit hidden behind a front-row tree.
    if (tr.back && w.trees.some(o => !o.back && canopy(o, x, y) >= 0)) continue;
    const d = Math.hypot(x - c, (y - r) * 2);
    if (d < bd) { bd = d; best = { c: x, r: y }; }
  }
  return best;
}
