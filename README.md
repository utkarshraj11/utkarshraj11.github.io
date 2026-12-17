# Utkarsh Raj — portfolio

Personal site and blog, deployed to GitHub Pages. One quiet column between two pictures drawn in characters, the way an image is turned into ASCII: above it, a record player. Press play and the arm swings over, the platter spins up, and an original lo-fi tune, synthesised live in the browser, unfurls from the needle as a staff carrying its notes across the page. Below it, a citrus garland of leaves, navel oranges and blossom that follows the season. Move the pointer across the garland and the leaves sway; click an orange and it drops, then grows back.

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
  App.tsx              layout: record player, caption with the play button, masthead, routed page, footer
  router.tsx           hash routing ("", #blog, #blog/<slug>) and the in-site <Link>
  theme.ts             dark by default; light / dark / system, saved in localStorage (index.html applies it before paint)
  components/
    Turntable.tsx      the header canvas: platter, arm and staff, 24 fps while playing, still otherwise
    Garland.tsx        the garland canvas: still until the pointer passes; falling oranges
    Home.tsx           avatar + bio, Experience / Projects / Writing
    Contributions.tsx  the 90-day GitHub graph beside the name
    Rows.tsx           Section, LinkRow ("label ····· note"), DetailRow (opens in place)
    Avatar.tsx         44px avatar with a "what I'm doing now" speech bubble (src/status.ts)
    ThemePicker.tsx    the theme menu (native popover)
    Blog.tsx           blog index, post view, not-found and error states
  ascii/
    grid.ts            the image-to-ASCII renderer: shaded cells → density glyphs, outline strokes, batched drawing
  vinyl/
    tune.ts            "Navel Grove": an original 8-bar tune in Web Audio (keys, bass, kit, crackle, wow)
    deck.ts            the turntable scene (pure): plinth, record, tonearm, the staff and its notes
    player.ts          one shared player for the header and the play button
  sky/
    sun.ts             Riverside time for the caption, and the month for the garland
    moment.ts          one shared "now", refreshed every 30 s
    palette.ts         colours for the turntable and the garland, by theme
    garland.ts         the garland scene (pure): vine, leaves, oranges, blossom
  status.ts            the avatar bubble's schedule, by Riverside time
  content.ts           links, work, projects
  posts.ts, posts/     blog data and markdown posts
  fonts.css, styles.css
build/posts-plugin.ts  Vite plugin: markdown → metadata + HTML at build time
build/contributions-plugin.ts  Vite plugin: GitHub's contribution calendar → last 90 days, at build time
figures/               sources for interactive figures in public/figures/
```

### Portrait

Put a square photo at `public/portrait.jpg` and rebuild: the avatar uses it (detected at build time in `vite.config.ts`). Until then it shows initials.

### The record player and the garland

Both are drawn by `src/ascii/grid.ts`. A scene shades every cell of a fine grid (JetBrains Mono at 9px) with a colour and an amount of ink. Drawing turns ink into a glyph from the ramp `. : + * x o % # @`, tints it over the page colour, and draws `/ \ | - _` along the outlines of shapes that want them. Colours are quantised and batched, so a frame costs a handful of `fillStyle` changes.

- **The deck:** seen from the front and a little above. The record is dense and dark against quiet wood, with a navel-orange label; a still bow-tie of light sits on the grooves while the grain and the label's print turn under it.
- **The tune:** nothing is downloaded. Electric-piano chords (F major, ii–V turns), a round bass, a soft swung kit, vinyl crackle and a slow wow are synthesised with Web Audio on the first press of play. Starting drops the needle with a thump and brings the pitch up to speed; pausing lets it wind down, and the next play resumes at the following bar.
- **The notes:** every melody note, as it sounds, leaves the needle as a character note (`@` head, `|` stem, `\` flag for eighths, `o` for long notes) riding a five-line staff that swells with the music's loudness.
- **Seasons:** the garland has ripe navel oranges November–April, blossom in March and April, and small green fruit in summer.
- **Motion:** on first load the deck resolves out of flickering noise. While playing it draws at 24 fps, holds still while the page scrolls, and stops drawing when the tab is hidden (the music plays on). Stopped, it is a still picture. The garland only animates while the pointer is moving over it or an orange is falling. With reduced motion the platter does not spin and notes are laid along a still staff.

### GitHub graph

Beside the name, the last 90 days of GitHub contributions, one glyph per day on the site's density ramp (`. + x % @` for GitHub's five levels), weeks as columns. `build/contributions-plugin.ts` fetches the public calendar for the user named in `vite.config.ts` at build time and exposes it as `virtual:contributions`, so visitors never call GitHub. The deploy workflow rebuilds daily to keep it current. If GitHub can't be reached the build warns and the graph is left out. On phones it drops under the name.

### Status bubble

`src/status.ts`, on Riverside time (`America/Los_Angeles`):

| When                | Says            | Animation            |
| ------------------- | --------------- | -------------------- |
| before 8:00         | asleep          | `z  ` → `zZz`        |
| 8:00–9:00           | making coffee   | `c[_] ~` steam       |
| weekdays 9:00–19:00 | at the keyboard | typing `$ git push▍` |
| otherwise           | off the clock   | a wandering `~`      |

## Design

- **Type:** Schibsted Grotesk (variable, 400–900) for everything you read; JetBrains Mono only for the drawings, the caption, dates and code. Both are self-hosted from Google Fonts (SIL Open Font License).
- **Colour:** neutral stone grounds (`#f8f7f4` light, `#151412` dark) with three text steps. Colour lives in the drawings: wood, a navel-orange label, gold notes with the odd rose and teal one, citrus greens. The navel-orange accent appears only in focus rings, link underlines on hover and text selection.
- **Layout:** a 40rem column. Lists are `label ····· note` rows with a dotted leader; on phones they stack.
