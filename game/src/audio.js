// Tiny synthesized sound kit: no audio files, everything is oscillators.
let ctx = null, muted = false;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur = .16, type = 'sine', vol = .12, when = 0, slide = 0) {
  if (muted) return; const a = ac(); if (!a) return;
  const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .05);
}
export const sfx = {
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
  found(combo = 1) { const base = 620 + Math.min(combo, 8) * 55; tone(base, .18, 'sine', .14); tone(base * 1.5, .24, 'sine', .11, .07); },
  miss() { tone(170, .22, 'triangle', .12, 0, -70); },
  hint() { tone(880, .3, 'sine', .08); tone(1174, .36, 'sine', .07, .1); },
  tick() { tone(1050, .06, 'square', .035); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, .34, 'sine', .12, i * .1)); },
  over() { [392, 330, 262].forEach((f, i) => tone(f, .4, 'triangle', .11, i * .16)); },
  click() { tone(740, .07, 'sine', .07); },
};
