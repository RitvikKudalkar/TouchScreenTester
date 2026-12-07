# TouchScreenTester — Redesign Brief

## 1. Assumptions (edit if wrong)
- **Current purpose (inferred, high confidence):** free, browser-based hardware diagnostics: 21 tests (touch, display, audio, mouse and keyboard, controller) plus 14 repair and explainer guides.
- **Target purpose (declared by the owner):** same purpose. Only the look, layout and experience change.
- **Audience (declared):** three groups weighted equally: device owners with a suspected fault, gamers and enthusiasts benchmarking input, and repair techs or resellers checking whole devices.
- **Category:** generic pack (low confidence). The detector's "local-service" match was a false positive on words like "repair" and "contact us".
- **Business model:** Google AdSense. Ads must sit in hand-designed, reserved slots and never inside, above or over a running test.
- **Brand:** keep the name "TouchScreenTester" and the domain. Nothing from the current visual design must be kept (logo mark, typeface, colours and layout are all replaceable).

## 2. What the site is
TouchScreenTester is a free site with 21 hardware tests that run in the browser with no install. You touch, click, talk or press keys, and the page shows in real time whether your screen, mic, speakers, mouse, keyboard or controller works. Every test runs locally (nothing is uploaded), and each result is saved on a "check sheet" in the browser so a whole device can be checked in one sitting.

## 3. Target audience
- **Device owners with a fault (largest group, mostly on phones):** arrive from searches like "touch screen test", "ghost touch test" or "mic test", often on the faulty device itself, and want a verdict in seconds plus a fix (see the "Found a problem? Fix it" links).
- **Gamers and enthusiasts (desktop):** arrive at `/cps-test`, `/polling-rate-test` or `/keyboard-ghosting-test`; they want precise numbers with context ("What Is a Good CPS?") and come back to compare.
- **Repair techs and resellers:** use `/tests` with the device filter (Phone or tablet / Touch laptop / Desktop / Gaming setup) and the check sheet to run several tests in a row.

## 4. Redesign goals & success criteria
1. On any test page, a first-time visitor can start the test from the first screen without scrolling, on a 390×844 phone and a 1440×900 desktop.
2. No ad overlaps, covers or shifts any test area at any viewport (CLS < 0.05). Every ad slot is a reserved, labelled space.
3. Every result shows as a plain verdict (passed, failed or a number with context) that a non-technical visitor can repeat back.
4. Someone shown the homepage for 5 seconds can describe it afterwards as more than "a dark testing site": the redesign has one signature moment they remember.
5. All 42 existing URLs, H1 keywords, titles, structured data and article copy keep working (SEO preserved).

## 5. KEEP / CHANGE / ADD
**KEEP**
- The name and domain, every URL (42, all returning 200), page titles, meta descriptions, JSON-LD, and the long-form article and FAQ copy.
- Working flows: all 21 tools and their modes, the check sheet (results saved in the browser), the `/tests` device filter, the "Run the next test" and "Found a problem? Fix it" links, and the contact form.
- The archival device photos with credits (Newton MessagePad, Model M keyboard, Engelbart mouse and others) as optional editorial imagery.
- The privacy promise: everything runs client-side.

**CHANGE** (from `current-critique.md`)
- Ads: replace Auto ad overlays with fixed slots outside the tools (critique 1).
- The whole visual system: the near-black ground with one mint accent reads as generic (critique 2).
- Tool stages sized to their content, not the viewport (critique 3); a visible, labelled start action (critique 4).
- Mobile: touch-mode tabs become one scrolling row and the canvas starts within 400px (critique 5).
- Guide layout: correct H1/H2 scale, the photo no longer overlaps text, and a sticky table of contents plus ad slot in the right column (critiques 6–7).
- Distinct jobs for the homepage and `/touch-screen-test` (critique 8); plain-language headings and copy (Voice section of the critique).

**ADD**
- A designed ad-slot component in three sizes (in-article 336×280 or responsive, below-result leaderboard, desktop side rail 300×600), each with an "Advertisement" label and reserved height.
- A results moment: after a test, a verdict card the visitor can screenshot or share (same data the check sheet stores).
- A device-level summary on `/tests`: progress across all 21 tests at a glance.

## 6. Information architecture (proposed)
The structure stays and only the presentation changes. Intent triplets:

- `/` — Online touch screen test with a route to every other test · anyone whose screen seems faulty · start the touch test within one screen
- `/touch-screen-test` — All seven touch modes in one lab · owners and techs checking a touchscreen in depth · run each mode and record a verdict
- Symptom touch tests ×6 — One touch fault each · a visitor searching that symptom · confirm or rule out that fault
- Display tests ×3 — Pixel and backlight defects · new-monitor and new-phone owners · find, or try to fix, a panel defect
- Audio tests ×2 — Mic capture and stereo channels · people before a call or game · hear their own mic or confirm left/right
- Input tests ×8 + controller ×1 — Mouse, keyboard and gamepad performance · gamers · produce a comparable number
- `/tests` — All 21 tests by device · a visitor who knows the device, not the test · pick the right test in one click
- `/guides` and `/guides/*` — Repair and explainer guides · a visitor whose test found a fault · get the fault fixed or decide on repair
- `/about`, `/contact`, `/privacy-policy`, `/terms` — Trust and disclosures · first-time visitors and ad reviewers · show a real person runs it and nothing is uploaded

**Primary journey:** search → test page → first touch or click (the conversion) → verdict → "Found a problem? Fix it" guide or "Run the next test".
**Test page template order:** title + one-line instruction + start → tool → verdict → [ad slot] → next tests → article (with in-article ad slots after sections 2 and 4) → FAQ.

## 7. Design direction + design-system seed
**Direction: "The test is the spectacle."** The screen being tested is the hero. Light, precise, instrument-grade surfaces stay quiet, and all colour and motion belong to the live test: each finger draws a vivid trace, results land as huge numerals, and pass/fail colour fills whole regions when a verdict arrives. The deliberate departure from the generic pack's white-and-blue seed is the owner's explicit complaint that the site looks generic.

```
Palette:
  #F4F4F1 (ground / warm-neutral lab white)
  #FFFFFF (surface / tool stage and cards)
  #0E0F12 (ink / text, primary buttons)
  #FF5A1F (action / start buttons, live touch trace, focus ring)
  #12B76A (pass / responded, passed verdict fills)
  #E5484D (fail / missed cell, failed verdict fills)
  #6B6F76 (muted / secondary text)
  Note: brand KEEP colours are none (owner waived). Current site measured from src/styles/app.css for reference only: #121614 bg, #7FD99A accent (dark); #F8F8F8 bg, #1F6B3A accent (light).

Font candidates:
  Heading/UI: Satoshi 500/700/900 (Fontshare, free), fallback: system-ui, "Segoe UI", sans-serif
  Readouts (Hz, CPS, ms, finger count): JetBrains Mono 500/700 with tabular numbers, fallback: ui-monospace, Consolas, monospace
  Body: Satoshi 400 at 17px / 1.6

Spacing base: 8px grid (0.5rem); section gaps 96px desktop / 56px mobile

Radius philosophy: Subtle — 12px tool stages and cards, 999px only for toggles/chips, 0 for ad slots (they must read as a separate thing)

Motion: 180ms cubic-bezier(0.2, 0.8, 0.2, 1) for UI; the only expressive motion is live input (touch traces, needle/meter, verdict fill at 300ms); none under prefers-reduced-motion

Borders vs shadows: 1px #E3E3DE borders separate cards; shadows only on floating layers (dialogs, consent banner)
```

**Ads in the system:** fixed-height containers with an "Advertisement" caption, never adjacent to the primary action, never inside the tool stage, and no anchor or vignette formats over the tools.

## 8. Reference + anti-reference sites
**Taste:** instrument-grade × playful × instant ("Teenage Engineering × Monkeytype").
- **teenage.engineering:** hardware-instrument precision, light grounds, playful colour used as signal.
- **monkeytype.com:** a test tool where the interaction is the whole page; huge live numbers; zero chrome.
- **fast.com:** one job, an answer in seconds, nothing in the way.
- **apple.com product pages:** one cinematic moment per section, with type and image doing the work.

**Anti-references and strict NOs**
- The current site: near-black ground with one mint accent, empty dark stages.
- Typical online tester sites: a grid of identical icon cards and ads wedged between the tool and its controls.
- Neon-on-dark "gamer" dashboards and RGB glow.
- NO ads overlapping, covering or shifting a test; NO anchor or vignette ads over tools.
- NO gradient blobs or meshes, NO carousels, NO hamburger menu on desktop, NO sticky header taller than 64px, NO invented testimonials, user counts or benchmarks.

## 9. Web-capture instruction
Capture https://touchscreentester.com for its content and page structure only (headings, article copy, test names, FAQs, the archival photos).

"Capture the live URL for content, structure, and brand assets to KEEP (logo, brand color, product photography) only. The design direction above OVERRIDES all captured visual styling."

The owner has waived the current logo and brand colours, so capture them as content only, not as constraints.

## 10. Tech / export target + handoff
No beacon tech-stack found — specify the target stack manually, or run beacon first. From the repository: **Astro 7 + Tailwind CSS v4**, static output deployed to **Cloudflare** with Wrangler; tools are vanilla TypeScript in `src/scripts/*.ts` and `src/components/tools/*.astro`; shared layouts are `src/layouts/Layout.astro`, `ToolLayout.astro` and `GuideLayout.astro`. Ads load from `Layout.astro` with Consent Mode v2. Export target: components that map to these Astro layouts, then export ZIP / Open in Claude Code.
