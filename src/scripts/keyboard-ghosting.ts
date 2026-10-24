// Keyboard ghosting / rollover test: tracks which keys are held (by event.code), the most
// held at once, and whether common gaming combos register in full. A key you're holding
// that doesn't light up is being blocked; a key that lights up without being pressed is
// a ghost.

import { savePage, level } from './check-sheet';

const board = document.getElementById('kbg-board')!;
const heldEl = document.getElementById('kbg-held')!;
const maxEl = document.getElementById('kbg-max')!;
const testedEl = document.getElementById('kbg-tested')!;
const totalEl = document.getElementById('kbg-total')!;
const statusEl = document.getElementById('kbg-status')!;
const resetBtn = document.getElementById('kbg-reset') as HTMLButtonElement;
const keyEls = new Map<string, HTMLElement>();
board.querySelectorAll<HTMLElement>('[data-code]').forEach(el => keyEls.set(el.dataset.code!, el));
const combos = Array.from(document.querySelectorAll<HTMLElement>('[data-combo]')).map(el => ({
  el,
  codes: el.dataset.codes!.split(' '),
  done: false,
}));

const held = new Set<string>();
const seen = new Set<string>();
let max = 0;
let maxKeys: string[] = [];

function label(code: string): string {
  return keyEls.get(code)?.textContent ?? code.replace(/^(Key|Digit)/, '');
}

function render() {
  heldEl.textContent = String(held.size);
  maxEl.textContent = String(max);
  testedEl.textContent = String(seen.size);
  totalEl.textContent = `of ${keyEls.size} keys`;
  for (const [code, el] of keyEls) {
    el.toggleAttribute('data-down', held.has(code));
    el.toggleAttribute('data-seen', seen.has(code));
  }
  for (const combo of combos) {
    combo.el.querySelector('[data-role="mark"]')!.textContent = combo.done ? '✓' : '○'; // taste-skill-ignore: text check mark
    combo.el.querySelector('[data-role="state"]')!.textContent = combo.done ? 'registered' : 'not yet registered';
    combo.el.style.color = combo.done ? 'var(--color-ink)' : '';
  }
}

function status() {
  if (held.size) statusEl.textContent = `Holding ${held.size}: ${[...held].map(label).join(' + ')}`;
  else if (max) statusEl.textContent = `Most keys registered at once: ${max} (${maxKeys.map(label).join(' + ')}).`;
  level(held.size / 10);
  if (!held.size && max) savePage(max >= 6 ? 'pass' : 'info', `${max} keys at once`);
}

board.addEventListener('keydown', (e) => {
  // Keep keys inside the test (no scrolling, tabbing or typing), except function keys.
  if (!/^F\d+$/.test(e.code)) e.preventDefault();
  if (e.repeat || held.has(e.code)) return;
  held.add(e.code);
  seen.add(e.code);
  if (held.size > max) {
    max = held.size;
    maxKeys = [...held];
  }
  for (const combo of combos) {
    if (!combo.done && combo.codes.every(c => held.has(c))) combo.done = true;
  }
  render();
  status();
});

board.addEventListener('keyup', (e) => {
  held.delete(e.code);
  // macOS doesn't send keyup for keys released while Command is held, so clear everything.
  if (e.key === 'Meta') held.clear();
  render();
  status();
});

// Keys released while the page isn't focused never send keyup.
board.addEventListener('blur', () => {
  held.clear();
  render();
});

resetBtn.addEventListener('click', () => {
  held.clear();
  seen.clear();
  max = 0;
  maxKeys = [];
  combos.forEach(c => (c.done = false));
  statusEl.textContent = 'Click the keyboard above, then press and hold keys. Held keys turn green.';
  render();
  board.focus();
});

render();
