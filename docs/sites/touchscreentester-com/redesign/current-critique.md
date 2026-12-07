# TouchScreenTester — Current-Design Critique

Judged against category pack: **generic**. Visual track: live-site screenshots taken with headless Edge (local-browser rung) are in `.crawl/screenshots/`. Mobile was verified inside an exact 390px frame (`mobile-390-true.png`) because headless Edge on Windows won't shrink its window below about 500px. The earlier `home-mobile.png` and `touch-test-mobile.png` show false clipping caused by that limit, so ignore their right edge.

| # | Finding | Severity (0–4) | Best-practice violated | Concrete fix | Evidence |
|---|---------|----------------|------------------------|--------------|----------|
| 1 | Google Auto ads overlay the tests: a bottom anchor ad covers the lower third of the CPS "Click" area at 1440×900, a top anchor ad covers the mobile header and H1, and a large ad unit sits over the homepage flow | 4 | Define one primary conversion action and make it unmissable (the test *is* the action) | Turn off Auto ads' anchor and in-page placements and serve only hand-placed, fixed-size slots outside the tool area: below the result, between article sections, and a desktop side rail | `cps-test.png`, `home-mobile.png`, `home-full.png` |
| 2 | The whole site is a near-black ground with one mint accent, and surfaces differ by a single tone step. With nothing else to distinguish it, it reads as a default dark-mode template, which is the owner's stated complaint ("generic, no wow") | 3 | NO generic AI aesthetic: no neon-on-dark "AI glow" | Replace the visual system with a committed direction (§7 of the brief); give pass/fail colour real jobs and let the tool itself be the spectacle | `home-above-fold.png`, `tests-hub.png`, `cps-test.png` |
| 3 | The tool stage stretches to the viewport height, so on tall screens the mic test is one small permission card floating in a huge empty box, and the touch canvas becomes a mostly empty dark field | 3 | Establish a clear single purpose above the fold | Size each stage to its content and a fixed aspect (touch canvas: device-shaped and capped; permission state: a compact card with the action inline) | `mic-test-full.png`, `home-full.png` |
| 4 | The first screen has no visible start affordance: the only prompt is small "Touch anywhere on the surface" text in the middle of a dark field, and the ghost "attract mode" dots are faint | 2 | Single hero CTA: one button, one destination, benefit-led copy | Show a large, labelled start target (or an obvious "Start test" button that focuses the canvas) plus a live readout that changes on first touch | `home-above-fold.png`, `touch-screen-test.png` |
| 5 | On a 390px phone the seven touch-mode tabs wrap onto three rows, pushing the canvas below about 600px. On the homepage the canvas starts about 440px down | 2 | Anchor the action above the fold on mobile | Make the mode switcher one horizontally scrolling row (or a select), and start the canvas within the first 400px on mobile | `mobile-390-true.png` |
| 6 | On guide pages the H1 renders smaller than the H2s beneath it ("Understanding Why Touchscreens Fail" is larger than the title) | 2 | Every page has one job; hierarchy must show it | Set guide H1 at the top display step and H2s one step down | `guide-article.png` |
| 7 | On guide pages the round hero photo overlaps the intro paragraph (words run under the disc), and the right column stays empty for the rest of the article | 2 | Progressive disclosure: lead with the answer | Move the photo below the intro or into a contained figure; use the right column for a sticky table of contents plus a reserved ad slot | `guide-article.png` |
| 8 | The homepage and `/touch-screen-test` both embed the touch tool and both target "touch screen test" (homepage H1 "Touch Screen Test Online"), so they split one keyword | 2 | Ensure every page has exactly one job; consolidate pages that do the same job | Make the homepage the full touch tool for the head keyword and position `/touch-screen-test` as the all-modes lab, with a distinct H1 and title; cross-link the two. Do not remove either URL | `.crawl/home.md`, `.crawl/touch-screen-test.md` |
| 9 | A row of ten grey discs sits above every H1 with no label. To a first-time visitor it looks like a loading placeholder | 1 | Specificity over decoration | Either label it as the visitor's live progress ("3 of 10 checks") or remove it | `home-above-fold.png`, `cps-test.png` |
| 10 | The tests hub leaves large empty vertical gaps between category blocks (each block's photo column sets its height), so 21 tests need about 2.5 screens | 1 | Reduce navigation effort; flatten | Use a denser grid where every test is visible within about 1.5 screens on desktop, keeping the device filter | `tests-hub.png` |
| 11 | "Check sheet 0/21" in the header greets first-time visitors with a zero score | 1 | Benefit-led copy | Show "Your results" until a test has run, then the count | `home-above-fold.png` |
| 12 | Text-only crawlers read the wordmark as "TuchScreenTester" (the "o" is an empty styled span). The header link's accessible name is correct ("TouchScreenTester home") | 0 | — | Put a visually hidden "o" inside the disc span | `.crawl/home.md` line 3 |

## Voice & messaging

The site promises "distraction-free" and "100% client-side" while ads overlay the tools. The trust claim and the experience contradict each other until finding 1 is fixed.

The three vaguest claims, with replacements:

1. `/touch-screen-test`: "A comprehensive, distraction-free environment to audit touch digitizer health, verify screen repairs, and detect hardware faults before warranty expiration."
   → "Touch every part of your screen. Any spot that doesn't respond is marked, so you know exactly where the fault is."
2. `/about`: "An independent, privacy-first diagnostic platform dedicated to touchscreen hardware verification, digitizer troubleshooting, and display performance education."
   → "21 free tests for screens, mics, speakers, mice, keyboards and controllers. They run in your browser and nothing you touch, say or type is uploaded."
3. `/guides`: "Expert technical guides, hardware architecture breakdowns, and actionable troubleshooting steps…"
   → "14 step-by-step guides for fixing what a test finds."

Jargon headings that read as padding to the main audience: "The Professional 5-Stage Screen Audit Protocol" (it then lists 7 sub-steps), "Mutual Capacitance ADC Audit", "Centroid Estimation Benchmark". Rename them after what the visitor does, for example "Check every finger registers" or "Measure how far taps land from the target".

## Content-side SEO/a11y signals

- **Headings:** exactly one H1 on every audited page; logical H2/H3 order. Guide H1s are visually inverted (finding 6).
- **Metadata:** descriptive titles and meta descriptions; canonical URLs; OG and Twitter cards with a 1200×630 image.
- **Structured data:** JSON-LD on home (4 blocks), test pages (3) and guides (2–3). None on `/tests`, `/guides` or `/about`; CollectionPage and AboutPage are optional additions.
- **Sitemap and robots:** all 42 sitemap URLs return 200; robots.txt allows search and AI crawlers. Keep every URL in the redesign.
- **Images:** no `<img>` without alt on the homepage; archival photos carry credits.
- **Ads:** any change to ad placement must keep Consent Mode v2 and the privacy policy's AdSense section accurate.
- **NAP:** not applicable (online tool). Contact offers a form and an email.
