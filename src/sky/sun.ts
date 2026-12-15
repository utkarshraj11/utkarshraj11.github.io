// Where the sun and moon are over Riverside, CA right now, and what to call
// the moment. Low-precision formulas (about 1°), which is plenty for a sky
// drawn in characters.

const LAT = 33.9533;
const LON = -117.3962;
const RAD = Math.PI / 180;
export const RIVERSIDE_TZ = 'America/Los_Angeles';

export interface SkyMoment {
  /** Sun altitude above the horizon, degrees. */
  sunAlt: number;
  /** Sun azimuth, degrees clockwise from north. */
  sunAz: number;
  /** Is the sun on its way up? */
  rising: boolean;
  /** 0 = new moon, 0.5 = full, 1 = new again. */
  moonPhase: number;
  /** Riverside month, 0–11. */
  month: number;
  /** e.g. "4:12 pm". */
  clock: string;
  /** e.g. "golden hour". */
  label: string;
}

function sunPosition(ms: number) {
  const d = ms / 86_400_000 - 10_957.5; // days since J2000.0
  const g = (357.529 + 0.98560028 * d) * RAD;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const e = (23.439 - 0.00000036 * d) * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = 18.697374558 + 24.06570982441908 * d; // hours
  const ha = ((gmst * 15 + LON) * RAD - ra);
  const lat = LAT * RAD;
  const alt = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha));
  const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(lat) - Math.sin(lat) * Math.cos(ha));
  return { alt: alt / RAD, az: ((az / RAD) + 360) % 360 };
}

// A known new moon (2000-01-06 18:14 UTC) and the mean synodic month.
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
const SYNODIC = 29.530588853 * 86_400_000;

let clockFmt: Intl.DateTimeFormat | null = null;
let monthFmt: Intl.DateTimeFormat | null = null;
try {
  clockFmt = new Intl.DateTimeFormat('en-US', { timeZone: RIVERSIDE_TZ, hour: 'numeric', minute: '2-digit' });
  monthFmt = new Intl.DateTimeFormat('en-US', { timeZone: RIVERSIDE_TZ, month: 'numeric' });
} catch { /* very old engines: fall back to local time */ }

function labelFor(alt: number, rising: boolean, az: number): string {
  if (alt < -12) return 'night';
  if (alt < -4) return rising ? 'first light' : 'dusk';
  if (alt < 6) return rising ? 'sunrise' : 'sunset';
  if (alt < 14) return rising ? 'early morning' : 'golden hour';
  if (rising) return 'morning';
  return az < 200 ? 'midday' : 'afternoon';
}

export function skyMoment(ms = Date.now()): SkyMoment {
  const now = sunPosition(ms);
  const later = sunPosition(ms + 600_000);
  const rising = later.alt > now.alt;
  const date = new Date(ms);
  const clock = (clockFmt ? clockFmt.format(date) : date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }))
    .replace(/\s?([AP])M$/i, (_, p: string) => ` ${p.toLowerCase()}m`);
  const month = monthFmt ? Number(monthFmt.format(date)) - 1 : date.getMonth();
  return {
    sunAlt: now.alt,
    sunAz: now.az,
    rising,
    moonPhase: ((((ms - NEW_MOON) % SYNODIC) + SYNODIC) % SYNODIC) / SYNODIC,
    month,
    clock,
    label: labelFor(now.alt, rising, now.az),
  };
}
