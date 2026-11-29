// Touch testing logic
import { save, level, type Verdict } from './check-sheet';

type TestMode = 'basic' | 'multi' | 'deadzone' | 'trail' | 'accuracy' | 'sampling' | 'ghost';
type DeadzoneDensity = 'coarse' | 'fine' | 'max';
interface Contact { width: number; height: number; pressure: number }
interface ResultSection { title: string; rows: [string, string][]; empty: string }

const MODE_DETAILS: Record<TestMode, string> = {
  basic: 'Touch anywhere to test responsiveness.',
  multi: 'Use multiple fingers to test multi-touch.',
  deadzone: 'Swipe across the screen to find dead zones.',
  trail: 'Draw to test touch tracking.',
  accuracy: 'Tap the targets to test accuracy.',
  sampling: 'Move one finger in fast circles to measure the touch sampling rate.',
  ghost: 'Press Start, then keep your hands off the screen until the timer ends.',
};

// [cells along the long side, cells along the short side]
const DEADZONE_DENSITIES: Record<DeadzoneDensity, [number, number]> = {
  coarse: [6, 4],
  fine: [12, 8],
  max: [18, 12],
};
// Each mode's results go on the check sheet under its own test page, wherever it was run.
const MODE_PAGES: Record<TestMode, string> = {
  basic: '/touch-screen-test',
  multi: '/multi-touch-test',
  deadzone: '/touch-screen-dead-zone-test',
  trail: '/touch-screen-sensitivity-test',
  accuracy: '/touch-screen-accuracy-test',
  sampling: '/touch-sampling-rate-test',
  ghost: '/ghost-touch-test',
};
const lastSaved = new Map<TestMode, string>();
function record(mode: TestMode, verdict: Verdict, summary: string) {
  if (lastSaved.get(mode) === verdict + summary) return;
  lastSaved.set(mode, verdict + summary);
  save(MODE_PAGES[mode], verdict, summary);
}

const MODE_LABELS: Record<TestMode, string> = {
  basic: 'Basic',
  multi: 'Multi-Touch',
  deadzone: 'Dead Zone',
  trail: 'Sensitivity',
  accuracy: 'Accuracy',
  sampling: 'Sampling Rate',
  ghost: 'Ghost Touch',
};

// Shown in the middle of the test area until the first touch.
const MODE_HINTS: Partial<Record<TestMode, string>> = {
  basic: 'Touch anywhere on the surface',
  multi: 'Place several fingers on the surface at once',
  deadzone: 'Swipe across every cell until the whole grid lights up',
  trail: 'Draw lines, circles and spirals',
  sampling: 'Draw fast circles with one finger',
};

// One color per finger, so multi-touch points and trails are easy to tell apart.
const FINGER_COLORS = ['#0070f3', '#7928ca', '#ff0080', '#00b8a9', '#f5a623', '#eb367f', '#3291ff', '#ff4d4d', '#8a63d2', '#29bc9b'];
// The exported screenshot always uses the light palette so it reads well when shared.
const SHOT_COLORS = {
  paper: '#ffffff',
  ink: '#0a0a0a',
  muted: '#555555',
  grid: '#e3e3e3',
  pass: '#c3edce',
  passStrong: '#1f6b3a',
  fail: '#f8c7c9',
  failStrong: '#a3262e',
};
const ACCURACY_HIT_RADIUS = 40;
const SAMPLING_WINDOW_MS = 500;
const GHOST_COUNTDOWN_MS = 3000;
const GHOST_DURATION_MS = 30000;

const testerContainer = document.getElementById('tester-container')!;
let currentMode = (testerContainer.dataset.initialMode as TestMode) || 'basic';

// DOM Elements
const testArea = document.getElementById('test-area')!;
const touchPointsContainer = document.getElementById('touch-points')!;
const testStatus = document.getElementById('test-status')!;
const testDetails = document.getElementById('test-details')!;
const trailCanvas = document.getElementById('trail-canvas') as HTMLCanvasElement;
const ctx = trailCanvas.getContext('2d');
const deadzoneGrid = document.getElementById('deadzone-grid')!;
const accuracyTarget = document.getElementById('accuracy-target')!;
const ghostMarkers = document.getElementById('ghost-markers')!;
const deadzoneControls = document.getElementById('deadzone-controls');
const deadzoneDensitySelect = document.getElementById('deadzone-density') as HTMLSelectElement | null;
const ghostControls = document.getElementById('ghost-controls');
const ghostStartBtn = document.getElementById('ghost-start-btn');
const modeButtons = document.querySelectorAll<HTMLButtonElement>('[data-mode]');
const modeName = document.getElementById('test-mode-name');
const testHint = document.getElementById('test-hint');
const testHintText = document.getElementById('test-hint-text');
const testHintCount = document.getElementById('test-hint-count');
const testHintIcon = document.getElementById('test-hint-icon');

/** Shows the centered hint; with `count`, a large number replaces the tap icon. */
function showHint(text: string, count?: string) {
  if (!testHint) return;
  testHint.hidden = false;
  if (testHintText) testHintText.textContent = text;
  if (testHintCount) {
    testHintCount.hidden = count === undefined;
    testHintCount.textContent = count ?? '';
  }
  if (testHintIcon) testHintIcon.hidden = count !== undefined;
}

function hideHint() {
  if (testHint) testHint.hidden = true;
}

/** Buttons inside the test area (Start, Done) carry data-control and never count as test input. */
function isControl(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest('[data-control]') !== null;
}

// Pages with a mode switcher accept ?mode=sampling etc., so guides can link straight to a mode.
const requestedMode = new URLSearchParams(location.search).get('mode');
if (modeButtons.length && requestedMode && requestedMode in MODE_DETAILS) {
  currentMode = requestedMode as TestMode;
}

function setStatus(status: string, details?: string, success = false) {
  testStatus.textContent = status;
  testStatus.classList.toggle('text-success', success);
  if (details !== undefined) testDetails.textContent = details;
}

// --- Trail canvas ---
// Sized in device pixels so lines stay sharp on high-DPI screens.
let canvasCssWidth = 0;
let canvasCssHeight = 0;

function applyTrailStyle() {
  if (!ctx) return;
  ctx.shadowBlur = 8;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

function resizeCanvas() {
  const width = testArea.clientWidth;
  const height = testArea.clientHeight;
  if (!width || !height || (width === canvasCssWidth && height === canvasCssHeight)) return;

  // Resizing a canvas clears it, so keep a copy of the current drawing.
  let snapshot: HTMLCanvasElement | null = null;
  if (canvasCssWidth && canvasCssHeight) {
    snapshot = document.createElement('canvas');
    snapshot.width = trailCanvas.width;
    snapshot.height = trailCanvas.height;
    snapshot.getContext('2d')?.drawImage(trailCanvas, 0, 0);
  }

  const dpr = window.devicePixelRatio || 1;
  trailCanvas.width = Math.round(width * dpr);
  trailCanvas.height = Math.round(height * dpr);
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    applyTrailStyle();
    if (snapshot) ctx.drawImage(snapshot, 0, 0, canvasCssWidth, canvasCssHeight);
  }
  canvasCssWidth = width;
  canvasCssHeight = height;
}
new ResizeObserver(() => {
  resizeCanvas();
  // Entering or leaving full screen changes the area's shape. A run that hasn't
  // started yet is laid out again so the grid and targets fit the new size.
  if (currentMode === 'deadzone' && testedCells === 0) setupDeadZone();
  if (currentMode === 'accuracy' && accuracyStats.taps === 0) spawnAccuracyTarget();
}).observe(testArea);
resizeCanvas();

function clearTrail() {
  if (ctx) ctx.clearRect(0, 0, canvasCssWidth, canvasCssHeight);
}

// --- Session state ---
const activeTouches = new Map<number, HTMLDivElement>();
const trailPoints = new Map<number, { x: number; y: number; color: string }>();

// Where touches landed this run, as fractions of the test area, so the
// screenshot can draw them after the on-screen dots have faded.
interface Mark { x: number; y: number; color: string }
const MAX_MARKS = 400;
const tapMarks: Mark[] = [];
const ghostPoints: Mark[] = [];
function addMark(list: Mark[], x: number, y: number, color: string) {
  list.push({ x: x / Math.max(testArea.clientWidth, 1), y: y / Math.max(testArea.clientHeight, 1), color });
  if (list.length > MAX_MARKS) list.shift();
}
// The screenshot taken when the user taps Done, while the area is still full screen.
let shotCache: HTMLCanvasElement | null = null;

function nextFingerColor(): string {
  return FINGER_COLORS[Math.max(activeTouches.size, trailPoints.size) % FINGER_COLORS.length];
}
let sessionMaxTouches = 0; // Real touch input only, across every mode this session.
let runMaxTouches = 0; // Resets each time the multi-touch mode is entered.
let lastContact: Contact | null = null;
const contactStats = { samples: 0, maxWidth: 0, maxHeight: 0, maxPressure: 0 };

function recordContact(contact: Contact) {
  if (contact.width <= 1 && contact.height <= 1 && contact.pressure <= 0) return;
  lastContact = contact;
  contactStats.samples++;
  contactStats.maxWidth = Math.max(contactStats.maxWidth, contact.width);
  contactStats.maxHeight = Math.max(contactStats.maxHeight, contact.height);
  contactStats.maxPressure = Math.max(contactStats.maxPressure, contact.pressure);
}

function describeContact(contact: Contact | null): string {
  if (!contact) return 'Contact size and pressure not reported.';
  const size = contact.width > 1 ? `Contact ${Math.round(contact.width)}×${Math.round(contact.height)}px` : 'Contact size n/a';
  const pressure = contact.pressure > 0 ? `Pressure ${contact.pressure.toFixed(2)}` : 'Pressure n/a';
  return `${size} · ${pressure}`;
}

// --- Mode Switching ---
function setMode(mode: TestMode) {
  if (currentMode === 'ghost' && mode !== 'ghost') stopGhostMonitor();
  currentMode = mode;
  clearTouches();
  tapMarks.length = 0;
  shotCache = null;

  trailCanvas.hidden = mode !== 'trail';
  deadzoneGrid.hidden = mode !== 'deadzone';
  accuracyTarget.hidden = mode !== 'accuracy';
  ghostMarkers.hidden = mode !== 'ghost';
  if (deadzoneControls) deadzoneControls.hidden = mode !== 'deadzone';
  if (ghostControls) ghostControls.hidden = mode !== 'ghost';
  modeButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.mode === mode)));

  setStatus('Ready', MODE_DETAILS[mode]);
  if (modeName) modeName.textContent = MODE_LABELS[mode];
  const hint = MODE_HINTS[mode];
  if (hint) showHint(hint);
  else hideHint();

  if (mode === 'multi') {
    runMaxTouches = 0;
  } else if (mode === 'deadzone') {
    setupDeadZone();
  } else if (mode === 'trail') {
    clearTrail();
  } else if (mode === 'accuracy') {
    resetAccuracyStats();
    spawnAccuracyTarget();
  } else if (mode === 'sampling') {
    endSamplingStroke();
  } else if (mode === 'ghost') {
    renderGhostIdle();
  }
}

function clearTouches() {
  activeTouches.forEach(el => el.remove());
  activeTouches.clear();
  trailPoints.clear();
}

modeButtons.forEach(btn => {
  btn.addEventListener('click', () => setMode(btn.dataset.mode as TestMode));
});

// --- Dead Zone ---
let deadzoneDensity: DeadzoneDensity = (deadzoneDensitySelect?.value as DeadzoneDensity) || 'coarse';
let deadzoneCols = 0;
let deadzoneRows = 0;
let deadzoneAspect = 1;
let deadzoneTested: boolean[] = [];
let testedCells = 0;

function setupDeadZone() {
  const [long, short] = DEADZONE_DENSITIES[deadzoneDensity];
  // The layout is fixed here, so rotating the device mid-test can't desync touches from cells.
  const portrait = testArea.clientHeight > testArea.clientWidth;
  deadzoneCols = portrait ? short : long;
  deadzoneRows = portrait ? long : short;
  deadzoneAspect = testArea.clientWidth / Math.max(testArea.clientHeight, 1);
  deadzoneTested = new Array(deadzoneCols * deadzoneRows).fill(false);
  testedCells = 0;

  deadzoneGrid.style.gridTemplateColumns = `repeat(${deadzoneCols}, minmax(0, 1fr))`;
  deadzoneGrid.style.gridTemplateRows = `repeat(${deadzoneRows}, minmax(0, 1fr))`;
  deadzoneGrid.replaceChildren(...deadzoneTested.map(() => {
    const cell = document.createElement('div');
    cell.className = 'border border-surface-2 transition-colors duration-200';
    return cell;
  }));
  updateDeadzoneStatus();
}

function updateDeadzoneStatus() {
  const total = deadzoneTested.length;
  if (total) level(testedCells / total);
  if (testedCells === total) {
    setStatus('Screen test complete! ✓', undefined, true); // taste-skill-ignore: text check mark
    if (total) record('deadzone', 'pass', `All ${total} cells`);
    // Every cell responded: nothing left to do, so wrap up on the user's behalf.
    if (total && isFullscreen()) window.setTimeout(() => { if (isFullscreen()) finishTest(); }, 700);
  } else {
    setStatus(`${testedCells} / ${total} areas tested`);
  }
}

function markDeadzone(x: number, y: number) {
  const col = Math.floor(x / (deadzoneGrid.clientWidth / deadzoneCols));
  const row = Math.floor(y / (deadzoneGrid.clientHeight / deadzoneRows));
  if (col < 0 || col >= deadzoneCols || row < 0 || row >= deadzoneRows) return;

  const index = row * deadzoneCols + col;
  if (deadzoneTested[index]) return;
  deadzoneTested[index] = true;
  deadzoneGrid.children[index]?.classList.add('cell-hit');
  testedCells++;
  updateDeadzoneStatus();
}

deadzoneDensitySelect?.addEventListener('change', () => {
  deadzoneDensity = deadzoneDensitySelect.value as DeadzoneDensity;
  if (currentMode === 'deadzone') setupDeadZone();
});

// --- Accuracy Test ---
let accuracyStartTime = 0;
let targetX = 0;
let targetY = 0;

let accuracyStats = {
  taps: 0,
  hits: 0,
  totalDistance: 0,
  totalTime: 0
};

function resetAccuracyStats() {
  accuracyStats = { taps: 0, hits: 0, totalDistance: 0, totalTime: 0 };
}

function spawnAccuracyTarget() {
  const padding = 40; // keep away from edges
  const top = 80; // and clear of the Done button in full screen
  targetX = padding + Math.random() * (testArea.clientWidth - padding * 2);
  targetY = top + Math.random() * Math.max(testArea.clientHeight - top - padding, 0);

  accuracyTarget.style.left = `${targetX}px`;
  accuracyTarget.style.top = `${targetY}px`;
  accuracyStartTime = performance.now();
}

function handleAccuracyTap(x: number, y: number) {
  accuracyStats.taps++;
  const dist = Math.hypot(x - targetX, y - targetY);
  const time = Math.round(performance.now() - accuracyStartTime);
  addMark(tapMarks, x, y, dist < ACCURACY_HIT_RADIUS ? SHOT_COLORS.passStrong : SHOT_COLORS.failStrong);

  if (dist < ACCURACY_HIT_RADIUS) {
    accuracyStats.hits++;
    accuracyStats.totalDistance += dist;
    accuracyStats.totalTime += time;

    const avgDist = (accuracyStats.totalDistance / accuracyStats.hits).toFixed(1);
    const avgTime = Math.round(accuracyStats.totalTime / accuracyStats.hits);
    const acc = Math.round((accuracyStats.hits / accuracyStats.taps) * 100);

    setStatus(`Hit! (Accuracy: ${acc}%)`, `Last: ${Math.round(dist)}px, ${time}ms | Avg: ${avgDist}px, ${avgTime}ms`);
    level(acc / 100);
    if (accuracyStats.taps >= 5) record('accuracy', 'info', `${acc}% on target`);
    spawnAccuracyTarget();
  } else {
    const acc = Math.round((accuracyStats.hits / accuracyStats.taps) * 100);
    setStatus(`Miss! (Accuracy: ${acc}%)`, `Distance: ${Math.round(dist)}px | Try tapping closer to the center.`);
  }
}

// --- Sampling Rate ---
// Uses coalesced pointer events where available: they carry every sample the hardware
// reported, not just the ones the browser dispatched once per frame.
const sampling = {
  windowTimes: [] as number[],
  strokeStart: 0,
  strokeLast: 0,
  strokeCount: 0,
  totalIntervals: 0,
  totalSpan: 0,
  current: 0,
  peak: 0,
  coalesced: false,
  lastRender: 0,
};

function recordSample(time: number) {
  // Coalesced lists can repeat the dispatched event's timestamp.
  if (sampling.strokeCount > 0 && time <= sampling.strokeLast) return;
  if (sampling.strokeCount === 0) sampling.strokeStart = time;
  sampling.strokeLast = time;
  sampling.strokeCount++;

  const recent = sampling.windowTimes;
  recent.push(time);
  while (time - recent[0] > SAMPLING_WINDOW_MS) recent.shift();
  if (recent.length > 1 && time - recent[0] >= 100) {
    sampling.current = ((recent.length - 1) / (time - recent[0])) * 1000;
    sampling.peak = Math.max(sampling.peak, sampling.current);
  }
}

function samplingAverage(): number {
  const intervals = sampling.totalIntervals + Math.max(sampling.strokeCount - 1, 0);
  const span = sampling.totalSpan + (sampling.strokeCount > 1 ? sampling.strokeLast - sampling.strokeStart : 0);
  return span > 0 ? (intervals / span) * 1000 : 0;
}

function endSamplingStroke() {
  if (sampling.strokeCount > 1) {
    sampling.totalIntervals += sampling.strokeCount - 1;
    sampling.totalSpan += sampling.strokeLast - sampling.strokeStart;
    const average = samplingAverage();
    if (average > 0) record('sampling', 'info', `${Math.round(average)} Hz`);
  }
  sampling.strokeCount = 0;
  sampling.windowTimes = [];
  sampling.current = 0;
}

function renderSampling() {
  const note = sampling.coalesced ? '' : ' · Your browser may cap this at the display refresh rate';
  setStatus(
    sampling.current > 0 ? `${Math.round(sampling.current)} Hz` : 'Keep moving…',
    `Peak ${Math.round(sampling.peak)} Hz · Average ${Math.round(samplingAverage())} Hz${note}`
  );
}

testArea.addEventListener('pointermove', (e) => {
  if (currentMode !== 'sampling' || !e.isPrimary || e.buttons === 0 || isControl(e.target)) return;
  const coalesced = e.getCoalescedEvents?.() ?? [];
  if (coalesced.length) sampling.coalesced = true;
  for (const ev of coalesced.length ? coalesced : [e]) recordSample(ev.timeStamp);

  const now = performance.now();
  if (now - sampling.lastRender > 100) {
    sampling.lastRender = now;
    renderSampling();
  }
});

for (const type of ['pointerup', 'pointercancel'] as const) {
  testArea.addEventListener(type, (e) => {
    if (currentMode !== 'sampling' || !e.isPrimary) return;
    endSamplingStroke();
    if (sampling.totalSpan > 0) renderSampling();
  });
}

// --- Ghost Touch Monitor ---
type GhostState = 'idle' | 'countdown' | 'monitoring' | 'done';
// Ghost touches come from the touch sensor, so mouse clicks are never counted as phantoms.
const hasTouchscreen = navigator.maxTouchPoints > 0;
const NO_TOUCHSCREEN_NOTE = "No touchscreen detected. Ghost touches only come from a touchscreen, so mouse clicks aren't counted.";
const ghost = {
  state: 'idle' as GhostState,
  touches: 0,
  ignoredClicks: 0,
  monitorStart: 0,
  monitorEnd: 0,
  timer: 0,
  lastResult: null as number | null,
};

function renderGhostIdle() {
  if (ghostStartBtn) ghostStartBtn.textContent = `Start ${GHOST_DURATION_MS / 1000}s Monitor`;
  showHint(hasTouchscreen ? 'Press Start, then keep your hands off the screen' : 'No touchscreen detected on this device');
  if (ghost.lastResult === null) setStatus('Ready', hasTouchscreen ? MODE_DETAILS.ghost : NO_TOUCHSCREEN_NOTE);
}

function startGhostMonitor() {
  stopGhostMonitor();
  ghostMarkers.replaceChildren();
  ghostPoints.length = 0;
  ghost.touches = 0;
  ghost.ignoredClicks = 0;
  ghost.state = 'countdown';
  ghost.monitorStart = performance.now() + GHOST_COUNTDOWN_MS;
  ghost.monitorEnd = ghost.monitorStart + GHOST_DURATION_MS;
  ghost.timer = window.setInterval(tickGhost, 200);
  if (ghostStartBtn) ghostStartBtn.textContent = 'Stop Monitor';
  tickGhost();
}

function tickGhost() {
  const now = performance.now();
  if (ghost.state === 'countdown') {
    if (now < ghost.monitorStart) {
      showHint('Hands off the screen', String(Math.ceil((ghost.monitorStart - now) / 1000)));
      setStatus(`Hands off the screen… ${Math.ceil((ghost.monitorStart - now) / 1000)}`, 'Monitoring starts when the countdown ends.');
      return;
    }
    ghost.state = 'monitoring';
  }
  if (ghost.state !== 'monitoring') return;
  if (now >= ghost.monitorEnd) {
    finishGhostMonitor();
    return;
  }
  const label = ghost.touches === 1 ? 'phantom touch' : 'phantom touches';
  showHint('seconds left · keep your hands off', String(Math.ceil((ghost.monitorEnd - now) / 1000)));
  const timeLeft = `Monitoring… ${Math.ceil((ghost.monitorEnd - now) / 1000)}s left.`;
  const note = ghost.ignoredClicks > 0
    ? ` Mouse clicks aren't counted (${ghost.ignoredClicks} ignored).`
    : " Don't touch the screen.";
  setStatus(`${ghost.touches} ${label}`, timeLeft + note);
}

function finishGhostMonitor() {
  window.clearInterval(ghost.timer);
  ghost.state = 'done';
  ghost.lastResult = ghost.touches;
  hideHint();
  if (ghostStartBtn) ghostStartBtn.textContent = 'Run Again';
  if (ghost.touches === 0 && !hasTouchscreen) {
    setStatus('No touchscreen to monitor', NO_TOUCHSCREEN_NOTE);
  } else if (ghost.touches === 0) {
    setStatus('No phantom touches detected ✓', // taste-skill-ignore: text check mark
       `The screen stayed quiet for ${GHOST_DURATION_MS / 1000} seconds.`, true);
    record('ghost', 'pass', 'No phantom taps');
  } else {
    const label = ghost.touches === 1 ? 'phantom touch' : 'phantom touches';
    setStatus(`${ghost.touches} ${label} detected`, 'Red dots mark where they landed inside the test area. Unplug the charger and test again.');
    record('ghost', 'fail', `${ghost.touches} ${label}`);
  }
}

function stopGhostMonitor() {
  window.clearInterval(ghost.timer);
  if (ghost.state === 'countdown' || ghost.state === 'monitoring') {
    ghost.state = 'idle';
    renderGhostIdle();
    setStatus('Monitor stopped', MODE_DETAILS.ghost);
  }
}

ghostStartBtn?.addEventListener('click', () => {
  if (ghost.state === 'countdown' || ghost.state === 'monitoring') {
    stopGhostMonitor();
  } else {
    startGhostMonitor();
  }
});

// Phantom touches can land anywhere on the page, so listen on the whole document.
document.addEventListener('pointerdown', (e) => {
  if (ghost.state !== 'monitoring') return;
  // Pressing the Stop button is deliberate, not a phantom touch.
  if (ghostControls?.contains(e.target as Node) || isControl(e.target)) return;
  if (e.pointerType === 'mouse') {
    ghost.ignoredClicks++;
    tickGhost();
    return;
  }
  ghost.touches++;

  const rect = testArea.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  if (x >= 0 && y >= 0 && x <= rect.width && y <= rect.height) {
    // Placed in percent so markers stay put when full screen changes the area's size.
    const marker = document.createElement('div');
    marker.className = 'ghost-marker';
    marker.style.left = `${(x / rect.width) * 100}%`;
    marker.style.top = `${(y / rect.height) * 100}%`;
    ghostMarkers.appendChild(marker);
    addMark(ghostPoints, x, y, SHOT_COLORS.failStrong);
  }
  tickGhost();
}, { capture: true });

// --- Event Handling ---
function handleStart(id: number, x: number, y: number, contact?: Contact) {
  if (contact) recordContact(contact);
  if (currentMode !== 'ghost') hideHint();
  shotCache = null; // more input after Done: the screenshot is drawn fresh

  if (currentMode === 'accuracy') {
    handleAccuracyTap(x, y);
  } else if (currentMode === 'deadzone') {
    markDeadzone(x, y);
  } else if (currentMode === 'trail') {
    record('trail', 'info', 'Tracking drawn');
    const color = nextFingerColor();
    trailPoints.set(id, { x, y, color });
    if (ctx) {
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (currentMode === 'basic' || currentMode === 'multi') {
    const color = nextFingerColor();
    addMark(tapMarks, x, y, color);
    const el = document.createElement('div');
    el.className = 'touch-dot';
    el.style.setProperty('--dot', color);

    const text = document.createElement('span');
    text.textContent = currentMode === 'multi' ? `P${activeTouches.size + 1}` : `${Math.round(x)},${Math.round(y)}`;
    el.appendChild(text);

    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    touchPointsContainer.appendChild(el);
    activeTouches.set(id, el);
  }
}

function handleMove(id: number, x: number, y: number, contact?: Contact) {
  if (contact) recordContact(contact);

  if (currentMode === 'trail') {
    const last = trailPoints.get(id);
    if (ctx && last) {
      // Each finger keeps its own path and color, so multi-finger drawing doesn't join strokes.
      ctx.strokeStyle = last.color;
      ctx.shadowColor = last.color;
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    if (last) trailPoints.set(id, { ...last, x, y });
  } else if (currentMode === 'deadzone') {
    markDeadzone(x, y);
  }

  const el = activeTouches.get(id);
  if (el) {
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    if (currentMode === 'basic') {
      const text = el.querySelector('span');
      if (text) text.textContent = `${Math.round(x)},${Math.round(y)}`;
      testDetails.textContent = describeContact(lastContact);
    }
  }
}

function handleEnd(id: number) {
  activeTouches.get(id)?.remove();
  activeTouches.delete(id);
  trailPoints.delete(id);
}

function updateStatusText(activeCount: number, isTouch: boolean) {
  if (isTouch) {
    sessionMaxTouches = Math.max(sessionMaxTouches, activeCount);
    if (currentMode === 'multi') runMaxTouches = Math.max(runMaxTouches, activeCount);
  }

  if (currentMode === 'basic' || currentMode === 'multi') level(activeCount / 10);
  if (currentMode === 'multi' && runMaxTouches > 0) {
    record('multi', 'pass', `${runMaxTouches} ${runMaxTouches === 1 ? 'point' : 'points'}`);
  } else if (currentMode === 'basic' && activeCount > 0 && isTouch) {
    record('basic', 'pass', 'Responds');
  }

  if (currentMode === 'multi') {
    setStatus(
      activeCount > 0 ? `${activeCount} touch point(s) detected` : 'Waiting for input...',
      `Maximum observed: ${runMaxTouches}`
    );
  } else if (currentMode === 'basic') {
    if (activeCount > 0) {
      setStatus('Touch detected', lastContact ? describeContact(lastContact) : 'Tracking active input...');
    } else {
      setStatus('Waiting for input...');
    }
  }
}

function touchContact(t: Touch): Contact {
  return { width: (t.radiusX || 0) * 2, height: (t.radiusY || 0) * 2, pressure: t.force || 0 };
}

// Bind Touch Events (Primary)
testArea.addEventListener('touchstart', (e) => {
  if (isControl(e.target)) return; // let the button receive its click
  e.preventDefault(); // Prevent scrolling
  const rect = testArea.getBoundingClientRect();
  for (const t of Array.from(e.changedTouches)) {
    handleStart(t.identifier, t.clientX - rect.left, t.clientY - rect.top, touchContact(t));
  }
  updateStatusText(e.touches.length, true);
}, { passive: false });

testArea.addEventListener('touchmove', (e) => {
  if (isControl(e.target)) return;
  e.preventDefault();
  const rect = testArea.getBoundingClientRect();
  for (const t of Array.from(e.changedTouches)) {
    handleMove(t.identifier, t.clientX - rect.left, t.clientY - rect.top, touchContact(t));
  }
}, { passive: false });

for (const type of ['touchend', 'touchcancel'] as const) {
  testArea.addEventListener(type, (e) => {
    if (isControl(e.target)) return;
    e.preventDefault();
    for (const t of Array.from(e.changedTouches)) handleEnd(t.identifier);
    updateStatusText(e.touches.length, true);
  }, { passive: false });
}

// Fallback to Pointer Events for mouse and stylus input. Touch pointers are already
// handled by the touch events above.
function pointerContact(e: PointerEvent): Contact | undefined {
  return e.pointerType === 'pen' ? { width: e.width, height: e.height, pressure: e.pressure } : undefined;
}

let isPointerDown = false;
testArea.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch' || isControl(e.target)) return;
  isPointerDown = true;
  const rect = testArea.getBoundingClientRect();
  handleStart(e.pointerId, e.clientX - rect.left, e.clientY - rect.top, pointerContact(e));
  updateStatusText(1, false);
});

testArea.addEventListener('pointermove', (e) => {
  if (!isPointerDown || e.pointerType === 'touch') return;
  const rect = testArea.getBoundingClientRect();
  handleMove(e.pointerId, e.clientX - rect.left, e.clientY - rect.top, pointerContact(e));
});

for (const type of ['pointerup', 'pointerleave'] as const) {
  testArea.addEventListener(type, (e) => {
    if (e.pointerType === 'touch') return;
    isPointerDown = false;
    handleEnd(e.pointerId);
    updateStatusText(0, false);
  });
}

// Fullscreen helper
// iPhone Safari has no element Fullscreen API, and older iPadOS only has the
// webkit-prefixed one. Where neither exists, the test area is made to cover
// the viewport instead ("pseudo" full screen).
type WebkitDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => void;
};
type WebkitElement = HTMLElement & { webkitRequestFullscreen?: () => void };

const fullscreenBtn = document.getElementById('fullscreen-btn');
const doneBtn = document.getElementById('done-btn');
const startOverlay = document.getElementById('start-overlay');
const startTestBtn = document.getElementById('start-test-btn');
// Phones and tablets run the test full screen, started from the Start button.
const isTouchFirst = window.matchMedia('(pointer: coarse)').matches;
const wkDoc = document as WebkitDocument;
const wkArea = testArea as WebkitElement;

function nativeFullscreenElement(): Element | null {
  return document.fullscreenElement ?? wkDoc.webkitFullscreenElement ?? null;
}

function isFullscreen(): boolean {
  return nativeFullscreenElement() === testArea || testArea.classList.contains('pseudo-fullscreen');
}

function syncFullscreenUi() {
  const on = isFullscreen();
  if (doneBtn) doneBtn.hidden = !on;
  // The ghost monitor has its own Start button and needs no full screen.
  if (startOverlay) startOverlay.hidden = on || !isTouchFirst || currentMode === 'ghost';
  if (fullscreenBtn) fullscreenBtn.textContent = on ? 'Exit full screen' : 'Full screen';
}

function setPseudoFullscreen(on: boolean) {
  testArea.classList.toggle('pseudo-fullscreen', on);
  document.documentElement.classList.toggle('pseudo-fullscreen-lock', on);
  syncFullscreenUi();
}

async function enterFullscreen() {
  try {
    if (testArea.requestFullscreen) {
      await testArea.requestFullscreen({ navigationUI: 'hide' });
      return;
    }
    if (wkArea.webkitRequestFullscreen) {
      wkArea.webkitRequestFullscreen();
      return;
    }
  } catch (err) {
    console.log(`Native fullscreen failed, using fallback: ${(err as Error).message}`);
  }
  setPseudoFullscreen(true);
}

function exitFullscreen() {
  if (testArea.classList.contains('pseudo-fullscreen')) {
    setPseudoFullscreen(false);
    return;
  }
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else if (wkDoc.webkitFullscreenElement) wkDoc.webkitExitFullscreen?.();
}

fullscreenBtn?.addEventListener('click', () => {
  if (isFullscreen()) exitFullscreen();
  else enterFullscreen();
});

document.addEventListener('fullscreenchange', syncFullscreenUi);
document.addEventListener('webkitfullscreenchange', syncFullscreenUi);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && testArea.classList.contains('pseudo-fullscreen')) setPseudoFullscreen(false);
});

/** Ends a full-screen run: keeps a screenshot of the full-size area, leaves full screen, shows results. */
function finishTest() {
  shotCache = renderScreenshot();
  exitFullscreen();
  showResults();
}

startTestBtn?.addEventListener('click', () => {
  setMode(currentMode); // a fresh run; the grid is laid out again once the area is full size
  enterFullscreen();
});
doneBtn?.addEventListener('click', finishTest);

// Initialize the starting mode
setMode(currentMode);
syncFullscreenUi();
modeButtons.forEach(btn => btn.addEventListener('click', syncFullscreenUi));

// --- Results & Diagnostics ---
const resultsDialog = document.getElementById('results-modal') as HTMLDialogElement | null;
const resultsBody = document.getElementById('results-body');
const viewResultsBtn = document.getElementById('view-results-btn');
const closeResultsBtn = document.getElementById('close-results-btn');
const downloadReportBtn = document.getElementById('download-report-btn');
const downloadImageBtn = document.getElementById('download-image-btn');
const downloadShotBtn = document.getElementById('download-shot-btn');
const shareResultsBtn = document.getElementById('share-results-btn');
const resultsShot = document.getElementById('results-shot') as HTMLImageElement | null;
let resultsShotUrl = '';

function collectResults(): ResultSection[] {
  const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const sections: ResultSection[] = [];

  sections.push({
    title: 'Device & Screen',
    empty: '',
    rows: [
      ['Resolution', `${window.screen.width} × ${window.screen.height}`],
      ['Device pixel ratio', `${window.devicePixelRatio || 1}`],
      ['Hardware touch support', hasTouch ? 'Yes' : 'No'],
      ['Reported max touch points', `${navigator.maxTouchPoints || 0}`],
    ],
  });

  sections.push({
    title: 'Multi-Touch',
    empty: 'Not tested this session.',
    rows: sessionMaxTouches > 0 ? [['Max simultaneous touches', `${sessionMaxTouches}`]] : [],
  });

  const deadzoneResults: [string, string][] = [];
  if (deadzoneTested.length) {
    const total = deadzoneTested.length;
    deadzoneResults.push(
      ['Grid', `${deadzoneCols} × ${deadzoneRows}`],
      ['Sectors tested', `${testedCells} / ${total} (${Math.round((testedCells / total) * 100)}%)`],
      ['Untested sectors', `${total - testedCells}`],
    );
  }
  sections.push({ title: 'Dead Zone', empty: 'Not tested this session.', rows: deadzoneResults });

  const accuracyRows: [string, string][] = [];
  if (accuracyStats.taps > 0) {
    const acc = Math.round((accuracyStats.hits / accuracyStats.taps) * 100);
    const hits = accuracyStats.hits;
    accuracyRows.push(
      ['Taps registered', `${accuracyStats.taps}`],
      ['Targets hit', `${hits} (${acc}%)`],
      ['Average offset', hits > 0 ? `${(accuracyStats.totalDistance / hits).toFixed(1)}px` : 'N/A'],
      ['Average reaction time', hits > 0 ? `${Math.round(accuracyStats.totalTime / hits)}ms` : 'N/A'],
    );
  }
  sections.push({ title: 'Accuracy & Latency', empty: 'Not tested this session.', rows: accuracyRows });

  const average = samplingAverage();
  sections.push({
    title: 'Touch Sampling Rate',
    empty: 'Not tested this session.',
    rows: average > 0 ? [
      ['Average', `${Math.round(average)} Hz`],
      ['Peak', `${Math.round(sampling.peak)} Hz`],
      ['Method', sampling.coalesced ? 'Coalesced pointer events' : 'Dispatched events (may be capped at refresh rate)'],
    ] : [],
  });

  sections.push({
    title: 'Ghost Touch Monitor',
    empty: 'Not run this session.',
    rows: ghost.lastResult !== null ? [
      ['Phantom touches', hasTouchscreen ? `${ghost.lastResult} in ${GHOST_DURATION_MS / 1000}s` : 'No touchscreen detected'],
    ] : [],
  });

  sections.push({
    title: 'Touch Contact',
    empty: 'Contact size and pressure were not reported.',
    rows: contactStats.samples > 0 ? [
      ['Largest contact', contactStats.maxWidth > 1 ? `${Math.round(contactStats.maxWidth)} × ${Math.round(contactStats.maxHeight)}px` : 'Not reported'],
      ['Pressure', contactStats.maxPressure > 0 ? `Reported (max ${contactStats.maxPressure.toFixed(2)})` : 'Not reported'],
    ] : [],
  });

  return sections;
}

function renderResults() {
  if (!resultsBody) return;
  resultsBody.replaceChildren(...collectResults().map(section => {
    const wrapper = document.createElement('div');
    const heading = document.createElement('h3');
    heading.className = 'body-md-strong text-ink mb-2';
    heading.textContent = section.title;
    wrapper.appendChild(heading);

    if (!section.rows.length) {
      const empty = document.createElement('p');
      empty.className = 'body-sm text-mute';
      empty.textContent = section.empty;
      wrapper.appendChild(empty);
      return wrapper;
    }

    const list = document.createElement('dl');
    list.className = 'body-sm text-body grid grid-cols-[auto_1fr] gap-x-md gap-y-1';
    for (const [label, value] of section.rows) {
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.className = 'text-ink font-medium text-right';
      dd.textContent = value;
      list.append(dt, dd);
    }
    wrapper.appendChild(list);
    return wrapper;
  }));
}

function showResults() {
  if (!resultsDialog) return;
  if (deadzoneTested.length && testedCells > 0 && testedCells < deadzoneTested.length) {
    record('deadzone', 'info', `${testedCells} of ${deadzoneTested.length} cells`);
  }
  renderResults();
  resultsDialog.showModal();
  document.body.style.overflow = 'hidden'; // prevent background scrolling
  updateResultsShot();
}

async function updateResultsShot() {
  if (!resultsShot) return;
  const blob = await canvasToBlob(await currentScreenshot());
  if (!blob) return;
  if (resultsShotUrl) URL.revokeObjectURL(resultsShotUrl);
  resultsShotUrl = URL.createObjectURL(blob);
  resultsShot.src = resultsShotUrl;
  resultsShot.hidden = false;
}

// --- Screenshot: the test area as the user left it, plus a results strip ---
function modeSummary(): { text: string; verdict: Verdict } {
  switch (currentMode) {
    case 'deadzone': {
      const total = deadzoneTested.length;
      if (!total || testedCells === 0) return { text: 'Dead zone test not started', verdict: 'info' };
      if (testedCells === total) return { text: `All ${total} areas respond to touch`, verdict: 'pass' };
      return { text: `${total - testedCells} of ${total} areas not touched or not responding`, verdict: 'fail' };
    }
    case 'multi':
      return runMaxTouches > 0
        ? { text: `${runMaxTouches} ${runMaxTouches === 1 ? 'finger' : 'fingers'} detected at once`, verdict: 'pass' }
        : { text: 'No touches recorded', verdict: 'info' };
    case 'basic':
      return tapMarks.length
        ? { text: `Screen responds · ${tapMarks.length} ${tapMarks.length === 1 ? 'touch' : 'touches'} recorded`, verdict: 'pass' }
        : { text: 'No touches recorded', verdict: 'info' };
    case 'trail':
      return { text: 'Check the lines for gaps or jumps', verdict: 'info' };
    case 'accuracy': {
      if (!accuracyStats.taps) return { text: 'No taps recorded', verdict: 'info' };
      const acc = Math.round((accuracyStats.hits / accuracyStats.taps) * 100);
      const offset = accuracyStats.hits ? ` · average offset ${(accuracyStats.totalDistance / accuracyStats.hits).toFixed(1)}px` : '';
      return { text: `${acc}% of taps on target${offset}`, verdict: 'info' };
    }
    case 'sampling': {
      const average = samplingAverage();
      return average > 0
        ? { text: `${Math.round(average)} Hz average · ${Math.round(sampling.peak)} Hz peak`, verdict: 'info' }
        : { text: 'No movement recorded', verdict: 'info' };
    }
    case 'ghost':
      if (ghost.lastResult === null) return { text: 'Ghost touch monitor not run', verdict: 'info' };
      return ghost.lastResult === 0
        ? { text: `No phantom touches in ${GHOST_DURATION_MS / 1000} seconds`, verdict: 'pass' }
        : { text: `${ghost.lastResult} phantom ${ghost.lastResult === 1 ? 'touch' : 'touches'} detected`, verdict: 'fail' };
  }
}

const SHOT_LEGENDS: Partial<Record<TestMode, string>> = {
  deadzone: 'Green = responded · Red = not touched or no response',
  accuracy: 'Green = on target · Red = missed',
  ghost: 'Red = phantom touch',
};

function renderScreenshot(): HTMLCanvasElement {
  const areaW = Math.max(testArea.clientWidth, 1);
  const areaH = Math.max(testArea.clientHeight, 1);
  // About 1080px wide, but tall phone screens are capped so the file stays a sensible size.
  const scale = Math.min(1080 / areaW, 2000 / areaH);
  const w = Math.round(areaW * scale);
  const h = Math.round(areaH * scale);
  const pad = 40;
  const stripH = 200;

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(w, 720);
  canvas.height = h + stripH;
  const c = canvas.getContext('2d');
  if (!c) return canvas;
  const offsetX = Math.round((canvas.width - w) / 2);

  c.fillStyle = SHOT_COLORS.paper;
  c.fillRect(0, 0, canvas.width, canvas.height);

  // The test area
  c.save();
  c.translate(offsetX, 0);
  if (currentMode === 'deadzone' && deadzoneTested.length) {
    const cw = w / deadzoneCols;
    const ch = h / deadzoneRows;
    deadzoneTested.forEach((hit, i) => {
      const x = (i % deadzoneCols) * cw;
      const y = Math.floor(i / deadzoneCols) * ch;
      c.fillStyle = hit ? SHOT_COLORS.pass : SHOT_COLORS.fail;
      c.fillRect(x, y, cw, ch);
      c.strokeStyle = SHOT_COLORS.paper;
      c.lineWidth = 3;
      c.strokeRect(x, y, cw, ch);
    });
  } else if (currentMode === 'trail') {
    c.drawImage(trailCanvas, 0, 0, w, h);
  }
  const marks = currentMode === 'ghost' ? ghostPoints
    : currentMode === 'basic' || currentMode === 'multi' || currentMode === 'accuracy' ? tapMarks : [];
  const r = Math.max(8, 10 * scale);
  for (const mark of marks) {
    c.fillStyle = mark.color;
    c.globalAlpha = 0.85;
    c.beginPath();
    c.arc(mark.x * w, mark.y * h, r, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 1;
  c.strokeStyle = SHOT_COLORS.grid;
  c.lineWidth = 2;
  c.strokeRect(1, 1, w - 2, h - 2);
  c.restore();

  // The results strip
  const summary = modeSummary();
  const font = 'Chillax, system-ui, sans-serif';
  c.textBaseline = 'top';
  let y = h + pad;
  c.fillStyle = summary.verdict === 'pass' ? SHOT_COLORS.passStrong : summary.verdict === 'fail' ? SHOT_COLORS.failStrong : SHOT_COLORS.ink;
  c.beginPath();
  c.arc(pad + 14, y + 20, 14, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = SHOT_COLORS.ink;
  c.font = `600 38px ${font}`;
  c.fillText(summary.text, pad + 44, y, canvas.width - pad * 2 - 44);
  y += 60;
  c.fillStyle = SHOT_COLORS.muted;
  c.font = `400 24px ${font}`;
  const meta = `${MODE_LABELS[currentMode]} test · ${new Date().toLocaleString()} · Screen ${window.screen.width}×${window.screen.height}`;
  c.fillText(meta, pad, y, canvas.width - pad * 2);
  y += 40;
  const site = 'touchscreentester.com';
  c.font = `600 24px ${font}`;
  const siteWidth = c.measureText(site).width;
  const legend = SHOT_LEGENDS[currentMode];
  if (legend) {
    c.font = `400 24px ${font}`;
    c.fillText(legend, pad, y, canvas.width - pad * 2 - siteWidth - 24);
  }
  c.textAlign = 'right';
  c.fillStyle = SHOT_COLORS.passStrong;
  c.font = `600 24px ${font}`;
  c.fillText(site, canvas.width - pad, y);
  c.textAlign = 'left';

  return canvas;
}

async function currentScreenshot(): Promise<HTMLCanvasElement> {
  await document.fonts?.ready;
  return shotCache ?? renderScreenshot();
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}

function generateReportText(): string {
  const divider = '-----------------------------------------';
  let report = `TOUCH SCREEN DIAGNOSTIC REPORT\n`;
  report += `Generated: ${new Date().toLocaleString()}\n`;
  report += `=========================================\n\n`;

  collectResults().forEach((section, i) => {
    report += `${i + 1}. ${section.title.toUpperCase()}\n${divider}\n`;
    if (!section.rows.length) report += `- ${section.empty}\n`;
    for (const [label, value] of section.rows) report += `- ${label}: ${value}\n`;

    if (section.title === 'Dead Zone' && deadzoneTested.length) {
      report += `\n  Map (# = tested, . = untested):\n`;
      for (let row = 0; row < deadzoneRows; row++) {
        const cells = deadzoneTested.slice(row * deadzoneCols, (row + 1) * deadzoneCols);
        report += `  ${cells.map(tested => (tested ? '#' : '.')).join(' ')}\n`;
      }
    }
    report += `\n`;
  });

  report += `=========================================\n`;
  report += `Report generated by TouchScreenTester.com\n`;
  return report;
}

async function renderReportImage(): Promise<Blob | null> {
  await document.fonts?.ready;
  const sections = collectResults();
  const font = 'Chillax, system-ui, sans-serif';
  const width = 1080;
  const pad = 64;
  const rowHeight = 40;
  const mapMaxHeight = 420;

  const showMap = deadzoneTested.length > 0;
  let mapWidth = width - pad * 2;
  let mapHeight = mapWidth / deadzoneAspect;
  if (mapHeight > mapMaxHeight) {
    mapHeight = mapMaxHeight;
    mapWidth = mapHeight * deadzoneAspect;
  }

  let height = pad + 120;
  for (const section of sections) height += 56 + Math.max(section.rows.length, 1) * rowHeight + 24;
  if (showMap) height += mapHeight + 32;
  height += 64;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.ceil(height);
  const c = canvas.getContext('2d');
  if (!c) return null;

  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, width, height);
  c.textBaseline = 'top';

  c.fillStyle = '#0a0a0a';
  c.font = `600 44px ${font}`;
  c.fillText('Touch Screen Diagnostic Report', pad, pad);
  c.fillStyle = '#555555';
  c.font = `400 24px ${font}`;
  c.fillText(new Date().toLocaleString(), pad, pad + 64);

  let y = pad + 120;
  for (const section of sections) {
    c.fillStyle = '#eeeeee';
    c.fillRect(pad, y, width - pad * 2, 2);
    c.fillStyle = '#0a0a0a';
    c.font = `600 28px ${font}`;
    c.fillText(section.title, pad, y + 16);
    y += 56;

    c.font = `400 24px ${font}`;
    if (!section.rows.length) {
      c.fillStyle = '#555555';
      c.fillText(section.empty, pad, y);
      y += rowHeight;
    }
    for (const [label, value] of section.rows) {
      c.textAlign = 'left';
      c.fillStyle = '#0a0a0a';
      c.fillText(label, pad, y);
      c.textAlign = 'right';
      c.fillStyle = '#0a0a0a';
      c.fillText(value, width - pad, y);
      c.textAlign = 'left';
      y += rowHeight;
    }

    if (section.title === 'Dead Zone' && showMap) {
      y += 8;
      const cellW = mapWidth / deadzoneCols;
      const cellH = mapHeight / deadzoneRows;
      deadzoneTested.forEach((tested, i) => {
        const x = pad + (i % deadzoneCols) * cellW;
        const cy = y + Math.floor(i / deadzoneCols) * cellH;
        c.fillStyle = tested ? 'rgba(0, 112, 243, 0.25)' : 'rgba(238, 0, 0, 0.18)';
        c.fillRect(x, cy, cellW, cellH);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 2;
        c.strokeRect(x, cy, cellW, cellH);
      });
      y += mapHeight + 24;
    }
    y += 24;
  }

  c.fillStyle = '#555555';
  c.font = `400 22px ${font}`;
  c.fillText('Blue = tested · Red = untested · touchscreentester.com', pad, height - pad);

  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function reportFilename(ext: string) {
  return `touch-screen-report-${Date.now()}.${ext}`;
}

async function downloadImage() {
  const blob = await renderReportImage();
  if (blob) downloadBlob(blob, reportFilename('png'));
}

function screenshotFilename() {
  return `touch-screen-test-${currentMode}-${Date.now()}.png`;
}

async function downloadScreenshot() {
  const blob = await canvasToBlob(await currentScreenshot());
  if (blob) downloadBlob(blob, screenshotFilename());
}

async function shareResults() {
  const blob = await canvasToBlob(await currentScreenshot());
  if (!blob) return;
  const file = new File([blob], screenshotFilename(), { type: 'image/png' });
  try {
    await navigator.share({ files: [file], title: 'Touch screen test result' });
  } catch (err) {
    // Fall back to a download unless the user just closed the share sheet.
    if ((err as DOMException).name !== 'AbortError') downloadBlob(blob, file.name);
  }
}

// Where the share sheet works (mostly phones), Share leads and Download steps back.
const canShareFiles = typeof navigator.canShare === 'function'
  && navigator.canShare({ files: [new File([''], 'report.png', { type: 'image/png' })] });
if (shareResultsBtn && canShareFiles) {
  shareResultsBtn.hidden = false;
  downloadShotBtn?.classList.replace('btn-primary', 'btn-secondary');
}

viewResultsBtn?.addEventListener('click', showResults);
closeResultsBtn?.addEventListener('click', () => resultsDialog?.close());
resultsDialog?.addEventListener('close', () => {
  document.body.style.overflow = '';
});
// Clicks on the backdrop target the dialog itself; clicks on its content hit the inner wrapper.
resultsDialog?.addEventListener('click', (e) => {
  if (e.target === resultsDialog) resultsDialog.close();
});
downloadReportBtn?.addEventListener('click', () => {
  downloadBlob(new Blob([generateReportText()], { type: 'text/plain' }), reportFilename('txt'));
});
downloadImageBtn?.addEventListener('click', downloadImage);
downloadShotBtn?.addEventListener('click', downloadScreenshot);
shareResultsBtn?.addEventListener('click', shareResults);
