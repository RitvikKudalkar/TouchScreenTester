// Mouse double-click test: times the gap between presses of the same button and flags
// gaps too short for a deliberate click, which is the signature of switch chatter.
// mousedown is used rather than pointerdown because pointerdown only fires for the first
// button when several are held.

import { savePage } from './check-sheet';

const BUTTON_NAMES = ['Left', 'Middle', 'Right', 'Back', 'Forward'];
const LOG_LENGTH = 12;
// A press this soon after the previous release is a bounce even if the press gap looks normal.
const RELEASE_BOUNCE_MS = 15;

interface ButtonStats { clicks: number; doubles: number; last: number; lastUp: number; shortest: number }

const area = document.getElementById('dbl-area')!;
const thresholdSelect = document.getElementById('dbl-threshold') as HTMLSelectElement;
const verdict = document.getElementById('dbl-verdict')!;
const log = document.getElementById('dbl-log')!;
const resetBtn = document.getElementById('dbl-reset') as HTMLButtonElement;
const tiles = document.querySelectorAll<HTMLElement>('[data-button]');

let stats: ButtonStats[] = [];

function freshStats(): ButtonStats[] {
  return BUTTON_NAMES.map(() => ({ clicks: 0, doubles: 0, last: -Infinity, lastUp: -Infinity, shortest: Infinity }));
}

function threshold(): number {
  return Number(thresholdSelect.value);
}

function renderTile(button: number) {
  const tile = tiles[button];
  const s = stats[button];
  tile.querySelector('[data-role="clicks"]')!.textContent = String(s.clicks);
  const detail = tile.querySelector('[data-role="detail"]')!;
  if (s.doubles) detail.textContent = `${s.doubles} double ${s.doubles === 1 ? 'click' : 'clicks'}!`;
  else if (Number.isFinite(s.shortest)) detail.textContent = `Shortest gap ${Math.round(s.shortest)} ms`;
  else detail.textContent = s.clicks ? 'OK so far' : 'No clicks yet';
  tile.style.borderColor = s.doubles ? 'var(--color-error)' : '';
}

function renderVerdict() {
  const total = stats.reduce((sum, s) => sum + s.clicks, 0);
  const faulty = stats
    .map((s, i) => ({ name: BUTTON_NAMES[i], doubles: s.doubles }))
    .filter(b => b.doubles > 0);
  verdict.classList.toggle('callout-error', faulty.length > 0);
  verdict.classList.toggle('callout', faulty.length > 0);
  if (faulty.length) {
    const list = faulty.map(b => `${b.name} (${b.doubles})`).join(', ');
    verdict.textContent = `Your mouse is double clicking: ${list}. These presses came faster than ${threshold()} ms apart, which is too fast to be deliberate.`;
    savePage('fail', `${faulty.reduce((n, b) => n + b.doubles, 0)} double clicks`);
  } else if (total < 20) {
    verdict.textContent = total ? `${total} clicks so far, no unwanted double clicks. Keep going: aim for at least 30 clicks per button.` : 'Waiting for clicks…';
  } else {
    verdict.textContent = `No unwanted double clicks in ${total} clicks. If the problem comes and goes, keep testing for a minute or two.`;
    savePage('pass', `Clean, ${total} clicks`);
  }
}

function addLog(button: number, gap: number, flagged: boolean) {
  const item = document.createElement('li');
  const gapText = Number.isFinite(gap) ? `${Math.round(gap)} ms since last` : 'first click';
  item.textContent = `${BUTTON_NAMES[button].padEnd(7)} ${gapText}${flagged ? '  ← double click' : ''}`;
  if (flagged) item.style.color = 'var(--color-error)';
  log.prepend(item);
  while (log.children.length > LOG_LENGTH) log.lastElementChild!.remove();
}

area.addEventListener('mousedown', (e) => {
  if (e.button > 4) return;
  e.preventDefault();
  const s = stats[e.button];
  const gap = e.timeStamp - s.last;
  const flagged = gap < threshold() || e.timeStamp - s.lastUp < RELEASE_BOUNCE_MS;
  s.clicks++;
  if (flagged) s.doubles++;
  if (Number.isFinite(gap)) s.shortest = Math.min(s.shortest, gap);
  s.last = e.timeStamp;
  addLog(e.button, gap, flagged);
  renderTile(e.button);
  renderVerdict();
});

area.addEventListener('mouseup', (e) => {
  if (e.button > 4) return;
  stats[e.button].lastUp = e.timeStamp;
  // Stops Back/Forward from navigating the page.
  e.preventDefault();
});
area.addEventListener('auxclick', (e) => e.preventDefault());
area.addEventListener('contextmenu', (e) => e.preventDefault());

function reset() {
  stats = freshStats();
  log.replaceChildren();
  tiles.forEach((_, i) => renderTile(i));
  renderVerdict();
}

resetBtn.addEventListener('click', reset);
// Earlier clicks were judged against the old threshold, so start over.
thresholdSelect.addEventListener('change', reset);
reset();
