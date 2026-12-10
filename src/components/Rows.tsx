import type { ReactNode } from 'react';
import { Link } from '../router';
import { Chevron, DownArrow, OutArrow } from './Icons';

/** A titled list: "Experience", "Projects", "Writing"… with an optional link on the right of the heading. */
export function Section({ id, title, aside, children }: { id: string; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="section" aria-labelledby={id}>
      <div className="section-head">
        <h2 id={id} className="section-title">{title}</h2>
        {aside}
      </div>
      <ul className="rows">{children}</ul>
    </section>
  );
}

function Line({ label, note, mono, end }: { label: ReactNode; note: ReactNode; mono?: boolean; end?: ReactNode }) {
  return (
    <>
      <span className="row-label">{label}</span>
      <span className="row-leader" aria-hidden="true" />
      <span className={mono ? 'row-note row-note-mono' : 'row-note'}>{note}</span>
      {end}
    </>
  );
}

/** `label ········ note`, the whole row a link. `to` is an in-site hash; `href` leaves the site. */
export function LinkRow({ label, note, to, href, download, mono, onIntent }: {
  label: ReactNode; note: ReactNode; to?: string; href?: string; download?: boolean; mono?: boolean; onIntent?: () => void;
}) {
  const end = href ? <span className="row-icon">{download ? <DownArrow /> : <OutArrow />}</span> : null;
  return (
    <li>
      {to !== undefined
        ? <Link className="row" to={to} onPointerEnter={onIntent} onFocus={onIntent}><Line label={label} note={note} mono={mono} /></Link>
        : <a className="row" href={href} {...(download ? { download: '' } : { target: '_blank', rel: 'noopener' })}><Line label={label} note={note} mono={mono} end={end} /></a>}
    </li>
  );
}

/** A row that opens in place to show more (native <details>). */
export function DetailRow({ label, note, children }: { label: ReactNode; note: ReactNode; children: ReactNode }) {
  return (
    <li>
      <details className="detail">
        <summary className="row">
          <Line label={label} note={note} end={<span className="row-icon"><Chevron className="row-chevron" /></span>} />
        </summary>
        <div className="detail-body">{children}</div>
      </details>
    </li>
  );
}
