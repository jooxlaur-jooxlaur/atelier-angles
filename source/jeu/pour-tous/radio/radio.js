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
   0.18, LES DROITES (après la carte LE NOM ; jeu-entier.md, P2 b, 3e morceau) : un rail aussi a un nom, 2 de ses points entre parenthèses ;
     rail1   : on touche 2 points du même rail : il s'allume d'un bord à l'autre ; puis « (AG) »
     rail2-3 : un rider roule sur un rail : on dit lequel, puis le mot DROITE ; un rail à 4 points a plusieurs noms
     para1   : les 2 rails roses (parallèles, déjà connus des Rails) : on les dit l'un après l'autre ; le signe // naît entre les 2 noms
     ptrou1-2: une preuve du cahier avec des parallèles : « ON SAIT : ^AGC = 70° ET (CD) // ? » ; il y manque une droite
     (ensuite ces 3 gestes se mêlent aux autres dans la piste libre ; SAVE.rd.dv = les droites sont vues : plan.js écrit alors « (TB) // (KG) »)
   0.19, LA PREUVE À FABRIQUER (après les droites ; jeu-entier.md, P2 c, 1er morceau) : plus rien n'est écrit d'avance ;
     fab1-2  : un croisement : on touche l'angle qui a son nombre (ON SAIT), on choisit le couple (3 boutons), on donne le nombre (DONC)
     fab3-4  : 2 rails roses : le couple ne suffit pas, il faut toucher aussi les rails roses (« ET (CD) // (EF) »)
     fab5    : 2 nombres, 2 chemins justes ; fab6 : 2 nombres, un seul va au rider en 1 couple
     (SAVE.rd.fb = vu ; ensuite « F » se mêle aux autres moments de la piste libre)
   0.20, LE VRAI NOM DU COUPLE (20 décembre, l'adulte a lu « ^KOT ET ^EOB SONT EN FACE. » et demandé si c'était juste en maths : non) :
     dans une preuve ÉCRITE (trou, ptrou, fab), le couple porte toujours son nom du cahier : OPPOSÉS PAR LE SOMMET, SUPPLÉMENTAIRES,
     CORRESPONDANTS, ALTERNES-INTERNES. Si le joueur ne l'a pas encore vu (PLAN.nlev = 0), le jeu le présente d'abord, une phrase à la fois
     (les phrases de RINTRO, plan.js) : avant la preuve à trou (elle est déjà écrite) ; dans la preuve à fabriquer, APRÈS son choix
     (il choisit avec le mot qu'il a, « SONT EN FACE » ; le présenter avant, ce serait souffler la réponse). Puis SAVE.pl.nv[couple] le note :
     1 = présenté (le bouton porte les 2 mots, « EN FACE = OPPOSÉS PAR LE SOMMET ») ; 4 = 3 réussites du premier coup depuis (le vrai nom seul).
   0.21, LA PREUVE EN 2 PAS, « LE RELAIS » (jeu-entier.md, P2 c, 2e morceau) : l'angle qu'on vient de trouver devient ce qu'on sait.
     rel1-2  : 2 riders, un seul nombre : le plus proche d'abord (une preuve ordinaire) ; puis l'autre : le nombre TROUVÉ sert d'indice
               (le nombre donné, lui, n'a pas de couple direct avec ce rider). Le mot RELAIS ne vient qu'après.
     rel3-4  : un seul rider, un nombre sans couple direct : le joueur touche l'angle qui fera le relais (un angle sans nombre, lié au nombre
               ET au rider), écrit la preuve jusqu'à lui (pas 1), puis repart de lui vers le rider (pas 2)
     rel5    : 2 nombres : l'un va droit au rider, l'autre demande un relais ; les 2 chemins sont justes
     (t.relay : un nombre sans couple direct peut servir de départ ; B.fs.K = ce qu'on sait, B.fs.to = l'angle visé par ce pas,
      B.fs.rs = « le relais est à choisir », B.fs.pas ; SAVE.rd.rl = vu ; ensuite « G » se mêle aux autres moments de la piste libre)
   L'aide vient par marches : le pourquoi du raté ; au 2e, le sommet bat (ou la route demandée se dessine) ; au 3e, la réponse est donnée.
   La sauvegarde : SAVE.rd = { vu (l'histoire a été vue), c (cases), card { day, ok }, b (riders), hello }.
   La scène : enter, update, draw, down, move, up, key, press, st, etat, card ; ses boutons s'appellent r:… ; G.ph « radio ». */
const RADIO = (() => {
  const B = { list: [], k: 0, mode: "pick", nm: [], direct: /[?&](radio|signes|page)/.test(location.search), sdir: /[?&]signes\b/.test(location.search), pdir: /[?&]page\b/.test(location.search) }, M6 = () => (SAVE.rd = SAVE.rd || { c: 0 });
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
  const railOf = (F, a, b) => F.rails.findIndex(r => r.includes(a) && r.includes(b)), nm2 = n => "(" + n[0] + n[1] + ")", endsN = (F, i) => [F.rails[i][0], F.rails[i][F.rails[i].length - 1]], K2 = t => !!t && (t.kind === "rail" || t.kind === "para" || t.kind === "ptrou"), need = t => t.kind === "app" ? 1 : t.kind === "para" ? 4 : K2(t) ? 2 : 3;
  const pinkF = (L, rot, w) => { const F = deux(L, rot, w, w); F.par = [1, 2]; return F; };   // 2 croisements, et les 2 rails qui coupent le 1er sont parallèles (roses, à chevrons)
  const POOL = "ABCDEFGHIKLNOPRSTUV", WS = [50, 55, 60, 65, 70, 75, 105, 110, 115, 120, 125, 130];   // (ni J ni M : au clavier, ces 2 touches ouvrent le journal et « moins d'effets »)
  const rfig0 = two => { if (!two) return croix(pickN(POOL, 5), 5 * rnd(36), WS[rnd(WS.length)]); const w = 60 + 5 * rnd(13); return deux(pickN(POOL, 8), 5 * (rnd(7) - 3), w, clamp(w + 5 * (rnd(7) - 3), 60, 120)); };
  const rfig = two => { for (let i = 0; ; i++) { const F = rfig0(two); if (i > 40 || !(F.secs || []).some(q => names(q).some(n => !motOk(n.join(""))))) return F; } };   /* 0.17 : des lettres au hasard ne doivent jamais écrire « NUL » (ni un autre mot de la liste GROS de base.js) */
  const rfigP = () => { for (let i = 0; ; i++) { const F = pinkF(pickN(POOL, 8), 5 * (rnd(7) - 3), [60, 65, 70, 75, 105, 110, 115, 120][rnd(8)]); if (i > 40 || !F.secs.some(q => names(q).some(n => !motOk(n.join(""))))) return F; } };
  /* ---------- les mots du couple : ceux que le joueur a déjà (plan.js les amène peu à peu) ---------- */
  const hasP = () => typeof PLAN !== "undefined" && !!PLAN.nlev, lv = o => (hasP() ? PLAN.nlev(o) : 0), rl = o => (hasP() && PLAN.nv(o) >= 4 ? 2 : lv(o));   /* le niveau du nom : 0 = pas encore vu, 1 = présenté (récent), 2 = su */
  const VRAI = { face: "SONT OPPOSÉS PAR LE SOMMET", line: "SONT SUPPLÉMENTAIRES", corr: "SONT CORRESPONDANTS", zed: "SONT ALTERNES-INTERNES" }, RUE = { face: "SONT EN FACE", line: "FONT UNE LIGNE DROITE", corr: "SONT À LA MÊME PLACE", zed: "FONT UN Z" };
  const couple = rel => VRAI[rel], couple2 = couple;   /* 0.20 : dans une preuve écrite, toujours le nom du cahier */
  const bLab = o => (rl(o) === 0 ? RUE[o] : rl(o) === 1 ? PLAN.rn2(o) : VRAI[o]);   /* le bouton : le mot que le joueur a déjà ; puis les 2 (« EN FACE = OPPOSÉS PAR LE SOMMET ») tant que le nom est récent ; puis le vrai nom seul */
  const nomIntro = o => { const A = hasP() ? PLAN.rintro(o) : []; return o === "face" ? A.slice(1) : A; };   /* (0.24 : face garde le demi-tour et le nom) */   /* les phrases qui présentent le nom (celles des plans ; « sommet » est déjà dit à la radio : sa phrase ne revient pas) */
  const nomVu = (o, how, pres) => { if (hasP()) { const n = PLAN.nvu(o); jlog(pres ? "vrai nom présenté (radio)" : "vrai nom : une réussite de plus", { regle: o, compte: n, ou: how }); } };
  const ptrouTxt = (t, n) => { const g = nm3(cn(t.g)), x = nm3(cn(t.x)); return "ON SAIT : " + g + " = " + t.g.deg + "° ET " + nm2(endsN(t.F, t.gi)) + " // " + (n ? nm2(n) : "?") + ". ¶ " + g + " ET " + x + " " + couple2(t.rel) + ". ¶ DONC " + x + " = " + t.val + "°."; };
  const trouTxt = (t, n) => { const g = nm3(cn(t.g)), x = n ? nm3(n) : "?"; return "ON SAIT : " + g + " = " + t.g.deg + "°. ¶ " + g + " ET " + x + " " + couple(t.rel) + ". ¶ DONC " + x + " = " + (t.rel === "line" ? "180° − " + t.g.deg + "° = " : "") + t.val + "°."; };
  /* ---------- les moments ---------- */
  const T = {
    lire: (F, o = {}) => { const q = o.ask ? sk(F, keyOf(F, o.ask)) : F.secs[rnd(F.secs.length)], N = names(q); return { kind: "lire", F, tgt: [q.key], ask: N[rnd(N.length)], rider: true, ...o }; },
    ecrire: (F, o = {}) => { const q = o.at ? sk(F, keyOf(F, o.at)) : F.secs[rnd(F.secs.length)]; return { kind: "ecrire", F, tgt: [q.key], ring: q.key, rider: true, ...o }; },
    trou: (F, o = {}) => { const g = o.at ? sk(F, keyOf(F, o.at)) : F.secs[rnd(F.secs.length)], rel = o.rel || (Math.random() < 0.5 ? "face" : "line"), S = F.secs.filter(q => q.v === g.v && q !== g), opp = S.find(q => q.A1 !== g.A1 && q.A1 !== g.A2 && q.A2 !== g.A1 && q.A2 !== g.A2);
      return { kind: "trou", F, g, rel, tgt: rel === "face" ? [opp.key] : S.filter(q => q !== opp || g.deg === 90).map(q => q.key),   /* 0.20 : « supplémentaires » parle d'une somme, pas d'une place : à 90°, l'angle d'en face l'est aussi (jamais refusé) */ val: rel === "face" ? g.deg : 180 - g.deg, ...o }; },
  };
  T.rail = (F, o = {}) => ({ kind: "rail", F, tgt: rnd(F.rails.length), rider: true, ...o });
  T.para = (F, o = {}) => ({ kind: "para", F, ...o });
  T.ptrou = (F, o = {}) => {   // 2 angles, un à chaque croisement, à la même place (corr) ou en Z (zed) ; ce qui manque : la 2e droite parallèle
    const rel = o.rel || (Math.random() < 0.5 ? "corr" : "zed"), I = F.rails[0][1], J = F.rails[0][2], s1 = Math.random() < 0.5 ? "+" : "-", inv = s1 === "+" ? "-" : "+", k = (v, a, b) => v + ":" + [a, b].sort().join("|");
    let g = sk(F, k(I, "0+", "1" + s1)), x = rel === "corr" ? sk(F, k(J, "0+", "2" + s1)) : sk(F, k(J, "0-", "2" + inv)), gi = 1, ti = 2; if (o.swap || (o.swap === undefined && Math.random() < 0.5)) { [g, x] = [x, g]; gi = 2; ti = 1; }
    return { kind: "ptrou", F, g, x, rel, gi, ti, val: g.deg, ...o };
  };
  /* ---------- 0.38, LES SIGNES DU CAHIER : ∈, ∉, ≠ (jeu-entier.md, section 10 ter, les mots du cahier, 2e morceau) ----------
     app  : un point est-il sur une droite ? on touche UN point (ri : la droite ; neg : un point qui n'y est PAS ; ri2 : le point qui est sur les 2 droites) ;
            sign : la consigne est écrite avec le signe (« ? ∈ (CD) »), une fois qu'il est présenté
     rail + thru : « S ∈ ( ? ? ) » : on dit une droite qui passe par S (2 réponses justes au croisement)
     trou + neq  : un angle a son nombre ; on NOMME un angle qui n'a pas la même mesure (g2 : un 2e nombre, à l'autre croisement de 2 rails pas parallèles)
     Le geste d'abord, le signe après (sg1 : ∈ ; sg3 : ∉, « la barre dit non » ; sg7 : ≠, « la barre dit non, comme dans ∉ »). SAVE.rd.sn : les signes présentés (1, 2, 4) ; SAVE.rd.sg : vu. */
  const onR = (F, i, L) => F.rails[i].includes(L), rN = (F, i) => nm2(endsN(F, i)), app2 = t => t.ri2 !== undefined;
  const appOk = (t, L) => { const a = onR(t.F, t.ri, L); return app2(t) ? a && onR(t.F, t.ri2, L) : t.neg ? !a : a; }, appGood = t => Object.keys(t.F.pts).filter(L => appOk(t, L));
  const snSet = b => { const m = M6(); if (!((m.sn || 0) & b)) { m.sn = (m.sn || 0) | b; save(); } };
  T.app = (F, o = {}) => ({ kind: "app", F, ri: rnd(F.rails.length), neg: Math.random() < 0.5, sign: true, ...o });
  T.dif = (F, o = {}) => { const libre = F.secs.filter(q => !F.par || !innS(F, q)), g = o.at ? sk(F, keyOf(F, o.at)) : libre[rnd(libre.length)],   /* 0.47 : au hasard, le nombre donné n'est jamais entre les 2 rails roses : l'angle d'en face (juste, ≠) y allumait son nombre SUR le sien, téléphone couché (vu par le robot des signes : « 70° » sur « 110° ») */ g2 = o.at2 ? sk(F, keyOf(F, o.at2)) : null; return { kind: "trou", neq: true, sign: true, F, g, g2, tgt: F.secs.filter(q => q.deg !== g.deg && (q.v === g.v || !!F.par || !!g2)).map(q => q.key), ...o }; };   /* (sans rails parallèles ni 2e nombre, on ne sait rien de l'autre croisement : il ne compte pas) */
  T.thru = (F, o = {}) => { const ks = Object.keys(F.pts), L = o.thru || ks[rnd(ks.length)]; return { kind: "rail", F, thru: L, tgt: F.rails.findIndex(r => r.includes(L)), ...o }; };   /* (au hasard : « S ∈ ( ? ? ) », la réponse se fabrique avec 2 points) */
  const appTxt = t => { const a = rN(t.F, t.ri); if (app2(t)) return "UN SEUL POINT APPARTIENT À " + a + " ET À " + rN(t.F, t.ri2) + ". TOUCHE-LE."; if (t.sign) return "? " + (t.neg ? "∉" : "∈") + " " + a + " ¶ TOUCHE UN POINT QUI CONVIENT."; return t.neg ? "TOUCHE UN POINT QUI N'EST PAS SUR LA DROITE " + a + "." : "TOUCHE UN POINT QUI EST SUR LA DROITE " + a + "."; };
  const appWhy = (t, L) => { const F = t.F, a = rN(F, t.ri), on = onR(F, t.ri, L);
    if (app2(t)) { const b = rN(F, t.ri2), on2 = onR(F, t.ri2, L); return on ? L + " EST SUR " + a + ", MAIS PAS SUR " + b + "." : on2 ? L + " EST SUR " + b + ", MAIS PAS SUR " + a + "." : L + " N'EST SUR AUCUNE DES 2."; }
    if (t.neg) return L + " EST SUR " + a + (KNOWN.has("app") ? " : ¶ " + L + " ∈ " + a + "." : ".");
    return L + " N'EST PAS SUR " + a + ". IL EST SUR " + rN(F, F.rails.findIndex(r => r.includes(L))) + "."; };
  const difTxt = (t, n) => { const g = nm3(cn(t.g));
    if (n) return g + " = " + t.g.deg + "° ¶ ET " + nm3(n) + " = " + sk(t.F, keyOf(t.F, n)).deg + "°" + (KNOWN.has("neq") ? " : ¶ " + g + " ≠ " + nm3(n) + "." : ".");
    return g + " = " + t.g.deg + "°" + (t.g2 ? " ET " + nm3(cn(t.g2)) + " = " + t.g2.deg + "°" : "") + ". ¶ " + (t.sign ? g + " ≠ ? ¶ NOMME UN ANGLE QUI CONVIENT." : "NOMME UN ANGLE QUI N'A PAS LA MÊME MESURE."); };
  const difWhy = (t, n, key) => { const F = t.F, q = sk(F, key), a = nm3(n), g = nm3(cn(t.g)); if (key === t.g.key) return a + ", C'EST LUI : LA MÊME MESURE, FORCÉMENT.";
    if (q.deg !== t.g.deg) return a + " EST EN " + q.v + " : LÀ, ON NE CONNAÎT AUCUN NOMBRE.";
    const o = relOf(F, t.g, q); return o ? a + " ET " + g + " " + (rl(o) ? VRAI : RUE)[o] + (o === "face" ? "" : ", ET " + parNm(F)) + " : LA MÊME MESURE." : a + " FAIT " + q.deg + "° AUSSI : LA MÊME MESURE."; };
  /* ---------- 0.19, LA PREUVE À FABRIQUER ---------- */
  const armS = (q, pk) => { const A = [q.A1, q.A2].find(A => (A.r === 0) !== pk); return A ? (A.s > 0 ? "+" : "-") : null; };   // le signe du bras sur le rail coupé (pk faux) ou sur le rail rose (pk vrai)
  const relOf = (F, a, b) => {   // le couple que forment 2 angles : face, line, corr, zed ; null = aucun couple direct
    if (!a || !b || a === b) return null;
    if (a.v === b.v) { const A = [a.A1, a.A2], n = [b.A1, b.A2].filter(x => A.includes(x)).length; return n === 0 ? "face" : n === 1 ? "line" : null; }
    if (!F.par) return null; const sa = armS(a, true), sb = armS(b, true);
    if (armS(a, false) === armS(b, false) && sa === sb) return "corr";
    return sa !== sb && innS(F, a) && innS(F, b) ? "zed" : null;
  };
  const innS = (F, q) => armS(q, false) === (q.v === F.rails[0][1] ? "+" : "-");   // l'angle est entre les 2 rails roses
  const serre = (F, a, b) => !!F.par && a.v !== b.v && innS(F, a) && innS(F, b) && armS(a, true) === armS(b, true);   /* 2 angles face à face entre les 2 rails roses, du même côté : leurs 2 nombres n'ont pas la place (vu par le robot, couché) */
  T.fab = (F, o = {}) => {   // un rider demande son angle (x) ; ce qu'on sait : 1 ou 2 angles à nombre (gs). o.rel : le couple du 1er ; o.two : "alt" (un 2e nombre, juste aussi), "decoy" (un 2e, sans couple direct), "" (un seul)
    if (o.kn) { const S3 = n => sk(F, keyOf(F, n)), x = S3(o.at); return { ...o, kind: "fab", F, x, gs: o.kn.map(S3), fd: (o.fd || []).map(S3), tgt: [x.key], ring: x.key, rider: true, val: x.deg }; }   /* 0.21, l'histoire du relais : les angles connus sont donnés par leur nom (kn), ceux que le joueur a déjà trouvés aussi (fd) */
    const rel = o.rel || (F.par ? ["corr", "zed", "face", "line"][Math.random() < 0.7 ? rnd(2) : 2 + rnd(2)] : ["face", "line"][rnd(2)]), two = o.two !== undefined ? o.two : ["", "alt", F.par ? "decoy" : "alt"][rnd(3)];
    if (two === "rel" && F.par) { for (let i = 0; i < 80; i++) { const x = F.secs[rnd(F.secs.length)], K = F.secs.filter(q => q !== x && !relOf(F, q, x) && !serre(F, q, x)); if (K.length) return { ...o, kind: "fab", F, x, gs: [K[rnd(K.length)]], fd: [], tgt: [x.key], ring: x.key, rider: true, val: x.deg, relay: true }; } }   /* 0.21 : un seul nombre, sans couple direct avec le rider (ni face à face entre les rails roses : pas la place, et pas de nom de couple) */
    let x = null, g = null, gs = []; for (let i = 0; i < 80 && (!g || (gs.length > 1 && serre(F, gs[0], gs[1]))); i++) { x = o.at ? sk(F, keyOf(F, o.at)) : F.secs[rnd(F.secs.length)]; const K = F.secs.filter(q => relOf(F, q, x) === rel); g = K[rnd(K.length)] || null; if (!g) continue; gs = [g];
      if (two === "alt") { const K2 = F.secs.filter(q => q !== g && relOf(F, q, x) && relOf(F, q, x) !== rel && !serre(F, g, q)); if (K2.length) gs.push(K2[rnd(K2.length)]); }
      if (two === "decoy" && F.par) { const d = F.secs.find(q => q.v !== x.v && armS(q, false) === armS(x, false) && armS(q, true) !== armS(x, true)); if (d && d !== g) gs.push(d); } }   /* (ni alterne-externe ni « du même côté » : aucun nom de couple, dans aucun cahier) */
    return { ...o, kind: "fab", F, x, gs, fd: [], tgt: [x.key], ring: x.key, rider: true, val: x.deg };
  };
  const tgX = (t, f) => (f && f.to) || t.x, cLab = o => (o === "face" || o === "line" ? couple(o) : couple2(o)), parNm = F => nm2(endsN(F, F.par[0])) + " // " + nm2(endsN(F, F.par[1]));
  const fabTxt = (t, f, done) => {   // la preuve, telle qu'elle est écrite pour l'instant
    const X = tgX(t, f), x = nm3(cn(X)), K = []; if (f.g) K.push(nm3(cn(f.g)) + " = " + f.g.deg + "°"); if (f.par) K.push(parNm(t.F));
    if (!K.length) return f.pas > 1 ? "ET MAINTENANT, LE RIDER. TOUCHE UN ANGLE QUI A SON NOMBRE." : "D'ABORD, CE QUE TU SAIS : TOUCHE UN ANGLE QUI A SON NOMBRE.";
    let s = "ON SAIT : " + K.join(" ET ") + "."; if (!f.g) return s + " ¶ TOUCHE AUSSI UN ANGLE QUI A SON NOMBRE.";
    if (f.rs) return s + " ¶ DE " + nm3(cn(f.g)) + " AU RIDER : PAS DE COUPLE DIRECT. ¶ " + (f.par ? "TOUCHE L'ANGLE RELAIS." : "TOUCHE L'ANGLE QUI FERA LE RELAIS.");   /* (0.22 : la phrase courte quand le // est déjà dans la 1re ligne, sinon 6 lignes à 320 et le texte touche le dessin) 0.21 : ce nombre ne va pas droit au rider : il faut passer par un autre angle */
    s += " ¶ " + nm3(cn(f.g)) + " ET " + x + (f.c ? " " + cLab(f.c) + "." : " : QUEL COUPLE ?"); if (f.step < 3 && !done) return s;
    return s + " ¶ DONC " + x + " = " + (done ? (f.c === "line" ? "180° − " + f.g.deg + "° = " : "") + X.deg + "°." : "?");
  };
  const fabOpts = (t, g, X) => { const R = relOf(t.F, g, X || t.x), twin = { face: "line", line: "face", corr: "zed", zed: "corr" }[R], rest = ["face", "line", "corr", "zed"].filter(o => o !== R && o !== twin); return pickN([R, twin, rest[rnd(2)]], 3); };   // 3 couples : le bon, son faux ami, un de l'autre famille
  /* 0.47, LA PAGE BLANCHE (étape 29 ; l'adulte, 31 décembre : « le joueur n'écrit jamais une preuve entière lui-même : comment ça pourrait être mis en place ? ») :
     la même preuve que « fab », mais plus rien n'est donné ni montré du doigt. Le joueur pose : le 1er mot (ON SAIT ou DONC, 2 boutons), l'angle qu'il connaît ÉCRIT par ses 3 points,
     l'angle du rider écrit par ses 3 points, le couple (3 boutons), les rails roses s'il en faut, le mot de la fin, le nombre TAPÉ sur un pavé (plus de choix entre 3 nombres).
     t.pg ; B.fs.ps = le pas d'écriture : "mot1" → "sait" → "vers" → "c" → "mot3" → "num" ; B.fs.gn, B.fs.xn = les noms tels qu'il les a écrits (la preuve garde SES lettres) ;
     B.fs.typ = le nombre en cours ; B.fs.mots = les 2 boutons, B.fs.offW = le mot refusé ; SAVE.rd.pg = vu. Les signes ∈, ∉, ≠ reviennent mêlés à cette étape (leur 2e retour). */
  const pgTxt = (t, f, done) => {
    const g = f.g ? nm3(f.gn || cn(f.g)) : "", x = nm3(f.xn || cn(t.x)), cours = B.nm.length ? B.nm.join("") + "…" : "…", par = f.par ? parNm(t.F) : "";
    if (f.ps === "mot1" && !done) return t.say ? "LA PAGE EST BLANCHE. ¶ PAR QUEL MOT COMMENCE UNE PREUVE ?" : "PAR QUEL MOT COMMENCE TA PREUVE ?";
    if (f.ps === "sait" && !done) return "ON SAIT : " + (par ? par + " ET " : "") + cours + (t.say ? " ¶ ÉCRIS L'ANGLE QUE TU CONNAIS : TOUCHE SES 3 POINTS." : "");
    let s = "ON SAIT : " + g + " = " + f.g.deg + "°" + (par ? " ET " + par : "") + ".";
    if (f.ps === "vers" && !done) return s + " ¶ " + g + " ET " + cours + (t.say ? " ¶ ÉCRIS L'ANGLE DU RIDER : SES 3 POINTS." : "");
    s += " ¶ " + g + " ET " + x + (f.c ? " " + cLab(f.c) + "." : " : QUEL COUPLE ?"); if (done) return s + " ¶ DONC " + x + " = " + (f.c === "line" ? "180° − " + f.g.deg + "° = " : "") + t.x.deg + "°.";
    if (f.ps === "num" && W > H * 1.2 && H < 600) s = g + " ET " + x + " " + cLab(f.c) + ".";   /* (téléphone couché : le pavé prend la place ; la 1re ligne, déjà écrite, laisse la sienne : elle revient dans la preuve finie) */
    return f.ps === "mot3" ? s + " ¶ …" : f.ps === "num" ? s + " ¶ DONC " + x + " = " + (f.typ ? f.typ + "°" : "…") : s;
  };
  const fabFin = (t, f) => (t.pg ? pgTxt(t, f, true) : fabTxt(t, f, true));
  const fabWhy = (t, g, o, R, X) => { const a = nm3(cn(g)), b = nm3(cn(X)), tr = nm2(endsN(t.F, 0)), same = g.v === X.v;
    if (!same && (o === "face" || o === "line")) return a + " EST EN " + g.v + ", " + b + " EN " + X.v + " : PAS LE MÊME CROISEMENT.";
    if (same && (o === "corr" || o === "zed")) return "CES 2 ANGLES SONT AU MÊME CROISEMENT, " + g.v + ". " + (o === "corr" ? (lv("corr") ? "CORRESPONDANTS : IL FAUT 2 CROISEMENTS." : "LA MÊME PLACE, C'EST D'UN CROISEMENT À UN AUTRE.") : (lv("zed") ? "ALTERNES-INTERNES : IL FAUT 2 CROISEMENTS." : "LE Z VA D'UN CROISEMENT À UN AUTRE."));   /* 0.24 : la phrase en entier ; avec le vrai nom, 4 lignes au plus à 568 couché (5 lignes passaient sur le 1er bouton) */
    if (o === "face") return "ILS SONT CÔTE À CÔTE, PAS EN FACE."; if (o === "line") return rl("line") ? "ILS SONT EN FACE : ÉGAUX, PAS 180° ENSEMBLE." : "ILS SONT EN FACE, PAS CÔTE À CÔTE.";   /* (le pourquoi suit le mot du bouton : une ligne droite est une place, « supplémentaires » est une somme) */
    return o === "corr" ? "ILS SONT DE CHAQUE CÔTÉ DE " + tr + " : PAS À LA MÊME PLACE." : "ILS SONT DU MÊME CÔTÉ DE " + tr + " : PAS UN Z."; };
  const STORY3 = () => { const F1 = croix(["E", "O", "K", "B", "T"], 15, 65), F2 = croix(["A", "S", "D", "R", "N"], -20, 120), F3 = pinkF(["A", "G", "H", "B", "C", "D", "E", "F"], -5, 70), F4 = pinkF(["K", "R", "S", "N", "T", "I", "L", "P"], 8, 115), F5 = pinkF(["N", "V", "O", "P", "K", "E", "D", "B"], -8, 65);
    return [
      T.fab(F1, { id: "fab1", at: ["E", "O", "B"], rel: "face", two: "", hello: ["UN RIDER DEMANDE COMBIEN FAIT SON ANGLE.", "CETTE FOIS, LA PREUVE, C'EST TOI QUI L'ÉCRIS."] }),
      T.fab(F2, { id: "fab2", at: ["A", "S", "R"], rel: "line", two: "" }),
      T.fab(F3, { id: "fab3", at: ["G", "H", "E"], rel: "corr", two: "", disc: true, hello: ["2 CROISEMENTS, ET 2 RAILS PARALLÈLES."] }),
      T.fab(F4, { id: "fab4", at: ["R", "S", "L"], rel: "zed", two: "" }),
      T.fab(F5, { id: "fab5", at: ["V", "O", "D"], rel: "corr", two: "alt", hello: ["ICI, 2 ANGLES ONT LEUR NOMBRE. CHOISIS TON INDICE."] }),
      T.fab(F3, { id: "fab6", at: ["B", "H", "F"], rel: "corr", two: "decoy", hello: ["ENCORE 2 NOMBRES. UN SEUL VA DROIT AU RIDER."] }),
    ]; };
  const STORY4 = () => { const F3 = pinkF(["A", "G", "H", "B", "C", "D", "E", "F"], -5, 70), F4 = pinkF(["K", "R", "S", "N", "T", "I", "L", "P"], 8, 115), F5 = pinkF(["N", "V", "O", "P", "K", "E", "D", "B"], -8, 65);
    return [
      T.fab(F3, { id: "rel1", at: ["H", "G", "D"], kn: [["H", "G", "C"]], x2: keyOf(F3, ["B", "H", "F"]), hello: ["2 RIDERS, ET UN SEUL NOMBRE.", "D'ABORD CELUI QUI EST TOUT PRÈS DU NOMBRE."] }),   /* (la figure et le nombre du 6e moment de la preuve à fabriquer : « l'autre nombre mène aussi au rider, mais en 2 couples ») */
      T.fab(F3, { id: "rel2", at: ["B", "H", "F"], kn: [["H", "G", "C"]], fd: [["H", "G", "D"]], hello: ["À L'AUTRE RIDER, MAINTENANT."] }),
      T.fab(F4, { id: "rel3", at: ["N", "S", "P"], kn: [["I", "R", "K"]], relay: true, hello: ["UN SEUL RIDER, CETTE FOIS.", "LE RELAIS, C'EST TOI QUI LE CHOISIS."] }),
      T.fab(F5, { id: "rel4", at: ["V", "O", "D"], kn: [["E", "V", "N"]], relay: true }),
      T.fab(F4, { id: "rel5", at: ["K", "R", "T"], kn: [["K", "R", "I"], ["N", "S", "P"]], relay: true, hello: ["2 NOMBRES. LE CHEMIN, C'EST TOI QUI LE CHOISIS."] }),
    ]; };   /* (rel5 : les 2 nombres et les relais possibles ne sont jamais face à face entre les rails roses : couché, leurs étiquettes se marcheraient dessus) */
  const STORY5 = () => { const F1 = deux(["A", "G", "H", "B", "C", "D", "E", "F"], -5, 70, 80), F2 = pinkF(["K", "R", "S", "N", "T", "I", "L", "P"], 8, 115), F3 = croix(["E", "O", "K", "B", "T"], 15, 65), F4 = pinkF(["A", "G", "H", "B", "C", "D", "E", "F"], -5, 70), F5 = deux(["N", "V", "O", "P", "K", "E", "D", "B"], -8, 65, 75);
    return [
      T.app(F1, { id: "sg1", ri: 0, neg: false, sign: false, hello: ["DANS UN CAHIER, ON DIT AUSSI OÙ SONT LES POINTS."] }),
      T.app(F1, { id: "sg2", ri: 1, neg: false }),
      T.app(F1, { id: "sg3", ri: 0, neg: true, sign: false, hello: ["ET QUAND UN POINT N'EST PAS SUR UNE DROITE ?"] }),
      T.app(F2, { id: "sg4", ri: 0, neg: true }),
      T.app(F2, { id: "sg5", ri: 0, ri2: 1, neg: false }),
      { id: "sg6", kind: "rail", F: F2, thru: "S", tgt: 0 },
      T.dif(F3, { id: "sg7", at: ["E", "O", "B"], sign: false, hello: ["LES ANGLES, MAINTENANT."] }),
      T.dif(F4, { id: "sg8", at: ["A", "G", "C"] }),
      T.dif(F5, { id: "sg9", at: ["O", "V", "E"], at2: ["P", "O", "B"], hello: ["ICI, RIEN NE DIT QUE LES 2 RAILS SONT PARALLÈLES."] }),
    ]; };
  const STORY6 = () => { const F1 = croix(["R", "I", "D", "L", "P"], 25, 60), F2 = croix(["K", "A", "G", "N", "T"], -15, 125), F3 = pinkF(["B", "K", "V", "E", "S", "O", "D", "U"], 5, 65), F4 = pinkF(["C", "L", "H", "T", "P", "E", "I", "G"], -6, 110), pg = (F, o) => ({ ...T.fab(F, { ...o, two: "" }), pg: true });   /* 0.47 : la page blanche : 4 preuves (une par couple), d'autres lettres que dans « écris la preuve » */
    return [
      pg(F1, { id: "pg1", at: ["R", "I", "L"], rel: "face", say: true, hello: ["UN RIDER DEMANDE COMBIEN FAIT SON ANGLE.", "CETTE FOIS, LA PAGE EST BLANCHE : CHAQUE MOT VIENT DE TOI."] }),
      pg(F2, { id: "pg2", at: ["K", "A", "N"], rel: "line" }),
      pg(F3, { id: "pg3", at: ["K", "V", "D"], rel: "corr", hello: ["2 CROISEMENTS, ET 2 RAILS PARALLÈLES."] }),
      pg(F4, { id: "pg4", at: ["L", "H", "I"], rel: "zed" }),
    ]; };
  const relSur = t => t.gs.every(d => relOf(t.F, d, t.x) || t.F.secs.filter(q => q !== t.x && !t.gs.includes(q) && relOf(t.F, d, q) && relOf(t.F, q, t.x)).every(q => !t.gs.some(k => serre(t.F, q, k))));   /* un relais n'est permis que si son nombre a la place à côté de ceux qu'on sait déjà */
  const STORY2 = () => { const F = pinkF(["A", "G", "H", "B", "C", "D", "E", "F"], -5, 70), F5 = pinkF(["K", "R", "S", "N", "T", "I", "L", "P"], 8, 115);
    return [
      { id: "rail1", kind: "rail", F, free: true, hello: ["LES RAILS AUSSI ONT UN NOM."] },
      T.rail(F, { id: "rail2", tgt: 1 }), T.rail(F, { id: "rail3", tgt: 0, plus: true }),
      T.para(F, { id: "para1", first: true, hello: ["LES 2 RAILS ROSES NE SE CROISENT JAMAIS : ILS SONT PARALLÈLES."] }),
      T.ptrou(F, { id: "ptrou1", rel: "corr", swap: false, hello: ["UNE PREUVE DU CAHIER, AVEC DES PARALLÈLES.", "IL Y MANQUE UNE DROITE. TROUVE-LA."] }), T.ptrou(F5, { id: "ptrou2", rel: "zed", swap: true }),
    ]; };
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
  const mix = (pat, pre, o) => [...pat].map((ch, i) => { const figP = "RPQG".includes(ch), F = figP ? rfigP() : ch === "D" ? (Math.random() < 0.5 ? rfig(false) : rfigP()) : ch === "A" || ch === "U" ? (Math.random() < 0.5 ? rfig(true) : rfigP()) : ch === "F" || ch === "W" ? (Math.random() < 0.3 ? rfig(false) : rfigP()) : rfig(Math.random() < 0.45), rlOn = !!M6().rl || pre === "gmix";   /* (R, P, Q, G : sur une figure à 2 rails roses) */
    const t = ch === "G" ? T.fab(F, { two: "rel" }) : ch === "W" ? { ...T.fab(F, {}), pg: true } : ch === "F" ? (q => (rlOn && relSur(q) ? { ...q, relay: true } : q))(T.fab(F, {})) : (ch === "A" ? T.app : ch === "U" ? T.thru : ch === "D" ? T.dif : ch === "R" ? T.rail : ch === "P" ? T.para : ch === "Q" ? T.ptrou : ch === "L" ? T.lire : ch === "E" ? T.ecrire : T.trou)(F); return { ...t, id: pre + (i + 1), ...o }; });
  const canConf = () => { const m = SAVE.rd; return !!(m && m.card && !m.card.ok && m.card.day !== today()); };
  const cur = () => B.list[B.k];
  const chain = (list, then) => { let i = 0; const nx = () => { if (i >= list.length) return then && then(); const it = list[i++], a = Array.isArray(it) ? it : [it]; if (a[1]) a[1](); B.wait = { s: a[0], col: a[2] || C.wht, t: 0, then: nx }; }; nx(); };
  function bui() {
    const land = W > H * 1.2 && H < 600, m = 12, t = cur(), fb = !!t && t.kind === "fab" && B.mode !== "end", f = B.fs;   /* 0.19 : la preuve à fabriquer n'a pas de bande de lettres ; elle a 3 boutons (les couples) ou une rangée de 3 nombres en bas */
    if (land) { const w = 250, x = W - w - m, bot = !fb || B.wait || B.lock || B.mode !== "pick" || !f || !f.g || f.need ? H - m - 56 : t.pg ? (f.ps === "c" || f.ps === "num" ? H - m - 3 * 44 - 12 : H - m - 56) : f.step === 3 ? H - m - 52 : H - m - 3 * 44 - 12; return { land, fbh: 44, V: { x: 0, y: 50, w: x - 40, h: H - 50 }, go: [x, H - m - 56, w, 56], cap: [x + w / 2, 62, w - 8, fb ? bot - 8 - 62 : 120], strip: [x + w / 2, H - m - 56 - 32] }; }
    const cw = Math.min(W - 24, 560), vy = fb ? 184 : 236; return { land, fbh: 46, V: { x: 0, y: vy, w: W, h: H - vy - (fb ? m + 3 * 46 + 12 + 10 : 80) }, go: [(W - cw) / 2, H - m - 56, cw, 56], cap: [W / 2, 62, cw, fb ? 116 : 112], strip: [W / 2, 210] };
  }
  function geo(U, F) {   // la figure tient dans sa zone, quelle que soit sa forme
    const P = Object.values(F.pts), x0 = Math.min(...P.map(p => p[0])), x1 = Math.max(...P.map(p => p[0])), y0 = Math.min(...P.map(p => p[1])), y1 = Math.max(...P.map(p => p[1])), mg = 40;
    const s = Math.min((U.V.w - 2 * mg) / Math.max(0.6, x1 - x0), (U.V.h - 2 * mg) / Math.max(0.6, y1 - y0), 190), cx = U.V.x + U.V.w / 2 - s * (x0 + x1) / 2, cy = U.V.y + U.V.h / 2 - s * (y0 + y1) / 2, g = { s, S: p => [cx + s * p[0], cy + s * p[1]], rs: {}, rv: {} };
    F.vs.forEach(v => { const L = Math.min(...F.secs.filter(q => q.v === v).map(q => Math.min(q.A1.len, q.A2.len))) * s; g.rs[v] = clamp(L * 0.42, 26, 64); g.rv[v] = L * 0.92; });
    return g;
  }
  function arrive() {
    const t = cur(), m = M6(); Object.assign(B, { mode: "pick", nm: [], falls: 0, given: null, help: false, msg: null, wait: null, fly: null, bad: null, lit: null, litR: null, okNm: null, idle: 0, lt: 0, exp: t.exp || null, kb: false, curS: 0, moved: false, tries: 0, gv: null, gave: false, fs: t.kind === "fab" ? { g: null, par: false, c: null, step: 1, opts: [], nums: [], off: [], offN: [], need: false, told: false, K: t.gs.concat(t.fd || []), found: (t.fd || []).slice(), to: null, rs: false, pas: 1, rh: null, lines: [], ps: t.pg ? "mot1" : null, typ: "", gn: null, xn: null, offW: [], hs: null, mots: Math.random() < 0.5 ? ["ON SAIT", "DONC"] : ["DONC", "ON SAIT"] } : null });
    if (t.id === "route") intro("lettres", "route");
    const first = t.card && !m.hello, NI = (t.kind === "trou" || t.kind === "ptrou") && !t.neq && !lv(t.rel) ? nomIntro(t.rel) : null; let Hs = t.hello ? t.hello.slice() : first ? ["SANS AIDE. 3 RÉUSSITES DU PREMIER COUP : TA CARTE."] : B.run === "conf" && B.k === 0 ? ["CONFIRME TA CARTE : 2 ANGLES SANS AIDE."] : null;
    if (NI && NI.length) { Hs = Hs ? [Hs[0], ...NI, ...Hs.slice(1)] : NI; B.ni = true; } else B.ni = false;   /* 0.20 : la preuve à trou est déjà écrite : le vrai nom du couple est présenté juste avant (après « une preuve du cahier », avant « il y manque… ») */
    if (Hs) { B.lock = true; chain(Hs, () => { B.lock = false; B.idle = 0; if (B.ni) nomVu(t.rel, t.id, true); if (first) { m.hello = true; save(); } }); } else B.lock = false;
    jlog("radio", { n: B.k + 1, nom: t.id, quoi: t.kind, demande: t.kind === "lire" ? t.ask.join("") : t.kind === "trou" ? cn(t.g).join("") + " = " + t.g.deg + " (" + (t.neq ? "≠" : t.rel) + ")" : t.kind === "fab" ? cn(t.x).join("") + " ? on sait " + t.gs.map(q => cn(q).join("") + " = " + q.deg + " (" + (relOf(t.F, q, t.x) || "aucun couple") + ")").join(", ") : t.ring ? cn(sk(t.F, t.ring)).join("") : "" });
  }
  B.enter = (o = {}) => {
    const m = M6(); KNOWN.clear(); INTROS.length = 0; ["angle", "carre", "plat", "degre", "calcul", "question", "tordu", "cases"].forEach(x => KNOWN.add(x));
    const nS = STORY().length, nS2 = STORY2().length, nS3 = STORY3().length, nS4 = STORY4().length, nS5 = STORY5().length, nx = !!B.suite; B.suite = false; B.run = o.ch ? (o.ch !== "nom" ? o.ch : canConf() ? "conf" : m.card ? "encore" : m.vu ? "suite" : "tout") :   /* 0.28 : une étape choisie dans le tableau : LE NOM (la carte gagnée, on s'y entraîne), ou l'une des 3 histoires d'après, rejouée en entier */ o.k !== undefined ? (o.k >= nS + nS2 + nS3 + nS4 + nS5 ? "page" : o.k >= nS + nS2 + nS3 + nS4 ? "sig" : o.k >= nS + nS2 + nS3 ? "rel" : o.k >= nS + nS2 ? "fab" : o.k >= nS ? "droites" : "tout") : canConf() ? "conf" : m.card ? (nx && !m.dv ? "droites" : nx && !m.fb ? "fab" : nx && !m.rl ? "rel" : "encore") :   /* (B.suite : on vient du bouton CONTINUER de la ville ; par la piste libre, on rejoue librement) */ m.vu ? "suite" : "tout"; B.crew = 0; B.gain = 0; B.confOk = 0; B.show = false; B.k = 0; B.t = 0; B.prev = null;
    if (B.run !== "tout") ["lettres", "pli", "chapeau"].forEach(x => KNOWN.add(x)); if (m.dv || B.run === "fab" || B.run === "rel" || B.run === "sig" || B.run === "page") ["parenth", "parsign"].forEach(x => KNOWN.add(x)); if ((m.sg || B.run === "page") && B.run !== "sig") ["app", "napp", "neq"].forEach(x => KNOWN.add(x));   /* (0.38 : l'histoire des signes les présente elle-même, même rejouée) */
    B.list = B.run === "page" ? STORY6().concat(mix(["AWDW", "DWUW", "UWAW"][rnd(3)], "wmix", {})) : B.run === "sig" ? STORY5().concat(mix(["AUD", "DAU", "UDA"][rnd(3)], "smix", {})) : B.run === "conf" ? mix(Math.random() < 0.5 ? "ET" : "TE", "conf", { conf: true }) : B.run === "encore" ? mix((o.ch === "nom" || !m.dv ? ["LETE", "ETLT", "TELE"] : m.pg ? ["WADG", "AGWF", "DWUT", "GUFW"] : m.sg ? ["FADG", "AGDF", "DFUT", "GUFD"] : m.rl ? ["FGQF", "GFEG", "FPGT", "EGRF"] : m.fb ? ["FLQF", "QFEF", "FPFT", "EFRF"] : ["LQEP", "QTRE", "PELQ", "TQLR"])[rnd(o.ch === "nom" || !m.dv ? 3 : 4)], "encore", {}) : B.run === "rel" ? STORY4().concat(mix(["GFG", "FGG", "GGF"][rnd(3)], "gmix", {})) : B.run === "fab" ? STORY3().concat(mix("FFF", "fmix", {})) : B.run === "droites" ? STORY2().concat(mix(["RQP", "QPR", "PRQ"][rnd(3)], "dmix", {})) : (B.run === "tout" ? STORY() : []).concat(mix(["LETELT", "ETLTEL", "TELETL"][rnd(3)], "mix", { card: true }));
    if (B.run === "droites" && o.k !== undefined) { B.k = clamp(o.k - nS, 0, B.list.length - 1); if (B.k > 0) KNOWN.add("parenth"); if (B.k > 3) KNOWN.add("parsign"); }   /* (l'adulte entre à un moment des droites) */
    else if (B.run === "page" && o.k !== undefined) B.k = clamp(o.k - nS - nS2 - nS3 - nS4 - nS5, 0, B.list.length - 1);
    else if (B.run === "sig" && o.k !== undefined) { B.k = clamp(o.k - nS - nS2 - nS3 - nS4, 0, B.list.length - 1); if (B.k > 0) KNOWN.add("app"); if (B.k > 2) KNOWN.add("napp"); if (B.k > 6) KNOWN.add("neq"); }   /* (l'adulte entre à un moment des signes) */
    else if (B.run === "rel" && o.k !== undefined) B.k = clamp(o.k - nS - nS2 - nS3, 0, B.list.length - 1);
    else if (B.run === "fab" && o.k !== undefined) B.k = clamp(o.k - nS - nS2, 0, B.list.length - 1);
    else if (o.k) { B.k = clamp(o.k, 0, B.list.length - 1); ["lettres", "pli"].forEach(x => KNOWN.add(x)); if (B.k >= 2) KNOWN.add("chapeau"); if (cur().kind === "autre") B.prev = cn(sk(cur().F, cur().tgt[0])); }   // l'adulte entre à un moment précis
    jlog("DÉPART", { partie: "la radio (" + B.run + ")", ecran: W + "×" + H }); arrive();
  };
  /* ---------- le jeu ---------- */
  function after(t, n) {   // les phrases d'après la réussite (chacune attend le joueur)
    if (t.kind === "fab") { const A = [[fabFin(t, B.fs), null, C.grn]]; if (t.id === "pg1") A.push("CETTE PREUVE, C'EST TOI QUI L'AS ÉCRITE, DU PREMIER MOT AU DERNIER."); if (t.id === "pg4") A.push("SUR UNE FEUILLE, C'EST PAREIL : ON SAIT, LE COUPLE, DONC."); if (t.id === "fab1") A.push("UNE PREUVE, C'EST 3 LIGNES : ON SAIT, LE COUPLE, DONC."); if (t.id === "fab3") A.push("SANS LE SIGNE //, RIEN NE DIT QUE CES 2 ANGLES SONT ÉGAUX. IL FAIT PARTIE DE LA PREUVE."); if (t.id === "fab5") A.push("L'AUTRE NOMBRE MARCHAIT AUSSI. UNE PREUVE PEUT PASSER PAR 2 CHEMINS."); if (t.id === "fab6") A.push("L'AUTRE NOMBRE MÈNE AUSSI AU RIDER, MAIS EN 2 COUPLES. C'EST LA SUITE.");
      const f = B.fs, g0 = t.gs[0], dir = t.gs.find(q => relOf(t.F, q, t.x)), autres = f.found.length ? t.F.secs.filter(q => q !== t.x && !f.K.includes(q) && relOf(t.F, g0, q) && relOf(t.F, q, t.x)) : [];
      if (t.id === "rel2") A.push("LE " + t.fd[0].deg + "° QUE TU AS TROUVÉ EST DEVENU CE QUE TU SAIS.", "IL A FAIT LE RELAIS ENTRE LE " + g0.deg + "° ET LE RIDER.");   /* (on a fait d'abord : le mot vient après) */
      if (t.id === "rel3") A.push("2 PAS : D'ABORD LE RELAIS, PUIS LE RIDER.");
      if (t.id === "rel4" && autres.length) A.push("PAR " + nm3(cn(autres[0])) + " AUSSI, ÇA MARCHAIT. UN RELAIS, ÇA SE CHOISIT.");
      if (t.id === "rel5") A.push(f.pas === 1 ? "1 SEUL PAS : LE CHEMIN LE PLUS COURT." : "2 PAS : ÇA MARCHE AUSSI." + (dir ? " PAR " + nm3(cn(dir)) + ", UN SEUL SUFFISAIT." : ""));
      return A; }
    if (t.kind === "app") { const L = n[0], F = t.F, a = rN(F, t.ri);
      if (app2(t)) { const b = rN(F, t.ri2), A = [[L + " ∈ " + a + " ET " + L + " ∈ " + b + ".", null, C.grn], L + " EST LÀ OÙ LES 2 DROITES SE COUPENT."]; if (hasP() && (PLAN.etat().wr & 4)) A.push("ON DIT : " + a + " ET " + b + " SONT SÉCANTES EN " + L + "."); return A; }   /* (le mot SÉCANTE, seulement s'il a été présenté dans « les mots du cahier ») */
      if (t.id === "sg1") return [L + " EST SUR LA DROITE " + a + ".", ["DANS LE CAHIER, ON ÉCRIT : ¶ " + L + " ∈ " + a + ".", () => { intro("app", "sg1"); snSet(1); }], L + " ∈ " + a + " SE LIT : ¶ " + L + " APPARTIENT À " + a + "."];
      if (t.id === "sg3") return [L + " N'EST PAS SUR LA DROITE " + a + ".", ["DANS LE CAHIER : ¶ " + L + " ∉ " + a + ". ¶ LE SIGNE EST BARRÉ.", () => { intro("napp", "sg3"); snSet(2); }], "LA BARRE DIT NON : ¶ " + L + " N'APPARTIENT PAS À " + a + "."];
      return [[L + " " + (t.neg ? "∉" : "∈") + " " + a + ".", null, C.grn]]; }
    if (t.thru) { const F = t.F, i = railOf(F, n[0], n[1]), o = F.rails.findIndex((r, j) => j !== i && r.includes(t.thru)), A = [[t.thru + " ∈ " + nm2(n) + ".", null, C.grn]]; if (o >= 0) A.push(t.thru + " ∈ " + rN(F, o) + " AUSSI : ¶ " + t.thru + " EST SUR 2 DROITES."); return A; }
    if (t.neq) { const g = nm3(cn(t.g)), A = [[difTxt(t, n), null, C.grn]];
      if (t.id === "sg7") A.push(["DANS LE CAHIER : ¶ " + g + " ≠ " + nm3(n) + ".", () => { intro("neq", "sg7"); snSet(4); }], "≠ SE LIT : ¶ N'EST PAS ÉGAL À. ¶ LA BARRE DIT NON, COMME DANS ∉.");
      if (t.g2) { const h = nm3(cn(t.g2)); A.push(g + " ET " + h + " " + (rl("corr") ? VRAI : RUE).corr + ", ¶ ET " + g + " ≠ " + h + ".", "DONC " + rN(t.F, 1) + " ET " + rN(t.F, 2) + " NE SONT PAS PARALLÈLES."); }
      return A; }
    if (t.kind === "route") return ["LA ROUTE " + n.join(", ") + " PLIE EN " + n[1] + ".", "DANS LE PLI : UN ANGLE."];
    if (t.kind === "libre") return [n.join(", ") + " : ELLE PLIE EN " + n[1] + ". UN AUTRE ANGLE.", "CETTE ROUTE, C'EST LE NOM DE L'ANGLE : " + n.join(" ") + ".", ["ON L'ÉCRIT AVEC UN CHAPEAU : " + nm3(n) + ".", () => intro("chapeau", "libre-chapeau")], "LE CHAPEAU VEUT DIRE : ANGLE."];
    if (t.dit) return [nm3(n) + ", C'EST LA ROUTE " + n.join(", ") + ". L'ANGLE EST DANS SON PLI."];
    if (t.sens) return [nm3(n) + " OU " + nm3([n[2], n[1], n[0]]) + " : LE MÊME ANGLE, LU DANS LES 2 SENS.", "LA LETTRE DU MILIEU, C'EST LE SOMMET : LÀ OÙ ÇA PLIE."];
    if (t.kind === "autre") return [nm3(B.prev) + " OU " + nm3(n) + " : UN ANGLE PEUT AVOIR PLUSIEURS NOMS.", "LE SOMMET, LUI, RESTE AU MILIEU."];
    if (t.kind === "trou") return [[trouTxt(t, n), null, C.grn]];
    if (t.id === "rail1") return [n[0] + " ET " + n[1] + " : LE RAIL QUI PASSE PAR CES 2 POINTS.", "ON L'ÉCRIT " + nm2(n) + ". LES PARENTHÈSES DISENT : LE RAIL EN ENTIER. IL CONTINUE DES 2 CÔTÉS."];
    if (t.id === "rail2") return ["UN RAIL QUI NE S'ARRÊTE PAS, ON L'APPELLE UNE DROITE : LA DROITE " + nm2(n) + "."];   /* (une chose à la fois : les parenthèses au 1er rail, le mot DROITE au 2e) */
    if (t.plus) { const r = t.F.rails[t.tgt], o = [[r[0], r[1]], [r[1], r[2]], endsN(t.F, t.tgt)].filter(q => nm2(q) !== nm2(n)).slice(0, 2); return [nm2(n) + ", " + nm2(o[0]) + ", " + nm2(o[1]) + " : LA MÊME DROITE. 2 DE SES POINTS SUFFISENT."]; }
    if (t.first) return ["ENTRE LES 2 NOMS, ON ÉCRIT // : 2 TRAITS QUI NE SE CROISENT PAS, COMME CES RAILS.", nm2(n.slice(0, 2)) + " // " + nm2(n.slice(2)) + " SE LIT : " + nm2(n.slice(0, 2)) + " EST PARALLÈLE À " + nm2(n.slice(2)) + "."];
    if (t.kind === "ptrou") return [[ptrouTxt(t, n), null, C.grn]];
    return [];
  }
  function ok(n) {
    const t = cur(), m = M6(); B.mode = "lit"; B.lt = 0; B.okNm = n; B.msg = null; B.bad = null; B.help = false; B.nm = []; SND.win();
    if (t.kind === "app") { B.lit = null; B.litR = [t.ri].concat(app2(t) ? [t.ri2] : []); }
    else if (K2(t)) { B.lit = t.kind === "ptrou" ? t.x.key : null; B.litR = t.kind === "para" ? [railOf(t.F, n[0], n[1]), railOf(t.F, n[2], n[3])] : [railOf(t.F, n[0], n[1])]; if (t.id === "rail1") intro("parenth", "rail1"); if (t.first) intro("parsign", "para1"); }
    else B.lit = t.kind === "lire" ? t.tgt[0] : judge(t.F, n).key; if (t.id === "route") intro("pli", "route-pli");
    if (t.rider) { B.crew++; SND.card(); }
    if (t.card && B.falls === 0 && m.c < 3) { m.c++; save(); jlog("case gagnée", { carte: "le nom", cases: m.c }); }
    if (t.conf && B.falls === 0) B.confOk++;
    if (t.kind === "trou" && !t.neq && B.falls === 0 && !B.ni) nomVu(t.rel, t.id);   /* (trouver l'angle d'après le nom du couple, ou choisir le bon couple du premier coup : le nom devient moins récent) */
    if (B.run === "encore" && B.falls === 0) { SAVE.lum = (SAVE.lum || 0) + 1; B.gain++; save(); }   // la piste libre : une réussite du premier coup allume une lumière de la ville
    jlog(t.kind === "lire" ? "angle allumé par son nom" : t.kind === "fab" ? "preuve écrite" : "angle nommé", { n: B.k + 1, nom: t.id, ecrit: t.kind === "fab" ? fabFin(t, B.fs) : n.join(""), rates: B.falls, donne: B.given || B.gave ? "oui" : "non" });
    const A = after(t, n); if (A.length) chain(A, next);
  }
  function fail(s) {
    const t = cur(); B.falls++; B.idle = 0; B.msg = { s, col: C.ora }; if (B.falls === 2) B.help = true; jlog("raté", { n: B.k + 1, nom: t.id, dit: s });
    if (B.falls < 3) return;
    if (t.kind === "fab" && t.pg && ["mot1", "sait", "vers", "mot3"].includes(B.fs.ps)) { const f = B.fs, a = f.ps === "sait" ? cn(gHint(t, f)) : cn(t.x); B.gave = true; B.bad = null; B.nm = [];   /* 0.47, la page blanche : la réponse du pas où il est (le mot, ou les 3 points à toucher) */
      if (f.ps === "mot1" || f.ps === "mot3") { B.given = true; B.gv = "w"; B.msg = { s: "PAS GRAVE. " + (f.ps === "mot1" ? "UNE PREUVE COMMENCE PAR ON SAIT." : "UNE PREUVE FINIT PAR DONC."), col: C.yel }; }
      else { B.given = a; B.gv = f.ps === "sait" ? "g" : "x"; B.msg = { s: "PAS GRAVE. TOUCHE " + a[0] + ", PUIS " + a[1] + ", PUIS " + a[2] + ".", col: C.yel }; }
      return jlog("réponse donnée (3e raté)", { n: B.k + 1, etape: B.gv }); }
    if (t.kind === "fab") { const f = B.fs, X = tgX(t, f), R = f.g ? relOf(t.F, f.g, X) : null; B.given = true; B.gave = true; B.bad = null; B.gv = !f.g ? "g" : f.rs ? "r" : f.need ? "par" : f.step === 2 ? "c" : "n"; if (B.gv === "r") f.rh = relais(t, f.g)[0];   /* (la réponse de l'étape où il est, pas toute la preuve) */
      B.msg = { s: "PAS GRAVE. " + (B.gv === "g" ? "TOUCHE LE " + gHint(t, f).deg + "°." : B.gv === "r" ? "PASSE PAR " + nm3(cn(f.rh)) + "." : B.gv === "par" ? "TOUCHE UN DES 2 RAILS PARALLÈLES." : B.gv === "c" ? "ILS " + (rl(R) ? VRAI : RUE)[R] + "." : (R === "line" ? "180° − " + f.g.deg + "° = " : "ILS SONT ÉGAUX : ") + X.deg + "°."), col: C.yel }; return jlog("réponse donnée (3e raté)", { n: B.k + 1, etape: B.gv }); }
    if (t.kind === "app") { const G = appGood(t); B.given = [G[0]]; B.bad = null; B.msg = { s: "PAS GRAVE. TOUCHE " + G[0] + ".", col: C.yel }; return jlog("réponse donnée (3e raté)", { n: B.k + 1 }); }
    if (K2(t)) { const F = t.F, o = t.kind === "para" ? F.par.find(i => !B.nm.length || i !== railOf(F, B.nm[0], B.nm[1])) : -1, rest = t.kind === "para" ? (B.nm.length ? endsN(F, o) : [...endsN(F, F.par[0]), ...endsN(F, F.par[1])]) : endsN(F, t.kind === "ptrou" ? t.ti : t.tgt);
      B.given = B.nm.concat(rest); B.bad = null; B.msg = { s: "PAS GRAVE. TOUCHE " + rest.join(", PUIS ") + ".", col: C.yel }; return jlog("réponse donnée (3e raté)", { n: B.k + 1 }); }
    const q = sk(t.F, t.tgt[0]);
    if (t.kind === "lire") { B.given = true; B.msg = { s: "PAS GRAVE. " + nm3(t.ask) + " EST ICI. TOUCHE-LE.", col: C.yel }; }
    else { B.given = t.kind === "autre" ? names(q).find(x => x.join("") !== B.prev.join("")) : cn(q); B.bad = null; B.msg = { s: "PAS GRAVE. TOUCHE " + B.given[0] + ", PUIS " + B.given[1] + ", PUIS " + B.given[2] + ".", col: C.yel }; }
    jlog("réponse donnée (3e raté)", { n: B.k + 1 });
  }
  function pt(L) {   // un point touché : sa lettre s'ajoute au nom ; à la 3e, la route part
    const t = cur(); if (!t || B.mode !== "pick" || B.wait || B.lock || t.kind === "lire" || t.kind === "fab") return; B.idle = 0; B.moved = true;
    const exp = Array.isArray(B.given) ? B.given : B.exp;
    if (B.nm.includes(L)) { const i = B.nm.indexOf(L); B.nm = exp || K2(t) ? B.nm.slice(0, i) : B.nm.filter(x => x !== L); SND.tick(); return jlog("point retiré", { point: L, reste: B.nm.join("") }); }   /* 0.23 : retoucher un point choisi le retire (l'adulte, 21 décembre : « ce serait bien si on pouvait désélectionner des points ») ; pour une droite, ou une route guidée, ce qui venait après part avec lui */
    if (exp && L !== exp[B.nm.length]) { if (!B.given && !B.nm.includes(L)) B.msg = { s: (B.nm.length ? "MAINTENANT " : "D'ABORD ") + exp[B.nm.length] + ".", col: C.wht }; return; }
    if (!B.nm.length) { B.bad = null; if (!B.given) B.msg = null; } else if (!B.given) B.msg = null;
    if (t.kind === "app") { if (appOk(t, L)) return ok([L]); B.bad = { pt: L }; SND.no(); return fail(appWhy(t, L)); }   /* 0.38 : un seul point, jugé tout de suite */
    if (K2(t)) { if (t.kind === "para" && B.nm.length === 2 && !Array.isArray(B.given) && t.F.rails[railOf(t.F, B.nm[0], B.nm[1])].includes(L)) { B.msg = { s: nm2(B.nm) + " EST DIT. TOUCHE 2 POINTS DE L'AUTRE RAIL PARALLÈLE.", col: C.wht }; return; }   /* (un point du rail déjà dit : on ne reste pas sans réponse) */
      B.nm.push(L); SND.tick(); if (B.nm.length % 2 === 0) land2(); return; }
    B.nm.push(L); SND.tick(); if (B.nm.length === 3) { const n = B.nm.slice(); B.fly = { n, res: judge(t.F, n), t: 0 }; B.mode = "fly"; SND.clack(); }
  }
  function land2() {   // 2 points touchés : quel rail ? (une droite se juge tout de suite : pas de route à suivre)
    const t = cur(), F = t.F, n = B.nm.slice(), a = n[n.length - 2], b = n[n.length - 1], i = railOf(F, a, b), nm = nm2([a, b]);
    const miss = s => { B.bad = { a, b, rail: i }; B.nm = t.kind === "para" && n.length === 4 ? n.slice(0, 2) : []; SND.no(); if (t.free) { B.tries++; const e = endsN(F, 1); B.msg = { s: B.tries >= 3 ? s + " ESSAIE " + e[0] + ", PUIS " + e[1] + "." : s, col: C.ora }; return jlog("droite essayée", { points: a + b, dit: B.msg.s }); } fail(s); };   /* (on essaie : rien n'est compté ; au 3e essai, le jeu propose 2 points : jamais bloqué) */
    if (i < 0) return miss("PAS DE RAIL DE " + a + " À " + b + ".");
    if (t.thru) return F.rails[i].includes(t.thru) ? ok(n) : miss(t.thru + " N'EST PAS SUR " + nm + (KNOWN.has("napp") ? " : ¶ " + t.thru + " ∉ " + nm + "." : "."));   /* 0.38 : toute droite qui passe par ce point est juste */
    if (t.kind === "rail") return t.free || i === t.tgt ? ok(n) : miss(nm + ", C'EST UN AUTRE RAIL. LE RIDER N'EST PAS DESSUS.");
    if (t.kind === "para") { if (!F.par.includes(i)) return miss(nm + " N'EST PAS UN DES 2 RAILS PARALLÈLES."); if (n.length === 2) { B.msg = null; B.bad = null; SND.clack(); return; } return i === railOf(F, n[0], n[1]) ? miss("C'EST LE MÊME RAIL. DIS L'AUTRE RAIL PARALLÈLE.") : ok(n); }
    if (i === t.gi) return miss(nm === nm2(endsN(F, t.gi)) ? nm + " EST DÉJÀ ÉCRIT. CHERCHE L'AUTRE RAIL PARALLÈLE." : nm + ", C'EST LE MÊME RAIL QUE " + nm2(endsN(F, t.gi)) + ".");
    if (!F.par.includes(i)) return miss(nm + " COUPE LES 2 RAILS PARALLÈLES. IL N'EST PARALLÈLE À AUCUN.");
    ok(n);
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
      if (t.neq) s = difWhy(t, n, res.key); else if (t.kind === "trou") s = res.key === t.g.key ? nm3(n) + " : CELUI-LÀ, ON LE SAIT DÉJÀ." : q.v !== t.g.v ? nm3(n) + " EST EN " + m + ". ICI, TOUT SE PASSE EN " + t.g.v + "." : t.rel === "face" ? nm3(n) + " N'EST PAS EN FACE DE " + nm3(cn(t.g)) + "." : nm3(n) + " EST EN FACE DE " + nm3(cn(t.g)) + " : ÉGAUX, PAS 180° ENSEMBLE.";
      else s = q.v !== tv ? nm3(n) + " EST EN " + m + ". " + (t.rider ? "LE RIDER" : "L'ANGLE ENTOURÉ") + " EST EN " + tv + "." : "ÇA, C'EST " + nm3(n) + ". " + (t.rider ? "LE RIDER" : "L'ANGLE ENTOURÉ") + " EST À CÔTÉ."; }
    fail(s);
  }
  function sect(q) {   // (lire) un angle touché
    const t = cur(); if (!t || t.kind !== "lire" || B.mode !== "pick" || B.wait || B.lock) return; if (B.given === true && q.key !== t.tgt[0]) return; B.idle = 0; B.moved = true;
    if (q.key === t.tgt[0]) return ok(t.ask);
    B.bad = { sec: q.key }; SND.no(); fail("ÇA, C'EST " + nm3(cn(q)) + ".");
  }
  const fabLive = () => { const t = cur(); return !!t && t.kind === "fab" && B.mode === "pick" && !B.wait && !B.lock; }, ungive = k => { if (B.gv === k) { B.given = null; B.gv = null; } };
  const fabUn = q => { const f = B.fs; Object.assign(f, { g: null, c: null, need: false, off: [], opts: [], nums: [], offN: [], step: 1, rs: false, to: null }); B.msg = null; B.bad = null; SND.tick(); jlog("indice retiré", { angle: cn(q).join("") }); };   /* 0.23 : retoucher l'indice choisi le retire (la preuve repart de « ON SAIT » ; les rails cités restent) */
  const gHint = (t, f) => f.K.find(q => relOf(t.F, q, t.x)) || f.K[0], relais = (t, g) => t.F.secs.filter(q => q !== t.x && !B.fs.K.includes(q) && relOf(t.F, g, q) && relOf(t.F, q, t.x));   /* (le nombre à toucher quand le jeu le donne ; les angles qui peuvent faire le relais de g au rider) */
  function fabSec(q) {   // un angle touché : est-ce un indice ? (0.21 : ou un relais ?)
    const t = cur(), f = B.fs; if (!fabLive() || (f.step === 3 && q !== f.g && !(f.to && f.to !== t.x && q === f.to))) return; const R = relOf(t.F, q, t.x), known = f.K.includes(q), okG = known && (!!R || !!t.relay);
    if (B.given && !(B.gv === "g" && known && q === gHint(t, f)) && !(B.gv === "r" && q === f.rh)) return; B.idle = 0; B.moved = true;
    if (f.need && !(okG && q !== f.g)) { B.msg = { s: "L'INDICE QUI MANQUE N'EST PAS UN ANGLE. REGARDE LES RAILS.", col: C.wht }; return; }   /* (une piste, pas un refus : rien n'est compté) */
    if (q === t.x) { B.msg = { s: nm3(cn(q)) + ", C'EST L'ANGLE DU RIDER : ON LE CHERCHE.", col: C.wht }; return; }
    if (!known) { if (f.g && (f.rs || (f.to && f.to !== t.x))) return fabRel(q); B.msg = { s: t.x2 === q.key ? "CE RIDER ATTEND SON TOUR. L'AUTRE D'ABORD." : nm3(cn(q)) + " N'A PAS DE NOMBRE : ON NE SAIT RIEN DE LUI.", col: C.wht }; return; }
    if (!R) {   /* un nombre sans couple direct avec le rider : refusé tant que le relais n'est pas appris (il y a alors un autre nombre) ; ensuite, il lance une preuve en 2 pas */
      const dej = f.K.find(k => f.found.includes(k) && relOf(t.F, k, t.x)); if (t.relay && dej) { B.msg = { s: "DE " + nm3(cn(q)) + " AU RIDER : PAS DE COUPLE DIRECT. PARS DE TON RELAIS, " + nm3(cn(dej)) + ".", col: C.wht }; return; }   /* (le relais est déjà trouvé : une piste, rien n'est compté) */
      if (!t.relay || !relais(t, q).length) { B.bad = { sec: q.key }; SND.no(); return fail("DE " + nm3(cn(q)) + " À " + nm3(cn(t.x)) + " : PAS DE COUPLE DIRECT. PRENDS L'AUTRE NOMBRE."); }
      if (f.g === q && (f.rs || (f.to && f.to !== t.x))) return fabUn(q); ungive("g"); Object.assign(f, { g: q, c: null, need: false, off: [], opts: [], step: 1, rs: true, to: null, h1: false }); B.msg = null; B.bad = null; SND.tick(); return jlog("indice touché (il faudra un relais)", { angle: cn(q).join(""), nombre: q.deg }); }
    if (f.g === q && f.to === t.x) return fabUn(q); ungive("g"); Object.assign(f, { g: q, c: null, need: false, off: [], opts: fabOpts(t, q, t.x), step: 2, rs: false, to: t.x }); B.msg = null; B.bad = null; SND.tick(); jlog("indice touché", { angle: cn(q).join(""), nombre: q.deg });
  }
  function fabRel(q) {   // 0.21 : un angle sans nombre touché quand il faut un relais : il doit faire un couple avec ce qu'on sait ET avec le rider
    const t = cur(), f = B.fs, a = relOf(t.F, f.g, q), b = relOf(t.F, q, t.x), G = nm3(cn(f.g)), Q = nm3(cn(q));
    if (f.to === q) { Object.assign(f, { to: null, rs: true, c: null, need: false, off: [], opts: [], nums: [], offN: [], step: 1 }); B.msg = null; B.bad = null; SND.tick(); return jlog("relais retiré", { angle: cn(q).join("") }); }   /* 0.23 : retoucher le relais choisi le retire */
    if (a && b) { ungive("r"); Object.assign(f, { to: q, rs: false, c: null, need: false, off: [], opts: fabOpts(t, f.g, q), step: 2 }); B.msg = null; B.bad = null; SND.tick(); return jlog("relais choisi", { angle: cn(q).join(""), depuis: cn(f.g).join("") }); }
    B.bad = { sec: q.key }; SND.no(); fail(a ? Q + " SE TROUVE AVEC " + G + ". MAIS DE " + Q + " AU RIDER : PAS DE COUPLE DIRECT." : "DE " + G + " À " + Q + " : PAS DE COUPLE DIRECT NON PLUS.");
  }
  function fabStep3() { const f = B.fs, g = f.g.deg; f.step = 3; f.offN = []; if (cur().pg) { Object.assign(f, { nums: [], ps: "mot3", offW: [], typ: "" }); return; } f.nums = [g, 180 - g, g < 90 ? 90 - g : g - 90].sort((a, b) => a - b); }
  function pgPt(L) {   // (la page blanche) un point touché : sa lettre s'écrit ; à la 3e, le nom est jugé (pas de route qui vole : le joueur écrit, il ne guide plus)
    const t = cur(), f = B.fs; if (!fabLive() || (f.ps !== "sait" && f.ps !== "vers")) return; B.idle = 0; B.moved = true; const exp = Array.isArray(B.given) ? B.given : null;
    if (B.nm.includes(L)) { const i = B.nm.indexOf(L); B.nm = exp ? B.nm.slice(0, i) : B.nm.filter(x => x !== L); SND.tick(); return jlog("point retiré", { point: L, reste: B.nm.join("") }); }
    if (exp && L !== exp[B.nm.length]) return; if (!B.nm.length) { B.bad = null; if (!B.given) B.msg = null; }
    B.nm.push(L); SND.tick(); if (B.nm.length < 3) return;
    const n = B.nm.slice(), res = judge(t.F, n), [a, m, b] = n, non = s => { B.bad = res.k === "ang" ? { sec: res.key } : { n, res }; SND.no(); fail(s); }; B.nm = [];
    if (res.k !== "ang") return non(res.k === "norail" ? "PAS DE RAIL DE " + res.a + " À " + res.b + "." : res.k === "flat" ? a + ", " + m + ", " + b + " : TOUT DROIT. PAS DE PLI." : a + " ET " + b + " SONT DU MÊME CÔTÉ DE " + m + ".");
    const q = sk(t.F, res.key);
    if (f.ps === "sait") {
      if (q === t.x) return non(nm3(n) + ", C'EST L'ANGLE DU RIDER : ON LE CHERCHE.");
      if (!f.K.includes(q)) return non(nm3(n) + " N'A PAS DE NOMBRE : ON NE SAIT RIEN DE LUI.");
      if (!relOf(t.F, q, t.x)) return non("DE " + nm3(n) + " AU RIDER : PAS DE COUPLE DIRECT. CHERCHE UN AUTRE NOMBRE.");
      ungive("g"); Object.assign(f, { g: q, gn: n, ps: "vers" }); B.msg = null; B.bad = null; SND.clack(); return jlog("page : l'angle connu est écrit", { nom: n.join(""), nombre: q.deg }); }
    if (q !== t.x) return non(q === f.g ? nm3(n) + " : CELUI-LÀ, TU VIENS DE L'ÉCRIRE." : q.v !== t.x.v ? nm3(n) + " EST EN " + m + ". LE RIDER EST EN " + t.x.v + "." : "ÇA, C'EST " + nm3(n) + ". LE RIDER EST À CÔTÉ.");
    ungive("x"); Object.assign(f, { xn: n, ps: "c", step: 2, to: t.x, opts: fabOpts(t, f.g, t.x), off: [] }); B.msg = null; B.bad = null; SND.clack(); jlog("page : l'angle du rider est écrit", { nom: n.join("") });
  }
  function pgW(i) {   // (la page blanche) le mot qui ouvre la preuve, puis celui qui la ferme
    const t = cur(), f = B.fs; if (!fabLive() || (f.ps !== "mot1" && f.ps !== "mot3")) return; const w = f.mots[i], bon = f.ps === "mot1" ? "ON SAIT" : "DONC"; if (!w || f.offW.includes(w) || (B.given && w !== bon)) return; B.idle = 0; B.moved = true;
    if (w !== bon) { f.offW.push(w); SND.no(); return fail(f.ps === "mot1" ? "DONC, C'EST LA FIN D'UNE PREUVE. D'ABORD, CE QUE TU SAIS." : "ON SAIT EST DÉJÀ ÉCRIT. MAINTENANT, CE QUE TU EN TIRES."); }
    ungive("w"); f.offW = []; f.ps = f.ps === "mot1" ? "sait" : "num"; f.typ = ""; B.msg = null; B.bad = null; SND.tick(); jlog("page : mot écrit", { mot: w });
  }
  function pgK(k) {   // (la page blanche) le pavé : les chiffres, la flèche qui efface, OK
    const t = cur(), f = B.fs; if (!fabLive() || f.ps !== "num") return; B.idle = 0; B.moved = true; const X = t.x, g = f.g.deg, vu = () => { if (B.given) B.msg = { s: "TAPE " + X.deg + ", PUIS OK. ¶ DONC " + nm3(f.xn || cn(X)) + " = " + (f.typ ? f.typ + "°" : "…"), col: C.yel }; else B.msg = null; };
    if (k === "x") { if (f.typ) { f.typ = f.typ.slice(0, -1); SND.tick(); vu(); } return; }
    if (k !== "o") { if (f.typ.length < 3 && !(k === "0" && !f.typ)) { f.typ += k; SND.tick(); vu(); } return; }
    if (!f.typ) return; const v = +f.typ; f.typ = "";
    if (v !== X.deg) { SND.no(); return fail(f.c !== "line" ? "ICI, LES 2 ANGLES SONT ÉGAUX." + (v === 180 - g ? " PAS 180° À EUX 2." : "") : v === g ? "SUPPLÉMENTAIRES : 180° À EUX 2. PAS ÉGAUX." : "SUPPLÉMENTAIRES : 180° À EUX 2. REFAIS 180° − " + g + "°."); }
    if (f.c && !f.cbad && !f.ni) nomVu(f.c, t.id); jlog("page : nombre tapé", { nombre: v }); ok(f.xn || cn(X));
  }
  function fabPar() {   // un rail rose touché : « ET (CD) // (EF) »
    const t = cur(), f = B.fs; if (!fabLive() || !t.F.par || (B.given && B.gv !== "par") || f.ps === "mot1") return;
    if (f.par) {   /* 0.23 : retoucher les rails cités les retire ; si le couple en avait besoin, l'indice manque de nouveau (rien n'est compté) */
      if (B.given) return; B.idle = 0; f.par = false; B.bad = null; B.msg = null; SND.tick(); jlog("indice retiré", { droites: parNm(t.F) });
      if (f.c === "corr" || f.c === "zed") { f.need = true; f.step = 2; f.nums = []; f.offN = []; if (t.pg) { f.ps = "c"; f.typ = ""; f.offW = []; } B.msg = { s: "SANS " + parNm(t.F) + ", RIEN NE DIT QUE CES 2 ANGLES SONT ÉGAUX.", col: C.wht }; }
      return; }
    if (f.step === 3) return; B.idle = 0; B.moved = true; ungive("par");
    f.par = true; B.msg = null; B.bad = null; SND.clack(); jlog("indice touché", { droites: parNm(t.F) }); if (f.need) { f.need = false; fabStep3(); }
  }
  function fabC(i) {   // un couple choisi
    const t = cur(), f = B.fs; if (!fabLive() || !f.g || f.step !== 2 || f.need) return; const X = tgX(t, f), o = f.opts[i], R = relOf(t.F, f.g, X); if (!o || f.off.includes(o) || (B.given && !(B.gv === "c" && o === R))) return; B.idle = 0;
    if (o !== R) { f.off.push(o); f.cbad = true; SND.no(); return fail(fabWhy(t, f.g, o, R, X)); }
    ungive("c"); f.c = R; B.msg = null; B.bad = null; SND.tick(); jlog("couple choisi", { couple: R });
    if (!lv(R) && nomIntro(R).length) { f.ni = true; return chain(nomIntro(R), () => { nomVu(R, t.id, true); B.idle = 0; fabC2(); }); }   /* 0.20 : il a choisi avec le mot qu'il a ; le nom du cahier vient maintenant (chaque phrase attend), et la ligne s'écrit avec lui */
    fabC2();
  }
  function fabC2() {   // le couple est écrit : il manque peut-être un indice, sinon le DONC
    const t = cur(), f = B.fs, R = f.c;
    if ((R === "corr" || R === "zed") && !f.par) { f.need = true; if (t.disc && !f.told) { f.told = true; B.msg = { s: "OUI. MAIS POURQUOI ÉGAUX ? IL MANQUE UN INDICE : TOUCHE-LE.", col: C.wht }; return jlog("indice manquant (découverte, pas compté)"); } return fail("IL MANQUE UN INDICE. POURQUOI SERAIENT-ILS ÉGAUX ? TOUCHE-LE."); }   /* (la 1re fois, c'est la découverte : rien n'est compté) */
    if ((R === "face" || R === "line") && f.par) { f.par = false; B.msg = { s: parNm(t.F) + " NE SERT PAS ICI : LES 2 ANGLES ONT LE MÊME SOMMET.", col: C.wht }; }
    fabStep3();
  }
  function fabN(i) {   // le nombre du DONC
    const t = cur(), f = B.fs; if (!fabLive() || f.step !== 3) return; const X = tgX(t, f), v = f.nums[i]; if (v === undefined || f.offN.includes(v) || (B.given && v !== X.deg)) return; B.idle = 0;
    if (v !== X.deg) { f.offN.push(v); SND.no(); return fail(f.c !== "line" ? "ICI, LES 2 ANGLES SONT ÉGAUX." + (v === 180 - f.g.deg ? " PAS 180° À EUX 2." : "") : v === f.g.deg ? "SUPPLÉMENTAIRES : 180° À EUX 2. PAS ÉGAUX." : "SUPPLÉMENTAIRES : 180° À EUX 2. PAS 90°."); }
    if (f.c && !f.cbad && !f.ni) nomVu(f.c, t.id);   /* (le bon couple choisi du premier coup : son nom devient moins récent) */
    if (X === t.x) return ok(cn(t.x));
    /* 0.21 : c'était le relais. Sa preuve reste écrite (elle attend), son nombre se pose sur la figure : c'est maintenant quelque chose qu'on sait */
    const txt = fabTxt(t, f, true); ungive("n"); f.found.push(X); f.K.push(X); f.lines.push(txt); B.msg = null; B.bad = null; SND.win(); jlog("relais trouvé", { n: B.k + 1, angle: cn(X).join(""), nombre: X.deg, ecrit: txt.replace(/ ¶ /g, " ") });
    chain([[txt, null, C.grn]], () => { Object.assign(f, { g: null, par: false, c: null, step: 1, opts: [], nums: [], off: [], offN: [], need: false, to: null, rs: false, pas: f.pas + 1, cbad: false, ni: false }); B.idle = 0; });
  }
  function next() {
    const m = M6(), t = cur(); B.prev = B.okNm; if (t.id === "pg4" && !m.pg) { m.pg = true; save(); jlog("la page blanche est vue"); } if (t.id === "sg9" && !m.sg) { m.sg = true; save(); jlog("les signes du cahier sont vus"); } if (t.id === "rel5" && !m.rl) { m.rl = true; save(); jlog("la preuve en 2 pas est vue"); } if (t.id === "fab6" && !m.fb) { m.fb = true; save(); jlog("la preuve à fabriquer est vue"); } if (t.id === "trou2" && !m.vu) { m.vu = true; save(); } if (t.id === "ptrou2" && !m.dv) { m.dv = true; save(); jlog("les droites sont vues"); } B.k++;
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
    else if (B.fs && B.fs.need && !B.given && !B.fs.hint && B.idle > 12 && fabLive()) { B.fs.hint = true; B.msg = { s: "TOUCHE UN DES 2 RAILS PARALLÈLES : LES ROSES.", col: C.wht }; jlog("piste donnée (rien ne bouge)", { n: B.k + 1 }); }
    else if (B.fs && B.fs.rs && !B.given && fabLive() && B.idle > 20) { const f = B.fs, t = cur(); B.idle = 0;   /* 0.21 : le relais à choisir : une piste, puis (rien ne bouge toujours) un relais proposé */
      if (!f.h1) { f.h1 = true; B.msg = { s: "UN ANGLE SANS NOMBRE : IL FAIT UN COUPLE AVEC LE " + f.g.deg + "°, ET UN COUPLE AVEC LE RIDER.", col: C.wht }; jlog("piste donnée (rien ne bouge)", { n: B.k + 1, etape: "relais" }); }
      else { B.given = true; B.gave = true; B.gv = "r"; f.rh = relais(t, f.g)[0]; B.msg = { s: "ESSAIE PAR " + nm3(cn(f.rh)) + ".", col: C.yel }; jlog("relais proposé (rien ne bouge)", { n: B.k + 1 }); } }
    else if (B.fs && cur() && cur().pg && !B.given && fabLive() && !B.fs.need && B.idle > 14 && B.fs.hs !== B.fs.ps) { const f = B.fs; f.hs = f.ps; B.idle = 0;   /* 0.47, la page blanche : rien ne bouge : une piste pour le pas où il est (une seule par pas, rien n'est compté) */
      B.msg = { s: f.ps === "mot1" ? "UNE PREUVE DIT D'ABORD CE QU'ON SAIT." : f.ps === "sait" ? "ÉCRIS L'ANGLE QUI A SON NOMBRE : TOUCHE SES 3 POINTS, LE SOMMET AU MILIEU." : f.ps === "vers" ? "ÉCRIS L'ANGLE DU RIDER : TOUCHE SES 3 POINTS, LE SOMMET AU MILIEU." : f.ps === "c" ? "QUEL COUPLE FONT CES 2 ANGLES ? CHOISIS EN BAS." : f.ps === "mot3" ? "IL RESTE LA FIN DE LA PREUVE : CE QUE TU EN TIRES." : "TAPE LE NOMBRE DU RIDER, PUIS OK.", col: C.wht }; jlog("piste donnée (rien ne bouge)", { n: B.k + 1, etape: f.ps }); }
  };
  const tap = () => { const w = B.wait; if (!w || w.t < FILM.need(w)) return; jlog("phrase lue", { texte: w.s, secondes: Math.round(w.t * 10) / 10 }); B.wait = null; SND.tick(); if (w.then) w.then(); };
  B.press = id => {
    if (id === "go") return tap(); if (/^c\d$/.test(id)) return fabC(+id[1]); if (/^n\d$/.test(id)) return fabN(+id[1]); if (/^w\d$/.test(id)) return pgW(+id[1]); if (/^k[0-9xo]$/.test(id)) return pgK(id[1]);
    if (id === "del") { if (B.fs && B.fs.ps === "num") return pgK("x"); if (B.mode === "pick" && !B.wait && B.nm.length) { B.nm.pop(); SND.tick(); } return; }
    if (id === "quit") { const m = M6(); if (B.crew > (m.b || 0)) { m.b = B.crew; save(); } jlog("retour à la ville", { moment: B.k + 1 }); return press("again"); }
  };
  const midG = (g, F, q, r) => { const O = g.S(F.pts[q.v]), a = q.a1 + q.da / 2; return [O[0] + r * Math.cos(a), O[1] + r * Math.sin(a)]; };
  const dSeg = (p, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], k = clamp(((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy || 1), -0.12, 1.12); return Math.hypot(p[0] - a[0] - k * vx, p[1] - a[1] - k * vy); };
  const fabKb = t => B.fs.K.concat(t.relay ? t.F.secs.filter(q => q !== t.x && !B.fs.K.includes(q)) : [], t.F.par ? [null] : []);   // au clavier : les nombres, (0.21 : les angles sans nombre, pour le relais), puis les rails roses
  B.down = p => {
    if (B.mode !== "pick" || B.wait || B.lock) return; const t = cur(), g = B.geo; if (!g) return; const U = bui(); if (U.land ? p[0] > U.go[0] - 8 : p[1] < U.V.y - 10) return;
    if (t.kind === "fab" && t.pg) { const F = t.F, f = B.fs, SP = L => g.S(F.pts[L]), nomme = f.ps === "sait" || f.ps === "vers";   /* 0.47, la page blanche : on n'y montre plus un angle du doigt, on l'ÉCRIT (ses 3 points) ; seuls les rails roses se touchent encore */
      if (nomme) { let L = null, bd = Math.max(27, g.s * 0.2); Object.keys(F.pts).forEach(k => { const q = SP(k), d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < bd) { bd = d; L = k; } }); if (L) return pgPt(L); }
      const dLn = (a, b) => Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1), dR = F.par ? Math.min(...F.par.map(i => { const r = F.rails[i]; return dLn(SP(r[0]), SP(r[r.length - 1])); })) : 1e9;
      if (dR < (f.par ? 14 : f.need ? 30 : 24)) return fabPar();
      if (nomme && fabLive()) { B.idle = 0; if (!B.given) B.msg = { s: "UN ANGLE S'ÉCRIT AVEC SES 3 POINTS. TOUCHE LES POINTS.", col: C.wht }; }
      return; }
    if (t.kind === "fab") { const F = t.F, SP = L => g.S(F.pts[L]), f = B.fs;
      /* 0.23 (l'adulte, 21 décembre : « j'ai touché à plusieurs reprises les parallèles avant que ce ne soit pris en compte ») : un rail rose se touche sur TOUTE sa longueur dessinée
         (la lueur va d'un bord à l'autre : la zone aussi, plus seulement entre ses 2 points du bout). Quand c'est lui qu'on attend (l'indice qui manque, ou le jeu le montre), sa bande est large
         (30 px de chaque côté) et passe AVANT le creux des angles, sauf si le doigt vise le milieu d'un angle : posé sur le croisement ou le long du rail, le doigt touche le rail. Sinon, dans l'ordre : un nombre (ou le rider), le creux d'un angle,
         un rail rose (28 px), puis tout l'angle. Des rails déjà cités se retirent d'un toucher net (14 px), hors du creux d'un angle : jamais par accident en visant un angle. */
      for (const q of f.K.concat([t.x], f.to && f.to !== t.x ? [f.to] : [])) { const c = midG(g, F, q, g.rs[q.v] + (q === t.x ? 30 : 24)); if (Math.abs(p[0] - c[0]) < 26 && Math.abs(p[1] - c[1]) < 17) return fabSec(q); }
      const dLn = (a, b) => Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1), dR = F.par ? Math.min(...F.par.map(i => { const r = F.rails[i]; return dLn(SP(r[0]), SP(r[r.length - 1])); })) : 1e9;
      const inV = lim => { let best = null; F.vs.forEach(v => { const O = SP(v), d = Math.hypot(p[0] - O[0], p[1] - O[1]); if (d < 9 || d > lim(v) || (best && best.d < d)) return; const a = Math.atan2(p[1] - O[1], p[0] - O[0]), q = F.secs.find(q => q.v === v && ((a - q.a1) % TAU + TAU) % TAU < q.da); if (q) best = { d, q }; }); return best; };
      let b = inV(v => g.rs[v] + 12);
      if (!f.par && (f.need || B.gv === "par") && dR < 30 && (!b || dR < 0.7 * b.d * Math.sin(Math.min(b.q.da, Math.PI) / 2))) return fabPar();   /* (dans le creux d'un angle, le rail attendu gagne tant que le doigt est plus près de lui que du milieu de l'angle : viser le milieu d'un angle reste « toucher cet angle », et reçoit sa piste) */
      if (b) return fabSec(b.q);
      if (dR < (f.par ? 14 : 28)) return fabPar();
      b = inV(v => g.rv[v]); if (b) fabSec(b.q); return; }
    if (t.kind === "lire") { let best = null; t.F.vs.forEach(v => { const O = g.S(t.F.pts[v]), d = Math.hypot(p[0] - O[0], p[1] - O[1]); if (d < 9 || d > g.rv[v] || (best && best.d < d)) return; const a = Math.atan2(p[1] - O[1], p[0] - O[0]), q = t.F.secs.find(q => q.v === v && ((a - q.a1) % TAU + TAU) % TAU < q.da); if (q) best = { d, q }; }); if (best) sect(best.q); return; }
    let L = null, bd = Math.max(27, g.s * 0.2); Object.keys(t.F.pts).forEach(k => { const q = g.S(t.F.pts[k]), d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < bd) { bd = d; L = k; } }); if (L) pt(L);
  };
  B.move = () => { }; B.up = () => { };
  B.key = k => {
    if (k === "Enter" || k === " ") { if (B.mode === "end") return press("again"); if (B.wait) return tap(); const t = cur(); if (t && t.kind === "lire" && B.kb) sect(t.F.secs[B.curS]); if (t && t.pg && fabLive() && B.fs.ps === "num") return pgK("o"); if (t && t.kind === "fab" && B.kb && fabLive()) { const L = fabKb(t), q = L[B.curS % L.length]; q ? fabSec(q) : fabPar(); } return; }
    const t = cur(); if (!t || B.mode !== "pick" || B.wait || B.lock) return;
    if (k === "Backspace") return B.press("del");
    if (t.kind === "fab" && t.pg) { const f = B.fs; if (k === "/") return fabPar(); if (f.ps === "num") { if (/^[0-9]$/.test(k)) pgK(k); return; } if (f.ps === "mot1" || f.ps === "mot3") { if (/^[12]$/.test(k)) pgW(+k - 1); return; } if (f.ps === "c") { if (/^[1-3]$/.test(k)) fabC(+k - 1); return; } const L = k.length === 1 ? k.toUpperCase() : ""; if (t.F.pts[L]) pgPt(L); return; }   /* 0.47 : au clavier : les lettres des points, 1 2 3 pour les boutons, les chiffres, Entrée = OK, « / » = les rails parallèles */
    if (t.kind === "fab") { if (/^[1-3]$/.test(k)) return B.fs.step === 3 ? fabN(+k - 1) : fabC(+k - 1); const n = fabKb(t).length, d = k === "ArrowRight" || k === "ArrowDown" ? 1 : k === "ArrowLeft" || k === "ArrowUp" ? n - 1 : 0; if (d && B.fs.step < 3) { B.curS = B.kb ? (B.curS + d) % n : 0; B.kb = true; B.idle = 0; SND.tick(); } return; }
    if (t.kind === "lire") { const n = t.F.secs.length, d = k === "ArrowRight" || k === "ArrowDown" ? 1 : k === "ArrowLeft" || k === "ArrowUp" ? n - 1 : 0; if (d) { B.curS = B.kb ? (B.curS + d) % n : 0; B.kb = true; B.idle = 0; SND.tick(); } return; }
    const L = k.length === 1 ? k.toUpperCase() : ""; if (t.F.pts[L]) pt(L);
  };
  /* ---------- le dessin ---------- */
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
    if (B.run === "droites" && m.dv) ty = lines("TU SAIS ÉCRIRE UNE DROITE, ET LE SIGNE //", tx, ty, tw2, 16, C.grn) + 6;
    if (B.run === "fab" && m.fb) ty = lines("TU SAIS ÉCRIRE UNE PREUVE EN 3 LIGNES", tx, ty, tw2, 16, C.grn) + 6;
    if (B.run === "rel" && m.rl) ty = lines("TU SAIS PROUVER EN 2 PAS", tx, ty, tw2, 16, C.grn) + 6;
    if (B.run === "sig" && m.sg) ty = lines("TU SAIS LIRE ∈, ∉ ET ≠", tx, ty, tw2, 16, C.grn) + 6;
    if (B.run === "page" && m.pg) ty = lines("TU SAIS ÉCRIRE UNE PREUVE SUR UNE PAGE BLANCHE", tx, ty, tw2, 16, C.grn) + 6;
    if (B.gain) ty = lines("+ " + B.gain + " LUMIÈRE" + (B.gain > 1 ? "S" : ""), tx, ty, tw2, 16, C.grn) + 6;
    if (B.crew) ty = lines(B.crew + " RIDER" + (B.crew > 1 ? "S" : "") + " GUIDÉ" + (B.crew > 1 ? "S" : "") + " PAR RADIO", tx, ty, tw2, 16, C.wht) + 6;
    if (B.et > 1.2 || calm()) btn("again", retL(), tx - Math.min(gw, tw2) / 2, H - 56 - 28, Math.min(gw, tw2), 56, { size: 20 });
  }
  function strip2(U, t) {   // une droite : 2 cases entre parenthèses ; 2 droites : « ( ) // ( ) » (le signe // seulement une fois présenté)
    const n = B.mode === "lit" ? B.okNm : B.nm, four = t.kind === "para", del = B.mode === "pick" && B.nm.length > 0 && !B.wait, bw = four ? 30 : 38, gap = four ? 4 : 6, pw = KNOWN.has("parenth") ? (four ? 10 : 14) : 0, pair = 2 * bw + gap + 2 * pw, midW = four ? 28 : 0, w = four ? 2 * pair + midW : pair, dw = (four || t.thru) && U.land ? 44 : 88, x0 = U.strip[0] - (w + (del ? dw + 8 : 0)) / 2 + (t.thru ? (tw(t.thru + " ∈", 24, 900) + 10) / 2 : 0), y = U.strip[1];
    const grp = (x, k) => { if (pw) { use("parenth"); text("(", x + pw / 2, y - 1, { size: 26, wt: 900, col: C.wht }); text(")", x + pair - pw / 2, y - 1, { size: 26, wt: 900, col: C.wht }); }
      for (let i = 0; i < 2; i++) { const bx = x + pw + i * (bw + gap), on = !!(n && n[k + i]); rr(bx, y - 20, bw, 40, 8); ctx.fillStyle = on ? "rgba(255,210,63,.16)" : "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = on ? C.yel : C.dim; ctx.stroke(); if (on) text(n[k + i], bx + bw / 2, y, { size: four ? 22 : 24, wt: 900, col: C.yel }); } };
    grp(x0, 0); if (t.thru) { use("app"); text(t.thru + " ∈", x0 - 10, y, { size: 24, wt: 900, col: C.wht, al: "right" }); }   /* 0.38 : « S ∈ ( ? ? ) » */ if (four) { grp(x0 + pair + midW, 2); if (KNOWN.has("parsign")) { use("parsign"); text("//", x0 + pair + midW / 2, y, { size: 22, wt: 900, col: C.wht }); } }
    if (del && dw >= 60) btn("r:del", "EFFACE", x0 + w + 8, y - 22, dw, 44, { size: 16, fill: C.bg2, col: C.wht, bd: C.dim });
    else if (del) { const bx = x0 + w + 8, by = y - 22, cx = bx + 22, cy = y; rr(bx, by, 44, 44, 14); ctx.fillStyle = C.bg2; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.dim; ctx.stroke(); ctx.save(); ctx.strokeStyle = C.wht; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(cx + 11, cy); ctx.lineTo(cx - 11, cy); ctx.moveTo(cx - 4, cy - 7); ctx.lineTo(cx - 11, cy); ctx.lineTo(cx - 4, cy + 7); ctx.stroke(); ctx.restore(); flash("r:del", bx, by, 44, 44); hit("r:del", bx, by, 44, 44); HITS[HITS.length - 1].btn = true; }   /* (couché, la bande des 2 droites est longue : la touche « efface » devient la flèche du pavé des plans) */
  }
  function strip(U, t) {   // le nom qui s'écrit : 3 cases, le chapeau dessus (une fois présenté)
    if (t.kind === "lire" || t.kind === "fab" || t.kind === "app") return; if (K2(t)) return strip2(U, t); const n = B.mode === "lit" ? B.okNm : B.fly ? B.fly.n : B.nm, del = B.mode === "pick" && B.nm.length > 0 && !B.wait, bw = 38, gap = 6, w3 = 3 * bw + 2 * gap, x0 = U.strip[0] - (w3 + (del ? 102 : 0)) / 2, y = U.strip[1], full = !!(n && n.length === 3);
    for (let i = 0; i < 3; i++) { const x = x0 + i * (bw + gap), on = !!(n && n[i]); rr(x, y - 20, bw, 40, 8); ctx.fillStyle = on ? "rgba(255,210,63,.16)" : "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = on ? C.yel : C.dim; ctx.stroke(); if (on) text(n[i], x + bw / 2, y, { size: 24, wt: 900, col: C.yel }); }
    if (KNOWN.has("chapeau")) { use("chapeau"); hat(x0 + 3, x0 + w3 - 3, y - 25, full ? C.yel : C.dim, 9, 3); }
    if (del) btn("r:del", "EFFACE", x0 + w3 + 10, y - 22, 92, 44, { size: 16, fill: C.bg2, col: C.wht, bd: C.dim });
  }
  function fabBtns(U, t, pulse) {   // en bas : 3 couples l'un sous l'autre, puis 3 nombres côte à côte ; un choix refusé reste là, en pointillés
    const f = B.fs, X = tgX(t, f), R = f.g ? relOf(t.F, f.g, X) : null, x = U.go[0], w = U.go[2], y1 = U.go[1] + U.go[3];
    const one = (id, s, bx, by, bw, bh, off, hot, big) => { const z = big || (tw(s, 17, 900) <= bw - 20 ? 17 : 16), L = wrapT(s, bw - 20, z), lh = z * 1.22;
      rr(bx, by, bw, bh, 14); ctx.fillStyle = off ? "rgba(22,26,54,.5)" : hot ? "rgba(255,210,63," + (0.18 + 0.3 * pulse).toFixed(2) + ")" : C.bg2; ctx.fill(); ctx.save(); ctx.lineWidth = 2.5; ctx.strokeStyle = off ? C.dim : C.yel; if (off) ctx.setLineDash([4, 6]); ctx.stroke(); ctx.restore();
      if (!off) flash(id, bx, by, bw, bh); L.forEach((l, j) => text(l, bx + bw / 2, by + bh / 2 + (j - (L.length - 1) / 2) * lh, { size: z, wt: 900, col: off ? C.dim : C.wht }));
      if (!off) { hit(id, bx, by, bw, bh); HITS[HITS.length - 1].btn = true; } };
    if (f.step === 2 && f.g && !f.need) f.opts.forEach((o, i) => one("r:c" + i, bLab(o), x, y1 - (3 - i) * U.fbh - (2 - i) * 6, w, U.fbh, f.off.includes(o), B.given && B.gv === "c" && o === R));
    if (f.step === 3) f.nums.forEach((v, i) => { const bw = (w - 16) / 3; one("r:n" + i, v + "°", x + i * (bw + 8), y1 - 52, bw, 52, f.offN.includes(v), B.given && v === X.deg, 20); });
    if (t.pg && (f.ps === "mot1" || f.ps === "mot3")) f.mots.forEach((s, i) => { const bw = (w - 8) / 2; one("r:w" + i, s, x + i * (bw + 8), y1 - 52, bw, 52, f.offW.includes(s), B.given && B.gv === "w" && s === (f.ps === "mot1" ? "ON SAIT" : "DONC"), 20); });   /* 0.47, la page blanche : les 2 mots, puis le pavé (3 rangées de 4 : il tient là où tenaient les 3 couples) */
    if (t.pg && f.ps === "num") ["1234", "5678", "90xo"].forEach((row, j) => [...row].forEach((ch, i) => { const bw = (w - 18) / 4, bx = x + i * (bw + 6), by = y1 - (3 - j) * U.fbh - (2 - j) * 6; one("r:k" + ch, ch === "x" ? " " : ch === "o" ? "OK" : ch, bx, by, bw, U.fbh, false, ch === "o" && !!f.typ, 20);
      if (ch === "x") { const cx = bx + bw / 2, cy = by + U.fbh / 2; ctx.save(); ctx.strokeStyle = C.wht; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(cx + 11, cy); ctx.lineTo(cx - 11, cy); ctx.moveTo(cx - 4, cy - 7); ctx.lineTo(cx - 11, cy); ctx.lineTo(cx - 4, cy + 7); ctx.stroke(); ctx.restore(); } }));
  }
  B.draw = now => {
    if (B.mode === "end") return end();
    const U = bui(), V = U.V, t = cur(), F = t.F, g = geo(U, F), S = g.S, m = M6(), pulse = calm() ? 0.5 : 0.5 + 0.5 * Math.sin(now / 240); B.geo = g;
    ctx.save(); ctx.strokeStyle = "rgba(244,241,255,.045)"; ctx.lineWidth = 1; for (let x = V.x + 22; x < V.x + V.w; x += 44) { ctx.beginPath(); ctx.moveTo(x, V.y); ctx.lineTo(x, V.y + V.h); ctx.stroke(); } for (let y = V.y + 22; y < V.y + V.h; y += 44) { ctx.beginPath(); ctx.moveTo(V.x, y); ctx.lineTo(V.x + V.w, y); ctx.stroke(); } ctx.restore();   // le sol, vu de dessus
    const SP = L => S(F.pts[L]), unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
    const rEnds = i => { const r = F.rails[i], a = SP(r[0]), b = SP(r[r.length - 1]); return [a, b, unit(a, b)]; };
    F.rails.forEach((r, i) => { const [a, b, u] = rEnds(i), a2 = add(a, u, -14), b2 = add(b, u, 14), pk = !!(F.par && F.par.includes(i)); seg(a2, b2, pk ? "rgba(255,79,163,.18)" : "rgba(62,232,255,.16)", 12); seg(a2, b2, pk ? C.pink : C.rail, 5);
      if (pk) { const c = [lerp(a[0], b[0], 0.88), lerp(a[1], b[1], 0.88)]; [-5, 5].forEach(o => { const q = add(c, u, o), e = 7; seg([q[0] - u[0] * e - u[1] * e, q[1] - u[1] * e + u[0] * e], q, C.wht, 2.5); seg([q[0] - u[0] * e + u[1] * e, q[1] - u[1] * e - u[0] * e], q, C.wht, 2.5); }); } });   /* (un rail parallèle : rose ET marqué de chevrons, comme dans les plans : jamais la couleur seule) */
    const glow = (i, col, k) => { const [a, b, u] = rEnds(i); ctx.save(); ctx.beginPath(); ctx.rect(V.x, V.y, V.w, V.h); ctx.clip(); ctx.globalAlpha = k; seg(add(a, u, -900), add(b, u, 900), col, 9); ctx.restore(); };   // un rail allumé va d'un bord à l'autre : une droite ne s'arrête pas
    if (K2(t)) { if (B.litR) B.litR.forEach(i => glow(i, C.yel, 0.55)); else if (B.mode === "pick") { if (t.kind === "para" && B.nm.length >= 2) glow(railOf(F, B.nm[0], B.nm[1]), C.yel, 0.55); if (B.bad && B.bad.rail >= 0) glow(B.bad.rail, C.ora, 0.5); else if (B.bad) seg(SP(B.bad.a), SP(B.bad.b), C.ora, 3, [3, 9]);
        if (B.help && !B.given) (t.kind === "para" ? F.par : [t.kind === "ptrou" ? t.ti : t.tgt]).forEach(i => glow(i, C.yel, 0.18 + 0.3 * pulse)); } }
    if (t.kind === "app") { if (B.litR) B.litR.forEach(i => glow(i, C.yel, 0.55)); else if (B.mode === "pick" && B.help && !B.given) [t.ri].concat(app2(t) ? [t.ri2] : []).forEach(i => glow(i, C.yel, 0.18 + 0.3 * pulse)); }   /* 0.38 : au 2e raté, la droite dont on parle bat (on voit laquelle c'est) */
    if (t.kind === "fab" && F.par) { const f = B.fs; if (f.par) F.par.forEach(i => glow(i, C.yel, 0.5)); else if (B.mode === "pick" && (f.need || B.gv === "par")) F.par.forEach(i => glow(i, C.yel, 0.14 + 0.36 * pulse)); }   /* (les rails roses cités dans la preuve restent allumés ; ceux qui manquent battent) */
    /* 0.23 (l'adulte, 21 décembre, la preuve en 2 pas : « le repère ne représente pas l'angle PSR ») : 2 angles voisins au même sommet portaient le même arc jaune au même rayon : on lisait un seul demi-cercle.
       Maintenant : chaque arc s'arrête un peu avant ses 2 côtés (jamais 2 arcs qui se touchent) ; l'angle du rider qui ATTEND (le relais est cherché d'abord) n'a plus qu'un arc fin en pointillés ;
       un angle que le jeu donne bat à un autre rayon. Chaque arc se déclare (arcMark) : le robot refuse 2 arcs voisins de même style. */
    const wedge = (q, col, rim, k = 1, st = "plein", dr = 5) => { const O = SP(q.v), r = g.rs[q.v], e = 5 / (r + dr); ctx.save(); ctx.beginPath(); ctx.moveTo(O[0], O[1]); ctx.arc(O[0], O[1], r, q.a1, q.a1 + q.da); ctx.closePath(); ctx.globalAlpha = k; ctx.fillStyle = col; ctx.fill(); if (rim) { ctx.beginPath(); ctx.arc(O[0], O[1], r + dr, q.a1 + e, q.a1 + q.da - e); ctx.strokeStyle = rim; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.stroke(); arcMark(O[0], O[1], r + dr, q.a1, q.a1 + q.da, st + rim); } ctx.restore(); };
    const attend = q => { const O = SP(q.v), r = g.rs[q.v] + 5, e = 6 / r; ctx.save(); ctx.beginPath(); ctx.arc(O[0], O[1], r, q.a1 + e, q.a1 + q.da - e); ctx.strokeStyle = C.dim; ctx.lineWidth = 2.5; ctx.setLineDash([3, 7]); ctx.lineCap = "round"; ctx.stroke(); ctx.restore(); arcMark(O[0], O[1], r, q.a1, q.a1 + q.da, "attend"); };
    const mid = (q, r) => { const O = SP(q.v), a = q.a1 + q.da / 2; return [O[0] + r * Math.cos(a), O[1] + r * Math.sin(a)]; }, onRail = (a, b) => F.rails.some(r => r.includes(a) && r.includes(b));
    const route = (n, col, lw, dash) => { for (let i = 0; i + 1 < n.length; i++) if (onRail(n[i], n[i + 1])) seg(SP(n[i]), SP(n[i + 1]), col, lw, dash); };
    // ce qui est demandé
    if (t.ring && B.mode !== "lit") { use("question"); if (t.kind === "fab" && B.fs.to && B.fs.to !== t.x && !B.fs.K.includes(B.fs.to)) attend(sk(F, t.ring)); else wedge(sk(F, t.ring), "rgba(255,210,63,.16)", C.yel); }
    if (t.kind === "trou") { wedge(t.g, "rgba(150,120,255,.5)"); if (t.g2) wedge(t.g2, "rgba(150,120,255,.5)"); }
    if (t.kind === "fab") { const f = B.fs, rel = f.to && f.to !== t.x && !f.K.includes(f.to) ? f.to : null; f.K.forEach(q => wedge(q, q === f.g ? "rgba(150,120,255,.62)" : f.found.includes(q) ? "rgba(255,79,163,.3)" : "rgba(150,120,255,.24)", q === f.g ? C.wht : null));
      if (rel) wedge(rel, "rgba(255,210,63,.16)", C.yel);   /* 0.21 : le relais choisi est entouré comme l'angle d'un rider : c'est lui qu'on cherche à ce pas */
      if (B.mode === "pick" && B.given && B.gv === "g") wedge(gHint(t, f), "rgba(255,210,63,.5)", C.yel, 0.35 + 0.65 * pulse, "donne", 12); if (B.mode === "pick" && B.given && B.gv === "r" && f.rh) wedge(f.rh, "rgba(255,210,63,.5)", C.yel, 0.35 + 0.65 * pulse, "donne", 12); }
    if (t.kind === "ptrou") { wedge(t.g, "rgba(150,120,255,.5)"); if (B.mode !== "lit") wedge(t.x, "rgba(255,210,63,.16)", C.yel); }
    if (B.given === true && B.mode === "pick" && !K2(t) && t.kind !== "fab") wedge(sk(F, t.tgt[0]), "rgba(255,210,63,.5)", C.yel, 0.35 + 0.65 * pulse, "donne", 12);
    if (B.help && t.kind === "lire" && B.mode === "pick" && !B.given) route(t.ask, "rgba(255,210,63,.75)", 4, [4, 9]);
    // ce qui vient d'être essayé (en orange : il dit pourquoi)
    if (B.bad && B.mode === "pick" && !K2(t)) {
      if (B.bad.pt) { const p = SP(B.bad.pt); ctx.save(); ctx.strokeStyle = C.ora; ctx.lineWidth = 3; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.arc(p[0], p[1], 15, 0, TAU); ctx.stroke(); ctx.restore(); }   /* 0.38 : le point refusé, cerclé de pointillés orange */
      else if (B.bad.sec) wedge(sk(F, B.bad.sec), "rgba(255,154,60,.5)", C.ora);
      else { const { n, res } = B.bad; if (res.k === "ang" && KNOWN.has("pli")) wedge(sk(F, res.key), "rgba(255,154,60,.5)", C.ora); if (res.legs >= 1) seg(SP(n[0]), SP(n[1]), C.ora, 4); if (res.legs >= 2) seg(SP(n[1]), SP(n[2]), C.ora, 4); if (res.k === "norail") seg(SP(res.a), SP(res.b), C.ora, 3, [3, 9]); }
    }
    if (B.lit) { use("pli"); wedge(sk(F, B.lit), "rgba(255,210,63,.45)", C.yel); if (!K2(t)) route(B.okNm, C.yel, 5); }
    // la route qui se trace
    if (B.mode === "pick" && B.nm.length > 1 && !K2(t)) route(B.nm, C.yel, 5);
    let ball = null;
    if (B.fly) { const f = B.fly, n = f.n, leg = Math.min(f.res.legs, Math.floor(f.t / 0.42)), u = clamp(f.t / 0.42 - leg, 0, 1);
      for (let i = 0; i < leg; i++) seg(SP(n[i]), SP(n[i + 1]), C.yel, 5);
      if (leg < f.res.legs) { const a = SP(n[leg]), b = SP(n[leg + 1]); ball = [lerp(a[0], b[0], ease(u)), lerp(a[1], b[1], ease(u))]; seg(a, ball, C.yel, 5); } else { ball = SP(n[leg]); if (f.res.k === "norail") seg(SP(f.res.a), SP(f.res.b), C.ora, 3, [3, 9]); } }
    if (B.help && t.kind !== "lire" && t.kind !== "fab" && t.kind !== "app" && !K2(t) && B.mode === "pick" && !B.given) { const O = SP((t.kind === "trou" ? t.g : sk(F, t.tgt[0])).v); ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 3; ctx.globalAlpha = 0.4 + 0.6 * pulse; ctx.beginPath(); ctx.arc(O[0], O[1], 15 + 5 * pulse, 0, TAU); ctx.stroke(); ctx.restore(); }
    // les points et leurs lettres
    use("lettres"); const typed = B.mode === "lit" && t.kind !== "lire" ? B.okNm : B.fly ? B.fly.n : B.nm, exp = Array.isArray(B.given) ? B.given : B.exp, nxt = exp && B.mode === "pick" && !B.wait && !B.lock ? exp[B.nm.length] : null, fabQ = t.kind === "fab" ? B.fs.K.concat(B.fs.to && B.fs.to !== t.x && !B.fs.K.includes(B.fs.to) ? [B.fs.to] : [], t.x2 ? [sk(F, t.x2)] : []) : [], busy = [t.ring, t.kind === "trou" || t.kind === "ptrou" ? t.g.key : null, t.kind === "ptrou" ? t.x.key : null, t.g2 ? t.g2.key : null].concat(fabQ.map(q => q.key)), avoid = [];
    fabQ.forEach(q => avoid.push(mid(q, g.rs[q.v] + 24)));
    if (t.kind === "ptrou") [t.g, t.x].forEach(q => avoid.push(mid(q, g.rs[q.v] + 24)));
    if (t.kind === "trou") [t.g.key].concat(t.tgt).forEach(k => { const q = sk(F, k); avoid.push(mid(q, g.rs[q.v] + 24)); }); if (t.rider && !K2(t)) { const q = sk(F, t.tgt[0]); avoid.push(mid(q, g.rs[q.v] + 30)); }   // (une lettre de sommet ne se pose jamais sur un nombre ni sur un rider, même ceux du croisement d'à côté)
    const libre = q => { const c = mid(q, 24); return avoid.every(a => Math.hypot(c[0] - a[0], c[1] - a[1]) > 40); };
    Object.keys(F.pts).forEach(L => {
      const p = SP(L), on = typed && typed.includes(L); let lp;
      if (F.vs.includes(L)) { const Q = F.secs.filter(q => q.v === L).sort((a, b) => b.da - a.da), q = Q.find(x => !busy.includes(x.key) && libre(x)) || Q.find(x => !busy.includes(x.key)) || Q[0]; lp = mid(q, 24); }
      else { const r = F.rails.find(x => x.includes(L)), i = r.indexOf(L), u = unit(SP(r[i === 0 ? 1 : i - 1]), p); lp = add(p, u, 23); }
      if (t.thru === L && B.mode === "pick") { ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p[0], p[1], 15, 0, TAU); ctx.stroke(); ctx.restore(); }   /* 0.38 : le point dont on parle */
      if (nxt === L && Array.isArray(B.given)) { ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 3; ctx.globalAlpha = 0.4 + 0.6 * pulse; ctx.beginPath(); ctx.arc(p[0], p[1], 14 + 5 * pulse, 0, TAU); ctx.stroke(); ctx.restore(); }
      ctx.beginPath(); ctx.arc(p[0], p[1], 8, 0, TAU); ctx.fillStyle = on ? C.yel : C.ink; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = on ? C.yel : C.wht; ctx.stroke();
      anchor(text(L, lp[0], lp[1], { size: 20, wt: 900, col: on ? C.yel : C.wht, bg: "rgba(16,19,42,.84)", pad: 3, r: 7 }), p[0], p[1], 34);
    });
    // les nombres (la preuve à trou) et les riders
    if (t.kind === "trou") { const c = mid(t.g, g.rs[t.g.v] + 24); anchor(text(t.g.deg + "°", c[0], c[1], { size: 17, wt: 900, col: C.ink, bg: C.wht, pad: 4 }), c[0], c[1], 6); if (t.g2 && B.lit !== t.g2.key) { const e = mid(t.g2, g.rs[t.g2.v] + 24); anchor(text(t.g2.deg + "°", e[0], e[1], { size: 17, wt: 900, col: C.ink, bg: C.wht, pad: 4 }), e[0], e[1], 6); } if (B.lit) { const q = sk(F, B.lit), d = mid(q, g.rs[q.v] + 24); anchor(text((t.neq ? q.deg : t.val) + "°", d[0], d[1], { size: 17, wt: 900, col: C.wht, bg: C.pink, pad: 4 }), d[0], d[1], 6); } }
    if (t.kind === "ptrou") { const c = mid(t.g, g.rs[t.g.v] + 24); anchor(text(t.g.deg + "°", c[0], c[1], { size: 17, wt: 900, col: C.ink, bg: C.wht, pad: 4 }), c[0], c[1], 6); if (B.lit) { const d = mid(t.x, g.rs[t.x.v] + 24); anchor(text(t.val + "°", d[0], d[1], { size: 17, wt: 900, col: C.wht, bg: C.pink, pad: 4 }), d[0], d[1], 6); } }
    if (t.kind === "fab") { const f = B.fs; f.K.forEach(q => { const c = mid(q, g.rs[q.v] + 24), fd = f.found.includes(q) && q !== f.g; anchor(text(q.deg + "°", c[0], c[1], { size: 17, wt: 900, col: fd ? C.wht : C.ink, bg: q === f.g ? C.yel : fd ? C.pink : C.wht, pad: 4 }), c[0], c[1], 6); });   /* (un nombre trouvé par le joueur garde sa couleur : rose, comme l'angle d'un rider retrouvé) */
      if (f.to && f.to !== t.x && !f.K.includes(f.to)) { const c = mid(f.to, g.rs[f.to.v] + 24); text("?", c[0], c[1], { size: 18, wt: 900, col: C.yel, bg: "rgba(16,19,42,.84)", pad: 5, r: 9 }); }
      if (t.x2 && !B.lit) { const q = sk(F, t.x2), c = mid(q, g.rs[q.v] + 30), O = SP(q.v); ctx.save(); ctx.globalAlpha = 0.38; rider(c[0], c[1], Math.atan2(O[1] - c[1], O[0] - c[0]), 0.62, LOOKS[(B.k + 1) % LOOKS.length]); ctx.restore(); }   /* (l'autre rider attend son tour, plus pâle, sans rien d'entouré) */ if (B.lit) { const d = mid(t.x, g.rs[t.x.v] + 24); anchor(text(t.val + "°", d[0], d[1], { size: 17, wt: 900, col: C.wht, bg: C.pink, pad: 4 }), d[0], d[1], 6); } }
    if (t.rider && t.kind === "rail") { const r = F.rails[t.tgt], a = SP(r[0]), b = SP(r[1]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; ctx.save(); ctx.fillStyle = B.litR ? "rgba(255,210,63,.3)" : "rgba(244,241,255,.14)"; ctx.beginPath(); ctx.arc(c[0], c[1], 19, 0, TAU); ctx.fill(); rider(c[0], c[1], Math.atan2(b[1] - a[1], b[0] - a[0]), 0.8, LOOKS[B.k % LOOKS.length]); ctx.restore(); }   /* (le rider roule sur son rail, entre 2 points) */
    if (t.rider && !K2(t) && (t.kind !== "lire" || B.lit) && !(t.kind === "fab" && B.lit)) { const q = sk(F, t.tgt[0]), c = mid(q, g.rs[q.v] + 30), O = SP(q.v); ctx.save(); ctx.globalAlpha = B.lit ? 1 : 0.6; if (B.lit) { ctx.fillStyle = "rgba(255,210,63,.25)"; ctx.beginPath(); ctx.arc(c[0], c[1], 20, 0, TAU); ctx.fill(); } rider(c[0], c[1], Math.atan2(O[1] - c[1], O[0] - c[0]), 0.62, LOOKS[B.k % LOOKS.length]); ctx.restore(); }
    if (ball) { ctx.save(); ctx.fillStyle = C.wht; ctx.beginPath(); ctx.arc(ball[0], ball[1], 8, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.3; ctx.fillStyle = C.yel; ctx.beginPath(); ctx.arc(ball[0], ball[1], 16, 0, TAU); ctx.fill(); ctx.restore(); }
    if (B.kb && t.kind === "lire" && B.mode === "pick") { const q = F.secs[B.curS], O = SP(q.v); ctx.save(); ctx.strokeStyle = C.wht; ctx.lineWidth = 3; ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.arc(O[0], O[1], g.rs[q.v] + 11, q.a1, q.a1 + q.da); ctx.stroke(); ctx.restore(); }
    if (B.kb && t.kind === "fab" && fabLive() && B.fs.step < 3) { const L = fabKb(t), q = L[B.curS % L.length]; if (q) { const O = SP(q.v); ctx.save(); ctx.strokeStyle = C.wht; ctx.lineWidth = 3; ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.arc(O[0], O[1], g.rs[q.v] + 11, q.a1, q.a1 + q.da); ctx.stroke(); ctx.restore(); } else F.par.forEach(i => { const [a, b] = rEnds(i); seg(a, b, C.wht, 3, [5, 6]); }); }
    B.handOn = false; if (t.id === "route" && nxt && !Array.isArray(B.given) && B.idle > 1.4) { const p = SP(nxt); handShape(p[0] + 10, p[1] + 26 + (calm() ? 0 : 4 * Math.sin(now / 300)), 0.92, true); B.handOn = true; }   // la main : seulement pour le 1er geste
    if (t.kind === "fab" && B.fs && B.mode === "pick") {   /* 0.24 : le Z se voit dès qu'on en parle : le couple choisi est le Z (son chemin, de l'indice au rider), ou un message le cite (les Z de l'angle cherché ; s'il n'est dans aucun, ceux de la figure) */
      const f = B.fs, x = tgX(t, f), cs = B.msg && !seeCons(B.msg) ? B.msg.s : "", far = (q, P0, P1) => { const to = Math.atan2(P1[1] - P0[1], P1[0] - P0[0]), c = [q.a1, q.a1 + q.da], d = c.map(a => Math.abs(Math.atan2(Math.sin(a - to), Math.cos(a - to)))); return c[d[0] > d[1] ? 0 : 1]; };
      const zR = (a, b, al) => { ZED++; const O = SP(a.v), Q = SP(b.v); FILM.path([pol(O, 62, far(a, O, Q)), O, Q, pol(Q, 62, far(b, Q, O))], 1, C.yel, al < 1 ? 4 : 5, al); };
      const z0 = ZED, cite = /(^|[^A-ZÀ-Ý])Z([^A-ZÀ-Ý]|$)/.test(cs);
      if (!F.par) { }
      else if (f.c === "zed" && f.g && !f.need) zR(f.g, x, 1);
      else if (cite) { const mine = F.secs.filter(q => relOf(F, q, x) === "zed"); if (mine.length) mine.forEach(q => zR(q, x, 0.75)); else F.secs.forEach((a, i) => F.secs.slice(i + 1).forEach(b => { if (relOf(F, a, b) === "zed") zR(a, b, 0.5); })); }
      if (cite && ZED === z0) {   /* le message cite le Z et la figure n'en a aucun (un seul croisement) : un petit schéma du Z, dans le coin le plus loin des points */
        const mw = 138, mh = 94, sc = c => Math.min(...Object.keys(F.pts).map(L => { const p = SP(L); return Math.hypot(p[0] - c[0] - mw / 2, p[1] - c[1] - mh / 2); })), c = [[V.x + 6, V.y + 6], [V.x + V.w - mw - 6, V.y + 6], [V.x + 6, V.y + V.h - mh - 6], [V.x + V.w - mw - 6, V.y + V.h - mh - 6]].sort((a, b) => sc(b) - sc(a))[0];
        ctx.save(); rr(c[0], c[1], mw, mh, 12); ctx.fillStyle = "rgba(9,11,24,.92)"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.dim; ctx.stroke(); ctx.restore(); FILM.draw("zed", 0, 99, c[0] + 3, c[1] + 3, mw - 6, mh - 6); } }
    // les textes et les boutons
    if (U.land) { const gr = ctx.createLinearGradient(U.go[0] - 40, 0, U.go[0] - 4, 0); gr.addColorStop(0, "rgba(9,11,24,0)"); gr.addColorStop(1, "rgba(9,11,24,.94)"); ctx.fillStyle = gr; ctx.fillRect(U.go[0] - 40, 0, W, H); }
    else { ctx.fillStyle = "rgba(9,11,24,.9)"; ctx.fillRect(0, 0, W, V.y - 2); }
    const cb = consBtn(B.msg && B.msg.col !== C.grn && !B.wait && B.mode === "pick" && base() ? B.msg : null), cx0 = casesX(cb);
    if (t.card && B.run !== "conf" && cx0 >= 0) { use("cases"); for (let i = 0; i < 3; i++) { const x = cx0 + i * 27, y = 15; rr(x, y, 21, 29, 5); if (i < m.c) { ctx.fillStyle = C.grn; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 5, y + 15); ctx.lineTo(x + 9, y + 20); ctx.lineTo(x + 16, y + 9); ctx.stroke(); } else { ctx.fillStyle = "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke(); } } }
    const cp = B.cap(); if (cp) { para(cp[0], U.cap[0], U.cap[1], U.cap[2], U.cap[1] + U.cap[3], cp[1]); if (cp[0].includes("∈")) use("app"); if (cp[0].includes("∉")) use("napp"); if (cp[0].includes("≠")) use("neq"); }   /* 0.38 : un signe écrit se déclare (le robot refuse un signe pas encore présenté) */
    if (!B.lock) strip(U, t); if (fabLive()) fabBtns(U, t, pulse);
    if (B.wait) { if (U.land) FILM.panel(B.wait, 8, V.y + 4, V.x + V.w - 4, H - 8); else FILM.panel(B.wait, 12, V.y + 2, W - 12, U.go[1] - 12); FILM.rem = Math.max(FILM.rem, FILM.need(B.wait) - B.wait.t, 0);
      if (B.wait.t > FILM.need(B.wait)) btn("r:go", "SUITE", ...U.go, { size: 22, fill: C.grn }); hit("r:go", U.go[0] - 10, U.go[1] - 10, U.go[2] + 20, U.go[3] + 20); }
  };
  B.cap = () => {
    const t = cur(); if (!t) return null;
    if (B.wait) return [B.wait.s, B.wait.col]; if (B.msg && !seeCons(B.msg)) return [B.msg.s, B.msg.col];   /* 0.23 : le message reste tant qu'on veut ; le bouton CONSIGNE montre la consigne à sa place */
    return base();
  };
  B.menu = () => { const t = cur(), end = B.mode === "end" || !t, b = end ? null : B.wait ? [B.wait.s] : base(); return { ou: (B.run === "page" ? "LA PAGE BLANCHE" : B.run === "sig" ? "LES SIGNES DU CAHIER" : B.run === "droites" ? "LE NOM DES RAILS" : B.run === "fab" ? "ÉCRIS LA PREUVE" : B.run === "rel" ? "LA PREUVE EN 2 PAS" : "LA RADIO") + (end ? "" : " · " + (B.k + 1) + " SUR " + B.list.length), cons: b ? b[0] : null, conf: B.run === "conf", jeu: !end, carte: B.run === "sig" ? "S" : "N" }; };   /* (pour le MENU : où on est, la consigne du moment) */
  function base() {   // la consigne du moment, sans le message qui la cache
    const t = cur(); if (!t) return null;
    if (t.kind === "fab") return B.mode === "lit" ? null : [t.pg ? pgTxt(t, B.fs) : fabTxt(t, B.fs), C.wht];
    if (t.kind === "app") return B.mode === "lit" ? null : [appTxt(t), C.wht];
    if (t.neq) return B.mode === "lit" ? null : [difTxt(t, null), C.wht];
    if (t.kind === "trou") return [trouTxt(t, null), C.wht];
    if (t.kind === "ptrou") return [ptrouTxt(t, null), C.wht];
    if (K2(t) && B.mode === "lit") return null;
    if (t.thru) return ["SUR QUELLE DROITE EST " + t.thru + " ? TOUCHE 2 DE SES POINTS.", C.wht];
    if (t.kind === "rail") return [t.free ? "TOUCHE 2 POINTS DU MÊME RAIL" : "UN RIDER ROULE SUR UN RAIL. DIS LEQUEL : TOUCHE 2 DE SES POINTS.", C.wht];
    if (t.kind === "para") return ["DIS LES 2 RAILS PARALLÈLES : 2 POINTS DE L'UN, PUIS 2 POINTS DE L'AUTRE.", C.wht];
    if (B.mode === "lit") return null;
    if (t.kind === "route") return ["TOUCHE " + t.exp[0] + ", PUIS " + t.exp[1] + ", PUIS " + t.exp[2], C.wht];
    if (t.kind === "libre") return ["TRACE UNE AUTRE ROUTE : TOUCHE 3 POINTS", C.wht];
    if (t.kind === "lire") return ["UN RIDER EST DANS " + nm3(t.ask) + ". ALLUME CET ANGLE.", C.wht];
    if (t.kind === "autre") return ["LE MÊME ANGLE : DONNE-LUI UN AUTRE NOM", C.wht];
    return ["OÙ EST CE RIDER ? DIS SON ANGLE : TOUCHE 3 POINTS", C.wht];
  };
  B.cardS = (x, y, w, h) => {   /* 0.38 : la page LES SIGNES de l'antisèche : une droite, un point dessus, un point à côté */
    rr(x, y, w, h, 14); ctx.fillStyle = C.wht; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.yel; ctx.stroke();
    const cx = x + w / 2, cy = y + (h - 34) / 2 + 8, L = Math.min(w * 0.4, 110), u = [Math.cos(rad(-12)), Math.sin(rad(-12))], P = k => [cx + u[0] * L * k, cy + u[1] * L * k], pt = (p, s, dy) => { ctx.beginPath(); ctx.arc(p[0], p[1], 4.5, 0, TAU); ctx.fillStyle = C.ink; ctx.fill(); text(s, p[0], p[1] + dy, { size: 16, wt: 900, col: C.ink }); };
    seg(P(-1.08), P(1.08), C.ink, 3); pt(P(-0.8), "A", 18); pt(P(0.1), "G", 18); pt(P(0.8), "B", 18); pt([cx - L * 0.35, cy - Math.min(h * 0.26, 44)], "C", -16);
    text((M6().sn || 0) & 2 ? "G ∈ (AB)   C ∉ (AB)" : "G ∈ (AB)", cx, y + h - 19, { size: 16, wt: 900, col: C.ink });   /* (le signe barré seulement une fois présenté) */
  };
  B.essaiSig = () => { const a = mix("A", "x", {})[0], d = mix("D", "x", {})[0], u = mix("U", "x", {})[0]; return { u: { thru: u.thru, tgt: u.tgt, on: u.F.rails.filter(r => r.includes(u.thru)).length, n: u.F.rails.length }, a: { good: appGood(a).length, n: Object.keys(a.F.pts).length, neg: !!a.neg, txt: appTxt(a) }, d: { tgt: d.tgt.length, n: d.F.secs.length, g: d.g.deg, par: !!d.F.par, txt: difTxt(d, null) } }; };   /* (pour les robots : un tirage au hasard de chaque sorte, sans le jouer) */
  B.essaiDif = () => { const t = mix("D", "x", {})[0]; return { par: !!t.F.par, n: t.tgt.length, serre: t.F.secs.filter(q => t.tgt.includes(q.key) && serre(t.F, q, t.g)).length }; };   /* (pour le robot : un moment « ≠ » au hasard ; aucune réponse juste ne pose son nombre sur le nombre donné) */
B.essaiPg = () => { const t = mix("W", "x", {})[0], gros = STORY6().concat([t]).reduce((a, q) => a.concat(...q.F.secs.map(k => names(k).map(n => n.join("")))), []).filter(n => !motOk(n)); return { rels: t.gs.map(q => relOf(t.F, q, t.x)), relay: !!t.relay, pg: !!t.pg, par: !!t.F.par, val: t.val, gros }; };   /* (pour le robot : une page blanche tirée au hasard, sans la jouer ; et les noms d'angle de l'histoire, aucun ne doit être un mot interdit) */
  B.ids = () => STORY().concat(STORY2(), STORY3(), STORY4(), STORY5(), STORY6()).map(q => q.id);   // (pour l'accès adulte)
  B.etat = () => { const m = SAVE.rd || {}; return { open: !!(typeof PLAN !== "undefined" && PLAN.etat().jcard) || B.direct, card: m.card || null, c: m.c || 0, b: m.b || 0, vu: !!m.vu, dv: !!m.dv, fb: !!m.fb, rl: !!m.rl, sg: !!m.sg, pg: !!m.pg, sn: m.sn || 0, sdir: B.sdir, pdir: B.pdir, conf: canConf() }; };
  B.st = () => { const t = cur(), g = B.geo, m = M6(), F = t && t.F, P = {}, Sx = []; if (g && F && B.mode !== "end") { Object.keys(F.pts).forEach(L => { P[L] = g.S(F.pts[L]); }); F.secs.forEach(q => { const O = g.S(F.pts[q.v]), a = q.a1 + q.da / 2, r = g.rs[q.v] * 0.7; Sx.push({ key: q.key, v: q.v, nm: cn(q).join(""), deg: q.deg, x: O[0] + r * Math.cos(a), y: O[1] + r * Math.sin(a) }); }); }
    let fab = null; if (t && t.kind === "fab" && B.fs && g && B.mode !== "end") { const f = B.fs, X = tgX(t, f), chips = f.K.concat([t.x], f.to && f.to !== t.x ? [f.to] : []).map(q => midG(g, F, q, g.rs[q.v] + 24)); let pk = null, bd = -1; if (F.par) F.par.forEach(i => [0, 1].forEach(e => { const r = F.rails[i], c = g.S(F.pts[r[e ? r.length - 1 : 0]]), d = Math.min(...chips.map(k => Math.hypot(k[0] - c[0], k[1] - c[1]))); if (d > bd) { bd = d; pk = c; } })); if (t.pg && F.par) { pk = null; bd = -1; F.par.forEach(i => { const r = F.rails[i]; for (let e = 0; e + 1 < r.length; e++) { const a = g.S(F.pts[r[e]]), b2 = g.S(F.pts[r[e + 1]]), c = [(a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2], d = Math.min(...chips.map(k => Math.hypot(k[0] - c[0], k[1] - c[1]))); if (d > bd) { bd = d; pk = c; } } }); }   /* 0.47 : sur la page blanche, un bout de rail porte une lettre qui s'écrit : le robot touche le rail entre 2 points */
      fab = { step: f.step, g: f.g ? f.g.key : null, par: f.par, c: f.c, need: f.need, opts: f.opts.slice(), labs: f.opts.map(bLab), lvs: f.opts.map(rl), ni: !!f.ni, off: f.off.slice(), nums: f.nums.slice(), offN: f.offN.slice(), gs: t.gs.map(q => ({ key: q.key, nm: cn(q).join(""), deg: q.deg, rel: relOf(F, q, t.x) })), K: f.K.map(q => ({ key: q.key, nm: cn(q).join(""), deg: q.deg, rel: relOf(F, q, t.x), fd: f.found.includes(q) })), to: f.to ? f.to.key : null, ton: cn(X).join(""), tval: X.deg, rs: !!f.rs, pas: f.pas, relay: !!t.relay, rh: f.rh ? f.rh.key : null, x2: t.x2 || null, kq: (L => { const q = L[B.curS % L.length]; return q ? q.key : "par"; })(fabKb(t)), lines: f.lines.slice(), x: t.x.key, xn: cn(t.x).join(""), val: t.val, pk, gv: B.gv, two: t.two === undefined ? null : t.two, txt: t.pg ? pgTxt(t, f) : fabTxt(t, f), fin: f.c ? fabFin(t, f) : null, pg: !!t.pg, ps: f.ps || null, typ: f.typ || "", mots: (f.mots || []).slice(), offW: (f.offW || []).slice(), gw: f.gn ? f.gn.join("") : null, xw: f.xn ? f.xn.join("") : null }; }
    return { fab, app: t && t.kind === "app" ? { ri: t.ri, ri2: app2(t) ? t.ri2 : null, neg: !!t.neg, sign: !!t.sign, good: appGood(t), bad: Object.keys(F.pts).filter(L => !appOk(t, L)) } : null, thru: (t && t.thru) || null, thruR: t && t.thru ? F.rails.map((r, i) => (r.includes(t.thru) ? i : -1)).filter(i => i >= 0) : [], neq: !!(t && t.neq), g2: t && t.g2 ? { key: t.g2.key, nm: cn(t.g2).join(""), deg: t.g2.deg } : null, sg: !!m.sg, sn: m.sn || 0, known: ["app", "napp", "neq"].filter(k => KNOWN.has(k)), rl: !!m.rl, ni: !!B.ni, nv: hasP() ? { face: PLAN.nv("face"), line: PLAN.nv("line"), corr: PLAN.nv("corr"), zed: PLAN.nv("zed") } : {}, fb: !!m.fb, run: B.run, k: B.k, n: B.list.length, npg: B.list.filter(q => q.pg).length, id: t ? t.id : null, kind: t ? t.kind : null, mode: B.mode, nm: B.nm.join(""), ask: t && t.ask ? t.ask.join("") : null, need: t ? need(t) : 3, par: F && F.par ? F.par.slice() : [], rtgt: !t || !K2(t) ? [] : t.kind === "para" ? F.par.slice() : [t.kind === "ptrou" ? t.ti : t.tgt], gi: t && t.kind === "ptrou" ? t.gi : null, x: t && t.x ? { key: t.x.key, nm: cn(t.x).join("") } : null, litR: B.litR ? B.litR.slice() : null, free: !!(t && t.free), dv: !!m.dv, tgt: t && Array.isArray(t.tgt) ? t.tgt.slice() : [], oks: t && Array.isArray(t.tgt) && F ? [].concat(...t.tgt.map(k => names(sk(F, k)).map(n => n.join("")))) : [], g: t && t.g ? { key: t.g.key, v: t.g.v, nm: cn(t.g).join(""), deg: t.g.deg } : null, rel: t ? t.rel || null : null, val: t ? t.val || null : null, prev: B.prev ? B.prev.join("") : null, exp: B.exp ? B.exp.join("") : null, given: Array.isArray(B.given) ? B.given.join("") : !!B.given, help: !!B.help, falls: B.falls, msg: B.msg ? B.msg.s : null, wait: B.wait ? B.wait.s : null, cap: (B.cap() || [null])[0], lock: !!B.lock, lit: B.lit, okNm: B.okNm ? B.okNm.join("") : null, bad: !!B.bad, pts: P, secs: Sx, vs: F ? F.vs.slice() : [], rails: F ? F.rails.map(r => r.join("")) : [], hand: !!B.handOn, kb: !!B.kb, curS: B.curS, cases: m.c, card: m.card || null, vu: !!m.vu, crew: B.crew, show: B.show }; };
  return B;
})();
