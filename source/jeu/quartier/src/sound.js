/* Les sons, faits par le navigateur (aucun fichier) : bruits de l'atelier et voix des personnages en bips (syllabes chantées).
   Jamais une voix de synthèse qui grince. Un réglage coupe les bruits, un autre les bips. Vibration courte sur Android. */
/* La voix de chacun : hauteur (Hz), forme de l'onde, durée d'une syllabe (ms), écart de hauteur. */
export const VOICES = {
  bolt: { f: 740, w: "square", d: 70, j: .28, v: .045 },
  odette: { f: 330, w: "sine", d: 130, j: .12, v: .09 },
  ines: { f: 560, w: "triangle", d: 65, j: .3, v: .08 },
  tom: { f: 680, w: "triangle", d: 60, j: .35, v: .07 },
  malik: { f: 220, w: "square", d: 95, j: .15, v: .04 },
  diallo: { f: 150, w: "sine", d: 170, j: .1, v: .1 },
  nora: { f: 470, w: "triangle", d: 75, j: .2, v: .08 },
  jumeaux: { f: 620, w: "triangle", d: 55, j: .4, v: .07 },
  ferreira: { f: 390, w: "sine", d: 110, j: .22, v: .09 },
  niveau: { f: 300, w: "triangle", d: 120, j: .06, v: .08 },
  foule: { f: 0 }, toi: { f: 0 }, // la foule : le bruit de la foule (pas de bips) ; toi : les boutons du joueur
  narr: { f: 0 }
};
/* Le nombre de syllabes chantées pour un texte : à peu près une par voyelle groupée, entre 2 et 10. */
export function syllables(t) { const n = (String(t).toLowerCase().match(/[aeiouyàâéèêëîïôûù]+/g) || []).length; return Math.max(2, Math.min(10, Math.round(n * .6))); }

export function createSound(getSet) {
  let AC = null;
  const ctx = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) { AC = null; } return AC; };
  function tone(fs, d = .08, type = "triangle", v = .1, gap) {
    const A = ctx(); if (!A) return;
    const t0 = A.currentTime + .01, g0 = gap ?? d;
    fs.forEach((f, i) => {
      const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0 + i * g0);
      g.gain.setValueAtTime(.0001, t0 + i * g0); g.gain.exponentialRampToValueAtTime(v, t0 + i * g0 + .012);
      g.gain.exponentialRampToValueAtTime(.0005, t0 + i * g0 + d * 1.5);
      o.connect(g).connect(A.destination); o.start(t0 + i * g0); o.stop(t0 + i * g0 + d * 1.7);
    });
  }
  function noise(ms, v = .08, hp = 800) {
    const A = ctx(); if (!A) return;
    const n = Math.floor(A.sampleRate * ms / 1000), b = A.createBuffer(1, n, A.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain();
    s.buffer = b; f.type = "highpass"; f.frequency.value = hp; g.gain.value = v; s.connect(f).connect(g).connect(A.destination); s.start();
  }
  const SFX = {
    clac: () => tone([660, 990], .06, "triangle", .12),
    tick: () => tone([1100], .015, "square", .025),
    soft: () => tone([320, 250], .09, "sine", .08),
    saw: () => { noise(520, .07, 1400); tone([180, 210, 180, 210, 180], .05, "sawtooth", .025); },
    wood: () => { tone([140, 95], .08, "triangle", .14); noise(120, .05, 300); },
    win: () => tone([523, 659, 784, 1047], .1, "triangle", .1),
    pop: () => tone([500, 760], .04, "sine", .08),
    whoosh: () => noise(260, .05, 2200)
  };
  const S = {
    /* Un bruit de l'atelier (coupé par le réglage « sons »). */
    sfx(k) { const st = getSet(); if (!st.sons || !SFX[k]) return; try { SFX[k](); } catch (e) {} },
    /* La voix en bips d'un personnage pour une réplique (coupée par le réglage « bips »). */
    bips(who, text) {
      const st = getSet(), V = VOICES[who]; if (!st.bips || !V || !V.f) return;
      const n = syllables(text), q = /\?\s*$/.test(text), fs = [];
      let seed = [...String(text)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
      const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) % 1000) / 1000;
      for (let i = 0; i < n; i++) fs.push(V.f * (1 + (rnd() - .5) * V.j) * (q && i === n - 1 ? 1.35 : 1));
      try { tone(fs, V.d / 1000 * .8, V.w, V.v, V.d / 1000); } catch (e) {}
    },
    /* Une vibration courte (Android ; l'iPhone ne la permet pas dans une page). Coupée avec « moins d'effets ». */
    buzz(ms = 30) { const st = getSet(); if (!st.effets) return; try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} },
    unlock() { ctx(); }
  };
  return S;
}
