// Keyboard event rate test. A browser can't read a keyboard's polling rate directly, but
// key changes are only reported once per poll. Changes in the same report arrive together
// (a gap near 0 ms), and changes in different reports arrive at least one poll interval
// apart. So the smallest non-zero gap between key events, collected while the user rolls
// across several keys, hints at the polling interval. Everything here is labelled as an
// estimate on the page.

import { savePage, level } from './check-sheet';

const WINDOW_MS = 1000;
// Gaps longer than this are pauses between bursts, not useful for the estimate.
const MAX_GAP_MS = 50;
// Gaps at or below this are treated as "same report".
const SAME_REPORT_MS = 0.3;
const MIN_GAPS = 30;
const BUCKETS = 16;

const area = document.getElementById('kbp-area')!;
const hint = document.getElementById('kbp-hint')!;
const lastEl = document.getElementById('kbp-last')!;
const rateEl = document.getElementById('kbp-rate')!;
const countEl = document.getElementById('kbp-count')!;
const gapEl = document.getElementById('kbp-gap')!;
const estimateEl = document.getElementById('kbp-estimate')!;
const estimateNote = document.getElementById('kbp-estimate-note')!;
const resetBtn = document.getElementById('kbp-reset') as HTMLButtonElement;
const bars = document.querySelectorAll<HTMLElement>('[data-bucket]');

const state = {
  count: 0,
  last: -Infinity,
  window: [] as number[],
  peakRate: 0,
  gaps: [] as number[],
};

function record(e: KeyboardEvent) {
  // Function keys and browser shortcuts keep working; everything else stays in the test.
  if (!/^F\d+$/.test(e.code)) e.preventDefault();
  if (e.repeat) return;
  const t = e.timeStamp;
  const gap = t - state.last;
  if (gap < MAX_GAP_MS) state.gaps.push(gap);
  state.last = t;
  state.count++;
  state.window.push(t);
  while (state.window.length && state.window[0] < t - WINDOW_MS) state.window.shift();
  state.peakRate = Math.max(state.peakRate, state.window.length);
  lastEl.textContent = `${e.type === 'keydown' ? '↓' : '↑'} ${e.code}`;
  render();
}

function estimate(): { value: string; note: string } {
  const nonZero = state.gaps.filter(g => g > SAME_REPORT_MS).sort((a, b) => a - b);
  if (nonZero.length < MIN_GAPS) {
    return { value: '--', note: `Needs more events (${nonZero.length}/${MIN_GAPS})` };
  }
  // The third-smallest gap ignores a stray outlier or two.
  const fastest = nonZero[2];
  if (fastest >= 12) return { value: '?', note: 'Roll across keys faster' };
  if (fastest >= 6) return { value: '~125 Hz', note: 'Gaps of 8 ms or more' };
  if (fastest >= 3) return { value: '~250 Hz', note: 'Gaps of about 4 ms' };
  if (fastest >= 1.5) return { value: '~500 Hz', note: 'Gaps of about 2 ms' };
  return { value: '1000+ Hz', note: "Browser can't tell 1K from 8K" };
}

function render() {
  countEl.textContent = String(state.count);
  rateEl.textContent = state.peakRate > 1 ? String(state.peakRate) : '--';
  const nonZero = state.gaps.filter(g => g > SAME_REPORT_MS);
  gapEl.textContent = nonZero.length ? `${Math.min(...nonZero).toFixed(1)} ms` : '--';
  const { value, note } = estimate();
  estimateEl.textContent = value;
  estimateNote.textContent = note;
  level(state.peakRate / 1000);
  if (/Hz/.test(value)) savePage('info', value);

  const counts = new Array(BUCKETS).fill(0);
  for (const g of state.gaps) counts[Math.min(BUCKETS - 1, Math.floor(g))]++;
  const max = Math.max(1, ...counts);
  bars.forEach((bar, i) => (bar.style.height = `${(counts[i] / max) * 100}%`));
}

area.addEventListener('keydown', record);
area.addEventListener('keyup', record);
area.addEventListener('focus', () => {
  hint.textContent = 'Ready. Roll your fingers across neighbouring keys, like A S D F, as fast as you can.';
});
area.addEventListener('blur', () => {
  hint.textContent = 'Click here, then roll your fingers quickly across neighbouring keys, like A S D F, again and again.';
});

resetBtn.addEventListener('click', () => {
  Object.assign(state, { count: 0, last: -Infinity, window: [], peakRate: 0, gaps: [] });
  lastEl.textContent = '';
  render();
  area.focus();
});

render();
