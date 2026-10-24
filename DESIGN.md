# TouchScreenTester design system

The site is a repair bench: put the device down, run the checks, leave with a verdict. Everything below serves that.

The full reasoning, audit and rollout are in `ui-revamp-plan.md`. Tokens and component classes live in `src/styles/app.css`.

## The idea

- **One shape: the contact disc**, the filled circle the tester draws under a fingertip. Buttons are pills (a stretched disc), list bullets are discs, result stamps are discs, photos are cropped to discs, and the footer mark is ten discs (the multi-touch row). Anything that isn't a circle has square corners. There is no 8–16px "soft" radius anywhere.
- **Two colours with meanings.** Mint means responded or passed. Pink means missed or failed. Use them for those states and as whole section fields, never as decoration.
- **The check sheet.** Every test saves its latest verdict in the browser (`src/scripts/check-sheet.ts`). The header button, every test list and the `/tests` hub show it.

## Logo

- **Mark:** a mint disc holding a 3×3 grid of green contact discs, one of which is an empty red ring: a screen tested, one dead spot found. The ring (not just a colour change) keeps it readable without colour vision. The source is `public/favicon.svg`. `favicon.ico`, `apple-touch-icon.png` and the `touchscreentester-icon-*.png` files (used as the publisher logo in guide structured data) are rendered from it.
- **Wordmark:** "TouchScreenTester" in Chillax 600, with the "o" of "Touch" set as a contact disc.
- In pages, use `src/components/Logo.astro` (mark plus wordmark, theme-aware). The footer keeps its own large ten-disc mark.
- `public/og-image.png` (1200×630) is the social preview: wordmark, headline and the mark at scale.

## Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `bg` | `#f8f8f8` | `#121614` | Page ground |
| `surface` | `#eeeeee` | `#1c211e` | One tone step: tool stage, tiles, FAQ tiles |
| `surface-2` | `#e3e3e3` | `#29302b` | Second step: hover, empty discs, table rules |
| `paper` | `#ffffff` | `#181d1a` | Intro cards, panels inside the tool stage, dialogs |
| `ink` | `#0a0a0a` | `#eef2ee` | All running text, at full strength |
| `muted` | `#555555` | `#a3aea7` | Secondary notes only |
| `accent` / `accent-ink` | `#1f6b3a` / white | `#7fd99a` / `#0a120d` | Primary button, focus ring, open FAQ tile |
| `pass` / `pass-strong` | `#c3edce` / `#1f6b3a` | `#1f4a30` / `#7fd99a` | Mint: hit cells, passed results, fields |
| `fail` / `fail-strong` | `#f8c7c9` / `#a3262e` | `#5a2a30` / `#ff9ea4` | Pink: missed cells, phantom taps, failed results, fields |

Surfaces are separated by a step in tone, never by a line or a shadow. Lines are kept only for real tables, form fields, keycaps and the dead-zone grid. Shadows are kept only for things that float: dialogs and the consent banner.

## Type

One family, **Chillax** (Fontshare, ITF Free Font License), self-hosted in `public/fonts/` at 400, 500 and 600. There is no monospace; numbers use `tabular-nums`.

| Step | Size | Use |
|---|---|---|
| `--step-display` | `clamp(2.75rem, 1rem + 6vw, 6.5rem)` | Page H1 (`.display-xl`) |
| `--step-head` | `clamp(1.75rem, 1.1rem + 2.4vw, 3rem)` | Section headings, readouts (`.display-lg/md`, `.stat-value`) |
| `--step-lead` | `clamp(1.25rem, 1.1rem + 0.6vw, 1.625rem)` | Intros, test names, FAQ questions (`.display-sm/xs`, `.body-lg`) |
| `--step-body` | `clamp(1rem, 0.96rem + 0.2vw, 1.125rem)` | Running text (`.body-*`) |
| `--step-small` | `clamp(0.8125rem, 0.79rem + 0.1vw, 0.875rem)` | Captions, credits (`.caption`) |

- Headlines set on two lines or fewer at every width. Put `.display-fit` on an H1 with `style={fitStyle(text)}` from `src/utils/fit.ts`, and it sizes itself to fit.
- Sentence case. No eyebrow labels above headings, no all-caps tracked labels, no 01/02/03 numbering, no "→" on links.
- Left-aligned. Reading columns are 68ch (`.article`).

## Layout

- Margins `clamp(16px, 3vw, 32px)` (`.wrap`), sections `clamp(72px, 9vw, 160px)` apart (`.section-gap`).
- **Test pages** (`ToolLayout.astro`): a split first screen. On the left is a paper intro card (status band, H1, intro), sticky on wide screens. On the right is the tool on a surface stage, marked `data-ui`. After that come related tests, the article beside a device photo, and the FAQ.
- **Lists of tests** use `CheckSheetList.astro`: a disc, the name, the description and the last result. They are never icon-card grids.
- **FAQ** (`GuideFaq.astro`): a sticky heading on the left, filled tiles on the right, one open at a time.
- Neighbouring sections never share a composition.

## Imagery

Archival photographs of input devices (Wikimedia Commons, openly licensed) live in `src/assets/archive/` with their records in `credits.json` and `src/data/archive.ts`. Always render them through `ArchivePhoto.astro` (disc crop, greyscale, credit) or credit them with `ArchiveCredits.astro`. They show the history around the tests and are never presented as this site's product.

## Motion

- Signature: attract mode on the homepage canvas (`AttractMode.astro`). Two ghost fingertips trace a figure of eight until the first real touch.
- Entrances: `[data-reveal]` elements, article blocks, list rows and FAQ tiles rise 24px and fade in once, staggered (`Layout.astro`). Content is visible without script.
- Feedback: buttons press to 0.97, list discs nudge on hover, the FAQ plus turns into a minus, and the ten-disc band fills from each tool's `level()`.
- Transform and opacity only. Everything respects `prefers-reduced-motion`.
