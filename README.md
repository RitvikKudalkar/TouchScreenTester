# TouchScreenTester

Source for [touchscreentester.com](https://touchscreentester.com), a free browser-based touch screen test. All tests run client-side, so no touch data leaves the visitor's device.

Built with [Astro](https://astro.build) and Tailwind CSS v4, and deployed as a static site behind a Cloudflare Worker.

## Commands

| Command           | Action                                              |
| :---------------- | :-------------------------------------------------- |
| `npm install`     | Install dependencies                                |
| `npm run dev`     | Start the dev server at `localhost:4321`            |
| `npm run build`   | Build the site to `./dist/`                         |
| `npm run preview` | Preview the production build locally                |
| `npm run deploy`  | Build and deploy with Wrangler                      |

Pushes to `main` deploy automatically through `.github/workflows/deploy.yml`.

## Project structure

```text
src/
├── components/
│   ├── TouchTester.astro      # Test canvas, mode switcher and result slip
│   ├── CheckSheetList.astro   # Test lists whose discs show each test's last result
│   ├── ArchivePhoto.astro     # Credited archival photo, cropped to a disc
│   ├── tools/                 # One component per non-touch tool
│   ├── ConsentBanner.astro    # Analytics consent for EEA/UK/CH visitors
│   └── guides/                # Breadcrumb, byline and FAQ blocks for guides
├── data/
│   ├── tests.ts               # Every test page, in display order
│   ├── guides.ts              # Guide metadata: titles, dates, hub cards, matching test
│   └── archive.ts             # Archival photos and their credits
├── layouts/
│   ├── Layout.astro           # <head>, SEO tags, theme, fonts, analytics, entrance motion
│   ├── ToolLayout.astro       # Every test page: split first screen, article, FAQ
│   └── GuideLayout.astro      # Guide pages: Article/Breadcrumb/FAQ schema, contents
├── pages/                     # One file per route; guides live in pages/guides/
├── scripts/
│   ├── touch-tests.ts         # Touch test logic (runs in the browser)
│   ├── check-sheet.ts         # Saves each test's latest result in localStorage
│   └── <tool>.ts              # One script per non-touch tool
└── styles/app.css             # Design tokens and component classes (see DESIGN.md)
worker/index.js                # Canonical-host and legacy-URL 301 redirects
```

## Test modes

`TouchTester` takes an `initialMode` (`basic`, `multi`, `deadzone`, `trail`, `accuracy`, `sampling`, `ghost`). With `showModeSwitcher` it shows a mode bar and accepts `?mode=<mode>` in the URL. The `/touch-screen-test` lab page uses this, so guides can link straight to a mode.

Each mode except `basic` also has its own page. For example, `/touch-sampling-rate-test` and `/ghost-touch-test` pass `initialMode` with no mode switcher. When you add a page for a mode, add it to `src/data/tests.ts` (the touch-test tabs, lists and check sheet read it) and to the footer.

## Check sheet

Each tool records its latest result with `save()` or `savePage()` from `src/scripts/check-sheet.ts`, and can push a 0 to 1 `level()` to the ten-disc status band. Results stay in this browser's `localStorage`; the header button, the test lists and the `/tests` hub read them back. Nothing is uploaded.

## Adding a guide

1. Add an entry to `src/data/guides.ts`. Its position in the list is its position on the `/guides` hub.
2. Create `src/pages/guides/<slug>.astro` that wraps its content in `<GuideLayout guide={getGuide('<slug>')}>`, then add `<GuideBreadcrumb>` and `<GuideByline>` to the page header.
3. Set `test` in the guide's data entry to the tool it sends readers to; it fills the closing "Check it now" strip.
4. For FAQs, define a `faqs` array and pass it to both `<GuideLayout faqs={faqs}>` (structured data) and `<GuideFaq>` (visible list).
5. Set `modified` in the guide's data entry whenever its content changes. That date drives the byline and `dateModified`.

## Social preview image

`public/og-image.png` (1200×630) is the default Open Graph and Twitter image for every page. Pass `ogImage` to `Layout` to override it per page.
