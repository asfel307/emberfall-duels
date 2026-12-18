// Procedural WebAudio feedback: no audio files, sounds are built on the first
// user gesture and pitch rises slightly as combos chain.

let context = null;
let muted = false;

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

function tone(frequency, seconds, type, gainValue, delay = 0) {
  const audio = ensureContext();
  if (!audio || muted) return;
  const start = audio.currentTime + delay;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + seconds + 0.02);
}

export function playCardSound(suit, comboStep = 0) {
  const base = { ember: 220, tide: 330, thorn: 262, star: 440 }[suit] || 300;
  const lift = 1 + comboStep * 0.08;
  tone(base * lift, 0.16, "triangle", 0.12);
  tone(base * 1.5 * lift, 0.2, "sine", 0.08, 0.05);
}

export function playHitSound(heavy = false) {
  tone(heavy ? 82 : 118, heavy ? 0.34 : 0.2, "sawtooth", 0.1);
  tone(heavy ? 55 : 74, 0.3, "square", 0.05, 0.02);
}

export function playShieldSound() {
  tone(520, 0.18, "sine", 0.08);
  tone(780, 0.22, "sine", 0.06, 0.06);
}

export function playComboSound() {
  [523, 659, 784, 1046].forEach((note, index) => tone(note, 0.22, "triangle", 0.1, index * 0.07));
}

export function playEndTurnSound() {
  tone(196, 0.18, "triangle", 0.09);
  tone(147, 0.26, "triangle", 0.09, 0.1);
}

export function playWinSound() {
  [392, 523, 659, 784, 1046].forEach((note, index) => tone(note, 0.4, "triangle", 0.11, index * 0.13));
}

export function playLoseSound() {
  [330, 262, 196, 131].forEach((note, index) => tone(note, 0.45, "sine", 0.11, index * 0.18));
}
