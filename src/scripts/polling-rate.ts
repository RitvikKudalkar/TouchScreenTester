// Mouse polling rate test: counts pointer reports per second while the mouse moves.
// Chrome and Edge fire `pointerrawupdate` for every report the OS delivers; other
// browsers fall back to `pointermove` plus `getCoalescedEvents()`. Both are listened
// to, and once raw updates arrive the pointermove path stands down.

import { savePage, level } from './check-sheet';

type Method = 'raw' | 'coalesced' | 'dispatched';

const WINDOW_MS = 1000;
// Gaps longer than this mean the mouse paused, so they aren't counted as intervals.
const MAX_GAP_MS = 50;
const MIN_INTERVALS = 10;
const READING_EVERY_MS = 500;
const HISTORY_LENGTH = 40;
const STANDARD_RATES = [125, 250, 500, 1000, 2000, 4000, 8000];
const METHOD_LABELS: Record<Method, string> = {
  raw: 'Raw pointer updates',
  coalesced: 'Coalesced pointer events',
  dispatched: 'Dispatched events (may be capped)',
};

const area = document.getElementById('polling-area')!;
const hint = document.getElementById('polling-hint')!;
const hintText = document.getElementById('polling-hint-text')!;
const liveEl = document.getElementById('polling-live')!;
const likelyEl = document.getElementById('polling-likely')!;
const averageEl = document.getElementById('polling-average')!;
const peakEl = document.getElementById('polling-peak')!;
const stabilityEl = document.getElementById('polling-stability')!;
const methodEl = document.getElementById('polling-method')!;
const statusEl = document.getElementById('polling-status')!;
const stopBtn = document.getElementById('polling-stop-btn') as HTMLButtonElement;
const resetBtn = document.getElementById('polling-reset-btn') as HTMLButtonElement;
const browserNote = document.getElementById('polling-browser-note')!;
const chart = document.getElementById('polling-chart') as HTMLCanvasElement;
const chartCtx = chart.getContext('2d');

const state = {
  running: true,
  method: 'dispatched' as Method,
  times: [] as number[],
  lastTime: 0,
  live: 0,
  readings: [] as number[],
  peak: 0,
  lastReading: 0,
  started: false,
};

// --- Browser notes ---
const ua = navigator.userAgent;
const isFirefox = /firefox|fxios/i.test(ua);
const isSafari = /safari/i.test(ua) && !/chrome|chromium|crios|edg|android/i.test(ua);
if (isFirefox) {
  browserNote.textContent = "You're using Firefox. It reports coalesced pointer events but not raw updates, so readings above 1000 Hz may come out low or uneven. For the most accurate result, use Chrome or Edge.";
  browserNote.hidden = false;
} else if (isSafari) {
  browserNote.textContent = "You're using Safari. Safari can limit pointer events to your display refresh rate (often 60 or 120 Hz), so a faster mouse may read low here. For the most accurate result, use Chrome or Edge.";
  browserNote.hidden = false;
}

// --- Sampling ---
function record(e: PointerEvent) {
  if (!state.running) return;
  if (e.type === 'pointerrawupdate') state.method = 'raw';
  else if (state.method === 'raw') return;
  if (e.pointerType === 'touch') {
    hintText.innerHTML = 'This test measures a mouse. For touchscreens, use the <a href="/touch-sampling-rate-test" class="text-primary underline pointer-events-auto">Touch Sampling Rate Test</a>.';
    hint.hidden = false;
    return;
  }
  const coalesced = e.getCoalescedEvents?.() ?? [];
  if (state.method === 'dispatched' && coalesced.length) state.method = 'coalesced';
  for (const ev of coalesced.length ? coalesced : [e]) {
    // Coalesced lists can repeat a timestamp; a zero interval isn't a real report.
    if (ev.timeStamp <= state.lastTime) continue;
    state.lastTime = ev.timeStamp;
    state.times.push(ev.timeStamp);
  }
  if (!state.started) {
    state.started = true;
    hint.hidden = true;
  }
}

area.addEventListener('pointermove', record);
if ('onpointerrawupdate' in window) area.addEventListener('pointerrawupdate' as 'pointermove', record);

function windowRate(now: number): number {
  const cutoff = now - WINDOW_MS;
  while (state.times.length && state.times[0] < cutoff) state.times.shift();
  let total = 0;
  let count = 0;
  for (let i = 1; i < state.times.length; i++) {
    const gap = state.times[i] - state.times[i - 1];
    if (gap <= MAX_GAP_MS) {
      total += gap;
      count++;
    }
  }
  return count >= MIN_INTERVALS && total > 0 ? (count / total) * 1000 : 0;
}

function likelyRate(hz: number): number | null {
  // Browsers and OS scheduling lose a few reports, so readings sit a little under the true rate.
  return STANDARD_RATES.find(rate => hz >= rate * 0.8 && hz <= rate * 1.15) ?? null;
}

function mean(values: number[]): number {
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function stdDev(values: number[]): number {
  if (values.length < 2) return 0;
  const m = mean(values);
  return Math.sqrt(values.reduce((sum, v) => sum + (v - m) ** 2, 0) / (values.length - 1));
}

function render() {
  methodEl.textContent = state.started ? `Method: ${METHOD_LABELS[state.method]}` : 'Method: waiting for movement';
  if (!state.started) return;
  if (state.running) {
    liveEl.textContent = state.live > 0 ? `${Math.round(state.live)} Hz` : '--';
    const likely = state.live > 0 ? likelyRate(state.live) : null;
    likelyEl.textContent = likely ? `Likely ${likely} Hz` : 'Keep moving';
  }
  if (state.readings.length) {
    averageEl.textContent = `${Math.round(mean(state.readings))} Hz`;
    peakEl.textContent = `${Math.round(state.peak)} Hz`;
    stabilityEl.textContent = state.readings.length > 1 ? `±${Math.round(stdDev(state.readings))}` : '--';
    savePage('info', `${Math.round(mean(state.readings))} Hz`);
  }
  level(state.running ? state.live / 1000 : 0);
}

function drawChart() {
  if (!chartCtx) return;
  const dpr = window.devicePixelRatio || 1;
  const width = chart.clientWidth;
  const height = chart.clientHeight;
  if (chart.width !== Math.round(width * dpr) || chart.height !== Math.round(height * dpr)) {
    chart.width = Math.round(width * dpr);
    chart.height = Math.round(height * dpr);
  }
  chartCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  chartCtx.clearRect(0, 0, width, height);

  const styles = getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue('--color-accent').trim() || '#0070f3';
  const hairline = styles.getPropertyValue('--color-hairline').trim() || '#ebebeb';
  const mute = styles.getPropertyValue('--color-mute').trim() || '#888888';

  const history = state.readings.slice(-HISTORY_LENGTH);
  const top = Math.max(1000, ...history) * 1.1;
  const y = (hz: number) => height - (hz / top) * height;

  chartCtx.font = '500 11px Chillax, system-ui, sans-serif';
  chartCtx.lineWidth = 1;
  for (const rate of STANDARD_RATES) {
    if (rate > top) break;
    const ly = Math.round(y(rate)) + 0.5;
    chartCtx.strokeStyle = hairline;
    chartCtx.beginPath();
    chartCtx.moveTo(0, ly);
    chartCtx.lineTo(width, ly);
    chartCtx.stroke();
    chartCtx.fillStyle = mute;
    chartCtx.fillText(String(rate), 2, ly - 3);
  }

  const slot = width / HISTORY_LENGTH;
  chartCtx.fillStyle = accent;
  history.forEach((hz, i) => {
    const x = width - (history.length - i) * slot;
    chartCtx.fillRect(x + 1, y(hz), Math.max(1, slot - 2), height - y(hz));
  });
}

function tick() {
  const now = performance.now();
  if (state.running) {
    state.live = windowRate(now);
    if (state.live > 0 && now - state.lastReading >= READING_EVERY_MS) {
      state.lastReading = now;
      state.readings.push(state.live);
      state.peak = Math.max(state.peak, state.live);
    }
  }
  render();
  drawChart();
}

window.setInterval(tick, 100);
window.addEventListener('resize', drawChart);
tick();

// --- Controls ---
stopBtn.addEventListener('click', () => {
  state.running = !state.running;
  stopBtn.textContent = state.running ? 'Stop' : 'Resume';
  if (state.running) {
    state.times = [];
    statusEl.textContent = 'Measuring resumed.';
  } else {
    const avg = state.readings.length ? Math.round(mean(state.readings)) : 0;
    statusEl.textContent = avg ? `Stopped. Average ${avg} Hz, peak ${Math.round(state.peak)} Hz.` : 'Stopped.';
  }
});

resetBtn.addEventListener('click', () => {
  Object.assign(state, { running: true, method: 'dispatched', times: [], lastTime: 0, live: 0, readings: [], peak: 0, lastReading: 0, started: false });
  stopBtn.textContent = 'Stop';
  for (const el of [liveEl, averageEl, peakEl, stabilityEl]) el.textContent = '--';
  likelyEl.textContent = 'Move the mouse';
  hintText.textContent = 'Move your mouse in fast, continuous circles inside this box';
  hint.hidden = false;
  statusEl.textContent = 'Results cleared.';
});
