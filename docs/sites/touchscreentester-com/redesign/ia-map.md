# TouchScreenTester — Information Architecture

## Navigation hierarchy

- **Header (desktop):** logo → `/` · Tests (`/tests`) · Guides (`/guides`) · About · Contact · "Check sheet 0/21" button (opens a dialog listing all 21 tests with their last result) · theme toggle.
- **Header (mobile):** logo, theme toggle and a full-screen Menu dialog. The dialog lists every test grouped as Touch (7) / Display (3) / Audio (2) / Mouse & Keyboard (8) / Controller (1), plus the legal links.
- **In-page (test pages):** "Other touch tests" chips, "Run the next test", "Found a problem? Fix it" (links to a guide), "Related Tests".
- **Footer:** all tests by category, guides, About, Contact, Privacy Policy, Terms.

## Page purposes

| Page | Intent triplet |
|---|---|
| `/` | Online touch screen test with a route to every other test · anyone whose phone, tablet or laptop screen seems faulty (largest search entry) · start the touch test within one screen |
| `/touch-screen-test` | All seven touch modes in one tool · device owners and repair techs checking a touchscreen in depth · run each mode and record a verdict |
| Touch test pages ×6 (`/multi-touch-test` … `/ghost-touch-test`) | One touch fault (finger count, dead zones, tracking, accuracy, sampling Hz, phantom taps) · a visitor searching that exact symptom · confirm or rule out that fault |
| Display tests ×3 (`/dead-pixel-test`, `/stuck-pixel-fixer`, `/backlight-bleed-test`) | Panel defects · new-monitor and new-phone owners, resellers · find, or try to fix, a pixel or backlight defect |
| Audio tests ×2 (`/mic-test`, `/left-right-speaker-test`) | Mic capture and stereo channels · people about to join a call or game, or debugging a headset · hear their own mic or confirm left/right |
| Input tests ×8 (`/polling-rate-test`, `/cps-test`, … `/input-lag-test`) | Mouse and keyboard performance numbers · gamers and enthusiasts · produce a number they can compare and repeat |
| `/controller-polling-rate-test` | Gamepad update rate · console and PC gamers · measure controller Hz |
| `/tests` | All 21 tests filtered by device · a visitor who knows the device but not the test name · pick the right test in one click |
| `/guides` | 14 repair and explainer guides · a visitor whose test found a fault · choose the guide that fixes it |
| `/guides/*` | One fault or concept explained step by step · a visitor who has a result and wants a fix · get the fault fixed, or decide whether repair is needed |
| `/about` | Who builds the site and how privacy works · first-time visitors and AdSense or SEO reviewers · establish that a real person runs it and nothing is uploaded |
| `/contact` | Feedback and bug-report form · users with a device-specific issue · collect the message with minimal friction |
| `/privacy-policy`, `/terms` | Ads, analytics and storage disclosures · regulators, ad networks, cautious users · disclose data practices |

## Journeys

1. **Primary: "my screen is acting up" (phone, organic search → test page).**
   Land on `/touch-screen-test` or a symptom page → start touching (*objection: "is this safe or private?"*, answered by the one-line privacy note beside the tool) → get a verdict (*objection: "what does this result mean?"*, answered by a plain pass/fail with a number) → "Found a problem? Fix it" guide (*objection: "can I fix it myself or do I need a repair?"*) → optionally the next touch test.
2. **Gamer benchmarking (desktop, search for "polling rate test" or "cps test").**
   Land on the test → run → compare the number with context (*objection: "is 1000 Hz or 9 CPS good?"*, answered by "What Is a Good CPS?" and the polling explainer) → "Run the next test" (CPS → double click → polling → input lag).
3. **Repair tech or reseller checking a whole device.**
   `/tests` → device filter → run tests in sequence → check sheet shows N/21 (*objection: "do I have to remember results?"*, answered by the check sheet saved in the browser).
4. **Learner (search for a guide topic).** Guide → embedded CTA to the matching test (for example "Open Dead Zone Test") → the test.

## Primary conversion path

Search result → test page first screen → **first touch, click, keypress or permission grant** (the tool is the conversion) → visible result → "Run the next test" or "Found a problem? Fix it" → a second page view (ad impressions accrue across pages, never inside the test area).
