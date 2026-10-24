// Left/right speaker test. Tones are generated with Web Audio, so there are no files to load.
// Each side gets its own gain into a ChannelMerger, which hard-routes the tone to one
// channel and works in every browser with Web Audio (StereoPannerNode is missing in old Safari).

import { savePage } from './check-sheet';

type Channel = 'left' | 'right' | 'both' | 'sweep';

const TONE_HZ = 440;
const BEEP_ON_S = 0.3;
const BEEP_PERIOD_S = 0.5;
const BEEP_COUNT = 6;
const SWEEP_S = 5;
const RAMP_S = 0.02;
const LABELS: Record<Channel, string> = {
  left: 'Playing left',
  right: 'Playing right',
  both: 'Playing both',
  sweep: 'Sweeping left to right',
};
const PAN_POSITION: Record<Exclude<Channel, 'sweep'>, number> = { left: 0, right: 100, both: 50 };

const errorEl = document.getElementById('speaker-error')!;
const nowEl = document.getElementById('speaker-now')!;
const panDot = document.querySelector<HTMLElement>('#speaker-pan .pan-dot')!;
const channelBtns = document.querySelectorAll<HTMLButtonElement>('[data-channel]');
const stopBtn = document.getElementById('speaker-stop-btn') as HTMLButtonElement;
const volumeInput = document.getElementById('speaker-volume') as HTMLInputElement;
const volumeValue = document.getElementById('speaker-volume-value')!;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let voice: { osc: OscillatorNode; channel: Channel; start: number; end: number } | null = null;
let frame = 0;

function volumeGain(): number {
  // Squared so the slider feels even; capped well below full scale.
  const v = Number(volumeInput.value) / 100;
  return v * v * 0.6;
}

function audio(): AudioContext | null {
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) {
      errorEl.textContent = 'Your browser does not support Web Audio, so it cannot play test tones. Use an up-to-date version of Chrome, Edge, Firefox or Safari.';
      errorEl.hidden = false;
      return null;
    }
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = volumeGain();
    master.connect(ctx.destination);
  }
  // Browsers only allow audio after a user gesture; every call here comes from a click.
  void ctx.resume();
  return ctx;
}

const played = new Set<string>();

function play(channel: Channel) {
  const c = audio();
  if (!c || !master) return;
  stop();
  played.add(channel);
  const sides = (['left', 'right'] as const).filter(side => played.has(side) || played.has('both') || played.has('sweep'));
  savePage('info', sides.length === 2 ? 'Both sides played' : `${sides[0] === 'left' ? 'Left' : 'Right'} side played`);

  const t0 = c.currentTime + 0.03;
  const duration = channel === 'sweep' ? SWEEP_S : BEEP_COUNT * BEEP_PERIOD_S;
  const osc = c.createOscillator();
  osc.type = 'triangle';
  osc.frequency.value = TONE_HZ;
  const envelope = c.createGain();
  const left = c.createGain();
  const right = c.createGain();
  const merger = c.createChannelMerger(2);
  osc.connect(envelope);
  envelope.connect(left).connect(merger, 0, 0);
  envelope.connect(right).connect(merger, 0, 1);
  merger.connect(master);

  envelope.gain.setValueAtTime(0, t0);
  if (channel === 'sweep') {
    // Equal-power pan from hard left to hard right.
    const steps = 64;
    const leftCurve = new Float32Array(steps);
    const rightCurve = new Float32Array(steps);
    for (let i = 0; i < steps; i++) {
      const angle = (i / (steps - 1)) * (Math.PI / 2);
      leftCurve[i] = Math.cos(angle);
      rightCurve[i] = Math.sin(angle);
    }
    left.gain.setValueCurveAtTime(leftCurve, t0, duration);
    right.gain.setValueCurveAtTime(rightCurve, t0, duration);
    envelope.gain.linearRampToValueAtTime(1, t0 + 0.05);
    envelope.gain.setValueAtTime(1, t0 + duration - 0.05);
    envelope.gain.linearRampToValueAtTime(0, t0 + duration);
  } else {
    // "Both" sends a little less to each side so it isn't louder than one channel alone.
    left.gain.value = channel === 'left' ? 1 : channel === 'both' ? 0.7 : 0;
    right.gain.value = channel === 'right' ? 1 : channel === 'both' ? 0.7 : 0;
    for (let i = 0; i < BEEP_COUNT; i++) {
      const on = t0 + i * BEEP_PERIOD_S;
      envelope.gain.setValueAtTime(0, on);
      envelope.gain.linearRampToValueAtTime(1, on + RAMP_S);
      envelope.gain.setValueAtTime(1, on + BEEP_ON_S - RAMP_S);
      envelope.gain.linearRampToValueAtTime(0, on + BEEP_ON_S);
    }
  }

  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
  const current = { osc, channel, start: t0, end: t0 + duration };
  voice = current;
  osc.addEventListener('ended', () => {
    if (voice === current) finish();
  });
  render();
  animate();
}

function stop() {
  if (!voice) return;
  const { osc } = voice;
  voice = null;
  try {
    osc.stop();
  } catch {
    // Already stopped.
  }
  finish();
}

function finish() {
  voice = null;
  cancelAnimationFrame(frame);
  panDot.hidden = true;
  nowEl.textContent = 'Pick a channel';
  render();
}

function render() {
  channelBtns.forEach(btn => {
    const active = voice?.channel === btn.dataset.channel;
    btn.setAttribute('aria-pressed', String(active));
    if (btn.classList.contains('speaker-pad')) btn.dataset.active = String(active);
  });
  if (voice) nowEl.textContent = LABELS[voice.channel];
}

function animate() {
  cancelAnimationFrame(frame);
  if (!voice || !ctx) return;
  const position = voice.channel === 'sweep'
    ? Math.min(1, Math.max(0, (ctx.currentTime - voice.start) / (voice.end - voice.start))) * 100
    : PAN_POSITION[voice.channel];
  panDot.style.setProperty('--pan', `${position}%`);
  panDot.hidden = false;
  frame = requestAnimationFrame(animate);
}

channelBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const channel = btn.dataset.channel as Channel;
    if (voice?.channel === channel) stop();
    else play(channel);
  });
});
stopBtn.addEventListener('click', stop);
volumeInput.addEventListener('input', () => {
  volumeValue.textContent = `${volumeInput.value}%`;
  if (master && ctx) master.gain.setTargetAtTime(volumeGain(), ctx.currentTime, 0.02);
});
