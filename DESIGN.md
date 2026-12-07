# TouchScreenTester design system

**Direction: the test is the spectacle.** The live test is the hero of every page. It sits in the first screen next to a big, plain heading, so visitors start testing at once. Everything else (results, ads, guides) waits below it.

Sources:

- Visual reference: the redesign mockup artifact, https://claude.ai/artifact/7Rd2r68TCiehbtf3YqYfjV. It has three boards: the desktop homepage, the dead-zone test on a phone, and the verdict on a phone.
- Brief and audit: `docs/sites/touchscreentester-com/redesign/` (`brief.md`, `run-sheet.md`, `current-critique.md`).
- Product facts: `PRODUCT.md`.
- Tokens and component classes: `src/styles/app.css`.

## Rules that never bend

- **Ads never touch a test.** No ad appears inside, above or over a running tool or its verdict. Ads only go in the reserved slots below (see Ads). Turn Auto ads off in AdSense, or limit them to anchor ads only.
- **Plain verdicts.** A result says what happened and where, in words: "Failed: 1 dead spot, bottom right", not "Error 0x3".
- **Private by construction.** Everything runs in the browser. Fonts and images are self-hosted, so the site makes no new third-party requests.
- **No SEO regressions.** Keep every URL, `<title>`, meta description, H1, JSON-LD block and the long-form copy. The footer lists every test page.
- **Tool logic stays put.** Restyle through CSS and markup. The IDs and classes that the scripts in `src/scripts/` use must keep working.

## Logo and icons

- **Mark:** an orange touch inside its ring, on an ink disc (`src/components/Logo.astro`, `public/favicon.svg`). The wordmark is "TouchScreenTester" in Geist 800.
- Rendered from the same art:
  - `favicon.ico` (16, 32 and 48px)
  - `apple-touch-icon.png` (180px, on an ink square)
  - `touchscreentester-icon-dark.png` (ink disc, the publisher logo in structured data)
  - `touchscreentester-icon-light.png` (light disc, for dark backgrounds)
- `og-image.png` (1200×630) is the share preview: wordmark, "Touch screen test" headline and a white test stage with touch trails.

## Colour

Light first: a warm off-white ground, ink type, one orange. Colour always means something.

| Token | Light | Dark | Use |
|---|---|---|---|
| `bg` | `#F4F4F1` | `#0E0F12` | Page ground |
| `paper` | `#FFFFFF` | `#16181C` | Stages, cards, test rows, dialogs |
| `line` | `#E3E3DE` | `#2A2D33` | 1px edge on every card and stage, and table rules |
| `surface` / `surface-2` | `#EBEBE6` / `#DCDCD6` | `#1D1F24` / `#2A2D33` | Hover, empty cells, ad-slot fill |
| `ink` | `#0E0F12` | `#F4F4F1` | Text, secondary-button border, footer field |
| `muted` | `#6B6F76` | `#A0A4AB` | Labels and captions only |
| `accent` / `hit` | `#FF5A1F` | `#FF6A33` | Start buttons, live touch (discs, filled cells, trails, level row), focus ring, link underline |
| `hit-soft` | `#FFE3D6` | `#3D1F12` | Halo around live touch, keys seen, selection |
| `pass` / `pass-strong` | `#12B76A` / `#0B7A47` | `#12B76A` / `#3DD68C` | Passed: verdict card, row fill (fill), passed text (strong) |
| `fail` / `fail-strong` | `#E5484D` / `#C4282D` | `#E5484D` / `#FF8589` | Failed: verdict card, row fill, dead cells, phantom taps |

- Text on the orange, green and red fills is always ink `#0E0F12`, never white, so contrast stays at 4.5:1 or better.
- Orange means "live" or "act now". It never decorates.

## Type

- **Geist** (variable 100–900) for words and **Geist Mono** for every number. Both are self-hosted at `public/fonts/geist.woff2` and `geist-mono.woff2`, under the SIL Open Font License.
- H1: weight 900, letter-spacing -0.055em, line height 0.9 (`.display-xl`, auto-fit with `.display-fit` and `fitStyle()`).
- Section headings: weight 800, -0.04em (`.display-md`).
- Leads: weight 700, -0.02em (`.display-sm`).
- Body: 16–17px, weight 400, line height 1.6.
- Readouts and counts: Geist Mono 700 with tabular numerals (`.mono`, `.tabular`, `.stat-value`). Small labels use `.kicker` (mono, 13px, muted).
- Use sentence case. No all-caps labels.

## Shape and space

- 8px grid. Page width 1360px, gutters `clamp(16px, 3vw, 32px)`, sections 64–120px apart.
- Corner radius:
  - 20px for tool stages and big cards
  - 16px for cards and tiles
  - 12px for buttons, test rows and the touch surface
  - pills for chips
  - **0 for ad slots**, so they never look like content
- Edges: cards and stages are white with a 1px `line` border. Shadows are only for things that float (dialogs, the consent banner).

## Components

- **Buttons:** `.btn-primary` (orange, ink text, 12px corners, bold), `.btn-secondary` (1px ink outline, fills ink on hover), `.btn-quiet`, and `.btn-lg` for the hero Start button.
- **Chips:** `.chip` / `.segmented`. Pill, 1px ink border, filled ink when current. Always one horizontal row that scrolls on phones, never wrapping.
- **Tool stage** (`.tool-stage`): a white card, 20px corners. Inside it the touch surface has a faint 24px dot grid, and live touches are orange discs (each finger has its own colour after the first).
- **Readout tile** (`.stat-tile` + `.stat-value`): a muted label above a big mono number.
- **Verdict card** (`.verdict`, `data-verdict="pass|fail|info"`): a full green or red card with a mono label, a huge word ("Passed" / "Failed"), then one plain sentence with the count and location. The actions underneath are "Test again" and "How to fix it".
- **Test row** (`.sheet-item`): a white row that fills green or red once this browser has a result, with a mono status on the right. The rows sit in a two-column grid.
- **Your results** (header pill, `#sheet-open`): "Your results" plus a mono count. It is hidden until the first result is saved, so first-time visitors don't see "0/21".
- **Level row** (`.ten`): ten short bars that fill orange as the tool's `level()` rises.
- **FAQ**: question rows between 1px ink rules. The plus turns orange when a question is open.
- **Footer**: an ink field with the wordmark, a privacy line and every test page.

## Page templates

1. **Test page** (`ToolLayout.astro`):
   - kicker, H1, one-line instruction and a privacy note on the left; the tool stage on the right
   - verdict / next test
   - **ad slot** (leaderboard)
   - related tests
   - fix guides
   - article (in-article ad after the second block)
   - FAQ
2. **Homepage:** the same hero with the touch test, then:
   - the leaderboard ad
   - "Check the whole device in one sitting": the results bar plus every test as rows
   - the three-step strip (Touch, Fill the grid, Verdict)
   - the article
   - a second ad
   - guides
   - FAQ
3. **Guide** (`GuideLayout.astro`): a reading column of at most 68ch with in-article ad slots between sections, and the test the guide is about linked near the top.

## Ads

`src/components/AdSlot.astro` renders one reserved, labelled slot.

- Sizes: `leaderboard` (728×90 on desktop, 320×100 on phones), `rectangle` (336×280 in articles), `rail` (300×600 on wide desktop only).
- Every slot is labelled "Advertisement" and keeps its height, so the layout never jumps.
- A slot only renders an AdSense unit once its slot ID is set in `src/data/ads.ts`. Until then it renders nothing in production, and a dashed placeholder in dev.

## Motion

- 180ms `cubic-bezier(0.2, 0.8, 0.2, 1)` for UI feedback. The verdict fills in over 300ms.
- Touch discs grow in under the finger and ping. Filled cells pop in.
- Entrance reveals (`[data-reveal]`) rise 24px once.
- Animations use transform and opacity only, and every one respects `prefers-reduced-motion`.

## Imagery

Archival photographs (`src/assets/archive/`, Wikimedia Commons, openly licensed) can illustrate articles through `ArchivePhoto.astro`, always credited. They are never presented as this site's product, and there are no fabricated testimonials or stats.
