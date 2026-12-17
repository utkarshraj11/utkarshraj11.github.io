import { useState, type PointerEvent } from 'react';
import graph from 'virtual:contributions';
import { LINKS } from '../content';
import { GitHubMark } from './Icons';

/** GitHub's five levels on the sky's density ramp: none, then more ink. */
const GLYPH = ['.', '+', 'x', '%', '@'];

const plural = (n: number) => `${n.toLocaleString('en-US')} contribution${n === 1 ? '' : 's'}`;
const day = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/**
 * The last 90 days of GitHub contributions, drawn in characters: one glyph per day,
 * weeks as columns (Sunday on top). Fetched at build time (build/contributions-plugin.ts);
 * hovering a day names it in the caption. Left out entirely if GitHub was unreachable.
 */
export function Contributions() {
  const [hover, setHover] = useState<number | null>(null);
  if (!graph) return null;
  const { days, pad, total } = graph;

  const pick = (e: PointerEvent) => {
    const i = (e.target as HTMLElement).dataset?.i;
    setHover(i === undefined ? null : +i);
  };
  const shown = hover === null ? null : days[hover];

  return (
    <a
      className="contrib"
      href={LINKS.github}
      target="_blank"
      rel="noopener"
      aria-label={`${plural(total)} on GitHub in the last 90 days, ${day(graph.start)} to ${day(graph.end)}`}
    >
      <span className="contrib-grid" aria-hidden="true" onPointerOver={pick} onPointerLeave={() => setHover(null)}>
        {pad > 0 && <span className="contrib-pad" style={{ gridRow: `span ${pad}` }} />}
        {days.map((d, i) => (
          <span key={d.date} className="contrib-day" data-level={d.level} data-i={i} data-on={hover === i || undefined}>
            {GLYPH[d.level]}
          </span>
        ))}
      </span>
      <span className="contrib-caption" aria-hidden="true">
        {shown ? `${plural(shown.count)} · ${day(shown.date)}` : `${plural(total)} · 90 days`}
        <GitHubMark className="contrib-mark" />
      </span>
    </a>
  );
}
