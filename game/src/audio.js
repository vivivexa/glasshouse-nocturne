// Tiny generated sounds for Glasshouse Nocturne.
// Every effect is a short WebAudio tone shaped at runtime — no audio
// files, no network — and every call is guarded so a browser that
// refuses audio simply stays silent instead of breaking the game.

let ctx = null;
let muted = false;

function ensureContext() {
  if (ctx) return ctx;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    ctx = new AudioCtor();
  } catch {
    ctx = null;
  }
  return ctx;
}

function tone(freq, duration, type, gainPeak, slideTo) {
  if (muted) return;
  const audio = ensureContext();
  if (!audio) return;
  try {
    if (audio.state === 'suspended') audio.resume();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const now = audio.currentTime;
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak || 0.08, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Audio is decoration; silence is always acceptable.
  }
}

export function soundPlant() {
  tone(320, 0.14, 'triangle', 0.07, 520);
}

export function soundWater() {
  tone(700, 0.22, 'sine', 0.05, 340);
}

export function soundHarvest() {
  tone(660, 0.12, 'triangle', 0.08);
  setTimeout(() => tone(880, 0.16, 'triangle', 0.08), 70);
}

export function soundSell() {
  tone(980, 0.1, 'square', 0.04);
  setTimeout(() => tone(1240, 0.14, 'square', 0.04), 60);
}

export function soundDay() {
  tone(440, 0.3, 'sine', 0.06, 660);
}

export function soundFestival() {
  [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.07), i * 110));
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
