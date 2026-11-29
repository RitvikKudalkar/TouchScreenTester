// Dead pixel and backlight bleed tests: open the full-screen colour panel, then ask what the
// visitor saw and record the answer on the check sheet.
import { openPanel, type PanelColor } from './screen-panel';
import { savePage, level, type Verdict } from './check-sheet';

const root = document.getElementById('screen-color-tester');
if (root) {
  const colors: PanelColor[] = JSON.parse(root.dataset.colors ?? '[]');
  const startBtn = document.getElementById('screen-start') as HTMLButtonElement;
  const verdictBox = document.getElementById('screen-verdict')!;
  const verdictMsg = document.getElementById('screen-verdict-msg')!;
  const againBtn = document.getElementById('screen-again') as HTMLButtonElement;
  const swatches = root.querySelectorAll<HTMLElement>('[data-swatch]');
  const answers = verdictBox.querySelectorAll<HTMLButtonElement>('[data-verdict]');

  const MESSAGES: Record<Verdict, string> = {
    pass: 'Good news: no faults found. Saved to your check sheet.',
    info: 'A little glow in a dark room is normal on most LCD screens. Saved to your check sheet.',
    fail: 'Saved to your check sheet. Read the fixes below before you decide on a repair or return.',
  };

  function start() {
    verdictBox.hidden = true;
    openPanel({
      colors,
      onStep: (i) => {
        swatches.forEach((s, j) => { s.dataset.on = String(j === i); });
        level((i + 1) / colors.length);
      },
      onClose: (completed) => {
        swatches.forEach(s => { s.dataset.on = 'false'; });
        if (completed) {
          answers.forEach(b => b.setAttribute('aria-pressed', 'false'));
          verdictMsg.textContent = '';
          verdictBox.hidden = false;
          verdictBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
          answers[0]?.focus({ preventScroll: true });
        } else {
          startBtn.focus();
        }
      },
    });
  }

  startBtn.addEventListener('click', start);
  againBtn.addEventListener('click', start);
  answers.forEach(btn => {
    btn.addEventListener('click', () => {
      const verdict = btn.dataset.verdict as Verdict;
      answers.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      verdictMsg.textContent = MESSAGES[verdict];
      level(1, verdict === 'fail' ? 'fail' : 'pass');
      savePage(verdict, btn.dataset.summary ?? '');
    });
  });
}
