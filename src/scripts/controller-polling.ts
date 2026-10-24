// Controller polling rate test. The Gamepad API exposes a timestamp that changes whenever
// the browser receives new data from the controller. During a run the test reads it in a
// tight MessageChannel loop (faster than animation frames) and counts distinct timestamps
// per second. Browsers sample controllers on their own schedule, so the result is the rate
// the browser sees, which can be lower than the controller's real polling rate.

import { savePage, level } from './check-sheet';

const RUN_MS = 10_000;
const WINDOW_MS = 1000;
// Longer gaps mean the stick stopped moving.
const MAX_GAP_MS = 50;
const MIN_INTERVALS = 10;
const READING_EVERY_MS = 500;

const nameEl = document.getElementById('pad-name')!;
const dot = document.getElementById('pad-dot')!;
const statusEl = document.getElementById('pad-status')!;
const liveEl = document.getElementById('pad-live')!;
const averageEl = document.getElementById('pad-average')!;
const peakEl = document.getElementById('pad-peak')!;
const refreshEl = document.getElementById('pad-refresh')!;
const startBtn = document.getElementById('pad-start') as HTMLButtonElement;
const sticks = {
  left: document.querySelector<HTMLElement>('[data-stick="left"]')!,
  right: document.querySelector<HTMLElement>('[data-stick="right"]')!,
};

const supported = typeof navigator.getGamepads === 'function';
const run = {
  active: false,
  end: 0,
  lastStamp: -1,
  times: [] as number[],
  readings: [] as number[],
  peak: 0,
  lastReading: 0,
};
const frameTimes: number[] = [];
let padIndex: number | null = null;
const channel = new MessageChannel();

function currentPad(): Gamepad | null {
  if (!supported) return null;
  const pads = navigator.getGamepads();
  if (padIndex !== null && pads[padIndex]) return pads[padIndex];
  const found = Array.from(pads).find((p): p is Gamepad => !!p && p.connected);
  padIndex = found ? found.index : null;
  return found ?? null;
}

function windowRate(now: number): number {
  while (run.times.length && run.times[0] < now - WINDOW_MS) run.times.shift();
  let total = 0;
  let count = 0;
  for (let i = 1; i < run.times.length; i++) {
    const gap = run.times[i] - run.times[i - 1];
    if (gap > 0 && gap <= MAX_GAP_MS) {
      total += gap;
      count++;
    }
  }
  return count >= MIN_INTERVALS ? (count / total) * 1000 : 0;
}

// Sub-frame sampler: each message schedules the next, so the loop yields to the event
// loop between reads but isn't tied to the display refresh rate.
channel.port1.onmessage = () => {
  if (!run.active) return;
  const pad = currentPad();
  if (pad && pad.timestamp !== run.lastStamp) {
    run.lastStamp = pad.timestamp;
    run.times.push(pad.timestamp);
  }
  if (performance.now() >= run.end) finishRun();
  else channel.port2.postMessage(0);
};

function startRun() {
  Object.assign(run, { active: true, end: performance.now() + RUN_MS, lastStamp: -1, times: [], readings: [], peak: 0, lastReading: 0 });
  startBtn.disabled = true;
  startBtn.textContent = 'Measuring…';
  statusEl.textContent = 'Rotate a stick in fast circles now.';
  for (const el of [liveEl, averageEl, peakEl]) el.textContent = '--';
  channel.port2.postMessage(0);
}

function finishRun() {
  run.active = false;
  startBtn.disabled = padIndex === null;
  startBtn.textContent = 'Start 10s test';
  if (run.readings.length) {
    const avg = run.readings.reduce((a, b) => a + b, 0) / run.readings.length;
    statusEl.textContent = `Done: average ${Math.round(avg)} Hz, peak ${Math.round(run.peak)} Hz.`;
    savePage('info', `${Math.round(avg)} Hz`);
  } else {
    statusEl.textContent = 'No movement detected. Rotate a stick continuously during the run.';
  }
}

function placeStick(el: HTMLElement, x: number, y: number) {
  el.style.left = `${50 + x * 42}%`;
  el.style.top = `${50 + y * 42}%`;
}

function frame(ts: number) {
  frameTimes.push(ts);
  if (frameTimes.length > 120) frameTimes.shift();

  const pad = currentPad();
  if (pad) {
    placeStick(sticks.left, pad.axes[0] ?? 0, pad.axes[1] ?? 0);
    placeStick(sticks.right, pad.axes[2] ?? 0, pad.axes[3] ?? 0);
  }

  if (run.active) {
    const now = performance.now();
    const live = windowRate(now);
    if (live > 0 && now - run.lastReading >= READING_EVERY_MS) {
      run.lastReading = now;
      run.readings.push(live);
      run.peak = Math.max(run.peak, live);
    }
    liveEl.textContent = live > 0 ? `${Math.round(live)} Hz` : '--';
    level(live / 1000);
    if (run.readings.length) {
      averageEl.textContent = `${Math.round(run.readings.reduce((a, b) => a + b, 0) / run.readings.length)} Hz`;
      peakEl.textContent = `${Math.round(run.peak)} Hz`;
    }
  }

  if (frameTimes.length > 30) {
    const intervals = frameTimes.slice(1).map((t, i) => t - frameTimes[i]).sort((a, b) => a - b);
    refreshEl.textContent = `${Math.round(1000 / intervals[Math.floor(intervals.length / 2)])} Hz`;
  }
  requestAnimationFrame(frame);
}

function showPad(pad: Gamepad | null) {
  dot.hidden = !pad;
  nameEl.textContent = pad ? pad.id : 'No controller detected';
  if (!run.active) {
    startBtn.disabled = !pad;
    statusEl.textContent = pad ? 'Connected. Press Start, then rotate a stick.' : 'Connect a controller and press any button.';
  }
}

if (!supported) {
  statusEl.textContent = 'Your browser does not support the Gamepad API. Use an up-to-date Chrome, Edge, Firefox or Safari.';
} else {
  window.addEventListener('gamepadconnected', (e) => {
    padIndex = e.gamepad.index;
    showPad(e.gamepad);
  });
  window.addEventListener('gamepaddisconnected', (e) => {
    if (e.gamepad.index !== padIndex) return;
    padIndex = null;
    if (run.active) finishRun();
    showPad(currentPad());
  });
  // A controller connected before the page loaded appears after its first button press.
  showPad(currentPad());
}

startBtn.addEventListener('click', startRun);
requestAnimationFrame(frame);
