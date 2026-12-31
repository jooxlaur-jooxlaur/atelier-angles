/* ================= LE SON ================= */
let AC = null, master = null, musicG = null, nextBeat = 0, step = 0;
function audioOn() {
  if (AC) { if (AC.state === "suspended") AC.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  AC = new A(); master = AC.createGain(); master.gain.value = SAVE.mute ? 0 : 0.8; master.connect(AC.destination);
  musicG = AC.createGain(); musicG.gain.value = 0.2; musicG.connect(master);
  const nb = AC.createBuffer(1, AC.sampleRate, AC.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  SND.noise = nb; nextBeat = AC.currentTime + 0.1;
}
const SND = {
  noise: null,
  tone(f, t, dur, type = "sine", vol = 0.3, f2) { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02); },
  hiss(t, dur, f = 3000, vol = 0.2, dest) { if (!AC || !SND.noise) return; const s = AC.createBufferSource(); s.buffer = SND.noise; const fl = AC.createBiquadFilter(); fl.type = "highpass"; fl.frequency.value = f; const g = AC.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(fl); fl.connect(g); g.connect(dest || master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02); },
  tick() { if (AC) SND.tone(1900, AC.currentTime, 0.025, "square", 0.05); },
  clack() { if (!AC) return; const t = AC.currentTime; SND.tone(1500, t, 0.04, "square", 0.12); SND.tone(160, t, 0.09, "sine", 0.3, 90); vib(12); },
  land() { if (!AC) return; const t = AC.currentTime; SND.tone(2600, t, 0.03, "square", 0.08); SND.tone(110, t, 0.18, "sine", 0.4, 60); vib(15); },
  bail() { if (!AC) return; const t = AC.currentTime; SND.tone(620, t, 0.5, "sine", 0.25, 70); SND.tone(180, t + 0.55, 0.35, "sine", 0.3, 420); vib(40); },
  spray() { if (AC) SND.hiss(AC.currentTime, 0.4, 2600, 0.12); },
  glitch() { if (!AC) return; const t = AC.currentTime; for (let i = 0; i < 9; i++) SND.tone(80 + Math.random() * 900, t + i * 0.07, 0.07, "square", 0.07); SND.hiss(t, 0.7, 500, 0.15); },
  win() { if (!AC) return; const t = AC.currentTime; [440, 554, 659, 880].forEach((f, i) => SND.tone(f, t + i * 0.09, 0.3, "triangle", 0.16)); SND.hiss(t + 0.3, 0.6, 1200, 0.06); },
  card() { if (!AC) return; const t = AC.currentTime; [523, 659, 784, 1047, 1319].forEach((f, i) => SND.tone(f, t + i * 0.08, 0.4, "triangle", 0.15)); },
  drop() { if (AC) SND.tone(300, AC.currentTime, 0.25, "sine", 0.15, 90); },
  no() { SND.nb = (SND.nb || 0) + 1;   /* 0.44 : chaque refus se compte (la gare de triage : une voie sans aucun refus = une case) */ if (AC) SND.tone(240, AC.currentTime, 0.18, "triangle", 0.12, 200); },
};
function vib(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { } }
