// Clicks-per-second engine. One script serves three modes:
//   left     – primary button presses (mouse, pen or touch) inside the test area
//   right    – secondary button presses; the context menu is blocked inside the area only
//   spacebar – Space keydowns anywhere on the page; held-key auto-repeat is ignored

import { savePage, level } from './check-sheet';

type Mode = 'left' | 'right' | 'spacebar';
type Phase = 'idle' | 'running' | 'done';

// After a run ends, inputs are ignored briefly so a last frantic click doesn't start a new run.
const COOLDOWN_MS = 800;
const RATINGS: [number, string][] = [
  [14, 'Pro level, near the top of what people reach.'],
  [10, 'Very fast. This usually takes a special technique.'],
  [7, 'Fast. Above most people.'],
  [5, 'Average. A normal speed.'],
  [0, 'Relaxed. Try a different technique to speed up.'],
];

const root = document.getElementById('cps-tester')!;
const mode = root.dataset.mode as Mode;
const area = document.getElementById('cps-area') as HTMLButtonElement;
const big = document.getElementById('cps-big')!;
const promptEl = document.getElementById('cps-prompt')!;
const promptText = promptEl.textContent;
const timeEl = document.getElementById('cps-time')!;
const countEl = document.getElementById('cps-count')!;
const rateEl = document.getElementById('cps-rate')!;
const bestEl = document.getElementById('cps-best')!;
const bestLabel = document.getElementById('cps-best-label')!;
const result = document.getElementById('cps-result')!;
const resultValue = document.getElementById('cps-result-value')!;
const resultDetail = document.getElementById('cps-result-detail')!;
const againBtn = document.getElementById('cps-again') as HTMLButtonElement;
const timerBtns = root.querySelectorAll<HTMLButtonElement>('[data-seconds]');

const state = {
  phase: 'idle' as Phase,
  seconds: Number(root.dataset.seconds) || 5,
  count: 0,
  start: 0,
  endedAt: 0,
  frame: 0,
};

const bestKey = () => `cps-best:${mode}:${state.seconds}`;

function readBest(): number | null {
  try {
    const value = Number(localStorage.getItem(bestKey()));
    return value > 0 ? value : null;
  } catch {
    return null;
  }
}

function saveBest(cps: number) {
  try {
    localStorage.setItem(bestKey(), cps.toFixed(2));
  } catch {
    // Storage blocked: the best score just isn't remembered.
  }
}

function rating(cps: number): string {
  return RATINGS.find(([min]) => cps >= min)![1];
}

function renderBest() {
  const best = readBest();
  bestEl.textContent = best ? best.toFixed(1) : '--';
  bestLabel.textContent = `${state.seconds}s, this device`;
}

function reset() {
  cancelAnimationFrame(state.frame);
  state.phase = 'idle';
  state.count = 0;
  timeEl.textContent = state.seconds.toFixed(1);
  countEl.textContent = '0';
  rateEl.textContent = '0.0';
  big.textContent = mode === 'spacebar' ? 'Space' : 'Click';
  result.hidden = true;
  promptEl.textContent = promptText;
  renderBest();
}

function tick() {
  const elapsed = (performance.now() - state.start) / 1000;
  const left = Math.max(0, state.seconds - elapsed);
  timeEl.textContent = left.toFixed(1);
  rateEl.textContent = (state.count / Math.max(elapsed, 0.1)).toFixed(1);
  level(state.count / Math.max(elapsed, 0.1) / 15);
  if (left <= 0) finish();
  else state.frame = requestAnimationFrame(tick);
}

function finish() {
  state.phase = 'done';
  state.endedAt = performance.now();
  const cps = state.count / state.seconds;
  const previous = readBest();
  const isBest = !previous || cps > previous;
  if (isBest) saveBest(cps);

  timeEl.textContent = '0.0';
  rateEl.textContent = cps.toFixed(1);
  big.textContent = cps.toFixed(1);
  const noun = mode === 'spacebar' ? 'presses' : 'clicks';
  resultValue.textContent = `${cps.toFixed(2)} CPS`;
  resultDetail.textContent = `${state.count} ${noun} in ${state.seconds} ${state.seconds === 1 ? 'second' : 'seconds'}. ${rating(cps)}${isBest && previous ? ' New best!' : ''}`;
  result.hidden = false;
  renderBest();
  savePage('info', `${cps.toFixed(1)} CPS`);
}

function hit() {
  if (state.phase === 'done') {
    if (performance.now() - state.endedAt < COOLDOWN_MS) return;
    reset();
  }
  if (state.phase === 'idle') {
    state.phase = 'running';
    state.start = performance.now();
    state.frame = requestAnimationFrame(tick);
  }
  state.count++;
  promptEl.textContent = promptText;
  countEl.textContent = String(state.count);
  big.textContent = String(state.count);
}

// --- Input ---
if (mode === 'spacebar') {
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Space') return;
    const target = e.target as HTMLElement;
    if (target.closest('input, textarea, select, [contenteditable="true"]')) return;
    // Stop the page scrolling and stop Space activating whichever button has focus.
    e.preventDefault();
    if (!e.repeat) hit();
  });
  // Keyboard users who tab to the area shouldn't trigger a second press via the button's click.
  area.addEventListener('click', (e) => e.preventDefault());
} else {
  const wanted = mode === 'right' ? 2 : 0;
  area.addEventListener('pointerdown', (e) => {
    if (e.button !== wanted) {
      if (mode === 'right' && e.button === 0) promptEl.textContent = 'That was a left click. Use the right mouse button.';
      return;
    }
    e.preventDefault();
    hit();
  });
  // Block the context menu (and long-press menus) inside the test area only.
  area.addEventListener('contextmenu', (e) => e.preventDefault());
}

timerBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    state.seconds = Number(btn.dataset.seconds);
    timerBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    btn.blur();
    reset();
  });
});

againBtn.addEventListener('click', () => {
  reset();
  againBtn.blur();
  area.focus({ preventScroll: true });
});

reset();
