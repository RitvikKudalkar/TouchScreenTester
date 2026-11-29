// Full-screen solid-colour panel shared by the display tests (dead pixel, backlight bleed).
// It covers the whole viewport (and asks for real full screen where the browser allows it,
// which also hides any page furniture such as ads), then steps through a list of colours.
// Tap, click, Space or → for the next colour; ← to go back; Esc to leave.

export interface PanelColor {
  name: string;
  value: string;
}

export interface PanelOptions {
  colors: PanelColor[];
  /** Called with the index of each colour as it shows. */
  onStep?: (index: number) => void;
  /** Called when the panel closes; `completed` is true if every colour was shown. */
  onClose?: (completed: boolean) => void;
}

const HINT_MS = 2200;
const CURSOR_IDLE_MS = 1500;

export function openPanel({ colors, onStep, onClose }: PanelOptions) {
  if (!colors.length) return;
  let index = 0;
  let seen = 0;
  let closed = false;

  const panel = document.createElement('div');
  panel.className = 'screen-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-label', 'Full screen colour test');
  panel.tabIndex = -1;

  const hint = document.createElement('div');
  hint.className = 'screen-panel-hint';
  panel.appendChild(hint);

  let hintTimer = 0;
  let cursorTimer = 0;

  function showHint(text: string) {
    hint.textContent = text;
    hint.dataset.show = 'true';
    clearTimeout(hintTimer);
    hintTimer = window.setTimeout(() => { hint.dataset.show = 'false'; }, HINT_MS);
  }

  function paint() {
    const color = colors[index];
    panel.style.background = color.value;
    seen = Math.max(seen, index + 1);
    onStep?.(index);
    const last = index === colors.length - 1;
    showHint(`${color.name} · ${index + 1}/${colors.length} · ${last ? 'Tap to finish' : 'Tap for next'} · Esc to exit`);
  }

  function next() {
    if (index >= colors.length - 1) { close(); return; }
    index++;
    paint();
  }

  function prev() {
    if (index === 0) return;
    index--;
    paint();
  }

  function close() {
    if (closed) return;
    closed = true;
    clearTimeout(hintTimer);
    clearTimeout(cursorTimer);
    document.removeEventListener('keydown', onKey, true);
    document.removeEventListener('fullscreenchange', onFullscreenChange);
    if (document.fullscreenElement === panel) void document.exitFullscreen().catch(() => {});
    panel.remove();
    document.documentElement.style.overflow = '';
    onClose?.(seen >= colors.length);
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  }

  // Leaving browser full screen (Esc in most browsers) ends the test too.
  let wasFullscreen = false;
  function onFullscreenChange() {
    if (document.fullscreenElement === panel) wasFullscreen = true;
    else if (wasFullscreen) close();
  }

  function wakeCursor() {
    panel.dataset.idle = 'false';
    clearTimeout(cursorTimer);
    cursorTimer = window.setTimeout(() => { panel.dataset.idle = 'true'; }, CURSOR_IDLE_MS);
  }

  panel.addEventListener('click', next);
  panel.addEventListener('pointermove', wakeCursor);
  document.addEventListener('keydown', onKey, true);
  document.addEventListener('fullscreenchange', onFullscreenChange);

  document.body.appendChild(panel);
  document.documentElement.style.overflow = 'hidden';
  panel.focus();
  // Real full screen where supported (not on iPhone Safari, where the fixed panel still covers the page).
  if (panel.requestFullscreen) void panel.requestFullscreen().catch(() => {});
  wakeCursor();
  paint();

  return { close };
}
