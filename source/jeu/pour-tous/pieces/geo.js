/* LE FABRICANT DE FIGURES, en pièce commune (copié tel quel de jeu180-v11.html le 16 décembre 2026 ; la v11 garde sa copie).
   Pour les prochains morceaux assemblés avec assembler.py : des figures toujours justes, le minimum de nombres affichés.
   Testé seul par tests/fabricant.js. */
const GEO = (() => {
  const rad = d => d * Math.PI / 180, n360 = a => ((a % 360) + 360) % 360;
  function rng(seed) { let s = (seed >>> 0) || 0x9e3779b9; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const ri = (R, a, b) => a + Math.floor(R() * (b - a + 1));
  const pick = (R, arr) => arr[Math.floor(R() * arr.length)];
  const shuffle = (R, arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const U = d => [Math.cos(rad(d)), Math.sin(rad(d))];
  const line = (p, d) => ({ kind: "line", p, d: n360(d), a: -Infinity, b: Infinity });
  const ray = (p, d) => ({ kind: "ray", p, d: n360(d), a: 0, b: Infinity });
  const seg = (p, d, len) => ({ kind: "seg", p, d: n360(d), a: 0, b: len });
  const segAt = (P, d, h) => { const u = U(d); return { kind: "seg", p: [P[0] - h * u[0], P[1] - h * u[1]], d: n360(d), a: 0, b: 2 * h }; };   // un morceau de droite centré sur P
  const at = (t, s) => { const u = U(t.d); return [t.p[0] + s * u[0], t.p[1] + s * u[1]]; };
  const sOf = (t, P) => { const u = U(t.d); return (P[0] - t.p[0]) * u[0] + (P[1] - t.p[1]) * u[1]; };
  const offOf = (t, P) => { const u = U(t.d); return Math.abs(-(P[0] - t.p[0]) * u[1] + (P[1] - t.p[1]) * u[0]); };
  const onT = (t, P, e = 1e-6) => { if (offOf(t, P) > e) return false; const s = sOf(t, P); return s >= t.a - e && s <= t.b + e; };
  function meet(t1, t2) {
    if ((t1.d - t2.d) % 180 === 0) return null;
    const u = U(t1.d), v = U(t2.d), den = u[0] * v[1] - u[1] * v[0], dx = t2.p[0] - t1.p[0], dy = t2.p[1] - t1.p[1];
    const s = (dx * v[1] - dy * v[0]) / den; return [t1.p[0] + s * u[0], t1.p[1] + s * u[1]];
  }
  function clipDisk(t, Rc) {          // le morceau du trait qui tient dans le disque de rayon Rc (centré en 0)
    const u = U(t.d), pu = t.p[0] * u[0] + t.p[1] * u[1], c = t.p[0] * t.p[0] + t.p[1] * t.p[1] - Rc * Rc, D = pu * pu - c;
    if (D <= 0) return null; const s1 = -pu - Math.sqrt(D), s2 = -pu + Math.sqrt(D), lo = Math.max(t.a, s1), hi = Math.min(t.b, s2);
    if (hi - lo < 20) return null; return { kind: "seg", p: at(t, lo), d: t.d, a: 0, b: hi - lo, L: t.kind === "line" || !!t.L };   // L : une vraie ligne droite (elle portera un nom)
  }
  function crowded(F, dv, dl) {        // des croisements trop serrés pour être lus
    const V = F.V;
    for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) if (Math.hypot(V[i].P[0] - V[j].P[0], V[i].P[1] - V[j].P[1]) < dv) return true;
    for (const v of V) for (let ti = 0; ti < F.traits.length; ti++) { if (v.tr.includes(ti)) continue; const t = F.traits[ti], s = sOf(t, v.P); if (s > t.a - dl && s < t.b + dl && offOf(t, v.P) < dl) return true; }
    for (const t of F.traits) for (const v of V) { if (!onT(t, v.P)) continue; const s = sOf(t, v.P); if ((s - t.a > 1e-6 && s - t.a < dl) || (t.b - s > 1e-6 && t.b - s < dl)) return true; }
    return false;
  }
  const key = (v, a, b) => v + ":" + n360(a) + ":" + n360(b);
  const unkey = k => { const [v, a, b] = k.split(":").map(Number); return { v, a, b }; };

  /* ---------- la figure : ses sommets, ses angles ---------- */
  function build(F) {
    const T = F.traits, pts = [];
    const add = P => { if (pts.some(q => Math.hypot(q[0] - P[0], q[1] - P[1]) < 1e-4)) return; pts.push(P); };
    T.forEach((t, i) => {
      if (isFinite(t.a)) add(at(t, t.a)); if (isFinite(t.b)) add(at(t, t.b));
      for (let j = i + 1; j < T.length; j++) { const P = meet(t, T[j]); if (P && onT(t, P) && onT(T[j], P)) add(P); }
    });
    const V = [];
    pts.forEach(P => {
      const rays = [], tr = [];
      T.forEach((t, i) => {
        if (!onT(t, P)) return; tr.push(i); const s = sOf(t, P);
        if (s > t.a + 1e-6) rays.push(n360(t.d + 180));
        if (s < t.b - 1e-6) rays.push(t.d);
      });
      const r = [...new Set(rays)].sort((a, b) => a - b);
      if (r.length >= 2) V.push({ id: V.length, P, rays: r, tr });
    });
    const A = new Map();                     // tous les angles (non rentrants) : clé → { v, a, b, val, atom }
    V.forEach(v => {
      const n = v.rays.length;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        if (i === j) continue; const a = v.rays[i], b = v.rays[j], val = n360(b - a);
        if (val > 0 && val <= 180) A.set(key(v.id, a, b), { v: v.id, a, b, val, atom: j === (i + 1) % n });
      }
    });
    F.V = V; F.A = A;
    F.hasRay = (v, d) => V[v].rays.includes(n360(d));
    // les triangles : 3 sommets reliés 2 à 2 par un trait
    const link = (p, q) => T.findIndex(t => onT(t, V[p].P) && onT(t, V[q].P));
    const dirTo = (p, q, ti) => { const t = T[ti]; return sOf(t, V[q].P) > sOf(t, V[p].P) ? t.d : n360(t.d + 180); };
    F.tris = [];
    const nV = V.length;
    if (nV <= 40) for (let p = 0; p < nV; p++) for (let q = p + 1; q < nV; q++) {
      const pq = link(p, q); if (pq < 0) continue;
      for (let r = q + 1; r < nV; r++) {
        const pr = link(p, r), qr = link(q, r); if (pr < 0 || qr < 0 || pr === pq || qr === pq || pr === qr) continue;
        const ang = (x, y, z, txy, txz) => { const d1 = dirTo(x, y, txy), d2 = dirTo(x, z, txz); return n360(d2 - d1) <= 180 ? key(x, d1, d2) : key(x, d2, d1); };
        const ks = [ang(p, q, r, pq, pr), ang(q, p, r, pq, qr), ang(r, p, q, pr, qr)];
        if (ks.every(k => A.has(k)) && ks.reduce((s, k) => s + A.get(k).val, 0) === 180) F.tris.push({ v: [p, q, r], ks });
      }
    }
    // les parallèles marquées : pour chaque transversale, les sommets où elle coupe 2 traits du même groupe
    F.links = [];
    (F.par || []).forEach(g => {
      const gd = T[g[0]].d % 180;
      T.forEach((t, ti) => {
        if (g.includes(ti) || t.d % 180 === gd) return;
        const hits = [];
        g.forEach(gi => { const v = V.find(v => v.tr.includes(ti) && v.tr.includes(gi)); if (v) hits.push(v.id); });
        for (let i = 0; i < hits.length; i++) for (let j = 0; j < hits.length; j++) if (i !== j) F.links.push({ v: hits[i], w: hits[j], t: t.d % 180, g: gd });
      });
    });
    return F;
  }

  /* ---------- le raisonneur ---------- */
  const RULES = ["droit", "plat", "croix", "F", "Z", "tri"];   // « part » (ajouter, enlever) sert partout : toujours permise
  function closure(F, giv, rules, stop, maxR = 14) {
    const K = new Map();
    giv.m.forEach(k => K.set(k, { val: F.A.get(k).val, rule: "donne", prem: [], r: 0 }));
    for (let r = 1; r <= maxR; r++) {
      const N = new Map();
      const put = (k, val, rule, prem) => { if (!F.A.has(k) || K.has(k) || N.has(k)) return; N.set(k, { val, rule, prem, r }); };
      if (rules.has("droit")) giv.c.forEach(k => put(k, 90, "droit", ["code:" + k]));
      if (rules.has("plat")) F.V.forEach(v => v.rays.forEach(a => { if (v.rays.includes(n360(a + 180))) put(key(v.id, a, a + 180), 180, "plat", []); }));
      const byV = new Map();
      K.forEach((x, k) => { const u = unkey(k); if (!byV.has(u.v)) byV.set(u.v, []); byV.get(u.v).push({ k, a: u.a, b: u.b, val: x.val }); });
      byV.forEach((L, v) => {
        for (const x of L) for (const y of L) {
          if (x === y) continue;
          if (x.b === y.a && x.val + y.val <= 180 && n360(y.b - x.a) === x.val + y.val) put(key(v, x.a, y.b), x.val + y.val, "part", [x.k, y.k]);
          if (x.a === y.a && y.val < x.val) put(key(v, y.b, x.b), x.val - y.val, "part", [x.k, y.k]);
          if (x.b === y.b && y.val < x.val) put(key(v, x.a, y.a), x.val - y.val, "part", [x.k, y.k]);
        }
        if (rules.has("croix")) for (const x of L) if (x.val < 180 && F.hasRay(v, x.a + 180) && F.hasRay(v, x.b + 180)) put(key(v, x.a + 180, x.b + 180), x.val, "croix", [x.k]);
      });
      if (rules.has("F") || rules.has("Z")) F.links.forEach(l => {
        (byV.get(l.v) || []).forEach(x => {
          const da = x.a % 180, db = x.b % 180;
          if (!((da === l.t && db === l.g) || (da === l.g && db === l.t)) || x.val >= 180) return;
          if (rules.has("F") && F.hasRay(l.w, x.a) && F.hasRay(l.w, x.b)) put(key(l.w, x.a, x.b), x.val, "F", [x.k, "par"]);
          const eR = [x.a, x.b].find(d => n360(d) % 180 === l.t), Pa = F.V[l.v].P, Pb = F.V[l.w].P, inner = eR !== undefined && n360(Math.round(deg(Math.atan2(Pb[1] - Pa[1], Pb[0] - Pa[0])))) === n360(eR);   // interne : son côté sur (e) va vers l'autre croisement
          if (rules.has("Z") && inner && F.hasRay(l.w, x.a + 180) && F.hasRay(l.w, x.b + 180)) put(key(l.w, x.a + 180, x.b + 180), x.val, "Z", [x.k, "par"]);
        });
      });
      if (rules.has("tri")) F.tris.forEach(t => {
        const kn = t.ks.filter(k => K.has(k)); if (kn.length !== 2) return;
        const miss = t.ks.find(k => !K.has(k)); put(miss, 180 - kn.reduce((s, k) => s + K.get(k).val, 0), "tri", kn);
      });
      if (!N.size) break;
      N.forEach((x, k) => K.set(k, x));
      if (stop && K.has(stop)) break;
    }
    return K;
  }
  function proof(K, k) {             // les étapes, dans l'ordre où on les écrit
    const out = [], seen = new Set();
    const go = k => { if (seen.has(k) || !K.has(k)) return; seen.add(k); const x = K.get(k); x.prem.forEach(go); if (x.rule !== "donne") out.push({ k, ...x }); };
    go(k); return out;
  }

  /* ---------- le fabricant ---------- */
  // spec : { rules: [...], target, codes: [clés possibles], need: règle obligatoire, keepCodes, notMult5, minSteps, maxSteps, distract }
  function puzzle(F, R, spec) {
    const rules = new Set(spec.rules), T = spec.target, tv = F.A.get(T);
    if (!tv || (!tv.atom && !spec.anyT)) return null;   // anyT : le grand angle peut être la cible (la Part, « on colle »)
    if (spec.notMult5 && tv.val % 5 === 0) return null;
    const cand = [...F.A.entries()].filter(([k, a]) => a.atom && k !== T && a.val !== 90 && a.val < 180).map(([k]) => k).concat((spec.allow || []).filter(k => k !== T && F.A.has(k)));   // allow : le grand angle peut être donné
    let m = (spec.giveAt ? cand.filter(k => spec.giveAt.includes(unkey(k).v)) : cand).slice(), c = (spec.codes || []).slice();   // giveAt : les mesures utiles sont posées là (le F : sur l'autre croisement)
    const ok = (m, c) => closure(F, { m, c }, rules, T).has(T);
    if (!ok(m, c)) return null;
    // on enlève tant que la réponse se trouve encore (les codes en dernier : un angle droit se montre par son carré)
    for (const k of shuffle(R, m.slice())) { const m2 = m.filter(x => x !== k); if (ok(m2, c)) m = m2; }
    if (!spec.keepCodes) for (const k of shuffle(R, c.slice())) { const c2 = c.filter(x => x !== k); if (ok(m, c2)) c = c2; }
    let K = closure(F, { m, c }, rules, T), P = proof(K, T);
    if (spec.need && !P.some(s => s.rule === spec.need)) return null;
    const steps = P.length;
    if (spec.minSteps && steps < spec.minSteps) return null;
    if (spec.maxSteps && steps > spec.maxSteps) return null;
    // des mesures en trop (pièges), si elles ne raccourcissent pas le chemin
    const extra = [];
    for (const k of shuffle(R, cand.filter(k => !m.includes(k) && !(spec.avoidV || []).includes(unkey(k).v)))) {
      if (extra.length >= (spec.distract || 0)) break;
      const m2 = m.concat(extra, [k]), K2 = closure(F, { m: m2, c }, rules, T);
      if (proof(K2, T).length >= steps && F.A.get(k).val !== tv.val) extra.push(k);
    }
    const giv = m.concat(extra);
    K = closure(F, { m: giv, c }, rules, T); P = proof(K, T);
    // faster : la règle demandée doit faire gagner du chemin (la Croix se déduit aussi de 2 lignes : sans ce test, « 180 − le voisin » suffirait)
    if (spec.faster && spec.need) { const r0 = closure(F, { m: giv, c }, new Set(spec.rules.filter(r => r !== spec.need)), T).get(T); if (r0 && r0.r <= K.get(T).r) return null; }
    return { F, target: T, want: tv.val, giv, extra, codes: c, rules: spec.rules, proof: P, steps: P.length, K };
  }
  /* l'œil seul ne doit pas suffire : les mesures qui se devinent (multiples de 5) sont évitées où l'on veut */

  /* ---------- les familles de figures ---------- */
  const FAM = {
    /* le Coin : un angle droit (2 demi-droites ou 2 droites), 1 ou 2 demi-droites dedans */
    coin(R, o = {}) {
      const b = ri(R, 0, 359), sg = R() < 0.5 ? 1 : -1, O = [0, 0], tr = [];
      const legs = o.lines ? [line(O, b), line(O, b + 90)] : [ray(O, b), ray(O, b + sg * 90)];
      tr.push(...legs);
      let cuts;
      if (o.parts === 3) { let x, y; do { x = ri(R, 18, 54); y = ri(R, x + 18, 72); } while (90 - y < 18); cuts = [x, y]; }
      else { let x; do { x = ri(R, 18, 72); } while (Math.abs(x - 45) < 4); cuts = [x]; }
      cuts.forEach(c => tr.push(o.lines ? line(O, b + sg * c) : ray(O, b + sg * c)));
      const F = { traits: tr, par: [] };
      if (o.decor) decor(R, F, o.decor, O);
      let TQ = null;
      if (o.trap) {                      // le piège : 2 droites presque perpendiculaires (87° ou 94°…), sans carré
        const d = ri(R, 0, 179), e = (R() < 0.5 ? -1 : 1) * ri(R, 3, 6), far = 80 + ri(R, 0, 40), side = ri(R, 0, 359);
        TQ = [far * Math.cos(rad(side)), far * Math.sin(rad(side))]; F.traits.push(segAt(TQ, d, 50), segAt(TQ, d + 90 + e, 50));   // courts : ils ne passent pas dans le rapporteur
      }
      F.traits = F.traits.map(t => clipDisk(t, o.rc || 150)).filter(Boolean);
      build(F);
      if (!F.V.some(w => Math.hypot(w.P[0], w.P[1]) < 1e-6) || crowded(F, o.dv || 36, o.dl || 30)) return null;
      const v = F.V.find(v => Math.hypot(v.P[0], v.P[1]) < 1e-6).id;
      const trap = TQ ? (F.V.find(w => Math.hypot(w.P[0] - TQ[0], w.P[1] - TQ[1]) < 1e-4) || {}).id : undefined;
      const lo = sg > 0 ? b : n360(b - 90), code = key(v, lo, lo + 90);
      // l'angle demandé : une des parts du coin
      const edges = [0, ...cuts, 90].map(c => n360(b + sg * c));
      const parts = []; for (let i = 0; i < edges.length - 1; i++) parts.push(sg > 0 ? key(v, edges[i], edges[i + 1]) : key(v, edges[i + 1], edges[i]));
      return { F, v, targets: shuffle(R, parts), parts, codes: [code], lo, trap, legs: [lo, n360(lo + 90)] };
    },
    /* la Ligne : une ligne droite, 1 ou 2 demi-droites qui partent d'un de ses points (o.coin : l'une fait un angle droit, codé) */
    ligne(R, o = {}) {
      const b = ri(R, 0, 359), sg = R() < 0.5 ? 1 : -1, O = [0, 0], tr = [line(O, b)];
      let cuts;
      if (o.coin) { const x = R() < 0.5 ? ri(R, 22, 68) : ri(R, 112, 158); cuts = x < 90 ? [x, 90] : [90, x]; }
      else if (o.parts === 3) { let x, y; do { x = ri(R, 22, 130); y = ri(R, x + 22, 158); } while (Math.abs(x - 90) < 4 || Math.abs(y - 90) < 4 || Math.abs(y - x - 90) < 4); cuts = [x, y]; }
      else { let x; do { x = ri(R, 22, 158); } while (Math.abs(x - 90) < 5); cuts = [x]; }
      cuts.forEach(c => tr.push(ray(O, b + sg * c)));
      const F = { traits: tr, par: [] };
      if (o.decor) decor(R, F, o.decor, O);
      let TQ = null;
      if (o.trap) {                      // le piège : 2 traits qui se rejoignent avec un petit coude (172° à 175°) : pas une droite
        const d = ri(R, 0, 359), e = (R() < 0.5 ? -1 : 1) * ri(R, 5, 8), far = 85 + ri(R, 0, 35), side = ri(R, 0, 359);
        TQ = [far * Math.cos(rad(side)), far * Math.sin(rad(side))]; F.traits.push(seg(TQ, d, 72), seg(TQ, d + 180 + e, 72));
      }
      F.traits = F.traits.map(t => clipDisk(t, o.rc || 150)).filter(Boolean);
      build(F);
      if (!F.V.some(w => Math.hypot(w.P[0], w.P[1]) < 1e-6) || crowded(F, o.dv || 36, o.dl || 30)) return null;
      const v = F.V.find(v => Math.hypot(v.P[0], v.P[1]) < 1e-6).id;
      const trap = TQ ? (F.V.find(w => Math.hypot(w.P[0] - TQ[0], w.P[1] - TQ[1]) < 1e-4) || {}).id : undefined;
      if (o.trap && (trap === undefined || F.V[trap].rays.length !== 2)) return null;
      const edges = [0, ...cuts, 180].map(c => n360(b + sg * c));
      const parts = []; for (let i = 0; i < edges.length - 1; i++) parts.push(sg > 0 ? key(v, edges[i], edges[i + 1]) : key(v, edges[i + 1], edges[i]));
      const codes = o.coin ? parts.filter(k => F.A.get(k).val === 90) : [];
      const targets = shuffle(R, parts.filter(k => F.A.get(k).val !== 90));
      return { F, v, targets, parts, codes, trap, legs: [b, n360(b + 180)], lo: sg > 0 ? b : n360(b + 180) };
    },
    /* la Part : 2 ou 3 angles collés (même sommet, un côté commun, chacun de son côté) ; le grand angle = leur somme.
       o.add : on cherche le grand angle (on colle) ; sinon on cherche une part (le grand moins les autres) */
    part(R, o = {}) {
      const b = ri(R, 0, 359), sg = R() < 0.5 ? 1 : -1, O = [0, 0];
      let T; do { T = ri(R, o.parts === 3 ? 80 : 50, 165); } while (Math.abs(T - 90) < 6);
      let cuts;
      if (o.parts === 3) { let x, y, n = 0; do { x = ri(R, 20, T - 40); y = ri(R, x + 20, T - 20); } while (++n < 50 && (Math.abs(x - 90) < 5 || Math.abs(y - 90) < 5 || Math.abs(y - x - 90) < 5)); cuts = [x, y]; }
      else { let x; do { x = ri(R, 20, T - 20); } while (Math.abs(x - T / 2) < 4 || Math.abs(x - 90) < 5); cuts = [x]; }
      const tr = [ray(O, b), ray(O, b + sg * T)];
      cuts.forEach(c => tr.push(ray(O, b + sg * c)));
      const F = { traits: tr, par: [] };
      if (o.decor) decor(R, F, o.decor, O);
      F.traits = F.traits.map(t => clipDisk(t, o.rc || 150)).filter(Boolean);
      build(F);
      if (!F.V.some(w => Math.hypot(w.P[0], w.P[1]) < 1e-6) || crowded(F, o.dv || 36, o.dl || 30)) return null;
      const v = F.V.find(v => Math.hypot(v.P[0], v.P[1]) < 1e-6).id;
      if (F.V[v].rays.length !== cuts.length + 2) return null;   // un trait du décor passe par le sommet : on recommence
      const edges = [0, ...cuts, T].map(c => n360(b + sg * c));
      const parts = []; for (let i = 0; i < edges.length - 1; i++) parts.push(sg > 0 ? key(v, edges[i], edges[i + 1]) : key(v, edges[i + 1], edges[i]));
      const lo = sg > 0 ? edges[0] : edges[edges.length - 1], total = key(v, lo, lo + T);
      if (!F.A.has(total)) return null;
      // le piège : le grand angle et une de ses parts ont le même sommet et un côté commun… mais ils se recouvrent (pas adjacents).
      // Son côté commun : le bord du grand angle le plus loin du mur (on ne le confond pas avec le mur au doigt)
      let trapPart = null;
      if (o.trap) { const leg = cuts[0] > T - cuts[0] ? edges[0] : edges[edges.length - 1], pk = parts.find(k => { const u = unkey(k); return u.a === leg || u.b === leg; }); trapPart = { leg, part: pk }; }
      return { F, v, targets: o.add ? [total] : shuffle(R, parts), parts, total, add: !!o.add, codes: [], legs: [lo, n360(lo + T)], lo, cutsD: cuts.map(c => n360(b + sg * c)), trap: o.trap ? v : undefined, trapPart };
    },
    /* la Croix : 2 droites qui se coupent (o.lines 3 : une 3e droite par le même point ; o.ray : une demi-droite dans un des 4 angles).
       Le piège : une « fausse croix » loin du sommet : une droite et 2 demi-droites presque alignées (174 à 177°), sans nom */
    croix(R, o = {}) {
      const b = ri(R, 0, 179), O = [0, 0]; let x; do { x = ri(R, 30, 150); } while (Math.abs(x - 90) < 8);
      const tr = [line(O, b), line(O, b + x)];
      if (o.lines === 3) {
        let y, n = 0, ok = false;
        while (!ok && ++n < 80) { y = ri(R, 25, 155); const s = [0, Math.min(x, y), Math.max(x, y), 180]; ok = [1, 2, 3].every(i => s[i] - s[i - 1] >= 25 && Math.abs(s[i] - s[i - 1] - 90) >= 6); }
        if (!ok) return null; tr.push(line(O, b + y));
      }
      let cut = null;
      if (o.ray) {
        const secs = [[b, x], [b + x, 180 - x], [b + 180, x], [b + 180 + x, 180 - x]].filter(s => s[1] >= 50), s = secs[ri(R, 0, secs.length - 1)];
        let p, n = 0; do { p = ri(R, 22, s[1] - 22); } while (++n < 40 && (Math.abs(p - 90) < 6 || Math.abs(s[1] - p - 90) < 6 || Math.abs(p - s[1] / 2) < 4));
        cut = n360(s[0] + p); tr.push(ray(O, cut));
      }
      const F = { traits: tr, par: [] };
      if (o.decor) decor(R, F, o.decor, O);
      let TQ = null, trapRays = null;
      if (o.trap) {
        const d = ri(R, 0, 179), d2 = d + ri(R, 35, 145), e = (R() < 0.5 ? -1 : 1) * ri(R, 5, 8), far = 85 + ri(R, 0, 35), side = ri(R, 0, 359);
        TQ = [far * Math.cos(rad(side)), far * Math.sin(rad(side))]; trapRays = [n360(d2), n360(d2 + 180 + e)];
        F.traits.push({ ...segAt(TQ, d, 62), L: true }, seg(TQ, trapRays[0], 72), seg(TQ, trapRays[1], 72));
      }
      F.traits = F.traits.map(t => clipDisk(t, o.rc || 150)).filter(Boolean);
      build(F);
      if (!F.V.some(w => Math.hypot(w.P[0], w.P[1]) < 1e-6) || crowded(F, o.dv || 36, o.dl || 30)) return null;
      const v = F.V.find(v => Math.hypot(v.P[0], v.P[1]) < 1e-6).id;
      if (F.V[v].rays.length !== 2 * (o.lines === 3 ? 3 : 2) + (cut === null ? 0 : 1)) return null;   // un trait du décor passe par le sommet : on recommence
      const trap = TQ ? (F.V.find(w => Math.hypot(w.P[0] - TQ[0], w.P[1] - TQ[1]) < 1e-4) || {}).id : undefined;
      if (o.trap && (trap === undefined || F.V[trap].rays.length !== 4)) return null;
      let targets = shuffle(R, [...F.A.entries()].filter(([, a]) => a.atom && a.v === v).map(([k]) => k));
      if (cut !== null) targets.sort((p, q) => { const t = k => { const u = unkey(k); return u.a === cut || u.b === cut ? 0 : 1; }; return t(p) - t(q); });   // d'abord une des 2 parts coupées par la demi-droite
      return { F, v, targets, parts: [], codes: [], trap, trapRays, legs: [n360(b), n360(b + 180)], lo: n360(b), cutsD: F.V[v].rays.slice() };
    },
    /* le F : 2 droites parallèles (d) // (d'), une 3e droite (e) les coupe ; l'angle demandé est sur (d'), une mesure sur (d).
       Le piège : une droite presque parallèle (3 à 6° d'écart) qui coupe (e) plus loin, sans « // » */
    f(R, o = {}) {
      const b = ri(R, 0, 179); let x; do { x = ri(R, 50, 130); } while (Math.abs(x - 90) < 8);
      const gap = ri(R, 52, 72), sd = R() < 0.5 ? 1 : -1, nb = [-Math.sin(rad(b)) * sd, Math.cos(rad(b)) * sd];
      const A = [nb[0] * gap / 2, nb[1] * gap / 2], B = [-A[0], -A[1]], O = [0, 0];
      const tr = [line(A, b), line(B, b), line(O, b + x)];
      const F = { traits: tr.slice(), par: [[0, 1]] };
      if (o.decor) { decor(R, F, o.decor, O); if (F.traits.slice(3).some(t => { const df = Math.abs(((t.d - b) % 180 + 180) % 180); return df < 25 || df > 155; })) return null; }   // le décor n'est jamais presque parallèle : ce serait un piège pas encore présenté
      let TQ = null;
      if (o.trap) {
        const tt = tr[2], s0 = Math.abs(sOf(tt, meet(tt, tr[0]))), s1 = (R() < 0.5 ? 1 : -1) * (s0 + ri(R, 40, 50)), e = (R() < 0.5 ? -1 : 1) * ri(R, 3, 6);
        TQ = at(tt, s1); F.traits.push(line(TQ, b + e));
      }
      const nT = F.traits.length;
      F.traits = F.traits.map(t => clipDisk(t, o.rc || 160)).filter(Boolean);
      if (F.traits.length !== nT) return null;   // les numéros des traits comptent (les parallèles, le piège)
      build(F);
      // chaque trait s'arrête un peu après son dernier croisement : la figure se resserre, les 2 croisements restent grands à l'écran
      F.traits = F.traits.map((t, i) => { const ss = F.V.filter(q => q.tr.includes(i)).map(q => sOf(t, q.P)); if (!ss.length) return t; const lo = Math.max(t.a, Math.min(...ss) - (o.ext || 48)), hi = Math.min(t.b, Math.max(...ss) + (o.ext || 48)); return { kind: "seg", p: at(t, lo), d: t.d, a: 0, b: hi - lo, L: t.L }; });
      build(F);
      if (crowded(F, o.dv || 36, o.dl || 30)) return null;
      const vAt = P => (F.V.find(q => Math.hypot(q.P[0] - P[0], q.P[1] - P[1]) < 1e-4) || {}).id;
      const Pw = meet(tr[2], tr[0]), Pv = meet(tr[2], tr[1]), w = vAt(Pw), v = vAt(Pv);
      if (v === undefined || w === undefined || F.V[v].rays.length !== 4 || F.V[w].rays.length !== 4) return null;   // un trait du décor passe par un croisement : on recommence
      const trap = TQ ? vAt(TQ) : undefined;
      if (o.trap && (trap === undefined || F.V[trap].rays.length !== 4)) return null;
      const tTo = sOf(tr[2], Pw) > sOf(tr[2], Pv) ? n360(b + x) : n360(b + x + 180);   // de (d') vers (d), le long de (e)
      const targets = shuffle(R, [...F.A.entries()].filter(([, a]) => a.atom && a.v === v).map(([k]) => k));
      return { F, v, w, targets, parts: [], codes: [], trap, trapLine: TQ ? nT - 1 : undefined, legs: [n360(b), n360(b + 180)], lo: n360(b), cutsD: [n360(tTo + 180), tTo], tTo, dW: [n360(b), n360(b + 180)] };
    },
    /* pour tester le raisonneur : des droites au hasard, des parallèles marquées, des angles droits codés */
    melange(R, o = {}) {
      const n = o.n || ri(R, 3, 6), tr = [], par = [];
      const dirs = [];
      for (let i = 0; i < n; i++) {
        let d; if (i > 0 && R() < 0.3) d = dirs[ri(R, 0, dirs.length - 1)] + (R() < 0.5 ? 0 : 90); else d = ri(R, 0, 179);
        dirs.push(n360(d) % 180); tr.push(line([ri(R, -120, 120), ri(R, -90, 90)], d));
      }
      const groups = {}; tr.forEach((t, i) => { const g = t.d % 180; (groups[g] = groups[g] || []).push(i); });
      Object.values(groups).forEach(g => { if (g.length > 1) par.push(g); });
      if (o.tri) { const A = [ri(R, -100, -40), ri(R, -70, -20)], a = ri(R, 25, 80), b = ri(R, 25, 80); const L1 = line(A, 0), L2 = line(A, a), B = [A[0] + ri(R, 120, 200), A[1]], L3 = line(B, 180 - b); tr.push(L1, L2, L3); }
      const F = { traits: tr, par };
      build(F);
      F.codeKeys = [...F.A.entries()].filter(([, a]) => a.val === 90).map(([k]) => k);
      return { F };
    },
  };
  /* des traits en plus, loin du sommet : du décor, et parfois un piège (un angle qui a l'air droit, sans carré) */
  function decor(R, F, n, O) {
    for (let i = 0; i < n; i++) {
      for (let n = 0; n < 20; n++) {
        const d = ri(R, 0, 179), far = 60 + ri(R, 0, 60), side = ri(R, 0, 359), L = line([O[0] + far * Math.cos(rad(side)), O[1] + far * Math.sin(rad(side))], d);
        if (offOf(L, O) >= 45) { F.traits.push(L); break; }
      }
    }
  }
  return { clipDisk, crowded, rng, ri, pick, shuffle, U, line, ray, seg, segAt, at, sOf, meet, onT, key, unkey, build, closure, proof, puzzle, FAM, RULES, n360 };
})();
