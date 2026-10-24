// Microphone test: live level meter, short recordings with playback, and an optional
// live monitor. Audio stays in memory on this device and is never uploaded.

import { savePage, level as pushLevel } from './check-sheet';

const RECORD_MIME_TYPES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
// Meter range: -60 dBFS reads as empty, 0 dBFS as full.
const METER_FLOOR_DB = -60;
const QUIET_DB = -45;
const CLIP_LEVEL = 0.98;
const PEAK_HOLD_MS = 1500;
const NOTE_HOLD_MS = 1200;

const errorEl = document.getElementById('mic-error')!;
const intro = document.getElementById('mic-intro')!;
const panel = document.getElementById('mic-panel')!;
const allowBtn = document.getElementById('mic-allow-btn') as HTMLButtonElement;
const deviceSelect = document.getElementById('mic-device') as HTMLSelectElement;
const meter = document.getElementById('mic-meter')!;
const dbEl = document.getElementById('mic-db')!;
const levelNote = document.getElementById('mic-level-note')!;
const recordBtns = document.querySelectorAll<HTMLButtonElement>('[data-record]');
const recordStopBtn = document.getElementById('mic-record-stop') as HTMLButtonElement;
const recordStatus = document.getElementById('mic-record-status')!;
const playback = document.getElementById('mic-playback') as HTMLAudioElement;
const monitorToggle = document.getElementById('mic-monitor') as HTMLInputElement;
const stopBtn = document.getElementById('mic-stop-btn') as HTMLButtonElement;

let stream: MediaStream | null = null;
let audioCtx: AudioContext | null = null;
let source: MediaStreamAudioSourceNode | null = null;
let analyser: AnalyserNode | null = null;
let monitorGain: GainNode | null = null;
let samples: Float32Array<ArrayBuffer> | null = null;
let frame = 0;
let peakLevel = 0;
let peakAt = 0;
let clipAt = -Infinity;
let noteAt = 0;
let recorder: MediaRecorder | null = null;
let recordTimer = 0;
let playbackUrl = '';

function showError(message: string) {
  errorEl.textContent = message;
  errorEl.hidden = false;
}

function errorMessage(err: unknown): string {
  const name = err instanceof DOMException ? err.name : '';
  switch (name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'Microphone access was blocked. Click the lock or camera icon in the address bar, allow the microphone for this site, then press Allow Microphone again.';
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'No microphone was found. Plug in a headset or microphone, check it is enabled in your system sound settings, then try again.';
    case 'NotReadableError':
    case 'AbortError':
      return 'Your microphone is in use by another app or could not be started. Close apps like Zoom, Discord or Teams, then try again.';
    default:
      return 'The microphone could not be started. Try reloading the page, or use a different browser.';
  }
}

async function listDevices(selectedId?: string) {
  const devices = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput');
  deviceSelect.replaceChildren(
    ...devices.map((d, i) => new Option(d.label || `Microphone ${i + 1}`, d.deviceId))
  );
  if (selectedId && devices.some(d => d.deviceId === selectedId)) deviceSelect.value = selectedId;
}

async function startMic(deviceId?: string) {
  errorEl.hidden = true;
  if (!navigator.mediaDevices?.getUserMedia) {
    showError('Your browser does not support microphone access on this page. Use an up-to-date version of Chrome, Edge, Firefox or Safari.');
    return;
  }
  allowBtn.disabled = true;
  try {
    const next = await navigator.mediaDevices.getUserMedia({
      audio: deviceId ? { deviceId: { exact: deviceId } } : true,
    });
    releaseStream();
    stream = next;
    next.getAudioTracks()[0]?.addEventListener('ended', () => {
      if (stream !== next) return;
      stopMic();
      showError('The microphone was disconnected. Plug it back in, then press the button to turn it on again.');
    });
    connectAudio(next);
    const activeId = next.getAudioTracks()[0]?.getSettings().deviceId;
    await listDevices(activeId);
    intro.hidden = true;
    panel.hidden = false;
  } catch (err) {
    showError(errorMessage(err));
  } finally {
    allowBtn.disabled = false;
  }
}

function connectAudio(next: MediaStream) {
  audioCtx ??= new AudioContext();
  void audioCtx.resume();
  source?.disconnect();
  source = audioCtx.createMediaStreamSource(next);
  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 2048;
  samples = new Float32Array(analyser.fftSize);
  source.connect(analyser);
  monitorGain = audioCtx.createGain();
  monitorGain.gain.value = monitorToggle.checked ? 1 : 0;
  source.connect(monitorGain).connect(audioCtx.destination);
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(drawMeter);
}

let heardSaved = false;

function drawMeter() {
  if (!analyser || !samples) return;
  analyser.getFloatTimeDomainData(samples);
  let sumSquares = 0;
  let peak = 0;
  for (const s of samples) {
    sumSquares += s * s;
    peak = Math.max(peak, Math.abs(s));
  }
  const rms = Math.sqrt(sumSquares / samples.length);
  const db = rms > 0 ? 20 * Math.log10(rms) : -Infinity;
  const level = Math.max(0, Math.min(1, (db - METER_FLOOR_DB) / -METER_FLOOR_DB));
  const now = performance.now();

  if (level >= peakLevel || now - peakAt > PEAK_HOLD_MS) {
    peakLevel = level;
    peakAt = now;
  }
  if (peak >= CLIP_LEVEL) clipAt = now;

  meter.style.setProperty('--level', `${(level * 100).toFixed(1)}%`);
  pushLevel(level);
  meter.style.setProperty('--peak', `${(peakLevel * 100).toFixed(1)}%`);
  meter.setAttribute('aria-valuenow', String(Math.round(level * 100)));
  dbEl.textContent = Number.isFinite(db) ? `${Math.round(db)} dB` : '-∞ dB';

  // Hold each message for a moment so the live region isn't rewritten every frame.
  if (now - noteAt > NOTE_HOLD_MS) {
    let note: string;
    if (now - clipAt < PEAK_HOLD_MS) note = 'Clipping: your input is too loud. Lower the mic gain or move back a little.';
    else if (db < METER_FLOOR_DB + 5) note = 'No sound detected. Say something, or check the mic is not muted.';
    else if (db < QUIET_DB) note = 'Very quiet. Speak up, move closer, or raise the input level in your sound settings.';
    else {
      note = 'Your microphone is picking up sound.';
      if (!heardSaved) savePage('pass', 'Heard');
      heardSaved = true;
    }
    if (levelNote.textContent !== note) {
      levelNote.textContent = note;
      noteAt = now;
    }
  }
  frame = requestAnimationFrame(drawMeter);
}

function setRecordingUi(recording: boolean) {
  recordBtns.forEach(btn => (btn.disabled = recording));
  recordStopBtn.hidden = !recording;
}

function startRecording(seconds: number) {
  if (!stream) return;
  if (typeof MediaRecorder === 'undefined') {
    recordStatus.textContent = 'Recording is not supported in this browser.';
    return;
  }
  const mimeType = RECORD_MIME_TYPES.find(type => MediaRecorder.isTypeSupported(type));
  const chunks: Blob[] = [];
  recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
  recorder.addEventListener('dataavailable', e => {
    if (e.data.size) chunks.push(e.data);
  });
  recorder.addEventListener('stop', () => {
    window.clearInterval(recordTimer);
    setRecordingUi(false);
    if (!chunks.length) {
      recordStatus.textContent = 'Nothing was recorded. Try again.';
      return;
    }
    if (playbackUrl) URL.revokeObjectURL(playbackUrl);
    playbackUrl = URL.createObjectURL(new Blob(chunks, { type: recorder?.mimeType || mimeType || 'audio/webm' }));
    playback.src = playbackUrl;
    playback.hidden = false;
    recordStatus.textContent = 'Done. Press play to listen.';
    void playback.play().catch(() => {});
  });

  recorder.start();
  setRecordingUi(true);
  const end = performance.now() + seconds * 1000;
  const update = () => {
    const left = Math.max(0, Math.ceil((end - performance.now()) / 1000));
    recordStatus.textContent = `Recording… ${left}s`;
    if (left <= 0) stopRecording();
  };
  update();
  recordTimer = window.setInterval(update, 200);
}

function stopRecording() {
  window.clearInterval(recordTimer);
  if (recorder?.state === 'recording') recorder.stop();
}

function releaseStream() {
  stopRecording();
  stream?.getTracks().forEach(track => track.stop());
  stream = null;
}

function stopMic() {
  releaseStream();
  cancelAnimationFrame(frame);
  source?.disconnect();
  source = null;
  analyser = null;
  monitorToggle.checked = false;
  void audioCtx?.suspend();
  panel.hidden = true;
  intro.hidden = false;
  allowBtn.textContent = 'Turn Microphone Back On';
}

allowBtn.addEventListener('click', () => void startMic());
deviceSelect.addEventListener('change', () => void startMic(deviceSelect.value));
recordBtns.forEach(btn => btn.addEventListener('click', () => startRecording(Number(btn.dataset.record))));
recordStopBtn.addEventListener('click', stopRecording);
monitorToggle.addEventListener('change', () => {
  if (monitorGain) monitorGain.gain.value = monitorToggle.checked ? 1 : 0;
});
stopBtn.addEventListener('click', stopMic);
navigator.mediaDevices?.addEventListener?.('devicechange', () => {
  if (stream) void listDevices(deviceSelect.value);
});
