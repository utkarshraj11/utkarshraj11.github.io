// A turntable in characters, seen from the front and a little above, and the
// tune that comes off it: a staff that unfurls from the needle and carries the
// notes away across the header.
import { Grid, bakeEdges, clamp01, fbm, hash, mix, smooth, strokeFor, type RGB } from '../ascii/grid';
import type { DeckLook } from '../sky/palette';

type V2 = [number, number];

export interface Deck {
  W: number; H: number; S: number;
  ox: number; oy: number;
  /** Plinth size on its own plane, and how tall its front face is. */
  PW: number; PD: number; FT: number;
  center: V2; R: number;
  pivot: V2; L: number;
  rest: number;
  /** Where the staff settles, vertically. */
  midY: number;
  bounds: { x0: number; y0: number; x1: number; y1: number };
}

const TILT = 0.58;  // how foreshortened the top is: 1 is straight down
const PHI = -0.16;  // the deck turned a little, so its right side recedes
const cos = Math.cos(PHI), sin = Math.sin(PHI);

const project = (d: Pick<Deck, 'ox' | 'oy'>, u: number, v: number, z = 0): V2 =>
  [d.ox + u * cos - v * sin, d.oy + (u * sin + v * cos) * TILT - z];

/** The point on the plane at height z that lands on screen point (x, y). */
const unproject = (d: Deck, x: number, y: number, z = 0): V2 => {
  const px = x - d.ox, py = (y + z - d.oy) / TILT;
  return [px * cos + py * sin, -px * sin + py * cos];
};

/**
 * Lay the deck out in a W × H header: left edge on `left` (the text column),
 * resting on the bottom, scaled down on narrow screens.
 */
export function buildDeck(W: number, H: number, left: number): Deck {
  const S = W < 700 ? Math.max(0.52, Math.min(0.8, W / 560)) : 1;
  const PW = 310 * S, PD = 230 * S, FT = 18 * S;
  const base = { ox: 0, oy: 0 };
  const corners = [[0, 0], [PW, 0], [0, PD], [PW, PD]].map(([u, v]) => project(base, u, v));
  const minX = Math.min(...corners.map(p => p[0]));
  const minY = Math.min(...corners.map(p => p[1]));
  const maxY = Math.max(...corners.map(p => p[1])) + FT;
  const ox = left - minX;
  const oy = H - 14 * S - maxY;
  const d: Deck = {
    W, H, S, ox, oy, PW, PD, FT,
    center: [118 * S, 116 * S], R: 98 * S,
    pivot: [266 * S, 46 * S], L: 160 * S,
    rest: Math.PI / 2 + 0.1,
    midY: Math.max(58, oy + minY - 2), // just above the deck's back edge, with room for stems
    bounds: { x0: left - 4, y0: oy + minY - 40 * S, x1: left + (Math.max(...corners.map(p => p[0])) - minX) + 4, y1: H },
  };
  return d;
}

/** The arm's angle that puts the stylus `frac` of the way out from the spindle. */
export function armAngle(d: Deck, frac: number) {
  const target = d.R * frac;
  for (let a = d.rest; a < Math.PI * 1.2; a += 0.003) {
    const hx = d.pivot[0] + Math.cos(a) * d.L, hy = d.pivot[1] + Math.sin(a) * d.L;
    if (Math.hypot(hx - d.center[0], hy - d.center[1]) <= target) return a;
  }
  return d.rest + 0.5;
}

/** Is screen point (x, y) on the deck? For the pointer. */
export function onDeck(d: Deck, x: number, y: number) {
  const [u, v] = unproject(d, x, y, 0);
  if (u >= 0 && u <= d.PW && v >= 0 && v <= d.PD) return true;
  const [ru, rv] = unproject(d, x, y, 5 * d.S);
  return Math.hypot(ru - d.center[0], rv - d.center[1]) < d.R * 1.05;
}

export interface VisualNote { born: number; midi: number; beats: number; index: number; x?: number }

export interface DeckFrame {
  cw: number; ch: number; t: number;
  look: DeckLook;
  /** Record rotation, radians. */
  rot: number;
  /** Tonearm angle, radians. */
  arm: number;
  /** 0–1: how far the needle has come down onto the record. */
  lowered: number;
  led: number;
  /** 0–1: how present the staff is, and how far it has unfurled (px). */
  ribbon: number; reach: number;
  level: number;
  notes: VisualNote[];
  speed: number;
  still: boolean;
}

/** Where the stylus touches the record, on screen. */
export function needle(d: Deck, arm: number, lowered = 1): V2 {
  const hu = d.pivot[0] + Math.cos(arm) * d.L, hv = d.pivot[1] + Math.sin(arm) * d.L;
  return project(d, hu, hv, (5 + 6 * (1 - lowered)) * d.S);
}

/** The staff's centre line and line spacing at screen x. */
export function staffAt(d: Deck, f: Pick<DeckFrame, 't' | 'level' | 'arm' | 'lowered' | 'still'>, x: number) {
  const [nx, ny] = needle(d, f.arm, f.lowered);
  const s = Math.max(0, x - nx), S = Math.max(0.7, d.S);
  const t = f.still ? 0 : f.t;
  const amp = (3 + 26 * smooth(30, 520, s)) * S * (0.75 + 0.6 * f.level);
  const wave = Math.sin(s / (150 * S) - t * 1.25) + 0.35 * Math.sin(s / (58 * S) + t * 0.85);
  const y = ny + (d.midY - ny) * smooth(0, 120 * S, s) + amp * wave * smooth(0, 60, s);
  const gap = 1 + 10 * S * smooth(10, 340 * S, s);
  return { y, gap, s };
}

export function shadeDeck(g: Grid, d: Deck, f: DeckFrame) {
  const { cw, ch, look: L, S } = { ...f, S: d.S };
  g.clear();

  // ---------- the deck, cell by cell ----------
  const c0 = Math.max(0, Math.floor(d.bounds.x0 / cw)), c1 = Math.min(g.cols - 1, Math.ceil(d.bounds.x1 / cw));
  const r0 = Math.max(0, Math.floor(d.bounds.y0 / ch)), r1 = g.rows - 1;
  const zr = 5 * S; // the record sits this far above the plinth
  const [cu, cv] = d.center;
  const knob: V2 = [34 * S, d.PD - 30 * S], led: V2 = [60 * S, d.PD - 22 * S];
  const inPlinth = (u: number, v: number) => {
    if (u < 0 || v < 0 || u > d.PW || v > d.PD) return false;
    const rr = 16 * S;
    const qx = Math.max(rr - u, 0, u - (d.PW - rr)), qy = Math.max(rr - v, 0, v - (d.PD - rr));
    return qx * qx + qy * qy <= rr * rr;
  };

  for (let r = r0; r <= r1; r++) {
    const y = (r + 0.5) * ch;
    for (let c = c0; c <= c1; c++) {
      const x = (c + 0.5) * cw, i = r * g.cols + c;

      // The record and the platter rim, on top of everything else on the plinth.
      const [ru, rv] = unproject(d, x, y, zr);
      const du = ru - cu, dv = rv - cv, dist = Math.hypot(du, dv), rf = dist / d.R;
      if (rf < 1.05) {
        if (rf >= 1) { g.put(i, mix(L.metal, L.metalLit, 0.4), 0.62, 5); continue; }
        // (the plinth draws the record's outline: its cells around the rim are edge cells)
        const th = Math.atan2(dv, du), spun = th - f.rot;
        if (rf < 0.05) { g.put(i, L.metalLit, 0.9, 6, false, '.'); continue; }
        if (rf < 0.34) {
          // The label: navel orange, lit from the upper left, with a printed band that turns.
          const lit = 0.5 + 0.5 * Math.cos(th + 2.3);
          let col = mix(L.label, L.labelLit, lit * 0.8);
          let ink = 0.62 + 0.25 * lit;
          if (rf > 0.14 && rf < 0.27 && Math.cos(spun) > 0.8) { col = L.labelMark; ink = 0.7; }
          if (rf > 0.16 && rf < 0.22 && Math.cos(spun + 2.6) > 0.9) { col = L.labelMark; ink = 0.55; }
          g.put(i, col, ink, 7);
          continue;
        }
        // Grooves: a turning grain, two quiet gaps between tracks, and the light
        // caught in a still bow-tie that does not turn with the record.
        const grain = fbm(Math.cos(spun) * rf * 7 + 9, Math.sin(spun) * rf * 7, 3, 3) - 0.5;
        const gapBand = Math.exp(-(((rf - 0.62) / 0.018) ** 2)) + Math.exp(-(((rf - 0.8) / 0.018) ** 2));
        const sheen = Math.pow(Math.max(0, Math.cos(2 * (th - 0.95))), 9) * smooth(0.36, 0.55, rf) * (1 - smooth(0.9, 1, rf));
        const col = mix(L.vinyl, L.sheen, sheen * 0.85);
        const ink = clamp01(0.74 + grain * 0.3 - gapBand * 0.3 + sheen * 0.25);
        g.put(i, col, ink, 8);
        continue;
      }
      // The platter's edge, between the record and the plinth.
      let side = false;
      for (let z = 0; z < zr && !side; z += 1.6 * S) {
        const [pu, pv] = unproject(d, x, y, z);
        if (Math.hypot(pu - cu, pv - cv) < d.R * 1.05) side = true;
      }
      if (side) { g.put(i, mix(L.metal, L.plinthSide, 0.3), 0.55, 5); continue; }

      // The plinth's top.
      const [u, v] = unproject(d, x, y, 0);
      if (inPlinth(u, v)) {
        const kd = Math.hypot(u - knob[0], v - knob[1]);
        if (kd < 11 * S) { g.put(i, kd < 6 * S ? L.metalLit : L.metal, kd < 6 * S ? 0.85 : 0.5, 2); continue; }
        if (Math.hypot(u - led[0], v - led[1]) < 4.5 * S) {
          g.put(i, f.led > 0.05 ? mix(L.metal, L.led, f.led) : L.metal, 0.35 + 0.6 * f.led, 2, false, f.led > 0.5 ? '@' : 'o');
          continue;
        }
        const pd = Math.hypot(u - d.pivot[0], v - d.pivot[1]);
        if (pd < 17 * S) { g.put(i, pd < 9 * S ? L.metalLit : L.metal, pd < 9 * S ? 0.8 : 0.5, 2, true); continue; }
        // Wood, grain running across, lit from the back left.
        const grain = fbm(u / (60 * S), v / (5 * S), 31, 3) - 0.5;
        const lit = clamp01(0.62 - 0.25 * (v / d.PD) + 0.12 * (1 - u / d.PW) + grain * 0.35);
        // Quiet wood, so the record is what reads.
        const col = lit > 0.62 ? mix(L.plinth, L.plinthLit, 0.6) : L.plinth;
        g.put(i, col, 0.08 + 0.24 * lit, 2, true);
        continue;
      }

      // The plinth's front face.
      for (let z = 0; z <= d.FT; z += 2 * S) {
        const [fu, fv] = unproject(d, x, y, -z);
        if (inPlinth(fu, fv)) {
          const grain = fbm(fu / (50 * S), z / (4 * S), 33, 2) - 0.5;
          g.put(i, L.plinthSide, 0.5 + grain * 0.3 - (z / d.FT) * 0.15, 3, false, '='); // the slab's edge, in layers
          break;
        }
      }
    }
  }

  // Outline the plinth and the record now, before the arm crosses them.
  bakeEdges(g, cw, ch);

  // ---------- the tonearm, drawn as strokes ----------
  const stroke = (pts: V2[], col: RGB, ink: number, width: number, id: number, glyph?: string) => {
    for (let k = 1; k < pts.length; k++) {
      const [ax, ay] = pts[k - 1], [bx, by] = pts[k];
      const gl = glyph ?? strokeFor(bx - ax, by - ay);
      const cA = Math.max(0, Math.floor((Math.min(ax, bx) - cw) / cw)), cB = Math.min(g.cols - 1, Math.ceil((Math.max(ax, bx) + cw) / cw));
      const rA = Math.max(0, Math.floor((Math.min(ay, by) - ch) / ch)), rB = Math.min(g.rows - 1, Math.ceil((Math.max(ay, by) + ch) / ch));
      for (let r = rA; r <= rB; r++) for (let c = cA; c <= cB; c++) {
        const px = (c + 0.5) * cw, py = (r + 0.5) * ch;
        const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy || 1;
        const q = clamp01(((px - ax) * vx + (py - ay) * vy) / l2);
        const ex = (px - (ax + vx * q)) / cw, ey = (py - (ay + vy * q)) / ch;
        if (ex * ex + ey * ey < width) g.put(r * g.cols + c, col, ink, id, false, gl);
      }
    }
  };
  const a = f.arm, dir: V2 = [Math.cos(a), Math.sin(a)], nrm: V2 = [-dir[1], dir[0]];
  const [pu, pv] = d.pivot;
  const lift = (1 - f.lowered) * 6 * S;
  const armPts: V2[] = [];
  for (let k = 0; k <= 14; k++) {
    const s = k / 14;
    const bow = Math.sin(s * Math.PI) * 9 * S; // a gentle S of a tonearm, not a ruler
    armPts.push(project(d, pu + dir[0] * d.L * s * 0.94 + nrm[0] * bow, pv + dir[1] * d.L * s * 0.94 + nrm[1] * bow, 16 * S - 5 * S * s + lift));
  }
  const back: V2[] = [project(d, pu - dir[0] * 16 * S, pv - dir[1] * 16 * S, 16 * S), project(d, pu - dir[0] * 40 * S, pv - dir[1] * 40 * S, 16 * S)];
  stroke(back, L.metal, 0.85, 0.9, 13, '#');
  stroke(armPts, L.metalLit, 0.85, 0.32, 14);
  const hu = pu + dir[0] * d.L, hv = pv + dir[1] * d.L;
  const shell: V2[] = [project(d, pu + dir[0] * d.L * 0.9, pv + dir[1] * d.L * 0.9, 11 * S + lift), project(d, hu, hv, 9 * S + lift)];
  stroke(shell, L.metalLit, 0.95, 0.5, 15, '=');

  // ---------- the staff and the notes ----------
  if (f.ribbon > 0.01) {
    const [nx] = needle(d, f.arm, f.lowered);
    const cStart = Math.max(0, Math.floor(nx / cw));
    for (let c = cStart; c < g.cols; c++) {
      const x = (c + 0.5) * cw;
      const st = staffAt(d, f, x);
      if (st.s > f.reach) break;
      const nextY = staffAt(d, f, x + cw).y;
      const glyph = strokeFor(cw, nextY - st.y);
      const head = 1 - smooth(f.reach - 90, f.reach, st.s); // the unfurling tip is faint
      for (let k = -2; k <= 2; k++) {
        const yy = st.y + k * st.gap;
        const r = Math.floor(yy / ch);
        if (r < 0 || r >= g.rows) continue;
        const i = r * g.cols + c;
        const centre = k === 0;
        if (!centre && g.id[i] === 20) continue; // lines merge near the needle: keep the bright one
        const ink = (centre ? 0.5 + 0.3 * f.level : 0.1 + 0.06 * f.level) * f.ribbon * head;
        if (ink < 0.03) continue;
        g.put(i, L.ribbon, ink, centre ? 20 : 21, false, centre ? glyph : glyph === '-' ? '-' : glyph);
      }
      // Dust in the light.
      if (!f.still && hash(c, Math.floor(f.t * 3), 7) < 0.035 * f.ribbon) {
        const rr = Math.floor((st.y + (hash(c, 2, 8) - 0.5) * 7 * st.gap) / ch);
        if (rr >= 0 && rr < g.rows) {
          const tw = hash(c, Math.floor(f.t * 6), 9);
          g.put(rr * g.cols + c, L.spark, 0.4 + 0.5 * tw, 22, false, tw > 0.8 ? '*' : tw > 0.4 ? '+' : '.');
        }
      }
    }

    for (const n of f.notes) {
      const x = n.x ?? needle(d, f.arm, f.lowered)[0] + (f.t - n.born) * f.speed;
      const st = staffAt(d, f, x);
      const step = (n.midi - 72) / 3.2; // a gentle rise with pitch, kept inside the staff
      const y = st.y - step * st.gap;
      const c = Math.floor(x / cw), r = Math.floor(y / ch);
      const age = f.still ? 1 : f.t - n.born;
      const grow = smooth(0, 0.45, age);
      const col = L.notes[n.index % 7 === 3 ? 1 : n.index % 7 === 5 ? 2 : 0];
      const at = (cc: number, rr: number, glyph: string, ink: number) => {
        if (cc < 0 || rr < 0 || cc >= g.cols || rr >= g.rows) return;
        g.put(rr * g.cols + cc, col, ink, 30 + (n.index % 8), false, glyph);
      };
      if (grow < 0.35) { at(c, r, '.', 0.9); continue; }
      at(c, r, n.beats >= 2 ? 'o' : '@', 1);
      if (grow < 0.7) continue;
      at(c + 1, r - 1, '|', 0.9);
      at(c + 1, r - 2, '|', 0.9);
      if (n.beats <= 0.5) at(c + 2, r - 2, '\\', 0.9);
    }
  }
}
