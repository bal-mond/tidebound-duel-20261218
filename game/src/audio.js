// audio.js — tiny WebAudio synth: blips, splashes and a win flourish.
// No audio files, nothing loaded; created lazily on first user gesture.
let ctx = null;
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur = 0.12, type = 'sine', gain = 0.08, when = 0, slide = 0) {
  const ac = ensure(); if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export const sfx = {
  draw: () => tone(660, 0.09, 'triangle', 0.05, 0, 240),
  play: () => { tone(392, 0.12, 'triangle', 0.09); tone(587, 0.14, 'triangle', 0.07, 0.06); },
  surge: () => tone(880, 0.2, 'sawtooth', 0.04, 0, 440),
  hit: () => tone(160, 0.16, 'square', 0.07, 0, -90),
  heal: () => { tone(523, 0.15, 'sine', 0.07); tone(784, 0.2, 'sine', 0.07, 0.09); },
  turn: () => tone(440, 0.1, 'triangle', 0.05),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.09, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'sine', 0.08, i * 0.16)),
};
