---
name: Utkarsh Raj
description: A quiet one-column index under a living ASCII sky over Riverside, CA.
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
  field-navel-orange: "#f07a12"
  field-leaf-lit: "#6aa54a"
  field-leaf: "#3f8038"
  field-leaf-shade: "#285c30"
  field-dusk-ridge: "#8a7fae"
  field-sun: "#ee8a1c"
  field-trunk: "#76563a"
  field-soil: "#a88b5b"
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
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    letterSpacing: "-0.02em"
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

A ledger page laid under a window. The page itself is stone and ink: one 40rem column, a 44px avatar and two lines of identity, a short bio, then lists of dotted-leader rows. Every colour the site owns lives above that page, in a full-bleed character field drawn in JetBrains Mono: a small orange grove, palms, a dusk-violet ridge and a sky whose hue follows the real sun over Riverside, California (dawn, day, golden hour, dusk, night with stars and moon). The field fades into the page through a bottom mask, so the land sits on the ground rather than ending in a box.

The system is quiet by construction. Hierarchy comes from three steps of stone-gray ink and a single weight change (400 to 600), not from size jumps, colour blocks or cards. There is no hero, no tagline, no CTA button, no project card; the person is a row of text, and the work is rows of text. Motion is equally spare: the field resolves from noise once per visit, drifts at a low frame rate, and answers the pointer (leaves rustle under it; a click drops an orange). The column settles in once. Reduced motion gets a still frame.

The look and structure follow the user's pinned reference, unvalley.me, as an original take: what makes it this site is Riverside, its citrus and its actual time of day.

**Key Characteristics:**
- One centred column (40rem plus 24px gutters) on a neutral stone ground, light and dark.
- Colour belongs to the character field; the page carries ink, stone and one orange accent.
- Lists are dotted-leader rows (`label ······ note`), opening in place when they hold more.
- Schibsted Grotesk speaks; JetBrains Mono draws, dates and codes.
- Flat page; the only lifted things are the theme menu and the avatar's speech bubble.

## Colors

A stone-and-ink page in two themes, with all hue concentrated in a citrus-grove character field above it.

### Primary
- **Navel Ink** (`navel-ink`, light) / **Navel Glow** (`navel-glow`, dark): the navel orange of the grove, darkened in light mode for text contrast. Used only for focus rings, the text caret, a link underline on hover, and (at low alpha) the text selection. It is never a fill, a button, or a heading colour.

### Neutral
- **Stone Ground** (`stone-ground` / `night-ground`): the page. A warm-neutral near-white by day, a warm near-black by night. The field's distant land and the sky wash fade into exactly this value.
- **Paper Surface** (`paper-surface` / `night-surface`): raised surfaces only: theme menu, speech bubble, code blocks, skip link.
- **Ink** (`ink` / `night-ink`): names, headings, current nav, links in running text, hovered row labels.
- **Ink Soft** (`ink-soft` / `night-ink-soft`): body copy, bio, prose, row labels at rest.
- **Stone Muted** (`stone-muted` / `night-muted`): metadata, row notes, section titles, nav at rest, caption, footer.
- **Stone Faint** (`stone-faint` / `night-faint`): decorative strokes only: dotted leaders, link underlines at rest, scrollbar thumb. Never text.
- **Hairline** (`hairline` / `night-hairline`): the post's meta and end rules, the code block outline.
- **Chip Stone** (`chip-stone` / `night-chip`): the initials avatar, inline code, the draft tag, menu option hover.

### Tertiary: the character field
Field colours live in `src/sky/palette.ts`, not in CSS, and are mixed per frame: land darkens toward a night tint after dark and warms slightly at golden hour; distant land (far ridge fill, back-row crowns, near-hill fill) is mixed toward the page ground so depth reads as atmosphere. The frontmatter records the light-theme bases.
- **Field Navel Orange** (`field-navel-orange`): ripe fruit (`o`), dropped oranges. Unripe fruit is an olive green outside the season.
- **Leaf Lit / Leaf / Leaf Shade** (`field-leaf-lit`, `field-leaf`, `field-leaf-shade`): the three-step canopy ramp, chosen by the light falling on each cell.
- **Field Dusk Ridge** (`field-dusk-ridge`): the far mountain line, with snow on its highest peaks.
- **Field Sun** (`field-sun`): the sun disc and rays, reddening toward golden hour.
- **Field Trunk / Field Soil** (`field-trunk`, `field-soil`): trunks and the ground line.
- The sky is a gradient between six altitude keys per theme (from -18 degrees to 70 degrees), painted at 50% (light) or 70% (dark) behind the glyphs.

### Named Rules
**The Colour-Lives-Upstairs Rule.** Hue belongs to the character field. The page below it is ink and stone; the orange accent appears only as a ring, caret, underline or selection.

**The Fade-To-Ground Rule.** Anything distant in the field is mixed toward the page ground colour, and the field's bottom edge is masked into the page (opaque to 84%, transparent at 100%). Nothing in the field ends on a hard edge.

## Typography

**Display Font:** Schibsted Grotesk (with ui-sans-serif, system-ui)
**Body Font:** Schibsted Grotesk
**Label/Mono Font:** JetBrains Mono (with ui-monospace, SF Mono, Menlo)

**Character:** A sturdy, slightly newsy grotesk for everything a person says, against a monospace that only draws (the field), dates (row notes, post meta, caption) and codes. Both self-hosted variable files.

### Hierarchy
- **Display** (600, clamp(26px, 5vw, 32px), 1.18, -0.025em, balanced): post titles only.
- **Headline** (600, 26px, 1.2, -0.02em): page titles on the blog index and error pages.
- **Title** (600, 20px, 1.3, -0.015em): prose h2; prose h3 steps down to 17px.
- **Wordmark** (600, 18px, -0.02em, lowercase): the site name in the masthead.
- **Body** (400, 16px, 1.6): the page default and the bio. On the home page the name is body size at 500; identity is not shouted.
- **Body Prose** (400, 16.5px, 1.72): post text, within the 40rem column.
- **Row** (400, 15px, 24px line): list rows; detail bodies step to 14.5px / 1.65.
- **Label** (400, 14px, 24px line, sentence case): section titles, nav, back links, in Stone Muted.
- **Mono** (400, 11.5 to 12.5px, tabular numerals): caption under the field, dates in rows, post meta, detail meta, draft tag.

### Named Rules
**The Weight-Not-Size Rule.** Within the home page, hierarchy is carried by ink step and one weight change. Section titles are smaller and quieter than the rows they head.

**The Mono-Is-For-Machines Rule.** JetBrains Mono sets characters that are drawn, counted or typed: the field, dates, times, tags, code. Sentences are never set in mono.

## Layout

One centred column, `max-width: calc(40rem + 2 * 24px)`, 24px gutters (20px under 640px). Above it, the character field runs full-bleed at 300px tall (210px on phones); its glyph grid is sized from the measured mono cell (12px type, 11px on phones, 1.2 line height) with the land anchored to the bottom edge. A mono caption sits 10px under the field, justified between the Riverside time and the grove's season (the season half drops below 380px).

Vertical rhythm is generous and uneven on purpose: masthead 28px below the caption, main 36px below the masthead, bio 28px below the identity line, sections 44px apart, footer 96px below the last section. Phones tighten each step by 4 to 8px.

Rows are a flex line of label, a flexible dotted leader and a right-aligned note, 42px minimum height. Under 640px they become a two-column grid: label over note on the left, the icon spanning both lines on the right, leader hidden.

Every interactive line target (nav links, wordmark, back link, post-end links, avatar) holds a 44px minimum height.

## Elevation & Depth

The page is flat. Rows, sections, bio and prose sit directly on the ground with no borders or backgrounds; separation is space and hairlines. Depth belongs to the field (sky wash behind glyphs, distant land faded toward the ground, back-row crowns pale behind the front row).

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
Lowercase, text-only, and quiet. The wordmark ("utkarsh raj", 18px / 600) sits left; right are "blog", "résumé" with a down-arrow, and the theme picker, 20px apart (16px on phones). Links rest in Stone Muted at 14px and turn Ink on hover; the current page is Ink. The wordmark does the reverse, dimming to Stone Muted on hover. Colour transitions are 160ms ease.

### Rows (signature)
The site's list primitive: `label ······ note`. Label in Ink Soft, note in Stone Muted (mono for dates), leader dotted in Stone Faint. On hover the label goes Ink, the note Ink Soft, the leader Stone Muted. Three kinds: in-site link rows, external rows ending in a 9px out-arrow or down-arrow, and detail rows (native `<details>`) ending in a chevron that turns 180 degrees while the body expands in place (320ms on the expo-out curve). An open detail row keeps its label in Ink. Section heads above rows are muted 14px titles with an optional right-aligned aside link ("All posts").

### Theme Picker
A nav-styled button reading the current choice ("system", "light", "dark") with a chevron, opening a native popover menu: Paper Surface, 12px radius, Lifted shadow plus ring, 4px padding. Options are 36px tall with a 10px ring-and-dot radio and, for "system", the resolved theme as a muted hint. Opens with a 4px drop and fade (150ms).

### Avatar and Status Bubble
A 44px circle (portrait, or "UR" initials on Chip Stone). Hover, focus or tap raises a pill speech bubble up and to the right saying what Utkarsh is probably doing by Riverside time, with a small animated mono frame. The two trailing dots and the pill pop in sequence (0, 50, 100ms) on a slight-overshoot curve.

### Inline Links
Ink, weight 500, a 1px Stone Faint underline offset 4px; the underline turns Navel on hover. Used in bio, prose, intros and detail bodies.

### Chips
One kind: the mono draft tag (11px, Chip Stone, 4px radius) after a draft post title. Inline code shares its material.

### Code Blocks
Paper Surface, a 1px hairline outline, 10px radius, 14px by 16px padding, 13px mono at 1.65.

### Character Field (signature)
The full-bleed canvas at the top of every page, decorative and `aria-hidden`; the caption under it carries the same information as text. Glyph vocabulary: `(` `)` rims, `. - _` crown tops and undersides, light `* : + '`, mid `% & *`, dense `# 8 % @` canopy ramps, `o` fruit, `*` blossom, `/ \ ^ _ -` ridgelines, `| ) / \` trunks, `@ O` and `- \ | /` rays for the sun, `o` moon, `. + *` stars, `. : - = + *` cloud. Back-row crowns are sparse `( )` outlines with `* :` flecks in the faded leaf colour. The pointer rustles leaves within about 9 cells (`' \` , " ~ .`); a click on a tree drops the nearest orange, which falls, bounces once, rests, and regrows after about 9 seconds. The field resolves from noise once per visit (1.3s) and renders at 15fps, pausing when hidden.

## Do's and Don'ts

### Do:
- **Do** keep every page in the single 40rem column under the field; new pages get a 26px / 600 page title and rows, not a new layout.
- **Do** present lists as dotted-leader rows, with dates in mono tabular numerals and detail opening in place.
- **Do** put new hue into the character field (via `src/sky/palette.ts` slots) and fade anything distant toward the page ground.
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
