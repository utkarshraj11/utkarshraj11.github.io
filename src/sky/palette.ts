// Colours for the character drawings: the turntable in the header and the
// garland at the foot of the page.
import { hex, type RGB } from '../ascii/grid';

export type Theme = 'light' | 'dark';

/** The page ground, which glyphs are tinted over. Matches --bg in styles.css. */
export const PAGE: Record<Theme, RGB> = { light: hex('#f8f7f4'), dark: hex('#151412') };

export interface DeckLook {
  plinth: RGB; plinthLit: RGB; plinthSide: RGB;
  vinyl: RGB; sheen: RGB;
  label: RGB; labelLit: RGB; labelMark: RGB;
  metal: RGB; metalLit: RGB; led: RGB;
  ribbon: RGB; notes: RGB[]; spark: RGB;
  bg: RGB; floor: number;
}

/** The turntable, its record, and the tune that comes off it. */
export function deckLook(theme: Theme): DeckLook {
  const d = theme === 'dark';
  return {
    plinth: hex(d ? '#7d5a3a' : '#94683f'),
    plinthLit: hex(d ? '#b0814f' : '#bd8a55'),
    plinthSide: hex(d ? '#4b3523' : '#654529'),
    vinyl: hex(d ? '#4a4d5a' : '#2a2b33'),
    sheen: hex(d ? '#c8cedc' : '#9097aa'),
    label: hex(d ? '#e0701a' : '#d0620b'),
    labelLit: hex(d ? '#ffa449' : '#f08a22'),
    labelMark: hex(d ? '#7d3b0b' : '#7a3a0c'),
    metal: hex(d ? '#958f84' : '#8a857b'),
    metalLit: hex(d ? '#ece6d8' : '#cdc7b9'),
    led: hex(d ? '#ff6a3d' : '#e0401f'),
    ribbon: hex(d ? '#f2c46d' : '#bd841c'),
    notes: [hex(d ? '#f6c869' : '#b87912'), hex(d ? '#f08fb3' : '#bf4f7a'), hex(d ? '#79d3dc' : '#278a95')],
    spark: hex(d ? '#ffe7b0' : '#d39a32'),
    bg: PAGE[theme],
    floor: d ? 0.26 : 0.3,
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
