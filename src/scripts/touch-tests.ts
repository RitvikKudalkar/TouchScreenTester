// Touch testing logic
type TestMode = 'basic' | 'multi' | 'deadzone' | 'trail' | 'accuracy';

const testerContainer = document.getElementById('tester-container');
let currentMode: TestMode = (testerContainer?.getAttribute('data-initial-mode') as TestMode) || 'basic';
const activeTouches = new Map<number, { x: number; y: number; start: number; element: HTMLDivElement }>();
let maxTouchesObserved = 0;

// DOM Elements
const testArea = document.getElementById('test-area')!;
const touchPointsContainer = document.getElementById('touch-points')!;
const testStatus = document.getElementById('test-status')!;
const testDetails = document.getElementById('test-details')!;
const trailCanvas = document.getElementById('trail-canvas') as HTMLCanvasElement;
const ctx = trailCanvas.getContext('2d');
const deadzoneGrid = document.getElementById('deadzone-grid')!;
const accuracyTarget = document.getElementById('accuracy-target')!;

// Resize Canvas
function resizeCanvas() {
  if (trailCanvas) {
    trailCanvas.width = testArea.clientWidth;
    trailCanvas.height = testArea.clientHeight;
  }
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// --- Mode Switching ---
function setMode(mode: TestMode) {
  currentMode = mode;
  clearTouches();
  
  // Hide all mode-specific overlays
  trailCanvas.classList.add('hidden');
  deadzoneGrid.classList.add('hidden');
  accuracyTarget.classList.add('hidden');
  
  testStatus.textContent = 'Ready';
  
  if (mode === 'basic') {
    testDetails.textContent = 'Touch anywhere to test responsiveness.';
  } else if (mode === 'multi') {
    testDetails.textContent = 'Use multiple fingers to test multi-touch.';
  } else if (mode === 'deadzone') {
    testDetails.textContent = 'Swipe across the screen to find dead zones.';
    setupDeadZone();
    deadzoneGrid.classList.remove('hidden');
  } else if (mode === 'trail') {
    testDetails.textContent = 'Draw to test touch tracking.';
    trailCanvas.classList.remove('hidden');
    if (ctx) ctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
  } else if (mode === 'accuracy') {
    testDetails.textContent = 'Tap the targets to test accuracy.';
    accuracyTarget.classList.remove('hidden');
    resetAccuracyStats();
    spawnAccuracyTarget();
  }
}

function clearTouches() {
  activeTouches.forEach(touch => touch.element.remove());
  activeTouches.clear();
}

// --- Dead Zone ---
let totalCells = 0;
let testedCells = 0;
function setupDeadZone() {
  deadzoneGrid.innerHTML = '';
  testedCells = 0;
  // 6 cols, 4 rows on desktop. 4 cols, 6 rows on mobile.
  const isMobile = window.innerWidth < 768;
  const cols = isMobile ? 4 : 6;
  const rows = isMobile ? 6 : 4;
  totalCells = cols * rows;
  
  for (let i = 0; i < totalCells; i++) {
    const cell = document.createElement('div');
    cell.className = 'border border-hairline transition-colors duration-200 cell-untested';
    cell.dataset.index = i.toString();
    deadzoneGrid.appendChild(cell);
  }
  updateDeadzoneStatus();
}

function updateDeadzoneStatus() {
  testStatus.textContent = `${testedCells} / ${totalCells} areas tested`;
  if (testedCells === totalCells) {
    testStatus.textContent = 'Screen test complete! ✓';
    testStatus.classList.add('text-success');
  } else {
    testStatus.classList.remove('text-success');
  }
}

function markDeadzone(x: number, y: number) {
  if (currentMode !== 'deadzone') return;
  const rect = deadzoneGrid.getBoundingClientRect();
  const isMobile = window.innerWidth < 768;
  const cols = isMobile ? 4 : 6;
  const rows = isMobile ? 6 : 4;
  
  const cellW = rect.width / cols;
  const cellH = rect.height / rows;
  
  const col = Math.floor(x / cellW);
  const row = Math.floor(y / cellH);
  
  if (col >= 0 && col < cols && row >= 0 && row < rows) {
    const index = row * cols + col;
    const cell = deadzoneGrid.children[index] as HTMLDivElement;
    if (cell && cell.classList.contains('cell-untested')) {
      cell.classList.remove('cell-untested');
      cell.classList.add('bg-success', 'bg-opacity-20');
      testedCells++;
      updateDeadzoneStatus();
    }
  }
}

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
  const rect = testArea.getBoundingClientRect();
  const padding = 40; // keep away from edges
  targetX = padding + Math.random() * (rect.width - padding * 2);
  targetY = padding + Math.random() * (rect.height - padding * 2);
  
  accuracyTarget.style.left = `${targetX}px`;
  accuracyTarget.style.top = `${targetY}px`;
  accuracyStartTime = performance.now();
}

function handleAccuracyTap(x: number, y: number) {
  if (currentMode !== 'accuracy') return;
  
  accuracyStats.taps++;
  const dx = x - targetX;
  const dy = y - targetY;
  const dist = Math.sqrt(dx * dx + dy * dy);
  
  const time = Math.round(performance.now() - accuracyStartTime);
  
  if (dist < 40) {
    accuracyStats.hits++;
    accuracyStats.totalDistance += dist;
    accuracyStats.totalTime += time;
    
    const avgDist = (accuracyStats.totalDistance / accuracyStats.hits).toFixed(1);
    const avgTime = Math.round(accuracyStats.totalTime / accuracyStats.hits);
    const acc = Math.round((accuracyStats.hits / accuracyStats.taps) * 100);
    
    testStatus.textContent = `Hit! (Accuracy: ${acc}%)`;
    testDetails.textContent = `Last: ${Math.round(dist)}px, ${time}ms | Avg: ${avgDist}px, ${avgTime}ms`;
    spawnAccuracyTarget();
  } else {
    const acc = Math.round((accuracyStats.hits / accuracyStats.taps) * 100);
    testStatus.textContent = `Miss! (Accuracy: ${acc}%)`;
    testDetails.textContent = `Distance: ${Math.round(dist)}px | Try tapping closer to the center.`;
  }
}

// --- Event Handling ---
function handleStart(id: number, x: number, y: number) {
  if (currentMode === 'accuracy') {
    handleAccuracyTap(x, y);
    return;
  }
  
  const rect = testArea.getBoundingClientRect();
  
  if (currentMode === 'trail' && ctx) {
    ctx.beginPath();
    ctx.moveTo(x, y);
  }
  
  if (currentMode === 'deadzone') {
    markDeadzone(x, y);
  }

  // Create visualizer point
  if (currentMode === 'basic' || currentMode === 'multi') {
    const el = document.createElement('div');
    el.className = 'absolute w-16 h-16 rounded-full border-2 border-primary bg-primary bg-opacity-20 pointer-events-none transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center';
    
    const text = document.createElement('span');
    text.className = 'text-xs font-mono text-primary font-bold shadow-sm';
    text.textContent = currentMode === 'multi' ? `P${id}` : `${Math.round(x)},${Math.round(y)}`;
    el.appendChild(text);
    
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    touchPointsContainer.appendChild(el);
    
    activeTouches.set(id, { x, y, start: performance.now(), element: el });
  }
}

function handleMove(id: number, x: number, y: number) {
  if (currentMode === 'trail' && ctx) {
    ctx.lineTo(x, y);
    ctx.strokeStyle = '#0070f3';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  }
  
  if (currentMode === 'deadzone') {
    markDeadzone(x, y);
  }

  if (activeTouches.has(id)) {
    const touch = activeTouches.get(id)!;
    touch.x = x;
    touch.y = y;
    touch.element.style.left = `${x}px`;
    touch.element.style.top = `${y}px`;
    if (currentMode === 'basic') {
      const text = touch.element.querySelector('span');
      if (text) text.textContent = `${Math.round(x)},${Math.round(y)}`;
    }
  }
}

function handleEnd(id: number) {
  if (activeTouches.has(id)) {
    const touch = activeTouches.get(id)!;
    touch.element.remove();
    activeTouches.delete(id);
  }
}

function updateStatusText(activeCount: number) {
  if (activeCount > maxTouchesObserved) {
    maxTouchesObserved = activeCount;
  }
  
  if (currentMode === 'basic' || currentMode === 'multi') {
    if (activeCount > 0) {
      testStatus.textContent = currentMode === 'multi' ? `${activeCount} touch point(s) detected` : 'Touch detected';
      testDetails.textContent = currentMode === 'multi' ? `Maximum observed: ${maxTouchesObserved}` : 'Tracking active input...';
    } else {
      testStatus.textContent = 'Waiting for input...';
      if (currentMode === 'multi') {
        testDetails.textContent = `Maximum observed: ${maxTouchesObserved}`;
      }
    }
  }
}

// Bind Touch Events (Primary)
testArea.addEventListener('touchstart', (e) => {
  e.preventDefault(); // Prevent scrolling
  const rect = testArea.getBoundingClientRect();
  for (let i = 0; i < e.changedTouches.length; i++) {
    const t = e.changedTouches[i];
    handleStart(t.identifier, t.clientX - rect.left, t.clientY - rect.top);
  }
  updateStatusText(e.touches.length);
}, { passive: false });

testArea.addEventListener('touchmove', (e) => {
  e.preventDefault();
  const rect = testArea.getBoundingClientRect();
  for (let i = 0; i < e.changedTouches.length; i++) {
    const t = e.changedTouches[i];
    handleMove(t.identifier, t.clientX - rect.left, t.clientY - rect.top);
  }
}, { passive: false });

testArea.addEventListener('touchend', (e) => {
  e.preventDefault();
  for (let i = 0; i < e.changedTouches.length; i++) {
    handleEnd(e.changedTouches[i].identifier);
  }
  updateStatusText(e.touches.length);
}, { passive: false });

testArea.addEventListener('touchcancel', (e) => {
  e.preventDefault();
  for (let i = 0; i < e.changedTouches.length; i++) {
    handleEnd(e.changedTouches[i].identifier);
  }
  updateStatusText(e.touches.length);
}, { passive: false });

// Fallback to Pointer Events for Desktop testing
let isPointerDown = false;
testArea.addEventListener('pointerdown', (e) => {
  // If it's a touch event, it's already handled by touchstart, but PointerEvents often fire anyway.
  // We'll process it if touch events didn't claim it (e.g., mouse).
  if (e.pointerType !== 'touch') {
    isPointerDown = true;
    const rect = testArea.getBoundingClientRect();
    handleStart(e.pointerId, e.clientX - rect.left, e.clientY - rect.top);
    updateStatusText(1);
  }
});

testArea.addEventListener('pointermove', (e) => {
  if (isPointerDown && e.pointerType !== 'touch') {
    const rect = testArea.getBoundingClientRect();
    handleMove(e.pointerId, e.clientX - rect.left, e.clientY - rect.top);
  }
});

testArea.addEventListener('pointerup', (e) => {
  if (e.pointerType !== 'touch') {
    isPointerDown = false;
    handleEnd(e.pointerId);
    updateStatusText(0);
  }
});
testArea.addEventListener('pointerleave', (e) => {
  if (e.pointerType !== 'touch') {
    isPointerDown = false;
    handleEnd(e.pointerId);
    updateStatusText(0);
  }
});

// Fullscreen helper
const fullscreenBtn = document.getElementById('fullscreen-btn')!;
fullscreenBtn.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    testArea.requestFullscreen().catch(err => {
      console.log(`Error attempting to enable fullscreen: ${err.message}`);
    });
  } else {
    document.exitFullscreen();
  }
});

// Initialize the starting mode
setMode(currentMode);

// --- Results & Diagnostics ---
const viewResultsBtn = document.getElementById('view-results-btn');
const resultsModal = document.getElementById('results-modal');
const closeResultsBtn = document.getElementById('close-results-btn');
const downloadReportBtn = document.getElementById('download-report-btn');

function showResults() {
  if (!resultsModal) return;
  resultsModal.classList.remove('hidden');
  resultsModal.classList.add('flex');
  document.body.style.overflow = 'hidden'; // prevent background scrolling
  
  // Device Info
  const resDeviceInfo = document.getElementById('res-device-info');
  if (resDeviceInfo) {
    const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const maxPoints = navigator.maxTouchPoints || 0;
    resDeviceInfo.innerHTML = `
      <strong>Resolution:</strong> ${window.screen.width}x${window.screen.height} <br/>
      <strong>Device Pixel Ratio:</strong> ${window.devicePixelRatio || 1} <br/>
      <strong>Hardware Touch Support:</strong> ${hasTouch ? 'Yes' : 'No'} <br/>
      <strong>Reported Max Touch Points:</strong> ${maxPoints}
    `;
  }
  
  // Multi-Touch
  const resMultiTouch = document.getElementById('res-multi-touch');
  if (resMultiTouch) {
    resMultiTouch.textContent = maxTouchesObserved > 0 
      ? `Maximum simultaneous touches detected during this session: ${maxTouchesObserved}`
      : 'No multi-touch data collected. Try the Multi-Touch test.';
  }
  
  // Dead Zone
  const resDeadZone = document.getElementById('res-dead-zone');
  if (resDeadZone) {
    if (totalCells > 0) {
      const percentage = Math.round((testedCells / totalCells) * 100);
      resDeadZone.innerHTML = `Tested <strong>${testedCells}</strong> out of <strong>${totalCells}</strong> screen sectors. (${percentage}% Coverage)`;
    } else {
      resDeadZone.textContent = 'No dead zone test started. Try the Dead Zone test.';
    }
  }
  
  // Accuracy
  const resAccuracy = document.getElementById('res-accuracy');
  if (resAccuracy) {
    if (accuracyStats.taps > 0) {
      const acc = Math.round((accuracyStats.hits / accuracyStats.taps) * 100);
      const avgDist = accuracyStats.hits > 0 ? (accuracyStats.totalDistance / accuracyStats.hits).toFixed(1) : 'N/A';
      const avgTime = accuracyStats.hits > 0 ? Math.round(accuracyStats.totalTime / accuracyStats.hits) : 'N/A';
      resAccuracy.innerHTML = `
        <strong>Taps Registered:</strong> ${accuracyStats.taps} <br/>
        <strong>Targets Hit:</strong> ${accuracyStats.hits} (${acc}%) <br/>
        <strong>Average Offset:</strong> ${avgDist}px <br/>
        <strong>Average Reaction Time:</strong> ${avgTime}ms
      `;
    } else {
      resAccuracy.textContent = 'No accuracy test data collected. Try the Accuracy test.';
    }
  }
}

function hideResults() {
  if (!resultsModal) return;
  resultsModal.classList.add('hidden');
  resultsModal.classList.remove('flex');
  document.body.style.overflow = '';
}

function generateReportText(): string {
  const date = new Date().toLocaleString();
  const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  
  let report = `TOUCH SCREEN DIAGNOSTIC REPORT\n`;
  report += `Generated: ${date}\n`;
  report += `=========================================\n\n`;
  
  report += `1. DEVICE CAPABILITIES\n`;
  report += `-----------------------------------------\n`;
  report += `- Resolution: ${window.screen.width} x ${window.screen.height}\n`;
  report += `- Device Pixel Ratio: ${window.devicePixelRatio || 1}\n`;
  report += `- Hardware Touch Support: ${hasTouch ? 'Yes' : 'No'}\n`;
  report += `- Reported Max Touch Points: ${navigator.maxTouchPoints || 0}\n\n`;
  
  report += `2. MULTI-TOUCH TEST\n`;
  report += `-----------------------------------------\n`;
  report += `- Max simultaneous touches detected: ${maxTouchesObserved}\n\n`;
  
  report += `3. DEAD ZONE TEST\n`;
  report += `-----------------------------------------\n`;
  if (totalCells > 0) {
    const percentage = Math.round((testedCells / totalCells) * 100);
    report += `- Screen Sectors Tested: ${testedCells} / ${totalCells} (${percentage}%)\n`;
  } else {
    report += `- Not tested during this session.\n`;
  }
  report += `\n`;
  
  report += `4. ACCURACY & RESPONSIVENESS TEST\n`;
  report += `-----------------------------------------\n`;
  if (accuracyStats.taps > 0) {
    const acc = Math.round((accuracyStats.hits / accuracyStats.taps) * 100);
    const avgDist = accuracyStats.hits > 0 ? (accuracyStats.totalDistance / accuracyStats.hits).toFixed(1) : 'N/A';
    const avgTime = accuracyStats.hits > 0 ? Math.round(accuracyStats.totalTime / accuracyStats.hits) : 'N/A';
    report += `- Total Taps: ${accuracyStats.taps}\n`;
    report += `- Successful Hits: ${accuracyStats.hits} (${acc}%)\n`;
    report += `- Average Offset Distance: ${avgDist}px\n`;
    report += `- Average Reaction Time: ${avgTime}ms\n`;
  } else {
    report += `- Not tested during this session.\n`;
  }
  report += `\n`;
  
  report += `=========================================\n`;
  report += `Report generated by TouchScreenTester.com\n`;
  return report;
}

function downloadReport() {
  const text = generateReportText();
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `touch-screen-report-${new Date().getTime()}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

if (viewResultsBtn) viewResultsBtn.addEventListener('click', showResults);
if (closeResultsBtn) closeResultsBtn.addEventListener('click', hideResults);
if (downloadReportBtn) downloadReportBtn.addEventListener('click', downloadReport);
