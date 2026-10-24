# UI Revamp Plan: touchscreentester.com

Skills used: `frontend-design` (direction, tokens, self-review) and `design-taste-frontend` (direction draw, house rules, lint/inspect gate).
Direction sheet: `.taste-skill/direction.json` (seed `1468307487`, direction **One motif**). Reprint with `node <skill>/scripts/draw.mjs --show`.

## Goal

Make the site look like it was designed for this tool rather than borrowed from Vercel. It should feel like a **repair bench**: you put the device down, run the checks, and leave with a verdict.

Hard constraints (inherited from `execution-plan.md`, do not break):

- **No SEO regressions.** Keep every URL, `<title>`, meta description, H1, JSON-LD block and the long-form copy. The homepage title, H1 and main copy drive current traffic, so their **text** stays the same. Only the layout around them changes.
- **The footer lists every test page** (README rule).
- **Tool logic is untouched.** Never edit behaviour in `src/scripts/*.ts`. Restyle through CSS and markup only. Element IDs and the classes the scripts set must keep working: `touch-dot`, `ghost-marker`, `cell-hit`, `callout`, `callout-error`, `text-success`, and the utility strings set in `touch-tests.ts` and the result builders.
- Privacy-first stays literally true: fonts and images are self-hosted, so no new third-party requests.

---

## 1. Audit: what's wrong today

The current system is a straight copy of Vercel's design language (`DESIGN.md` is literally "Vercel-design-analysis"). Each piece is fine on its own, but together they read as a generic template, and nothing in them says "touchscreen".

`lint.mjs` on `src/`: **350 FAIL, 56 WARN.**

| Tell | Where | Count |
|---|---|---|
| Hairline borders / dividers | everywhere (`border-hairline`, `border-b`, card outlines) | 287 |
| Shadows on things at rest | `--shadow-card` on every card, buttons | 27 |
| Gradients | `.page-aurora` mesh, `.hero-badge`, `.card-link::before`, results modal bar, footer glow line | 19 |
| Gradient-clipped text | `.display-xl`, `.text-gradient` | 4 |
| Monospace labels | `caption-mono` eyebrows ("BEYOND TOUCH", "KNOWLEDGE HUB"), footer headings, "CLIENT-SIDE ONLY" pill, `.tag-chip` | 8 |
| Glass / backdrop blur | header, hero pill, test-info pill, dialog backdrop | 5 |
| 1px outlined boxes | contact, about, tool panels | 40 |
| Emoji as UI | | 5 |
| Generic CTA copy | "Learn More" ×3 | 3 |

UX problems (not just looks):

1. **The tool sits below the fold behind a button.** Every page opens with a pill badge, an H1, a paragraph and a "Start test" button that only scrolls down. On a phone the canvas is a full screen away from where people tap.
2. **Every page is a centred column of identical blocks**: hero, tool, card grid, grey prose band, FAQ. Home, tools and hubs all look the same, so nothing tells you where you are.
3. **Results disappear.** The results dialog is the only output. Close it and the result is gone, and nothing connects one test to the next. People checking a repaired or second-hand phone run 4–6 tests and want one answer at the end.
4. **Test lists are icon-card grids** (`mode-card`), which are hard to scan and don't say what each test measures.
5. **The header wastes the action slot** on a decorative "CLIENT-SIDE ONLY" pill.
6. **The mobile menu** is a centred list of four links with a "Close Menu" button, and you can't reach a test from it.
7. **The footer** is a six-column sitemap in tiny mono caps.

---

## 2. The idea

**Inventory** (things that belong to this site and no competitor):

- The **contact disc**: the filled circle the tester draws under each fingertip. It's the first thing anyone sees the tool do.
- **Ten**: the usual `maxTouchPoints`, and how many fingers a person has.
- **Pass and fail** are the site's two real states: dead-zone cells that are hit vs. not hit, a ghost monitor that's clean vs. not, a channel that plays vs. stays silent.
- Real figures: 60/120/240 Hz sampling, 125–8000 Hz polling, 24/96/216 grid cells, a 30 s ghost watch, CPS over 1–60 s.
- The constraint: **it runs in your browser, so nothing leaves the device.**
- The breadth: touch, mic, speakers, mouse, keyboard and controller. That's exactly what a phone-repair shop goes through on its **pre/post-repair check sheet** (touch ✓ mic ✓ speaker ✓ buttons ✓).
- What it detects live: touch support, max points, resolution, DPR. These differ on every visit.

**The idea sentence:**

> On this site, **the fingertip contact disc** becomes **the one shape that runs the whole system**, and **the repair-bench check sheet** becomes **the way results are kept**.

Competitor test: single-purpose testers (one CPS site, one mic site) can't have a check sheet because they only test one thing. This site is the only one that covers the whole sheet.

**The one live thing: the check sheet.** Every test writes its verdict to a check sheet saved on the device (`localStorage`, try/catch, works without it). The header shows progress ("Check sheet 3/7"), the tests hub and the homepage list show each test's last result in place of a description, and the sheet itself can be printed or copied as text. That gives a repair tech or used-phone buyer one result at the end. Nothing is uploaded, which keeps the privacy promise.

---

## 3. Design tokens

### Colour: mint and pink (dealt palette, mapped to pass/fail)

The dealt palette happens to match the subject's real pair, so each colour gets a meaning. **Mint = responded / pass. Pink = missed / fail.** Deep green is used only for the primary action.

| Token | Light | Dark | Role |
|---|---|---|---|
| `--bg` | `#f8f8f8` | `#121614` | Page ground |
| `--surface` | `#eeeeee` | `#1c211e` | One tone step up: tiles, tool stage, tool chrome |
| `--ink` | `#0a0a0a` | `#eef2ee` | All running text, full strength |
| `--muted` | `#6a6a6a` | `#9aa59e` | Secondary notes only, never body copy |
| `--accent` | `#1f6b3a` | `#7fd99a` | Primary button, focus ring, open FAQ tile |
| `--accent-ink` | `#ffffff` | `#0a120d` | Text on accent |
| `--pass` (field-1) | `#c3edce` | `#1f4a30` | Mint: hit cells, passed tests, a section field |
| `--fail` (field-2) | `#f8c7c9` | `#5a2a30` | Pink: missed cells, ghost taps, failed tests, a section field |
| `--paper` (field-3) | `#ffffff` | `#181d1a` | Card/sheet paper |

- Removed: blue `#0070f3`, violet, cyan, pink `#ff0080`, amber, all aurora variables, all shadows.
- Category colours (`test.color` in `src/data/tests.ts`) collapse to these tokens. Categories are told apart by name and position, not by a rainbow.
- Check contrast in both themes: ink on mint/pink is about 14:1 and white on `#1f6b3a` is about 6.6:1, but dark-theme pairs need measuring with the inspector.

### Type: Chillax, one family

- **Chillax** (Fontshare, free for commercial use under the ITF FFL). **Self-host** the woff2 files in `public/fonts/` and preload the 500 weight. Don't use the Fontshare CDN, because the site promises no third-party calls.
- Drop `@fontsource/jetbrains-mono` (house rule: no monospace outside real code). Live readouts use Chillax with `font-variant-numeric: tabular-nums`. **Check that Chillax has tabular figures. If it doesn't, the fallback is Inter Variable (already installed) for readouts only, which would be the second and last family.**
- Five steps, no more:

| Step | Size | Use |
|---|---|---|
| `--step-display` | `clamp(2.75rem, 1rem + 6vw, 6.5rem)` (≈6–8vw) | Hero H1 only |
| `--step-head` | `clamp(2rem, 1.3rem + 3.2vw, 4rem)` | Section headings, big verdicts |
| `--step-lead` | `clamp(1.25rem, 1.1rem + 0.7vw, 1.625rem)` | Intro sentence, FAQ questions, test names in lists |
| `--step-body` | `clamp(1.0625rem, 1rem + 0.25vw, 1.1875rem)` | Running text (≥17px) |
| `--step-small` | `clamp(0.8125rem, 0.79rem + 0.1vw, 0.875rem)` | Captions, credits (≥13px) |

- Display: 600, tracking −0.03em, leading 1.0, sentence case. Body: 400/500, leading 1.5, measure 45–75ch.
- Left-aligned everywhere. The only centred moment is the verdict inside the results sheet.

### Shape, space, motion

- **One shape: the circle.** Buttons are full pills (a stretched disc). Bullets are discs. Result stamps are discs. Photo masks are circles. Corners that aren't circles are **square**: no 8/12/16px "soft" radius anywhere.
- One pair of page margins: `clamp(16px, 3vw, 32px)`. Sections are 120–200px apart on desktop and 72–96px on a phone. The gap inside a section is always smaller than the gap between sections.
- Surfaces are separated by tone (`--bg` → `--surface` → `--paper`), never by a line or a shadow. Real tables and form fields keep their lines. The tool chrome gets `data-ui`, so its own borders are allowed.
- Motion: transform/opacity only, 150–300ms, every move with a `prefers-reduced-motion` fallback (the existing global rule stays).

---

## 4. Global chrome

### Header: a plain bar

```
┌───────────────────────────────────────────────────────────────────────┐
│ ● TouchScreenTester     Tests  Guides  About  Contact   (Check sheet 3/7)  ◐ │
└───────────────────────────────────────────────────────────────────────┘
```

- Solid `--bg`, sticky, no blur and no bottom border. A 1-step tone shift appears only once the page has scrolled (`--surface`), which counts as the one sticky bar the rules allow.
- Wordmark: the disc mark plus the name in Chillax 600.
- **The action slot becomes the check sheet** (pill button showing a progress count), replacing the "CLIENT-SIDE ONLY" pill. The privacy promise moves into the hero sentence and the tool foot, where it's actually read.
- Active link: ink plus a small filled disc under the word, not a pill background.
- **Mobile menu becomes a full-height sheet**: the four main links at `--step-head`, then **every test grouped by category** as plain links (generated from `src/data/tests.ts`), then legal links. It closes with an ✕ in the bar's position. Esc closes it and focus is trapped while it's open. Use `100dvh`, not `h-screen`.

### Footer: "the mark, built large"

```
┌─ field: --pass ───────────────────────────────────────────────────────┐
│  ●●●●●●●●●●  ← ten discs, full content width, heights 60–100%,       │
│               bottoms aligned, 4px gaps (the multi-touch row)         │
│                                                                       │
│  Touch tests     Device tests     Guides          Info                │
│  (all 7)         (all 11)         (all 15)        About, Contact,     │
│                                                   Privacy, Terms,     │
│                                                   Cookie settings     │
│                                                                       │
│  © 2026 TouchScreenTester. Runs in your browser.      (Back to top)   │
└───────────────────────────────────────────────────────────────────────┘
```

- Keeps every link (README rule). Column headings in sentence case at `--step-body` 500, no mono caps.
- Removes the gradient glow line, `border-t` and six-column sitemap density.
- The ten-disc mark is inline SVG drawn from circles only. It echoes the hero band (see §5).

### Consent banner, results dialog, 404/500

- Consent banner: a `--paper` sheet pinned bottom-left, square corners, allowed a shadow because it floats. Buttons: "Allow analytics" and "No thanks".
- Results dialog becomes **the result slip** (see §6).
- 404: "Nothing registered here." with a small live canvas (a touch draws discs) and the test list. 500 gets the same layout with honest copy.

---

## 5. Homepage

The page's argument, one claim per section. Any section without a claim gets cut.

| # | Claim | Proof on the page |
|---|---|---|
| Hero | You can test your screen right now, right here | The canvas is live on the first screen, with no start button and no scrolling |
| Check sheet list | One site checks the whole device | Every test, with your last result next to it |
| How it works | A test takes seconds and gives a clear verdict | One result slip, shown at four stages |
| Statement | Nothing leaves your device | One sentence with inline crops of the real tools |
| Learn (existing long-form) | We know why screens fail | The existing SEO copy, restyled as a readable article |
| Guides | When a test fails, here's the fix | Three featured guides |
| FAQ | Your questions, answered | The existing 8 Q&As |
| Footer | | Ten-disc mark and all links |

### Hero: split, with the tester as "the room"

The dealt hero ("striped card beside the room") wants a full-height photo of a room on the right. We have no such photo, and the brief needs the tool in the hero, so **the right half becomes the live touch canvas** and the stripe becomes **a row of ten discs**. (Recorded as a blueprint adaptation; see §10.)

```
Desktop 1440
┌───────────────────────────────┬───────────────────────────────────────┐
│ ○○○○○○○○○○  ← ten discs, 56px │                                       │
│   band; each fills mint as a  │        LIVE CANVAS  (--surface)       │
│   finger lands on the canvas  │                                       │
│                               │     touches draw contact discs        │
│ Touch Screen Test Online      │     with their coordinates            │
│ (H1, --step-display, 2 lines) │                                       │
│                               │     attract mode: two ghost fingers   │
│ Test your smartphone, tablet… │     trace a swipe until a real        │
│ (existing intro, 36ch)        │     touch arrives                     │
│                               │                                       │
│ Your screen: 10 touch points, │  Basic · Multi · Dead zone · Sensi…   │
│ 2.625× pixels, 412×915        │  (mode switcher, plain text tabs)     │
│ (live telemetry, one sentence)│                                       │
│                               │                                       │
│ (See results)  Full screen    │                                       │
└───────────────────────────────┴───────────────────────────────────────┘
  left card: --paper, 50%       right: sticky, full height minus header

Phone 390
┌───────────────────────┐
│ ○○○○○○○○○○            │
│ Touch Screen          │
│ Test Online           │
│ Test your smartphone… │
├───────────────────────┤
│                       │
│   LIVE CANVAS 62svh   │  ← overlaps the card by 24px
│                       │
├───────────────────────┤
│ Basic Multi Dead …  → │  (scrolling tab row)
│ (See results)         │
└───────────────────────┘
```

- **Text is unchanged**: the H1 "Touch Screen Test Online" and the existing intro paragraph stay word for word.
- The **"Hardware Telemetry Detected" card goes away**. Its four values become one live sentence under the intro ("Your screen reports 10 touch points at 2.625× pixel density."), so every visitor gets a different first screen.
- The "Start Touch Test" button goes away, because the canvas is already there. `#start-test-btn` behaviour is no longer needed on the homepage. Keep `TestModesGrid` links to the dedicated touch pages, moved under the canvas as text tabs.
- `TouchTester.astro`: remove the glass `test-info` pill and mono mode label. Status line uses `--step-lead`, details use `--step-body`. Mark the canvas wrapper `data-ui`.

### Check sheet list (blueprint: two-column menu, photo bullets)

```
Touch                                                     7 tests
●  Multi-touch           10 points ✓    ●  Dead zone        Not run
   Count fingers at once                   Map dead areas of the grid
●  Sensitivity           Not run        ●  Accuracy         3.1 px off
   ...                                     ...
Audio                                                     2 tests
●  Mic test              Heard ✓        ●  Left right speaker  Not run
```

- Category name at `--step-head` with its count on the same baseline. Items in two columns, 64px gutter.
- **Bullet:** a 40px disc filled `--pass` if the last result passed, `--fail` if it failed, or outlined in `--surface` if the test hasn't run (data-driven, not decoration).
- **The "price" slot shows the last result** from the check sheet, or "Not run". The description is the existing `desc` from `tests.ts`.
- Replaces `mode-card` icon grids on the homepage, `/tests` and `MoreTestsGrid`. The SVG `icon` field in `tests.ts` becomes unused, so delete it once nothing reads it.
- Phone: one column, plus a sticky row of category links.

### How it works (blueprint: one card, four fields)

Four full-bleed fields side by side (`--pass`, `--surface`, `--fail`, `--paper`). The same result slip (real markup, `data-ui`) appears in each one, further along every time:

1. "Put a finger down." The slip is blank, one disc.
2. "Swipe every square." Dead-zone mini-grid half mint.
3. "Read the verdict." Slip shows "Pass, 96 of 96 cells".
4. "It stays on your sheet." Slip with a ✓ stamped and "Saved to check sheet".

The heading "How a test works" sits top-left in the first field only. Order is shown by position and the words ("First", "Then"), not by 01/02/03. On a phone, the fields stack at 64svh each.

### Statement with inline thumbnails

One `<p>`, ≤25 words, ≤36px desktop / 24px phone, three lines:

> Every test runs inside your browser, reads your fingers ⬤, your mic ⬤ and your keys ⬤, and sends none of it anywhere.

Each ⬤ is a circle-masked crop of the real tool (canvas with discs, mic level meter, ghosting keyboard), `inline-block`, 0.85em tall.

### Learn: the existing long-form copy

- Keep every word, heading and link. It becomes a single **68ch article column** on `--bg` with the H2s at `--step-head`, left edge aligned with the hero text.
- The four "Common failures" `card-surface` boxes become a **definition list** with a mint/pink disc bullet (pink = a failure symptom).
- The bordered grey band (`bg-canvas-soft border-t border-b`) goes away. A **full-width `--pass` field** marks the move from tools into reading, which counts as the direction's "one band that separates the two halves".

### Guides

Three featured guides as a **two-column layout**: the first one large on the left (title at `--step-head`, the description, a circle-masked archival photo), the other two stacked on the right as plain text entries. No tag chips. The link text names the thing ("Read the ghost touch guide"), with no "→".

### FAQ (blueprint: accordion of filled tiles)

- Heading "Questions" in columns 1–4, sticky at `top: 96px`. Tiles in columns 5–12.
- Each tile is a `<details name="faq">` (one open at a time) on `--surface` with no border and square corners. The question is at `--step-lead`, and a plus is drawn from two 3px bars.
- The open tile turns `--accent` with `--accent-ink`, and the plus rotates into a minus.
- Shared by `GuideFaq.astro`, so tool pages and guides get it too. JSON-LD unchanged.

---

## 6. Tool pages (`ToolLayout.astro` + all `components/tools/*`)

This is the biggest win: 18 pages share one layout.

```
Desktop
┌──────────────────────────┬────────────────────────────────────────────┐
│ ○○○○○○○○○○ (status band) │                                            │
│                          │            THE TOOL  (--surface, data-ui)  │
│ CPS Test                 │            in view on the first screen     │
│ (H1, unchanged)          │                                            │
│                          │                                            │
│ intro (unchanged)        │                                            │
│                          │                                            │
│ Runs in your browser.    │                                            │
│ Nothing is uploaded.     │    [ result slip appears here when done ]  │
└──────────────────────────┴────────────────────────────────────────────┘
│ Related tests (check-sheet list, 4–6 items)                           │
│ Article (68ch)                                                        │
│ FAQ tiles                                                             │
└───────────────────────────────────────────────────────────────────────┘
```

- **Remove `badge`/`tagline` rendering** (the pill eyebrow). The props can stay for now so the 18 pages don't all change in one PR. Remove them in a cleanup PR.
- **Remove the "Start" button scroll pattern.** The tool is visible on the first screen at ≥1024px. On a phone the H1 + intro come first and the tool follows straight after, with no extra block in between. Keep `focusId` so the first focusable control in the tool gets an obvious focus style.
- **The ten-disc band is the tool's status**, adapted per tool: multi-touch (fingers down), CPS (clicks in the current second, scaled), mic (level), speaker (L/R), polling (Hz as a fraction of 1000). Implement it as a small `StatusBand.astro` that listens for a `CustomEvent('tst:level', { detail: 0..1 })`. **Scripts only dispatch this. They don't import it.** This is a one-line addition per script and the only script change in the plan. If that's too much, ship the band static in phase 1 and wire it in phase 4.
- **Tool chrome** (`*Tester.astro`): one look for all of them. Readouts as large tabular figures at `--step-head`, labels at `--step-small` in sentence case. Controls are pill buttons and plain segmented text tabs. Replace `border border-hairline` panels with `--surface` fills. Keyboard-ghosting keycaps and the dead-zone grid keep real borders under `data-ui`.
- **The result slip** replaces the gradient-topped dialog: a `--paper` sheet with a big verdict disc (mint pass / pink fail / surface "inconclusive"), the figures as a real table, and three actions: **Save to check sheet** (auto-saved, so this confirms), **Copy result**, **Run again**. It stays a `<dialog>`, keeps the same IDs, and is allowed a shadow (it floats).

---

## 7. Hubs and guides

### `/tests`
- H1 and copy unchanged. The hero is a split: left text, right **"Your check sheet"** with the progress count and the next suggested test.
- **Device filter**: "Phone or tablet / Laptop / Desktop / Console", defaulting from `maxTouchPoints` and `pointer: coarse`. It reorders categories, so touch comes first on phones and input first on desktops. It never hides tests (SEO: every link stays in the DOM).
- Body: the check-sheet list (§5). The "Not sure what's wrong?" bordered box becomes a `--fail` field: "Something failed? Find the fix" linking to `/guides`.

### `/guides` index
- Grouped by `guide.section`, as a two-column text list with title at `--step-lead` and description below. No cards.
- Each group opens with one circle-masked archival photo of its device class (see §8).

### `GuideLayout.astro` (15 guides)
- Article column at 68ch, body at `--step-body`, generous leading (1.6).
- **Sticky table of contents** on ≥1200px, generated from H2s, with the current section marked by a filled disc.
- **"Run the test" strip**: every guide names its matching tool in a `--pass` field after the intro and again before the FAQ ("Check it now: open the dead zone test"). This turns the guides into a funnel to the tools.
- Breadcrumb and byline lose their mono/caps. Byline reads as a sentence: "By Ritvik Kudalkar, updated 12 October 2026."
- Tables keep their lines (allowed). Callouts become tone fields (`--surface`, or `--fail` for warnings) with no left border stripe.

### `/about`, `/contact`, legal
- About: one archival photo strip (history of input devices, §8) plus the existing text in the article column.
- Contact: the form keeps field borders (allowed). Remove outlined boxes around it.
- Privacy/Terms: article column only.

---

## 8. Imagery

The skill sets a floor of four real pictures per marketing page. The tool pages are exempt because the tool is the picture, and their crops count. Plan:

1. **Real crops of the site's own tools** (screenshots of the canvas, grid, meters, keyboard), circle-masked. Used in the statement, the how-it-works slips and the guides.
2. **Archival photos of input devices from the open collections**, credited on the page. A quick check already found:
   - *Replica of prototype Engelbart mouse, c. 1964*, Computer History Museum, CC BY-SA 4.0, Wikimedia Commons.
   - Search next: "capacitive touchscreen 1965", "PLATO terminal", "Model M keyboard", "ribbon microphone", "gramophone horn", "joystick 1980", "oscilloscope". Use `assets.mjs --get` to download into `public/images/archive/` with the credit recorded, and `--credits` for the footer/About credit line.
   - Use them on the **guides index, guide headers, About and the 404**. One treatment for all: grayscale, circle-masked, and never presented as the site's own product.
3. Don't use the dealt "Objects" stock photos (coffee cup, shirts). They have nothing to do with this subject.

---

## 9. Motion

| Layer | What |
|---|---|
| **Signature** | **Attract mode on the hero canvas**: two ghost fingertips trace a slow swipe and a pinch, leaving fading discs, until the first real `pointerdown`, when it stops for good. Under reduced motion it never runs, and a static hint shows instead. |
| Entrance | Per section: heading → text → picture, staggered 60–90ms, rising 24px with opacity, once, via `IntersectionObserver`. Content is visible if JS fails (class added by script). |
| Feedback | Buttons press to `scale(0.97)`; list rows shift their disc 4px on hover; FAQ plus rotates; check-sheet count ticks up when a result is saved; ten-disc band fills live. |
| Moving picture | Slow 1.04 scale drift on the guide-header archival photo. |

Replaces the dealt "slow crossfade" (it needs a principal photograph we don't have). Recorded in §10.

---

## 10. Review against the brief: what got changed and why

The first pass is checked against "what would I make for any tool site?". Changes:

| First instinct | Problem | Changed to |
|---|---|---|
| Keep the dark/neon look, just tidy it | Near-black plus one bright accent is generic default #2 | Light mint/pink system where the colours mean pass/fail; dark theme is graphite-green, not `#0b0b0b` |
| A "stats strip" (18 tests · 0 uploads · 100% free) | Big-number-small-label is the default hero kit | Live telemetry sentence, unique per device |
| Test grid as icon cards | Row of identical cards | Menu list with result-state discs |
| Keep the sticky glass header with a privacy pill | Glass + a decorative pill | Plain bar; the slot shows the check sheet |
| Dealt hero with a room photo | No honest photo exists, and the tool has to be the hero | Canvas takes the photo's place (blueprint adapted, not redrawn) |
| Dealt stripe band | The subject has no stripe | Ten discs, the multi-touch count |
| Dealt slow crossfade | No principal photo | Attract mode |
| Dealt "Objects" photos | Unrelated to the subject | Archival input-device photos plus the site's own tool crops |
| Circles plus squares plus rounded cards | Mixed shapes is the generated look | Circle only; everything else square |

Still worth questioning during the build:

- Chillax is soft and friendly. If it reads too "consumer app" next to precise Hz readouts, redraw **type only** (`--redraw type`), keep the rest and note it.
- The how-it-works four-field strip is the loudest section after the hero. If the homepage gets too long, cut it before cutting the article copy (the copy ranks).

---

## 11. Rollout (one PR per phase)

Each phase ships on its own and keeps the site consistent. Run `npm run build` + the inspector on every PR.

**Phase 0: Foundation** *(changes every page at once)*
- Rewrite `src/styles/app.css`: new tokens (§3), type steps, `.btn` pill, tone surfaces. Delete aurora, shadows, gradients, `caption-mono`, `tag-chip`, `hero-badge`, `card-link::before`. Keep old class names as thin aliases for this PR so the 60+ pages still render, then remove them by phase 3.
- Self-host Chillax and remove JetBrains Mono from `Layout.astro` and `package.json`.
- Remove `.page-aurora` from `Layout.astro`, update `theme-color` metas.
- New `Header.astro` (plain bar, full mobile sheet) and `Footer.astro` (ten-disc mark, same links).
- Replace `DESIGN.md` with the new system (this plan's §3–§4 condensed) so future pages follow it.
- Add `.taste-skill/` to `.gitignore`.

**Phase 1: Tool pages**
- `ToolLayout.astro` split hero, tool on the first screen, no start-scroll.
- Restyle all `components/tools/*Tester.astro` and `TouchTester.astro` (markup and CSS only, IDs unchanged).
- Result slip dialog. `GuideFaq` filled-tile accordion. `MoreTestsGrid` → list.
- Static `StatusBand.astro`.

**Phase 2: Homepage**
- Split hero with the live canvas and telemetry sentence. Check-sheet list. How-it-works strip. Statement. Article restyle. Guides. FAQ.
- Diff the rendered `<title>`, H1, meta and JSON-LD against `main` before merge, and do a word-count check on the article copy.

**Phase 3: Hubs and guides**
- `/tests` with device filter. `/guides` index. `GuideLayout` with TOC and "run the test" strips. About, contact, legal, 404/500.
- Archival imagery downloaded and credited.
- Remove the phase 0 aliases, the unused `icon` field and the `badge`/`tagline` props.

**Phase 4: Check sheet and motion**
- `src/scripts/check-sheet.ts`: `save(testId, { verdict: 'pass'|'fail'|'info', summary })`, `load()`, `clear()`, plus print/copy. Each tool's existing result builder calls `save` (the one deliberate script touch, kept to one line each).
- Header count, list result discs, `/tests` "next suggested test".
- `tst:level` events to make the status band live.
- Attract mode, entrance layer, feedback.

**Gate for every phase**
```bash
node <skill>/scripts/lint.mjs src            # target: 0 FAIL (data-ui and taste-skill-ignore for real exceptions)
astro dev --background
node <skill>/scripts/inspect.mjs http://localhost:4321/            # and /tests, /cps-test, /touch-screen-dead-zone-test, one guide
```
Look at the 1440 / 768 / 390 screenshots after each phase, and also test on a real phone (the tools depend on touch, which the inspector can't reproduce).

---

## 12. Success checks

- [ ] `lint.mjs src`: 0 FAIL (from 350).
- [ ] Homepage and every tool page: the tool is visible without scrolling at 1440×900 and the first tap target is reachable on a 390×844 phone.
- [ ] `<title>`, meta description, H1, canonical and JSON-LD byte-identical to `main` for all pages (script the diff over `dist/`).
- [ ] Footer still links every page in `tests.ts` and `guides.ts`.
- [ ] No third-party font or image requests (check the Network panel).
- [ ] Lighthouse: Performance and Accessibility ≥ current scores. CLS < 0.05 (reserve space for ad slots if AdSense is turned on).
- [ ] Both themes pass contrast checks in the inspector.
- [ ] Every `src/scripts/*.ts` tool still works on a real phone and a desktop after phase 1 (manual pass through all 18).

## Implementation status (2026-10-25)

All five phases are built on branch `feat/ui-revamp` (not committed yet). Chillax and the `save()` calls were approved.

**Checks run**
- `lint.mjs src`: **0 FAIL** (from 350). The 5 warnings left are em dashes and words like "robust" inside existing SEO article copy, which was left as written.
- `inspect.mjs` (1440 / 768 / 390): **0 FAIL** on `/`, `/tests`, `/guides`, `/about`. Tool, guide and contact pages pass everything except `few-pictures` (see below).
- SEO diff of `dist/` against the `main` build: title, meta description, canonical, H1 text and JSON-LD are **identical on all 39 indexable pages**. Only the 404/500 H1s changed. No internal page links were lost, and all article copy is kept.
- Functional test in headless Chrome (CDP touch, mouse and key input): all 40 routes load with no JS errors. Touch discs, multi-touch (3 points), dead zone (24/24 cells → pass saved), CPS, double click, keyboard ghosting, the header count, the check-sheet dialog and `/tests` device ordering all work.
- No page scrolls sideways at 390px (all 41 checked).

**Changes from the plan**
- All 18 test pages now share `ToolLayout` (10 of them were standalone pages before). Pages with hand-written FAQ JSON-LD pass it through `schema`, so the output stays byte-identical.
- A per-category archival photo sits beside each tool article and each guide title, instead of a separate guide photo per section.
- The PalmPilot wooden model photo was added (a better touch subject than the plan's list).
- The `badge`/`tagline`/`startLabel` props, the `icon`/`color` fields in `tests.ts` and the JetBrains Mono / Inter packages were removed in this pass, not a later cleanup.
- Headline sizing uses `src/utils/fit.ts` (longest line of the best two-line split) instead of a fixed ratio.

**Open items**
- **Picture floor:** the skill wants 4+ real pictures per page. Tool, guide, contact and legal pages carry 1 (plus the live tool on test pages). Left as is on purpose: these are tool and article pages.
- **No footage:** there's no honest video clip of this subject; the attract mode and live canvas are the moving pictures.
- **Stale homepage copy:** step 1 of "How to Test Your Touchscreen in 4 Steps" still says "Tap the *Start Touch Test* button", and that button is gone. It was kept word for word because it's ranking copy; reword it when you're ready.
- **Dark mode** still follows the OS (no change made). **AdSense slots** aren't designed in, so if ads go live, reserve space in `ToolLayout` and `GuideLayout`.
- **Real-device testing:** check on a real phone before merging. Chrome's touch emulation is good, but not a device.
