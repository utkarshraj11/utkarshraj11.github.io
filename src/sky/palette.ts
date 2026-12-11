// Colours for the character sky and the garland. The sky follows the sun's
// altitude over Riverside; the land darkens toward night.
import { clamp01, hex, mix, smooth, type RGB } from '../ascii/grid';
import type { SkyMoment } from './sun';

export type Theme = 'light' | 'dark';

/** The page ground, which glyphs are tinted over. Matches --bg in styles.css. */
export const PAGE: Record<Theme, RGB> = { light: hex('#f8f7f4'), dark: hex('#151412') };

/** [altitude°, zenith, horizon, cloud, lit cloud] */
type Key = [number, string, string, string, string];
const SKY: Record<Theme, Key[]> = {
  light: [
    [-18, '#3a4a8c', '#5a5f9e', '#6f74b0', '#8f93c8'],
    [-8, '#4c5aa0', '#b47ea6', '#8b7fba', '#d79ab8'],
    [0, '#5f86c4', '#ef9a6a', '#c98aa0', '#f0a878'],
    [8, '#5d97d0', '#f4b778', '#d9946a', '#f3b26c'],
    [25, '#4f9bd6', '#9fcbe6', '#7fa8c6', '#a9c8dc'],
    [70, '#3f93d4', '#a6d0ea', '#7aa6c6', '#a4c6dc'],
  ],
  dark: [
    [-18, '#0f2a6e', '#173a7c', '#2d4f95', '#4a6db3'],
    [-8, '#1d3484', '#6a4482', '#5b5aa8', '#a57bb0'],
    [0, '#2c4f96', '#c0663e', '#9a6c94', '#e39a6c'],
    [8, '#336aa8', '#cf8a48', '#bd8c66', '#efb376'],
    [25, '#2f78b4', '#6fb0d2', '#8fb6cf', '#c8deea'],
    [70, '#2a74b2', '#7cbad8', '#93bad2', '#cfe3ee'],
  ],
};

export interface SkyLook {
  top: RGB; low: RGB; cloud: RGB; cloudLit: RGB;
  sun: RGB; star: RGB; moon: RGB;
  ridge: RGB; snow: RGB;
  bg: RGB;
  /** 1 at night, 0 by day. */
  night: number;
  /** How visible the faintest glyph is. */
  floor: number;
}

function skyAt(theme: Theme, alt: number) {
  const keys = SKY[theme];
  let i = 0;
  while (i < keys.length - 2 && alt > keys[i + 1][0]) i++;
  const [a0, ...c0] = keys[i];
  const [a1, ...c1] = keys[i + 1];
  const t = clamp01((alt - a0) / (a1 - a0));
  return c0.map((c, k) => mix(hex(c), hex(c1[k]), t));
}

export function skyLook(theme: Theme, m: SkyMoment): SkyLook {
  const [top, low, cloud, cloudLit] = skyAt(theme, m.sunAlt);
  const night = 1 - smooth(-14, -2, m.sunAlt);
  const golden = clamp01(1 - Math.abs(m.sunAlt - 4) / 12) * (1 - night);
  const dusk = hex(theme === 'dark' ? '#1a1d3a' : '#3b3d63');
  const land = (h: string) => mix(mix(hex(h), hex('#e9a05a'), golden * 0.2), dusk, night * 0.55);
  return {
    top, low, cloud, cloudLit,
    sun: mix(hex(theme === 'dark' ? '#ffc061' : '#f08a1c'), hex('#ef5a2e'), golden * 0.6),
    star: hex(theme === 'dark' ? '#f4f1ff' : '#2f3470'),
    moon: hex(theme === 'dark' ? '#f6f0d8' : '#55588a'),
    ridge: land(theme === 'dark' ? '#4a4a92' : '#5d5596'),
    snow: land(theme === 'dark' ? '#eef0ff' : '#a9b3cc'),
    bg: PAGE[theme],
    night,
    floor: theme === 'dark' ? 0.3 : 0.28,
  };
}

export interface GarlandLook {
  leafLit: RGB; leaf: RGB; leafShade: RGB; vein: RGB;
  wood: RGB;
  orange: RGB; orangeLit: RGB; shine: RGB; unripe: RGB;
  petal: RGB; pistil: RGB;
  bg: RGB; floor: number;
}

export function garlandLook(theme: Theme): GarlandLook {
  const d = theme === 'dark';
  return {
    leafLit: hex(d ? '#b4d19c' : '#6c9256'),
    leaf: hex(d ? '#86a873' : '#557a45'),
    leafShade: hex(d ? '#57704c' : '#3f5c35'),
    vein: hex(d ? '#6f7b68' : '#7d8a76'),
    wood: hex(d ? '#8d8478' : '#80766a'),
    orange: hex(d ? '#e0701a' : '#d0620b'),
    orangeLit: hex(d ? '#ffa449' : '#f08a22'),
    shine: hex(d ? '#ffe2b8' : '#f7b45e'),
    unripe: hex(d ? '#a9bd5a' : '#8ba13a'),
    petal: hex(d ? '#efe9f2' : '#a79aa9'),
    pistil: hex(d ? '#f3c63b' : '#c99a14'),
    bg: PAGE[theme],
    floor: d ? 0.22 : 0.28,
  };
}
