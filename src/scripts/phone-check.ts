// Guided check behind /phone-check. Runs each touch test in turn and builds one text summary.

const ROUNDS = 3;
const ROUND_MS = 8000; // of actual finger movement
const PAUSE_MS = 50; // longer gaps mean the finger paused, so they are not counted
const PEAK_WINDOW_MS = 500;
const GHOST_MS = 30000;
const SPREAD_LIMIT = 0.15;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const steps = [...document.querySelectorAll<HTMLElement>('[data-step]')];

function show(step: string) {
  for (const el of steps) el.hidden = el.dataset.step !== step;
  scrollTo(0, 0);
}

// Chrome can drop the click of a tap made straight after a swipe, so act on the finger lifting.
// preventDefault stops a late click from landing on whatever the next step shows there.
function onTap(id: string, action: () => void) {
  const button = $<HTMLButtonElement>(id);
  button.addEventListener('touchend', (e) => {
    const t = e.changedTouches[0];
    const box = button.getBoundingClientRect();
    const inside = t.clientX >= box.left && t.clientX <= box.right && t.clientY >= box.top && t.clientY <= box.bottom;
    if (e.cancelable) e.preventDefault();
    if (inside && !button.disabled) action();
  }, { passive: false });
  button.addEventListener('click', action);
}

const median = (values: number[]) => {
  const s = [...values].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

type Round = { average: number; peak: number };
let rounds: Round[] = [];
let samples = 0;
let moveEvents = 0;
let hasCoalesced = false;
let refreshHz = 0;
let maxFingers = 0;
let gridTotal = 0;
let gridMissed: string[] = [];
let ghostTouches = 0;
let ghostInterrupted = false;
let chargingAtStart: boolean | null = null;
let system = '';
let browser = '';
let modelCode = '';

// --- Device details ---
type UAData = {
  platform: string;
  getHighEntropyValues(hints: string[]): Promise<{
    model?: string;
    platformVersion?: string;
    fullVersionList?: { brand: string; version: string }[];
  }>;
};

async function readDevice() {
  const ua = navigator.userAgent;
  const iphone = /iPhone/.test(ua);
  const uaData = (navigator as unknown as { userAgentData?: UAData }).userAgentData;
  if (uaData) {
    try {
      const d = await uaData.getHighEntropyValues(['model', 'platformVersion', 'fullVersionList']);
      modelCode = d.model ?? '';
      system = `${uaData.platform} ${d.platformVersion ?? ''}`.trim();
      const brand = d.fullVersionList?.find((b) => !/not.?a.?brand|chromium/i.test(b.brand.replace(/[^a-z ]/gi, '')))
        ?? d.fullVersionList?.find((b) => b.brand === 'Chromium');
      if (brand) browser = `${brand.brand} ${brand.version}`;
    } catch {
      // Falls back to the user agent below.
    }
  }
  if (!browser) {
    const m = ua.match(/(SamsungBrowser|CriOS|FxiOS|Firefox|EdgiOS|OPR|Chrome)\/([\d.]+)/) ?? ua.match(/(Version)\/([\d.]+).*Safari/);
    browser = m ? `${m[1] === 'Version' ? 'Safari' : m[1]} ${m[2]}` : 'Unknown';
  }
  if (!system) system = iphone ? 'iOS (see browser version)' : (ua.match(/Android [\d.]+/)?.[0] ?? navigator.platform);

  const input = $<HTMLInputElement>('model');
  if (modelCode && !input.value) input.value = modelCode;
  $('model-note').textContent = modelCode
    ? 'Filled in by your browser. If it is only a code, add the name you know.'
    : iphone ? 'iPhones hide their model. Check Settings > General > About.' : 'Check Settings > About phone.';
}

async function readBattery() {
  const nav = navigator as unknown as { getBattery?: () => Promise<{ charging: boolean; addEventListener(t: string, f: () => void): void }> };
  try {
    const battery = await nav.getBattery?.();
    if (!battery) return;
    const update = () => {
      chargingAtStart = battery.charging;
      $('charging').hidden = !battery.charging;
    };
    update();
    battery.addEventListener('chargingchange', update);
  } catch {
    // Not available: the instructions still ask people to unplug.
  }
}

// --- Keep the screen awake for the hands-off test ---
let wakeLock: { release(): Promise<void> } | null = null;
async function keepAwake() {
  try {
    wakeLock = await (navigator as unknown as { wakeLock?: { request(t: 'screen'): Promise<{ release(): Promise<void> }> } }).wakeLock?.request('screen') ?? null;
  } catch {
    wakeLock = null;
  }
}

// --- Test 1: sampling rate, three separate rounds ---
const drawArea = $('draw-area');
const canvas = $<HTMLCanvasElement>('draw-canvas');
let drawing = false;
let last = 0;
let intervals = 0;
let span = 0;
let peak = 0;
let recent: number[] = [];
let frameGaps: number[] = [];

function startRound() {
  intervals = span = peak = last = 0;
  recent = [];
  drawing = false;
  show('draw');
  canvas.width = drawArea.clientWidth;
  canvas.height = drawArea.clientHeight;
  $('draw-title').textContent = `Test 1 of 4: circles, round ${rounds.length + 1} of ${ROUNDS}`;
  $('draw-live').textContent = '';
  $('draw-meter').style.width = '0';
}

function addSample(time: number) {
  if (last && time <= last) return; // coalesced lists can repeat a timestamp
  const gap = last ? time - last : 0;
  last = time;
  samples++;
  if (!gap || gap > PAUSE_MS) {
    recent = [time];
    return;
  }
  intervals++;
  span += gap;
  recent.push(time);
  while (time - recent[0] > PEAK_WINDOW_MS) recent.shift();
  // Only near-full windows count, so a short burst cannot set the peak.
  const width = time - recent[0];
  if (width >= PEAK_WINDOW_MS * 0.9) peak = Math.max(peak, ((recent.length - 1) / width) * 1000);
}

drawArea.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary) return;
  drawing = true;
  last = 0;
  recent = [];
  $('draw-area').querySelector<HTMLElement>('.hint')!.style.opacity = '0.25';
});
drawArea.addEventListener('pointermove', (e) => {
  if (!drawing || !e.isPrimary || span >= ROUND_MS) return;
  const list = e.getCoalescedEvents?.() ?? [];
  if (list.length) hasCoalesced = true;
  moveEvents++;
  for (const ev of list.length ? list : [e]) addSample(ev.timeStamp);

  const box = drawArea.getBoundingClientRect();
  const c = canvas.getContext('2d');
  if (c) {
    c.fillStyle = '#ff5a1f';
    c.fillRect(e.clientX - box.left - 4, e.clientY - box.top - 4, 8, 8);
  }
  $('draw-live').textContent = `${Math.round((intervals / Math.max(span, 1)) * 1000)} Hz`;
  $('draw-meter').style.width = `${Math.min((span / ROUND_MS) * 100, 100)}%`;
  if (span >= ROUND_MS) finishRound();
});
for (const type of ['pointerup', 'pointercancel'] as const) {
  drawArea.addEventListener(type, (e) => {
    if (e.isPrimary) drawing = false;
  });
}

function finishRound() {
  rounds.push({ average: (intervals / span) * 1000, peak });
  drawing = false;
  // Let the finger lift first, so this stroke cannot run into the next round.
  setTimeout(() => (rounds.length < ROUNDS ? startRound() : startFingers()), 900);
  $('draw-live').textContent = 'Lift your finger';
}

function measureRefresh() {
  let previous = 0;
  const tick = (t: number) => {
    if (previous) frameGaps.push(t - previous);
    previous = t;
    if (rounds.length < ROUNDS) requestAnimationFrame(tick);
    else if (frameGaps.length > 30) refreshHz = 1000 / median(frameGaps);
  };
  requestAnimationFrame(tick);
}

// --- Test 2: fingers ---
const fingerArea = $('finger-area');
function startFingers() {
  show('fingers');
  $('finger-live').textContent = 'Most: 0';
}
const used = $<HTMLSelectElement>('used');
function updateFingerDone() {
  $<HTMLButtonElement>('finger-done').disabled = maxFingers === 0 || !used.value;
}
used.addEventListener('change', updateFingerDone);
function onFingers(e: TouchEvent) {
  e.preventDefault();
  const touches = [...e.targetTouches];
  maxFingers = Math.max(maxFingers, touches.length);
  $('finger-live').textContent = `Now: ${touches.length}  Most: ${maxFingers}`;
  updateFingerDone();
  const box = fingerArea.getBoundingClientRect();
  fingerArea.querySelectorAll('.dot').forEach((d) => d.remove());
  for (const t of touches) {
    const dot = document.createElement('span');
    dot.className = 'dot';
    dot.style.left = `${t.clientX - box.left - fingerArea.clientLeft}px`;
    dot.style.top = `${t.clientY - box.top - fingerArea.clientTop}px`;
    fingerArea.append(dot);
  }
}
for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const) {
  fingerArea.addEventListener(type, onFingers, { passive: false });
}
onTap('finger-done', startGrid);

// --- Test 3: grid ---
const gridArea = $('grid-area');
let cols = 0;
let rows = 0;
let cells: HTMLElement[] = [];
function startGrid() {
  show('grid');
  cols = Math.max(Math.floor(gridArea.clientWidth / 44), 4);
  rows = Math.max(Math.floor(gridArea.clientHeight / 44), 4);
  gridArea.style.gridTemplate = `repeat(${rows}, 1fr) / repeat(${cols}, 1fr)`;
  cells = Array.from({ length: cols * rows }, () => document.createElement('i'));
  gridArea.replaceChildren(...cells);
  gridTotal = cells.length;
  updateGrid();
}
function updateGrid() {
  const done = cells.filter((c) => c.classList.contains('on')).length;
  $('grid-live').textContent = `${done} of ${gridTotal}`;
  return done;
}
function fillAt(e: PointerEvent) {
  const box = gridArea.getBoundingClientRect();
  const x = Math.floor(((e.clientX - box.left - gridArea.clientLeft) / gridArea.clientWidth) * cols);
  const y = Math.floor(((e.clientY - box.top - gridArea.clientTop) / gridArea.clientHeight) * rows);
  if (x >= 0 && y >= 0 && x < cols && y < rows) cells[y * cols + x].classList.add('on');
}
for (const type of ['pointerdown', 'pointermove'] as const) {
  gridArea.addEventListener(type, (e) => {
    if (e.pointerType !== 'touch') return;
    const list = e.getCoalescedEvents?.() ?? [];
    for (const ev of list.length ? list : [e]) fillAt(ev);
    if (updateGrid() === gridTotal) finishGrid();
  });
}
let gridFinished = false;
function finishGrid() {
  if (gridFinished) return;
  gridFinished = true;
  const part = (i: number, n: number, names: string[]) => names[Math.min(Math.floor((i / n) * 3), 2)];
  const where = cells.flatMap((c, i) => c.classList.contains('on')
    ? []
    : [`${part(Math.floor(i / cols), rows, ['top', 'middle', 'bottom'])} ${part(i % cols, cols, ['left', 'centre', 'right'])}`]);
  gridMissed = where;
  setTimeout(() => show('ghost'), 600);
}
onTap('grid-done', finishGrid);

// --- Test 4: ghost touches ---
let ghostCounting = false;
document.addEventListener('touchstart', (e) => {
  if (ghostCounting) ghostTouches += e.changedTouches.length;
}, { passive: true });
document.addEventListener('visibilitychange', () => {
  if (document.hidden && ghostCounting) ghostInterrupted = true;
});
onTap('ghost-start', () => {
  if ($('ghost-start').hidden) return;
  $('ghost-start').hidden = true;
  $('ghost-text').textContent = 'Hands off now. It starts in 3 seconds.';
  ghostTouches = 0;
  ghostInterrupted = false;
  setTimeout(() => {
    ghostCounting = true;
    const end = performance.now() + GHOST_MS;
    $('ghost-text').textContent = "Don't touch the screen.";
    const timer = setInterval(() => {
      const left = Math.ceil((end - performance.now()) / 1000);
      $('ghost-count').textContent = String(Math.max(left, 0));
      if (left > 0) return;
      clearInterval(timer);
      ghostCounting = false;
      finish();
    }, 200);
  }, 3000);
});

// --- Result ---
function summary(): string {
  const averages = rounds.map((r) => r.average);
  const mid = median(averages);
  const spread = (Math.max(...averages) - Math.min(...averages)) / mid;
  const perEvent = samples / Math.max(moveEvents, 1);
  const places = [...new Set(gridMissed)].join(', ');
  const typed = $<HTMLInputElement>('model').value.trim();
  return [
    'TOUCHSCREENTESTER PHONE CHECK',
    `Phone: ${typed}${modelCode && !typed.includes(modelCode) ? ` (${modelCode})` : ''}`,
    `System: ${system}`,
    `Browser: ${browser}`,
    `Screen protector: ${$<HTMLSelectElement>('protector').value}`,
    `Screen replaced: ${$<HTMLSelectElement>('replaced').value}`,
    `Charging: ${chargingAtStart === null ? 'not reported' : chargingAtStart ? 'yes' : 'no'}`,
    '',
    ...rounds.map((r, i) => `Round ${i + 1}: average ${Math.round(r.average)} Hz, peak ${Math.round(r.peak)} Hz`),
    `Middle average: ${Math.round(mid)} Hz (spread ${Math.round(spread * 100)}%)`,
    `Screen refresh during test: ${refreshHz ? `${Math.round(refreshHz)} Hz` : 'not measured'}`,
    `Method: ${hasCoalesced ? 'Coalesced pointer events' : 'Dispatched events'}, ${perEvent.toFixed(2)} samples per event`,
    '',
    `Fingers: ${maxFingers} detected, ${used.value} used (browser reports at least ${navigator.maxTouchPoints})`,
    `Grid: ${gridTotal - gridMissed.length} of ${gridTotal} squares${places ? `, missed: ${places}` : ''}`,
    `Ghost touches: ${ghostTouches} in ${GHOST_MS / 1000} seconds${ghostInterrupted ? ' (interrupted)' : ''}`,
    `Date: ${new Date().toLocaleDateString('en-CA')}`,
  ].join('\n');
}

let text = '';
function finish() {
  text = summary();
  wakeLock?.release().catch(() => {});
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  $('result').textContent = text;
  const averages = rounds.map((r) => r.average);
  const uneven = (Math.max(...averages) - Math.min(...averages)) / median(averages) > SPREAD_LIMIT;
  $('retry-note').hidden = !uneven && !ghostInterrupted;
  $('retry-note').textContent = ghostInterrupted
    ? 'The page was left during the hands-off test. Please share this, then run the check again.'
    : 'The three circle rounds were quite different. Please share this, then run the check again.';
  show('result');
}

async function copy() {
  try {
    await navigator.clipboard.writeText(text);
    $('copied').textContent = 'Copied. Paste it into a chat.';
  } catch {
    getSelection()?.selectAllChildren($('result'));
    $('copied').textContent = 'Press and hold the selected text to copy it.';
  }
}
$('copy').addEventListener('click', copy);
$('share').addEventListener('click', async () => {
  if (!navigator.share) return copy();
  try {
    await navigator.share({ text });
  } catch (e) {
    if ((e as Error).name !== 'AbortError') copy();
  }
});
$('again').addEventListener('click', () => location.reload());

$('start').addEventListener('click', () => {
  const missing = [
    !$<HTMLInputElement>('model').value.trim() && 'the phone model',
    !$<HTMLSelectElement>('protector').value && 'the screen protector question',
    !$<HTMLSelectElement>('replaced').value && 'the replaced screen question',
  ].filter(Boolean);
  $('form-error').hidden = !missing.length;
  $('form-error').textContent = `Please fill in ${new Intl.ListFormat('en').format(missing as string[])}.`;
  if (missing.length) return;
  keepAwake();
  const begin = () => {
    startRound();
    measureRefresh();
  };
  // Full screen keeps system bars away from the tests. iPhones do not offer it.
  const full = document.documentElement.requestFullscreen?.({ navigationUI: 'hide' });
  if (full) full.then(() => setTimeout(begin, 400), begin);
  else begin();
});

if (!navigator.maxTouchPoints) {
  $('no-touch').hidden = false;
  $<HTMLButtonElement>('start').disabled = true;
}
readDevice();
readBattery();
