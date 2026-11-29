// Stuck pixel fixer: fills a small canvas with random pure red/green/blue/black/white blocks,
// redrawn every frame. Cycling a stuck subpixel on and off quickly can sometimes free it.
// The canvas is tiny and scaled up with pixelated rendering, so each block is a few screen pixels.
import { savePage, level } from './check-sheet';

const canvas = document.getElementById('fixer-canvas') as HTMLCanvasElement | null;
if (canvas) {
  const ctx = canvas.getContext('2d')!;
  const okBox = document.getElementById('fixer-ok') as HTMLInputElement;
  const minutesSel = document.getElementById('fixer-minutes') as HTMLSelectElement;
  const timeEl = document.getElementById('fixer-time')!;
  const startBtn = document.getElementById('fixer-start') as HTMLButtonElement;
  const fullBtn = document.getElementById('fixer-full') as HTMLButtonElement;
  const stopBtn = document.getElementById('fixer-stop') as HTMLButtonElement;

  const PALETTE: [number, number, number][] = [
    [255, 0, 0], [0, 255, 0], [0, 0, 255], [0, 0, 0], [255, 255, 255],
  ];
  const image = ctx.createImageData(canvas.width, canvas.height);
  let frame = 0;
  let endsAt = 0;
  let startedAt = 0;
  let lastTick = 0;

  function draw() {
    const d = image.data;
    for (let i = 0; i < d.length; i += 4) {
      const [r, g, b] = PALETTE[(Math.random() * PALETTE.length) | 0];
      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
  }

  function fmt(ms: number) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  function loop(now: number) {
    draw();
    const left = endsAt - Date.now();
    if (now - lastTick > 250) {
      lastTick = now;
      timeEl.textContent = `${fmt(left)} left`;
      level(1 - left / (endsAt - startedAt));
    }
    if (left <= 0) { stop(true); return; }
    frame = requestAnimationFrame(loop);
  }

  function running() { return frame !== 0; }

  function setButtons() {
    const on = running();
    startBtn.disabled = on || !okBox.checked;
    fullBtn.disabled = !on;
    stopBtn.disabled = !on;
    minutesSel.disabled = on;
  }

  function start() {
    if (!okBox.checked || running()) return;
    startedAt = Date.now();
    endsAt = startedAt + Number(minutesSel.value) * 60_000;
    frame = requestAnimationFrame(loop);
    setButtons();
  }

  function stop(finished = false) {
    cancelAnimationFrame(frame);
    frame = 0;
    const ranMin = Math.max(1, Math.round((Date.now() - startedAt) / 60_000));
    ctx.clearRect(0, 0, canvas!.width, canvas!.height);
    if (document.fullscreenElement === canvas) void document.exitFullscreen().catch(() => {});
    timeEl.textContent = finished ? 'Done. Check the pixel on a solid colour.' : 'Stopped';
    if (startedAt) savePage('info', `Ran ${ranMin} min`);
    setButtons();
  }

  okBox.addEventListener('change', setButtons);
  startBtn.addEventListener('click', start);
  stopBtn.addEventListener('click', () => stop());
  fullBtn.addEventListener('click', () => {
    if (canvas.requestFullscreen) void canvas.requestFullscreen().catch(() => {});
  });
  // In full screen, any key or tap stops the flashing straight away.
  canvas.addEventListener('click', () => { if (document.fullscreenElement === canvas) stop(); });
  document.addEventListener('keydown', (e) => {
    if (running() && document.fullscreenElement === canvas) { e.preventDefault(); stop(); }
  });
  // Leaving the tab pauses requestAnimationFrame; stop cleanly instead of resuming mid-flash.
  document.addEventListener('visibilitychange', () => { if (document.hidden && running()) stop(); });
  setButtons();
}
