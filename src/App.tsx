import { useEffect, useLayoutEffect, useRef } from 'react';
import { Blog } from './components/Blog';
import { Home } from './components/Home';
import { Garland } from './components/Garland';
import { DownArrow, PauseIcon, PlayIcon } from './components/Icons';
import { ThemePicker } from './components/ThemePicker';
import { Turntable } from './components/Turntable';
import { LINKS } from './content';
import { findPost } from './posts';
import { Link, useRoute } from './router';
import { useMoment } from './sky/moment';
import { useTheme } from './theme';
import { toggle, tune, usePlaying } from './vinyl/player';

const NAME = 'Utkarsh Raj';

/** The record's one control. The deck in the header answers to clicks too. */
function PlayButton() {
  const playing = usePlaying();
  return (
    <button type="button" className="play" aria-pressed={playing} onClick={toggle}>
      {playing ? <PauseIcon className="play-icon" /> : <PlayIcon className="play-icon" />}
      <span>{playing ? 'pause' : 'play'}</span>
      <span className="play-title"> · {tune.title.toLowerCase()}</span>
    </button>
  );
}

export function App() {
  const route = useRoute();
  const { theme } = useTheme();
  const moment = useMoment();
  const slug = route.page === 'blog' ? route.slug : null;
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);

  useEffect(() => {
    document.title = route.page === 'home' ? NAME : `${slug ? (findPost(slug)?.title ?? 'Post not found') : 'Blog'} · ${NAME}`;
  }, [route, slug]);

  // After an in-site navigation: back to the top, focus the new page's heading so it's announced.
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, 0);
    main.current?.querySelector<HTMLElement>('[data-page-heading]')?.focus({ preventScroll: true });
  }, [route]);

  return (
    <>
      <a className="skip" href="#main" onClick={e => { e.preventDefault(); main.current?.querySelector<HTMLElement>('[data-page-heading]')?.focus(); }}>Skip to content</a>
      <Turntable theme={theme} />
      <div className="column">
        <div className="deck-caption">
          <PlayButton />
          <span className="deck-clock">{moment.clock} in Riverside</span>
        </div>
        <header className="masthead">
          <Link className="wordmark" to="" aria-label={`${NAME}, home`} aria-current={route.page === 'home' ? 'page' : undefined}>UTK</Link>
          <nav className="nav" aria-label="Site">
            <Link className="nav-link" to="#blog" aria-current={route.page === 'blog' && !slug ? 'page' : undefined}>blog</Link>
            <a className="nav-link" href={LINKS.resume} download>résumé<DownArrow className="nav-icon" /></a>
            <ThemePicker />
          </nav>
        </header>
        <main id="main" ref={main} className="main">
          {route.page === 'home' ? <Home /> : <Blog slug={slug} />}
        </main>
        <Garland theme={theme} month={moment.month} />
        <footer className="footer">
          <span>© {new Date().getFullYear()} {NAME}</span>
          <span>
            Drawn in characters, played in your browser ·{' '}
            <span className="nowrap">inspired by <a href="https://unvalley.me/" target="_blank" rel="noopener">unvalley.me</a></span>
          </span>
        </footer>
      </div>
    </>
  );
}
