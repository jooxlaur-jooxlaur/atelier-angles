/* ================= LES MIROIRS · LA BANDE : le rebond (19 décembre 2026) =================
   Le 1er changement de style du jeu (jeu-entier.md, section 10 bis) : plus de trajet, plus de plateau. Une salle vue de dessus,
   un mur (une ligne droite), une balle de lumière, une lampe à allumer. On VISE (le rider tourne autour du point du mur, au doigt,
   comme le phare des Rails), puis on TIRE.
   La leçon de « Rebonds » 0.2 (l'adulte, 16 décembre : « j'ai essayé le nombre affiché mais je ne savais pas trop pourquoi ») :
   aucun nombre n'est à l'écran avant d'être né d'un tir du joueur (le tir « mesure » ; le garde-fou le vérifie).
   Les tirs :
     geste   : une grosse lampe, tout le chemin en pointillé (rebond compris) : on allume à l'œil
     geste2  : le pointillé s'arrête au mur ; un tir raté laisse sa trace pour corriger (3 ratés : le pointillé revient en entier)
     mesure  : on tire où on veut ; la trace reste : « ELLE ARRIVE À 40° », « ELLE REPART À 40° » ; un 2e tir à un autre angle :
               la balle s'arrête au mur, le joueur MONTRE où elle repartira (il tourne le chemin de sortie), puis il la relâche et voit ;
               puis seulement la règle en mots
     aide1   : dessin vrai ; le chemin de la lampe porte son angle avec le mur ; il faut arriver au même angle, juste
     tordu   : le dessin est tordu (connu depuis les Rails) : seul le nombre fait gagner ; au tir juste, le dessin se remet droit
     ligne   : le mur est une ligne droite ; le nombre est de l'autre côté du mur : 125° + ? = 180° (la 2e règle des Rails ressert)
     droit   : un trait droit sur le mur (petit carré) ; le nombre part du trait : 50° + ? = 90° (la 1re règle des Rails ressert)
     droit2  : la même chose, tordue ; le calcul à trous seulement après une chute
     mix…    : sans aide, les 3 façons mélangées (lire, 90, 180 : au joueur de voir laquelle) ; 3 réussites du premier coup = la carte REBOND (en 2 temps, comme les autres)
   La sauvegarde : SAVE.m4 = { vu (la règle a été vue), c (cases), card { day, ok }, b (riders) }.
   La scène : enter, update, draw, down, move, up, key, press, st ; debut.js lui passe la main quand G.ph === "bande". */
const BANDE = (() => {
  const B = { list: [], k: 0, mode: "aim", direct: /[?&]miroirs/.test(location.search) },   // ?miroirs : l'adulte qui essaie entre ici sans avoir les cartes des Rails (rien n'est changé dans sa partie des Rails)
    M4 = () => (SAVE.m4 = SAVE.m4 || { c: 0 });
  const fig = (id, e, s, dr, o = {}) => ({ id, e, s, dr, x: (o.lin ? 180 : 90) - e, tot: o.lin ? 180 : 90, calc: !!(o.perp || o.lin), rider: true, ...o });   // perp : le nombre part du trait droit (90) ; lin : il est de l'autre côté du mur (180)
  const rnd = (kind, used) => { let e, dr, g = 0; do { e = 5 * (3 + Math.floor(Math.random() * 13)); dr = e + (Math.random() < 0.5 ? -1 : 1) * (15 + 5 * Math.floor(Math.random() * 3)); } while ((e === 45 || used.includes(e) || dr < 15 || dr > 75 || dr === 45 || dr === 90 - e) && ++g < 400); used.push(e); return fig("", e, Math.random() < 0.5 ? -1 : 1, dr, { perp: kind === "P", lin: kind === "L" }); };
  const mix = (pat, pre, o) => { const used = [35, 65, 40, 25, 55]; return [...pat].map((ch, i) => ({ ...rnd(ch, used), id: pre + (i + 1), eqAfter: 2, ...o })); };
  const DEBUT = () => [
    { id: "geste", e: 60, s: 1, free: true, big: true, full: true, hand: true, rider: true, hello: "DES RIDERS ATTENDENT DANS LE NOIR. ALLUME LEUR LAMPE." },
    { id: "geste2", e: 30, s: -1, free: true, big: true, rider: true },
    { id: "mesure", s: 1, mes: true },
  ];
  const FIGS = () => [fig("aide1", 35, -1, null), fig("tordu", 65, 1, 40, { hello: "CE DESSIN EST TORDU. SEULS LES NOMBRES SONT VRAIS." }), fig("ligne", 55, 1, null, { lin: true, eqHelp: true }), fig("droit", 40, -1, null, { perp: true, eqHelp: true }), fig("droit2", 25, 1, 50, { perp: true, eqAfter: 1 })];
  const canConf = () => { const m = SAVE.m4; return !!(m && m.card && !m.card.ok && m.card.day !== today()); };
  const cur = () => B.list[B.k], ans = () => cur().e;
  const chain = (list, then) => { let i = 0; const nx = () => { if (i >= list.length) return then(); const [s, f] = list[i++]; if (f) f(); B.wait = { s, col: C.wht, t: 0, then: nx }; }; nx(); };
  function bui() {
    const land = W > H * 1.2 && H < 600, m = 12;
    if (land) { const w = 204, x = W - w - m; return { land, V: { x: 0, y: 0, w: x - m, h: H }, go: [x, H - m - 56, w, 56], cap: [x + w / 2, 118, w, H - m - 56 - 58], eqY: H - m - 56 - 28 }; }
    return { land, V: { x: 0, y: 170, w: W, h: H - 170 - 80 }, go: [m, H - m - 56, W - 2 * m, 56], cap: [W / 2, 66, W - 24, 126], eqY: 148 };
  }
  function arrive() {
    const sh = cur(); Object.assign(B, { mode: "aim", a: 45, raw: 45, falls: 0, given: false, msg: null, wait: null, un: 0, eqOn: false, traces: [], mz: 0, tr: null, old: null, m1: null, pm: false, pa: 45, pred: null, ha: null, pmoved: false, idle: 0, moved: false, lit: false, fly: null, t0: performance.now() });
    if (sh.free && sh.id === "geste") intro("tir", "geste");
    if (!sh.free && !sh.mes) { if (sh.perp) intro("bperp", sh.id); else if (sh.lin) intro("blin", sh.id); else intro("blampe", sh.id); }
    const first = sh.card && !M4().hello;
    if (sh.hello || first || (B.run === "conf" && B.k === 0)) { B.lock = true; B.wait = { s: sh.hello || (first ? "SANS AIDE. 3 RÉUSSITES DU PREMIER COUP : TA CARTE." : "CONFIRME TA CARTE : 2 TIRS SANS AIDE."), col: C.wht, t: 0, then() { B.lock = false; if (first) { M4().hello = true; save(); } } }; } else B.lock = false;
    jlog("tir", { n: B.k + 1, nom: sh.id, lampe: sh.e === undefined ? "" : sh.e, donne: sh.lin ? sh.x + " de l'autre côté du mur" : sh.perp ? sh.x + " depuis le trait droit" : sh.free || sh.mes ? "" : sh.e + " depuis le mur", dessin: sh.dr == null ? "vrai" : "tordu (lampe à " + sh.dr + ")" });
  }
  B.enter = () => {
    const m = M4(); KNOWN.clear(); INTROS.length = 0; ["angle", "carre", "plat", "degre", "calcul", "question", "tordu", "cases"].forEach(x => KNOWN.add(x));
    B.run = canConf() ? "conf" : m.card ? "encore" : m.vu ? "figures" : "tout"; B.crew = 0; B.confOk = 0; B.show = false; B.k = 0; B.t = 0;
    if (B.run !== "tout") ["tir", "barc", "bsort"].forEach(x => KNOWN.add(x));
    if (B.run === "conf" || B.run === "encore") ["blampe", "bperp", "blin"].forEach(x => KNOWN.add(x));
    B.list = B.run === "conf" ? mix(Math.random() < 0.5 ? "PL" : "LP", "conf", { conf: true, eqAfter: 99 }) : B.run === "encore" ? mix(["DPLP", "LPDL", "PLDL"][Math.floor(Math.random() * 3)], "encore", {}) : (B.run === "tout" ? DEBUT() : []).concat(FIGS(), mix(["DPLPDL", "PLDLPD", "LDPDLP"][Math.floor(Math.random() * 3)], "mix", { card: true }));
    jlog("DÉPART", { partie: "les miroirs (" + B.run + ")", ecran: W + "×" + H }); arrive();
  };
  const snap = () => { if (Math.abs(B.raw - B.a) < 3.5) return; const t = clamp(5 * Math.round(B.raw / 5), 5, 85); if (t !== B.a) { B.a = t; B.idle = 0; B.moved = true; if (t % 10 === 0) SND.tick(); } };
  function aim(p) {   // le rider tourne autour du point du mur : l'angle se compte depuis le mur, de son côté
    const g = B.geo, sh = cur(); if (!g || !sh || B.mode !== "aim" || B.wait || B.given || B.lock) return;
    const u = g.hz ? p[0] - g.M[0] : p[1] - g.M[1], v = g.hz ? p[1] - g.M[1] : p[0] - g.M[0], dx = (B.pm ? 1 : -1) * sh.s * u, dy = v;   // (le long du mur, puis vers la salle ; pendant la prédiction, c'est le chemin de sortie qu'on tourne, de l'autre côté)
    if (Math.hypot(dx, dy) < Math.max(18, g.R * 0.2)) return;   // tout près du point du mur, le doigt n'est pas écouté
    const raw = dy < 0 ? (dx > 0 ? 5 : 85) : clamp(Math.atan2(dy, dx) * 180 / Math.PI, 5, 85);   // (au-dessus du mur : on reste au bord)
    if (B.pm) { if (Math.abs(raw - B.pa) >= 3.5) { const t = clamp(5 * Math.round(raw / 5), 5, 85); if (t !== B.pa) { B.pa = t; B.idle = 0; B.pmoved = true; if (t % 10 === 0) SND.tick(); } } return; }
    B.raw = raw; snap();
  }
  function why(sh, a) {
    if (sh.free) return sh.full ? "LE POINTILLÉ DOIT TOUCHER LA LAMPE." : "REGARDE SA TRACE, ET CORRIGE.";
    if (sh.dr != null && a === sh.dr) return "LE DESSIN EST TORDU : LA VUE MENT. " + (sh.calc ? "CALCULE." : "LIS LE NOMBRE.");
    if (sh.lin) return "LE MUR EST UNE LIGNE DROITE : " + sh.x + "° + ? = 180°.";
    if (sh.perp) return a === sh.x ? sh.x + "°, C'EST DEPUIS LE TRAIT DROIT. TON TIR SE COMPTE DEPUIS LE MUR." : "LE PETIT CARRÉ : " + sh.x + "° + ? = 90°.";
    return "ELLE REPART COMME ELLE ARRIVE. TU ARRIVES À " + a + "°, LA LAMPE EST À " + sh.e + "°.";
  }
  function fire() {
    const sh = cur(); if (!sh || B.mode !== "aim" || B.wait || B.lock || (B.given && B.a !== ans())) return;
    if (sh.mes && B.pm) { B.msg = null; B.fly = { t: 0.4, a: B.ha, hit: false, b: true }; B.mode = "fly"; SND.clack(); return; }
    if (sh.mes && B.m1 !== null && Math.abs(B.a - B.m1) < 10) { B.msg = { s: "UN AUTRE ANGLE : BOUGE PLUS LOIN.", col: C.wht }; return; }
    if (sh.mes && B.m1 !== null) { B.msg = null; B.fly = { t: 0, a: B.a, hit: false, b: false, hold: true }; B.mode = "fly"; SND.clack(); return; }
    const hit = sh.mes ? false : sh.big ? Math.abs(B.a - sh.e) <= 5 : B.a === sh.e; B.msg = null; B.fly = { t: 0, a: B.a, hit, b: false }; B.mode = "fly"; SND.clack();
  }
  function land() {
    const sh = cur(), a = B.fly.a, m = M4();
    if (sh.mes && B.pm) {   // la balle est repartie : on voit si elle suit ce qu'il a montré (jamais jugé : c'est une prédiction)
      const ok = B.pa === a; B.pm = false; B.mode = "aim"; B.tr = { a }; B.mz = 2; B.pred = ok ? null : B.pa; jlog("prédiction du rebond", { arrive: a, montre: B.pa, repart: a });
      return chain([["ELLE REPART À " + a + "°" + (ok ? ". COMME TU L'AS MONTRÉ." : ""), null], ["UN REBOND : ELLE REPART COMME ELLE ARRIVE", null]], () => { m.vu = true; save(); next(); });
    }
    if (sh.mes) {   // le 1er tir : sa trace reste, et ses 2 angles se montrent l'un après l'autre : les nombres viennent du tir du joueur
      B.tr = { a }; B.mode = "aim"; jlog("tir de mesure", { angle: a });
      return chain([["ELLE ARRIVE À " + a + "°", () => { B.mz = 1; intro("barc", "mesure-arrive"); }], ["ELLE REPART À " + a + "°", () => { B.mz = 2; intro("bsort", "mesure-repart"); }]], () => { B.m1 = a; B.old = { a }; B.tr = null; B.mz = 0; B.idle = 0; });
    }
    if (B.fly.hit) {
      B.mode = "lit"; B.lit = true; B.lt = 0; SND.win(); jlog("lampe allumée", { n: B.k + 1, nom: sh.id, angle: a, chutes: B.falls });
      if (sh.rider) { B.crew++; SND.card(); }
      if (sh.card && B.falls === 0 && m.c < 3) { m.c++; save(); jlog("case gagnée", { carte: "rebond", cases: m.c }); }
      if (sh.conf && B.falls === 0) B.confOk++;
      if (!sh.free) B.wait = sh.calc ? { eq: [sh.x, sh.e, sh.tot], t: 0, then: next } : { s: "ARRIVE À " + sh.e + "°, REPART À " + sh.e + "°", col: C.grn, t: 0, then: next };
      return;
    }
    B.mode = "aim"; B.falls++; SND.no(); B.idle = 0; const s = why(sh, a); jlog("raté", { n: B.k + 1, nom: sh.id, attendu: sh.e, reponse: a, dit: s });
    B.traces.push(a); if (B.traces.length > 3) B.traces.shift();
    B.msg = { s: (B.falls === 2 && !sh.free && Math.abs(a - sh.e) <= 5 ? "PRESQUE. " : "") + s, col: C.ora };
    if (sh.free) { if (B.falls >= 3 && !sh.full) { sh.full = true; B.msg = { s: "PAS GRAVE. SUIS LE POINTILLÉ.", col: C.yel }; } return; }
    if (sh.calc && B.falls >= (sh.eqAfter || 2)) B.eqOn = true;
    if (B.falls >= 3) { B.given = true; B.msg = { s: sh.calc ? "PAS GRAVE. " + sh.x + "° + " + sh.e + "° = " + sh.tot + "°. ARRIVE À " + sh.e + "°." : "PAS GRAVE. LA LAMPE EST À " + sh.e + "° : ARRIVE À " + sh.e + "°.", col: C.yel }; jlog("réponse donnée (3e raté)", { n: B.k + 1 }); }
  }
  function hold() {   // le 2e tir de mesure : la balle s'arrête au mur ; avant qu'elle reparte, il montre où elle ira (prédire, puis voir)
    const a = B.fly.a; B.fly = null; B.mode = "aim"; B.ha = a; B.tr = { a, half: true }; B.mz = 1; jlog("tir de mesure (arrêté au mur)", { angle: a });
    B.wait = { s: "ELLE ARRIVE À " + a + "°", col: C.wht, t: 0, then() { B.pm = true; B.pa = a >= 45 ? a - 30 : a + 30; B.idle = 0; } };
  }
  function next() {
    const m = M4(); B.k++;
    if (B.k >= B.list.length || (cur().card && m.c >= 3 && !m.card)) return finish();
    arrive();
  }
  function finish() {
    const m = M4(); B.mode = "end"; B.et = 0; B.wait = null; B.msg = null; SND.card(); if (B.crew > (m.b || 0)) m.b = B.crew;
    if (B.run === "conf") { if (B.confOk >= 2) { m.card.ok = true; B.show = true; } }
    else if (m.c >= 3 && !m.card) { m.card = { day: today(), ok: false }; B.show = true; }
    save(); jlog("FIN", { partie: "les miroirs (" + B.run + ")", riders: B.crew, carte_rebond: m.card ? (m.card.ok ? "confirmée" : "réussie") : "pas encore (" + m.c + " cases)" });
  }
  B.update = dt => {
    B.t += dt; B.idle += dt; if (B.wait) B.wait.t += dt; if (B.mode === "end") { B.et += dt; return; }
    const sh = cur(); if (!sh) return;
    if (B.given && B.mode === "aim" && B.a !== ans()) { const d = ans() - B.raw, st = 60 * dt; B.raw = Math.abs(d) <= st ? ans() : B.raw + Math.sign(d) * st; const t = 5 * Math.round(B.raw / 5); if (t !== B.a) { B.a = t; SND.tick(); } if (B.raw === ans()) B.a = ans(); }
    if (B.lit && sh.dr != null && B.lt > 0.35) B.un = Math.min(1, B.un + dt / 0.6);
    if (B.mode === "fly") { const f = B.fly; f.t += dt; if (!f.b && f.t >= 0.4) { f.b = true; SND.land(); if (f.hold) return hold(); } if (f.t >= (f.hit ? 0.8 : 1.15)) land(); }
    else if (B.mode === "lit") { B.lt += dt; if (sh.free && B.lt > 0.9) next(); }
  };
  const tap = () => { const w = B.wait; if (!w || w.t < 0.4) return; jlog("phrase lue", { texte: w.eq ? w.eq[0] + " + " + w.eq[1] + " = " + w.eq[2] : w.s, secondes: Math.round(w.t * 10) / 10 }); B.wait = null; SND.tick(); if (w.then) w.then(); };
  B.press = id => { if (id === "go") return B.wait ? tap() : fire(); if (id === "quit") { const m = M4(); if (B.crew > (m.b || 0)) { m.b = B.crew; save(); } jlog("retour à la ville", { tir: B.k + 1 }); return press("again"); } };
  B.down = p => { if (B.mode === "end") return; if (B.wait) return; const U = bui(); if (U.land ? p[0] > U.go[0] - 12 : p[1] > U.go[1] - 14) return; aim(p); };
  B.move = p => aim(p); B.up = () => { };
  B.key = k => {
    if (k === "Enter" || k === " ") return B.mode === "end" ? press("again") : B.press("go");
    if (B.mode !== "aim" || B.wait || B.given || B.lock) return;
    if (B.pm) { const d = k === "ArrowRight" || k === "ArrowUp" ? 5 : k === "ArrowLeft" || k === "ArrowDown" ? -5 : 0; if (d) { B.pa = clamp(B.pa + d, 5, 85); B.pmoved = true; SND.tick(); } return; }
    if (k === "ArrowRight" || k === "ArrowUp") { B.raw = clamp(B.a + 5, 5, 85); snap(); } if (k === "ArrowLeft" || k === "ArrowDown") { B.raw = clamp(B.a - 5, 5, 85); snap(); }
  };
  /* ---------- le dessin ---------- */
  let P = () => [0, 0];   // (angle depuis le mur, distance, côté) → le point à l'écran ; posé à chaque image, selon le sens du mur
  const arc = (M, r, a0, a1, side, col, lw = 4, dash) => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; if (dash) ctx.setLineDash(dash); ctx.beginPath(); for (let i = 0; i <= 24; i++) { const q = P(lerp(a0, a1, i / 24), r, side); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); } ctx.stroke(); ctx.restore(); };
  const num = (s, M, r, ang, side, col, bg) => { const p = P(ang, r, side); return anchor(text(s, p[0], p[1], { size: 17, wt: 900, col, bg, pad: 4 }), p[0], p[1], 6); };
  B.card = (x, y, w, h, ok) => {   // la carte REBOND : le mur, la balle qui arrive et repart au même angle
    rr(x, y, w, h, 14); ctx.fillStyle = C.wht; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.yel; ctx.stroke();
    const q = Math.min(w * 0.42, (h - 50) * 0.7), O = [x + w / 2, y + (h - 34) / 2 - q / 2 + 8], a = rad(50);
    [[-1, "rgba(255,190,30,.6)"], [1, "rgba(255,79,163,.5)"]].forEach(([sd, c]) => { ctx.beginPath(); ctx.moveTo(O[0], O[1]); for (let i = 0; i <= 12; i++) ctx.lineTo(O[0] + sd * q * 0.5 * Math.cos(a * i / 12), O[1] + q * 0.5 * Math.sin(a * i / 12)); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); });
    seg([O[0] - q * 1.1, O[1]], [O[0] + q * 1.1, O[1]], C.ink, 4); seg([O[0] - q * Math.cos(a), O[1] + q * Math.sin(a)], O, C.ink, 2.5); seg(O, [O[0] + q * Math.cos(a), O[1] + q * Math.sin(a)], C.ink, 2.5);
    text("REBOND", x + w / 2, y + h - 19, { size: 16, wt: 900, col: C.ink });
    if (ok) { const b = [x + w - 8, y + 8]; ctx.beginPath(); ctx.arc(b[0], b[1], 16, 0, TAU); ctx.fillStyle = C.grn; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(b[0] - 7, b[1]); ctx.lineTo(b[0] - 2, b[1] + 6); ctx.lineTo(b[0] + 8, b[1] - 6); ctx.stroke(); }
  };
  function end() {
    const m = M4(), short = H < 420, z = clamp(W * 0.06, 20, 28), w = Math.min(W - 28, 520), gw = Math.min(W - 40, 300), s1 = B.show ? (m.card.ok ? "CARTE CONFIRMÉE" : "CARTE RÉUSSIE") : "LES MIROIRS";
    let y = short ? 34 : Math.max(76, H * 0.11); text(s1, W / 2, y, { size: fitSize(s1, W - 230, z, 18, 900), wt: 900, col: C.yel }); y += z * 0.6 + 12;
    const tx = short && m.card ? W * 0.7 : W / 2, tw2 = short && m.card ? W * 0.5 - 24 : w; let ty = y + 12;
    if (m.card) { const ch = short ? clamp(H - y - 32, 112, 220) : clamp(H - y - 300, 112, 220), cw = Math.max(110, ch * 0.74); B.card((short ? W * 0.25 : W / 2) - cw / 2, y, cw, ch, !!m.card.ok); if (!short) ty = y + ch + 26; }
    ty = lines(m.card ? (m.card.ok ? "ELLE EST À TOI POUR DE BON" : B.run === "conf" ? "PAS ENCORE CONFIRMÉE" : "À CONFIRMER UN AUTRE JOUR") : "REBOND : " + m.c + " CASE" + (m.c > 1 ? "S" : "") + " SUR 3" + (m.c ? ", GARDÉE" + (m.c > 1 ? "S" : "") : ""), tx, ty, tw2, 16, C.grn) + 6;
    if (B.crew) ty = lines(B.crew + " RIDER" + (B.crew > 1 ? "S" : "") + " RETROUVÉ" + (B.crew > 1 ? "S" : "") + " DANS LE NOIR", tx, ty, tw2, 16, C.wht) + 6;
    if (B.et > 1.2 || calm()) btn("again", "LA VILLE", tx - Math.min(gw, tw2) / 2, H - 56 - 28, Math.min(gw, tw2), 56, { size: 20 });
  }
  B.draw = now => {
    if (B.mode === "end") return end();
    const U = bui(), V = U.V, sh = cur(), s = sh.s, Rh = Math.min(V.w * 0.44, V.h - (U.land ? 130 : 86)), Rv = Math.min(V.w - 76, V.h / 2 - 44), hz = Rh >= Rv, R = hz ? Rh : Rv, M = hz ? [V.x + V.w / 2, V.y + (U.land ? 70 : 26)] : [V.x + 26, V.y + V.h / 2], m = M4();
    const T = (u, v) => hz ? [M[0] + u, M[1] + v] : [M[0] + v, M[1] + u], Lw = (hz ? V.w : V.h) / 2 - 6;   // le mur en haut, ou sur le côté si la salle y est plus grande (téléphone debout)
    const out = a => sh.dr == null ? a : clamp(a + (sh.dr - sh.e) * (1 - ease(B.un)), 4, 176);   // où part la balle SUR LE DESSIN (tordu : décalée comme la lampe)
    B.geo = { M, R, hz }; P = (ang, r, side) => T(side * r * Math.cos(rad(ang)), r * Math.sin(rad(ang)));
    ctx.save(); ctx.strokeStyle = "rgba(244,241,255,.045)"; ctx.lineWidth = 1; for (let g = 44; g < Lw * 2; g += 44) { const a = T(-Lw + g, 0), b = T(-Lw + g, R * 1.25); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } for (let g = 44; g < R * 1.25; g += 44) { const a = T(-Lw, g), b = T(Lw, g); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } ctx.restore();   // le sol de la salle, vu de dessus
    // le mur : une ligne droite
    { const a = T(-Lw - 6, -18), b = T(Lw + 6, 0); ctx.fillStyle = "rgba(22,26,54,.9)"; ctx.fillRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); } seg(T(-Lw, 0), T(Lw, 0), C.rail, 5);
    for (let u = -Lw + 8; u < Lw - 10; u += 22) seg(T(u, -4), T(u + 9, -14), "rgba(62,232,255,.35)", 2);
    // les traces des tirs ratés (pour corriger)
    B.traces.forEach(a => { seg(P(a, R, -s), M, "rgba(244,241,255,.28)", 2.5, [3, 9]); seg(M, P(out(a), R * 1.1, s), "rgba(244,241,255,.28)", 2.5, [3, 9]); });
    // la lampe, son chemin, et ce qui est donné
    if (sh.e !== undefined) {
      const ed = sh.dr == null ? sh.e : lerp(sh.dr, sh.e, ease(B.un)), L = P(ed, R, s), lr = sh.big ? 24 : 15;
      if (!sh.free) {
        seg(M, L, "rgba(255,79,163,.55)", 3, [2, 8]);
        if (sh.calc) {
          if (sh.perp) { use("bperp"); seg(M, T(0, R * 0.86), C.wht, 2.5, [7, 7]); squareAt(M, hz ? Math.PI / 2 : 0, hz ? -s : s, Math.max(10, R * 0.09)); arc(M, R * 0.5, ed, 90, s, C.wht); num(sh.x + "°", M, R * 0.5 + 20, (ed + 90) / 2, s, C.ink, C.wht); }
          else { use("blin"); arc(M, R * 0.62, ed, 180, s, C.wht); num(sh.x + "°", M, R * 0.62 + 20, ed + 20, s, C.ink, C.wht); }   // (le nombre au début de son arc, côté lampe : loin du tireur, qui bouge de l'autre côté)
          arc(M, R * 0.24, 0, ed, s, C.pink, 3, [3, 6]); if (!B.lit) num("?", M, R * 0.24 + 18, ed / 2, s, C.pink, C.ink); else num(sh.e + "°", M, R * 0.24 + 20, ed / 2, s, C.wht, C.pink);
        } else { use("blampe"); arc(M, R * 0.34, 0, ed, s, C.pink); num(sh.e + "°", M, R * 0.34 + 22, ed / 2, s, C.wht, C.pink); }
      }
      if (sh.rider) { ctx.save(); ctx.globalAlpha = B.lit ? 1 : 0.22; rider(L[0] + (hz ? 0 : lr + 22), L[1] + (hz ? lr + 20 : 0), -Math.PI / 2, 0.8, LOOKS[B.k % LOOKS.length]); ctx.restore(); }
      ctx.save(); if (B.lit) { ctx.globalAlpha = calm() ? 0.3 : 0.22 + 0.12 * Math.abs(Math.sin(now / 240)); ctx.fillStyle = C.yel; ctx.beginPath(); ctx.arc(L[0], L[1], lr * 2.2, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
      ctx.beginPath(); ctx.arc(L[0], L[1], lr, 0, TAU); ctx.fillStyle = B.lit ? C.yel : C.ink; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = B.lit ? C.wht : C.yel; ctx.stroke(); ctx.restore();
    }
    // la trace mesurée (tir « mesure ») : ses 2 angles, nés du tir du joueur
    if (B.old) { const a = B.old.a, r2 = R * 0.6; seg(P(a, R, -s), M, "rgba(255,210,63,.5)", 2.5); seg(M, P(a, R, s), "rgba(255,79,163,.5)", 2.5); arc(M, r2, 0, a, -s, C.yel, 3); num(a + "°", M, r2 + 20, a / 2, -s, C.ink, C.yel); arc(M, r2, 0, a, s, C.pink, 3); num(a + "°", M, r2 + 20, a / 2, s, C.wht, C.pink); }
    if (B.pred !== null) seg(M, P(B.pred, R, s), "rgba(255,79,163,.45)", 3, [3, 9]);   // ce qu'il avait montré, à côté de ce qui s'est passé
    if (B.pm) { use("bsort"); seg(M, P(B.pa, R, s), C.pink, 3, [3, 9]); arc(M, R * 0.34, 0, B.pa, s, C.pink); num(B.pa + "°", M, R * 0.34 + 22, B.pa / 2, s, C.wht, C.pink); }
    if (B.tr) { const a = B.tr.a; seg(P(a, R, -s), M, C.yel, 3); if (!B.tr.half) seg(M, P(a, R, s), C.pink, 3); else if (B.mode === "aim") { ctx.save(); ctx.fillStyle = C.wht; ctx.beginPath(); ctx.arc(M[0], M[1], 8, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.3; ctx.fillStyle = C.yel; ctx.beginPath(); ctx.arc(M[0], M[1], 16, 0, TAU); ctx.fill(); ctx.restore(); } if (B.mz >= 1) { use("barc"); arc(M, R * 0.34, 0, a, -s, C.yel); num(a + "°", M, R * 0.34 + 22, a / 2, -s, C.ink, C.yel); } if (B.mz >= 2) { use("bsort"); arc(M, R * 0.34, 0, a, s, C.pink); num(a + "°", M, R * 0.34 + 22, a / 2, s, C.wht, C.pink); } }
    // le tireur, sa ligne de tir, son nombre (une fois né du tir « mesure »)
    const A = P(B.a, R, -s), live = B.mode === "aim" && !(B.tr && B.wait);
    if (live || B.lit) {
      seg(A, M, C.yel, 4); if (sh.full && !B.lit) seg(M, P(B.a, R, s), C.yel, 3, [3, 9]); if (B.lit) seg(M, P(out(sh.e), R, s), C.yel, 4);
      if (KNOWN.has("barc") && !sh.free && !B.tr) { use("barc"); arc(M, R * 0.34, 0, B.a, -s, C.yel); num(B.a + "°", M, R * 0.34 + 22, B.a / 2, -s, C.ink, C.yel); }
    }
    use("tir"); rider(A[0], A[1], Math.atan2(M[1] - A[1], M[0] - A[0]), 0.95);
    if (sh.hand && !B.moved && B.idle > 1.2 && B.mode === "aim" && !B.wait) { const h = P(B.a + 14 * Math.sin(now / 420), R * 0.82, -s); handShape(h[0] + 8, h[1] + 22, 0.9, true); B.handOn = true; } else B.handOn = false;
    // la balle de lumière
    if (B.fly && (B.mode === "fly")) { const f = B.fly, u = f.t < 0.4 ? f.t / 0.4 : (f.t - 0.4) / 0.4, p = f.t < 0.4 ? [lerp(A[0], M[0], u), lerp(A[1], M[1], u)] : P(out(f.a), R * Math.min(u, f.hit ? 1 : 1.9), s); ctx.save(); ctx.globalAlpha = f.hit || u < 1.3 ? 1 : Math.max(0, 1 - (u - 1.3) / 0.6); ctx.fillStyle = C.wht; ctx.beginPath(); ctx.arc(p[0], p[1], 8, 0, TAU); ctx.fill(); ctx.globalAlpha *= 0.3; ctx.fillStyle = C.yel; ctx.beginPath(); ctx.arc(p[0], p[1], 16, 0, TAU); ctx.fill(); ctx.restore(); }
    // les textes et les boutons
    if (U.land) { const g = ctx.createLinearGradient(U.go[0] - 42, 0, U.go[0] - 2, 0); g.addColorStop(0, "rgba(9,11,24,0)"); g.addColorStop(1, "rgba(9,11,24,.94)"); ctx.fillStyle = g; ctx.fillRect(U.go[0] - 42, 0, W, H); }
    const cb = consBtn(B.msg && B.msg.col !== C.grn && !B.wait && B.mode === "aim" && base() ? B.msg : null), cx0 = casesX(cb);
    if (sh.card && KNOWN.has("cases") && B.run !== "conf" && cx0 >= 0) { use("cases"); for (let i = 0; i < 3; i++) { const x = cx0 + i * 27, y = 15; rr(x, y, 21, 29, 5); if (i < m.c) { ctx.fillStyle = C.grn; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 5, y + 15); ctx.lineTo(x + 9, y + 20); ctx.lineTo(x + 16, y + 9); ctx.stroke(); } else { ctx.fillStyle = "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke(); } } }
    const cp = B.cap(); if (cp) para(cp[0], U.cap[0], U.cap[1], U.cap[2], U.cap[3], cp[1]);
    if (B.wait && B.wait.eq) eqLine([[B.wait.eq[0] + "°", C.wht], ["+", C.wht], [B.wait.eq[1] + "°", C.pink], ["= " + B.wait.eq[2] + "°", C.wht]], U.cap[0], U.eqY, U.cap[2], B.wait.eq[2]);
    else if (B.skel()) eqLine([[sh.x + "°", C.wht], ["+", C.wht], [B.given ? sh.e + "°" : "?", C.pink], ["= " + sh.tot + "°", C.wht]], U.cap[0], U.eqY, U.cap[2], sh.tot);
    if (B.wait) { if (B.wait.t > 0.4) btn("b:go", "SUITE", ...U.go, { size: 22, fill: C.grn }); hit("b:go", U.go[0] - 10, U.go[1] - 10, U.go[2] + 20, U.go[3] + 20); }
    else if (B.mode === "aim") { btn("b:go", "TIRE", ...U.go, { size: 22 }); hit("b:go", U.go[0] - 10, U.go[1] - 10, U.go[2] + 20, U.go[3] + 20); }
  };
  B.skel = () => { const sh = cur(); return !!(sh && sh.calc && (sh.eqHelp || B.eqOn) && B.mode === "aim" && !B.wait && !B.lock); };
  B.cap = () => {
    const sh = cur(); if (!sh) return null;
    if (B.wait) return B.wait.eq ? null : [B.wait.s, B.wait.col];
    if (B.msg && !seeCons(B.msg)) return [B.msg.s, B.msg.col];   /* 0.23 : le message reste tant qu'on veut ; le bouton CONSIGNE montre la consigne à sa place */
    return base();
  };
  B.menu = () => { const sh = cur(), play = !!sh && B.mode !== "end", b = !play ? null : B.wait ? (B.wait.eq ? null : [B.wait.s]) : base(); return { ou: "LES MIROIRS" + (play ? " · " + (B.k + 1) + " SUR " + B.list.length : ""), cons: b ? b[0] : null, conf: B.run === "conf", jeu: play, carte: "R" }; };   /* (pour le MENU : où on est, la consigne du moment) */
  function base() {   // la consigne du moment, sans le message qui la cache
    const sh = cur(); if (!sh) return null;
    if (B.mode !== "aim") return null;
    if (sh.mes) return [B.pm ? "ELLE REPART OÙ ? MONTRE-LE, PUIS TIRE" : B.m1 === null ? "TIRE OÙ TU VEUX" : "CHOISIS UN AUTRE ANGLE, ET TIRE", C.wht];
    if (sh.free) return [sh.id === "geste" ? "TOURNE, PUIS TIRE" : "ALLUME LA LAMPE", C.wht];
    return ["RÈGLE TON TIR, PUIS TIRE", C.wht];
  };
  B.etat = () => { const m = SAVE.m4 || {}; return { open: !!SAVE.card2 || B.direct, lit: m.card ? 1 : 0, card: m.card || null, c: m.c || 0, b: m.b || 0, conf: canConf() }; };
  B.st = () => { const sh = cur(), g = B.geo || { M: [0, 0], R: 1 }, m = M4(); return { run: B.run, k: B.k, n: B.list.length, id: sh ? sh.id : null, mode: B.mode, old: !!B.old, pm: !!B.pm, pa: B.pa, pred: B.pred, a: B.a, e: sh ? sh.e : null, dr: sh ? sh.dr : null, x: sh && sh.calc ? sh.x : null, perp: !!(sh && sh.perp), lin: !!(sh && sh.lin), calc: !!(sh && sh.calc), s: sh ? sh.s : 1, falls: B.falls, given: B.given, msg: B.msg ? B.msg.s : null, wait: B.wait ? (B.wait.eq ? "eq" : B.wait.s) : null, cap: (B.cap() || [null])[0], skel: B.skel(), lock: !!B.lock, lit: !!B.lit, mz: B.mz, m1: B.m1, full: !!(sh && sh.full), hand: !!B.handOn, cases: m.c, card: m.card || null, vu: !!m.vu, crew: B.crew, show: B.show, cx: g.M[0], cy: g.M[1], r: g.R, hz: !!g.hz }; };
  return B;
})();
