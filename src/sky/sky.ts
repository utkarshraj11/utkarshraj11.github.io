// Riverside's sky, shaded cell by cell for the character grid: a zenith-to-horizon
// gradient, slow haze, drifting clouds, the sun (or the moon at its real phase and
// stars at night), and the San Bernardino range on the horizon.
import { Grid, fbm, hash, mix, smooth, type RGB } from '../ascii/grid';
import type { SkyLook } from './palette';
import type { SkyMoment } from './sun';

export interface Ridges { far: Float32Array; peak: number; horizon: number }

/** Ridge line (top y in px, per column) for a sky `heroH` px tall: overlapping peaks with jagged detail. */
export function buildRidges(cols: number, cw: number, heroH: number): Ridges {
  const W = cols * cw;
  const peaks: { x: number; h: number; k: number }[] = [];
  for (let x = -120, n = 0; x < W + 200; n++) {
    peaks.push({ x, h: heroH * (0.16 + 0.22 * hash(n, 1, 41)), k: 0.38 + 0.3 * hash(n, 2, 41) });
    x += 150 + 190 * hash(n, 3, 41);
  }
  const far = new Float32Array(cols);
  let peak = Infinity, sum = 0;
  for (let c = 0; c < cols; c++) {
    const x = (c + 0.5) * cw;
    let lift = 0;
    for (const p of peaks) lift = Math.max(lift, p.h - Math.abs(x - p.x) * p.k);
    const jag = (fbm(x / 46, 9.7, 8, 3) - 0.5) * heroH * 0.07;
    far[c] = heroH * 0.94 - Math.max(heroH * 0.04, lift) + jag;
    peak = Math.min(peak, far[c]);
    sum += far[c];
  }
  return { far, peak, horizon: sum / Math.max(1, cols) };
}

export interface SkyFrame { cw: number; ch: number; t: number; moment: SkyMoment; look: SkyLook }

export function shadeSky(g: Grid, rd: Ridges, f: SkyFrame) {
  const { cw, ch, t, moment: m, look: L } = f;
  const W = g.cols * cw;
  g.clear();

  // Sun and moon by azimuth (east on the left, looking south) and altitude.
  const skyX = (az: number) => ((az - 60) / 240) * W;
  const skyY = (alt: number) => rd.horizon - (alt / 55) * (rd.horizon - 24);
  const sx = skyX(m.sunAz), sy = skyY(m.sunAlt);
  const sunUp = m.sunAlt > -6;
  const glowR = Math.min(130, W * 0.12); // narrower screens get a smaller halo
  const moonAlt = Math.min(52, 18 + (-m.sunAlt - 8) * 0.9);
  const mx = skyX((m.sunAz + 180) % 360), my = skyY(moonAlt);
  const showMoon = L.night > 0.35;
  const illum = (1 - Math.cos(m.moonPhase * 2 * Math.PI)) / 2;
  const snowSeason = m.month === 11 || m.month <= 2;

  for (let r = 0; r < g.rows; r++) {
    const y = (r + 0.5) * ch;
    for (let c = 0; c < g.cols; c++) {
      const i = r * g.cols + c;
      const x = (c + 0.5) * cw;

      if (y >= rd.far[c]) {
        // The range: textured rock, snow on the high ground in winter.
        const depth = y - rd.far[c];
        const snowy = snowSeason && rd.far[c] - rd.peak < 30 && depth < 10 + 8 * fbm(x / 20, 1, 22, 2);
        // Ink thins with depth, so the range reads as a silhouette that dissolves downhill.
        const ink = Math.max(0.1, 0.5 + 0.22 * fbm(x / 34, y / 14, 21, 3) - depth * 0.0025);
        g.put(i, snowy ? mix(L.snow, L.ridge, 0.35) : L.ridge, snowy ? 0.55 : ink, 1);
        continue;
      }

      // Sky.
      const v = Math.min(1, y / rd.horizon);
      let col: RGB = mix(L.top, L.low, Math.pow(smooth(0, 1, v), 1.2));
      const haze = fbm(x / 240 + t * 0.006, y / 70, 5, 3);
      let ink = 0.1 + 0.3 * smooth(0.2, 0.85, haze);

      const cn = fbm(x / 330 - t * 0.016, y / 64 + 3, 11, 4);
      const cloud = smooth(0.56, 0.8, cn) * (1 - 0.7 * smooth(0.55, 1, v));
      if (cloud > 0) {
        col = mix(col, mix(L.cloud, L.cloudLit, smooth(0.66, 0.9, cn)), cloud * 0.9);
        ink = Math.max(ink, 0.22 + 0.6 * cloud);
      }

      if (sunUp) {
        const d = Math.hypot(x - sx, y - sy);
        const glow = Math.exp(-((d / glowR) ** 2)) * (m.sunAlt > -2 ? 1 : 0.5);
        col = mix(col, L.sun, glow * 0.75);
        ink = Math.min(1, ink + glow * 0.4);
        if (d < 15 && m.sunAlt > -1) { g.put(i, L.sun, 1); continue; }
      }

      if (showMoon && illum > 0.05) {
        const dx = (x - mx) / 13, dy = (y - my) / 13, d2 = dx * dx + dy * dy;
        if (d2 < 1) {
          const edge = Math.sqrt(1 - dy * dy) * Math.cos(m.moonPhase * 2 * Math.PI);
          const lit = m.moonPhase < 0.5 ? dx > edge : dx < -edge;
          if (lit) { g.put(i, L.moon, 0.95 - d2 * 0.25); continue; }
        }
        const halo = Math.exp(-d2 / 9) * 0.35 * illum;
        col = mix(col, L.moon, halo * 0.5);
        ink = Math.min(1, ink + halo);
      }

      if (L.night > 0.05) {
        const h = hash(c, r, 13);
        if (h < 0.0075 * L.night) {
          const b = hash(c, r, 14);
          const tw = Math.sin(t * (0.8 + b * 3) + b * 90);
          const glyph = b > 0.82 || (b > 0.55 && tw > 0.7) ? (tw > 0 ? '*' : '+') : b > 0.45 ? '+' : '.';
          g.put(i, mix(col, L.star, 0.45 + 0.55 * b), 1, 0, false, glyph);
          continue;
        }
      }

      g.put(i, col, ink);
    }
  }
}
