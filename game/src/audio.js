// Tiny WebAudio chimes, made on the fly — no sound files to load.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  found(combo) {
    const base = 660 + Math.min(combo, 8) * 55;
    tone(base, 0, 0.22, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.3, 'sine', 0.14);
  },
  miss() {
    tone(180, 0, 0.25, 'triangle', 0.14);
    tone(140, 0.08, 0.3, 'triangle', 0.1);
  },
  hint() {
    tone(880, 0, 0.18, 'sine', 0.1);
    tone(1174, 0.12, 0.24, 'sine', 0.1);
  },
  win() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.42, 'sine', 0.16));
  },
  lose() {
    [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.4, 'triangle', 0.13));
  },
  tick() {
    tone(1050, 0, 0.06, 'square', 0.04);
  },
};
