# Implementation Plan: New Tester Pages for touchscreentester.com

Source: `tester-site-keywords.xlsx` (Ahrefs free keyword generator, Oct 2026).
Repo: `RitvikKudalkar/TouchScreenTester` (Astro + Tailwind v4, Cloudflare Worker, auto-deploys on push to `main`).

## Goal

Add device-tester pages that target **Easy/Medium keywords** to the existing site, which already ranks well for device testing (avg. position ~6.9, ~7k clicks in 3 months). Build on the site's existing trust instead of a new domain.

**Why the gaming tools fit here:** the site already has `/touch-sampling-rate-test`. "Polling rate test" is the mouse/keyboard equivalent, so the topic is a natural extension, not a jump.

---

## 1. Keyword → page map

Pages are ordered by keyword strength. Small variants (<100 searches) are covered as H2s/FAQs on the main page, not as separate pages.

| # | Page (URL) | Primary keyword | KD | Volume | Secondary keywords (cover on-page) | Phase |
|---|---|---|---|---|---|---|
| 1 | `/polling-rate-test` | polling rate test | Easy | >1,000 | mouse polling rate test (Medium, >1,000), polling rate test mouse | 1 |
| 2 | `/mic-test` | mic test playback | Easy | >1,000 | mic test playback live / Discord / Windows 10, headset mic test, PS5 headset mic test | 1 |
| 3 | `/left-right-speaker-test` | left right speaker test | Easy | >1,000 | MacBook left right speaker test, YouTube left right speaker test, stereo test (unchecked) | 1 |
| 4 | `/spacebar-cps-test` | spacebar cps test | Easy | >1,000 | cps test spacebar (Easy, >100) | 2 |
| 5 | `/right-click-cps-test` | right click cps test | Medium | >1,000 | cps test right click (Medium, >100) | 2 |
| 6 | `/cps-test` | cps test 1 second | Medium | >100 | 5/10/30/60-second modes. Head term "cps test" is Hard (>100K): a long-term target, not a launch goal | 2 |
| 7 | `/mouse-double-click-test` | mouse double click test | Easy | >100 | online, site, tool, "can my mouse double click" | 2 |
| 8 | `/keyboard-polling-rate-test` | keyboard polling rate test | Easy | >100 | polling rate test keyboard (Easy, >100), 8k keyboard polling rate test | 3 |
| 9 | `/controller-polling-rate-test` | controller polling rate test | Easy | >100 | polling rate test controller (>100) | 3 |
| 10 | `/keyboard-ghosting-test` | keyboard ghosting test | Easy | >100 | online, website, free | 3 |
| 11 | `/input-lag-test` | input lag test | Easy | >100 | keyboard input lag test, controller input lag test (Easy), monitor input lag test (Medium) | 3 |
| — | `/dead-pixel-test` | dead pixel test | **Unchecked** | — | Fits the screen-testing brand. Check in Ahrefs before building | Dropped |
| — | `/controller-tester` | controller tester | **Unchecked** | — | Would share the Gamepad API code with #9 | Dropped |
| — | (section on #3) | stereo test, subwoofer test | **Unchecked** | — | Probably sections on the speaker page | Dropped |

**Skip (Hard):** cps test (head), cps test unblocked, keyboard cps test, cps test clicker, mouse input lag test, mic test (head), online mic test, webcam mic test.

---

## 2. Phase 0: Foundation (do first, one PR)

The site is touch-only today. Before adding pages:

1. **Tests hub page `/tests`**
   - Lists every test, grouped as **Touch**, **Display**, **Audio**, **Mouse & Keyboard**, **Controller**.
   - Header "Tests" link points here instead of `/touch-screen-test`. Keep the `active` logic working: all test URLs end in `-test`, and `/tests` itself needs matching.
   - Mobile menu: "All Diagnostic Tests" links to `/tests`.
2. **`MoreTestsGrid.astro`**
   - A cross-category grid shown on every new tool page, styled like `TestModesGrid.astro`.
   - Leave `TestModesGrid` (touch modes) unchanged on the touch pages.
3. **Footer**
   - Add columns or links for the new categories as pages ship. README rule: every new test page is listed in the footer.
4. **Homepage**
   - Add a short "More device tests" section linking to `/tests`.
   - **Do not change the homepage `<title>`, H1 or main copy.** That page drives current traffic.
5. **Footer brand text**
   - Change "diagnostic platform for display hardware" to "...for device hardware".
6. **Shared helper (optional, recommended)**
   - A small `faqSchema(faqs)` helper so new pages don't hand-write JSON-LD.
   - Reuse the `Faq` type from `src/data/guides.ts`.

**Architecture rule:** each tool gets its own component and script:
- `src/components/tools/<Name>Tester.astro`
- `src/scripts/<name>.ts`

Never extend `src/scripts/touch-tests.ts` (972 lines), so the touch tests can't break.

---

## 3. Page template (every tool page)

Follow the structure of the existing test pages (e.g. `src/pages/touch-screen-dead-zone-test.astro`):

- `<Layout title description canonicalUrl>`, with canonical URLs that have no trailing slash (`trailingSlash: 'never'`).
- **Title:** ≤60 characters, primary keyword first.
- **Meta description:** ≤155 characters, includes "free" and "online".
- **Hero:** badge, H1 containing the primary keyword, one-line intro, start button.
- **Tool section,** then `MoreTestsGrid`.
- **Content section:** **1,000–1,500 words**, H2s targeting the secondary keywords, at least one table, and an honest "Limitations" section.
- **FAQ:** 5–7 questions, rendered visibly *and* as FAQPage JSON-LD.
- **Internal links:** 2–3 related tests and the matching guide.
- **Privacy line:** "Runs entirely in your browser. Nothing is uploaded."
- **Design:** follow `DESIGN.md` tokens (ink/canvas/hairline, `display-*` / `body-*` classes, mono captions). Light and dark themes must both work.

---

## 4. Page specs

### Phase 1: three Easy keywords with 1,000+ searches

#### 4.1 `/polling-rate-test`
- **Title:** `Polling Rate Test — Check Your Mouse Hz Online (Free)`
- **H1:** `Mouse Polling Rate Test`
- **Tool:**
  - Move the mouse in circles over a capture area.
  - Count `pointerrawupdate` events where supported, falling back to `pointermove` with `getCoalescedEvents()`, per 1-second window.
  - Show live Hz, average, peak and stability (std. dev.), plus a small history chart.
  - "Stop" freezes the results.
- **Honesty:**
  - The browser result depends on the browser and OS. 125/250/500/1000 Hz read reliably in Chrome.
  - 2K/4K/8K mice may read low or capped. Say so plainly in a callout and in the FAQ.
  - Detect Firefox/Safari and show a note.
- **H2s:** What is polling rate · 125 vs 500 vs 1000 vs 8000 Hz (table) · Why your result is lower than advertised · How to change polling rate (Logitech/Razer/SteelSeries software) · Does polling rate matter for gaming
- **FAQ ideas:** Why does my 1000 Hz mouse show 500? · Can a browser measure 8000 Hz? · Does a higher polling rate use more CPU? · Wired vs wireless polling rate
- **Links:** `/touch-sampling-rate-test`, `/keyboard-polling-rate-test`, `/mouse-double-click-test`

#### 4.2 `/mic-test`
- **Title:** `Mic Test with Playback — Record & Hear Your Microphone`
- **H1:** `Mic Test with Playback`
- **Tool:**
  - "Allow microphone" button that calls `getUserMedia({audio:true})`, plus a device picker via `enumerateDevices()`.
  - Live level meter using an `AnalyserNode`.
  - Record 5/10 seconds with `MediaRecorder`, then a playback button.
  - Optional live monitor (with a "use headphones" warning to avoid feedback).
  - Clear error states: permission denied, no device, mic in use by another app.
- **Privacy:** audio stays in memory and is never uploaded. **Update `/privacy-policy`** with a microphone section in the same PR.
- **H2s:** How to test your mic with playback · Headset mic test (PS5, USB, 3.5mm) · Mic test for Discord · Mic not working on Windows 10/11 · Mic not working on Mac · Reading the level meter (too quiet, clipping)
- **FAQ ideas:** Is this mic test safe/private? · Why is my mic not detected? · Why does my mic sound quiet? · How do I test a headset mic?
- **Links:** `/left-right-speaker-test`, guide "Mic not working on Windows 11"
- **Future:** head term "mic test" is Hard. The URL `/mic-test` lets this page grow into it.

#### 4.3 `/left-right-speaker-test`
- **Title:** `Left Right Speaker Test — Check Stereo Channels Online`
- **H1:** `Left & Right Speaker Test`
- **Tool:**
  - Web Audio only (`OscillatorNode` + `StereoPannerNode`), so there are no audio files to host.
  - Buttons: Left, Right, Both, Sweep L→R, plus a volume slider.
  - The audio context starts only after a click (autoplay rules).
  - Optional later addition: short spoken "left"/"right" clips.
- **H2s:** How to test left and right speakers · Headphones vs speakers · MacBook left right speaker test · Using YouTube vs this test · One side quieter or silent: causes · Stereo test (pending keyword check)
- **FAQ ideas:** Why do I hear both sides? (mono audio setting) · Why is one earbud quieter? · How do I fix reversed channels?
- **Links:** `/mic-test`, guide "One earbud or speaker quieter than the other"

### Phase 2: CPS cluster and double click

#### 4.4 `/cps-test` (shared engine for 4.4–4.6)
- **Engine:** one `src/scripts/cps.ts` with modes:
  - `left` (mousedown button 0)
  - `right` (button 2; `contextmenu` prevented inside the area only)
  - `spacebar` (keydown Space; ignore `event.repeat`; prevent page scroll)
- **Timers:** 1, 5, 10, 30, 60 s.
- **Results:** CPS, total clicks, best score saved in `localStorage` (wrapped in try/catch).
- **Page:** H1 `CPS Test`, targeting "cps test 1 second", with timer presets visible.
- **Content:** what a good CPS is (table), clicking techniques (jitter/butterfly/drag), Minecraft relevance.

#### 4.5 `/spacebar-cps-test`
- Same engine, `mode=spacebar`.
- Title: `Spacebar CPS Test — How Fast Can You Press Space?`

#### 4.6 `/right-click-cps-test`
- Same engine, `mode=right`.
- Title: `Right Click CPS Test — Test Your Right Click Speed`

> **Audience note:** CPS traffic skews young (Minecraft, "unblocked" = school). Expect high traffic but lower ad value. Treat it as a traffic and authority builder.

#### 4.7 `/mouse-double-click-test`
- **Tool:**
  - Click each button (left, right, middle, back, forward).
  - Log the time between mousedown events per button.
  - Flag intervals **under ~80 ms** as likely switch chatter (unintended double clicks).
  - Show counters and a clear "your mouse is double clicking" verdict.
- **H2s:** What causes double clicking (worn switches, debounce) · How to fix (debounce software, contact cleaner, switch replacement) · Warranty
- Title: `Mouse Double Click Test — Check for Unwanted Double Clicks`

### Phase 3: smaller Easy keywords (100+)

#### 4.8 `/keyboard-polling-rate-test`
- Measures keydown/keyup event intervals while keys are mashed.
- **Honesty:** browsers cannot measure true keyboard polling rate. Show "event rate" and explain the gap clearly. Covers "8k keyboard polling rate test" in the FAQ.

#### 4.9 `/controller-polling-rate-test`
- Gamepad API: sample on `requestAnimationFrame` and count `gamepad.timestamp` changes per second.
- **Honesty:** results are capped by the display refresh rate. Explain this.
- Shares code with the pending `/controller-tester` (button/stick visualiser).

#### 4.10 `/keyboard-ghosting-test`
- On-screen keyboard (US layout first) highlights held keys and shows the **max simultaneous keys** (rollover).
- Presets for common gaming combos (W+A+Shift+Space).
- Note OS and browser limits on some combos.

#### 4.11 `/input-lag-test`
- **Honesty:** a browser can't measure true end-to-end (click → photon) lag.
- Build an **event-to-frame latency** measurement plus a reaction-time test, and label it accurately.
- H2s cover monitor input lag (Medium), keyboard/controller lag and TV game mode.

### Pending (check keywords first)

> **Dropped (Oct 2026):** none of these four keywords were worth building after review.

- `/dead-pixel-test`: full-screen solid colours (R/G/B/W/K) via the Fullscreen API, cycled by tap or arrow keys.
  - **Stuck pixel fixer (flashing) must show a photosensitivity warning and require an explicit start.**
  - Best brand fit if the keyword is Easy/Medium.
- `/controller-tester`, stereo test, subwoofer test: decide after the Ahrefs check.

---

## 5. Supporting guides (one per phase)

Add via `src/data/guides.ts` plus `src/pages/guides/<slug>.astro`, following the README "Adding a guide" steps (GuideLayout, breadcrumb, byline, FAQs, `modified` date).

| Phase | Guide | Links to |
|---|---|---|
| 1 | Mic not working on Windows 11: fixes | `/mic-test` |
| 1 | One earbud or speaker quieter than the other: fixes | `/left-right-speaker-test` |
| 1 | Mouse polling rate explained: 125 Hz to 8000 Hz | `/polling-rate-test` |
| 2 | How to fix a mouse that double clicks | `/mouse-double-click-test` |
| 3 | Keyboard ghosting vs N-key rollover | `/keyboard-ghosting-test` |

---

## 6. Workflow and checks

- **One branch and PR per phase** (`feat/tests-hub`, `feat/phase1-tools`, …). Never push to `main` directly, since it auto-deploys.
- **Before every PR:**
  - `npm run build` passes.
  - Every new page appears in `dist/sitemap-*.xml`.
  - Titles and meta descriptions are unique.
  - FAQ JSON-LD is valid (Rich Results Test).
  - Light and dark mode both checked.
  - Layout checked at phone width.
- Each tool works without errors when the permission is denied or the hardware is missing (no mic, no gamepad).
- After merge, submit the new URLs in Google Search Console (URL inspection → Request indexing).

---

## 7. Measuring results

- **3–4 weeks after each phase,** in Search Console:
  - Are the pages indexed?
  - Do they get impressions for their primary keywords?
  - Is the average position under 20?
- **Decision gate after Phase 1:**
  - If the pages are moving, continue to Phases 2–3.
  - If they're not indexed or ranking after ~6 weeks, revisit before building more.
- Keep `tester-site-keywords.xlsx` updated: add a "Live URL" and "GSC position" column per keyword.

---

## 8. Monetization (after the pages are live)

- AdSense ownership is verified via `ads.txt`. The open issue is a policy violation; review the reason in AdSense before reapplying.
- When approved, add the AdSense script (Auto ads) in `Layout.astro`, gated by the existing Consent Mode v2 setup.
- Later: gaming affiliate links (mice, keyboards, headsets) on the polling rate, double click and ghosting pages.