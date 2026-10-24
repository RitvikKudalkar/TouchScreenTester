// The check sheet: each test's latest verdict, kept in this browser only.
// Tool scripts call save(); the header, test lists and sheet dialog listen for 'tst:sheet'.
// Every storage access is wrapped, so a blocked localStorage just means nothing is remembered.

export type Verdict = 'pass' | 'fail' | 'info';

export interface SheetEntry {
  verdict: Verdict;
  /** Short result shown in lists, e.g. "10 points" or "8.4 CPS". */
  summary: string;
  /** Epoch ms. */
  at: number;
}

export type Sheet = Record<string, SheetEntry>;

const KEY = 'check-sheet-v1';
export const SHEET_EVENT = 'tst:sheet';

export function load(): Sheet {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function write(sheet: Sheet) {
  try {
    localStorage.setItem(KEY, JSON.stringify(sheet));
  } catch {
    // Storage blocked: the result still shows on this page.
  }
  window.dispatchEvent(new CustomEvent(SHEET_EVENT, { detail: sheet }));
}

/** Record a result. `testId` is the test page path, e.g. "/cps-test". */
export function save(testId: string, verdict: Verdict, summary: string) {
  try {
    const sheet = load();
    sheet[testId] = { verdict, summary, at: Date.now() };
    write(sheet);
  } catch {
    // Never let the sheet break a test.
  }
}

export function clear() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Ignore.
  }
  window.dispatchEvent(new CustomEvent(SHEET_EVENT, { detail: {} }));
}

/** Push a 0..1 level to the page's ten-disc status band. */
export function level(value: number, tone: 'pass' | 'fail' = 'pass') {
  window.dispatchEvent(new CustomEvent('tst:level', { detail: { value: Math.max(0, Math.min(1, value)), tone } }));
}

/** The current page's test id ("/cps-test"), with build.format 'file' extensions dropped. */
export function here(): string {
  return location.pathname.replace(/(\.html)?\/?$/, '') || '/';
}

/** Record a result for the page the visitor is on. */
export function savePage(verdict: Verdict, summary: string) {
  save(here(), verdict, summary);
}
