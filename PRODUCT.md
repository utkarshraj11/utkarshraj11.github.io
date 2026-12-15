# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, weighted equally (confirmed 2026-12-10):

- **Recruiters and hiring managers** checking Utkarsh for Summer 2027 software engineering internships. They want who he is, where he has worked, and the résumé within one glance.
- **Engineers and readers** arriving for the writing (backend systems, Kubernetes, things learned at UC Riverside) and the projects.

## Product Purpose

Utkarsh Raj's personal site and blog: a single place that says who he is (M.S. Computer Science at UC Riverside, previously Full Stack Developer at Hewlett Packard Enterprise), what he has built, and what he writes. Success: a recruiter reaches experience and résumé without hunting; a reader reaches posts in one click; both leave remembering the person, not the template.

## Positioning

A personal hub in the shape of a small, quiet index (the user pinned unvalley.me as the look and structure to follow), made his own by being tied to Riverside, California and to the actual time of day there.

## Operating Context

- Deployed to GitHub Pages from `main` via `.github/workflows/deploy.yml`; relative base and hash routing (`#blog`, `#blog/<slug>`) so it works at a root or sub-path. Existing post links must keep working.
- Posts are markdown in `src/posts/`, converted at build time by `build/posts-plugin.ts`; posts can embed same-origin interactive figure iframes from `public/figures/` that report their height via `postMessage`.

## Capabilities and Constraints

- React 19, TypeScript, Vite, pnpm. No UI or CSS framework, no runtime dependencies beyond React.
- Homepage list sections (confirmed): Experience, Projects, Latest posts. Plus links to the blog and the résumé PDF.
- The previous painted-sky scene and its sky-to-ground transition are retired on the redesign branch (confirmed).
- The ASCII sky header is replaced by a record player that plays an original, browser-synthesised tune on request, with notes flowing out of the needle (user's direction, from a reference GIF of a turntable with a ribbon of notes).
- A "what I'm doing" status driven by Riverside local time (`src/status.ts`) exists and is part of the personality.

## Brand Commitments

- Name: Utkarsh Raj. Location: Riverside, California.
- Look and structure pinned by the user to the reference https://unvalley.me/ ("looks like this … come up with a similar concept"), as an original take, not a copy.

## Evidence on Hand

- Work history, projects, stack and contact links in `src/content.ts`; résumé at `public/resume.pdf`.
- One published post (`src/posts/token-bucket-rate-limiter.md`) with an interactive figure (`public/figures/token-bucket.html`).
- No portrait yet: the user will add `public/portrait.jpg` later; show initials until then.
- No talks, testimonials or metrics beyond those in `src/content.ts`; do not invent any.

## Product Principles

1. One glance answers "who, where, what next".
2. Real content only; nothing is claimed that the repo does not already state.
3. Personality lives in one living detail (Riverside time), not in decoration everywhere.
4. Writing stays first-class: reading a post must be as good as landing on the home page.
