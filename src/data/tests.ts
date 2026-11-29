// Single source of truth for test pages: the /tests hub, the homepage check-sheet list,
// MoreTestsGrid, the mobile menu and the check-sheet dialog all read from this list (in display order).
// The footer stays hand-written.

export type TestCategory = 'touch' | 'display' | 'audio' | 'input' | 'controller';

export interface TestPage {
  href: string;
  label: string;
  /** One-line card text. */
  desc: string;
  category: TestCategory;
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
  },
  {
    href: '/multi-touch-test',
    label: 'Multi-Touch',
    desc: 'Count simultaneous fingers',
    category: 'touch',
  },
  {
    href: '/touch-screen-dead-zone-test',
    label: 'Dead Zone',
    desc: 'Map unresponsive areas',
    category: 'touch',
  },
  {
    href: '/touch-screen-sensitivity-test',
    label: 'Sensitivity',
    desc: 'Draw to check tracking',
    category: 'touch',
  },
  {
    href: '/touch-screen-accuracy-test',
    label: 'Accuracy',
    desc: 'Tap targets, measure offset',
    category: 'touch',
  },
  {
    href: '/touch-sampling-rate-test',
    label: 'Sampling Rate',
    desc: 'Measure touch Hz',
    category: 'touch',
  },
  {
    href: '/ghost-touch-test',
    label: 'Ghost Touch',
    desc: 'Catch phantom taps',
    category: 'touch',
  },
  {
    href: '/dead-pixel-test',
    label: 'Dead Pixel',
    desc: 'Solid colours to spot bad pixels',
    category: 'display',
  },
  {
    href: '/stuck-pixel-fixer',
    label: 'Stuck Pixel Fixer',
    desc: 'Flash a stuck pixel to free it',
    category: 'display',
  },
  {
    href: '/backlight-bleed-test',
    label: 'Backlight Bleed',
    desc: 'Black screen to find light leaks',
    category: 'display',
  },
  {
    href: '/mic-test',
    label: 'Mic Test',
    desc: 'Record and play back your mic',
    category: 'audio',
  },
  {
    href: '/left-right-speaker-test',
    label: 'Left Right Speaker',
    desc: 'Check stereo channels',
    category: 'audio',
  },
  {
    href: '/polling-rate-test',
    label: 'Polling Rate',
    desc: 'Measure mouse Hz',
    category: 'input',
  },
  {
    href: '/cps-test',
    label: 'CPS Test',
    desc: 'Clicks per second, 1 to 60 s',
    category: 'input',
  },
  {
    href: '/right-click-cps-test',
    label: 'Right Click CPS',
    desc: 'Right button speed',
    category: 'input',
  },
  {
    href: '/spacebar-cps-test',
    label: 'Spacebar CPS',
    desc: 'Space presses per second',
    category: 'input',
  },
  {
    href: '/mouse-double-click-test',
    label: 'Double Click',
    desc: 'Catch switch chatter',
    category: 'input',
  },
  {
    href: '/keyboard-polling-rate-test',
    label: 'Keyboard Polling',
    desc: 'Key event rate and Hz estimate',
    category: 'input',
  },
  {
    href: '/keyboard-ghosting-test',
    label: 'Keyboard Ghosting',
    desc: 'Key rollover and blocked combos',
    category: 'input',
  },
  {
    href: '/input-lag-test',
    label: 'Input Lag',
    desc: 'Browser delay and reaction time',
    category: 'input',
  },
  {
    href: '/controller-polling-rate-test',
    label: 'Controller Polling',
    desc: 'Gamepad update rate in Hz',
    category: 'controller',
  },
];

export function testsInCategory(category: TestCategory): TestPage[] {
  return tests.filter(t => t.category === category);
}
