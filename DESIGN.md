---
version: alpha
name: Nedchu Homepage
description: Personal academic homepage — a Hugo site on the Blowfish theme, dressed in the burufugu palette with quiet inline marks and a near-black dark surface.
colors:
  brand:
    primary: "#2F73CD"
    primary-light: "#60ACF6"
    primary-text: "#2A62BD"
  selection: "rgba(47, 115, 205, 0.22)"
  selection-dark: "rgba(96, 172, 246, 0.35)"
  surface:
    light: "#FFFFFF"
    dark: "#161821"
  text:
    ink: "#0D1233"
    on-dark: "#FFFFFF"
    muted-light: "#626A96"
    muted-dark: "#969CAC"
typography:
  name-serif:
    fontFamily: "Newsreader, Noto Serif SC, Georgia, serif"
    fontSize: 3.5rem
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: -0.01em
  name-serif-mobile:
    fontFamily: "Newsreader, Noto Serif SC, Georgia, serif"
    fontSize: 2.25rem
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: -0.01em
  role:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: 1.125rem
    fontWeight: 400
    lineHeight: 1.6
  heading-2:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: 1.4rem
    fontWeight: 700
    lineHeight: 1.35
  pub-title:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: 1.125rem
    fontWeight: 700
    lineHeight: 1.4
  body:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.75
  meta:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: 0.85rem
    fontWeight: 400
    lineHeight: 1.5
  body-small:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: 0.9rem
    fontWeight: 400
    lineHeight: 1.55
  code:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Liberation Mono, Courier New, monospace"
    fontSize: 0.8rem
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: 0.9rem
    fontWeight: 700
    lineHeight: 1.5
    fontFeature: "tabular-nums"
rounded:
  pill: 999px
spacing:
  sm: 8px
  md: 16px
  xl: 32px
motion:
  quick:
    duration: 150ms
    timingFunction: ease-out
  calm:
    duration: 200ms
    timingFunction: ease
components:
  page:
    backgroundColor: "{colors.surface.light}"
    textColor: "{colors.text.ink}"
  page-dark:
    backgroundColor: "{colors.surface.dark}"
    textColor: "{colors.text.on-dark}"
  meta:
    textColor: "{colors.text.muted-light}"
    typography: "{typography.label}"
  meta-dark:
    textColor: "{colors.text.muted-dark}"
  heading-icon:
    size: 22px
    textColor: "{colors.brand.primary}"
  heading-icon-dark:
    textColor: "{colors.brand.primary-light}"
  link:
    textColor: "{colors.brand.primary-text}"
  link-dark:
    textColor: "{colors.brand.primary-light}"
  text-selection:
    backgroundColor: "{colors.selection}"
  text-selection-dark:
    backgroundColor: "{colors.selection-dark}"
---

## Overview

A single-author academic homepage: portrait and short biography on top, followed by a short personal note about teaching, competition experience, and life outside work. Publications live on their own index page, reached from one quiet link after the biography. The page uses only a few third-party brand marks (a company mark in the hero and project or university marks in the biography), so the design system deliberately steps back — neutral surfaces, one blue accent, and small inline marks — instead of competing with the logos it displays.

Two commitments shape everything else:

1. **Logos are the only saturated color on the page.** Crests and product marks stay inline at text size; the surrounding chrome remains quiet.
2. **Light mode is paper, dark mode is near-black.** Neither mode uses a tinted background: the light surface is pure white, the dark surface is `#161821`, cool but almost neutral.

The palette comes from the Blowfish `burufugu` theme scheme; site-specific overrides live in `@assets/css/custom.css` and the scheme itself in `@themes/blowfish/assets/css/schemes/burufugu.css`.

## Colors

Sky blue is the single accent. It carries links and section-heading glyphs. Coral (`secondary`) is defined by the theme but is not used for chrome in this site — it stays reserved.

The neutral ramp is indigo-tinted in the theme (`#1A214A` at its 800 step), which made dark-red crests and navy logos muddy. Dark mode therefore overrides the ramp to a near-black (`#161821`) so brand marks keep their edge: contrast for ECNU crimson rises from 2.25 to 2.58, for the ICPC navy from 1.45 to 1.66.

Two blues do different jobs. `brand.primary` (`#2F73CD`) paints shapes — section glyphs, focus rings. `brand.primary-text` (`#2A62BD`, the scheme's 700 step) is used for text links only: on white, `#2F73CD` measures 4.71:1, which clears WCAG AA by a hair, while `#2A62BD` measures 5.87:1. Dark mode links use `primary-light` at 7.36:1 and need no separate token.

Text selection reuses the accent at 22% opacity, so highlighting a sentence reads as part of the same blue family rather than the browser's default.

## Typography

Body text is the system sans stack — no webfont download for running text. The hero name uses one display scale in both languages: Newsreader 500 for English, with a self-hosted subsetted woff2 (`static/fonts/newsreader-500.woff2`, `font-display: swap`), and a subsetted Noto Serif SC fallback for the Chinese edition. Each language shows its own name once at the same `3.5rem` desktop / `2.25rem` mobile scale; there is no secondary name line. The role line stays on the system stack — no third webfont.

Numerals in dates and years are tabular (`tabular-nums`) so year columns stay aligned. Section headings use no negative letter-spacing, because the site can contain CJK headings where optical tightening looks wrong.

Homepage section headings are one step smaller than article body headings: `1.4rem` here versus the theme's `1.5rem` `prose h2`. The homepage runs a tighter vertical rhythm, so the smaller step keeps sections from competing with the name in the hero.

## Layout

Homepage content uses one centred column, max width `56rem` — about 95 characters at the 16px body size, which is where the homepage prose actually measures. Homepage blocks sit `2.5rem` apart, and headings inside a block sit `2rem` apart; the biography and misc blocks use the same two values. The publications page uses a slightly narrower `54rem` column so long author lists remain scannable without making the archive feel like a card grid. Year groups sit `1.75rem` apart, closed publication records use `0.875rem` of vertical padding, and the action row takes a distinct `0.45rem` step below the venue, so each paper reads as a separate record with clear breathing room.

Misc is ordinary prose in the same reading column as the biography. It uses two short paragraphs so the teaching history, competition background, and personal hobbies read as one human note rather than a CV table.

The hero is a two-column band centred in the `56rem` column — a 200px circular portrait left, text right, one `xl` step (`32px`) apart — and the text column uses `sm / md` steps (`8px` between name and role, `16px` before the social row): the name sits tight over the role because the two form one identity block, then the social row takes a wider step. A small company mark follows the organisation name on the role line. Below `640px` the band collapses to one column with an `md` gap and the portrait moves above the text, reduced to `160px` so it does not dominate a phone screen.

The 404 page uses the same left-aligned reading column as the rest of the site. It fills the available vertical space without forcing the footer off-screen; an oversized, very pale `404` sits behind the copy as a quiet watermark. The actions wrap when space is tight so both labels remain readable on phones.

## Elevation & Depth

Almost no elevation. Surfaces are separated by hairlines instead: publication entries use `1px` of `rgba(120, 120, 120, 0.28)` in light mode and `rgba(255, 255, 255, 0.14)` in dark. Publication action chips share one restrained `0 1px 2px` shadow so BibTeX, abstract, and external resources read as one control family. Border colors and this shadow stay as literals in CSS — the token schema has no border or elevation group, so this paragraph is their source of truth. The portrait carries no halo and no drop shadow: its 3px ring is a border, not elevation.

## Shapes

Pills (`999px`) are used by the hero portrait, publication action chips, and the 404 actions. The portrait is a 200px circle (160px below `640px`). The crop uses `object-position: center top`, so the face keeps its framing. It carries a 3px ring in `brand.primary` (light) or `brand.primary-light` (dark) and no halo: the ring alone separates the photo from the surface. `homeAvatarVariant` is gone; the portrait is the only hero shape.

## Motion & Micro-interaction

Short and functional. Links gain an underline. Selecting BibTeX expands its panel and copies the verified entry; its action chip fills with the primary accent, adds a check mark, and flips to `Copied` for 1.5s. Selecting an abstract only reveals its panel and never changes the clipboard. Everything else is static — the hero does not animate on load. No entrance animations, no parallax.

The scale is deliberately short: `3.5 / 2.25` for the serif name, `1.125` for the hero role line, `1.4` for section headings, `1.125 / 1.4` for publication titles, then `1 / 0.9 / 0.85 / 0.8` for body, small/meta and BibTeX code. Publication action labels use the existing `0.85rem` meta style; the code inside the BibTeX panel uses a dedicated `0.8rem` monospace style. Intermediate sizes were removed rather than tolerated — `0.875`, `0.8125`, `0.95`, `0.78` and `0.75` are not part of the scale.

Keyboard focus is always visible: a 2px ring in primary (`primary-400` in dark) with a 2px offset, applied to links and buttons. `prefers-reduced-motion: reduce` removes the remaining color and menu transitions on links, buttons and menu toggles.

## Voice & Content Strategy

First person, factual, past tense for shipped work. Sentences name the technique and the outcome rather than the effort. Chinese is the default language at `/`; the English edition at `/en/` mirrors the same sections with translated prose. The name block uses the language's own form, and Chinese also appears for institution names where the Chinese form is the real name.

## Components

- **Hero role mark** — the Ant Group mark sits inline after the organisation name at `1.1em` height, follows the role line's `1.125rem` size, and uses a slight baseline adjustment. It has no plate because the mark is part of the identity line rather than a standalone row item.
- **Inline project mark** — VSAG is the only product logo in the biography, kept at `0.85em` beside its name. Other products are plain text links so a list of vendor names does not become a row of unrelated brand marks.
- **Inline crest** (`org--crest`) — the university crests in the biography run inline at `1.5em` height, width following the original aspect ratio, so a tall shield and a round seal share one optical height. They have no background or border because a plate at text size would read as a button.
- **Hero** — a two-column band: a 200px circular portrait with a primary ring on the left; the language's name (Newsreader 500, or Noto Serif SC for Chinese, `3.5rem`), role line, and social links on the right. Below `640px` it stacks, portrait first.
- **Publication year navigation** (`pub-year-nav`) — a compact row of year links directly below the publications-page heading. It links to the matching year groups in the archive.
- **Publication entry** (`pub-entry`) — a single-column, archive-style record separated by hairlines. A closed record reads as linked title, author list, venue, then a clearly separated action-chip row led by BibTeX and the abstract. Titles and authors use the `text.ink` hierarchy; the venue line uses regular-weight `text.muted`, and resource labels stay lowercase and identical across both languages so the paper identity scans first.
- **Publication disclosure** (`pub-toggle` / `pub-panel`) — the BibTeX and abstract labels stay in their original places in the action row. Both editions show the paper's official English abstract. Selecting BibTeX reveals a subdued neutral panel and copies the verified entry; selecting an abstract only reveals the panel and leaves the clipboard untouched. Within a publication entry the disclosures are mutually exclusive: opening one collapses the other and updates both `aria-expanded` states. The disclosed panels remain collapsed by default and expose their state to assistive technology. Each visible label is paired with the paper title in its accessible name so repeated controls remain distinguishable.
- **Publication actions** (`pub-actions`) — compact desktop pills use the `0.85rem` meta size and a `2rem` minimum height; on phone-width layouts every action reaches `2.75rem` so the row remains comfortable to tap while wrapping naturally.
- **Google Scholar link** (`pub-scholar`) — a secondary external link directly below the page title (“论文” in Chinese, `Papers` in English). Repeated brackets remain decorative through CSS so the link reads as `[Google Scholar]` visually while its accessible name stays clean; it uses the standard link colors and a `44px` hit area.
- **BibTeX copy** (`bib` toggle) — opening the BibTeX panel copies its verified entry to the clipboard. Success fills the compact action chip with the primary accent, adds a check mark, and briefly reports `Copied` for 1.5s; an `aria-live` region announces it for assistive technology. The abstract toggle only reveals and hides its panel.
- **Publications sentence** (`home-more`) — a restrained, left-aligned sentence after the biography at the `body` size. The short inline links point to the publications index and Google Scholar; the homepage does not repeat publication records.
- **Section heading glyph** (`heading-icon`) — 22px Lucide line icon in primary, sitting before each `h2` on the homepage.
- **Main navigation** — the current page is marked through `aria-current="page"` and a restrained underline in the link color; opening a page does not depend on a later hover or focus state to reveal where the visitor is.
- **Social links** — 24px icons inside 44px hit areas. Their default glyph color uses the muted text tokens at full opacity so the icons remain quiet without falling below the 3:1 non-text contrast threshold; hover moves them to the link color.
- **Links** — `primary-text` in light mode, `primary-light` in dark; underline on hover only. Publication titles link to the PDF but inherit the text color until hover, so the archive does not become a wall of blue links.
- **Selection** — accent at 22% opacity behind selected text.
- **404 page** (`error-404`) — an accessible error state with an uppercase status label, a `2.25rem` heading, one restrained explanatory sentence, and Home / Publications actions. A display-sized numeral is rendered in the neutral text color at low opacity as a watermark and hidden from assistive technology. Both action pills are at least 44px tall and wrap below one another when needed.

## Do's and Don'ts

- **Do** keep the page's own chrome neutral and let brand marks carry color.
- **Do** keep brand marks tied to the hero identity, the key project, and the schools; name other products as text links.
- **Do** keep icon and navigation hit areas at 44px without enlarging the visible glyph.
- **Don't** introduce a second accent hue; the coral secondary is available but deliberately unused.
- **Don't** tint the dark background back toward indigo; it was the source of muddy crests.
- **Don't** attach a logo to every vendor or database name in running prose.
- **Don't** set negative letter-spacing on headings that may contain CJK text.
- **Don't** remove the focus ring to "clean up" an outline; move it or restyle it instead.
- **Do** keep hover-only motion behind `prefers-reduced-motion`.
