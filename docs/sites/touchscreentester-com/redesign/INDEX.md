# TouchScreenTester — Redesign Brief Index

**Analysed:** 2026-12-07   **Target:** https://touchscreentester.com   **Category:** generic (confidence: low — the detector scored local-service 7 and saas-marketing 5 on incidental words; the site is a free web tool, so the generic pack was used)

## Assumptions (edit if wrong)
- **Inferred purpose:** free browser-based hardware diagnostics (21 tests) plus 14 repair guides, funded by Google AdSense
- **Target purpose:** same as inferred (declared by the owner on 2026-12-07)
- **Audience:** device owners with a suspected fault, gamers and enthusiasts, and repair techs or resellers, weighted equally (declared in PRODUCT.md)
- **Primary goal:** a visitor starts the right test from the first screen and leaves with a plain verdict and a next step, with ads that never touch the test

## Coverage
42 URLs enumerated from `sitemap-index.xml` → `sitemap-0.xml`; all 42 returned **200 (Reachable)**; none gated.

Sampled and render-checked (all render real content in static HTML, with no app-shell routes): `/`, `/touch-screen-test`, `/mic-test`, `/cps-test`, `/tests`, `/guides`, `/guides/how-to-fix-touch-screen-not-working`, `/guides/mouse-polling-rate-explained`, `/about`, `/contact`, `/privacy-policy`.

Homepage gate metrics: 10,497 body characters, 156 links, 19 unique headings, 1,437 prose words, no signals.

Tools: Jina Reader returned 403; Firecrawl and Crawl4AI unavailable; Chrome DevTools MCP unavailable. Content came from direct HTML fetches, and screenshots from local headless Edge. Mobile was verified in an exact 390px frame.

## Files
| File | Contents |
|------|----------|
| [brief.md](brief.md) | Paste-into-Claude-Design onboarding brief |
| [run-sheet.md](run-sheet.md) | Sequential canvas prompts (screens/components) |
| [content-inventory.md](content-inventory.md) | Evaluative content audit |
| [ia-map.md](ia-map.md) | Information architecture + journeys |
| [current-critique.md](current-critique.md) | Keep/fix findings vs category best-practice |

## How to use
1. Open [claude.ai/design](https://claude.ai/design), start a project.
2. Paste **brief.md** as the opening message; attach the reference screenshots it names.
3. Let Claude Design **web-capture https://touchscreentester.com** for content/brand-assets only (the brief says so).
4. Validate the palette + one hero screen, then run **run-sheet.md** prompts in order.

## Run log
**Phase markers:** [P1✓] [P2✓] [P3✓] [P4✓] [P5✓] [P6✓] [P7✓] [P8✓] [P9✓]
**Signals fired:** [SAMPLED:7-templates] [PACK-LOADED:generic] [TECH-STACK-ABSENT]
