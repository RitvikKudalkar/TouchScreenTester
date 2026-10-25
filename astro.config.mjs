// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { guides } from './src/data/guides.ts';

// Guides carry their own dates; the sitemap passes them on so crawlers can see what changed.
const guideDates = new Map(guides.map(g => [`https://touchscreentester.com/guides/${g.slug}`, g.modified ?? g.published]));

// https://astro.build/config
export default defineConfig({
  site: 'https://touchscreentester.com/',
  trailingSlash: 'never',
  build: {
    format: 'file'
  },
  integrations: [sitemap({
    serialize(item) {
      const date = guideDates.get(item.url.replace(/\/$/, ''));
      if (date) item.lastmod = date;
      return item;
    }
  })],
  vite: {
    plugins: [tailwindcss()]
  }
});