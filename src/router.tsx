// Hash routing: "" (home), "#blog", "#blog/<slug>". Hash URLs keep the site
// working from any sub-path on GitHub Pages and keep old post links valid.
import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react';

export type Route = { page: 'home' } | { page: 'blog'; slug: string | null };

function parse(hash: string): Route {
  if (hash === '#blog' || hash === '#blog/') return { page: 'blog', slug: null };
  if (hash.startsWith('#blog/')) {
    let slug = hash.slice(6);
    try { slug = decodeURIComponent(slug); } catch { /* malformed escape: keep raw, it renders "not found" */ }
    return { page: 'blog', slug };
  }
  return { page: 'home' };
}

const listeners = new Set<() => void>();
let route = parse(location.hash);
let key = location.hash;
const update = () => {
  if (location.hash === key) return;
  key = location.hash;
  route = parse(key);
  listeners.forEach(l => l());
};
window.addEventListener('popstate', update);
window.addEventListener('hashchange', update);

export const useRoute = () => useSyncExternalStore(l => { listeners.add(l); return () => { listeners.delete(l); }; }, () => route);

export const postHref = (slug: string) => `#blog/${encodeURIComponent(slug)}`;

/** Go to "" | "#blog" | "#blog/<slug>" without reloading. */
export function navigate(hash: string) {
  if (hash === location.hash || (hash === '' && !location.hash)) return;
  try { history.pushState(null, '', hash || location.pathname + location.search); } catch { location.hash = hash; }
  update();
}

/** Let the browser handle modified clicks (new tab / window). */
const plain = (e: MouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

/** An in-site link: `to` is "" (home), "#blog" or "#blog/<slug>". */
export function Link({ to, onClick, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      {...rest}
      href={to || './'}
      onClick={e => {
        onClick?.(e);
        if (e.defaultPrevented || !plain(e)) return;
        e.preventDefault();
        navigate(to);
      }}
    />
  );
}
