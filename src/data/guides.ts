// Single source of truth for guide metadata: page <title>/meta, schema.org data,
// bylines, and the cards on the /guides hub (listed in hub order).

export interface Guide {
  slug: string;
  /** Page <title> and article headline. */
  title: string;
  /** Meta description. */
  description: string;
  /** Card text on the /guides hub. */
  summary: string;
  /** Card tag on the /guides hub. */
  tag: string;
  /** schema.org articleSection. */
  section: string;
  /** Last breadcrumb label. */
  breadcrumb: string;
  readMinutes: number;
  /** YYYY-MM-DD */
  published: string;
  /** YYYY-MM-DD; set whenever the guide's content changes. */
  modified?: string;
  /** The test this guide sends readers to, shown in the strip at the end. */
  test: { href: string; label: string };
}

export interface Faq {
  question: string;
  answer: string;
}

export const AUTHOR = {
  name: 'Ritvik Kudalkar',
  url: 'https://touchscreentester.com/about',
};

export const guides: Guide[] = [
  {
    slug: 'how-to-fix-touch-screen-not-working',
    title: 'How to Fix a Touchscreen That Is Not Working (7-Step Diagnostic Guide)',
    description: 'Step-by-step diagnostic workflow to fix an unresponsive touchscreen on iPhone, Android, or Windows laptops. Isolate software bugs, charger EMI noise, and digitizer hardware failures.',
    summary: 'A methodical hardware and software troubleshooting triage to isolate whether your touch issues stem from operating system glitches, charger interference, or a cracked digitizer layer.',
    tag: 'Troubleshooting',
    section: 'Hardware Troubleshooting',
    breadcrumb: 'Fix Unresponsive Touchscreen',
    readMinutes: 8,
    published: '2026-09-24',
    test: { href: '/touch-screen-test', label: 'touch screen test' },
  },
  {
    slug: 'ghost-touch-causes-and-fixes',
    title: 'Ghost Touch on Phone or Laptop: Causes, Diagnostics & Fixes',
    description: 'Why does your screen tap, type, and scroll by itself? Comprehensive guide to diagnosing ghost touch, charger electromagnetic interference (EMI), ITO fractures, and static electricity.',
    summary: 'Why does your screen tap and scroll on its own? Explore the physics of electromagnetic interference (EMI), faulty power bricks, Indium Tin Oxide micro-fractures, and static buildup.',
    tag: 'Hardware Physics',
    section: 'Hardware Troubleshooting',
    breadcrumb: 'Ghost Touch Diagnostics',
    readMinutes: 7,
    published: '2026-09-24',
    modified: '2026-10-08',
    test: { href: '/ghost-touch-test', label: 'ghost touch test' },
  },
  {
    slug: 'digitizer-vs-display-panel',
    title: 'Touch Screen Digitizer vs Display Panel: What Is the Difference?',
    description: 'Understand the layers of modern screens: cover glass, ITO capacitive digitizers, OCA adhesive, and OLED/LCD panels. Know whether you need glass replacement or a full screen assembly.',
    summary: 'Understand the multi-layer anatomy of modern smartphone and laptop screens: cover glass, ITO capacitive grid, optically clear adhesive (OCA), AMOLED/IPS matrices, and In-Cell integration.',
    tag: 'Hardware Architecture',
    section: 'Hardware Architecture',
    breadcrumb: 'Digitizer vs Display Panel',
    readMinutes: 6,
    published: '2026-09-24',
    test: { href: '/touch-screen-dead-zone-test', label: 'dead zone test' },
  },
  {
    slug: 'touchscreen-sampling-rate-vs-refresh-rate',
    title: 'Touch Sampling Rate vs Refresh Rate: What Every User Should Know',
    description: 'Understand the difference between Touch Sampling Rate (Hz) and Display Refresh Rate (Hz). Discover how touch latency impacts mobile gaming and stylus drawing.',
    summary: 'Why do flagship phones boast 240Hz, 360Hz, or 480Hz touch polling when the screen only refreshes at 120Hz? Discover how input lag is calculated and why touch latency matters for gaming.',
    tag: 'Performance & Gaming',
    section: 'Display Performance',
    breadcrumb: 'Sampling Rate vs Refresh Rate',
    readMinutes: 6,
    published: '2026-09-24',
    modified: '2026-10-08',
    test: { href: '/touch-sampling-rate-test', label: 'touch sampling rate test' },
  },
  {
    slug: 'touch-screen-dead-zones-causes-and-repair',
    title: 'Touchscreen Dead Zones: Why Specific Areas Stop Responding & Fixes',
    description: 'Learn how projected capacitive electrode grids function, why drops cause localized horizontal or vertical dead zones, and how to verify if digitizers can be repaired.',
    summary: 'Learn how the capacitive electrode grid is wired, why drops cause localized horizontal or vertical dead bands, and how to verify if digitizer ribbon cables can be reseated or need full replacement.',
    tag: 'Repair & Diagnostics',
    section: 'Hardware Repair & Diagnostics',
    breadcrumb: 'Dead Zones Causes & Repair',
    readMinutes: 7,
    published: '2026-09-24',
    test: { href: '/touch-screen-dead-zone-test', label: 'dead zone test' },
  },
  {
    slug: 'how-to-test-phone-touch-screen',
    title: 'How to Test a Phone Touch Screen: Complete Smartphone Diagnostic Guide',
    description: 'Step-by-step guide to testing any smartphone touchscreen. Learn how to find dead zones, ghost touches, and multi-touch faults, and what each result means before you pay for a repair.',
    summary: 'Which tests to run on any smartphone, what healthy and faulty results look like, and what to try before paying for a screen repair.',
    tag: 'Device Guide',
    section: 'Device Diagnostics',
    breadcrumb: 'Phone Touch Screen Testing',
    readMinutes: 6,
    published: '2026-09-24',
    modified: '2026-10-08',
    test: { href: '/touch-screen-test', label: 'touch screen test' },
  },
  {
    slug: 'how-to-test-iphone-touch-screen',
    title: 'How to Test an iPhone Touch Screen: iOS & Safari Diagnostic Guide',
    description: 'How to test an iPhone or iPad touchscreen in Safari. Covers iOS gesture reserve zones, ProMotion 240Hz touch sampling, Touch Disease, third-party screens, and a pre-Apple Support checklist.',
    summary: 'How iOS gesture zones affect browser tests, what ProMotion 240Hz touch sampling changes, common iPhone touch failures, and a checklist before visiting Apple Support.',
    tag: 'Device Guide',
    section: 'Device Diagnostics',
    breadcrumb: 'iPhone Touch Screen Testing',
    readMinutes: 6,
    published: '2026-09-24',
    modified: '2026-10-08',
    test: { href: '/touch-screen-test', label: 'touch screen test' },
  },
  {
    slug: 'how-to-test-android-touch-screen',
    title: 'How to Test an Android Touch Screen: Built-in Tools & Browser Diagnostics',
    description: 'How to test an Android touchscreen on Samsung, Pixel, Motorola, Xiaomi and OnePlus. Compare built-in diagnostic codes with browser tests, enable Pointer Location, and fix common Android touch faults.',
    summary: "Compare Android's built-in diagnostic codes and Pointer Location with browser tests, and fix touch problems common on Samsung, Pixel, Xiaomi and OnePlus devices.",
    tag: 'Device Guide',
    section: 'Device Diagnostics',
    breadcrumb: 'Android Touch Screen Testing',
    readMinutes: 7,
    published: '2026-09-24',
    modified: '2026-10-08',
    test: { href: '/touch-screen-test', label: 'touch screen test' },
  },
  {
    slug: 'how-to-test-laptop-touchscreen',
    title: 'How to Test a Laptop Touchscreen: Windows, Surface & Chromebook Guide',
    description: 'How to test a touchscreen on Windows 2-in-1 laptops, Surface devices, and Chromebooks. Covers finger vs stylus input, hinge ribbon cable failures, and a Windows touchscreen troubleshooting walkthrough.',
    summary: 'Finger versus stylus input, the hinge ribbon cable failure behind most laptop touch problems, and a Windows touchscreen troubleshooting walkthrough.',
    tag: 'Device Guide',
    section: 'Device Diagnostics',
    breadcrumb: 'Laptop Touchscreen Testing',
    readMinutes: 6,
    published: '2026-09-24',
    modified: '2026-10-08',
    test: { href: '/touch-screen-test', label: 'touch screen test' },
  },
  {
    slug: 'mic-not-working-windows-11',
    title: 'Mic Not Working on Windows 11: 9 Fixes That Actually Work',
    description: 'Fix a mic that is not working on Windows 11: privacy settings, input device, levels, drivers and exclusive mode, then confirm it with a free mic test.',
    summary: 'Privacy toggles, the wrong default input, low levels, driver problems and exclusive mode: work through the fixes in order and confirm each one with a live mic test.',
    tag: 'Audio Fix',
    section: 'Audio Troubleshooting',
    breadcrumb: 'Mic Not Working on Windows 11',
    readMinutes: 7,
    published: '2026-10-25',
    test: { href: '/mic-test', label: 'mic test' },
  },
  {
    slug: 'one-earbud-or-speaker-quieter',
    title: 'One Earbud or Speaker Quieter Than the Other: Causes & Fixes',
    description: 'Why is one earbud or speaker quieter than the other? Centre the balance setting, clean the mesh, reset Bluetooth earbuds and test each channel online.',
    summary: 'Balance sliders, blocked mesh, Bluetooth sync glitches and failing drivers: find out why one side is quieter and how to fix it, with a left/right test to confirm.',
    tag: 'Audio Fix',
    section: 'Audio Troubleshooting',
    breadcrumb: 'One Side Quieter Than the Other',
    readMinutes: 6,
    published: '2026-10-25',
    test: { href: '/left-right-speaker-test', label: 'left right speaker test' },
  },
  {
    slug: 'mouse-polling-rate-explained',
    title: 'Mouse Polling Rate Explained: 125 Hz to 8000 Hz',
    description: 'What mouse polling rate is, how 125, 500, 1000 and 8000 Hz compare, how it differs from DPI and refresh rate, and which polling rate to use for gaming.',
    summary: 'How often your mouse reports to the PC, what 1000 Hz and 8000 Hz really change, how polling rate relates to DPI and refresh rate, and which setting to pick.',
    tag: 'Performance & Gaming',
    section: 'Input Performance',
    breadcrumb: 'Mouse Polling Rate Explained',
    readMinutes: 7,
    published: '2026-10-25',
    test: { href: '/polling-rate-test', label: 'polling rate test' },
  },
  {
    slug: 'how-to-fix-mouse-double-clicking',
    title: 'How to Fix a Mouse That Double Clicks (6 Fixes)',
    description: 'Mouse double clicking on a single click? Learn why switches chatter and fix it: static discharge, debounce time, warranty, contact cleaner or a new switch.',
    summary: 'Why worn and oxidised switches bounce, and how to fix it: static discharge, debounce settings, warranty claims, contact cleaner and switch replacement.',
    tag: 'Mouse Fix',
    section: 'Input Troubleshooting',
    breadcrumb: 'Fix Mouse Double Clicking',
    readMinutes: 6,
    published: '2026-10-25',
    test: { href: '/mouse-double-click-test', label: 'double click test' },
  },
  {
    slug: 'keyboard-ghosting-vs-n-key-rollover',
    title: 'Keyboard Ghosting vs N-Key Rollover Explained',
    description: 'What keyboard ghosting, blocking, 6KRO and NKRO mean, why some key combos fail in games, how keyboard matrices work, and how to test your keyboard.',
    summary: 'Why some key combinations fail, the difference between ghosting and blocking, what 6KRO and NKRO mean, and how to check and fix your keyboard.',
    tag: 'Keyboard Tech',
    section: 'Input Hardware',
    breadcrumb: 'Ghosting vs N-Key Rollover',
    readMinutes: 6,
    published: '2026-10-25',
    test: { href: '/keyboard-ghosting-test', label: 'keyboard ghosting test' },
  },
];

export function getGuide(slug: string): Guide {
  const guide = guides.find(g => g.slug === slug);
  if (!guide) throw new Error(`Unknown guide: ${slug}`);
  return guide;
}

/** Formats a YYYY-MM-DD date as "Oct 8, 2026", independent of the build machine's timezone. */
export function formatGuideDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
