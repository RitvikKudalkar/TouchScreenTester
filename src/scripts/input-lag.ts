// Input lag test, in two parts.
// 1. Input-to-frame delay: the time from the input event's timestamp to the start of the
//    next animation frame that shows the response. Your monitor then needs at least part of
//    a refresh to display it, plus its own processing and pixel response time, which a
//    browser can't see. So this is the browser's share of the lag, not the full total.
// 2. Reaction time: the panel turns green after a random wait and the time to your click
//    is measured. It includes your reaction and the whole system's lag.

import { savePage, level } from './check-sheet';

const FRAME_SAMPLES_SHOWN = 20;
const REACT_ROUNDS = 5;
const WAIT_MIN_MS = 1500;
const WAIT_MAX_MS = 4000;
const FLASH_MS = 80;

const $ = (id: string) => document.getElementById(id)!;
const framePanel = $('lag-frame-panel');
const frameBig = $('lag-frame-big');
const frameHint = $('lag-frame-hint');
const frameAvg = $('lag-frame-avg');
const frameMin = $('lag-frame-min');
const frameCount = $('lag-frame-count');
const frameResult = $('lag-frame-result');
const reactPanel = $('lag-react-panel');
const reactBig = $('lag-react-big');
const reactHint = $('lag-react-hint');
const reactAvg = $('lag-react-avg');
const reactMin = $('lag-react-min');
const reactRound = $('lag-react-round');
const reactResult = $('lag-react-result');

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const ms = (v: number) => `${Math.round(v)} ms`;

// --- Refresh rate (median frame interval) ---
const frameTimes: number[] = [];
let frameInterval = 0;
function trackFrames(ts: number) {
  frameTimes.push(ts);
  if (frameTimes.length > 121) frameTimes.shift();
  if (frameTimes.length > 30) {
    const intervals = frameTimes.slice(1).map((t, i) => t - frameTimes[i]).sort((a, b) => a - b);
    frameInterval = intervals[Math.floor(intervals.length / 2)];
  }
  requestAnimationFrame(trackFrames);
}
requestAnimationFrame(trackFrames);

// --- 1. Input-to-frame delay ---
const delays: number[] = [];
let flashTimer = 0;

function onFrameInput(e: Event) {
  const inputTime = e.timeStamp;
  framePanel.dataset.state = 'flash';
  requestAnimationFrame((frameStart) => {
    // A frame can start before a late event is handled; those land in the next frame.
    const delay = frameStart - inputTime;
    if (delay < 0 || delay > 500) return;
    delays.push(delay);
    const recent = delays.slice(-FRAME_SAMPLES_SHOWN);
    frameBig.textContent = ms(delay);
    frameHint.textContent = 'Input → next frame';
    frameAvg.textContent = ms(mean(recent));
    frameMin.textContent = ms(Math.min(...recent));
    frameCount.textContent = String(delays.length);
    level(delay / 50);
    if (frameInterval) {
      const hz = Math.round(1000 / frameInterval);
      frameResult.textContent = `Display refresh about ${hz} Hz. On screen after roughly ${ms(mean(recent) + frameInterval)}, plus your monitor's own processing.`;
    }
  });
  window.clearTimeout(flashTimer);
  flashTimer = window.setTimeout(() => (framePanel.dataset.state = 'idle'), FLASH_MS);
}

framePanel.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  onFrameInput(e);
});
framePanel.addEventListener('keydown', (e) => {
  if (e.repeat || e.key === 'Tab') return;
  e.preventDefault();
  onFrameInput(e);
});

// --- 2. Reaction time ---
type ReactState = 'idle' | 'wait' | 'go' | 'done';
let reactState: ReactState = 'idle';
let greenAt = 0;
let waitTimer = 0;
let times: number[] = [];

function setReact(state: ReactState, big: string, hint: string) {
  reactState = state;
  reactPanel.dataset.state = state === 'wait' || state === 'go' ? state : 'idle';
  reactBig.textContent = big;
  reactHint.textContent = hint;
}

function renderReact() {
  reactRound.textContent = `${times.length}/${REACT_ROUNDS}`;
  reactAvg.textContent = times.length ? ms(mean(times)) : '--';
  reactMin.textContent = times.length ? ms(Math.min(...times)) : '--';
}

function startRound() {
  setReact('wait', 'Wait…', 'Click when it turns green');
  const wait = WAIT_MIN_MS + Math.random() * (WAIT_MAX_MS - WAIT_MIN_MS);
  waitTimer = window.setTimeout(() => {
    requestAnimationFrame((frameStart) => {
      setReact('go', 'Click!', 'Now');
      // The green frame is being drawn now; this is the best estimate of when it appears.
      greenAt = frameStart;
    });
  }, wait);
}

function onReactInput(e: Event) {
  switch (reactState) {
    case 'idle':
    case 'done':
      if (reactState === 'done') times = [];
      renderReact();
      startRound();
      break;
    case 'wait':
      window.clearTimeout(waitTimer);
      setReact('idle', 'Too soon', 'Wait for green. Click to retry this round');
      break;
    case 'go': {
      const time = e.timeStamp - greenAt;
      times.push(time);
      renderReact();
      if (times.length >= REACT_ROUNDS) {
        setReact('done', ms(mean(times)), 'Average. Click to start again');
        reactResult.textContent = `Average ${ms(mean(times))}, best ${ms(Math.min(...times))}. Most people score 200 to 280 ms.`;
        savePage('info', `${ms(mean(times))} reaction`);
      } else {
        setReact('idle', ms(time), 'Click for the next round');
      }
      break;
    }
  }
}

reactPanel.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  onReactInput(e);
});
reactPanel.addEventListener('keydown', (e) => {
  if (e.repeat || (e.key !== ' ' && e.key !== 'Enter')) return;
  e.preventDefault();
  onReactInput(e);
});
