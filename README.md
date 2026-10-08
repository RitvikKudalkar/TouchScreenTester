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
│   ├── TouchTester.astro      # Test canvas, mode switcher and results dialog
│   ├── ConsentBanner.astro    # Analytics consent for EEA/UK/CH visitors
│   └── guides/                # Breadcrumb, byline and FAQ blocks for guides
├── data/guides.ts             # Guide metadata: titles, dates, hub cards
├── layouts/
│   ├── Layout.astro           # <head>, SEO tags, theme, fonts, analytics
│   └── GuideLayout.astro      # Guide pages: Article/Breadcrumb/FAQ schema
├── pages/                     # One file per route; guides live in pages/guides/
├── scripts/touch-tests.ts     # All test logic (runs in the browser)
└── styles/app.css             # Design tokens and component classes
worker/index.js                # Canonical-host and legacy-URL 301 redirects
```

## Test modes

`TouchTester` takes an `initialMode` (`basic`, `multi`, `deadzone`, `trail`, `accuracy`, `sampling`, `ghost`). With `showModeSwitcher` it shows a mode bar and accepts `?mode=<mode>` in the URL. The `/touch-screen-test` lab page uses this, so guides can link straight to a mode.

Each mode except `basic` also has its own page. For example, `/touch-sampling-rate-test` and `/ghost-touch-test` pass `initialMode` with no mode switcher. When you add a page for a mode, list it in `TestModesGrid.astro` and the footer.

## Adding a guide

1. Add an entry to `src/data/guides.ts`. Its position in the list is its position on the `/guides` hub.
2. Create `src/pages/guides/<slug>.astro` that wraps its content in `<GuideLayout guide={getGuide('<slug>')}>`, then add `<GuideBreadcrumb>` and `<GuideByline>` to the page header.
3. For FAQs, define a `faqs` array and pass it to both `<GuideLayout faqs={faqs}>` (structured data) and `<GuideFaq>` (visible list).
4. Set `modified` in the guide's data entry whenever its content changes. That date drives the byline and `dateModified`.

## Social preview image

`public/og-image.png` (1200×630) is the default Open Graph and Twitter image for every page. Pass `ogImage` to `Layout` to override it per page.
