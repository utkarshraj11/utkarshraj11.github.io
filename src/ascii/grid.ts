// A tiny image-to-ASCII renderer. A scene "shades" every cell of a grid with a
// colour and an amount of ink (0–1); drawing turns ink into a glyph from a
// density ramp, tints it with the cell's colour over the page, and draws
// directional strokes (/ \ | - _) along the outlines of shapes that ask for them.

export type RGB = [number, number, number];

/** Light → dense. */
export const RAMP = ['.', ':', '+', '*', 'x', 'o', '%', '#', '@'];

// ---------- noise ----------

export const hash = (x: number, y: number, s = 0) => {
  let h = (x * 374761393 + y * 668265263 + s * 2246822519) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const fade = (t: number) => t * t * (3 - 2 * t);
export function noise2(x: number, y: number, s: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  const u = fade(xf), v = fade(yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x: number, y: number, s: number, oct = 3) {
  let sum = 0, amp = 0.5, norm = 0;
  for (let i = 0; i < oct; i++) { sum += noise2(x, y, s + i * 17) * amp; norm += amp; x *= 2.03; y *= 2.03; amp *= 0.5; }
  return sum / norm;
}
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// ---------- grid ----------

export class Grid {
  readonly cols: number;
  readonly rows: number;
  readonly n: number;
  readonly rgb: Float32Array;
  readonly ink: Float32Array;
  /** Shape id per cell (0 = none). Cells whose shape has `edges` get outline strokes. */
  readonly id: Int32Array;
  readonly edges: Uint8Array;
  /** An explicit glyph for the cell, overriding ink and edges. */
  readonly glyph: (string | null)[];

  constructor(cols: number, rows: number) {
    this.cols = cols;
    this.rows = rows;
    this.n = cols * rows;
    this.rgb = new Float32Array(this.n * 3);
    this.ink = new Float32Array(this.n);
    this.id = new Int32Array(this.n);
    this.edges = new Uint8Array(this.n);
    this.glyph = new Array<string | null>(this.n).fill(null);
  }

  clear() {
    this.ink.fill(0); this.id.fill(0); this.edges.fill(0); this.glyph.fill(null);
  }

  put(i: number, c: RGB, ink: number, id = 0, edges = false, glyph: string | null = null) {
    this.rgb[i * 3] = c[0]; this.rgb[i * 3 + 1] = c[1]; this.rgb[i * 3 + 2] = c[2];
    this.ink[i] = ink; this.id[i] = id; this.edges[i] = edges ? 1 : 0; this.glyph[i] = glyph;
  }
}

/** The stroke for a segment heading in direction (dx, dy) on screen (y down). */
export function strokeFor(dx: number, dy: number) {
  let a = Math.atan2(dy, dx) * 180 / Math.PI;
  a = ((a % 180) + 180) % 180;
  if (a < 22.5 || a >= 157.5) return '-';
  if (a < 67.5) return '\\';
  if (a < 112.5) return '|';
  return '/';
}

/** Outline stroke for cell (c, r) of its shape, or null when the cell is inside. */
function edgeGlyph(g: Grid, c: number, r: number, cw: number, ch: number) {
  const id = g.id[r * g.cols + c];
  // Off the grid counts as inside, so shapes running off the edge aren't outlined there.
  const m = (x: number, y: number) => (x < 0 || y < 0 || x >= g.cols || y >= g.rows ? 1 : g.id[y * g.cols + x] === id ? 1 : 0);
  const n = m(c - 1, r - 1) + m(c, r - 1) + m(c + 1, r - 1) + m(c - 1, r) + m(c + 1, r) + m(c - 1, r + 1) + m(c, r + 1) + m(c + 1, r + 1);
  if (n === 8 || n <= 1) return null; // inside, or a lone cell: let the ramp draw it
  // Only cells touching the outside directly (not just diagonally), so outlines are one cell thick.
  if (m(c, r - 1) && m(c, r + 1) && m(c - 1, r) && m(c + 1, r)) return null;
  // Sobel: the gradient points into the shape; the outline runs across it.
  const gx = (m(c + 1, r - 1) + 2 * m(c + 1, r) + m(c + 1, r + 1)) - (m(c - 1, r - 1) + 2 * m(c - 1, r) + m(c - 1, r + 1));
  const gy = (m(c - 1, r + 1) + 2 * m(c, r + 1) + m(c + 1, r + 1)) - (m(c - 1, r - 1) + 2 * m(c, r - 1) + m(c + 1, r - 1));
  if (!gx && !gy) return null;
  const s = strokeFor(-gy / ch, gx / cw);
  if (s === '-') return gy < 0 ? '_' : '-';
  return s;
}

/**
 * Fix the outlines of every shape drawn so far into explicit glyphs, so that
 * whatever is drawn over them next (an arm, a note) doesn't grow outlines of its own.
 */
export function bakeEdges(g: Grid, cw: number, ch: number) {
  const out: [number, string][] = [];
  for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
    const i = r * g.cols + c;
    if (!g.edges[i] || g.glyph[i]) continue;
    const e = edgeGlyph(g, c, r, cw, ch);
    if (e) out.push([i, e]);
  }
  for (const [i, e] of out) g.glyph[i] = e;
  g.edges.fill(0);
}

/** The glyph a cell draws as: its explicit glyph, an outline stroke, or the ink ramp. */
export function cellGlyph(g: Grid, c: number, r: number, cw: number, ch: number) {
  const i = r * g.cols + c;
  return g.glyph[i] ?? ((g.edges[i] && edgeGlyph(g, c, r, cw, ch)) || RAMP[Math.min(RAMP.length - 1, Math.floor(g.ink[i] * RAMP.length))]);
}

/** Linear steps through [position, value] stops. */
export function ramp(stops: [number, number][], x: number) {
  if (x <= stops[0][0]) return stops[0][1];
  for (let k = 1; k < stops.length; k++) {
    const [x1, v1] = stops[k];
    if (x <= x1) { const [x0, v0] = stops[k - 1]; return v0 + ((v1 - v0) * (x - x0)) / (x1 - x0 || 1); }
  }
  return stops[stops.length - 1][1];
}

export interface DrawOptions {
  cw: number;
  ch: number;
  fontPx: number;
  font: string;
  bg: RGB;
  /** How visible the faintest ink is (0–1). */
  floor: number;
  /** 0 → 1 while the field resolves from noise on load. */
  reveal?: number;
  t?: number;
  /**
   * Per-cell visibility (0–1) by cell centre in px, mixed toward bg. Fades are
   * drawn into the canvas rather than done with a CSS mask: a mask over a canvas
   * that repaints ten times a second flickers in mobile browsers.
   */
  fade?: (x: number, y: number) => number;
}

/** Draw the grid. Colours are quantised and batched, so a frame is a handful of fillStyle changes. */
export function draw(ctx: CanvasRenderingContext2D, g: Grid, o: DrawOptions) {
  const { cw, ch, bg, floor } = o;
  const reveal = o.reveal ?? 1;
  const batches = new Map<number, number[]>(); // colour key → [i, glyph code, …]
  const glyphs: string[] = [];
  const codeOf = new Map<string, number>();
  for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
    const i = r * g.cols + c;
    let ink = g.ink[i];
    let glyph = g.glyph[i];
    if (ink <= 0.03 && !glyph) continue;
    if (reveal < 1) {
      const thr = 0.65 * hash(c, r, 99) + 0.35 * (r / g.rows);
      if (reveal < thr - 0.2) continue;
      if (reveal < thr) { glyph = RAMP[Math.floor(hash(c, r, Math.floor((o.t ?? 0) * 18)) * 4)]; ink *= 0.5; }
    }
    const vis = o.fade ? o.fade((c + 0.5) * cw, (r + 0.5) * ch) : 1;
    if (vis <= 0.02) continue;
    if (!glyph) glyph = cellGlyph(g, c, r, cw, ch);
    const a = vis * (floor + (1 - floor) * Math.pow(Math.min(1, ink), 0.7));
    const q = (k: number) => Math.round((bg[k] + (g.rgb[i * 3 + k] - bg[k]) * a) / 5) * 5;
    const key = (Math.min(255, q(0)) << 16) | (Math.min(255, q(1)) << 8) | Math.min(255, q(2));
    let code = codeOf.get(glyph);
    if (code === undefined) { code = glyphs.length; glyphs.push(glyph); codeOf.set(glyph, code); }
    let b = batches.get(key);
    if (!b) batches.set(key, b = []);
    b.push(i, code);
  }
  ctx.font = o.font;
  ctx.textBaseline = 'top';
  const dy = (ch - o.fontPx) / 2;
  for (const [key, b] of batches) {
    ctx.fillStyle = `rgb(${key >> 16} ${(key >> 8) & 255} ${key & 255})`;
    for (let k = 0; k < b.length; k += 2) {
      const i = b[k];
      ctx.fillText(glyphs[b[k + 1]], (i % g.cols) * cw, Math.floor(i / g.cols) * ch + dy);
    }
  }
}
