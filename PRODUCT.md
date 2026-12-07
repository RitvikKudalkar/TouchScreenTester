# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Three audiences, weighted equally (confirmed 2026-12-07):

- **Device owners with a suspected fault**: a phone, tablet or laptop screen that misses taps or taps by itself, a mic nobody can hear, one speaker quieter than the other. They usually arrive from a search, often on the very device they are testing, and want a verdict fast.
- **Gamers and enthusiasts**: benchmarking mouse polling rate, click speed (CPS), keyboard ghosting and rollover, controller polling and input lag. They come back, compare numbers and care about precision.
- **Repair techs and resellers**: checking a used or repaired device, running several tests in a row and wanting a summary of what passed.

## Product Purpose

TouchScreenTester.com is a free, browser-based hardware diagnostic suite: 21 tests that run with no install, on any OS, using standard web input, audio and gamepad APIs. Success means a visitor lands, runs the test immediately, understands the result in plain language and knows what to do next (another test, or a repair guide).

## Positioning

- Everything runs client-side; touch coordinates, audio and key presses never leave the device.
- One site covers touch, display, audio, mouse and keyboard, and controller tests, and remembers each test's latest result locally as a "check sheet", so a whole device can be checked in one sitting.
- Each test is paired with plain-language repair and explainer guides.

## Operating Context

- Most traffic is organic search landing directly on a single test page (for example `/touch-screen-test`, `/cps-test`, `/mic-test`), not the homepage.
- Touch tests are used on phones and tablets, often full-screen; mouse, keyboard and controller tests are used on desktops.
- Ads are a revenue source (Google AdSense, publisher `ca-pub-7449684160629766`, Consent Mode v2 already set up). Analytics: GA4.
- Hosted on Cloudflare (wrangler), built with Astro and Tailwind v4.

## Capabilities and Constraints

Tests (source of truth: `src/data/tests.ts`):

- **Touch:** Touch Screen Test (all modes), Multi-Touch, Dead Zone, Sensitivity, Accuracy, Sampling Rate, Ghost Touch
- **Display:** Dead Pixel, Stuck Pixel Fixer, Backlight Bleed
- **Audio:** Mic Test, Left Right Speaker
- **Mouse and keyboard:** Polling Rate, CPS, Right Click CPS, Spacebar CPS, Double Click, Keyboard Polling, Keyboard Ghosting, Input Lag
- **Controller:** Controller Polling

Other surfaces: `/tests` hub, `/guides` with about 15 guides, About, Contact, Privacy Policy, Terms, 404 and 500 pages.

Constraints:

- **Ads go in hand-designed, reserved slots** (decided 2026-12-07): below the tool, between article sections, and a sidebar on desktop. Never inside, above or overlapping a running test. Reserve each slot's space so nothing shifts when an ad loads. Auto ads limited to anchor or vignette formats, or turned off.
- SEO matters: keep each page's H1, title, meta, structured data (FAQ, WebApplication, HowTo, Article) and long-form article copy.
- Tests must still work when permission is denied or hardware is missing (no mic, no gamepad, no touchscreen).
- Static output; no server-side user data.

## Brand Commitments

- Name and domain: **TouchScreenTester** / touchscreentester.com.
- No visual element of the current design must be kept (logo mark, typeface, colours, layout are all replaceable). The user's stated problem with the current look: generic, no wow factor.

## Evidence on Hand

- Archival, openly licensed photos of input devices in `src/assets/archive/` with credits in `credits.json`.
- No testimonials, user counts, press or benchmarks exist. Do not invent any.

## Product Principles

1. The test is the hero: a visitor can start testing within the first screen, with no scrolling or reading.
2. Every result is a plain verdict (pass, fail, number with context), not raw data.
3. Private by construction: say it once, clearly, and never contradict it.
4. Ads pay for the site but never touch the test area or move the layout.
5. One sitting checks a whole device: every test leads to the next useful one.

## Accessibility & Inclusion

Pass/fail must never rely on colour alone. Respect `prefers-reduced-motion`. Tools must be usable on small touch screens and by keyboard where the input type allows.
