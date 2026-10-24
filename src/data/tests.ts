// Single source of truth for test pages: the /tests hub, MoreTestsGrid and the
// homepage "More device tests" section all read from this list (in display order).
// The footer and TestModesGrid stay hand-written.

export type TestCategory = 'touch' | 'display' | 'audio' | 'input' | 'controller';

export interface TestPage {
  href: string;
  label: string;
  /** One-line card text. */
  desc: string;
  category: TestCategory;
  /** CSS color for the card accent. */
  color: string;
  /** SVG path (24×24 viewBox, stroked). */
  icon: string;
}

export const CATEGORIES: { id: TestCategory; label: string; desc: string }[] = [
  { id: 'touch', label: 'Touch', desc: 'Touchscreens on phones, tablets and laptops.' },
  { id: 'display', label: 'Display', desc: 'Screen panels and pixels.' },
  { id: 'audio', label: 'Audio', desc: 'Microphones, speakers and headphones.' },
  { id: 'input', label: 'Mouse & Keyboard', desc: 'Mice, keyboards and click speed.' },
  { id: 'controller', label: 'Controller', desc: 'Gamepads and game controllers.' },
];

export const tests: TestPage[] = [
  {
    href: '/touch-screen-test',
    label: 'Touch Screen Test',
    desc: 'All touch modes in one lab',
    category: 'touch',
    color: 'var(--color-accent)',
    icon: 'M12 15a3 3 0 100-6 3 3 0 000 6zM12 3v2m0 14v2M3 12h2m14 0h2',
  },
  {
    href: '/multi-touch-test',
    label: 'Multi-Touch',
    desc: 'Count simultaneous fingers',
    category: 'touch',
    color: 'var(--color-violet)',
    icon: 'M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122',
  },
  {
    href: '/touch-screen-dead-zone-test',
    label: 'Dead Zone',
    desc: 'Map unresponsive areas',
    category: 'touch',
    color: 'var(--color-cyan)',
    icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z',
  },
  {
    href: '/touch-screen-sensitivity-test',
    label: 'Sensitivity',
    desc: 'Draw to check tracking',
    category: 'touch',
    color: 'var(--color-amber)',
    icon: 'M13 10V3L4 14h7v7l9-11h-7z',
  },
  {
    href: '/touch-screen-accuracy-test',
    label: 'Accuracy',
    desc: 'Tap targets, measure offset',
    category: 'touch',
    color: 'var(--color-pink)',
    icon: 'M12 21a9 9 0 100-18 9 9 0 000 18zm0-4a5 5 0 100-10 5 5 0 000 10zm0-4a1 1 0 100-2 1 1 0 000 2z',
  },
  {
    href: '/touch-sampling-rate-test',
    label: 'Sampling Rate',
    desc: 'Measure touch Hz',
    category: 'touch',
    color: 'var(--color-accent)',
    icon: 'M3 12h3l3-8 4 16 3-8h5',
  },
  {
    href: '/ghost-touch-test',
    label: 'Ghost Touch',
    desc: 'Catch phantom taps',
    category: 'touch',
    color: 'var(--color-error)',
    icon: 'M5 21V10a7 7 0 0114 0v11l-2.33-2-2.34 2L12 19l-2.33 2-2.34-2L5 21zM9.5 10h.01M14.5 10h.01',
  },
  {
    href: '/mic-test',
    label: 'Mic Test',
    desc: 'Record and play back your mic',
    category: 'audio',
    color: 'var(--color-violet)',
    icon: 'M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z',
  },
  {
    href: '/left-right-speaker-test',
    label: 'Left Right Speaker',
    desc: 'Check stereo channels',
    category: 'audio',
    color: 'var(--color-cyan)',
    icon: 'M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z',
  },
  {
    href: '/polling-rate-test',
    label: 'Polling Rate',
    desc: 'Measure mouse Hz',
    category: 'input',
    color: 'var(--color-amber)',
    icon: 'M12 3a6 6 0 00-6 6v6a6 6 0 0012 0V9a6 6 0 00-6-6zm0 0v5',
  },
  {
    href: '/cps-test',
    label: 'CPS Test',
    desc: 'Clicks per second, 1 to 60 s',
    category: 'input',
    color: 'var(--color-pink)',
    icon: 'M12 8v4l2.5 2.5M9 2h6M12 22a8 8 0 100-16 8 8 0 000 16z',
  },
  {
    href: '/right-click-cps-test',
    label: 'Right Click CPS',
    desc: 'Right button speed',
    category: 'input',
    color: 'var(--color-violet)',
    icon: 'M12 3a6 6 0 00-6 6v6a6 6 0 0012 0V9a6 6 0 00-6-6zm0 0v6h6',
  },
  {
    href: '/spacebar-cps-test',
    label: 'Spacebar CPS',
    desc: 'Space presses per second',
    category: 'input',
    color: 'var(--color-cyan)',
    icon: 'M4 14h16a1 1 0 011 1v3a1 1 0 01-1 1H4a1 1 0 01-1-1v-3a1 1 0 011-1zM8 10h8',
  },
  {
    href: '/mouse-double-click-test',
    label: 'Double Click',
    desc: 'Catch switch chatter',
    category: 'input',
    color: 'var(--color-error)',
    icon: 'M12 6a5 5 0 00-5 5v4a5 5 0 0010 0v-4a5 5 0 00-5-5zm0 0v4M3 5l2 1.5M2.5 10H5M21 5l-2 1.5M21.5 10H19',
  },
  {
    href: '/keyboard-polling-rate-test',
    label: 'Keyboard Polling',
    desc: 'Key event rate and Hz estimate',
    category: 'input',
    color: 'var(--color-accent)',
    icon: 'M3 7a1 1 0 011-1h16a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V7zM7 10h.01M11 10h.01M15 10h.01M7 14h10',
  },
  {
    href: '/keyboard-ghosting-test',
    label: 'Keyboard Ghosting',
    desc: 'Key rollover and blocked combos',
    category: 'input',
    color: 'var(--color-violet)',
    icon: 'M4 5h6v6H4zM14 5h6v6h-6zM4 15h16v4H4z',
  },
  {
    href: '/input-lag-test',
    label: 'Input Lag',
    desc: 'Browser delay and reaction time',
    category: 'input',
    color: 'var(--color-amber)',
    icon: 'M12 7v5l3 2M12 21a9 9 0 100-18 9 9 0 000 18z',
  },
  {
    href: '/controller-polling-rate-test',
    label: 'Controller Polling',
    desc: 'Gamepad update rate in Hz',
    category: 'controller',
    color: 'var(--color-pink)',
    icon: 'M6 8h12a4 4 0 014 4v1a4 4 0 01-7.2 2.4L13.5 14h-3l-1.3 1.4A4 4 0 012 13v-1a4 4 0 014-4zM7 11v3M5.5 12.5h3M16 12h.01M18 11h.01',
  },
];

export function testsInCategory(category: TestCategory): TestPage[] {
  return tests.filter(t => t.category === category);
}
