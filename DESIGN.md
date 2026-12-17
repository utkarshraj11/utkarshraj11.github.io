---
name: Utkarsh Raj
description: A quiet one-column index under a record player drawn in characters, which plays an original tune on request.
colors:
  stone-ground: "#f8f7f4"
  paper-surface: "#ffffff"
  ink: "#1c1b19"
  ink-soft: "#45423d"
  stone-muted: "#6f6a63"
  stone-faint: "#cfcbc4"
  hairline: "#e6e3dd"
  chip-stone: "#ecebe6"
  navel-ink: "#b9530b"
  night-ground: "#151412"
  night-surface: "#201e1b"
  night-ink: "#efede8"
  night-ink-soft: "#c9c5bd"
  night-muted: "#9a958c"
  night-faint: "#45413b"
  night-hairline: "#2c2a26"
  night-chip: "#2a2824"
  navel-glow: "#ff9a45"
  deck-wood: "#94683f"
  deck-vinyl: "#2a2b33"
  deck-label: "#d0620b"
  deck-note: "#b87912"
  garland-orange: "#d0620b"
  garland-orange-lit: "#f08a22"
  garland-leaf-lit: "#6c9256"
  garland-leaf: "#557a45"
  garland-leaf-shade: "#3f5c35"
  garland-blossom: "#a79aa9"
typography:
  display:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(26px, 5vw, 32px)"
    fontWeight: 600
    lineHeight: 1.18
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  wordmark:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "15px"
    fontWeight: 600
    letterSpacing: "0.08em"
  body:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  body-prose:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16.5px"
    fontWeight: 400
    lineHeight: 1.72
  row:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "24px"
  label:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "24px"
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "12.5px"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "tnum"
rounded:
  xs: "3px"
  sm: "4px"
  md: "8px"
  lg: "10px"
  xl: "12px"
  full: "999px"
spacing:
  row-y: "9px"
  gutter: "24px"
  gutter-phone: "20px"
  block: "28px"
  section: "44px"
  coda: "96px"
  column: "40rem"
components:
  nav-link:
    textColor: "{colors.stone-muted}"
    typography: "{typography.label}"
    height: "44px"
  nav-link-current:
    textColor: "{colors.ink}"
  row:
    textColor: "{colors.ink-soft}"
    typography: "{typography.row}"
    rounded: "{rounded.xs}"
    padding: "9px 0"
    height: "42px"
  row-hover:
    textColor: "{colors.ink}"
  section-title:
    textColor: "{colors.stone-muted}"
    typography: "{typography.label}"
  theme-menu:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "4px"
  theme-option:
    rounded: "{rounded.md}"
    padding: "0 12px 0 10px"
    height: "36px"
  theme-option-hover:
    backgroundColor: "{colors.chip-stone}"
  draft-tag:
    backgroundColor: "{colors.chip-stone}"
    textColor: "{colors.stone-muted}"
    rounded: "{rounded.sm}"
    padding: "1px 6px"
  inline-code:
    backgroundColor: "{colors.chip-stone}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "1px 5px"
  code-block:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.lg}"
    padding: "14px 16px"
  avatar:
    backgroundColor: "{colors.chip-stone}"
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.full}"
    size: "44px"
  status-bubble:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "6px 12px"
---

# Design System: Utkarsh Raj

## Overview

**Creative North Star: "The Grove Ledger"**

A ledger page between a record player and a garland. The page itself is stone and ink: one 40rem column, a 44px avatar and two lines of identity, a short bio, then lists of dotted-leader rows. Every colour the site owns lives outside that page, in two character fields drawn in JetBrains Mono the way an image is turned into ASCII: each cell of a fine grid gets a glyph from a density ramp (`. : + * x o % # @`), tinted by the colour shaded behind it. Above the column, a turntable seen from the front and a little above: press play and the arm swings over, the platter spins up, and an original tune synthesised in the browser unfurls from the needle as a five-line staff carrying its notes across the page. Below it, a citrus garland of leaves, navel oranges and blossom that follows the season. The staff dissolves at the right edge; the garland fades out at both ends.

The system is quiet by construction. Hierarchy comes from three steps of stone-gray ink and a single weight change (400 to 600), not from size jumps, colour blocks or cards. There is no hero, no tagline, no CTA button, no project card; the person is a row of text, and the work is rows of text. Motion is equally spare: the deck resolves from noise once per visit and moves only while its record plays; the garland is still until the pointer passes (leaves sway; a click drops an orange, which grows back). The column settles in once. Reduced motion gets still pictures.

The look and structure follow the user's pinned reference, unvalley.me, as an original take: what makes it this site is Riverside, its citrus, its actual time of day, and a record that plays an original tune when asked.

**Key Characteristics:**
- One centred column (40rem plus 24px gutters) on a neutral stone ground, light and dark.
- Colour belongs to the character field; the page carries ink, stone and one orange accent.
- Lists are dotted-leader rows (`label ······ note`), opening in place when they hold more.
- Schibsted Grotesk speaks; JetBrains Mono draws, dates and codes.
- Flat page; the only lifted things are the theme menu and the avatar's speech bubble.

## Colors

A stone-and-ink page in two themes, with all hue concentrated in the two character fields: the record player above the column and the garland below it.

### Primary
- **Navel Ink** (`navel-ink`, light) / **Navel Glow** (`navel-glow`, dark): the navel orange of the grove, darkened in light mode for text contrast. Used only for focus rings, the text caret, a link underline on hover, and (at low alpha) the text selection. It is never a fill, a button, or a heading colour.

### Neutral
- **Stone Ground** (`stone-ground` / `night-ground`): the page. A warm-neutral near-white by day, a warm near-black by night. Faint glyphs in both fields fade into exactly this value.
- **Paper Surface** (`paper-surface` / `night-surface`): raised surfaces only: theme menu, speech bubble, code blocks, skip link.
- **Ink** (`ink` / `night-ink`): names, headings, current nav, links in running text, hovered row labels.
- **Ink Soft** (`ink-soft` / `night-ink-soft`): body copy, bio, prose, row labels at rest.
- **Stone Muted** (`stone-muted` / `night-muted`): metadata, row notes, section titles, nav at rest, caption, footer.
- **Stone Faint** (`stone-faint` / `night-faint`): decorative strokes only: dotted leaders, link underlines at rest, scrollbar thumb. Never text.
- **Hairline** (`hairline` / `night-hairline`): the post's meta and end rules, the code block outline.
- **Chip Stone** (`chip-stone` / `night-chip`): the initials avatar, inline code, the draft tag, menu option hover.

### Tertiary: the character fields
Field colours live in `src/sky/palette.ts`, not in CSS. Every glyph is drawn as its shaded colour mixed over the page ground by its ink (`floor + (1 − floor) · ink^0.7`), so faint cells sit close to the page and dense cells carry full colour. The frontmatter records the light-theme day values.
- **Deck Wood** (`deck-wood`): the plinth, drawn sparse (`. : +`) so the record carries the picture; its front face is layered `=` in a darker wood.
- **Deck Vinyl** (`deck-vinyl`): the record, dense (`% # @`), with a still bow-tie of sheen on the grooves.
- **Deck Label** (`deck-label`): the record's label, the garland's navel orange, so the two drawings rhyme.
- **Deck Note** (`deck-note`): the staff and most notes, gold; one note in seven is rose and one is teal.
- **Field Sun** (`field-sun`): the sun's core and halo, reddening toward golden hour. At night, stars and the moon (at its real phase) take its place.
- **Garland Orange / Orange Lit** (`garland-orange`, `garland-orange-lit`): ripe navel oranges, shaded as lit spheres with a pale highlight. Out of season the fruit is small and green.
- **Garland Leaf Lit / Leaf / Leaf Shade** (`garland-leaf-*`): the citrus leaves, each half lit or shaded across its midrib.
- **Garland Blossom** (`garland-blossom`): five-petal orange blossom with a gold centre, most of it in March and April.

### Named Rules
**The Colour-Lives-Outside Rule.** Hue belongs to the character fields, the record player above and the garland below. The column between them is ink and stone; the orange accent appears only as a ring, caret, underline or selection.

**The Fade-To-Ground Rule.** Faint ink sits close to the page ground, the staff fades out over the last 160px before the right edge, and the garland fades out at both ends. Nothing in a field ends on a hard edge. Fades are drawn into the canvas, never a CSS mask: a mask over a canvas that repaints ten times a second flickers in mobile browsers.

## Typography

**Display Font:** Schibsted Grotesk (with ui-sans-serif, system-ui)
**Body Font:** Schibsted Grotesk
**Label/Mono Font:** JetBrains Mono (with ui-monospace, SF Mono, Menlo)

**Character:** A sturdy, slightly newsy grotesk for everything a person says, against a monospace that only draws (the field), dates (row notes, post meta, caption) and codes. Both self-hosted variable files.

### Hierarchy
- **Display** (600, clamp(26px, 5vw, 32px), 1.18, -0.025em, balanced): post titles only.
- **Headline** (600, 26px, 1.2, -0.02em): page titles on the blog index and error pages.
- **Title** (600, 20px, 1.3, -0.015em): prose h2; prose h3 steps down to 17px.
- **Wordmark** (JetBrains Mono 600, 15px, 0.08em, uppercase): the three-letter mark "UTK" in the masthead. The full name lives once, beside the portrait.
- **Body** (400, 16px, 1.6): the page default and the bio. On the home page the name is body size at 500; identity is not shouted.
- **Body Prose** (400, 16.5px, 1.72): post text, within the 40rem column.
- **Row** (400, 15px, 24px line): list rows; detail bodies step to 14.5px / 1.65.
- **Label** (400, 14px, 24px line, sentence case): section titles, nav, back links, in Stone Muted.
- **Mono** (400, 11.5 to 12.5px, tabular numerals): caption under the field, dates in rows, post meta, detail meta, draft tag.

### Named Rules
**The Weight-Not-Size Rule.** Within the home page, hierarchy is carried by ink step and one weight change. Section titles are smaller and quieter than the rows they head.

**The Mono-Is-For-Machines Rule.** JetBrains Mono sets characters that are drawn, counted or typed: the field, dates, times, tags, code. Sentences are never set in mono.

## Layout

One centred column, `max-width: calc(40rem + 2 * 24px)`, 24px gutters (20px under 640px). Above it, the record player's canvas runs full-bleed at 280px (200px on phones); the deck's left edge lines up with the column's text edge and sits on the band's foot, and the staff has the rest of the width. Its grid is the measured mono cell at 9px type and 9px rows. A mono caption sits 4px under the band, justified between the play button ("play · navel grove", the title dropping below 360px) and the Riverside time. Below the last section, the garland spans `min(100vw, 1080px)` at 210px tall (160px on phones), centred on the column, with the footer under it.

Vertical rhythm is generous and uneven on purpose: masthead 28px below the caption, main 36px below the masthead, bio 28px below the identity line, sections 44px apart, footer 96px below the last section. Phones tighten each step by 4 to 8px.

Rows are a flex line of label, a flexible dotted leader and a right-aligned note, 42px minimum height. Under 640px they become a two-column grid: label over note on the left, the icon spanning both lines on the right, leader hidden.

Every interactive line target (nav links, wordmark, back link, post-end links, avatar) holds a 44px minimum height.

## Elevation & Depth

The page is flat. Rows, sections, bio and prose sit directly on the ground with no borders or backgrounds; separation is space and hairlines. Depth belongs to the fields: glyph density and colour do the work (a dense, dark record against sparse wood; lit and shaded halves of each leaf; oranges shaded as spheres).

Two things lift, both transient: the theme menu and the avatar's speech bubble.

### Shadow Vocabulary
- **Lifted** (`--shadow`: `0 1px 2px rgb(28 27 25 / 0.06), 0 6px 18px rgb(28 27 25 / 0.08)`; dark `0 1px 2px rgb(0 0 0 / 0.3), 0 8px 22px rgb(0 0 0 / 0.35)`): theme menu and skip link, paired on the menu with a 1px ring (`--ring`).
- **Bubble** (drop-shadow filter, a 0.5px edge plus a soft 3px fall): the speech bubble and its two trailing dots, so the silhouette casts as one shape.
- **Outline** (`0 0 0 1px` hairline): code blocks, in place of a shadow.

### Named Rules
**The Only-Transients-Lift Rule.** A shadow means "this is temporary and above the page". Persistent content never carries one.

## Shapes

Soft but small. Corners scale with the size of the thing: 3px on focus rings and rows, 4px on inline code and tags, 8px on menu options and post images, 10px on code blocks, 12px on the menu and figure iframes. Round things are fully round: the 44px avatar, the theme radio dots and the pill-shaped speech bubble trailing two dots (4px, 8px) back to the avatar.

Lines are thin and mostly dotted: the 1.5px dotted leader is the site's signature stroke; solid 1px hairlines appear only around a post (under its meta, above its end links). Icons are authored SVG on a 10-unit grid with a 1.3 stroke, round caps and joins, drawn in currentColor: chevron, out-arrow, down-arrow, back-arrow.

## Components

### Navigation
Lowercase, text-only, and quiet. The wordmark ("UTK", mono 15px / 600, labelled "Utkarsh Raj, home" for screen readers) sits left; right are "blog", "résumé" with a down-arrow, and the theme picker, 20px apart (16px on phones). Links rest in Stone Muted at 14px and turn Ink on hover; the current page is Ink. The wordmark does the reverse, dimming to Stone Muted on hover. Colour transitions are 160ms ease.

### Rows (signature)
The site's list primitive: `label ······ note`. Label in Ink Soft, note in Stone Muted (mono for dates), leader dotted in Stone Faint. On hover the label goes Ink, the note Ink Soft, the leader Stone Muted. Three kinds: in-site link rows, external rows ending in a 9px out-arrow or down-arrow, and detail rows (native `<details>`) ending in a chevron that turns 180 degrees while the body expands in place (320ms on the expo-out curve). An open detail row keeps its label in Ink. Section heads above rows are muted 14px titles with an optional right-aligned aside link ("All posts").

### Theme Picker
A nav-styled button reading the current choice ("system", "light", "dark"; a first visit is "dark") with a chevron, opening a native popover menu: Paper Surface, 12px radius, Lifted shadow plus ring, 4px padding. Options are 36px tall with a 10px ring-and-dot radio and, for "system", the resolved theme as a muted hint. Opens with a 4px drop and fade (150ms).

### Avatar and Status Bubble
A 44px circle (portrait, or "UR" initials on Chip Stone). Hover, focus or tap raises a pill speech bubble up and to the right saying what Utkarsh is probably doing by Riverside time, with a small animated mono frame. The two trailing dots and the pill pop in sequence (0, 50, 100ms) on a slight-overshoot curve.

### Contribution Graph
Beside the name, right-aligned in the identity row: the last 90 days of GitHub contributions as a small character field, one JetBrains Mono glyph per day (`. + x % @` for GitHub's levels 0–4) in a 12 by 11px cell grid, weeks as columns with Sunday on top. Empty days are faint stone; the rest are Garland Leaf mixed over the ground by level (55, 72, 88, 100%), the one place leaf hue enters the column. A mono caption under it gives the total; hovering a day names its count and date. The whole graph links to GitHub. On phones it drops under the name, left-aligned.

### Inline Links
Ink, weight 500, a 1px Stone Faint underline offset 4px; the underline turns Navel on hover. Used in bio, prose, intros and detail bodies.

### Chips
One kind: the mono draft tag (11px, Chip Stone, 4px radius) after a draft post title. Inline code shares its material.

### Code Blocks
Paper Surface, a 1px hairline outline, 10px radius, 14px by 16px padding, 13px mono at 1.65.

### Character Fields (signature)
Both are canvases, decorative and `aria-hidden`, rendered by `src/ascii/grid.ts`: a scene shades every cell with a colour and an amount of ink; drawing maps ink to the ramp `. : + * x o % # @`, tints the glyph over the page ground, and draws `/ \ | - _` strokes along the outlines of shapes that ask for them (and along stems and leaf midribs). Type is JetBrains Mono 500 at 9px.

- **Record player** (`src/vinyl/deck.ts`, `Turntable.tsx`, `tune.ts`): the plinth and the record are outlined (outlines are baked before the arm is drawn, so the arm never grows its own); the arm is a bowed stroke line with a `#` counterweight and `=` headshell, and the start light turns red while playing. Play: the arm swings over in 0.7s and sets down, the platter reaches 33⅓ rpm with an exponential ease, the staff unfurls from the needle and each melody note leaves the needle as it sounds. Pause: the pitch winds down over 1.2s as the platter stops, then the arm lifts. The deck resolves from noise once per visit (1.2s), draws at 24fps while anything moves, holds still while the page scrolls (redrawing a canvas mid-scroll flickers on phones) and is otherwise a still picture. Canvases draw at the full device pixel ratio. The canvas is decorative and hidden from assistive tech; the caption's button (`aria-pressed`) is the control, and a click on the deck does the same.
- **Garland** (`src/sky/garland.ts`, `Garland.tsx`): a vine of leaves with sprigs that end in hanging oranges or blossom, thinning toward both ends. It is a still picture until the pointer passes: leaves sway near it, and a click on an orange drops it (it falls out of the frame and grows back over about six seconds).

## Do's and Don'ts

### Do:
- **Do** keep every page in the single 40rem column under the field; new pages get a 26px / 600 page title and rows, not a new layout.
- **Do** present lists as dotted-leader rows, with dates in mono tabular numerals and detail opening in place.
- **Do** put new hue into the character fields (via `src/sky/palette.ts` slots) and fade anything distant toward the page ground.
- **Do** use the three ink steps (Ink, Ink Soft, Stone Muted) for hierarchy, and keep Stone Faint for strokes only.
- **Do** give every interactive line a 44px target and a 2px Navel focus ring offset 3px.
- **Do** draw new icons on the 10-unit grid with a 1.3 round stroke in currentColor.
- **Do** honour reduced motion with a still field and no column settle.

### Don't:
- **Don't** add a portfolio hero: no large name, tagline, CTA buttons or project cards (confirmed in the direction).
- **Don't** fill a surface, button or heading with the orange accent; it is a ring, caret, underline and selection only.
- **Don't** set sentences in JetBrains Mono, or draw the field in anything but JetBrains Mono.
- **Don't** put shadows on persistent content; only the theme menu and speech bubble lift.
- **Don't** end the field on a hard edge or box it in a frame; it dissolves into the ground.
