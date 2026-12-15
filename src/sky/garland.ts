// A citrus garland for the foot of the page: a vine with leaves, navel oranges
// and orange blossom, shaded cell by cell for the character grid. What hangs on
// it follows the season: ripe fruit in winter, blossom in early spring, small
// green fruit in summer.
import { Grid, fbm, mix, strokeFor, type RGB } from '../ascii/grid';
import type { GarlandLook } from './palette';

interface Stem { pts: [number, number][]; w: number; id: number }
interface Leaf { x: number; y: number; a: number; len: number; wid: number; id: number }
export interface Fruit { x: number; y: number; r: number; ripe: boolean; id: number }
interface Bloom { x: number; y: number; r: number; rot: number; id: number }

export interface Garland { W: number; H: number; stems: Stem[]; leaves: Leaf[]; fruits: Fruit[]; blooms: Bloom[] }

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildGarland(W: number, H: number, month: number): Garland {
  const rand = rng(23);
  const ripe = month >= 10 || month <= 3;
  const blossom = month === 2 || month === 3;
  const env = (x: number) => Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, x / W)))), 0.55);
  // Narrow screens get smaller foliage, so the garland keeps its airiness; the
  // fruit does not shrink with it, or it drops below the few rows of characters
  // it needs to read as round.
  const k = Math.min(1, Math.max(0.62, W / 900));
  const vineY = (x: number) => H * 0.38 + Math.sin((x / W) * Math.PI * 2.6 + 0.6) * H * 0.09 + Math.sin((x / W) * Math.PI * 6.2) * H * 0.03;
  let id = 1;
  const stems: Stem[] = [], leaves: Leaf[] = [], fruits: Fruit[] = [], blooms: Bloom[] = [];

  // The vine.
  const vine: [number, number][] = [];
  for (let x = W * 0.02; x <= W * 0.98; x += 6) vine.push([x, vineY(x)]);
  stems.push({ pts: vine, w: 3, id: id++ });
  const tangent = (x: number) => Math.atan2(vineY(x + 3) - vineY(x - 3), 6);

  const addLeaf = (x: number, y: number, a: number, scale: number) => {
    let len = (52 + rand() * 34) * scale * k;
    // Keep the tip inside the band rather than cut flat by the canvas edge.
    const sa = Math.sin(a), room = sa < 0 ? y - 3 : H - 3 - y;
    if (Math.abs(sa) * len > room) len = Math.max(len * 0.55, room / Math.max(0.2, Math.abs(sa)));
    leaves.push({ x: x + Math.cos(a) * len * 0.5, y: y + Math.sin(a) * len * 0.5, a, len, wid: len * (0.42 + rand() * 0.1), id: id++ });
  };

  // Leaves along the vine, alternating sides.
  let side = 1;
  for (let x = W * 0.03; x < W * 0.97; x += (13 + rand() * 10) * (0.7 + 0.3 * k)) {
    const e = env(x);
    if (rand() > e * 1.25) continue;
    side = -side;
    addLeaf(x, vineY(x), tangent(x) + side * (0.7 + rand() * 0.6), 0.55 + 0.45 * e);
  }

  // Sprigs: fruit hanging down, blossom reaching up.
  for (let x = W * 0.06 + rand() * 30; x < W * 0.94; x += (95 + rand() * 60) * k) {
    const e = env(x);
    if (e < 0.3) continue;
    const down = rand() < (ripe ? 0.62 : 0.5);
    const a0 = (down ? Math.PI / 2 : -Math.PI / 2) + (rand() - 0.5) * 0.9;
    const x0 = x, y0 = vineY(x);
    const fruiting = down && (ripe || rand() < 0.7);
    const fr = (ripe ? 28 + rand() * 8 : 15 + rand() * 5) * (0.85 + 0.15 * e);
    let len = (20 + rand() * 22) * e * (0.6 + 0.4 * k);
    // A hanging orange must fit above the bottom edge, whole.
    if (fruiting) len = Math.max(4, Math.min(len, (H - 3 - y0 - fr * 1.8) / Math.max(0.5, Math.sin(a0))));
    const bend = (rand() - 0.5) * 0.8;
    const pts: [number, number][] = [];
    for (let k = 0; k <= 6; k++) {
      const s = k / 6, a = a0 + bend * s;
      pts.push([x0 + Math.cos(a) * len * s, y0 + Math.sin(a) * len * s]);
    }
    stems.push({ pts, w: 2, id: id++ });
    const [ex, ey] = pts[pts.length - 1];
    addLeaf(pts[2][0], pts[2][1], a0 - (0.9 + rand() * 0.4), 0.5 + 0.4 * e);
    addLeaf(pts[4][0], pts[4][1], a0 + (0.9 + rand() * 0.4), 0.5 + 0.4 * e);
    if (fruiting) {
      const fy = Math.min(ey + Math.sin(a0) * fr * 0.8, H - 2 - fr);
      fruits.push({ x: ex + Math.cos(a0) * fr * 0.8, y: fy, r: fr, ripe, id: id++ });
    } else if (!down || blossom) {
      const n = blossom ? 3 : 1 + (rand() < 0.5 ? 1 : 0);
      for (let k = 0; k < n; k++) {
        blooms.push({ x: ex + (rand() - 0.5) * 22, y: ey + (rand() - 0.5) * 12, r: (13 + rand() * 6) * (0.75 + 0.25 * k), rot: rand() * Math.PI, id: id++ });
      }
    } else {
      addLeaf(ex, ey, a0, 0.6);
    }
  }
  // A few blooms tucked along the vine itself.
  for (let k = 0; k < (blossom ? 8 : 3); k++) {
    const x = W * (0.15 + rand() * 0.7);
    blooms.push({ x, y: vineY(x) + (rand() - 0.5) * 10, r: 12 + rand() * 5, rot: rand() * Math.PI, id: id++ });
  }
  return { W, H, stems, leaves, fruits, blooms };
}

export interface Wind { x: number; y: number; energy: number }
export interface Drop { fruit: Fruit; dy: number; vy: number; regrow: number }

export interface GarlandFrame {
  cw: number; ch: number; t: number;
  look: GarlandLook;
  wind: Wind | null;
  picked: Set<number>;
  drops: Drop[];
}

const LIGHT = (() => { const v = [-0.45, -0.6, 0.66]; const n = Math.hypot(v[0], v[1], v[2]); return v.map(x => x / n); })();

export function shadeGarland(g: Grid, gl: Garland, f: GarlandFrame) {
  const { cw, ch, look: L, t } = f;
  g.clear();
  const cells = (x0: number, y0: number, x1: number, y1: number, fn: (i: number, px: number, py: number) => void) => {
    const c0 = Math.max(0, Math.floor(x0 / cw)), c1 = Math.min(g.cols - 1, Math.ceil(x1 / cw));
    const r0 = Math.max(0, Math.floor(y0 / ch)), r1 = Math.min(g.rows - 1, Math.ceil(y1 / ch));
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) fn(r * g.cols + c, (c + 0.5) * cw, (r + 0.5) * ch);
  };
  // Pointer wind: a sway that fades with distance.
  const sway = (x: number, y: number, id: number) => {
    if (!f.wind) return 0;
    const k = f.wind.energy * Math.max(0, 1 - Math.hypot(x - f.wind.x, (y - f.wind.y) * 1.4) / 110);
    return k * Math.sin(t * 11 + id * 1.7);
  };

  for (const s of gl.stems) {
    for (let k = 1; k < s.pts.length; k++) {
      const [ax, ay] = s.pts[k - 1], [bx, by] = s.pts[k];
      const glyph = strokeFor(bx - ax, by - ay);
      cells(Math.min(ax, bx) - cw, Math.min(ay, by) - ch, Math.max(ax, bx) + cw, Math.max(ay, by) + ch, (i, px, py) => {
        const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy || 1;
        const u = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l2));
        const dx = (px - (ax + vx * u)) / cw, dy = (py - (ay + vy * u)) / ch;
        if (dx * dx + dy * dy < 0.3) g.put(i, L.wood, 0.75, s.id, false, glyph);
      });
    }
  }

  for (const lf of gl.leaves) {
    const a = lf.a + sway(lf.x, lf.y, lf.id) * 0.3;
    const ca = Math.cos(a), sa = Math.sin(a);
    const facing = Math.sign(-sa * -0.7 + ca * -0.7) || 1; // which half of the leaf faces the light
    const reach = lf.len * 0.55;
    cells(lf.x - reach, lf.y - reach, lf.x + reach, lf.y + reach, (i, px, py) => {
      const dx = px - lf.x, dy = py - lf.y;
      const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
      const s = u / (lf.len / 2);
      if (s <= -1 || s >= 1) return;
      const hw = (lf.wid / 2) * Math.pow(1 - s * s, 0.75) * (1 + 0.15 * s);
      if (Math.abs(v) > hw) return;
      if (lf.wid > ch * 3.4 && Math.abs(v) < ch * 0.25 && Math.abs(s) < 0.6) { g.put(i, L.vein, 0.7, lf.id, false, strokeFor(ca, sa)); return; }
      const lit = 0.55 + 0.32 * (v / hw) * facing - 0.18 * s * s + 0.15 * (fbm(px / 9, py / 9, lf.id, 2) - 0.5);
      const col = lit > 0.7 ? L.leafLit : lit < 0.42 ? L.leafShade : L.leaf;
      g.put(i, col, 0.22 + 0.6 * Math.min(1, Math.max(0, lit)), lf.id);
    });
  }

  for (const b of gl.blooms) {
    const rot = b.rot + sway(b.x, b.y, b.id) * 0.5;
    cells(b.x - b.r, b.y - b.r, b.x + b.r, b.y + b.r, (i, px, py) => {
      const dx = px - b.x, dy = py - b.y, d = Math.hypot(dx, dy) / b.r;
      if (d >= 1) return;
      const th = Math.atan2(dy, dx) - rot;
      const petal = 0.45 + 0.55 * Math.abs(Math.cos(2.5 * th));
      if (d > petal) return;
      if (d < 0.3) g.put(i, L.pistil, 0.95, b.id);
      else g.put(i, L.petal, 0.5 + 0.4 * (1 - d), b.id, true);
    });
  }

  const drawFruit = (fr: Fruit, oy: number, fadeIn: number) => {
    const fx = fr.x + sway(fr.x, fr.y, fr.id) * 2, fy = fr.y + oy;
    cells(fx - fr.r, fy - fr.r, fx + fr.r, fy + fr.r, (i, px, py) => {
      const nx = (px - fx) / fr.r, ny = (py - fy) / fr.r, d2 = nx * nx + ny * ny;
      if (d2 >= 1) return;
      const nz = Math.sqrt(1 - d2);
      const lam = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
      const peel = 0.08 * (fbm(px / 4, py / 4, fr.id, 2) - 0.5);
      let col: RGB = fr.ripe ? mix(L.orange, L.orangeLit, lam) : mix(L.leafShade, L.unripe, lam);
      if (fr.ripe) col = mix(col, L.shine, Math.pow(lam, 14) * 0.9);
      // A dense floor on the shadow side keeps the silhouette round; shade with colour instead.
      g.put(i, col, (0.56 + 0.44 * lam + peel) * fadeIn, fr.id);
    });
  };
  const falling = new Map(f.drops.map(d => [d.fruit.id, d]));
  for (const fr of gl.fruits) {
    const drop = falling.get(fr.id);
    if (drop) {
      if (drop.regrow > 0) drawFruit(fr, 0, Math.min(1, drop.regrow));
      drawFruit(fr, drop.dy, 1);
    } else if (!f.picked.has(fr.id)) drawFruit(fr, 0, 1);
  }
}

/** The fruit under (x, y) px, if any. */
export const fruitAt = (gl: Garland, x: number, y: number) => gl.fruits.find(f => Math.hypot(x - f.x, y - f.y) < f.r * 1.25) ?? null;
