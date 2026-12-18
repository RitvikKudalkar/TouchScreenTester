// /llms.txt: a plain-text map of the site for AI assistants and answer engines (https://llmstxt.org).
// Built from the same data as the /tests and /guides hubs, so new pages show up here automatically.
import type { APIRoute } from 'astro';
import { CATEGORIES, testsInCategory } from '../data/tests';
import { guides } from '../data/guides';

export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => new URL(path, site).href;

  const testSections = CATEGORIES.map(cat => {
    const items = testsInCategory(cat.id);
    if (!items.length) return '';
    return [`## ${cat.label} tests`, '', ...items.map(t => `- [${t.label}](${url(t.href)}): ${t.desc}`), ''].join('\n');
  }).filter(Boolean);

  const body = [
    '# TouchScreenTester',
    '',
    '> Free online hardware tests that run entirely in the browser: touchscreen (multi-touch, dead zones, ghost touch, sampling rate), display (dead pixels, stuck pixel fixer, backlight bleed), mouse (polling rate, CPS, double click), keyboard (polling rate, ghosting), microphone, left/right speakers and game controllers. No install, no account, and nothing is uploaded.',
    '',
    'Each test page explains what the test measures, how to run it and how to read the result. The guides cover diagnosis and repair of the faults the tests find. Written and maintained by Ritvik Kudalkar.',
    '',
    ...testSections,
    '## Guides',
    '',
    ...guides.map(g => `- [${g.title}](${url(`/guides/${g.slug}`)}): ${g.description}`),
    '',
    '## Optional',
    '',
    `- [All tests](${url('/tests')})`,
    `- [Real touch test results by phone](${url('/phone-touch-test-results')}): touch rate, fingers detected and dead zone results measured by hand`,
    `- [All guides](${url('/guides')})`,
    `- [About and methodology](${url('/about')})`,
    `- [Privacy policy](${url('/privacy-policy')})`,
    '',
  ].join('\n');

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
