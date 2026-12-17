// @ts-check
import { execFileSync } from 'node:child_process';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { guides } from './src/data/guides.ts';
import { resultsIndexable } from './src/data/phone-results.ts';

// Guides carry their own dates; the sitemap passes them on so crawlers can see what changed.
const guideDates = new Map(guides.map(g => [`https://touchscreentester.com/guides/${g.slug}`, g.modified ?? g.published]));

/** @param {string[]} args */
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

// Other pages use the date their file last changed in git. This needs full history (fetch-depth: 0
// in deploy.yml): a shallow clone would give every page today's date, so then we leave it out.
/** @param {string} url */
function pageDate(url) {
  try {
    if (git('rev-parse', '--is-shallow-repository') !== 'false') return undefined;
    const path = new URL(url).pathname.replace(/\/$/, '') || '/index';
    for (const file of [`src/pages${path}.astro`, `src/pages${path}/index.astro`]) {
      const date = git('log', '-1', '--format=%cI', '--', file);
      if (date) return new Date(date).toISOString();
    }
  } catch {
    // No git available: omit the date rather than guess.
  }
  return undefined;
}

// https://astro.build/config
export default defineConfig({
  site: 'https://touchscreentester.com/',
  trailingSlash: 'never',
  build: {
    format: 'file'
  },
  integrations: [sitemap({
    // Leave out pages that are noindex.
    filter: (page) => !page.includes('/phone-check') && (resultsIndexable || !page.includes('/phone-touch-test-results')),
    serialize(item) {
      const date = guideDates.get(item.url.replace(/\/$/, '')) ?? pageDate(item.url);
      if (date) item.lastmod = date;
      return item;
    }
  })],
  vite: {
    plugins: [tailwindcss()]
  }
});