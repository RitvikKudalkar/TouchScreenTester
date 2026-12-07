# TouchScreenTester — Run Sheet

Sequential canvas prompts. Paste each block into Claude Design in order. Do not skip the validate step.

## Step 1 — Validate

```
Using the brief's §7 palette and type, render:
(a) a swatch board: ground #F4F4F1, surface #FFFFFF, ink #0E0F12, action #FF5A1F, pass #12B76A, fail #E5484D, muted #6B6F76, with Satoshi headings and JetBrains Mono readouts;
(b) ONE hero screen: the /touch-screen-test first viewport at 1440×900. Title "Touch screen test", a one-line instruction, a large Start button, and the touch canvas as a white stage with two live finger traces in #FF5A1F and a readout bar ("2 fingers · 240 Hz") in large mono numerals. Include the reserved ad slot below the tool, labelled "Advertisement".
Stop after this screen so I can judge the feel against the brief before more screens.
```

## Step 2 — Key screen

```
Key screen: a test page in the middle of a run plus its verdict, at 1440×900 and 390×844.
Page: /touch-screen-dead-zone-test (intent: "One touch fault · a visitor searching that symptom · confirm or rule out that fault").
Show the dead-zone grid two-thirds filled, one missed cell marked in #E5484D with an icon and the word "Missed" (not colour alone), then the verdict state: "Failed: 1 dead spot, bottom-right" as a full-width fill card with "Found a problem? Fix it" (links to the dead-zone repair guide) and "Run the next test".
On mobile the canvas must start within the first 400px and the mode switcher is one horizontally scrolling row.
Ad rule: the only ad slot sits below the verdict card, fixed height, never over or above the grid.
```

## Step 3 — Remaining screens

```
Build in this order (critique severity):

1. Ad-slot placement across templates (critique #1, severity 4): show a test page, a guide and the homepage with every reserved slot outlined: below-result leaderboard, in-article after sections 2 and 4, desktop right rail 300×600 on guides. No anchor or vignette overlays.
2. Homepage / (critique #2–4, severity 3–2): "Online touch screen test with a route to every other test · anyone whose screen seems faulty · start the touch test within one screen". Tool first; below it the 21 tests by category with each one's last result from the check sheet; then "How a test works", the article, featured guides, FAQ.
3. /mic-test (critique #3): "Mic capture · people before a call or game · hear their own mic". The permission state is a compact card with "Allow microphone" inline, then a live level meter and record/playback, with the stage sized to its content.
4. /cps-test (critique #1): stats row (Time, Clicks, CPS, Best) in large mono numerals above a click target that stays fully visible at 1440×900.
5. Guide template /guides/how-to-fix-touch-screen-not-working (critique #6–7): H1 largest on the page, the photo not overlapping text, a sticky table of contents plus rail ad on the right, and an in-article CTA "Open Dead Zone Test".
6. /tests hub (critique #10): device filter chips, all 21 tests visible within about 1.5 screens on desktop, and an overall progress summary (N of 21 run).
7. /about and /contact: plain-language copy from the critique's Voice section; author name; privacy explanation.
```

## Step 4 — Components

```
Component sheet in the §7 system:
- Primary button (Start test), secondary button, chip/toggle (test modes, device filter, 1s/5s/10s/30s/60s).
- Readout tile (label + big mono number + unit + context line, e.g. "CPS 9.4 · above average").
- Verdict card in three states: Passed (#12B76A fill), Failed (#E5484D fill), Not run (outline), each with an icon and a word, never colour alone.
- Check-sheet row and header badge ("Your results" before any test, then "3 of 21").
- Ad slot in three sizes with an "Advertisement" caption and reserved height.
- Header (≤64px) with Tests, Guides, About, Contact and the results badge; mobile menu; footer listing all tests by category.
- Consent banner (floating, shadowed) that never covers the tool's start action.
```
