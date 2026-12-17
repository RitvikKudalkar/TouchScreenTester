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
  fingersUsed: number;
  fingersDetected: number;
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
    tested: '2026-12-18',
    runs: [
      { refresh: 60, rounds: [[120, 122], [120, 121], [120, 122]], method: 'Coalesced pointer events', samplesPerEvent: 2, fingersUsed: 5, fingersDetected: 5, fingersReported: 5, squares: [91, 91], ghostTouches: 0 },
      { refresh: 120, rounds: [[120, 122], [120, 121], [120, 122]], method: 'Coalesced pointer events', samplesPerEvent: 1, fingersUsed: 6, fingersDetected: 6, fingersReported: 5, squares: [91, 91], ghostTouches: 0 },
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
