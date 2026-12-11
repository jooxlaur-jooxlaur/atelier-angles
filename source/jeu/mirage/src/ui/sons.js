// Les sons, fabriqués par le code (WebAudio) : rien à télécharger, aucune licence.
let ctx = null, on = true, master = null;
export function sonsActifs(v) { if (v !== undefined) on = v; return on; }
function A() {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination); }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
export const reveil = () => A();
function tone(f, t0, dur, type = "sine", vol = 0.3, f2) {
  const c = A(); if (!c || !on) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(t0, dur, vol = 0.2, hp = 800) {
  const c = A(); if (!c || !on) return;
  const n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + t0;
  s.buffer = b; f.type = "highpass"; f.frequency.value = hp; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(master); s.start(t);
}
export const S = {
  toucher: () => tone(660, 0, 0.06, "triangle", 0.12),
  clac: () => { tone(180, 0, 0.12, "square", 0.25, 90); noise(0, 0.05, 0.25, 2000); tone(1320, 0.05, 0.08, "triangle", 0.12); },
  tour: () => { [392, 523, 659, 784].forEach((f, i) => tone(f, i * 0.06, 0.18, "triangle", 0.18)); },
  rate: () => { tone(330, 0, 0.14, "sine", 0.2); tone(262, 0.12, 0.2, "sine", 0.18); },
  tir: () => tone(900 + Math.random() * 200, 0, 0.05, "square", 0.04, 500),
  mort: () => { noise(0, 0.16, 0.12, 1200); tone(520, 0, 0.18, "sine", 0.12, 1400); },
  fuite: () => { tone(110, 0, 0.3, "sawtooth", 0.15, 60); },
  vague: () => { noise(0, 0.5, 0.08, 300); tone(220, 0, 0.5, "sine", 0.15, 440); },
  victoire: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.25, "triangle", 0.2)); },
  etoile: () => { tone(1047, 0, 0.2, "triangle", 0.2); tone(1568, 0.08, 0.3, "triangle", 0.15); },
  nouveau: () => { [440, 554, 659, 880].forEach((f, i) => tone(f, i * 0.09, 0.3, "sine", 0.18)); },
};
