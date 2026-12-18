// Real results from /phone-check, newest last. Each entry is one physical phone, touched by a person.
// Never add simulated, estimated or spec-sheet numbers here, and keep every result, dull ones included.

export interface PhoneRun {
  /** Display refresh rate measured while the circles were drawn, in Hz. */
  refresh: number;
  /** One [average, peak] pair per round, in Hz. */
  rounds: [average: number, peak: number][];
  /** Browser method reported by the check. */
  method: 'Coalesced pointer events' | 'Dispatched events';
  samplesPerEvent: number;
  /** null until we know both numbers for sure. */
  fingers: { used: number; detected: number } | null;
  /** navigator.maxTouchPoints */
  fingersReported: number;
  squares: [filled: number, total: number];
  ghostTouches: number;
}

export interface PhoneResult {
  name: string;
  model: string;
  system: string;
  browser: string;
  screenProtector: boolean;
  screenReplaced: boolean | null;
  /** null when the browser does not say (Safari). */
  charging: boolean | null;
  /** YYYY-MM-DD */
  tested: string;
  runs: PhoneRun[];
}

/** The page stays out of search until it covers this many phones. */
export const MIN_PHONES_TO_INDEX = 5;

export const phones: PhoneResult[] = [
  {
    name: 'Samsung Galaxy S24',
    model: 'SM-S921B',
    system: 'Android 17',
    browser: 'Chrome 159',
    screenProtector: true,
    screenReplaced: false,
    charging: false,
    tested: '2026-12-18',
    runs: [
      { refresh: 60, rounds: [[120, 122], [120, 121], [120, 122]], method: 'Coalesced pointer events', samplesPerEvent: 2, fingers: { used: 5, detected: 5 }, fingersReported: 5, squares: [91, 91], ghostTouches: 0 },
      { refresh: 120, rounds: [[120, 122], [120, 121], [120, 122]], method: 'Coalesced pointer events', samplesPerEvent: 1, fingers: { used: 6, detected: 6 }, fingersReported: 5, squares: [91, 91], ghostTouches: 0 },
    ],
  },
  {
    name: 'iPhone 13',
    model: '',
    system: 'iOS',
    browser: 'Safari 27.2',
    screenProtector: true,
    screenReplaced: false,
    charging: null,
    tested: '2026-12-18',
    runs: [
      // Fingers: the check said 4 detected but 2 used, so the count waits for a repeat.
      { refresh: 59, rounds: [[118, 120], [119, 120], [120, 120]], method: 'Coalesced pointer events', samplesPerEvent: 1.99, fingers: null, fingersReported: 5, squares: [88, 88], ghostTouches: 0 },
    ],
  },
  {
    name: 'Samsung Galaxy M14 5G',
    model: 'SM-M146B',
    system: 'Android 15',
    browser: 'Chrome 158',
    screenProtector: true,
    screenReplaced: false,
    charging: false,
    tested: '2026-12-18',
    runs: [
      { refresh: 90, rounds: [[90, 90], [90, 90], [90, 90]], method: 'Coalesced pointer events', samplesPerEvent: 1.01, fingers: { used: 2, detected: 2 }, fingersReported: 5, squares: [72, 72], ghostTouches: 0 },
    ],
  },
  {
    name: 'Samsung Galaxy A52s 5G',
    model: 'SM-A528B',
    system: 'Android 14',
    browser: 'Samsung Internet 31',
    screenProtector: true,
    screenReplaced: false,
    charging: false,
    tested: '2026-12-18',
    runs: [
      { refresh: 120, rounds: [[121, 121], [121, 121], [121, 121]], method: 'Coalesced pointer events', samplesPerEvent: 1, fingers: { used: 6, detected: 6 }, fingersReported: 5, squares: [128, 128], ghostTouches: 0 },
    ],
  },
  {
    name: 'iPhone 15 Plus',
    model: '',
    system: 'iOS',
    browser: 'Safari 27.2',
    screenProtector: true,
    screenReplaced: false,
    charging: null,
    tested: '2026-12-18',
    runs: [
      { refresh: 59, rounds: [[120, 120], [120, 120], [120, 120]], method: 'Coalesced pointer events', samplesPerEvent: 1.97, fingers: { used: 1, detected: 1 }, fingersReported: 5, squares: [104, 104], ghostTouches: 0 },
    ],
  },
];

export const resultsIndexable = phones.length >= MIN_PHONES_TO_INDEX;

/** The middle round's average, so one unusual round can't move the result. */
export function middleRate(run: PhoneRun): number {
  const sorted = run.rounds.map(([average]) => average).sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}
