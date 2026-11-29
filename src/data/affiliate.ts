import type { TestCategory } from './tests';
import { tests } from './tests';

// Amazon affiliate picks shown on test pages and guides.
//
// SETUP: paste your tracking IDs below. While a tag is empty, its store is not used;
// while both are empty, no picks render anywhere on the site.
//   - US tag: from Amazon Associates (affiliate-program.amazon.com), e.g. "touchscreente-20".
//     Turn on OneLink in that account so UK/CA/DE/FR/IT/ES visitors are sent to their own store.
//   - India tag: from Amazon Associates India (affiliate.amazon.in), e.g. "touchscreente-21".
//     Visitors whose browser time zone is India get amazon.in links instead (see AffiliatePicks).
export const AMAZON_TAGS = {
  us: 'dummy-20',
  in: 'dummy-21',
};

export const affiliateEnabled = Boolean(AMAZON_TAGS.us || AMAZON_TAGS.in);

export interface Pick {
  /** Card title. */
  name: string;
  /** Why it helps, in one line. */
  why: string;
  /** Amazon search terms. Search links never go out of stock, unlike single-product links. */
  query: string;
}

const CATEGORY_PICKS: Record<TestCategory, Pick[]> = {
  touch: [
    { name: 'Tempered glass screen protector', why: 'A cracked or lifting protector is a top cause of dead zones and ghost touch.', query: 'tempered glass screen protector' },
    { name: 'Capacitive stylus', why: 'Precise taps for drawing and for checking small areas of the screen.', query: 'capacitive stylus pen touch screen' },
    { name: 'Screen cleaning kit', why: 'Grease and moisture cause missed and phantom touches.', query: 'screen cleaning kit microfiber' },
  ],
  display: [
    { name: 'Screen cleaning kit', why: 'Rule out dust before you blame a pixel.', query: 'screen cleaning kit microfiber' },
    { name: 'IPS monitor', why: 'If your panel has to go back, a good IPS screen is the safe replacement.', query: '27 inch IPS monitor' },
    { name: 'Monitor light bar', why: 'Even lighting makes dark-scene bleed less noticeable day to day.', query: 'monitor light bar' },
  ],
  audio: [
    { name: 'USB microphone', why: 'A plug-and-play upgrade over laptop and headset mics.', query: 'USB microphone' },
    { name: 'Wired headset with mic', why: 'No Bluetooth pairing or battery issues on calls.', query: 'wired headset with microphone' },
    { name: 'Earbud cleaning kit', why: 'Blocked mesh is the top cause of one quiet earbud.', query: 'earbud cleaning kit' },
  ],
  input: [
    { name: 'Gaming mouse', why: 'High polling rate and durable switches that will not double click.', query: 'gaming mouse high polling rate' },
    { name: 'Mechanical keyboard', why: 'N-key rollover means no ghosting, even with many keys held.', query: 'mechanical keyboard n-key rollover' },
    { name: 'Large mouse pad', why: 'Smooth, consistent tracking for faster, steadier clicks.', query: 'large gaming mouse pad' },
  ],
  controller: [
    { name: 'Wireless game controller', why: 'Works with PC and phones over Bluetooth or USB.', query: 'wireless controller for PC' },
    { name: 'Controller charging dock', why: 'Keeps controllers topped up so they do not drop out mid-game.', query: 'controller charging dock' },
    { name: 'Short USB-C cable', why: 'Wired play gives the lowest latency and steadiest polling.', query: 'usb c cable short braided' },
  ],
};

// Pages whose readers need something more specific than their category's picks.
const PAGE_PICKS: Record<string, Pick[]> = {
  '/ghost-touch-test': [
    { name: 'Certified fast charger', why: 'Cheap chargers cause electrical noise, the most common ghost touch trigger.', query: 'certified usb c fast charger' },
    CATEGORY_PICKS.touch[0],
    CATEGORY_PICKS.touch[2],
  ],
  '/input-lag-test': [
    { name: '144Hz gaming monitor', why: 'A higher refresh rate cuts the delay you see on screen.', query: '144hz gaming monitor' },
    CATEGORY_PICKS.input[0],
    CATEGORY_PICKS.input[1],
  ],
  '/left-right-speaker-test': [
    { name: 'Desktop stereo speakers', why: 'Proper left and right speakers for music and games.', query: 'desktop stereo speakers' },
    { name: 'Wired earbuds', why: 'No Bluetooth sync issues, so both sides always play.', query: 'wired earbuds with mic' },
    CATEGORY_PICKS.audio[2],
  ],
};

/** Picks for a test page path, or [] if the page has none. */
export function picksFor(path: string): Pick[] {
  if (PAGE_PICKS[path]) return PAGE_PICKS[path];
  const category = tests.find(t => t.href === path)?.category;
  return category ? CATEGORY_PICKS[category] : [];
}

export function amazonUrl(store: 'us' | 'in', query: string): string {
  const host = store === 'in' ? 'https://www.amazon.in' : 'https://www.amazon.com';
  const params = new URLSearchParams({ k: query, tag: AMAZON_TAGS[store] });
  return `${host}/s?${params}`;
}
