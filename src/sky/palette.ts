// Colours for the character field. The sky follows the sun's altitude; the land
// keeps its own colours and darkens toward night.
import type { SkyMoment } from './sun';

export type Theme = 'light' | 'dark';

const NAMES = ['Noise', 'Cloud', 'CloudLit', 'Star', 'Sun', 'Moon', 'Far', 'FarFill', 'Snow', 'Near', 'NearFill', 'LeafLit', 'Leaf', 'LeafShade', 'LeafFar', 'Fruit', 'Unripe', 'Blossom', 'Trunk', 'Ground', 'Palm', 'PalmTrunk'] as const;
/** Colour slots, by name → index into Palette.colors. */
export const C = Object.fromEntries(NAMES.map((n, i) => [n, i])) as { readonly [K in (typeof NAMES)[number]]: number };
const COUNT = NAMES.length;

export interface Palette { colors: string[]; skyTop: string; skyLow: string; skyClear: string; skyAlpha: number; night: number }

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const css = ([r, g, b]: RGB) => `rgb(${r | 0} ${g | 0} ${b | 0})`;
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** [altitude°, sky top, sky at the horizon, clouds, lit cloud edges] */
type Key = [number, string, string, string, string];
const SKY: Record<Theme, Key[]> = {
  light: [
    [-18, '#262a55', '#3d3f74', '#6f73ad', '#9a9dd0'],
    [-8, '#3f4683', '#b77d9d', '#8a80b8', '#e2a7bf'],
    [0, '#6d8bc2', '#f3a774', '#c98fa0', '#f7b98c'],
    [8, '#86acd6', '#f8c98a', '#d79a6a', '#f2b56f'],
    [25, '#7fb8e0', '#cfe8f2', '#8fb4cc', '#b4d0e0'],
    [70, '#6aabdc', '#d3ebf4', '#8ab2cb', '#b0cfe0'],
  ],
  dark: [
    [-18, '#05081a', '#111735', '#545a94', '#7c82bf'],
    [-8, '#111842', '#4f3760', '#6d5e9c', '#b58aa8'],
    [0, '#26386a', '#a4593b', '#a2708a', '#e49a6c'],
    [8, '#33568a', '#b98146', '#c58f5e', '#f0b673'],
    [25, '#2f6994', '#7fb2cc', '#9cc0d4', '#d2e5ef'],
    [70, '#2a6290', '#86b9d1', '#a2c5d7', '#d8e9f1'],
  ],
};

const LAND: Record<Theme, Record<string, string>> = {
  light: {
    noise: '#b9b3ab', star: '#fff6d8', sun: '#ee8a1c', moon: '#fbf4dc',
    far: '#8a7fae', snow: '#ffffff', near: '#7f9463',
    leafLit: '#6aa54a', leaf: '#3f8038', leafShade: '#285c30',
    fruit: '#f07a12', unripe: '#9aae3c', blossom: '#d9a3be',
    trunk: '#76563a', ground: '#a88b5b', palm: '#46773b', palmTrunk: '#8a6f4f',
  },
  dark: {
    noise: '#4a4642', star: '#f4f0ff', sun: '#ffb347', moon: '#f6f0d8',
    far: '#a89ddb', snow: '#eef0ff', near: '#7f9866',
    leafLit: '#86c766', leaf: '#56a04a', leafShade: '#3a7739',
    fruit: '#ff9233', unripe: '#a9be4c', blossom: '#f2c6da',
    trunk: '#9a7a58', ground: '#8f7a55', palm: '#6aa45a', palmTrunk: '#a88a66',
  },
};
const NIGHT: Record<Theme, RGB> = { light: hex('#2b2d4f'), dark: hex('#0d1024') };
/** The page ground, for fading distant land into the page. */
const GROUND: Record<Theme, RGB> = { light: hex('#f8f7f4'), dark: hex('#151412') };

function skyAt(theme: Theme, alt: number) {
  const keys = SKY[theme];
  let i = 0;
  while (i < keys.length - 2 && alt > keys[i + 1][0]) i++;
  const [a0, ...c0] = keys[i];
  const [a1, ...c1] = keys[i + 1];
  const t = clamp01((alt - a0) / (a1 - a0));
  return c0.map((c, k) => mix(hex(c), hex(c1[k]), t));
}

export function palette(theme: Theme, m: SkyMoment): Palette {
  const [top, low, cloud, cloudLit] = skyAt(theme, m.sunAlt);
  const night = 1 - smooth(-14, -2, m.sunAlt); // 1 at night, 0 by day
  const golden = clamp01(1 - Math.abs(m.sunAlt - 4) / 12) * (1 - night);
  const L = LAND[theme];
  const dim = theme === 'light' ? 0.5 : 0.55;
  const warm = hex('#f2a65a');
  // Land darkens toward the night tint after dark and catches a little warm light at golden hour.
  const land = (h: string, k = 1) => css(mix(mix(hex(h), warm, golden * 0.18 * k), NIGHT[theme], night * dim * k));

  const colors = new Array<string>(COUNT);
  colors[C.Noise] = L.noise;
  colors[C.Cloud] = css(cloud);
  colors[C.CloudLit] = css(cloudLit);
  colors[C.Star] = L.star;
  colors[C.Sun] = css(mix(hex(L.sun), hex('#e8552c'), golden * 0.6));
  colors[C.Moon] = L.moon;
  colors[C.Far] = land(L.far, 0.7);
  colors[C.FarFill] = css(mix(hex(L.far), GROUND[theme], (theme === 'dark' ? 0.28 : 0.4) + night * 0.15));
  colors[C.Snow] = land(L.snow, 0.8);
  colors[C.Near] = land(L.near);
  colors[C.NearFill] = css(mix(mix(hex(L.near), NIGHT[theme], night * dim), GROUND[theme], 0.42));
  colors[C.LeafLit] = land(L.leafLit);
  colors[C.Leaf] = land(L.leaf);
  colors[C.LeafShade] = land(L.leafShade);
  colors[C.LeafFar] = css(mix(mix(hex(L.leaf), NIGHT[theme], night * dim), GROUND[theme], 0.45));
  colors[C.Fruit] = land(L.fruit, 0.45);
  colors[C.Unripe] = land(L.unripe);
  colors[C.Blossom] = land(L.blossom, 0.5);
  colors[C.Trunk] = land(L.trunk);
  colors[C.Ground] = land(L.ground);
  colors[C.Palm] = land(L.palm);
  colors[C.PalmTrunk] = land(L.palmTrunk);

  const [lr, lg, lb] = low;
  return { colors, skyTop: css(top), skyLow: css(low), skyClear: `rgb(${lr | 0} ${lg | 0} ${lb | 0} / 0)`, skyAlpha: theme === 'light' ? 0.5 : 0.7, night };
}
