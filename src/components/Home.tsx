import { LINKS, PROJECTS, WORK } from "../content";
import { POSTS, isoDate, prefetchPost } from "../posts";
import { postHref, Link } from "../router";
import { Avatar } from "./Avatar";
import { Contributions } from "./Contributions";
import { OutArrow } from "./Icons";
import { LinkRow, DetailRow, Section } from "./Rows";

/** "08/2021 – 02/2026" → "2021–26"; a single year stays as it is. */
function years(dates: string) {
  const ys = dates.match(/\d{4}/g) ?? [];
  if (ys.length < 2 || ys[0] === ys[1]) return ys[0] ?? dates;
  return `${ys[0]}–${ys[1].slice(2)}`;
}

const ext = { target: "_blank", rel: "noopener" } as const;

export function Home() {
  const latest = POSTS.slice(0, 5);
  return (
    <div className="home">
      <section className="who" aria-label="About">
        <Avatar />
        <div className="who-text">
          <h1 className="who-name" tabIndex={-1} data-page-heading>
            Utkarsh Raj
          </h1>
          <p className="who-role">Student · Developer · Riverside, CA</p>
        </div>
        <Contributions />
      </section>

      <div className="bio">
        <p>
          I build full-stack applications, high-throughput backend services, and
          the Kubernetes platforms they run on. I spent four and a half years
          doing exactly that at Hewlett Packard Enterprise, and I’m now an M.S.
          Computer Science student at UC Riverside.
        </p>
        <p>
          I’m looking for Summer 2027 software engineering internships. Read my{" "}
          <a href={LINKS.resume} download>
            résumé
          </a>
          , find me on{" "}
          <a href={LINKS.github} {...ext}>
            GitHub
          </a>{" "}
          and{" "}
          <a href={LINKS.linkedin} {...ext}>
            LinkedIn
          </a>
          , or write to <a href={`mailto:${LINKS.email}`}>{LINKS.email}</a>.
        </p>
      </div>

      <Section id="h-experience" title="Experience">
        {WORK.map((w) => (
          <DetailRow
            key={w.org}
            label={w.org}
            note={
              <>
                {w.role.split(/[·,]/)[0].trim()}
                <span className="row-years"> · {years(w.dates)}</span>
              </>
            }
          >
            <p className="detail-meta">
              {w.role} · {w.dates.replace(" – ", "–")}
            </p>
            <p>{w.body}</p>
          </DetailRow>
        ))}
      </Section>

      <Section id="h-projects" title="Projects">
        {PROJECTS.map((p) => (
          <DetailRow key={p.title} label={p.title} note={p.tagline}>
            <p>{p.body}</p>
            <p className="detail-meta">{p.tags}</p>
            {(p.code || p.site) && (
              <p className="detail-links">
                {p.code && (
                  <a href={p.code} aria-label={`Code for ${p.title}`} {...ext}>
                    Code
                    <OutArrow />
                  </a>
                )}
                {p.site && (
                  <a href={p.site} aria-label={`Website for ${p.title}`} {...ext}>
                    Website
                    <OutArrow />
                  </a>
                )}
              </p>
            )}
          </DetailRow>
        ))}
      </Section>

      <Section
        id="h-writing"
        title="Writing"
        aside={
          POSTS.length > 0 ? (
            <Link className="section-aside" to="#blog">
              All posts
            </Link>
          ) : null
        }
      >
        {latest.length === 0 ? (
          <li className="rows-empty">The first post is on its way.</li>
        ) : (
          latest.map((p) => (
            <LinkRow
              key={p.slug}
              to={postHref(p.slug)}
              label={p.title}
              note={
                p.date ? (
                  <time dateTime={isoDate(p.date)}>{isoDate(p.date)}</time>
                ) : (
                  "undated"
                )
              }
              mono
              onIntent={() => prefetchPost(p.slug)}
            />
          ))
        )}
      </Section>
    </div>
  );
}
