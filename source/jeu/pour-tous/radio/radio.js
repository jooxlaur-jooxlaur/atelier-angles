/* ================= LA RADIO : dire un angle sans le montrer (20 décembre 2026, début 0.16) =================
   Pourquoi : l'adulte, le 20 décembre : « ces étapes justification seront très importantes […] chaque symbole notamment doit être
   expliqué pour être compris à un moment par le joueur ». En classe, une preuve s'écrit avec des NOMS d'angles : 3 lettres sous un chapeau,
   le sommet au milieu. Le jeu ne montrait les angles que du doigt. Ici, on apprend à les DIRE (jeu-entier.md, section 10, étape P2 b).
   L'idée qui porte tout : un nom d'angle est une ROUTE de 3 points. La route suit les rails et PLIE au point du milieu : l'angle est dans le pli.
   Rien n'est récité : une mauvaise route montre elle-même pourquoi elle ne va pas (« PAS DE RAIL DE A À B », « TOUT DROIT : PAS DE PLI »).
   Les moments :
     route   : une croix, 5 points à lettres ; on touche A, O, B : la route se trace, elle plie en O, le pli s'allume
     libre   : une autre route, au choix (tout droit, pas de rail : on essaie, rien n'est compté) ; puis « c'est le nom de l'angle », puis le chapeau
     lire1-2 : on reçoit un nom, on allume l'angle (un rider y attendait)
     ecrire1 : un rider est dans un angle : on le dit en touchant 3 points ; puis « lu dans les 2 sens », puis le mot SOMMET
     ecrire2 : une autre croix, d'autres lettres (le sommet ne s'appelle pas toujours O)
     deux1-2 : 2 croisements sur un même rail ; un bras porte 2 points
     autre   : le même angle, un autre nom ; puis « plusieurs noms, le sommet reste au milieu »
     trou1-2 : une preuve écrite comme dans un cahier (ON SAIT / le couple / DONC), il y manque un angle : on le nomme
     (dans la piste libre, une réussite du premier coup allume une lumière de la ville)
     mix…    : au hasard (lire, écrire, trou), d'autres lettres à chaque fois ; 3 réussites du premier coup = la carte LE NOM (en 2 temps)
   L'aide vient par marches : le pourquoi du raté ; au 2e, le sommet bat (ou la route demandée se dessine) ; au 3e, la réponse est donnée.
   La sauvegarde : SAVE.rd = { vu (l'histoire a été vue), c (cases), card { day, ok }, b (riders), hello }.
   La scène : enter, update, draw, down, move, up, key, press, st, etat, card ; ses boutons s'appellent r:… ; G.ph « radio ». */
const RADIO = (() => {
  const B = { list: [], k: 0, mode: "pick", nm: [], direct: /[?&]radio/.test(location.search) }, M6 = () => (SAVE.rd = SAVE.rd || { c: 0 });
  const U2 = d => [Math.cos(rad(d)), Math.sin(rad(d))], add = (p, u, k) => [p[0] + u[0] * k, p[1] + u[1] * k], rnd = n => Math.floor(Math.random() * n);
  const pickN = (s, n) => { const a = [...s]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
  /* ---------- les figures : des points à lettres, des rails (chacun : ses points dans l'ordre) ---------- */
  const akey = A => A.r + (A.s > 0 ? "+" : "-");
  function fin(F) {   // les sommets (un point où 2 rails se croisent), leurs bras, et les angles entre 2 bras voisins
    F.secs = []; F.vs = [];
    Object.keys(F.pts).forEach(v => {
      const R = F.rails.filter(r => r.includes(v)); if (R.length < 2) return; F.vs.push(v); const O = F.pts[v], arms = [];
      R.forEach(r => { const i = r.indexOf(v); [[-1, r.slice(0, i).reverse()], [1, r.slice(i + 1)]].forEach(([s, pts]) => { if (!pts.length) return; const q = F.pts[pts[0]]; arms.push({ r: F.rails.indexOf(r), s, pts, a: Math.atan2(q[1] - O[1], q[0] - O[0]), len: Math.hypot(q[0] - O[0], q[1] - O[1]) }); }); });
      arms.sort((p, q) => p.a - q.a);
      arms.forEach((A1, i) => { const A2 = arms[(i + 1) % arms.length]; let d = A2.a - A1.a; if (d <= 0) d += TAU; if (A1.r === A2.r) return; F.secs.push({ v, A1, A2, a1: A1.a, da: d, deg: Math.round(deg(d)), key: v + ":" + [akey(A1), akey(A2)].sort().join("|") }); });
    });
    return F;
  }
  function croix(L, rot, w) { const u = U2(rot), v = U2(rot + w), O = [0, 0]; return fin({ pts: { [L[0]]: add(O, u, -1), [L[1]]: O, [L[2]]: add(O, u, 1), [L[3]]: add(O, v, -1), [L[4]]: add(O, v, 1) }, rails: [[L[0], L[1], L[2]], [L[3], L[1], L[4]]] }); }
  function deux(L, rot, w1, w2) {   // 2 croisements sur un même rail : un bras porte alors 2 points
    const u = U2(rot), I = add([0, 0], u, -0.55), J = add([0, 0], u, 0.55), v1 = U2(rot + w1), v2 = U2(rot + w2);
    return fin({ pts: { [L[0]]: add(I, u, -0.85), [L[1]]: I, [L[2]]: J, [L[3]]: add(J, u, 0.85), [L[4]]: add(I, v1, -0.85), [L[5]]: add(I, v1, 0.85), [L[6]]: add(J, v2, -0.85), [L[7]]: add(J, v2, 0.85) }, rails: [[L[0], L[1], L[2], L[3]], [L[4], L[1], L[5]], [L[6], L[2], L[7]]] });
  }
  function judge(F, n) {   // la route x → m → y : suit-elle des rails ? plie-t-elle ? où ?
    const [x, m, y] = n, r1 = F.rails.find(r => r.includes(x) && r.includes(m)), r2 = F.rails.find(r => r.includes(m) && r.includes(y));
    if (!r1) return { k: "norail", a: x, b: m, legs: 0 }; if (!r2) return { k: "norail", a: m, b: y, legs: 1 };
    const s1 = Math.sign(r1.indexOf(x) - r1.indexOf(m)), s2 = Math.sign(r2.indexOf(y) - r2.indexOf(m));
    if (r1 === r2) return { k: s1 === s2 ? "back" : "flat", legs: 2 };
    return { k: "ang", legs: 2, key: m + ":" + [F.rails.indexOf(r1) + (s1 > 0 ? "+" : "-"), F.rails.indexOf(r2) + (s2 > 0 ? "+" : "-")].sort().join("|") };
  }
  const cn = q => [q.A1.pts[0], q.v, q.A2.pts[0]], names = q => { const o = []; q.A1.pts.forEach(a => q.A2.pts.forEach(b => { o.push([a, q.v, b], [b, q.v, a]); })); return o; };
  const nm3 = n => "^" + n.join(""), sk = (F, k) => F.secs.find(q => q.key === k), keyOf = (F, n) => judge(F, n).key;
  const POOL = "ABCDEFGHIKLNOPRSTUV", WS = [50, 55, 60, 65, 70, 75, 105, 110, 115, 120, 125, 130];   // (ni J ni M : au clavier, ces 2 touches ouvrent le journal et « moins d'effets »)
  const rfig = two => { if (!two) return croix(pickN(POOL, 5), 5 * rnd(36), WS[rnd(WS.length)]); const w = 60 + 5 * rnd(13); return deux(pickN(POOL, 8), 5 * (rnd(7) - 3), w, clamp(w + 5 * (rnd(7) - 3), 60, 120)); };
  /* ---------- les mots du couple : ceux que le joueur a déjà (plan.js les amène peu à peu) ---------- */
  const lv = o => (typeof PLAN !== "undefined" && PLAN.nlev ? PLAN.nlev(o) : 0), couple = rel => rel === "face" ? (lv("face") ? "SONT OPPOSÉS PAR LE SOMMET" : "SONT EN FACE") : (lv("line") ? "SONT SUPPLÉMENTAIRES" : "FONT UNE LIGNE DROITE");
  const trouTxt = (t, n) => { const g = nm3(cn(t.g)), x = n ? nm3(n) : "?"; return "ON SAIT : " + g + " = " + t.g.deg + "°. ¶ " + g + " ET " + x + " " + couple(t.rel) + ". ¶ DONC " + x + " = " + (t.rel === "line" ? "180° − " + t.g.deg + "° = " : "") + t.val + "°."; };
  /* ---------- les moments ---------- */
  const T = {
    lire: (F, o = {}) => { const q = o.ask ? sk(F, keyOf(F, o.ask)) : F.secs[rnd(F.secs.length)], N = names(q); return { kind: "lire", F, tgt: [q.key], ask: N[rnd(N.length)], rider: true, ...o }; },
    ecrire: (F, o = {}) => { const q = o.at ? sk(F, keyOf(F, o.at)) : F.secs[rnd(F.secs.length)]; return { kind: "ecrire", F, tgt: [q.key], ring: q.key, rider: true, ...o }; },
    trou: (F, o = {}) => { const g = o.at ? sk(F, keyOf(F, o.at)) : F.secs[rnd(F.secs.length)], rel = o.rel || (Math.random() < 0.5 ? "face" : "line"), S = F.secs.filter(q => q.v === g.v && q !== g), opp = S.find(q => q.A1 !== g.A1 && q.A1 !== g.A2 && q.A2 !== g.A1 && q.A2 !== g.A2);
      return { kind: "trou", F, g, rel, tgt: rel === "face" ? [opp.key] : S.filter(q => q !== opp).map(q => q.key), val: rel === "face" ? g.deg : 180 - g.deg, ...o }; },
  };
  const STORY = () => { const F1 = croix(["A", "O", "C", "B", "D"], -10, 65), F2 = croix(["K", "S", "T", "R", "N"], 100, 115), F3 = deux(["A", "G", "H", "B", "C", "D", "E", "F"], -5, 70, 80);
    return [
      { id: "route", kind: "route", F: F1, exp: ["A", "O", "B"], hello: ["LA RADIO. D'ICI, ON GUIDE LES RIDERS SANS LES VOIR.", "CHAQUE POINT A SA LETTRE."] },
      { id: "libre", kind: "libre", F: F1, first: keyOf(F1, ["A", "O", "B"]) },
      T.lire(F1, { id: "lire1", ask: ["A", "O", "D"], dit: true }), T.lire(F1, { id: "lire2", ask: ["C", "O", "B"] }),
      T.ecrire(F1, { id: "ecrire1", at: ["D", "O", "C"], sens: true }), T.ecrire(F2, { id: "ecrire2", at: ["R", "S", "T"] }),
      T.lire(F3, { id: "deux1", ask: ["B", "G", "D"], hello: ["2 CROISEMENTS. PLUS DE POINTS, PLUS DE ROUTES."] }), T.ecrire(F3, { id: "deux2", at: ["G", "H", "E"] }),
      { id: "autre", kind: "autre", F: F3, tgt: [keyOf(F3, ["G", "H", "E"])], ring: keyOf(F3, ["G", "H", "E"]) },
      T.trou(F1, { id: "trou1", at: ["A", "O", "B"], rel: "face", hello: ["UNE PREUVE, ÉCRITE COMME DANS UN CAHIER.", "IL Y MANQUE UN ANGLE. TROUVE-LE."] }), T.trou(F2, { id: "trou2", at: ["K", "S", "R"], rel: "line" }),
    ]; };
  const mix = (pat, pre, o) => [...pat].map((ch, i) => ({ ...(ch === "L" ? T.lire : ch === "E" ? T.ecrire : T.trou)(rfig(Math.random() < 0.45)), id: pre + (i + 1), ...o }));
  const canConf = () => { const m = SAVE.rd; return !!(m && m.card && !m.card.ok && m.card.day !== today()); };
  const cur = () => B.list[B.k];
  const chain = (list, then) => { let i = 0; const nx = () => { if (i >= list.length) return then && then(); const it = list[i++], a = Array.isArray(it) ? it : [it]; if (a[1]) a[1](); B.wait = { s: a[0], col: a[2] || C.wht, t: 0, then: nx }; }; nx(); };
  function bui() {
    const land = W > H * 1.2 && H < 600, m = 12;
    if (land) { const w = 250, x = W - w - m; return { land, V: { x: 0, y: 50, w: x - 40, h: H - 50 }, go: [x, H - m - 56, w, 56], cap: [x + w / 2, 62, w - 8, 120], strip: [x + w / 2, H - m - 56 - 32] }; }
    const cw = Math.min(W - 24, 560); return { land, V: { x: 0, y: 236, w: W, h: H - 236 - 80 }, go: [(W - cw) / 2, H - m - 56, cw, 56], cap: [W / 2, 62, cw, 112], strip: [W / 2, 210] };
  }
  function geo(U, F) {   // la figure tient dans sa zone, quelle que soit sa forme
    const P = Object.values(F.pts), x0 = Math.min(...P.map(p => p[0])), x1 = Math.max(...P.map(p => p[0])), y0 = Math.min(...P.map(p => p[1])), y1 = Math.max(...P.map(p => p[1])), mg = 40;
    const s = Math.min((U.V.w - 2 * mg) / Math.max(0.6, x1 - x0), (U.V.h - 2 * mg) / Math.max(0.6, y1 - y0), 190), cx = U.V.x + U.V.w / 2 - s * (x0 + x1) / 2, cy = U.V.y + U.V.h / 2 - s * (y0 + y1) / 2, g = { s, S: p => [cx + s * p[0], cy + s * p[1]], rs: {}, rv: {} };
    F.vs.forEach(v => { const L = Math.min(...F.secs.filter(q => q.v === v).map(q => Math.min(q.A1.len, q.A2.len))) * s; g.rs[v] = clamp(L * 0.42, 26, 64); g.rv[v] = L * 0.92; });
    return g;
  }
  function arrive() {
    const t = cur(), m = M6(); Object.assign(B, { mode: "pick", nm: [], falls: 0, given: null, help: false, msg: null, wait: null, fly: null, bad: null, lit: null, okNm: null, idle: 0, lt: 0, exp: t.exp || null, kb: false, curS: 0, moved: false, tries: 0 });
    if (t.id === "route") intro("lettres", "route");
    const first = t.card && !m.hello, Hs = t.hello ? t.hello.slice() : first ? ["SANS AIDE. 3 RÉUSSITES DU PREMIER COUP : TA CARTE."] : B.run === "conf" && B.k === 0 ? ["CONFIRME TA CARTE : 2 ANGLES SANS AIDE."] : null;
    if (Hs) { B.lock = true; chain(Hs, () => { B.lock = false; B.idle = 0; if (first) { m.hello = true; save(); } }); } else B.lock = false;
    jlog("radio", { n: B.k + 1, nom: t.id, quoi: t.kind, demande: t.kind === "lire" ? t.ask.join("") : t.kind === "trou" ? cn(t.g).join("") + " = " + t.g.deg + " (" + t.rel + ")" : t.ring ? cn(sk(t.F, t.ring)).join("") : "" });
  }
  B.enter = (o = {}) => {
    const m = M6(); KNOWN.clear(); INTROS.length = 0; ["angle", "carre", "plat", "degre", "calcul", "question", "tordu", "cases"].forEach(x => KNOWN.add(x));
    B.run = o.k !== undefined ? "tout" : canConf() ? "conf" : m.card ? "encore" : m.vu ? "suite" : "tout"; B.crew = 0; B.gain = 0; B.confOk = 0; B.show = false; B.k = 0; B.t = 0; B.prev = null;
    if (B.run !== "tout") ["lettres", "pli", "chapeau"].forEach(x => KNOWN.add(x));
    B.list = B.run === "conf" ? mix(Math.random() < 0.5 ? "ET" : "TE", "conf", { conf: true }) : B.run === "encore" ? mix(["LETE", "ETLT", "TELE"][rnd(3)], "encore", {}) : (B.run === "tout" ? STORY() : []).concat(mix(["LETELT", "ETLTEL", "TELETL"][rnd(3)], "mix", { card: true }));
    if (o.k) { B.k = clamp(o.k, 0, B.list.length - 1); ["lettres", "pli"].forEach(x => KNOWN.add(x)); if (B.k >= 2) KNOWN.add("chapeau"); if (cur().kind === "autre") B.prev = cn(sk(cur().F, cur().tgt[0])); }   // l'adulte entre à un moment précis
    jlog("DÉPART", { partie: "la radio (" + B.run + ")", ecran: W + "×" + H }); arrive();
  };
  /* ---------- le jeu ---------- */
  function after(t, n) {   // les phrases d'après la réussite (chacune attend le joueur)
    if (t.kind === "route") return ["LA ROUTE " + n.join(", ") + " PLIE EN " + n[1] + ".", "DANS LE PLI : UN ANGLE."];
    if (t.kind === "libre") return [n.join(", ") + " : ELLE PLIE EN " + n[1] + ". UN AUTRE ANGLE.", "CETTE ROUTE, C'EST LE NOM DE L'ANGLE : " + n.join(" ") + ".", ["ON L'ÉCRIT AVEC UN CHAPEAU : " + nm3(n) + ".", () => intro("chapeau", "libre-chapeau")], "LE CHAPEAU VEUT DIRE : ANGLE."];
    if (t.dit) return [nm3(n) + ", C'EST LA ROUTE " + n.join(", ") + ". L'ANGLE EST DANS SON PLI."];
    if (t.sens) return [nm3(n) + " OU " + nm3([n[2], n[1], n[0]]) + " : LE MÊME ANGLE, LU DANS LES 2 SENS.", "LA LETTRE DU MILIEU, C'EST LE SOMMET : LÀ OÙ ÇA PLIE."];
    if (t.kind === "autre") return [nm3(B.prev) + " OU " + nm3(n) + " : UN ANGLE PEUT AVOIR PLUSIEURS NOMS.", "LE SOMMET, LUI, RESTE AU MILIEU."];
    if (t.kind === "trou") return [[trouTxt(t, n), null, C.grn]];
    return [];
  }
  function ok(n) {
    const t = cur(), m = M6(); B.mode = "lit"; B.lt = 0; B.okNm = n; B.msg = null; B.bad = null; B.help = false; B.nm = []; SND.win();
    B.lit = t.kind === "lire" ? t.tgt[0] : judge(t.F, n).key; if (t.id === "route") intro("pli", "route-pli");
    if (t.rider) { B.crew++; SND.card(); }
    if (t.card && B.falls === 0 && m.c < 3) { m.c++; save(); jlog("case gagnée", { carte: "le nom", cases: m.c }); }
    if (t.conf && B.falls === 0) B.confOk++;
    if (B.run === "encore" && B.falls === 0) { SAVE.lum = (SAVE.lum || 0) + 1; B.gain++; save(); }   // la piste libre : une réussite du premier coup allume une lumière de la ville
    jlog(t.kind === "lire" ? "angle allumé par son nom" : "angle nommé", { n: B.k + 1, nom: t.id, ecrit: n.join(""), rates: B.falls, donne: B.given ? "oui" : "non" });
    const A = after(t, n); if (A.length) chain(A, next);
  }
  function fail(s) {
    const t = cur(); B.falls++; B.idle = 0; B.msg = { s, col: C.ora }; if (B.falls === 2) B.help = true; jlog("raté", { n: B.k + 1, nom: t.id, dit: s });
    if (B.falls < 3) return; const q = sk(t.F, t.tgt[0]);
    if (t.kind === "lire") { B.given = true; B.msg = { s: "PAS GRAVE. " + nm3(t.ask) + " EST ICI. TOUCHE-LE.", col: C.yel }; }
    else { B.given = t.kind === "autre" ? names(q).find(x => x.join("") !== B.prev.join("")) : cn(q); B.bad = null; B.msg = { s: "PAS GRAVE. TOUCHE " + B.given[0] + ", PUIS " + B.given[1] + ", PUIS " + B.given[2] + ".", col: C.yel }; }
    jlog("réponse donnée (3e raté)", { n: B.k + 1 });
  }
  function pt(L) {   // un point touché : sa lettre s'ajoute au nom ; à la 3e, la route part
    const t = cur(); if (!t || B.mode !== "pick" || B.wait || B.lock || t.kind === "lire") return; B.idle = 0; B.moved = true;
    const exp = Array.isArray(B.given) ? B.given : B.exp;
    if (exp && L !== exp[B.nm.length]) { if (!B.given && !B.nm.includes(L)) B.msg = { s: (B.nm.length ? "MAINTENANT " : "D'ABORD ") + exp[B.nm.length] + ".", col: C.wht }; return; }
    if (B.nm.includes(L)) return; if (!B.nm.length) { B.bad = null; if (!B.given) B.msg = null; } else if (!B.given) B.msg = null;
    B.nm.push(L); SND.tick(); if (B.nm.length === 3) { const n = B.nm.slice(); B.fly = { n, res: judge(t.F, n), t: 0 }; B.mode = "fly"; SND.clack(); }
  }
  function land() {
    const t = cur(), { n, res } = B.fly, F = t.F, [x, m, y] = n; B.fly = null; B.nm = []; B.mode = "pick";
    const hit = res.k === "ang" && (t.kind === "route" || (t.kind === "libre" ? res.key !== t.first : t.tgt.includes(res.key)));
    if (t.kind === "autre" && hit && n.join("") === B.prev.join("")) { B.msg = { s: "C'EST LE MÊME NOM. UN AUTRE.", col: C.wht }; return; }
    if (hit) return ok(n);
    let s = res.k === "norail" ? "PAS DE RAIL DE " + res.a + " À " + res.b + "." : res.k === "flat" ? x + ", " + m + ", " + y + " : TOUT DROIT. PAS DE PLI." : res.k === "back" ? x + " ET " + y + " SONT DU MÊME CÔTÉ DE " + m + "." : null;
    B.bad = { n, res }; SND.no();
    if (t.kind === "libre") { B.tries++; const e = cn(F.secs.find(q => q.key !== t.first)); B.msg = { s: B.tries >= 3 ? (s || n.join(", ") + " : LE MÊME ANGLE.") + " ESSAIE " + e.join(", ") + "." : s || n.join(", ") + " : LE MÊME ANGLE. CHERCHE UNE AUTRE ROUTE.", col: C.ora }; return jlog("route essayée", { route: n.join(""), dit: B.msg.s }); }   // (on essaie : rien n'est compté ; au 3e essai, le jeu propose une route : jamais bloqué)
    if (!s) { const q = sk(F, res.key), tv = sk(F, t.tgt[0]).v;
      if (t.kind === "trou") s = res.key === t.g.key ? nm3(n) + " : CELUI-LÀ, ON LE SAIT DÉJÀ." : q.v !== t.g.v ? nm3(n) + " EST EN " + m + ". ICI, TOUT SE PASSE EN " + t.g.v + "." : t.rel === "face" ? nm3(n) + " N'EST PAS EN FACE DE " + nm3(cn(t.g)) + "." : nm3(n) + " EST EN FACE DE " + nm3(cn(t.g)) + ", PAS À CÔTÉ.";
      else s = q.v !== tv ? nm3(n) + " EST EN " + m + ". " + (t.rider ? "LE RIDER" : "L'ANGLE ENTOURÉ") + " EST EN " + tv + "." : "ÇA, C'EST " + nm3(n) + ". " + (t.rider ? "LE RIDER" : "L'ANGLE ENTOURÉ") + " EST À CÔTÉ."; }
    fail(s);
  }
  function sect(q) {   // (lire) un angle touché
    const t = cur(); if (!t || t.kind !== "lire" || B.mode !== "pick" || B.wait || B.lock) return; if (B.given === true && q.key !== t.tgt[0]) return; B.idle = 0; B.moved = true;
    if (q.key === t.tgt[0]) return ok(t.ask);
    B.bad = { sec: q.key }; SND.no(); fail("ÇA, C'EST " + nm3(cn(q)) + ".");
  }
  function next() {
    const m = M6(), t = cur(); B.prev = B.okNm; if (t.id === "trou2" && !m.vu) { m.vu = true; save(); } B.k++;
    if (B.k >= B.list.length || (cur().card && m.c >= 3 && !m.card)) return finish();
    arrive();
  }
  function finish() {
    const m = M6(); B.mode = "end"; B.et = 0; B.wait = null; B.msg = null; SND.card(); if (B.crew > (m.b || 0)) m.b = B.crew;
    if (B.run === "conf") { if (B.confOk >= 2) { m.card.ok = true; B.show = true; } }
    else if (m.c >= 3 && !m.card) { m.card = { day: today(), ok: false }; B.show = true; }
    save(); jlog("FIN", { partie: "la radio (" + B.run + ")", riders: B.crew, carte_nom: m.card ? (m.card.ok ? "confirmée" : "réussie") : "pas encore (" + m.c + " cases)" });
  }
  B.update = dt => {
    B.t += dt; B.idle += dt; if (B.wait) B.wait.t += dt; if (B.mode === "end") { B.et += dt; return; }
    if (B.mode === "fly") { B.fly.t += dt; if (B.fly.t >= B.fly.res.legs * 0.42 + (B.fly.res.legs < 2 ? 0.5 : 0.12)) land(); }
    else if (B.mode === "lit") { B.lt += dt; if (!B.wait && B.lt > 1.1) next(); }
  };
  const tap = () => { const w = B.wait; if (!w || w.t < 0.4) return; jlog("phrase lue", { texte: w.s, secondes: Math.round(w.t * 10) / 10 }); B.wait = null; SND.tick(); if (w.then) w.then(); };
  B.press = id => {
    if (id === "go") return tap();
    if (id === "del") { if (B.mode === "pick" && !B.wait && B.nm.length) { B.nm.pop(); SND.tick(); } return; }
    if (id === "quit") { const m = M6(); if (B.crew > (m.b || 0)) { m.b = B.crew; save(); } jlog("retour à la ville", { moment: B.k + 1 }); return press("again"); }
  };
  B.down = p => {
    if (B.mode !== "pick" || B.wait || B.lock) return; const t = cur(), g = B.geo; if (!g) return; const U = bui(); if (U.land ? p[0] > U.go[0] - 8 : p[1] < U.V.y - 10) return;
    if (t.kind === "lire") { let best = null; t.F.vs.forEach(v => { const O = g.S(t.F.pts[v]), d = Math.hypot(p[0] - O[0], p[1] - O[1]); if (d < 9 || d > g.rv[v] || (best && best.d < d)) return; const a = Math.atan2(p[1] - O[1], p[0] - O[0]), q = t.F.secs.find(q => q.v === v && ((a - q.a1) % TAU + TAU) % TAU < q.da); if (q) best = { d, q }; }); if (best) sect(best.q); return; }
    let L = null, bd = Math.max(27, g.s * 0.2); Object.keys(t.F.pts).forEach(k => { const q = g.S(t.F.pts[k]), d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < bd) { bd = d; L = k; } }); if (L) pt(L);
  };
  B.move = () => { }; B.up = () => { };
  B.key = k => {
    if (k === "Enter" || k === " ") { if (B.mode === "end") return press("again"); if (B.wait) return tap(); const t = cur(); if (t && t.kind === "lire" && B.kb) sect(t.F.secs[B.curS]); return; }
    const t = cur(); if (!t || B.mode !== "pick" || B.wait || B.lock) return;
    if (k === "Backspace") return B.press("del");
    if (t.kind === "lire") { const n = t.F.secs.length, d = k === "ArrowRight" || k === "ArrowDown" ? 1 : k === "ArrowLeft" || k === "ArrowUp" ? n - 1 : 0; if (d) { B.curS = B.kb ? (B.curS + d) % n : 0; B.kb = true; B.idle = 0; SND.tick(); } return; }
    const L = k.length === 1 ? k.toUpperCase() : ""; if (t.F.pts[L]) pt(L);
  };
  /* ---------- le dessin ---------- */
  const hat = (x0, x1, y, col, h = 6, lw = 2.2) => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo((x0 + x1) / 2, y - h); ctx.lineTo(x1, y); ctx.stroke(); ctx.restore(); };
  function paraH(s, cx, y0, w, y1, col, big = 19) {   // un texte où « ^AOB » s'écrit AOB sous son chapeau ; « ¶ » : à la ligne
    let z = big, L; for (;;) { L = wrapT(s, w, z); if (L.length * z * 1.42 <= y1 - y0 || z <= 16) break; z--; }
    const lh = z * 1.42, sp = tw(" ", z, 900);
    L.forEach((l, i) => { const y = y0 + lh / 2 + i * lh + 3, plain = l.replace(/\^/g, ""); text(plain, cx, y, { size: z, wt: 900, col }); let x = cx - tw(plain, z, 900) / 2;
      l.split(" ").forEach(wd => { const pw = wd.replace(/\^/g, ""); if (wd[0] === "^") { use("chapeau"); hat(x + 1, x + tw(pw.slice(0, 3), z, 900) - 1, y - z * 0.5, col); } x += tw(pw, z, 900) + sp; }); });
    return L.length * lh;
  }
  B.card = (x, y, w, h, ok) => {   // la carte LE NOM : un angle, ses 3 lettres, et le nom sous son chapeau
    rr(x, y, w, h, 14); ctx.fillStyle = C.wht; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.yel; ctx.stroke();
    const q = Math.min(w * 0.3, (h - 84) * 0.55), O = [x + w / 2 - q * 0.75, y + (h - 34) / 2 + q * 0.8 + 10], a = -rad(55), P1 = [O[0] + q * 1.6, O[1]], P2 = [O[0] + q * 1.6 * Math.cos(a), O[1] + q * 1.6 * Math.sin(a)];
    ctx.beginPath(); ctx.moveTo(O[0], O[1]); ctx.arc(O[0], O[1], q * 0.7, a, 0); ctx.closePath(); ctx.fillStyle = "rgba(255,79,163,.5)"; ctx.fill(); seg(O, P1, C.ink, 3); seg(O, P2, C.ink, 3);
    [O, P1, P2].forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], 3.5, 0, TAU); ctx.fillStyle = C.ink; ctx.fill(); });
    const ny = y + 26, nw = tw("AOB", 18, 900); text("AOB", x + w / 2, ny, { size: 18, wt: 900, col: C.ink }); hat(x + w / 2 - nw / 2 + 1, x + w / 2 + nw / 2 - 1, ny - 10, C.ink, 6, 2.4);
    text("LE NOM", x + w / 2, y + h - 19, { size: 16, wt: 900, col: C.ink });
    if (ok) { const b = [x + w - 8, y + 8]; ctx.beginPath(); ctx.arc(b[0], b[1], 16, 0, TAU); ctx.fillStyle = C.grn; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(b[0] - 7, b[1]); ctx.lineTo(b[0] - 2, b[1] + 6); ctx.lineTo(b[0] + 8, b[1] - 6); ctx.stroke(); }
  };
  function end() {
    const m = M6(), short = H < 420, z = clamp(W * 0.06, 20, 28), w = Math.min(W - 28, 520), gw = Math.min(W - 40, 300), s1 = B.show ? (m.card.ok ? "CARTE CONFIRMÉE" : "CARTE RÉUSSIE") : "LA RADIO";
    let y = short ? 34 : Math.max(76, H * 0.11); text(s1, W / 2, y, { size: fitSize(s1, W - 230, z, 18, 900), wt: 900, col: C.yel }); y += z * 0.6 + 12;
    const tx = short && m.card ? W * 0.7 : W / 2, tw2 = short && m.card ? W * 0.5 - 24 : w; let ty = y + 12;
    if (m.card) { const ch = short ? clamp(H - y - 32, 112, 220) : clamp(H - y - 300, 112, 220), cw = Math.max(110, ch * 0.74); B.card((short ? W * 0.25 : W / 2) - cw / 2, y, cw, ch, !!m.card.ok); if (!short) ty = y + ch + 26; }
    ty = lines(m.card ? (m.card.ok ? "ELLE EST À TOI POUR DE BON" : B.run === "conf" ? "PAS ENCORE CONFIRMÉE" : "À CONFIRMER UN AUTRE JOUR") : "LE NOM : " + m.c + " CASE" + (m.c > 1 ? "S" : "") + " SUR 3" + (m.c ? ", GARDÉE" + (m.c > 1 ? "S" : "") : ""), tx, ty, tw2, 16, C.grn) + 6;
    if (B.gain) ty = lines("+ " + B.gain + " LUMIÈRE" + (B.gain > 1 ? "S" : ""), tx, ty, tw2, 16, C.grn) + 6;
    if (B.crew) ty = lines(B.crew + " RIDER" + (B.crew > 1 ? "S" : "") + " GUIDÉ" + (B.crew > 1 ? "S" : "") + " PAR RADIO", tx, ty, tw2, 16, C.wht) + 6;
    if (B.et > 1.2 || calm()) btn("again", "LA VILLE", tx - Math.min(gw, tw2) / 2, H - 56 - 28, Math.min(gw, tw2), 56, { size: 20 });
  }
  function strip(U, t) {   // le nom qui s'écrit : 3 cases, le chapeau dessus (une fois présenté)
    if (t.kind === "lire") return; const n = B.mode === "lit" ? B.okNm : B.fly ? B.fly.n : B.nm, del = B.mode === "pick" && B.nm.length > 0 && !B.wait, bw = 38, gap = 6, w3 = 3 * bw + 2 * gap, x0 = U.strip[0] - (w3 + (del ? 102 : 0)) / 2, y = U.strip[1], full = !!(n && n.length === 3);
    for (let i = 0; i < 3; i++) { const x = x0 + i * (bw + gap), on = !!(n && n[i]); rr(x, y - 20, bw, 40, 8); ctx.fillStyle = on ? "rgba(255,210,63,.16)" : "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = on ? C.yel : C.dim; ctx.stroke(); if (on) text(n[i], x + bw / 2, y, { size: 24, wt: 900, col: C.yel }); }
    if (KNOWN.has("chapeau")) { use("chapeau"); hat(x0 + 3, x0 + w3 - 3, y - 25, full ? C.yel : C.dim, 9, 3); }
    if (del) btn("r:del", "EFFACE", x0 + w3 + 10, y - 22, 92, 44, { size: 16, fill: C.bg2, col: C.wht, bd: C.dim });
  }
  B.draw = now => {
    if (B.mode === "end") return end();
    const U = bui(), V = U.V, t = cur(), F = t.F, g = geo(U, F), S = g.S, m = M6(), pulse = calm() ? 0.5 : 0.5 + 0.5 * Math.sin(now / 240); B.geo = g;
    ctx.save(); ctx.strokeStyle = "rgba(244,241,255,.045)"; ctx.lineWidth = 1; for (let x = V.x + 22; x < V.x + V.w; x += 44) { ctx.beginPath(); ctx.moveTo(x, V.y); ctx.lineTo(x, V.y + V.h); ctx.stroke(); } for (let y = V.y + 22; y < V.y + V.h; y += 44) { ctx.beginPath(); ctx.moveTo(V.x, y); ctx.lineTo(V.x + V.w, y); ctx.stroke(); } ctx.restore();   // le sol, vu de dessus
    const SP = L => S(F.pts[L]), unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
    F.rails.forEach(r => { const a = SP(r[0]), b = SP(r[r.length - 1]), u = unit(a, b), a2 = add(a, u, -14), b2 = add(b, u, 14); seg(a2, b2, "rgba(62,232,255,.16)", 12); seg(a2, b2, C.rail, 5); });
    const wedge = (q, col, rim, k = 1) => { const O = SP(q.v), r = g.rs[q.v]; ctx.save(); ctx.beginPath(); ctx.moveTo(O[0], O[1]); ctx.arc(O[0], O[1], r, q.a1, q.a1 + q.da); ctx.closePath(); ctx.globalAlpha = k; ctx.fillStyle = col; ctx.fill(); if (rim) { ctx.beginPath(); ctx.arc(O[0], O[1], r + 5, q.a1, q.a1 + q.da); ctx.strokeStyle = rim; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.stroke(); } ctx.restore(); };
    const mid = (q, r) => { const O = SP(q.v), a = q.a1 + q.da / 2; return [O[0] + r * Math.cos(a), O[1] + r * Math.sin(a)]; }, onRail = (a, b) => F.rails.some(r => r.includes(a) && r.includes(b));
    const route = (n, col, lw, dash) => { for (let i = 0; i + 1 < n.length; i++) if (onRail(n[i], n[i + 1])) seg(SP(n[i]), SP(n[i + 1]), col, lw, dash); };
    // ce qui est demandé
    if (t.ring && B.mode !== "lit") { use("question"); wedge(sk(F, t.ring), "rgba(255,210,63,.16)", C.yel); }
    if (t.kind === "trou") wedge(t.g, "rgba(150,120,255,.5)");
    if (B.given === true && B.mode === "pick") wedge(sk(F, t.tgt[0]), "rgba(255,210,63,.5)", C.yel, 0.35 + 0.65 * pulse);
    if (B.help && t.kind === "lire" && B.mode === "pick" && !B.given) route(t.ask, "rgba(255,210,63,.75)", 4, [4, 9]);
    // ce qui vient d'être essayé (en orange : il dit pourquoi)
    if (B.bad && B.mode === "pick") {
      if (B.bad.sec) wedge(sk(F, B.bad.sec), "rgba(255,154,60,.5)", C.ora);
      else { const { n, res } = B.bad; if (res.k === "ang" && KNOWN.has("pli")) wedge(sk(F, res.key), "rgba(255,154,60,.5)", C.ora); if (res.legs >= 1) seg(SP(n[0]), SP(n[1]), C.ora, 4); if (res.legs >= 2) seg(SP(n[1]), SP(n[2]), C.ora, 4); if (res.k === "norail") seg(SP(res.a), SP(res.b), C.ora, 3, [3, 9]); }
    }
    if (B.lit) { use("pli"); wedge(sk(F, B.lit), "rgba(255,210,63,.45)", C.yel); route(B.okNm, C.yel, 5); }
    // la route qui se trace
    if (B.mode === "pick" && B.nm.length > 1) route(B.nm, C.yel, 5);
    let ball = null;
    if (B.fly) { const f = B.fly, n = f.n, leg = Math.min(f.res.legs, Math.floor(f.t / 0.42)), u = clamp(f.t / 0.42 - leg, 0, 1);
      for (let i = 0; i < leg; i++) seg(SP(n[i]), SP(n[i + 1]), C.yel, 5);
      if (leg < f.res.legs) { const a = SP(n[leg]), b = SP(n[leg + 1]); ball = [lerp(a[0], b[0], ease(u)), lerp(a[1], b[1], ease(u))]; seg(a, ball, C.yel, 5); } else { ball = SP(n[leg]); if (f.res.k === "norail") seg(SP(f.res.a), SP(f.res.b), C.ora, 3, [3, 9]); } }
    if (B.help && t.kind !== "lire" && B.mode === "pick" && !B.given) { const O = SP((t.kind === "trou" ? t.g : sk(F, t.tgt[0])).v); ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 3; ctx.globalAlpha = 0.4 + 0.6 * pulse; ctx.beginPath(); ctx.arc(O[0], O[1], 15 + 5 * pulse, 0, TAU); ctx.stroke(); ctx.restore(); }
    // les points et leurs lettres
    use("lettres"); const typed = B.mode === "lit" && t.kind !== "lire" ? B.okNm : B.fly ? B.fly.n : B.nm, exp = Array.isArray(B.given) ? B.given : B.exp, nxt = exp && B.mode === "pick" && !B.wait && !B.lock ? exp[B.nm.length] : null, busy = [t.ring, t.kind === "trou" ? t.g.key : null], avoid = [];
    if (t.kind === "trou") [t.g.key].concat(t.tgt).forEach(k => { const q = sk(F, k); avoid.push(mid(q, g.rs[q.v] + 24)); }); if (t.rider) { const q = sk(F, t.tgt[0]); avoid.push(mid(q, g.rs[q.v] + 30)); }   // (une lettre de sommet ne se pose jamais sur un nombre ni sur un rider, même ceux du croisement d'à côté)
    const libre = q => { const c = mid(q, 24); return avoid.every(a => Math.hypot(c[0] - a[0], c[1] - a[1]) > 40); };
    Object.keys(F.pts).forEach(L => {
      const p = SP(L), on = typed && typed.includes(L); let lp;
      if (F.vs.includes(L)) { const Q = F.secs.filter(q => q.v === L).sort((a, b) => b.da - a.da), q = Q.find(x => !busy.includes(x.key) && libre(x)) || Q.find(x => !busy.includes(x.key)) || Q[0]; lp = mid(q, 24); }
      else { const r = F.rails.find(x => x.includes(L)), i = r.indexOf(L), u = unit(SP(r[i === 0 ? 1 : i - 1]), p); lp = add(p, u, 23); }
      if (nxt === L && Array.isArray(B.given)) { ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 3; ctx.globalAlpha = 0.4 + 0.6 * pulse; ctx.beginPath(); ctx.arc(p[0], p[1], 14 + 5 * pulse, 0, TAU); ctx.stroke(); ctx.restore(); }
      ctx.beginPath(); ctx.arc(p[0], p[1], 8, 0, TAU); ctx.fillStyle = on ? C.yel : C.ink; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = on ? C.yel : C.wht; ctx.stroke();
      anchor(text(L, lp[0], lp[1], { size: 20, wt: 900, col: on ? C.yel : C.wht, bg: "rgba(16,19,42,.84)", pad: 3, r: 7 }), p[0], p[1], 34);
    });
    // les nombres (la preuve à trou) et les riders
    if (t.kind === "trou") { const c = mid(t.g, g.rs[t.g.v] + 24); anchor(text(t.g.deg + "°", c[0], c[1], { size: 17, wt: 900, col: C.ink, bg: C.wht, pad: 4 }), c[0], c[1], 6); if (B.lit) { const q = sk(F, B.lit), d = mid(q, g.rs[q.v] + 24); anchor(text(t.val + "°", d[0], d[1], { size: 17, wt: 900, col: C.wht, bg: C.pink, pad: 4 }), d[0], d[1], 6); } }
    if (t.rider && (t.kind !== "lire" || B.lit)) { const q = sk(F, t.tgt[0]), c = mid(q, g.rs[q.v] + 30), O = SP(q.v); ctx.save(); ctx.globalAlpha = B.lit ? 1 : 0.6; if (B.lit) { ctx.fillStyle = "rgba(255,210,63,.25)"; ctx.beginPath(); ctx.arc(c[0], c[1], 20, 0, TAU); ctx.fill(); } rider(c[0], c[1], Math.atan2(O[1] - c[1], O[0] - c[0]), 0.62, LOOKS[B.k % LOOKS.length]); ctx.restore(); }
    if (ball) { ctx.save(); ctx.fillStyle = C.wht; ctx.beginPath(); ctx.arc(ball[0], ball[1], 8, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.3; ctx.fillStyle = C.yel; ctx.beginPath(); ctx.arc(ball[0], ball[1], 16, 0, TAU); ctx.fill(); ctx.restore(); }
    if (B.kb && t.kind === "lire" && B.mode === "pick") { const q = F.secs[B.curS], O = SP(q.v); ctx.save(); ctx.strokeStyle = C.wht; ctx.lineWidth = 3; ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.arc(O[0], O[1], g.rs[q.v] + 11, q.a1, q.a1 + q.da); ctx.stroke(); ctx.restore(); }
    B.handOn = false; if (t.id === "route" && nxt && !Array.isArray(B.given) && B.idle > 1.4) { const p = SP(nxt); handShape(p[0] + 10, p[1] + 26 + (calm() ? 0 : 4 * Math.sin(now / 300)), 0.92, true); B.handOn = true; }   // la main : seulement pour le 1er geste
    // les textes et les boutons
    if (U.land) { const gr = ctx.createLinearGradient(U.go[0] - 40, 0, U.go[0] - 4, 0); gr.addColorStop(0, "rgba(9,11,24,0)"); gr.addColorStop(1, "rgba(9,11,24,.94)"); ctx.fillStyle = gr; ctx.fillRect(U.go[0] - 40, 0, W, H); }
    else { ctx.fillStyle = "rgba(9,11,24,.9)"; ctx.fillRect(0, 0, W, V.y - 2); }
    if (t.card && B.run !== "conf") { use("cases"); for (let i = 0; i < 3; i++) { const x = 100 + i * 27, y = 15; rr(x, y, 21, 29, 5); if (i < m.c) { ctx.fillStyle = C.grn; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 5, y + 15); ctx.lineTo(x + 9, y + 20); ctx.lineTo(x + 16, y + 9); ctx.stroke(); } else { ctx.fillStyle = "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke(); } } }
    btn("r:quit", "VILLE", 10, 8, 78, 44, { size: 16, fill: C.bg2, col: C.wht, bd: C.dim });
    const cp = B.cap(); if (cp) paraH(cp[0], U.cap[0], U.cap[1], U.cap[2], U.cap[1] + U.cap[3], cp[1]);
    if (!B.lock) strip(U, t);
    if (B.wait) { if (B.wait.t > 0.4) btn("r:go", "SUITE", ...U.go, { size: 22, fill: C.grn }); hit("r:go", U.go[0] - 10, U.go[1] - 10, U.go[2] + 20, U.go[3] + 20); }
  };
  B.cap = () => {
    const t = cur(); if (!t) return null;
    if (B.wait) return [B.wait.s, B.wait.col]; if (B.msg) return [B.msg.s, B.msg.col];
    if (t.kind === "trou") return [trouTxt(t, null), C.wht];
    if (B.mode === "lit") return null;
    if (t.kind === "route") return ["TOUCHE " + t.exp[0] + ", PUIS " + t.exp[1] + ", PUIS " + t.exp[2], C.wht];
    if (t.kind === "libre") return ["TRACE UNE AUTRE ROUTE : TOUCHE 3 POINTS", C.wht];
    if (t.kind === "lire") return ["UN RIDER EST DANS " + nm3(t.ask) + ". ALLUME CET ANGLE.", C.wht];
    if (t.kind === "autre") return ["LE MÊME ANGLE : DONNE-LUI UN AUTRE NOM", C.wht];
    return ["OÙ EST CE RIDER ? DIS SON ANGLE : TOUCHE 3 POINTS", C.wht];
  };
  B.ids = () => STORY().map(q => q.id);   // (pour l'accès adulte)
  B.etat = () => { const m = SAVE.rd || {}; return { open: !!(typeof PLAN !== "undefined" && PLAN.etat().jcard) || B.direct, card: m.card || null, c: m.c || 0, b: m.b || 0, vu: !!m.vu, conf: canConf() }; };
  B.st = () => { const t = cur(), g = B.geo, m = M6(), F = t && t.F, P = {}, Sx = []; if (g && F && B.mode !== "end") { Object.keys(F.pts).forEach(L => { P[L] = g.S(F.pts[L]); }); F.secs.forEach(q => { const O = g.S(F.pts[q.v]), a = q.a1 + q.da / 2, r = g.rs[q.v] * 0.7; Sx.push({ key: q.key, v: q.v, nm: cn(q).join(""), deg: q.deg, x: O[0] + r * Math.cos(a), y: O[1] + r * Math.sin(a) }); }); }
    return { run: B.run, k: B.k, n: B.list.length, id: t ? t.id : null, kind: t ? t.kind : null, mode: B.mode, nm: B.nm.join(""), ask: t && t.ask ? t.ask.join("") : null, tgt: t && t.tgt ? t.tgt.slice() : [], oks: t && t.tgt && F ? [].concat(...t.tgt.map(k => names(sk(F, k)).map(n => n.join("")))) : [], g: t && t.g ? { key: t.g.key, v: t.g.v, nm: cn(t.g).join(""), deg: t.g.deg } : null, rel: t ? t.rel || null : null, val: t ? t.val || null : null, prev: B.prev ? B.prev.join("") : null, exp: B.exp ? B.exp.join("") : null, given: Array.isArray(B.given) ? B.given.join("") : !!B.given, help: !!B.help, falls: B.falls, msg: B.msg ? B.msg.s : null, wait: B.wait ? B.wait.s : null, cap: (B.cap() || [null])[0], lock: !!B.lock, lit: B.lit, okNm: B.okNm ? B.okNm.join("") : null, bad: !!B.bad, pts: P, secs: Sx, vs: F ? F.vs.slice() : [], rails: F ? F.rails.map(r => r.join("")) : [], hand: !!B.handOn, kb: !!B.kb, curS: B.curS, cases: m.c, card: m.card || null, vu: !!m.vu, crew: B.crew, show: B.show }; };
  return B;
})();
