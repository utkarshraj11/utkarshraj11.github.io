# Utkarsh Raj — portfolio

Personal site and blog, deployed to GitHub Pages. One quiet column under a live ASCII sky over Riverside, CA. The sky is a mountain ridge, chaparral hills and a small navel-orange grove, drawn in characters on a canvas. The sun, moon and sky colour follow the real time in Riverside, and the grove follows the season. Move the pointer across the grove and the leaves rustle; click a tree and an orange drops.

React 19 · TypeScript · Vite · pnpm. No UI framework, no CSS framework, no runtime dependencies beyond React.

## Running it

```sh
pnpm install
pnpm dev        # http://localhost:5173, drafts visible
pnpm build      # type-check + production build into dist/
pnpm preview    # serve dist/ locally
```

## Deploying

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main`. In the repository settings, set **Pages → Source** to **GitHub Actions**. The build uses a relative base (`./`) and hash routing (`#blog`, `#blog/<slug>`), so it works both as `<user>.github.io` and as a project page under a sub-path.

## Writing a post

Add a markdown file to `src/posts/`. The file name is the URL slug.

```md
---
title: How a token bucket rate limiter works
date: 2026-11-20
summary: Optional one-line summary shown in the index.
draft: true
---

Body in markdown…
```

- `draft: true` shows the post in `pnpm dev` only; set it to `false` to publish.
- `date` must be `YYYY-MM-DD`; anything else lists the post as undated and warns at build time.
- Files starting with `_` are ignored, so you can keep notes there.
- Markdown is converted at build time (`build/posts-plugin.ts`), so the browser never ships a markdown parser. The index loads only titles and dates; each post's body is its own small chunk, fetched when the post is opened or its row is hovered.
- External links open in a new tab; images are lazy-loaded.

### Interactive figures

Posts can embed a self-contained figure page from `public/figures/`:

```html
<iframe
  class="figure"
  src="figures/token-bucket.html"
  title="Interactive token bucket rate limiter"
  loading="lazy"
></iframe>
```

The figure posts its height to the page (`{ type: "figure-height", height }`) and the blog sizes the iframe to fit; only same-origin messages are accepted. Figure sources live in `figures/<name>/` (`model.mjs` is the pure model, `build.mjs` the drawing, `live.js` the behaviour). They are built with the isometric figure kit from the Anatomy skill, expected at `~/.claude/skills/anatomy`:

```sh
cd figures/token-bucket && node build.mjs     # writes public/figures/token-bucket.html
```

## How it's put together

```
src/
  App.tsx              layout: sky, caption, masthead, routed page, footer
  router.tsx           hash routing ("", #blog, #blog/<slug>) and the in-site <Link>
  theme.ts             light / dark / system, saved in localStorage (index.html applies it before paint)
  components/
    AsciiSky.tsx       the canvas: layout, render loop (15 fps, paused off-screen), pointer wind, falling oranges
    Home.tsx           avatar + bio, Experience / Projects / Writing
    Rows.tsx           Section, LinkRow ("label ····· note"), DetailRow (opens in place)
    Avatar.tsx         44px avatar with a "what I'm doing now" speech bubble (src/status.ts)
    ThemePicker.tsx    the theme menu (native popover)
    Blog.tsx           blog index, post view, not-found and error states
  sky/
    sun.ts             sun position and moon phase over Riverside, the clock, "golden hour" etc.
    moment.ts          one shared "now", refreshed every 30 s
    palette.ts         colours by theme and sun altitude
    scene.ts           the character field (pure): ridge, hills, grove, palms, sun/moon, clouds, stars
  status.ts            the avatar bubble's schedule, by Riverside time
  content.ts           links, work, projects
  posts.ts, posts/     blog data and markdown posts
  fonts.css, styles.css
build/posts-plugin.ts  Vite plugin: markdown → metadata + HTML at build time
figures/               sources for interactive figures in public/figures/
```

### Portrait

Put a square photo at `public/portrait.jpg` and rebuild: the avatar uses it (detected at build time in `vite.config.ts`). Until then it shows initials.

### The sky

`scene.ts` lays the land out once per grid size (`buildWorld`). `renderFrame` then fills a grid of characters and colour slots for one moment, and `AsciiSky.tsx` draws that grid in JetBrains Mono over a soft sky-colour wash.

- **Sun and moon:** placed by azimuth (east on the left, looking south) and altitude, from a low-precision solar formula (`sun.ts`). The moon is drawn at its real phase.
- **Sky colour:** interpolated from keyframes by sun altitude (`palette.ts`), so it moves through night, first light, day, golden hour and dusk. The land darkens toward night.
- **Seasons:** navel oranges are ripe November–April, orange blossom shows in March and April, and the far peaks carry snow December–March.
- **Motion:** on first load the land resolves out of flickering noise, bottom first. Clouds drift and stars twinkle. The loop runs at 15 fps and stops when the field is off-screen or the tab is hidden. With reduced motion it draws one still frame.

### Status bubble

`src/status.ts`, on Riverside time (`America/Los_Angeles`):

| When                | Says            | Animation            |
| ------------------- | --------------- | -------------------- |
| before 8:00         | asleep          | `z  ` → `zZz`        |
| 8:00–9:00           | making coffee   | `c[_] ~` steam       |
| weekdays 9:00–19:00 | at the keyboard | typing `$ git push▍` |
| otherwise           | off the clock   | a wandering `~`      |

## Design

- **Type:** Schibsted Grotesk (variable, 400–900) for everything you read; JetBrains Mono only for the sky, dates and code. Both are self-hosted from Google Fonts (SIL Open Font License).
- **Colour:** neutral stone grounds (`#f8f7f4` light, `#151412` dark) with three text steps. Colour lives in the sky: citrus greens, navel orange, dusk-violet ridge. The navel-orange accent appears only in focus rings, link underlines on hover and text selection.
- **Layout:** a 40rem column. Lists are `label ····· note` rows with a dotted leader; on phones they stack.
