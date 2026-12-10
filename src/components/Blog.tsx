import { Component, useEffect, useState, type ReactNode } from 'react';
import { POSTS, findPost, fmtLong, isoDate, loadPostHtml, prefetchPost, type Post } from '../posts';
import { Link, postHref } from '../router';
import { BackArrow } from './Icons';
import { LinkRow, Section } from './Rows';

export function Blog({ slug }: { slug: string | null }) {
  const post = slug ? findPost(slug) : null;
  return (
    <Boundary key={slug ?? ''}>
      {slug && !post ? <NotFound /> : post ? <PostView post={post} /> : <Index />}
    </Boundary>
  );
}

/** Page heading: the focus target after every navigation, so screen readers announce the new page. */
function PageHeading({ className, children }: { className: string; children: ReactNode }) {
  return <h1 className={className} tabIndex={-1} data-page-heading>{children}</h1>;
}

function Index() {
  const groups = new Map<string, Post[]>();
  for (const p of POSTS) {
    const key = p.date ? String(p.date.getFullYear()) : 'Undated';
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  return (
    <div className="blog">
      <header className="page-head">
        <PageHeading className="page-title">Blog</PageHeading>
        <p className="page-intro">Notes on backend systems, Kubernetes, and whatever I’m learning at UC Riverside.</p>
      </header>
      {POSTS.length === 0
        ? <p className="page-intro">Nothing here yet. The first post is on its way.</p>
        : [...groups].map(([group, posts]) => (
          <Section key={group} id={`g-${group}`} title={group}>
            {posts.map(p => (
              <LinkRow
                key={p.slug}
                to={postHref(p.slug)}
                label={<>{p.title}{p.draft && <span className="draft-tag">draft</span>}</>}
                note={p.date ? <time dateTime={isoDate(p.date)}>{isoDate(p.date)}</time> : '—'}
                mono
                onIntent={() => prefetchPost(p.slug)}
              />
            ))}
          </Section>
        ))}
    </div>
  );
}

function PostView({ post }: { post: Post }) {
  return (
    <article className="post">
      <Link className="back" to="#blog"><BackArrow /> Blog</Link>
      <PageHeading className="post-title">{post.title}</PageHeading>
      <p className="post-meta">
        {post.date && <><time dateTime={isoDate(post.date)}>{fmtLong(post.date)}</time><span aria-hidden="true"> · </span></>}
        {post.minutes} min read
      </p>
      <PostBody slug={post.slug} />
      <footer className="post-end">
        <Link to="#blog">More posts</Link>
        <Link to="">Home</Link>
      </footer>
    </article>
  );
}

/** The post's HTML arrives as its own small chunk; the title and meta above render immediately. */
function PostBody({ slug }: { slug: string }) {
  const [state, setState] = useState<{ html: string } | { error: true } | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    setState(null);
    loadPostHtml(slug).then(
      html => { if (live) setState({ html }); },
      () => { if (live) setState({ error: true }); },
    );
    return () => { live = false; };
  }, [slug, attempt]);

  // Interactive figures embedded as same-origin iframes report their card height; size each to fit.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { type?: string; height?: number } | null;
      if (!data || data.type !== 'figure-height' || typeof data.height !== 'number') return;
      for (const frame of document.querySelectorAll<HTMLIFrameElement>('.prose iframe')) {
        if (frame.contentWindow === event.source) frame.style.height = `${Math.min(2000, Math.max(120, data.height))}px`;
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  if (state && 'error' in state) {
    return (
      <p className="post-error" role="alert">
        This post didn’t load. Check your connection, then{' '}
        <button type="button" className="link-button" onClick={() => setAttempt(a => a + 1)}>try again</button>.
      </p>
    );
  }
  return <div className="prose" aria-busy={state ? undefined : true} dangerouslySetInnerHTML={{ __html: state?.html ?? '' }} />;
}

function NotFound() {
  return (
    <header className="page-head">
      <PageHeading className="page-title">Post not found</PageHeading>
      <p className="page-intro">
        This link doesn’t match any post. It may have been renamed or removed. <Link to="#blog">See all posts</Link>.
      </p>
    </header>
  );
}

/** Contains a rendering failure to the content column; the sky, masthead and footer stay usable. */
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(err: unknown) { console.error('[blog] render failed', err); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <header className="page-head">
        <PageHeading className="page-title">This page didn’t load</PageHeading>
        <p className="page-intro">
          Something in this post broke while rendering. Try reloading, or <Link to="#blog">go back to all posts</Link>.
        </p>
      </header>
    );
  }
}
