// Vite plugin: fetches the public GitHub contribution calendar once per build and
// exposes the last 90 days as data, so the browser never calls GitHub.
//
//   import graph from 'virtual:contributions'
//     →  { user, start, end, total, pad, days: [{ date, count, level }] }  or null
//
// `pad` is the weekday of the first day (0 = Sunday), so the grid can start its
// first week column part-way down, the way GitHub's own calendar does.
// If GitHub can't be reached the module is null and the home page leaves the graph out;
// the build never fails over it. The deploy workflow rebuilds daily to keep it current.
import type { Plugin } from 'vite';
import type { Contributions, ContributionDay } from '../src/contributions-meta';

const ID = 'virtual:contributions';
const RESOLVED = '\0' + ID;
const DAYS = 90;

const attr = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];

function parse(html: string): ContributionDay[] {
  // Counts live in the tooltips ("7 contributions on November 28th.", "No contributions on …"), keyed by cell id.
  const counts = new Map<string, number>();
  for (const m of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const n = m[2].match(/^(\d[\d,]*) contributions?/);
    counts.set(m[1], n ? +n[1].replace(/,/g, '') : 0);
  }
  const days: ContributionDay[] = [];
  for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const date = attr(tag, 'data-date')!;
    const level = Math.min(4, Math.max(0, Number(attr(tag, 'data-level') ?? 0) || 0));
    const id = attr(tag, 'id');
    days.push({ date, level, count: (id && counts.get(id)) || 0 });
  }
  return days.sort((a, b) => a.date.localeCompare(b.date));
}

async function load(user: string, warn: (msg: string) => void): Promise<Contributions | null> {
  try {
    const res = await fetch(`https://github.com/users/${encodeURIComponent(user)}/contributions`, {
      headers: { 'X-Requested-With': 'XMLHttpRequest', 'User-Agent': 'portfolio-build' },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const all = parse(await res.text());
    if (all.length < DAYS) throw new Error(`only ${all.length} days in the calendar`);
    const days = all.slice(-DAYS);
    return {
      user,
      start: days[0].date,
      end: days[days.length - 1].date,
      total: days.reduce((s, d) => s + d.count, 0),
      pad: new Date(days[0].date + 'T00:00:00Z').getUTCDay(),
      days,
    };
  } catch (err) {
    warn(`GitHub contributions for ${user} unavailable (${String(err)}); the home page will leave the graph out.`);
    return null;
  }
}

export function contributionsPlugin(user: string): Plugin {
  let data: Promise<Contributions | null> | null = null;
  return {
    name: 'portfolio-contributions',
    resolveId: id => (id === ID ? RESOLVED : undefined),
    async load(id) {
      if (id !== RESOLVED) return;
      data ??= load(user, msg => this.warn(msg));
      return `export default ${JSON.stringify(await data)};`;
    },
  };
}
