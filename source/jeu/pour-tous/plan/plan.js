/* ================= LE GRAND PLAN · LA CROIX (19 décembre 2026, soir) =================
   Demande de l'adulte (ses mots, fiches/porte-7.md) : « plusieurs segments ou traits qui se croisent entre eux dans différents sens
   sur l'écran (navigable s'il y en a beaucoup) », « calculer les valeurs des angles demandées, ou peut-être de tous les angles ».
   Un autre style de jeu, au milieu des Rails : vu de haut, des rails qui se croisent. On TOUCHE un angle éteint, on ÉCRIT son nombre
   (un pavé de chiffres), on ALLUME. On glisse le doigt pour se promener quand le plan dépasse l'écran.
   L'histoire (4e quartier des Rails, « LA CROIX ») :
     touche  : un croisement, un seul nombre (50°) ; le voisin se trouve avec la ligne droite (règle déjà gagnée), geste nouveau ;
               puis celui d'en face, en passant par le voisin (130° + ? = 180°), puis le dernier : 50, 130, 50, 130 sont nés de ses calculs
     predis  : un 2e croisement (70°) ; AVANT tout calcul : « en face du 70° ? écris ce que tu penses » (il peut regarder le 1er) ;
               puis il vérifie avec les voisins ; puis seulement la règle en mots
     tordu   : le plan est tordu (connu depuis les Rails) ; le piège de celui qui enlève par habitude
     trois   : 3 rails au même endroit : 40° + 60° + ? = 180°, puis ceux d'en face
     mix…    : sans aide, des plans fabriqués au hasard (3 ou 4 rails) ; un croisement allumé du premier coup = une case ; 3 cases = la carte CROIX
   Le grand plan (piste libre) : 3 tailles (3, 4 ou 5 rails), 2 jeux : TOUT ALLUMER, ou LES CIBLES (seulement les angles entourés).
   Un plan fabriqué au hasard est refusé tant que 2 nombres pourraient se toucher ou qu'un rail passe trop près d'un autre croisement.
   La preuve (0.9, « COMMENT TU LE SAIS ? », demande de l'adulte : « des étapes où il doit justifier ses choix ») : après un angle allumé,
     2 choix de suite, 3 boutons chaque fois à la place du pavé : (1) ce qu'il regarde (son voisin sur la ligne droite, l'angle en face, ou « à l'œil ») :
     juste seulement si ce qu'il regarde a déjà son nombre ; (2) la règle (ensemble 180°, égaux, ensemble 90°). Un choix refusé dit son pourquoi et s'éteint.
     Le DONC n'est pas un choix : c'est son propre nombre, que le jeu écrit. Le mot « preuve » ne vient qu'après la 1re.
     L'histoire (après la carte CROIX) : pv1 (dessin vrai, 2 preuves), pv2 (tordu : seul l'angle d'en face a son nombre), pv3 (3 rails),
     puis 2 plans au hasard (une preuve par croisement) ; 3 preuves du premier coup = un POUVOIR (pas une carte) : le réglage « AVEC PREUVE » du grand plan.
   La sauvegarde : SAVE.pl = { vu (la règle a été vue), c (cases), card { day, ok }, b (riders), cib (le jeu choisi), pvu (la 1re preuve est faite), pc (cases de preuve), pv (le pouvoir), pvOn (le réglage) }.
   La scène : enter, update, draw, down, move, up, key, press, st, etat, card ; debut.js lui passe la main quand G.ph === "plan". */
const PLAN = (() => {
  const P = { mode: "play", direct: /[?&](plan|preuve|paral|inverse|donc|alignes|tri|tour|aigu|rapporteur|tracer|mots|isocele|ptriangle|abc)/.test(location.search), wdir: /[?&]mots\b/.test(location.search), mdir: /[?&]rapporteur\b/.test(location.search), sdir: /[?&]tracer\b/.test(location.search), gdir: /[?&]aigu\b/.test(location.search), tdir: /[?&]tri\b/.test(location.search), odir: /[?&]tour\b/.test(location.search), rdir: /[?&]triangle/.test(location.search), ydir: /[?&]isocele/.test(location.search), qdir: /[?&]ptriangle/.test(location.search), xdir: /[?&]abc\b/.test(location.search), bdir: /[?&]gare/.test(location.search), vdir: /[?&]vie\b/.test(location.search), ddir: /[?&]donc/.test(location.search), adir: /[?&]alignes/.test(location.search), idir: /[?&]inverse/.test(location.search), pdir: /[?&]preuve/.test(location.search), jdir: /[?&]paral/.test(location.search), list: [], k: 0, lines: [], nodes: [], cam: [0, 0], ct: [0, 0], box: [0, 0, 1, 1], crew: 0, gain: 0 }, S5 = () => (SAVE.pl = SAVE.pl || { c: 0 });
  const rho = w => clamp(30 / Math.sin(rad(w / 2)), 46, 86), kn = s => !!(s.g || s.sq || s.lit), need = s => !kn(s) && !s.out && (!P.cib || !!s.tg);
  const FILL = ["rgba(255,79,163,.42)", "rgba(150,120,255,.45)", "rgba(255,210,63,.4)", "rgba(125,255,154,.36)"], CHIP = [[C.pink, C.wht], ["rgba(96,70,200,.98)", C.wht], [C.yel, C.ink], [C.grn, C.ink]];
  /* ---------- la géométrie : des rails (un point, une direction dessinée d, une direction vraie t), des croisements, leurs angles ---------- */
  function mkNode(x, y, L) {
    const rays = []; L.forEach(l => { rays.push({ d: ((l.d % 360) + 360) % 360, t: ((l.t % 360) + 360) % 360 }, { d: (((l.d + 180) % 360) + 360) % 360, t: (((l.t + 180) % 360) + 360) % 360 }); }); rays.sort((a, b) => a.d - b.d);
    const m = rays.length, sec = []; let sum = 0;
    for (let k = 0; k < m; k++) { const a = rays[k], b = rays[(k + 1) % m], w = (b.d - a.d + 360) % 360, val = (b.t - a.t + 720) % 360; if (val <= 0 || val >= 180 || w < 24) return null; sum += val; const bis = a.d + w / 2, r = rho(w); sec.push({ a0: a.d, w, val, bis, r, lx: x + r * Math.cos(rad(bis)), ly: y + r * Math.sin(rad(bis)), tx: x + 30 * Math.cos(rad(bis)), ty: y + 30 * Math.sin(rad(bis)), miss: 0 }); }
    return sum === 360 ? { x, y, L, sec, miss: 0, done: false } : null;
  }
  function stars(list) {   // l'histoire : des croisements posés à la main : [x, y, [[dessiné, vrai]…], [les angles qui ont leur nombre], longueur]
    const lines = [], nodes = [];
    list.forEach(([x, y, D, giv, len = 122]) => { const L = D.map(([d, t]) => ({ x, y, d, t, e0: -len, e1: len })); lines.push(...L); const nd = mkNode(x, y, L); giv.forEach(k => { nd.sec[k].g = true; }); nodes.push(nd); });
    return { lines, nodes };
  }
  const cross = (p, q) => { const ux = Math.cos(rad(p.d)), uy = Math.sin(rad(p.d)), vx = Math.cos(rad(q.d)), vy = Math.sin(rad(q.d)), cr = ux * vy - uy * vx, s = ((q.x - p.x) * vy - (q.y - p.y) * vx) / cr; return [p.x + s * ux, p.y + s * uy]; };
  function rails(defs, giv, o = {}) {   // l'histoire des parallèles : des rails entiers [x, y, dessiné, vrai, parallèle (1 = rose)] ; leurs croisements, dans l'ordre des paires
    const lines = defs.map(([x, y, d, t, par]) => ({ x, y, d, t, par: par || 0 })), nodes = [];
    for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) { if (lines[i].d === lines[j].d || (o.skip || []).some(q => q[0] === i && q[1] === j)) continue; const c = cross(lines[i], lines[j]); nodes.push(mkNode(c[0], c[1], [lines[i], lines[j]])); }
    lines.forEach(l => { const u = [Math.cos(rad(l.d)), Math.sin(rad(l.d))], S = nodes.filter(n => n.L.includes(l)).map(n => (n.x - l.x) * u[0] + (n.y - l.y) * u[1]); l.e0 = Math.min(...S) - 135; l.e1 = Math.max(...S) + 135; });
    giv.forEach(([n, k]) => { nodes[n].sec[k].g = true; }); (o.tg || []).forEach(([n, k]) => { nodes[n].sec[k].tg = true; }); (o.dep || []).forEach(n => { nodes[n].dep = true; });
    return { lines, nodes };
  }
  function link(nodes) {   // 2 croisements « jumeaux » : le même rail les traverse, et leurs 2 autres rails sont parallèles (alors leurs angles ont les mêmes numéros : mêmes directions)
    nodes.forEach(n => { n.tw = null; });
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) { const a = nodes[i], b = nodes[j]; if (a.L.length !== 2 || b.L.length !== 2) continue; const sh = a.L.find(l => b.L.includes(l)); if (!sh) continue; const pa = a.L.find(l => l !== sh), pb = b.L.find(l => l !== sh); if (pa.par && pa.par === pb.par) { a.tw = b; b.tw = a; } }
  }
  const inner = (nd, k) => { const T = nd.tw, p = nd.L.find(l => !T.L.includes(l)), u = [Math.cos(rad(p.d)), Math.sin(rad(p.d))], q = nd.sec[k], b = [Math.cos(rad(q.bis)), Math.sin(rad(q.bis))]; return (u[0] * b[1] - u[1] * b[0]) * (u[0] * (T.y - nd.y) - u[1] * (T.x - nd.x)) > 0; };   // cet angle est-il ENTRE les 2 rails parallèles ?
  const coK = (nd, k) => [(k + 1) % 4, (k + 3) % 4].find(j => inner(nd.tw, j)), cok = () => !!(S5().cv || P.run === "cote");   /* 0.29 : l'angle de l'autre croisement qui est entre les 2 rails, DU MÊME CÔTÉ du rail qui coupe (à eux 2 : 180°) ; cette règle n'aide qu'une fois vue (ou dans son histoire) */
  /* ---------- 0.17 : les points ont leurs lettres (une fois la carte LE NOM gagnée à la radio) ----------
     Pendant une preuve montrée du doigt, les angles en jeu portent leur nom : 3 points, le sommet au milieu. Seuls ces points-là sont dessinés (un plan de 5 rails en aurait 20).
     Le point d'un bras : le croisement suivant sur ce rail s'il est près (170 px au plus), sinon un point posé sur le rail, à 66 px (à 122 px à côté d'un angle étroit, dont le nombre est loin). */
  const abcOn = () => !!(SAVE.rd && SAVE.rd.card), ABC = "ABCDEFGHIKLNOPRSTUVWXY";   /* 0.44 : plus de point Z (« le Z » est la forme des alternes-internes : « ^SPZ » à côté du Z dessiné troublait) */
  const lt = key => { const M = P.abc || (P.abc = {}); if (!M[key]) { const used = Object.values(M); M[key] = (P.pool || [...ABC]).find(c => !used.includes(c)) || "X"; } return M[key]; };
  function rayPt(nd, a) {
    const n = P.nodes.indexOf(nd), A = ((a % 360) + 360) % 360, l = nd.L.find(q => { const d = (((A - q.d) % 180) + 180) % 180; return d < 0.5 || d > 179.5; }), u = [Math.cos(rad(l.d)), Math.sin(rad(l.d))], pos = N => (N.x - l.x) * u[0] + (N.y - l.y) * u[1], s0 = pos(nd), sg = Math.cos(rad(A - l.d)) > 0 ? 1 : -1, zz = Math.min(1, P.zt || 1);
    let best = null; P.nodes.forEach((N, i) => { if (N === nd || !N.L.includes(l)) return; const d = (pos(N) - s0) * sg; if (d > 6 && (!best || d < best.d)) best = { d, key: "n" + i, x: N.x, y: N.y, ln: l }; });
    if (best && best.d <= Math.max(170, P.tight ? 2 * Math.max(40, 34 / zz) + 34 / zz : 0)) return best;   /* (pas la place pour 2 points entre 2 croisements : le croisement voisin sert de point) */
    const cx = Math.cos(rad(A)), cy = Math.sin(rad(A)), dmax = Math.min(Math.abs((sg > 0 ? l.e1 : l.e0) - s0) - 6, best ? best.d / 2 - 15 / zz : 1e9);   /* 0.18 : entre 2 croisements, un point reste dans SA moitié : 2 points venus des 2 bouts (le Z) ne se posent jamais l'un sur l'autre */
    const clr = q => { let m = 1e9; P.nodes.forEach(N => N.sec.forEach(s => { m = Math.min(m, Math.hypot(Math.max(0, Math.abs(nd.x + q * cx - s.lx) - 26), Math.max(0, Math.abs(nd.y + q * cy - s.ly) - 13))); })); return m; }, loinDes = q => clr(q) >= 15 / zz, large = L => L.reduce((b, q) => b === null || clr(q) > clr(b) ? q : b, null);   /* (une lettre ne se pose jamais sur un nombre ; vu de loin, le nombre rétrécit, pas la lettre) */
    const eq = v => Math.abs((((v - A) % 360) + 540) % 360 - 180) < 0.5, wmin = Math.min(...nd.sec.filter(s => eq(s.a0) || eq(s.a0 + s.w)).map(s => s.w), 90), qmin = 15 / zz / Math.sin(rad(wmin / 2));   /* (2 points de 12 px de rayon sur 2 rails voisins : à 30 px l'un de l'autre au moins) */
    let vue = () => true; if (!P.pan && P.cam) { const U = bui(), z = P.z || 1, hw = (U.V.w / 2 - 16) / z, hh = (vh(U) / 2 - 16) / z; vue = q => Math.abs(nd.x + q * cx - P.cam[0]) <= hw && Math.abs(nd.y + q * cy - P.cam[1]) <= hh; }   /* (plan fixe : le point reste dans l'écran) */
    else if (P.pan && P.box) { const m = 16 / (P.zmin || 1); vue = q => { const x = nd.x + q * cx, y = nd.y + q * cy; return x >= P.box[0] + m && x <= P.box[2] - m && y >= P.box[1] + m && y <= P.box[3] - m; }; }   /* 0.28 : plan où l'on se promène : le point reste dans le cadre du plan, pour être encore à l'écran quand la vue a reculé au plus loin (avant : une lettre posée hors du cadre sortait de l'écran de quelques pixels, téléphone couché) */
    const t0 = Math.max(40, 34 / zz), cand = (P.tight ? [t0, t0 + 8, t0 + 16, t0 + 26] : [66, 80, 54, 94, 108, 122, 42, 48, 36]).concat([80, 94, 108, 122, 136, 150].filter(q => q > t0), Array.from({ length: 30 }, (_, i) => 34 + 4 * i)), ok = q => q <= dmax && q >= qmin;   /* (vu de loin, les points s'écartent : à l'écran, 2 lettres ne se touchent jamais) */
    if (best && best.d <= 300 / zz && !cand.some(q => ok(q) && vue(q) && loinDes(q))) return best;   /* (pas de place libre dans cette moitié : le croisement voisin sert de point) */
    const d = cand.find(q => ok(q) && vue(q) && loinDes(q)) || large(cand.filter(q => ok(q) && vue(q))) || cand.find(q => ok(q) && loinDes(q)) || large(cand.filter(ok)) ||   /* (aucune place libre : le point le plus loin des nombres, pas le premier venu) */ Math.min(Math.max(cand[0], qmin), dmax);
    return { d, key: "p" + n + ":" + Math.round(A), x: nd.x + d * cx, y: nd.y + d * cy, end: true, ln: l };
  }
  const nmA = (n, k) => { const nd = P.nodes[n], s = nd.sec[k], a = rayPt(nd, s.a0), b = rayPt(nd, s.a0 + s.w), v = { key: "n" + n, x: nd.x, y: nd.y }; const M = P.abc || (P.abc = {}), w3 = () => lt(a.key) + lt(v.key) + lt(b.key), rv = x => x[2] + x[1] + x[0], no = []; let s3 = w3(); for (let i = 0; i < 8 && !motOk(s3) && !motOk(rv(s3)); i++) { no.push(M[b.key]); const used = Object.values(M), c = (P.pool || [...ABC]).find(x => !used.includes(x) && !no.includes(x)); if (!c) break; M[b.key] = c; s3 = w3(); }   /* 0.42 : les 2 sens écrivent un mot interdit (HIV / VIH, KKK) : le dernier point change de lettre (avant : le nom retourné s'écrivait quand même) */ return motOk(s3) ? { s: s3, pts: [a, v, b] } : { s: rv(s3), pts: [b, v, a] }; };   /* (un nom qui écrirait un gros mot se lit dans l'autre sens) */
  function namePts(pv) { let av = null; for (let i = 0; i < 4; i++) { pv.tn = nmA(pv.n, pv.k); pv.sn = (pv.at || []).map(q => nmA(q[0], q[1])); const ap = pv.tn.s + "|" + pv.sn.map(q => q.s).join("|"); if (ap === av) break; av = ap; }   /* 0.46 : un nom qui change une lettre (un mot interdit : « HIV ») rendait faux le nom écrit juste avant avec l'ancienne lettre (vu : la phrase disait ^VID, le dessin montrait T) : on renomme jusqu'à ce que plus rien ne bouge */ pv.pts = pv.tn.pts.slice(); pv.sn.forEach(q => q.pts.forEach(o => { if (!pv.pts.some(x => x.key === o.key)) pv.pts.push(o); })); }
  function seePts(pv) {   // les points qui nomment les angles restent à l'écran : la vue glisse ; s'ils ne tiennent pas, ils se rapprochent de leur croisement ; en dernier, la vue recule un peu (elle revient à la fin de la preuve)
    if (!P.pan || cur().fix || !pv.pts) return; const U = bui(), D = U.side ? 0 : Math.max(0, (P.dyT || 0) - extB(U)), aw = U.V.w - 36 - (U.side ? 30 : 0), ah = vh(U) - D - 36, box = () => { const xs = pv.pts.map(q => q.x), ys = pv.pts.map(q => q.y); return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; };
    let B = box(), c = P.ct.slice(); const fit = () => Math.min(aw / Math.max(1, B[1] - B[0]), ah / Math.max(1, B[3] - B[2])), serre = () => { if (P.tight) return false; P.tight = true; namePts(pv); B = box(); return true; }, recule = v => { if (pv.z0 === undefined) pv.z0 = P.zt || 1; P.zt = Math.min(P.zt || 1, Math.max(zlim(v), 0.55)); if (P.tight) { namePts(pv); B = box(); } };   /* (2 croisements loin l'un de l'autre : on les voit ensemble, de loin ; les nombres sont dans la phrase) */
    if (fit() < (P.zt || 1)) serre(); for (let i = 0; i < 12 && fit() < (P.zt || 1) + 0.002 && (P.zt || 1) > 0.551; i++) recule(fit() - 0.006);   /* (0.46 : 12 tours au lieu de 3, et un cheveu de marge : quand la vue recule, les points des noms s'éloignent de leur croisement (leur distance suit le zoom), donc le cadre grandit encore ; à 3 tours le recul s'arrêtait trop tôt et un point d'un nom restait hors de l'écran) */   /* (plancher 0,55 : plus loin, les angles ne sont plus que des points) */
    for (let tour = 0; tour < 5; tour++) {
      const z = P.zt || 1, hw = aw / 2 / z, hh = ah / 2 / z, sx = (U.side ? 15 : 0) / z, sy = D / 2 / z, x0 = B[0], x1 = B[1], y0 = B[2], y1 = B[3]; c = P.ct.slice();
      c[0] = x1 - x0 <= 2 * hw ? clamp(c[0], x1 - hw + sx, x0 + hw + sx) : (x0 + x1) / 2 + sx; c[1] = y1 - y0 <= 2 * hh ? clamp(c[1], y1 - hh + sy, y0 + hh + sy) : (y0 + y1) / 2 + sy;
      let sh = 0; if (!D) pv.pts.forEach(q => { const lx = U.V.x + U.V.w / 2 + (q.x - c[0]) * z, ly = U.vt + vh(U) / 2 + (q.y - c[1]) * z; if (lx < U.V.x + 68 && ly > U.vb - 116) sh = Math.max(sh, U.V.x + 68 - lx); });   /* aucune lettre sous les 2 boutons du zoom */
      if (!sh) break; if (c[0] - sh / z >= x1 - hw + sx - 0.5) { c[0] -= sh / z; break; }
      if (serre()) continue; if ((P.zt || 1) > Math.max(P.zmin || 1, 0.55) + 0.01 && tour < 4) { recule((P.zt || 1) * 0.92); continue; } c[0] = x1 - hw + sx; break;   /* (pas la place : la vue colle le point le plus à droite au bord) */
    }
    P.ct = clampCam(c, P.zt || 1);
  }
  function give(nd) {   // ce qui est donné à un croisement : juste assez pour tout trouver
    const m = nd.sec.length, r = Math.floor(Math.random() * m), q = nd.sec.findIndex(s => s.val === 90);
    if (m === 4) { if (q >= 0) nd.sec[r].sq = true; else nd.sec[r].g = true; }
    else if (q >= 0) { const k = q + (Math.random() < 0.5 ? 0 : 3); nd.sec[k % 6].sq = true; nd.sec[(k + 1 + Math.floor(Math.random() * 2)) % 6].g = true; }   // 3 rails dont 2 en angle droit : le petit carré, et un nombre dans une des 2 parts
    else { nd.sec[r].g = true; nd.sec[(r + 1) % m].g = true; }   // 3 rails : 2 angles collés ont leur nombre
    const free = nd.sec.map((s, k) => k).filter(k => !kn(nd.sec[k])), far = free.filter(k => !kn(nd.sec[(k + 1) % m]) && !kn(nd.sec[(k + m - 1) % m]));   // la cible : plutôt un angle qui ne touche aucun nombre
    const pool = far.length && Math.random() < 0.7 ? far : free; nd.sec[pool[Math.floor(Math.random() * pool.length)]].tg = true;
  }
  function giveP(nodes) {   // avec 2 rails parallèles : un des 2 croisements jumeaux n'a aucun nombre (ses angles viennent de l'autre) ; sa cible est le plus souvent à un seul pas (même place, ou en face de la même place)
    link(nodes); const seen = [];
    nodes.forEach(nd => { if (seen.includes(nd)) return; const T = nd.tw; if (!T) return give(nd); seen.push(T); const two = Math.random() < 0.5 ? [nd, T] : [T, nd], src = two[0], dep = two[1]; give(src); dep.dep = true; const r = src.sec.findIndex(q => q.g), z = (r + 2) % 4, one = inner(dep, z) ? [r, z] : [r], far = [0, 1, 2, 3].filter(k => !one.includes(k)), c = Math.random() < 0.6 ? one : far; dep.sec[c[Math.floor(Math.random() * c.length)]].tg = true; });   // (un pas : la même place, ou le Z si l'angle est entre les 2 rails ; sinon 2 pas)
  }
  function gen(N, o) {   // un plan au hasard : N rails (avec o.par : 2 d'entre eux sont parallèles) ; refusé tant qu'un nombre pourrait en toucher un autre
    const bw = o.bw, bh = o.bw, mg = 150;   /* 0.31 : 150 (avant : 104). Un croisement à 104 du bord ne laissait que 60 de rail pour poser une lettre : elle finissait contre un nombre, ou sur le sommet */
    for (let att = 0; att < 150000; att++) {
      const M = o.par ? N - 1 : N, minD = N >= 5 ? 30 : 35, gaps = Array(M).fill(minD); let rest = 180 - M * minD - 5 * Math.floor(Math.random() * 2); while (rest > 0) { gaps[Math.floor(Math.random() * M)] += 5; rest -= 5; }   // (M directions : le rail parallèle reprend celle d'un autre)
      const U = []; let a = 5 * Math.floor(Math.random() * 36); for (let i = 0; i < M; i++) { U.push(a); a += gaps[i]; }
      let n90 = 0, pp = null; for (let i = 0; i < M; i++) for (let j = i + 1; j < M; j++) if (U[j] - U[i] === 90) { n90++; pp = [i, j]; }
      if (o.perp ? n90 !== 1 : n90 !== 0) continue;
      const dl = U.map(() => o.tw ? [-15, -10, 10, 15][Math.floor(Math.random() * 4)] : 0); if (pp) dl[pp[1]] = dl[pp[0]];   // (2 rails en angle droit restent dessinés en angle droit : le petit carré ne ment pas)
      const D = U.map((u, i) => u + dl[i]); let ok = true; for (let i = 0; i < M; i++) { const nx = i < M - 1 ? D[i + 1] : D[0] + 180; if (nx - D[i] < 28) ok = false; if (o.tw && i < M - 1 && dl[i] === dl[i + 1] && !(pp && pp[0] === i && pp[1] === i + 1)) ok = false; } if (!ok) continue;
      const lines = U.map((u, i) => ({ t: u, d: D[i], x: mg + Math.random() * (bw - 2 * mg), y: mg + Math.random() * (bh - 2 * mg) }));
      if (o.par) { const l = lines[Math.floor(Math.random() * M)], q = { t: l.t, d: l.d, par: 1, x: mg + Math.random() * (bw - 2 * mg), y: mg + Math.random() * (bh - 2 * mg) }; if (Math.abs((q.x - l.x) * Math.sin(rad(l.d)) - (q.y - l.y) * Math.cos(rad(l.d))) < 150) continue; l.par = 1; lines.push(q); }   // le rail parallèle : même direction (dessinée et vraie), ailleurs
      const X = cross;
      if (o.conc) { const c = X(lines[0], lines[1]); if (c[0] < mg || c[0] > bw - mg || c[1] < mg || c[1] > bh - mg) continue; lines[2].x = c[0]; lines[2].y = c[1]; }   // 3 rails au même endroit, et cet endroit est dans le plan
      const raw = [];
      for (let i = 0; i < N && ok; i++) for (let j = i + 1; j < N && ok; j++) {
        if (lines[i].par && lines[j].par) continue; const c = X(lines[i], lines[j]), inn = c[0] >= mg && c[0] <= bw - mg && c[1] >= mg && c[1] <= bh - mg, out = c[0] < -40 || c[0] > bw + 40 || c[1] < -40 || c[1] > bh + 40;
        if (!inn) { if (!out) ok = false; continue; }   // un croisement à moitié dans le plan (visible, mais sans place pour ses nombres) : refusé
        const ex = raw.find(n => Math.hypot(n.x - c[0], n.y - c[1]) < 2); if (ex) { if (!ex.L.includes(lines[i])) ex.L.push(lines[i]); if (!ex.L.includes(lines[j])) ex.L.push(lines[j]); } else raw.push({ x: c[0], y: c[1], L: [lines[i], lines[j]] });
      }
      if (!ok || raw.length < o.kmin || raw.length > o.kmax) continue;
      const dist = (n, l) => Math.abs((n.x - l.x) * Math.sin(rad(l.d)) - (n.y - l.y) * Math.cos(rad(l.d)));
      if (raw.some(n => lines.some(l => !n.L.includes(l) && dist(n, l) < 122))) continue;   // aucun rail ne passe près d'un croisement qui n'est pas le sien
      const nodes = raw.map(n => mkNode(n.x, n.y, n.L)); if (nodes.some(n => !n) || nodes.some(n => n.L.length === 3 && n.sec.some(s => s.w < 38))) continue;
      const chips = []; nodes.forEach(n => n.sec.forEach(s => chips.push([s.lx, s.ly, n])));
      if (chips.some(c => nodes.some(n => n !== c[2] && Math.hypot(n.x - c[0], n.y - c[1]) < 64))) continue;   // un nombre n'est jamais plus près d'un autre croisement que du sien
      if (chips.some(c => c[0] < 34 || c[0] > bw - 34 || c[1] < 22 || c[1] > bh - 22)) continue;
      let bad = false; for (let i = 0; i < chips.length && !bad; i++) for (let j = i + 1; j < chips.length; j++) if (Math.abs(chips[i][0] - chips[j][0]) < 60 && Math.abs(chips[i][1] - chips[j][1]) < 34) { bad = true; break; } if (bad) continue;
      lines.forEach(l => { const ux = Math.cos(rad(l.d)), uy = Math.sin(rad(l.d)); let e0 = -1e9, e1 = 1e9; [[ux, l.x, bw], [uy, l.y, bh]].forEach(([u, p, B]) => { if (Math.abs(u) < 1e-9) return; const s1 = (0 - p) / u, s2 = (B - p) / u; e0 = Math.max(e0, Math.min(s1, s2)); e1 = Math.min(e1, Math.max(s1, s2)); }); l.e0 = e0; l.e1 = e1; });
      if (o.par) { link(nodes); if (nodes.filter(n => n.tw).length < 2 * (N - 2)) continue; giveP(nodes); } else nodes.forEach(give);   // (avec des parallèles : chaque rail qui les coupe les coupe toutes les 2 dans le plan)
      return { lines, nodes, bw, bh };
    }
    return null;
  }
  const SIZES = { 1: [3, { bw: 652, kmin: 3, kmax: 3 }], 2: [4, { bw: 952, kmin: 4, kmax: 6 }], 3: [5, { bw: 1492, kmin: 6, kmax: 10 }] };   /* (0.31 : chaque plan a 46 de plus de chaque côté, la place des croisements ne change pas) */
  function make(t, o = {}) {   // un plan de la taille t ; si le hasard ne trouve pas, on retire ce qui gêne (jamais bloqué)
    const [N, s] = SIZES[t], b = { ...s, tw: true }; return gen(N, { ...b, ...o }) || gen(N, b) || gen(N, b) || (t > 1 ? make(t - 1) : stars([[0, 0, [[20, 20], [115, 85]], [0]]]));
  }
  function makeP(t) {   // un plan au hasard avec 2 rails parallèles (roses) : 3 rails (2 croisements) ou 4 rails (4 ou 5 croisements) ; jamais bloqué
    const o = t === 1 ? { bw: 652, kmin: 2, kmax: 2 } : t === 2 ? { bw: 952, kmin: 4, kmax: 5 } : { bw: 1492, kmin: 6, kmax: 9 }, g = () => gen(t === 1 ? 3 : t === 2 ? 4 : 5, { ...o, tw: true, par: true });   /* 0.32 : aussi le plan à 5 rails */
    return g() || g() || (t > 1 ? makeP(t - 1) : rails([[0, 0, 70, 50, 1], [160, 0, 70, 50, 1], [0, 0, 0, 0, 0]], [[0, 1]], { tg: [[0, 3], [1, 1]], dep: [1] }));
  }
  /* ---------- les moments ---------- */
  const STORY = () => [
    { id: "touche", mk: () => stars([[0, 0, [[10, 10], [60, 60]], [0]]]), asks: [[0, 1], [0, 2], [0, 3]], tap: true, eqHelp: true, hello: ["2 RAILS SE CROISENT. UN SEUL ANGLE A SON NOMBRE."], end: ["CE CROISEMENT EST ALLUMÉ. REGARDE BIEN SES 4 NOMBRES."] },
    { id: "predis", keep: true, mk: () => { const U = bui(), w = U.V.w > vh(U); return stars([[w ? 262 : 40, w ? 30 : 262, [[100, 100], [170, 170]], [0]]]); }, asks: [[1, 2], [1, 1], [1, 3]], pred: true, turn: 1, eqHelp: true, hello: ["UN AUTRE CROISEMENT. UN SEUL NOMBRE : 70°."], end: ["70° EN FACE DE 70°. 110° EN FACE DE 110°.", "2 RAILS SE CROISENT : LES ANGLES EN FACE SONT ÉGAUX"], vu: true },
    { id: "tordu", mk: () => stars([[0, 0, [[20, 20], [115, 85]], [0]]]), asks: [[0, 2]], free: true, hello: ["CE PLAN EST TORDU. SEULS LES NOMBRES SONT VRAIS."] },
    { id: "trois", mk: () => stars([[0, 0, [[15, 15], [55, 55], [115, 115]], [0, 1]]]), asks: [[0, 2]], free: true, eqHelp: true, hello: ["ICI, 3 RAILS SE CROISENT AU MÊME ENDROIT."] },
  ];
  const MIX = () => [{ id: "mix1", mk: () => make(1), free: true, card: true, hello: ["SANS AIDE : ALLUME TOUT LE PLAN.", "3 CROISEMENTS DU PREMIER COUP : TA CARTE."] }, { id: "mix2", mk: () => make(2, { perp: true }), free: true, card: true }, { id: "mix3", mk: () => make(2, { conc: true, kmin: 4, kmax: 4 }), free: true, card: true }];
  const PREUVE = () => [
    { id: "pv1", mk: () => stars([[0, 0, [[10, 10], [60, 60]], [0]]]), asks: [[0, 1], [0, 2], [0, 3]], pvk: [[0, 1], [0, 2]], slow: true, pvu: true, hello: ["UN CROISEMENT QUE TU CONNAIS : ALLUME-LE."] },
    { id: "pv2", mk: () => stars([[0, 0, [[20, 20], [115, 85]], [0]]]), asks: [[0, 2]], free: true, pvk: [[0, 2]], slow: true, tordu: true, hello: ["CE PLAN EST TORDU. SEULS LES NOMBRES SONT VRAIS."] },
    { id: "pv3", mk: () => stars([[0, 0, [[15, 15], [55, 55], [115, 115]], [0, 1]]]), asks: [[0, 2]], free: true, pvk: [[0, 2]], slow: true, hello: ["ICI, 3 RAILS SE CROISENT AU MÊME ENDROIT."] },
    { id: "pvm1", mk: () => make(1), free: true, pvAll: true, pcase: true, hello: ["SANS AIDE. À CHAQUE CROISEMENT : UNE PREUVE.", "3 PREUVES DU PREMIER COUP : UN POUVOIR."] },
    { id: "pvm2", mk: () => make(2, { perp: true }), free: true, pvAll: true, pcase: true },
  ];
  /* LES PARALLÈLES (0.10, 20 décembre : l'adulte demande si « alterne interne, angles correspondants, etc. » seront bien dans le jeu). 5e quartier des Rails, même scène.
     jum   : 2 rails roses (parallèles), un 3e les coupe. Il allume le 1er croisement (règles connues), puis PARIE sur l'angle à la même place de l'autre croisement
             (rien n'est jugé), et vérifie en faisant GLISSER un calque du 1er croisement le long du rail : il se pose pile dessus. La règle en mots ne vient qu'après.
     jum2  : tordu : la même place, par le nombre ; puis son voisin.     zed : la même place, puis en face : le chemin en Z se montre APRÈS ses 2 nombres.
     zed2  : tordu, le Z en un seul coup.     pasp : 2 rails PAS roses : le piège de celui qui recopie (« SERS-TOI DU 120° »).
     mixp… : des plans au hasard avec 2 rails roses ; un croisement SANS nombre dont la cible est allumée du premier coup = une case ; 3 cases = la carte PARALLÈLES.
     Sauvegarde : jv (la règle « même place » est vue), zv (le Z est vu), jc (cases), jcard { day, ok }, jhello. */
  const PARAL = () => [
    { id: "jum", mk: () => rails([[0, 0, 70, 70, 1], [160, 0, 70, 70, 1], [0, 0, 0, 0, 0]], [[0, 0]], { tg: [[0, 1], [0, 2], [0, 3], [1, 0]] }), asks: [[0, 2], [0, 1], [0, 3], [1, 0]], bet: 3, betHello: ["CE CROISEMENT EST ALLUMÉ. L'AUTRE N'A AUCUN NOMBRE."], cib: true, fix: true, hello: ["LES 2 RAILS ROSES SONT PARALLÈLES : ILS NE SE CROISENT JAMAIS.", "UN 3e RAIL LES COUPE. ALLUME D'ABORD CE CROISEMENT."], end: ["RAILS PARALLÈLES : À LA MÊME PLACE, LES ANGLES SONT ÉGAUX"], jv: true },
    { id: "jum2", mk: () => rails([[0, 0, 70, 50, 1], [160, 0, 70, 50, 1], [0, 0, 0, 0, 0]], [[0, 1]], { tg: [[1, 1], [1, 0]] }), asks: [[1, 1], [1, 0]], cib: true, fix: true, hello: ["CE PLAN EST TORDU. LES RAILS ROSES RESTENT PARALLÈLES."], end: ["TORDU OU PAS : À LA MÊME PLACE, C'EST LE MÊME NOMBRE."] },
    { id: "zed", mk: () => rails([[0, 0, 60, 60, 1], [160, 0, 60, 60, 1], [0, 0, 0, 0, 0]], [[0, 0]], { tg: [[1, 2]] }), asks: [[1, 2]], bet: 0, betRot: true, cib: true, fix: true, hello: ["ENCORE 2 RAILS PARALLÈLES. UN SEUL ANGLE À TROUVER."], zshow: [1, 2], end: ZEND, zv: true },   // (0.11 : le pari, puis le calque qui fait un demi-tour ; avant, le Z était seulement montré)
    { id: "zed2", mk: () => rails([[0, 0, 65, 75, 1], [160, 0, 65, 75, 1], [0, 0, 0, 0, 0]], [[1, 2]], { tg: [[0, 0]] }), asks: [[0, 0]], cib: true, fix: true, hello: ["TORDU, ET UN SEUL ANGLE À TROUVER. EN UN COUP ?"], zshow: [0, 0], end: ["LE Z, EN UN SEUL COUP."] },
    { id: "jpv", mk: () => rails([[0, 0, 75, 55, 1], [160, 0, 75, 55, 1], [0, 0, 0, 0, 0]], [[0, 0]], { tg: [[1, 0], [1, 2]] }), asks: [[1, 0], [1, 2]], pvk: [[1, 0], [1, 2]], cib: true, fix: true, slow: true, tordu: true, hello: ["PLAN TORDU. ET UN RIDER DEMANDE ENCORE : COMMENT TU LE SAIS ?"], end: ["2 PREUVES AVEC DES RAILS PARALLÈLES."] },   // (seulement pour qui a déjà fait une preuve)
    { id: "pasp", mk: () => rails([[0, 0, 80, 80, 0], [160, 0, 60, 60, 0], [0, 0, 0, 0, 0]], [[0, 0], [1, 1]], { tg: [[1, 0]], skip: [[0, 1]] }), asks: [[1, 0]], cib: true, fix: true, hello: ["ICI, LES 2 RAILS NE SONT PAS ROSES."], end: ["CES 2 RAILS NE SONT PAS PARALLÈLES : AUCUN NOMBRE NE PASSE D'UN CROISEMENT À L'AUTRE."] },
  ];
  const MIXP = () => [{ id: "mixp1", mk: () => makeP(1), free: true, card: true, cib: true, hello: ["SANS AIDE : LES ANGLES ENTOURÉS.", "3 CROISEMENTS SANS NOMBRE DU PREMIER COUP : TA CARTE."] }, { id: "mixp2", mk: () => makeP(2), free: true, card: true, cib: true }, { id: "mixp3", mk: () => makeP(2), free: true, card: true, cib: true }];
  /* L'INVERSE (0.27, 22 décembre ; étapes P2 (d) et D1c (1) de jeu-entier.md) : « PARALLÈLES OU PAS ? ». Jusqu'ici : rails parallèles, donc angles égaux. Ici, l'autre sens.
     Un rail rose, 2 ou 3 rails bleus, un rail qui les coupe tous. Le joueur allume l'angle entouré de chaque croisement (règles connues, croisement par croisement : rien ne passe de l'un à l'autre),
     puis TOUCHE le rail parallèle au rose (ou le seul qui ne l'est pas) : jamais un oui / non. inv1 est dessiné juste (l'œil vérifie ce que la règle apprend) ; ensuite tout est tordu : seuls les nombres décident.
     invPlan(vrais, dessinés, la place du nombre donné à chaque croisement, "corr" ou "zed", "par" ou "pas"). Le rail i (0 = le rose) a son croisement i ; le dernier rail est celui qui coupe. Sauvegarde : iv (l'histoire est vue). */
  function invPlan(tr, dr, gk, kind, mode) {
    const n = tr.length, cand = tr.map((t, i) => i).slice(1), skip = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) skip.push([i, j]);
    const tk = kind === "zed" ? (gk[0] + 2) % 4 : kind === "coin" ? (gk[0] ? 2 : 1) : gk[0], pl = rails(tr.map((t, i) => [i * 160, 0, dr[i], t, i ? 0 : 1]).concat([[0, 0, 0, 0, 0]]), gk.map((k, i) => [i, k]), { tg: cand.map(i => [i, tk]), skip });
    pl.inv = { k: gk[0], tk, cand, kind, mode, good: cand.filter(i => (tr[i] === tr[0]) === (mode === "par")) }; return pl;
  }
  function invRand(co) {   /* 0.30 : co === true : aussi « du même côté » (180° à eux 2), et des rails pièges (égaux là où il faut 180°, 180° là où il faut égaux) */   // au hasard : 2 ou 3 rails bleus, « lequel est parallèle » ou « lequel ne l'est pas », à la même place ou dans le Z ; toujours tordu (tous dessinés pareil)
    const pick = a => a[Math.floor(Math.random() * a.length)], nC = pick([2, 2, 3]), mode = nC === 3 && Math.random() < 0.5 ? "pas" : "par", kind = co === true ? pick(["coin", "coin", "zed", "corr"]) : Math.random() < 0.4 ? "zed" : "corr";
    const t0 = pick([55, 60, 65, 70, 75, 105, 110, 115, 120, 125]), d0 = t0 < 90 ? pick([60, 70]) : pick([110, 120]), oth = () => co === true && Math.random() < 0.5 ? 180 - t0 : t0 + pick([-15, -10, -5, 5, 10, 15].filter(d => Math.abs(t0 + d - 90) > 4)), odd = 1 + Math.floor(Math.random() * nC);
    const tr = [t0]; for (let i = 1; i <= nC; i++) tr.push((i === odd) === (mode === "par") ? t0 : oth());
    const k0 = kind !== "corr" ? pick([0, 3]) : pick([0, 1, 2, 3]), tk = kind === "zed" ? (k0 + 2) % 4 : kind === "coin" ? (k0 ? 2 : 1) : k0, gk = [k0]; for (let i = 1; i <= nC; i++) gk.push(pick([0, 1, 2, 3].filter(k => k !== tk)));
    return invPlan(tr, tr.map(() => d0), gk, kind, mode);
  }
  const INV = () => [
    { id: "inv1", mk: () => invPlan([70, 50, 70], [70, 50, 70], [0, 2, 1], "corr", "par"), free: true, cib: true, glide: true, hello: ["UN RAIL ROSE ET 2 RAILS BLEUS. UN AUTRE RAIL LES COUPE TOUS LES 3.", "ALLUME D'ABORD LES 2 ANGLES ENTOURÉS."], ivEnd: ["À LA MÊME PLACE, LE MÊME NOMBRE : LES 2 RAILS SONT PARALLÈLES", "AVANT : PARALLÈLES, DONC ÉGAUX. ICI, C'EST L'AUTRE SENS : ÉGAUX, DONC PARALLÈLES."] },
    { id: "inv2", mk: () => invPlan([75, 60, 75], [65, 65, 65], [0, 2, 3], "corr", "par"), free: true, cib: true, cahier: true, hello: ["CE PLAN EST TORDU. SEULS LES NOMBRES SONT VRAIS.", "ALLUME LES 2 ANGLES ENTOURÉS : ILS DIRONT QUEL RAIL EST PARALLÈLE AU ROSE."] },
    { id: "inv3", mk: () => invPlan([65, 65, 80], [60, 60, 60], [0, 3, 0], "zed", "par"), free: true, cib: true, cahier: true, hello: ["TORDU AUSSI. LES ANGLES ENTOURÉS NE SONT PLUS À LA MÊME PLACE QUE LE 65°."], ivEnd: ["DANS LE Z AUSSI : LE MÊME NOMBRE, DONC PARALLÈLES"] },
    { id: "inv4", mk: () => invPlan([70, 70, 55, 70], [70, 70, 70, 70], [0, 2, 1, 3], "corr", "pas"), free: true, cib: true, cahier: true, hello: ["3 RAILS BLEUS. 2 SONT PARALLÈLES AU ROSE, UN SEUL NE L'EST PAS.", "ALLUME LES 3 ANGLES ENTOURÉS."], ivEnd: ["À LA MÊME PLACE, PAS LE MÊME NOMBRE : PAS PARALLÈLES"] },
    { id: "inv5", mk: invRand, free: true, cib: true, cahier: true, hello: ["SANS AIDE, MAINTENANT. ALLUME LES ANGLES ENTOURÉS, PUIS RÉPONDS."] },
    { id: "inv6", mk: invRand, free: true, cib: true, cahier: true },
  ];
  /* DONC PARALLÈLES ? (0.30, 23 décembre ; fin de l'étape D1c de jeu-entier.md) : l'autre sens de « du même côté ». 180° à eux 2, donc les rails sont parallèles ; 179°, donc pas.
     Même geste que « parallèles ou pas ? » (allumer les angles entourés, toucher le rail). dn1 est dessiné juste (le rose glisse : l'œil vérifie) ; dn3 : 179° ; dn4 et dn5 : un rail piège
     (180° là où il faut égaux, égaux là où il faut 180°), puis le joueur DIT la règle qu'il a regardée (3 boutons, `ivSay`) ; dn6, dn7 : au hasard. Sauvegarde : kv. */
  const invRandC = () => invRand(true);
  const DONC = () => [
    { id: "dn1", mk: () => invPlan([70, 55, 70], [70, 55, 70], [0, 3, 3], "coin", "par"), free: true, cib: true, glide: true, hello: ["UN RAIL ROSE ET 2 RAILS BLEUS. UN AUTRE RAIL LES COUPE TOUS LES 3.", "LES ANGLES ENTOURÉS SONT DU MÊME CÔTÉ QUE LE 70°. ALLUME-LES."], ivEnd: ["DU MÊME CÔTÉ : ¶ 180° À EUX 2. ¶ LES 2 RAILS SONT PARALLÈLES", "AVANT : PARALLÈLES, DONC ¶ 180° À EUX 2. ¶ ICI, L'AUTRE SENS : ¶ 180° À EUX 2, DONC PARALLÈLES."] },
    { id: "dn2", mk: () => invPlan([115, 100, 115], [110, 110, 110], [3, 0, 1], "coin", "par"), free: true, cib: true, cahier: true, hello: ["CE PLAN EST TORDU. SEULS LES NOMBRES SONT VRAIS.", "ALLUME LES 2 ANGLES ENTOURÉS. LEQUEL FAIT 180° AVEC LE 65° ?"] },
    { id: "dn3", mk: () => invPlan([70, 70, 71, 70], [70, 70, 70, 70], [0, 3, 2, 0], "coin", "pas"), free: true, cib: true, cahier: true, hello: ["3 RAILS BLEUS. 2 SONT PARALLÈLES AU ROSE, UN SEUL NE L'EST PAS.", "ALLUME LES 3 ANGLES ENTOURÉS."], ivEnd: ["179°, C'EST PRESQUE 180°. PRESQUE NE SUFFIT PAS : PAS PARALLÈLES."] },
    { id: "dn4", mk: () => invPlan([60, 120, 60], [65, 65, 65], [0, 1, 3], "zed", "par"), free: true, cib: true, cahier: true, dit: true, hello: ["ATTENTION : ICI, LES ANGLES ENTOURÉS NE SONT PLUS DU MÊME CÔTÉ QUE LE 60°.", "ÉGAUX, OU 180° À EUX 2 ? ¶ À TOI DE VOIR."] },
    { id: "dn5", mk: () => invPlan([80, 100, 80], [75, 75, 75], [0, 3, 2], "coin", "par"), free: true, cib: true, cahier: true, dit: true, hello: ["LÀ AUSSI : REGARDE OÙ SONT LES ANGLES ENTOURÉS AVANT DE RÉPONDRE."] },
    { id: "dn6", mk: invRandC, free: true, cib: true, cahier: true, dit: true, hello: ["SANS AIDE, MAINTENANT. ALLUME, TOUCHE LE RAIL, PUIS DIS LA RÈGLE."] },
    { id: "dn7", mk: invRandC, free: true, cib: true, cahier: true, dit: true },
  ];
  const ivLab = o => o === "coin" ? "DU MÊME CÔTÉ : 180°" : RN[o][nlev(o)];
  function ivSay(i) {   /* le joueur dit la règle qu'il a regardée ; un choix refusé s'éteint et dit son pourquoi (jamais le mot « Z » ici : il ferait dessiner un Z qui n'est pas la règle) */
    const I = P.iv, Q = I && I.q; if (!Q || P.wait || Q.off.includes(i)) return; const o = Q.opts[i]; P.idle = 0;
    if (o === I.kind) { SND.win(); jlog("donc parallèles : la règle dite", { regle: o, du_premier_coup: Q.off.length ? "non" : "oui" }); if (!Q.off.length) P.ivDit = (P.ivDit || 0) + 1; triCase(I.clean && !Q.off.length); if (I.zl) P.zs = I.zl; I.q = null; P.msg = null; return Q.fin(); }
    Q.off.push(i); SND.no(); jlog("donc parallèles : une autre règle dite", { dite: o, vraie: I.kind });
    P.msg = { s: I.kind === "corr" ? "ICI, UN SEUL DES 2 ANGLES EST ENTRE LES RAILS." : o === "corr" ? "À LA MÊME PLACE, UN SEUL DES 2 SERAIT ENTRE LES RAILS. ICI, LES 2 Y SONT." : I.kind === "coin" ? "ICI, ILS SONT DU MÊME CÔTÉ DU RAIL QUI COUPE." : "ICI, ILS SONT DE CHAQUE CÔTÉ DU RAIL QUI COUPE.", c: I.kind !== "corr" && o === "corr" ? "ICI, LES 2 ANGLES SONT ENTRE LES RAILS." : null, col: C.ora };
  }
  const invTxt = (vr, vc, kind, eq) => { const nm = nlev(kind) >= 1; if (kind === "coin") return "ON SAIT : " + vr + "° ET " + vc + "°. ¶ ILS SONT ENTRE LES RAILS, DU MÊME CÔTÉ, " + (eq ? "ET ¶ " : "MAIS ¶ ") + vr + "° + " + vc + "° = " + (vr + vc) + "°. ¶ DONC CES 2 RAILS " + (eq ? "SONT" : "NE SONT PAS") + " PARALLÈLES."; return "ON SAIT : " + vr + "° ET " + vc + "°. ¶ " + (kind === "corr" ? (nm ? "CE SONT DES ANGLES CORRESPONDANTS" : "ILS SONT À LA MÊME PLACE") : nm ? "CE SONT DES ANGLES ALTERNES-INTERNES" : eq ? "CE SONT LES 2 ANGLES DU Z" : "ILS SONT ENTRE LES RAILS, DE CHAQUE CÔTÉ DE CELUI QUI COUPE") + (eq ? ", ET ILS SONT ÉGAUX." : ", MAIS PAS ÉGAUX.") + " ¶ DONC CES 2 RAILS " + (eq ? "SONT" : "NE SONT PAS") + " PARALLÈLES."; };   /* la preuve dans la forme du cahier, dans ce sens-là : on sait 2 nombres, le couple, donc les rails */
  function invView(now) {   // la vue recule pour montrer tous les rails (jamais sous 0,42 : 4 croisements tiennent sur 320) ; now : sans glisser (l'arrivée d'un plan)
    if (!P.pan) return; const U = bui(), xs = P.nodes.map(n => n.x), ys = P.nodes.map(n => n.y), f = Math.min((U.V.w - 24) / (Math.max(...xs) - Math.min(...xs) + 110), vh(U) / (Math.max(...ys) - Math.min(...ys) + 240));
    if (f < (P.zt || 1)) P.zt = Math.max(zlim(f), 0.42); P.ct = clampCam([(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2], P.zt); if (now) { P.z = P.zt; P.cam = P.ct.slice(); }
  }
  const invNear = () => { if (!P.pan) return; P.zt = 1; P.ct = clampCam([(P.nodes[0].x + P.nodes[1].x) / 2, (P.nodes[0].y + P.nodes[1].y) / 2], 1); };   // puis elle revient près : le rose et le 1er rail bleu
  function invStart() {   // tous les angles entourés sont allumés : la question. La vue recule pour montrer tous les rails ; les nombres qui comptent restent lisibles (dessinés à part, voir P.draw)
    const I = P.ivs; P.iv = { ...I, miss: 0, rc: -1, no: [], rh: false, done: false }; P.sel = null; P.msg = null; P.idle = 0; P.lock = true;
    invView();
    jlog("parallèles ou pas : la question", { plan: cur().id, rails_bleus: I.cand.length, question: I.mode === "par" ? "lequel est parallèle au rose" : "lequel ne l'est pas" });
  }
  function invTouch(q) {   // un rail se touche large (un doigt) ; au croisement, c'est le rail bleu (ou rose) qui est pris, pas celui qui coupe
    const z = Math.max(0.42, P.z || 1), tol = Math.min(30 / z, 62), T = P.lines[P.lines.length - 1]; let bi = -1, bd = 1e9; P.lines.forEach((l, i) => { if (l === T) return; const d = railD(l, q); if (d < bd) { bd = d; bi = i; } });
    if (bd > tol) { if (railD(T, q) <= tol) { P.msg = { s: "CE RAIL-LÀ COUPE LES AUTRES. TOUCHE UN RAIL BLEU.", col: C.wht }; P.idle = 0; } return; }
    if (bi === 0) { P.msg = { s: "C'EST LE RAIL ROSE. TOUCHE UN RAIL BLEU.", col: C.wht }; P.idle = 0; return; }
    invPick(bi);
  }
  function invPick(i) {
    const I = P.iv, st = cur(), vr = P.nodes[0].sec[I.k].val, vc = P.nodes[i].sec[I.tk].val, co = I.kind === "coin", eq = co ? vr + vc === 180 : vr === vc, ou = I.kind === "corr" ? " À LA MÊME PLACE" : "", sum = vr + "° + " + vc + "° = " + (vr + vc) + "°"; P.idle = 0;
    if (st.glide && !(I.gl && I.gl.b === i)) I.gl = { a: I.gl ? I.gl.b : 0, b: i, t: 0 };
    if (!I.good.includes(i)) {   // pas celui-là : le pourquoi, avec ses 2 nombres (compté une seule fois par rail)
      if (!I.no.includes(i)) { I.no.push(i); I.miss++; SND.no(); jlog("parallèles ou pas : un autre rail touché", { rose: vr, lui: vc }); } if (I.miss >= 2) I.rh = true;
      if (eq) { P.lines[i].par = 1; link(P.nodes); }   /* (« lequel ne l'est pas » : celui-ci est parallèle, il devient rose : c'est vrai, et il n'est plus à chercher) */
      if (co) { P.msg = eq ? { s: sum + " : CE RAIL-LÀ EST PARALLÈLE AU ROSE.", c: sum + ". LUI, IL EST PARALLÈLE.", col: C.ora } : vr === vc ? { s: vr + "° ET " + vc + "° : ÉGAUX. MAIS DU MÊME CÔTÉ, IL FAUT 180° : PAS PARALLÈLE.", c: "ÉGAUX. MAIS DU MÊME CÔTÉ, IL FAUT 180°.", col: C.ora } : { s: sum + ", PAS 180°. CE RAIL N'EST PAS PARALLÈLE AU ROSE.", c: sum + ". PAS PARALLÈLE.", col: C.ora }; return; }
      if (!eq && st.dit && vr + vc === 180) { P.msg = { s: vr + "° ET " + vc + "°" + ou + " : PAS ÉGAUX. 180° À EUX 2, C'EST POUR LE MÊME CÔTÉ : PAS PARALLÈLE.", c: "PAS ÉGAUX. 180°, C'EST POUR LE MÊME CÔTÉ.", col: C.ora }; return; }
      P.msg = eq ? { s: vr + "° ET " + vc + "°" + ou + " : ÉGAUX. CE RAIL-LÀ EST PARALLÈLE AU ROSE.", c: vr + "° ET " + vc + "° : ÉGAUX. LUI, IL EST PARALLÈLE.", col: C.ora } : { s: vr + "° ET " + vc + "°" + ou + " : PAS ÉGAUX. CE RAIL N'EST PAS PARALLÈLE AU ROSE.", c: vr + "° ET " + vc + "° : PAS ÉGAUX. PAS PARALLÈLE.", col: C.ora };
      return;
    }
    I.done = true; I.pick = i; SND.win(); const first = !I.miss; if (first) P.ivOk = (P.ivOk || 0) + 1; P.ivN = (P.ivN || 0) + 1; I.clean = first && !P.nodes.some(n => n.miss); if (!st.dit) triCase(I.clean);   /* 0.32 : la case du tri : aucun nombre raté, le bon rail du premier coup (et la règle, plus bas) */
    if (I.mode === "par") { P.lines[i].par = 1; link(P.nodes); if (I.kind === "zed") { if (st.dit) I.zl = [i, I.tk]; else P.zs = [i, I.tk]; } } else {   /* 0.30 : quand le joueur doit DIRE la règle, le Z ne se dessine qu'après (il donnerait la réponse) */ I.cand.forEach(j => { if (j !== i) P.lines[j].par = 1; }); link(P.nodes); }
    jlog("parallèles ou pas : le rail choisi", { plan: st.id, du_premier_coup: first ? "oui" : "non", rose: vr, lui: vc });
    const E = st.ivEnd || [], L = []; if (st.cahier) L.push(invTxt(vr, vc, I.kind, eq)); if (E[0]) L.push(E[0]);
    if (st.glide) { const j = I.cand.find(x => x !== i), v2 = P.nodes[j].sec[I.tk].val; L.push(co ? "L'AUTRE RAIL : ¶ " + vr + "° + " + v2 + "° = " + (vr + v2) + "°. ¶ PAS PARALLÈLE." : "L'AUTRE RAIL : " + v2 + "° AU LIEU DE " + vr + "°. PAS PARALLÈLE."); }
    E.slice(1).forEach(x => L.push(x)); if (st.id === "inv4") L.push("2 ANGLES " + (nlev("corr") >= 1 ? "CORRESPONDANTS" : "À LA MÊME PLACE") + " NE SONT PAS TOUJOURS ÉGAUX : SEULEMENT SI LES RAILS SONT PARALLÈLES.");
    const fin = () => chain(L, () => { P.iv = null; next(); });
    P.msg = null; P.wait = { s: "OUI : " + (co ? sum + (eq ? "." : ". ¶ PAS 180°.") : vr + "° ET " + vc + "°" + ou + (eq ? "." : ". PAS ÉGAUX.")), col: C.grn, t: 0, then: () => { if (st.dit) { I.q = { opts: ["corr", "zed", "coin"], off: [], fin }; P.idle = 0; } else fin(); } };   /* 0.30 : `dit` : avant la preuve écrite, le joueur dit la règle */
  }
  const invPt = (i, S, box) => { const l = P.lines[i], nd = P.nodes[Math.min(i, P.nodes.length - 1)], u = [Math.cos(rad(l.d)), Math.sin(rad(l.d))], t0 = (nd.x - l.x) * u[0] + (nd.y - l.y) * u[1];   /* un point où toucher ce rail (pour le robot et pour la main) : loin des nombres, des autres rails, des bords et des 2 boutons du zoom */
    for (const dt of [80, -80, 105, -105, 60, -60, 125, -125]) { const t = t0 + dt; if (t < l.e0 + 6 || t > l.e1 - 6) continue; const q = [l.x + u[0] * t, l.y + u[1] * t];
      if (P.nodes.some(N => Math.hypot(q[0] - N.x, q[1] - N.y) < 38 || N.sec.some(s => Math.hypot(q[0] - s.lx, q[1] - s.ly) < 30))) continue; if (P.lines.some(o => o !== l && railD(o, q) < 34)) continue;
      const c = S(q); if (c[0] < box[0] + 14 || c[0] > box[0] + box[2] - 14 || c[1] < box[1] + 14 || c[1] > box[1] + box[3] - 14 || (P.pan && c[0] < box[0] + 70 && c[1] > box[1] + box[3] - 116)) continue; return [c[0], c[1]]; }
    return null; };
  const isJ = () => /^j/.test(P.run), canConfJ = () => { const m = SAVE.pl; return !!(m && m.jcard && !m.jcard.ok && m.jcard.day !== today()); };
  /* DU MÊME CÔTÉ (0.29, 23 décembre ; étape D1c de jeu-entier.md) : entre 2 rails parallèles, du même côté du rail qui coupe : 180° à eux 2.
     cot1 : il PARIE sur l'angle entouré (rien n'est jugé), puis fait glisser le calque : le nombre connu se pose à côté de l'angle entouré, sur une ligne droite. La règle en mots ne vient qu'après.
     cot2 : tordu, en un coup.   cot3 : les 2 angles entre les rails : celui du même côté (180°), puis celui du Z (égal).   cot4 : 2 rails PAS roses : rien ne passe.
     cot5… : au hasard, un seul nombre, un seul angle entouré : la même place, le Z ou le même côté ?   Sauvegarde : cv (l'histoire est vue).
     Dans ces plans : le croisement 0 est à gauche, le 1 à droite ; entre les 2 rails : les angles 0 et 3 du croisement 0, les angles 1 et 2 du croisement 1. */
  function coRand(kind) {
    const pick = a => a[Math.floor(Math.random() * a.length)], K = kind || pick(["coin", "coin", "zed", "corr"]), t0 = pick([50, 55, 60, 65, 70, 75, 105, 110, 115, 120, 125, 130]), d0 = t0 < 90 ? pick([60, 70]) : pick([110, 120]), IN = [[0, 3], [1, 2]], nt = pick([0, 1]), ng = 1 - nt;
    const kt = K === "corr" ? pick([0, 1, 2, 3]) : pick(IN[nt]), kg = K === "corr" ? kt : K === "zed" ? (kt + 2) % 4 : [(kt + 1) % 4, (kt + 3) % 4].find(j => IN[ng].includes(j));
    const pl = rails([[0, 0, d0, t0, 1], [160, 0, d0, t0, 1], [0, 0, 0, 0, 0]], [[ng, kg]], { tg: [[nt, kt]] }); pl.asks = [[nt, kt]]; pl.kind = K; return pl;
  }
  const coMk = kind => function () { const pl = coRand(kind); this.asks = pl.asks; this.kind = pl.kind; return pl; };   /* (l'angle demandé est tiré avec le plan : il est rangé dans le moment) */
  const COTE = () => [
    { id: "cot1", mk: () => rails([[0, 0, 70, 70, 1], [160, 0, 70, 70, 1], [0, 0, 0, 0, 0]], [[0, 0]], { tg: [[1, 1]] }), asks: [[1, 1]], bet: 0, betCo: true, cib: true, fix: true, hello: ["2 RAILS ROSES PARALLÈLES, UN RAIL QUI LES COUPE. UN SEUL NOMBRE : 70°.", "L'ANGLE ENTOURÉ ET LE 70° SONT ENTRE LES 2 RAILS ROSES, DU MÊME CÔTÉ DU RAIL BLEU."], end: ["ENTRE 2 RAILS PARALLÈLES, DU MÊME CÔTÉ : ¶ 180° À EUX 2"] },
    { id: "cot2", mk: () => rails([[0, 0, 70, 55, 1], [160, 0, 70, 55, 1], [0, 0, 0, 0, 0]], [[1, 2]], { tg: [[0, 3]] }), asks: [[0, 3]], cib: true, fix: true, hello: ["CE PLAN EST TORDU. LES RAILS ROSES RESTENT PARALLÈLES.", "L'ANGLE ENTOURÉ EST DU MÊME CÔTÉ QUE LE 55°. EN UN COUP ?"], end: ["TORDU OU PAS : DU MÊME CÔTÉ, 180° À EUX 2."] },
    { id: "cot3", mk: () => rails([[0, 0, 110, 110, 1], [160, 0, 110, 110, 1], [0, 0, 0, 0, 0]], [[0, 3]], { tg: [[1, 2], [1, 1]] }), asks: [[1, 2], [1, 1]], cib: true, fix: true, hello: ["2 ANGLES ENTOURÉS, ENTRE LES 2 RAILS ROSES.", "D'ABORD CELUI QUI EST DU MÊME CÔTÉ QUE LE 70°."], end: ["DU MÊME CÔTÉ : ¶ 180° À EUX 2. ¶ DANS LE Z : ÉGAUX."] },
    { id: "cot4", mk: () => rails([[0, 0, 80, 80, 0], [160, 0, 60, 60, 0], [0, 0, 0, 0, 0]], [[0, 0], [1, 2]], { tg: [[1, 1]], skip: [[0, 1]] }), asks: [[1, 1]], cib: true, fix: true, hello: ["ICI, LES 2 RAILS NE SONT PAS ROSES."], end: ["PAS PARALLÈLES : NI LE MÊME NOMBRE, NI 180° À EUX 2. RIEN NE PASSE D'UN CROISEMENT À L'AUTRE."] },
    { id: "cot5", mk: coMk("coin"), cib: true, fix: true, hello: ["SANS AIDE, MAINTENANT. UN SEUL NOMBRE, UN SEUL ANGLE ENTOURÉ.", "ÉGAUX, OU 180° À EUX 2 ? REGARDE BIEN OÙ SONT LES 2 ANGLES."] },
    { id: "cot6", mk: coMk(Math.random() < 0.5 ? "zed" : "corr"), cib: true, fix: true },
    { id: "cot7", mk: coMk("coin"), cib: true, fix: true },
    { id: "cot8", mk: coMk(), cib: true, fix: true },
  ];
  /* TOUT DROIT ? (0.31, 24 décembre ; « 180° donc alignés », « 179° donc pas alignés », reste de l'étape D1c de jeu-entier.md).
     Jusqu'ici : une ligne droite, donc 180° à eux 2. Ici, l'autre sens : 180° à eux 2, donc une ligne droite ; 3 points sur une même ligne droite sont ALIGNÉS.
     La figure : des points l'un sous l'autre ; à chaque point un rail rose arrive (sa flèche), un rail bleu repart, et 1 ou 2 traits blancs les séparent :
     2 ou 3 angles voisins, qui ont tous leur nombre. Le geste : toucher LE rail bleu qui continue son rail rose tout droit (ou le seul qui tourne). Rien à allumer : le calcul, c'est l'addition.
     aliPlan(J, mode, sg) : J = un point par entrée, [vrais, dessinés]. Un point n'est pas un croisement de rails entiers : ses rails sont des demi-rails (e0 = 0, `ray`),
     ses angles sont rangés à la main, et le grand angle « de l'autre côté » est caché (`hid` : ni arc, ni nombre, jamais demandé).
     al1 : dessiné juste (l'œil vérifie, la ligne droite se trace), le mot ALIGNÉS ; al2 : tordu, la preuve du cahier ; al3 : 3 points, 179° ; al4 : angles égaux (85° + 85°, 90° + 90°) ;
     al5 : 3 angles voisins ; al6, al7 : au hasard. Sauvegarde : av. */
  function aliPlan(J, mode, sg = 1) {
    const lines = [], nodes = [], cand = [], good = [], tot = a => a.reduce((x, y) => x + y, 0);
    J.forEach(([tv, dv0], j) => {
      const dv = dv0 || tv, x = 0, y = j * 128, R = [{ d: 180, t: 180 }]; tv.forEach((v, i) => R.push({ d: R[i].d + sg * dv[i], t: R[i].t + sg * v }));
      const m = R.length - 1, L = R.map((r, i) => ({ x, y, d: r.d, t: r.t, e0: 0, e1: i === 0 || i === m ? 128 : 88, par: i === 0 ? 1 : 0, ray: 1, nj: j, arr: i === 0 ? 1 : 0, bl: i === m ? 1 : 0, br: i > 0 && i < m ? 1 : 0 })), sec = [];
      for (let i = 0; i < m; i++) { const w = dv[i], a0 = sg > 0 ? R[i].d : R[i + 1].d, bis = a0 + w / 2, r = rho(w); sec.push({ a0: ((a0 % 360) + 360) % 360, w, val: tv[i], bis, r, lx: x + r * Math.cos(rad(bis)), ly: y + r * Math.sin(rad(bis)), tx: x + 30 * Math.cos(rad(bis)), ty: y + 30 * Math.sin(rad(bis)), miss: 0, g: true }); }
      { const a0 = sg > 0 ? R[m].d : R[0].d, w = 360 - tot(dv), bis = a0 + w / 2; sec.push({ a0: ((a0 % 360) + 360) % 360, w, val: 360 - tot(tv), bis, r: 60, lx: x + 60 * Math.cos(rad(bis)), ly: y + 60 * Math.sin(rad(bis)), tx: x, ty: y, miss: 0, hid: true }); }
      lines.push(...L); nodes.push({ x, y, L, sec, miss: 0, done: false, ray: true, tv: tv.slice(), sg }); cand.push(j); if ((tot(tv) === 180) === (mode === "par")) good.push(j);
    });
    const ym = (J.length - 1) * 128;
    return { lines, nodes, ali: { cand, good, mode, sg }, box: [-170, (sg > 0 ? -150 : -70), 170, ym + (sg > 0 ? 70 : 150)] };
  }
  function aliRand() {   // au hasard : 2 ou 3 points, « lequel continue tout droit » ou « lequel tourne », 2 ou 3 angles voisins ; toujours tordu (tous dessinés tout droit, et pareil)
    const pick = a => a[Math.floor(Math.random() * a.length)], nJ = pick([2, 2, 3]), mode = nJ === 3 && Math.random() < 0.5 ? "pas" : "par", odd = Math.floor(Math.random() * nJ), m = nJ === 3 ? 2 : pick([2, 2, 3]), sg = pick([1, -1]), dv = m === 3 ? [60, 60, 60] : pick([[70, 110], [80, 100], [100, 80], [110, 70], [90, 90]]), J = [];
    for (let j = 0; j < nJ; j++) {
      const str = (j === odd) === (mode === "par"); let tv = m === 3 ? [50, 60, 70] : [110, 70];
      for (let g = 0; g < 300; g++) {
        let v;
        if (m === 3) { const a = 45 + 5 * Math.floor(Math.random() * 8), b = 45 + 5 * Math.floor(Math.random() * 8); v = [a, b, 180 - a - b]; if (v[2] < 45) continue; } else { const a = 50 + 5 * Math.floor(Math.random() * 17); v = [a, 180 - a]; }
        if (!str) { if (m === 2 && Math.random() < 0.3) { const e = pick([80, 85, 95, 100]); v = [e, e]; } else v[m - 1] += pick([-1, 1, -5, 5, -10, 10, -15]); if (v[m - 1] < 40) continue; }
        if (J.some(q => q[0].join() === v.join())) continue; tv = v; break;
      }
      J.push([tv, dv]);
    }
    return aliPlan(J, mode, sg);
  }
  const ALI = () => [
    { id: "al1", mk: () => aliPlan([[[110, 50]], [[110, 70]]], "par"), free: true, cib: true, glide: true, hello: ["2 RAILS ROSES. CHACUN ARRIVE À UN POINT, PUIS UN RAIL BLEU REPART.", "UN TRAIT BLANC SÉPARE LE ROSE DU BLEU : ¶ IL FAIT 2 ANGLES VOISINS."], ivEnd: ["180°, C'EST UN DEMI-TOUR : ¶ LE ROSE ET LE BLEU FONT UNE SEULE LIGNE DROITE.", "3 POINTS SUR UNE MÊME LIGNE DROITE : ¶ ON DIT QU'ILS SONT ALIGNÉS.", "AVANT : LIGNE DROITE, DONC ¶ 180° À EUX 2. ¶ ICI, L'AUTRE SENS : ¶ 180° À EUX 2, DONC ALIGNÉS."] },
    { id: "al2", mk: () => aliPlan([[[125, 55], [110, 70]], [[125, 65], [110, 70]]], "par", -1), free: true, cib: true, cahier: true, hello: ["CE PLAN EST TORDU. SEULS LES NOMBRES SONT VRAIS.", "LES 2 RAILS BLEUS ONT L'AIR DE CONTINUER TOUT DROIT. UN SEUL LE FAIT VRAIMENT."] },
    { id: "al3", mk: () => aliPlan([[[115, 65], [105, 75]], [[124, 55], [105, 75]], [[100, 80], [105, 75]]], "pas"), free: true, cib: true, cahier: true, hello: ["ENCORE UN PLAN TORDU. 3 RAILS BLEUS : 2 CONTINUENT TOUT DROIT, UN SEUL TOURNE, D'UN TOUT PETIT PEU."], ivEnd: ["179°, C'EST PRESQUE 180°. PRESQUE NE SUFFIT PAS : PAS ALIGNÉS."] },
    { id: "al4", mk: () => aliPlan([[[85, 85], [90, 90]], [[90, 90], [90, 90]]], "par", -1), free: true, cib: true, cahier: true, hello: ["ICI, À CHAQUE POINT, LES 2 ANGLES SONT ÉGAUX. ÉGAUX NE SUFFIT PAS POUR ALLER TOUT DROIT."], ivEnd: ["2 ANGLES DROITS VOISINS : ¶ 90° + 90° = 180°. ¶ TOUJOURS UNE LIGNE DROITE."] },
    { id: "al5", mk: () => aliPlan([[[50, 60, 60], [60, 60, 60]], [[50, 60, 70], [60, 60, 60]]], "par"), free: true, cib: true, cahier: true, hello: ["ICI, 2 TRAITS BLANCS À CHAQUE POINT : 3 ANGLES VOISINS. COMPTE-LES TOUS LES 3."] },
    { id: "al6", mk: aliRand, free: true, cib: true, cahier: true, hello: ["SANS AIDE, MAINTENANT. ADDITIONNE, PUIS TOUCHE LE RAIL BLEU."] },
    { id: "al7", mk: aliRand, free: true, cib: true, cahier: true },
  ];
  const alTxt = (tv, named) => {   /* la preuve dans la forme du cahier : ce qu'on sait, le calcul (l'angle plat), donc les 3 points */
    const s = tv.reduce((a, b) => a + b, 0), eq = s === 180, calc = tv.join("° + ") + "° = " + s + "°", fin = eq ? " : ¶ ^AOB EST UN ANGLE PLAT. ¶ DONC A, O, B SONT ALIGNÉS." : ", ¶ PAS 180°. ¶ DONC A, O, B NE SONT PAS ALIGNÉS.";
    if (named) return (tv.length === 3 ? "ON SAIT : ^AOC = " + tv[0] + "°, ¶ ^COD = " + tv[1] + "° ET ^DOB = " + tv[2] + "°. ¶ " : "ON SAIT : ^AOC = " + tv[0] + "° ¶ ET ^COB = " + tv[1] + "°. ¶ ") + calc + fin;
    return "ON SAIT : " + (tv.length === 3 ? tv[0] + "°, " + tv[1] + "° ET " + tv[2] + "°" : tv[0] + "° ET " + tv[1] + "°") + ". ¶ ILS SONT VOISINS. ¶ " + calc + (eq ? "" : ", ¶ PAS 180°") + ". ¶ DONC LE ROSE ET LE BLEU " + (eq ? "SONT" : "NE SONT PAS") + " ALIGNÉS.";
  };
  function alView(now) {   // la vue : pendant une somme, et pendant la preuve du cahier, un seul point, en grand ; sinon tous les points (ils sont l'un sous l'autre)
    if (!P.als) return; const U = bui(), I = P.al, ys = P.nodes.map(n => n.y), sg = P.als.sg, foc = !I ? -1 : I.ph === "sum" ? I.cur : I.done && cur().cahier ? I.pick : -1, one = foc >= 0,
      span = one ? 0 : Math.max(...ys) - Math.min(...ys), cy = (one ? P.nodes[foc].y : (Math.min(...ys) + Math.max(...ys)) / 2) - sg * 40, f = Math.min((U.V.w - 12) / 284, (vh(U) - (U.side ? 0 : (P.dyT || 0))) / (span + (one ? 200 : 176)));
    P.zt = Math.max(zlim(Math.min(f, 1.5)), 0.42); P.ct = clampCam([0, cy], P.zt); if (now) { P.z = P.zt; P.cam = P.ct.slice(); }
  }
  function alStart() {   // les phrases du début sont lues : d'abord la somme de chaque point (la réponse se fabrique : on ne devine pas un rail sur 2), puis la question
    P.al = { ...P.als, ph: "sum", cur: 0, sums: P.nodes.map(() => null), sm: P.nodes.map(() => 0), miss: 0, rc: -1, no: [], rh: false, done: false }; P.typed = ""; P.sel = null; P.msg = null; P.idle = 0; P.lock = true; alView();
    jlog("tout droit : les sommes", { plan: cur().id, points: P.al.cand.length, question: P.al.mode === "par" ? "lequel continue tout droit" : "lequel tourne" });
  }
  function alSum() {   // la somme écrite pour le point choisi
    const I = P.al, j = I.cur, tv = P.nodes[j].tv, sum = tv.reduce((a, b) => a + b, 0), calc = tv.join("° + ") + "°"; P.idle = 0;
    if (P.typed === "") { P.msg = { s: "ÉCRIS LE NOMBRE AVEC LES TOUCHES.", col: C.wht }; return; }
    const v = +P.typed; if (v < 10) { P.msg = { s: v + "° ? ÉCRIS TOUT LE NOMBRE, PUIS ALLUME.", c: "ÉCRIS TOUT LE NOMBRE.", col: C.wht }; SND.tick(); return jlog("un seul chiffre écrit (pas jugé)", { reponse: v }); }
    const suite = () => { P.typed = ""; const n = I.cand.find(x => I.sums[x] == null); if (n == null) { I.ph = "pick"; P.idle = 0; jlog("tout droit : la question"); } else I.cur = n; alView(); };
    if (v === sum) { I.sums[j] = sum; SND.clack(); P.msg = null; jlog("tout droit : somme écrite", { calcul: calc + " = " + sum + "°", ratés: I.sm[j] }); return suite(); }
    I.sm[j]++; SND.no(); P.typed = ""; jlog("tout droit : somme ratée", { calcul: calc, écrit: v });
    if (I.sm[j] >= 3) { I.sums[j] = sum; P.msg = null; P.wait = { s: "CE N'EST PAS GRAVE : ¶ " + calc + " = " + sum + "°.", col: C.yel, t: 0, then: suite }; return; }   /* (jamais bloqué : au 3e raté, la somme est donnée) */
    if (I.sm[j] === 2) { const a = tv.length === 3 ? tv[0] + tv[1] : tv[0], b = tv[tv.length - 1], pas = tv.length === 3 ? 0 : (b % 10 || 10), x = a + b - pas;
      P.msg = tv.length === 3 ? { s: "PRESQUE. D'ABORD ¶ " + tv[0] + " + " + tv[1] + " = " + a + ". ¶ PUIS " + a + " + " + b + " = ?", c: tv[0] + " + " + tv[1] + " = " + a + ". ¶ PUIS " + a + " + " + b + " = ?", col: C.ora } : { s: "PRESQUE. D'ABORD ¶ " + a + " + " + (b - pas) + " = " + x + ". ¶ PUIS " + x + " + " + pas + " = ?", c: a + " + " + (b - pas) + " = " + x + ". ¶ PUIS " + x + " + " + pas + " = ?", col: C.ora }; return; }
    const tordu = v === 180 && P.nodes[j].sec.filter(q => !q.hid).reduce((a, q) => a + q.w, 0) === 180;
    P.msg = tordu ? { s: "LE DESSIN PEUT MENTIR. ¶ ADDITIONNE LES NOMBRES : ¶ " + calc + " = ?", c: "LE DESSIN PEUT MENTIR : ¶ " + calc + " = ?", col: C.ora } : { s: "À EUX " + tv.length + " : ON ADDITIONNE. ¶ " + calc + " = ?", c: "ON ADDITIONNE : ¶ " + calc + " = ?", col: C.ora };
  }
  function alTouch(q) {   // un rail bleu se touche large (un doigt) ; le rose et le trait blanc disent ce qu'ils sont
    if (P.al.ph === "sum") { let bj = -1, d0 = 100; P.al.cand.forEach(j => { const d = Math.hypot(q[0] - P.nodes[j].x, q[1] - P.nodes[j].y); if (d < d0) { d0 = d; bj = j; } }); if (bj >= 0 && bj !== P.al.cur && P.al.sums[bj] == null) { P.al.cur = bj; P.typed = ""; P.msg = null; P.idle = 0; SND.tick(); alView(); jlog("tout droit : un autre point choisi"); } return; }   /* pendant les sommes : toucher un autre point, c'est le choisir */
    const z = Math.max(0.42, P.z || 1), tol = Math.min(30 / z, 62); let bi = -1, bd = 1e9, od = 1e9, ol = null;
    P.nodes.forEach((nd, j) => nd.L.forEach(l => { const d = railD(l, q); if (l.bl) { if (d < bd) { bd = d; bi = j; } } else if (d < od) { od = d; ol = l; } }));
    if (bd <= tol && bd <= od + 8) return alPick(bi);
    if (od <= tol) { P.msg = { s: ol.arr ? "C'EST LE RAIL ROSE. TOUCHE UN RAIL BLEU." : "C'EST UN TRAIT BLANC. TOUCHE UN RAIL BLEU.", col: C.wht }; P.idle = 0; }
  }
  function alPick(j) {
    const I = P.al, st = cur(), nd = P.nodes[j], tv = nd.tv, sum = tv.reduce((a, b) => a + b, 0), eq = sum === 180, calc = tv.join("° + ") + "° = " + sum + "°", bl = n => P.nodes[n].L.find(l => l.bl); P.idle = 0;
    if (!I.good.includes(j)) {   // pas celui-là : le pourquoi, avec son calcul (compté une seule fois par rail)
      if (!I.no.includes(j)) { I.no.push(j); I.miss++; SND.no(); jlog("tout droit : un autre rail touché", { calcul: calc }); } if (I.miss >= 2) I.rh = true;
      if (eq) { bl(j).par = 1; P.msg = { s: calc + " : ¶ CE RAIL BLEU CONTINUE TOUT DROIT.", c: calc + ". TOUT DROIT.", col: C.ora }; }   /* (« lequel tourne » : celui-ci continue son rose, il devient rose : c'est vrai, et il n'est plus à chercher) */
      else P.msg = tv.length === 2 && tv[0] === tv[1] ? { s: tv[0] + "° ET " + tv[1] + "° : ÉGAUX. MAIS ¶ " + calc + ", PAS 180°. ¶ CE RAIL BLEU TOURNE.", c: "ÉGAUX, MAIS " + calc + ". PAS 180°.", col: C.ora } : { s: calc + ", PAS 180°. ¶ CE RAIL BLEU TOURNE.", c: calc + ". PAS 180°.", col: C.ora };
      return;
    }
    I.done = true; I.pick = j; SND.win(); const first = !I.miss && !I.sm.some(x => x); if (first) P.alOk = (P.alOk || 0) + 1; P.alN = (P.alN || 0) + 1; triCase(first);
    if (I.mode === "par") bl(j).par = 1; else I.cand.forEach(i => { if (i !== j) bl(i).par = 1; });
    if (st.glide) I.gl = true;
    jlog("tout droit : le rail choisi", { plan: st.id, du_premier_coup: first ? "oui" : "non", calcul: calc });
    const E = st.ivEnd || [], L = []; if (st.cahier) L.push(alTxt(tv, abcOn())); if (E[0]) L.push(E[0]);
    if (st.glide) { const o = P.nodes[I.cand.find(x => x !== j)].tv; L.push("L'AUTRE : ¶ " + o.join("° + ") + "° = " + o.reduce((a, b) => a + b, 0) + "°. ¶ PAS 180° : CE RAIL TOURNE."); }
    E.slice(1).forEach(x => L.push(x));
    P.msg = null; P.wait = { s: "OUI : ¶ " + calc + (eq ? "." : ". ¶ PAS 180°."), col: C.grn, t: 0, then: () => chain(L, () => { P.al = null; next(); }) };
  }
  const alR = (nd, q, z) => Math.max(q.r * z, nd.sec.length === 4 ? 58 : 46);   /* à quelle distance du point se pose le nombre d'un angle (en pixels : il reste lisible quand la vue recule) */
  const alChips = (S, z) => { const I = P.al, out = []; P.nodes.forEach((nd, j) => { if (!nd.ray || nd.off) return; const O = S([nd.x, nd.y]);
    if (I && I.sums[j] != null) { const hb = nd.sec.find(q => q.hid), t = nd.tv.join("° + ") + "° = " + I.sums[j] + "°"; out.push({ x: O[0] - 52 * Math.cos(rad(hb.bis)), y: O[1] - 52 * Math.sin(rad(hb.bis)), w: Math.ceil(tw(t, 16, 900)) + 18, t, j, sum: true }); }
    else nd.sec.forEach(q => { if (q.hid) return; const R = alR(nd, q, z); out.push({ x: O[0] + R * Math.cos(rad(q.bis)), y: O[1] + R * Math.sin(rad(q.bis)), w: 46, t: q.val + "°", j }); }); });
    const U = bui(), top = U.vt + (U.side ? 0 : (P.dy || 0)); return out.filter(c => c.x - c.w / 2 >= U.V.x + 2 && c.x + c.w / 2 <= U.V.x + U.V.w - 2 && c.y - 14 >= top && c.y + 14 <= U.vb); };
  const alPt = (j, S) => { const nd = P.nodes[j], l = nd.L.find(q => q.bl), u = [Math.cos(rad(l.d)), Math.sin(rad(l.d))], c = S([nd.x + u[0] * 116, nd.y + u[1] * 116]); return [Math.round(c[0]), Math.round(c[1])]; };   /* un point où toucher le rail bleu d'un point (pour le robot) : loin des nombres */
  /* ================= 0.32 : « LE TRI » (étape 15) : les 3 règles de l'autre sens, mélangées =================
     6 plans au hasard, jamais 2 fois de suite la même sorte : « tout droit ? » (des sommes, puis un rail), « donc parallèles ? » (égaux ou 180° du même côté, avec ses rails pièges), « parallèles ou pas ? » (égaux).
     Dans les 2 dernières sortes le joueur DIT la règle (`dit`). Un plan sans aucune erreur (ni nombre, ni somme, ni rail, ni règle) remplit une case sur 3 (`SAVE.pl.tc`) : elles restent. La 3e case finit l'étape (`P.twon`). */
  /* ---------- 0.33 : LE TOUR COMPLET (étape 16 du tableau, le 6e quartier) : tout autour d'un point, 360° ----------
     Le joueur le trouve lui-même, par 2 sommes : to1, un croisement (il allume les 3 angles qui manquent : la croix revient), puis il ÉCRIT la somme des 4 : 360 ;
     to2, 3 rails qui partent d'un point et s'arrêtent là (ni ligne droite, ni angle en face), les 3 nombres donnés : encore 360. Le tour se trace alors, un demi-tour puis l'autre.
     Ensuite il s'en sert : to3, un angle sans nombre (le calcul à trous est là) ; to4, tordu ; to5, 4 rails ; to6, le petit carré (90° sans nombre) ; to7, un angle de 200°, plus grand qu'un demi-tour, dessiné en vrai ;
     to8 à to11 : au hasard, une case par point allumé du premier coup (3 cases, elles restent). Sauvegarde : ov (vu), oc (cases). */
  function starPlan(tv, dv0, giv, o = {}) {   // un point d'où partent des demi-rails : tv = les vrais angles (360 en tout), dv0 = les angles dessinés (360 en tout), giv = ceux qui ont leur nombre
    const dv = dv0 || tv, L = [], sec = []; let d = o.d0 || 0;
    tv.forEach((v, i) => { L.push({ x: 0, y: 0, d, t: d, e0: 0, e1: Array.isArray(o.len) ? o.len[i] : o.len || (o.mute ? 100 : 118), ray: 1, nj: 0 }); const w = dv[i], bis = d + w / 2, r = o.mute ? clamp(rho(w) + 22, 70, 96) : rho(w);   /* (0.34 : un point sans nombre : des rails de 100, plus courts que le côté du grand carré (108) : un angle aigu y tient en entier ; son mot se pose plus loin du point, pour ne pas cacher l'angle) */ sec.push({ a0: ((d % 360) + 360) % 360, w, val: v, bis, r, lx: r * Math.cos(rad(bis)), ly: r * Math.sin(rad(bis)), tx: 30 * Math.cos(rad(bis)), ty: 30 * Math.sin(rad(bis)), miss: 0 }); d += w; });
    giv.forEach(k => { sec[k].g = true; }); (o.sq || []).forEach(k => { sec[k].sq = true; });
    return { lines: L, nodes: [{ x: 0, y: 0, L, sec, miss: 0, done: false, star: true, mute: !!o.mute, tord: !!o.tord }], box: o.mute ? [-125, -125, 125, 125] : null };   /* (0.34 : mute = un point sans aucun nombre affiché ; tord = dessin faux, seuls les nombres disent) */
  }
  function tourRand() {   // au hasard : 3, 4 ou 5 rails, toujours tordu, des nombres tous différents, parfois le petit carré ; un seul angle sans nombre
    const pick = a => a[Math.floor(Math.random() * a.length)], m = pick([3, 3, 4, 4, 5]), sq = m === 4 && Math.random() < 0.35, n = m === 3 ? 22 : m === 4 ? 15 : 10; let tv = null;
    for (let g = 0; g < 500 && !tv; g++) { const v = sq ? [90] : []; while (v.length < m - 1) v.push(5 * (7 + Math.floor(Math.random() * n))); const last = 360 - v.reduce((a, b) => a + b, 0); if (last < 35 || last > 170 || last === 90 || v.slice(sq ? 1 : 0).includes(90) || new Set(v.concat(last)).size < m) continue; tv = v.concat(last); }
    tv = tv || (m === 3 ? [130, 105, 125] : m === 4 ? (sq ? [90, 140, 70, 60] : [75, 125, 60, 100]) : [50, 80, 65, 95, 70]);
    const dv = m === 3 ? pick([[120, 120, 120], [105, 135, 120], [135, 105, 120]]) : m === 4 ? pick([[90, 100, 80, 90], [90, 80, 100, 90], [90, 110, 85, 75]]) : [72, 72, 72, 72, 72], free = tv.map((v, k) => k).filter(k => !(sq && k === 0)), tg = pick(free);
    return starPlan(tv, dv, free.filter(k => k !== tg), { d0: 15 * Math.floor(Math.random() * 24), sq: sq ? [0] : [] });
  }
  const TOUR = () => [
    { id: "to1", mk: () => stars([[0, 0, [[10, 10], [80, 80]], [0]]]), free: true, sum: true, hello: ["UN CROISEMENT, UN SEUL NOMBRE. ¶ ALLUME SES 3 AUTRES ANGLES."], end: ["UN DEMI-TOUR : 180°. ¶ L'AUTRE DEMI-TOUR : 180°. ¶ 180° + 180° = 360°.", "360°, C'EST LE TOUR COMPLET : ¶ TOUT AUTOUR DU POINT."] },
    { id: "to2", mk: () => starPlan([130, 110, 120], null, [0, 1, 2], { d0: 20 }), free: true, sum: true, hello: ["ICI, 3 RAILS PARTENT D'UN POINT ET S'ARRÊTENT LÀ.", "PAS DE LIGNE DROITE. ¶ PAS D'ANGLE EN FACE. ¶ ET POURTANT…"], end: ["ENCORE 360°. ¶ TOUT AUTOUR D'UN POINT : ¶ TOUJOURS 360°."] },
    { id: "to3", mk: () => starPlan([150, 80, 130], null, [0, 1], { d0: -30 }), asks: [[0, 2]], free: true, eqHelp: true, hello: ["MAINTENANT, UN ANGLE N'A PAS SON NOMBRE.", "LE TOUR COMPLET FAIT TOUJOURS 360°."] },
    { id: "to4", mk: () => starPlan([100, 95, 165], [120, 120, 120], [0, 1], { d0: 90 }), free: true, hello: ["CE PLAN EST TORDU. SEULS LES NOMBRES SONT VRAIS."] },
    { id: "to5", mk: () => starPlan([75, 125, 60, 100], [95, 95, 85, 85], [0, 1, 2], { d0: 15 }), free: true, hello: ["4 RAILS, MAINTENANT. 3 NOMBRES."] },
    { id: "to6", mk: () => starPlan([90, 140, 70, 60], [90, 120, 80, 70], [1, 2], { d0: 0, sq: [0] }), free: true, hello: ["LE PETIT CARRÉ EST LÀ, SANS NOMBRE. ¶ TU SAIS CE QU'IL VAUT."] },
    { id: "to7", mk: () => starPlan([200, 100, 60], null, [1, 2], { d0: 170 }), free: true, hello: ["ICI, L'ANGLE SANS NOMBRE EST TRÈS OUVERT."], end: ["200° : PLUS QU'UN DEMI-TOUR (180°). ¶ UN ANGLE PEUT ÊTRE AUSSI GRAND."] },
    { id: "to8", mk: tourRand, free: true, ocase: true, hello: ["SANS AIDE, MAINTENANT. ¶ UN POINT ALLUMÉ DU PREMIER COUP : ¶ UNE CASE."] },
    { id: "to9", mk: tourRand, free: true, ocase: true }, { id: "to10", mk: tourRand, free: true, ocase: true }, { id: "to11", mk: tourRand, free: true, ocase: true },
  ];
  /* ---------- 0.39 : LE TRIANGLE (étape 22 du tableau) ----------
     La règle : les 3 angles d'un triangle font 180° à eux 3. Elle n'est pas dite d'avance : le joueur la trouve avec ce qu'il sait déjà.
     tg1 : un triangle, 2 nombres ; le 3e angle : il écrit ce qu'il pense (rien n'est jugé). tg2 : le même triangle ; son côté du bas devient rose et un rail rose, parallèle,
     passe par la pointe : là-haut, 3 angles côte à côte ; il les allume (le Z, le Z, puis la ligne droite) : ce sont les 3 nombres du triangle, sur une ligne droite.
     tg3 : un autre triangle, pointe en bas : encore 180° ; la règle est dite (rr). Ensuite il s'en sert sans rail rose : tg4, le calcul à trous après un raté ; tg5, l'angle
     qui manque n'est pas à la pointe ; tg6, tordu ; tg7, le petit carré ; tg8, un nombre dehors (la ligne droite, puis le triangle) ; tg9 à tg12 : au hasard, une case par
     triangle fini sans erreur (3 cases, elles restent). Sauvegarde : rv (vu), rr (la règle est dite), rc (cases).
     Un sommet du triangle est un croisement ordinaire dont on ne dessine que ce qui existe : les côtés s'arrêtent aux sommets (e0, e1), les angles du dehors sont cachés
     (hid, out) sauf si un côté continue (ext). nd.ki = son angle du dedans ; nd.t3 = les 2 autres angles du dedans (la règle « tri ») ; nd.zq = l'angle qui lui répond par le Z. */
  function trgPlan(o) {   // o.t = les vrais angles des 2 sommets de la base (0 et 1 ; la pointe est le sommet 2), o.d = les angles dessinés (tordu), o.rot = 180 : pointe en bas
    const [bt, ct] = o.t, [bd, cd] = o.d || o.t, ad = 180 - bd - cd, rot = o.rot || 0, X = 64, ext = o.ext || [], hasE = (i, j) => ext.some(e => e[0] === i && e[1] === j), u = a => [Math.cos(rad(a)), Math.sin(rad(a))];
    const pts = bb => { const s = bb * Math.sin(rad(cd)) / Math.sin(rad(ad)); return [[0, 0], [bb * u(rot)[0], bb * u(rot)[1]], [s * u(rot - bd)[0], s * u(rot - bd)[1]]]; }, bbx = Q => { const xs = Q.map(p => p[0]), ys = Q.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
    let b = o.b || 226; { const B0 = bbx(pts(b)); b *= Math.min(1, (o.bw || (ext.length ? 190 : o.ab ? 216 : 226)) / (B0[2] - B0[0]), (o.bh || 140) / (B0[3] - B0[1]));   /* (0.42 : avec des lettres aux sommets, le triangle est un peu plus petit) */ }
    let V = pts(b); const dirs = [[null, rot, rot - bd], [rot + 180, null, rot + 180 + cd], [rot - bd + 180, rot + cd, null]];   // dirs[i][j] : la direction dessinée du sommet i vers le sommet j
    const E = ext.map(([i, j]) => { const d = u(dirs[j][i]); return [V[i][0] + X * d[0], V[i][1] + X * d[1]]; }), BB = bbx(V.concat(E)), cx = (BB[0] + BB[2]) / 2, cy = (BB[1] + BB[3]) / 2; V = V.map(p => [p[0] - cx, p[1] - cy]); let abF = null;
    if (o.ab && !ext.length) { const G = [0, 1].map(c => (V[0][c] + V[1][c] + V[2][c]) / 3), Lp = V.map(p => { const d = Math.hypot(p[0] - G[0], p[1] - G[1]) || 1; return [p[0] + 27 * (p[0] - G[0]) / d, p[1] + 27 * (p[1] - G[1]) / d]; }), B3 = bbx(V.concat(Lp.map(p => [p[0] - 17, p[1] - 17]), Lp.map(p => [p[0] + 17, p[1] + 17]))), dx = (B3[0] + B3[2]) / 2, dy = (B3[1] + B3[3]) / 2; V = V.map(p => [p[0] - dx, p[1] - dy]); abF = [B3[2] - B3[0] + 12, B3[3] - B3[1] + 12]; }   /* 0.42 : avec des lettres, c'est le triangle ET ses 3 lettres qu'on centre : la lettre de la pointe ne sort pas de la vue quand l'écran est couché */
    const len = (i, j) => Math.hypot(V[j][0] - V[i][0], V[j][1] - V[i][1]), mkL = (i, j, d, t) => ({ x: V[i][0], y: V[i][1], d, t, par: 0, e0: hasE(i, j) ? -X : 0, e1: len(i, j) + (hasE(j, i) ? X : 0) });   // (un côté s'arrête à ses 2 sommets, sauf s'il continue)
    const L2 = mkL(0, 1, rot, rot), L1 = mkL(0, 2, rot - bd, rot - bt), L0 = mkL(1, 2, rot + 180 + cd, rot + 180 + ct), lines = [L0, L1, L2]; let pk = null;
    if (o.pink) { L2.par = 1; pk = { x: V[2][0], y: V[2][1], d: rot, t: rot, par: 1, e0: -118, e1: 118 }; lines.push(pk); }   // le rail rose : par la pointe, parallèle à la base (rose elle aussi)
    const nodes = [mkNode(V[0][0], V[0][1], [L2, L1]), mkNode(V[1][0], V[1][1], [L2, L0]), mkNode(V[2][0], V[2][1], pk ? [L1, L0, pk] : [L1, L0])]; if (nodes.some(n => !n)) return null;
    const nrm = a => ((a % 360) + 360) % 360, near = (a, c) => { const d = Math.abs(nrm(a) - nrm(c)); return Math.min(d, 360 - d) < 0.5; }, find = (nd, d1, d2) => nd.sec.findIndex(s => (near(s.a0, d1) && near(s.a0 + s.w, d2)) || (near(s.a0, d2) && near(s.a0 + s.w, d1))), oth = i => [0, 1, 2].filter(j => j !== i);
    nodes.forEach((nd, i) => { const [j, k] = oth(i), show = q => { if (q >= 0) { nd.sec[q].hid = false; nd.sec[q].out = false; } return q; }; nd.trg = true; nd.tord = !!o.d; nd.sec.forEach(s => { s.hid = true; s.out = true; }); nd.ki = show(find(nd, dirs[i][j], dirs[i][k])); nd.xo = {};
      if (hasE(i, j)) nd.xo[j] = show(find(nd, dirs[i][j] + 180, dirs[i][k])); if (hasE(i, k)) nd.xo[k] = show(find(nd, dirs[i][k] + 180, dirs[i][j])); });   // (xo[j] : l'angle du dehors, entre le côté qui continue (il vient du sommet j) et l'autre côté)
    if (nodes.some(n => n.ki < 0)) return null;
    nodes.forEach((nd, i) => { const [j, k] = oth(i); nd.t3 = { [nd.ki]: [[j, nodes[j].ki], [k, nodes[k].ki]] }; });
    const ap = o.iso == null ? null : o.iso, sides = o.eq3 ? [[0, 1], [1, 2], [0, 2]] : ap != null ? oth(ap).map(j => [ap, j]) : [], tk = o.late || o.tkH ? [] : sides, lt = o.late ? sides : null;   /* (0.42 : o.tkH : les petits traits ne sont pas dessinés, le joueur les pose en lisant la phrase) */   /* 0.40 : le même petit trait sur 2 côtés (isocèle : o.iso = le sommet entre les 2) ou sur les 3 (o.eq3) ; o.late : les traits ne viennent qu'à la fin */
    if (ap != null && !o.late) { const [j, k] = oth(ap), A = nodes[ap]; nodes[j].iq = { [nodes[j].ki]: [[k, nodes[k].ki]] }; nodes[k].iq = { [nodes[k].ki]: [[j, nodes[j].ki]] }; nodes[j].ia = { [nodes[j].ki]: [ap, A.ki] }; nodes[k].ia = { [nodes[k].ki]: [ap, A.ki] }; }   /* (nd.iq : l'angle de même mesure ; nd.ia : l'angle entre les 2 côtés au petit trait) */
    if (o.eq3) nodes.forEach((nd, i) => { const [j, k] = oth(i); nd.iq = { [nd.ki]: [[j, nodes[j].ki], [k, nodes[k].ki]] }; nd.e3 = true; });
    if (pk) { const A = nodes[2]; A.zq = {}; [0, 1].forEach(j => { const a0 = dirs[2][j], q = A.sec.findIndex((s, kk) => kk !== A.ki && (near(s.a0, a0) || near(s.a0 + s.w, a0)) && [s.a0, s.a0 + s.w].some(x => near(x, rot) || near(x, rot + 180))); if (q < 0) return; A.sec[q].hid = false; A.sec[q].out = false; A.zq[q] = { n: j, ko: nodes[j].ki }; nodes[j].zq = { [nodes[j].ki]: { n: 2, ko: q } }; }); A.kz = Object.keys(A.zq).map(Number); if (A.kz.length !== 2) return null; }
    const tgs = [], mark = (list, f) => (list || []).forEach(q => { const [i, w] = Array.isArray(q) ? q : [q, "in"], nd = nodes[i], kk = w === "in" ? nd.ki : nd.xo[w]; if (kk != null && kk >= 0) f(nd.sec[kk], i, kk); });   // un sommet seul = son angle du dedans ; [sommet, j] = son angle du dehors (le côté qui vient de j continue)
    mark(o.giv, s => { s.g = true; }); mark(o.sq, s => { s.sq = true; }); mark(o.tg, (s, i, kk) => { s.tg = true; tgs.push([i, kk]); }); if (pk && o.tgz) { const A = nodes[2]; A.kz.concat(A.ki).forEach(kk => { A.sec[kk].tg = true; }); }
    const B2 = bbx(V.concat(E.map(p => [p[0] - cx, p[1] - cy]))), w = B2[2] - B2[0], h = B2[3] - B2[1], hx = Math.max(260, w / 2 + 110), hy = Math.max(200, h / 2 + 110);
    return { lines, nodes, box: [-hx, -hy, hx, hy], fit: abF || [w + 64, h + 72], trg: { V, tk, lt, ap, e3: !!o.eq3, ab: o.ab ? o.ab.split("") : null, lqs: o.lqs || null }, asks: o.ask && tgs.length === 1 ? tgs : null };
  }
  function trgRand() {   // au hasard : un triangle ordinaire, tordu, avec le petit carré, ou avec un nombre dehors ; des nombres tous différents, de 5 en 5
    const pick = a => a[Math.floor(Math.random() * a.length)], r5 = (lo, hi) => lo + 5 * Math.floor(Math.random() * ((hi - lo) / 5 + 1)), kind = pick((this && this.kinds) || ["plain", "tord", "sq", "out"]), rot = pick([0, 0, 180]), i3 = [0, 1, 2];
    if (kind === "sq") { const a = pick([25, 30, 35, 40]), left = Math.random() < 0.5, o = left ? 1 : 0, g = Math.random() < 0.5; return { kind, t: left ? [90, a] : [a, 90], rot, sq: [left ? 0 : 1], giv: [g ? o : 2], tg: [g ? 2 : o], ask: true }; }   // (l'angle droit est dessiné droit ; l'autre angle de la base est petit : le triangle reste large)
    if (kind === "tord") { let a = 30, b2 = 40, c = 110; for (let g = 0; g < 200; g++) { const x = r5(20, 110), y = r5(20, 110), z2 = 180 - x - y; if (z2 < 20 || z2 > 130 || x === y || x === z2 || y === z2 || [x, y, z2].includes(90)) continue; a = x; b2 = y; c = z2; break; }
      const d = pick([[60, 60], [50, 70], [70, 50], [65, 55]]), dd = [d[0], d[1], 180 - d[0] - d[1]], tv = [a, b2, c], far = i3.filter(i => Math.abs(tv[i] - dd[i]) >= 20), tg = far.length ? pick(far) : 2; return { kind, t: [a, b2], d, rot, giv: i3.filter(i => i !== tg), tg: [tg], ask: true }; }   // (l'angle cherché n'a pas l'air de ce qu'il vaut)
    let a = 50, b2 = 60; for (let g = 0; g < 200; g++) { const lo = kind === "out" ? 45 : 40, x = r5(lo, 80), y = r5(lo, 80), z2 = 180 - x - y; if (z2 <= x || z2 <= y || z2 > (kind === "out" ? 80 : 85) || x === y) continue; a = x; b2 = y; break; }   /* (la pointe porte le plus grand angle : le triangle reste large, 2 nombres de la base ne se touchent pas) */
    if (kind === "out") { const i = pick([0, 1]), g = pick([1 - i, 2]), h = 3 - i - g; return { kind, t: [a, b2], rot, ext: [[i, 1 - i]], giv: [[i, 1 - i], g], tg: [i, h] }; }   // (la base continue après le sommet i : son angle du dehors a son nombre, pas celui du dedans)
    const tg = pick(i3); return { kind: "plain", t: [a, b2], rot, giv: i3.filter(i => i !== tg), tg: [tg], ask: true };
  }
  const tgMk = o => function () { let pl = null, sp = null; for (let g = 0; g < 40 && !pl; g++) { sp = typeof o === "function" ? o.call(this) : o; pl = trgPlan(sp); } if (!pl) pl = trgPlan({ t: [50, 60], giv: [0, 1], tg: [2], ask: true }); this.asks = pl.asks || undefined; return pl; };   /* (l'angle demandé est tiré avec la figure : il est rangé dans le moment) */
  const tgFx = (v, a) => () => { P.tfx = v; P.tfa = a || null; }, tgIn = () => P.nodes.filter(n => n.trg).map(n => n.sec[n.ki].val);
  const TRG = () => [
    { id: "tg1", mk: tgMk({ t: [50, 60], giv: [0, 1], tg: [2], ask: true }), cib: true, fix: true, free: true, trg: true, tbet: true, hello: ["3 CÔTÉS, 3 ANGLES : ¶ UN TRIANGLE.", "2 DE SES ANGLES ¶ ONT LEUR NOMBRE. ¶ ET LE 3e ?"] },
    { id: "tg2", mk: tgMk({ t: [50, 60], giv: [0, 1], pink: true, tgz: true }), cib: true, fix: true, free: true, trg: true, hello: ["LE MÊME TRIANGLE. ¶ UN RAIL ROSE ¶ PAR SON SOMMET.", "IL EST PARALLÈLE ¶ AU CÔTÉ DU BAS. ¶ LÀ-HAUT : 3 ANGLES."],
      end: () => [["3 ANGLES SUR ¶ LA LIGNE DROITE : ¶ 180° À EUX 3.", tgFx("line")], ["LE 50° ET LE 60° ¶ SONT AUSSI ¶ DANS LE TRIANGLE.", tgFx("zz")], ["DONC LES 3 ANGLES ¶ DU TRIANGLE FONT ¶ 180° À EUX 3.", tgFx("tri")]].concat(P.tgG === 70 ? [["TU PENSAIS 70° : ¶ TU AVAIS VU JUSTE.", tgFx("tri")]] : []) },
    { id: "tg3", mk: tgMk({ t: [70, 45], rot: 180, giv: [0, 1], pink: true, tgz: true }), cib: true, fix: true, free: true, trg: true, rule: true, hello: ["UN 2e TRIANGLE, ¶ POINTE EN BAS. ¶ ENCORE 180° ?"], end: [["ENCORE 180° ¶ À EUX 3.", tgFx("tri")], ["DANS TOUS ¶ LES TRIANGLES : ¶ 3 ANGLES, 180°.", tgFx("tri")]] },
    { id: "tg4", mk: tgMk({ t: [65, 45], giv: [0, 1], tg: [2], ask: true }), cib: true, fix: true, free: true, trg: true, trule: true, hello: ["PLUS DE RAIL ROSE. ¶ LA RÈGLE SUFFIT."] },
    { id: "tg5", mk: tgMk({ t: [50, 55], rot: 180, giv: [1, 2], tg: [0], ask: true }), cib: true, fix: true, free: true, trg: true, trule: true, hello: ["ICI, L'ANGLE ¶ QUI MANQUE N'EST ¶ PAS À LA POINTE."] },
    { id: "tg6", mk: tgMk({ t: [30, 40], d: [60, 60], giv: [0, 1], tg: [2], ask: true }), cib: true, fix: true, free: true, trg: true, trule: true, hello: ["DESSIN TORDU : ¶ FIE-TOI ¶ AUX NOMBRES."] },
    { id: "tg7", mk: tgMk({ t: [90, 35], sq: [0], giv: [1], tg: [2], ask: true }), cib: true, fix: true, free: true, trg: true, trule: true, hello: ["UN PETIT CARRÉ : ¶ TU SAIS ¶ CE QU'IL VAUT."] },
    { id: "tg8", mk: tgMk({ t: [60, 50], ext: [[1, 0]], giv: [0, [1, 0]], tg: [1, 2] }), cib: true, fix: true, free: true, trg: true, trule: true, hello: ["LE CÔTÉ DU BAS ¶ CONTINUE ¶ TOUT DROIT.", "LE 130° EST ¶ DEHORS : PAS DANS ¶ LE TRIANGLE."], end: ["LA LIGNE DROITE, ¶ PUIS LE TRIANGLE : ¶ 2 RÈGLES."] },
    { id: "tg9", mk: tgMk(trgRand), kinds: ["plain", "tord", "sq"], cib: true, fix: true, free: true, trg: true, trule: true, rcase: true, hello: ["UN TRIANGLE ¶ SANS ERREUR : ¶ UNE CASE."] },
    { id: "tg10", mk: tgMk(trgRand), cib: true, fix: true, free: true, trg: true, trule: true, rcase: true }, { id: "tg11", mk: tgMk(trgRand), cib: true, fix: true, free: true, trg: true, trule: true, rcase: true }, { id: "tg12", mk: tgMk(trgRand), cib: true, fix: true, free: true, trg: true, trule: true, rcase: true },
  ];
  /* 0.40 : « 3 TRIANGLES, 3 NOMS » : rectangle, isocèle, équilatéral. Le petit trait sur un côté est un signe : il se présente avant de servir.
     Sauvegarde : pl.yv (vu), pl.yr (les noms présentés : 1 rectangle, 2 isocèle, 4 équilatéral), pl.yc (cases). */
  function isoRand() {   // au hasard : rectangle, isocèle (un angle à la base donné, ou celui d'entre les 2 traits), isocèle rectangle, isocèle tordu, isocèle dont un côté continue
    const pick = a => a[Math.floor(Math.random() * a.length)], kind = pick((this && this.kinds) || ["rect", "isoB", "isoA", "isoR", "tord", "isoX"]), rot = pick([0, 0, 180]);
    if (kind === "rect") { const a = pick([25, 30, 35, 40]), left = Math.random() < 0.5, o = left ? 1 : 0, g = Math.random() < 0.5; return { kind, t: left ? [90, a] : [a, 90], rot, sq: [left ? 0 : 1], giv: [g ? o : 2], tg: [g ? 2 : o], ask: true }; }
    if (kind === "isoR") return { kind, t: [45, 45], rot, iso: 2, sq: [2], giv: [], tg: [0, 1] };   // (le petit carré entre les 2 traits : aucun nombre écrit)
    if (kind === "tord") { const w = pick([35, 40, 70, 75]), d = pick([[50, 70], [70, 50], [65, 55]]), g = pick([0, 1]); return { kind, t: [w, w], d, rot, iso: 2, giv: [g], tg: [1 - g, 2] }; }   // (le dessin n'a pas l'air isocèle : seuls les petits traits le disent)
    if (kind === "isoX") { const w = pick([50, 55]), i = pick([0, 1]); return { kind, t: [w, w], rot, iso: 2, ext: [[i, 1 - i]], giv: [[i, 1 - i]], tg: [i, 1 - i, 2] }; }
    const top = Math.random() < 0.5, w = pick([50, 55]), a = pick([30, 40, 50]), l = pick([0, 1]), sp = top ? { t: [w, w], iso: 2 } : { t: l ? [(180 - a) / 2, a] : [a, (180 - a) / 2], iso: l ? 1 : 0 }, bs = [0, 1, 2].filter(i => i !== sp.iso);   // (debout : la pointe en haut, 70° ou 80° ; couché : la pointe, de 30° à 50°, à gauche ou à droite ; ailleurs 2 nombres se touchent : mesuré ; une pointe large ne vient que tordue)
    if (kind === "isoA") return Object.assign(sp, { kind, rot, giv: [sp.iso], tg: bs });
    const g = pick(bs); return Object.assign(sp, { kind: "isoB", rot, giv: [g], tg: [bs[0] + bs[1] - g, sp.iso] });
  }
  const isSet = (bit, fx, a) => () => { const m = S5(); if (!((m.yr || 0) & bit)) { m.yr = (m.yr || 0) | bit; save(); } P.tfx = fx || null; P.tfa = a || null; };   /* (le nom est présenté : il peut s'écrire ailleurs) */
  const IB = { cib: true, fix: true, free: true, trg: true, trule: true, irule: true };
  const ISO = () => [
    Object.assign({ id: "is1", mk: tgMk({ t: [40, 90], sq: [1], giv: [0], tg: [2], ask: true }), hello: ["CE TRIANGLE A ¶ UN PETIT CARRÉ : ¶ UN ANGLE DROIT."],
      end: () => [["UN ANGLE DROIT : ¶ C'EST UN TRIANGLE ¶ RECTANGLE.", isSet(1, "sq")], ["SES 2 AUTRES ¶ ANGLES : ¶ 40° + 50° = 90°.", tgFx("arcs", [0, 2])]] }, IB),
    Object.assign({ id: "is2", mk: tgMk({ t: [90, 30], rot: 180, sq: [0], giv: [2], tg: [1], ask: true }), hello: ["UN AUTRE ¶ TRIANGLE ¶ RECTANGLE."], end: [["180° − 90° = 90° : ¶ IL RESTE 90° ¶ POUR LES 2 AUTRES.", tgFx("arcs", [1, 2])]] }, IB),
    Object.assign({ id: "is3", mk: tgMk({ t: [55, 55], iso: 2, giv: [0], tg: [1], ask: true }), tbet: true, betS: "L'AUTRE ANGLE ¶ DU BAS : ÉCRIS ¶ CE QUE TU PENSES", hello: [["SUR 2 CÔTÉS, ¶ LE MÊME ¶ PETIT TRAIT.", tgFx("tk")], ["CE TRAIT DIT : ¶ 2 CÔTÉS DE ¶ MÊME LONGUEUR.", tgFx("swing")]] }, IB, { irule: false }),
    Object.assign({ id: "is4", mk: tgMk({ t: [55, 55], iso: 2, giv: [0], tg: [1, 2] }), hello: [["ON LE PLIE EN 2 : ¶ UN CÔTÉ ¶ SUR L'AUTRE.", tgFx("fold")], ["LES 2 ANGLES ¶ SE POSENT L'UN ¶ SUR L'AUTRE.", tgFx("fold1")]],
      end: () => [["2 CÔTÉS DE MÊME ¶ LONGUEUR : UN ¶ TRIANGLE ISOCÈLE.", isSet(2, "sides")], ["LE 3e CÔTÉ, ¶ C'EST SA BASE.", tgFx("base0")], ["LES 2 ANGLES ¶ À LA BASE ONT ¶ LA MÊME MESURE.", tgFx("base")]].concat(P.tgG === 55 ? [["TU PENSAIS 55° : ¶ TU AVAIS VU JUSTE.", tgFx("base")]] : []) }, IB),
    Object.assign({ id: "is5", mk: tgMk({ t: [40, 70], iso: 0, giv: [0], tg: [1, 2] }), hello: ["ICI, LE NOMBRE ¶ EST ENTRE LES 2 ¶ PETITS TRAITS.", "LES 2 AUTRES ONT ¶ LA MÊME MESURE. ¶ LAQUELLE ?"], end: [["180° − 40° = 140°. ¶ 140° POUR 2 : ¶ 70° CHACUN.", tgFx("base")]] }, IB),
    Object.assign({ id: "is6", mk: tgMk({ t: [50, 50], d: [70, 50], iso: 2, giv: [1], tg: [0, 2] }), hello: ["DESSIN TORDU : ¶ FIE-TOI AUX ¶ PETITS TRAITS."] }, IB),
    Object.assign({ id: "is7", mk: tgMk({ t: [50, 65], iso: 0, late: true, giv: [0, 1], tg: [2], ask: true }), hello: ["ICI, AUCUN ¶ PETIT TRAIT."],
      end: [["65° ET 65° : ¶ 2 ANGLES DE ¶ MÊME MESURE.", tgFx("arcs", [1, 2])], ["DONC ISOCÈLE : ¶ 2 CÔTÉS DE ¶ MÊME LONGUEUR.", () => { P.trg.tk = P.trg.lt || []; P.tfx = "tk"; P.tfa = null; }]] }, IB),
    Object.assign({ id: "is8", mk: tgMk({ t: [60, 60], eq3: true, giv: [], tg: [0, 1, 2] }), hello: [["3 CÔTÉS, LE MÊME ¶ PETIT TRAIT : ¶ MÊME LONGUEUR.", tgFx("tk")], ["AUCUN NOMBRE. ¶ CHERCHE-LES ¶ QUAND MÊME.", tgFx(null)]],
      end: () => [["3 CÔTÉS DE MÊME ¶ LONGUEUR : IL EST ¶ ÉQUILATÉRAL.", isSet(4, "sides")], ["SES 3 ANGLES ONT ¶ LA MÊME MESURE : ¶ 60° CHACUN.", tgFx("tri")]] }, IB),
    Object.assign({ id: "is9", mk: tgMk({ t: [55, 55], iso: 2, ext: [[1, 0]], giv: [[1, 0]], tg: [1, 0, 2] }), hello: ["ISOCÈLE. UN CÔTÉ ¶ CONTINUE. ¶ UN SEUL NOMBRE."], end: ["LA LIGNE DROITE, ¶ PUIS L'ISOCÈLE, ¶ PUIS LE TRIANGLE."] }, IB),
    Object.assign({ id: "is10", mk: tgMk(isoRand), kinds: ["rect", "isoB", "isoA"], ycase: true, hello: ["UN TRIANGLE ¶ SANS ERREUR : ¶ UNE CASE."] }, IB),
    Object.assign({ id: "is11", mk: tgMk(isoRand), ycase: true }, IB), Object.assign({ id: "is12", mk: tgMk(isoRand), ycase: true }, IB), Object.assign({ id: "is13", mk: tgMk(isoRand), ycase: true }, IB),
  ];
  function trgTicks(S, z) {   /* le petit trait au milieu d'un côté (il grossit un instant quand une phrase le présente) */
    const T = P.trg, k = P.wait && P.tfx === "tk" && !calm() ? 1 + 1.4 * (1 - E01((P.wait.t - 0.1) / 0.9)) : 1;
    T.tk.forEach(([i, j]) => { const A = S(T.V[i]), B = S(T.V[j]), m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, n = [-(B[1] - A[1]) / d, (B[0] - A[0]) / d], h = 9 * z * k, p = [m[0] - n[0] * h, m[1] - n[1] * h], q = [m[0] + n[0] * h, m[1] + n[1] * h]; seg(p, q, C.ink, 7 * z); seg(p, q, k > 1.02 ? C.yel : C.wht, 3.5 * z); });
  }
  function isoMarks(S, z, col) { const T = P.trg; (T.tk || []).forEach(([i, j]) => seg(S(T.V[i]), S(T.V[j]), col, 6 * z)); P.nodes.forEach(n => { if (n.iq) trgArc(n, n.ki, S, z, C.yel, 5); }); }   /* l'aide qui se voit : les côtés au petit trait, et les angles de même mesure */
  function trgZoom() { if (!P.fit) return; const U = bui(); P.z = P.zt = clamp(Math.min(U.V.w / P.fit[0], vh(U) / P.fit[1]), 0.94, 1.3); }   // le triangle tient en entier, en grand quand l'écran a la place (jamais sous 0,94 : les nombres restent à 16 px)
  function trgArc(nd, k, S, z, col, lw) { const O = S([nd.x, nd.y]), q = nd.sec[k]; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(O[0], O[1], 45 * z, rad(q.a0) + 0.07, rad(q.a0 + q.w) - 0.07); ctx.stroke(); ctx.restore(); }
  function tbet(v) {   // le pari du triangle : rien n'est jugé, la même phrase que le pari soit juste ou non ; la vérification est le moment suivant
    const nd = P.nodes[P.sel.n]; P.guess = v; P.tgG = v; P.betDone = true; P.tfx = null; P.tfa = null; P.sel = null; P.typed = ""; P.msg = null; P.idle = 0; P.lock = true; SND.tick(); jlog("pari", { plan: cur().id, attendu: nd.sec[nd.ki].val, pense: v });
    P.wait = { s: "TU PENSES " + v + "°. ¶ ON VA VÉRIFIER.", col: C.wht, t: 0, then: next };
  }
  /* ---------- 0.34 : AIGU OU OBTUS (étape 17 du tableau ; C4, la suite) ----------
     On fait d'abord, les 2 mots viennent après. Le joueur ne répond pas par oui ou non : il TROUVE, parmi les angles d'un point, tous ceux d'une sorte
     (il en touche un, puis il appuie sur le bouton qui dit ce qu'il affirme). Son outil : « le grand carré », un angle droit qui se pose sur l'angle touché
     (l'angle tient dedans : plus petit ; il dépasse : plus grand ; il le remplit : droit). ag1 : avec le grand carré, plus petits puis plus grands, et les 2 mots ;
     ag2 : 5 rails, les 2 mots ; ag3 : l'angle droit penché, sans petit carré ; ag4 : rails longs, rails courts (la longueur ne compte pas) ; ag5 : à l'œil, le grand carré rangé
     (un bouton le ressort, sans rien coûter) ; ag6 : un croisement à calculer, puis à trier (aigu : moins de 90° ; son voisin sur la ligne est obtus) ;
     ag7 : un plan tordu (le nombre décide, pas l'œil) ; ag8 à ag11 : au hasard, une case par point trié sans erreur (3 cases, elles restent).
     Sauvegarde : gv (vu), gr (1 : « aigu » présenté, 2 : « obtus » aussi : la page de l'antisèche s'ouvre), gc (cases), gh (le geste a été fait une fois). */
  const agCls = v => (v < 90 ? "a" : v === 90 ? "d" : v < 180 ? "o" : "x"), agLv = () => S5().gr || 0, agW = () => agLv() >= 2, agT = () => (agW() ? "AIGU OU OBTUS" : "POINTU OU LARGE ?");
  const agNm = c => (c === "d" ? "DROIT" : c === "a" ? (agLv() >= 1 ? "AIGU" : "PETIT") : agLv() >= 2 ? "OBTUS" : "GRAND"), agSet = v => () => { const m = S5(); if ((m.gr || 0) < v) { m.gr = v; save(); } };
  const AGF = { a: "rgba(255,79,163,.5)", o: "rgba(124,92,255,.5)", d: "rgba(255,210,63,.5)" }, TORDU = "CE PLAN EST TORDU. ¶ SEULS LES NOMBRES SONT VRAIS.";
  function agRand() {   // au hasard : à l'œil (dessin juste, aucun nombre), un croisement à calculer puis à trier, ou un plan tordu où seuls les nombres disent
    const pick = a => a[Math.floor(Math.random() * a.length)], r = Math.random(), t = pick(["a", "o"]), d0 = 15 * Math.floor(Math.random() * 24), rg = (a, b) => { const L = []; for (let v = a; v <= b; v += 5) L.push(v); return L; };
    if (r < 0.3) { const a = 5 * (5 + Math.floor(Math.random() * 12)), d = 5 * Math.floor(Math.random() * 12); return { pl: stars([[0, 0, [[d, d], [d + a, d + a]], [Math.floor(Math.random() * 4)]]]), sort: [t] }; }
    const tord = r < 0.55, A = tord ? rg(40, 80) : rg(25, 70), O = tord ? rg(100, 150) : rg(110, 155), all = A.concat(O), m = tord ? 4 : pick([4, 4, 5]); let tv = null;
    for (let g = 0; g < 600 && !tv; g++) { const v = []; while (v.length < m - 1) v.push(pick(all)); const last = 360 - v.reduce((x, y) => x + y, 0), w = v.concat(last); if (!all.includes(last) || new Set(w).size < m || !w.some(x => x < 90) || !w.some(x => x > 90)) continue; if (!tord && w.some((x, i) => x + w[(i + 1) % m] < 75)) continue; /* (2 angles fins voisins : leurs 2 mots se posaient l'un sur l'autre) */ tv = w; }
    tv = tv || (tord ? [100, 80, 130, 50] : m === 4 ? [120, 50, 130, 60] : [110, 60, 115, 30, 45]);
    const giv = tv.map((v, k) => k);
    return tord ? { pl: starPlan(tv, tv.map((v, i) => tv[(i + 1) % m]), giv, { d0, tord: true }), sort: [t], hello: [TORDU] } : { pl: starPlan(tv, null, giv, { d0, mute: true }), sort: [t], tool: true };
  }
  function agMk() { const r = agRand(); this.sort = r.sort; this.tool = !!r.tool; const h = (this.h0 || []).concat(r.hello || []); this.hello = h.length ? h : null; return r.pl; }   /* (un moment au hasard range ce qu'il demande dans le moment : une fonction ordinaire, pas une flèche) */
  const AIGU = () => [
    { id: "ag1", mk: () => starPlan([90, 50, 140, 80], null, [0, 1, 2, 3], { d0: 0, sq: [0], mute: true }), free: true, sort: ["a", "o"], coin: true, hello: ["ICI, UN SEUL ANGLE A SON PETIT CARRÉ : ¶ UN ANGLE DROIT, 90°.", "LES 3 AUTRES : PLUS PETITS QUE LUI, ¶ OU PLUS GRANDS ?", "TOUCHE UN ANGLE : ¶ UN GRAND CARRÉ SE POSE DESSUS. ¶ SON COIN : UN ANGLE DROIT."],
      end: [["PLUS PETIT QU'UN ANGLE DROIT : ¶ UN ANGLE AIGU.", agSet(1), "a"], ["AIGU, COMME UNE AIGUILLE : ¶ POINTU.", null, "a"], ["PLUS GRAND QU'UN ANGLE DROIT, ¶ PLUS PETIT QU'UN DEMI-TOUR : ¶ UN ANGLE OBTUS.", agSet(2), "o"], ["OBTUS, AVEC UN O ¶ COMME OUVERT : LARGE.", null, "o"]] },
    { id: "ag2", mk: () => starPlan([60, 100, 35, 120, 45], null, [0, 1, 2, 3, 4], { d0: 10, mute: true }), free: true, sort: ["o", "a"], coin: true, hello: ["5 RAILS, MAINTENANT. ¶ LE GRAND CARRÉ SE POSE ¶ SUR L'ANGLE TOUCHÉ."] },
    { id: "ag3", mk: () => starPlan([90, 65, 90, 115], null, [0, 1, 2, 3], { d0: 25, mute: true }), free: true, sort: ["d"], coin: true, hello: ["ICI, AUCUN PETIT CARRÉ. ¶ POURTANT, 2 ANGLES SONT DROITS.", "TROUVE-LES AVEC LE GRAND CARRÉ."], end: [["UN ANGLE DROIT PEUT ÊTRE PENCHÉ : ¶ IL FAIT TOUJOURS 90°.", null, "d"], ["PILE 90° : NI AIGU, NI OBTUS. ¶ DROIT.", null, "d"]] },
    { id: "ag4", mk: () => starPlan([40, 70, 130, 120], null, [0, 1, 2, 3], { d0: -20, mute: true, len: [104, 104, 56, 56] }), free: true, sort: ["o"], coin: true, long: 0, hello: ["ICI, DES RAILS LONGS ¶ ET DES RAILS COURTS."], end: [["LA LONGUEUR DES RAILS NE COMPTE PAS. ¶ SEUL L'ÉCART ENTRE LES 2 RAILS COMPTE.", null, [0]]] },
    { id: "ag5", mk: () => starPlan([30, 140, 55, 135], null, [0, 1, 2, 3], { d0: 40, mute: true }), free: true, sort: ["a"], tool: true, hello: ["MAINTENANT, LE GRAND CARRÉ EST RANGÉ. ¶ À L'ŒIL : AIGU OU OBTUS ?", "UN DOUTE ? LE BOUTON AU CARRÉ ¶ LE RESSORT."] },
    { id: "ag6", mk: () => stars([[0, 0, [[15, 15], [85, 85]], [0]]]), free: true, sort: ["o"], hello: ["UN CROISEMENT, UN SEUL NOMBRE. ¶ ALLUME SES 3 AUTRES ANGLES."], end: ["AIGU : MOINS DE 90°. ¶ OBTUS : ENTRE 90° ET 180°.", "ICI, 70° + 110° = 180° : ¶ SI L'UN EST AIGU, ¶ SON VOISIN EST OBTUS."] },
    { id: "ag7", mk: () => starPlan([100, 80, 130, 50], [70, 110, 100, 80], [0, 1, 2, 3], { d0: 0, tord: true }), free: true, sort: ["o"], hello: [TORDU], end: ["UN NOMBRE EST ÉCRIT ? ¶ C'EST LUI QUI DÉCIDE, PAS L'ŒIL."] },
    { id: "ag8", mk: agMk, free: true, gcase: true, h0: ["SANS AIDE, MAINTENANT. ¶ UN POINT SANS ERREUR : ¶ UNE CASE."] },
    { id: "ag9", mk: agMk, free: true, gcase: true }, { id: "ag10", mk: agMk, free: true, gcase: true }, { id: "ag11", mk: agMk, free: true, gcase: true },
  ];
  function agStart(i = 0) {   // les nombres sont là (ou il n'y en a aucun) : reste à trouver tous les angles d'une sorte
    const st = cur(), n = P.nodes.length - 1, nd = P.nodes[n], t = st.sort[i], want = nd.sec.map((q, k) => k).filter(k => agCls(nd.sec[k].val) === t), old = i && P.ag ? P.ag : null;
    P.ag = { n, i, t, want, got: 0, miss: old ? old.miss : 0, done: false, coin: old ? old.coin : !!st.coin, tool: !!st.tool && !nd.tord, sel: null, show: null, give: null, st: 0 };
    P.sel = null; P.typed = ""; P.msg = null; P.idle = 0; P.ct = clampCam([nd.x, nd.y]);
    jlog("aigu ou obtus : le tri demandé", { plan: st.id, cherche: agNm(t), combien: want.length }); if (!want.length) agEnd(true);
  }
  function agCons() {   // la consigne du tri (la toute 1re fois, le geste est dit en entier)
    const I = P.ag, rest = I.want.length - I.got, W = agW();
    if (I.sel != null && !S5().gh) return (I.t === "a" && !W ? "IL TIENT DANS LE GRAND CARRÉ ?" : I.t === "o" && !W ? "IL DÉPASSE DU GRAND CARRÉ ?" : "C'EST L'UN D'EUX ?") + " ¶ ALORS APPUIE SUR LE BOUTON. ¶ SINON, TOUCHE UN AUTRE ANGLE.";
    return (I.t === "d" ? "TROUVE LES ANGLES DROITS" : !W ? "TROUVE LES ANGLES PLUS " + (I.t === "a" ? "PETITS" : "GRANDS") + " QUE L'ANGLE DROIT" : "TROUVE LES ANGLES " + (I.t === "a" ? "AIGUS" : "OBTUS")) + " : ¶ ENCORE " + rest + ".";
  }
  const agBtn = () => { const t = P.ag.t, W = agW(); return t === "d" ? ["IL EST DROIT", "DROIT"] : !W ? (t === "a" ? ["IL EST PLUS PETIT", "PLUS PETIT"] : ["IL EST PLUS GRAND", "PLUS GRAND"]) : t === "a" ? ["C'EST UN AIGU", "AIGU"] : ["C'EST UN OBTUS", "OBTUS"]; };
  function agTouch(q) {
    const I = P.ag, h = secAt(q); if (!h || h[0] !== I.n) return; const k = h[1], s = P.nodes[I.n].sec[k]; P.idle = 0;
    if (s.ag) { I.show = null; I.sel = null; P.msg = { s: "CELUI-LÀ EST DÉJÀ TROUVÉ.", col: C.wht }; return; }
    if (I.sel === k) { I.sel = null; P.msg = null; SND.tick(); return jlog("angle retiré (retouché)"); }   /* (retoucher l'angle choisi le retire, comme partout) */
    I.sel = k; I.show = null; I.give = null; I.st = 0; P.msg = null; SND.tick();
  }
  function agWhy(nd, k, c, t, st) {   // le pourquoi d'un angle qui n'est pas de la sorte cherchée : ce qu'on voit (le grand carré) ou ce qui est écrit (le nombre)
    const s = nd.sec[k], v = s.val + "°", W = agW(), isA = W ? " ¶ C'EST UN AIGU." : "", isO = W ? " ¶ C'EST UN OBTUS." : "";
    if (nd.tord) return c === "a" ? v + " : MOINS QUE 90°. ¶ " + (s.w > 90 ? "IL A L'AIR LARGE, MAIS ¶ LE NOMBRE DIT AIGU." : "C'EST UN AIGU.") : c === "o" ? v + " : PLUS QUE 90°. ¶ " + (s.w < 90 ? "IL A L'AIR POINTU, MAIS ¶ LE NOMBRE DIT OBTUS." : "C'EST UN OBTUS.") : "90° : PILE L'ANGLE DROIT. ¶ NI AIGU, NI OBTUS.";
    if (c === "d") return s.sq ? "LE PETIT CARRÉ : PILE 90°. ¶ UN ANGLE DROIT, ¶ " + (W ? "NI AIGU, NI OBTUS." : "NI PLUS PETIT, NI PLUS GRAND.") : !nd.mute ? "90° : PILE L'ANGLE DROIT. ¶ NI AIGU, NI OBTUS." : "IL REMPLIT PILE LE GRAND CARRÉ : ¶ UN ANGLE DROIT" + (W ? ", ¶ NI AIGU, NI OBTUS." : ".");
    if (!nd.mute) return c === "a" ? v + " : MOINS QUE 90°." + isA : v + " : PLUS QUE 90°." + isO;
    if (c === "a") return (st.long === k ? "SES RAILS SONT LONGS, MAIS ¶ IL TIENT DANS LE GRAND CARRÉ." + isA : (t === "d" ? "IL NE REMPLIT PAS LE GRAND CARRÉ" : "IL TIENT DANS LE GRAND CARRÉ") + " : ¶ MOINS QU'UN ANGLE DROIT." + isA);
    return "IL DÉPASSE DU GRAND CARRÉ : ¶ PLUS QU'UN ANGLE DROIT." + isO;
  }
  function agGo() {
    const I = P.ag, nd = P.nodes[I.n], st = cur(), m = S5(); P.idle = 0;
    if (I.sel == null) { P.msg = { s: "TOUCHE D'ABORD UN ANGLE.", col: C.wht }; return; }
    const k = I.sel, s = nd.sec[k], c = agCls(s.val), num = !nd.mute, v = s.val + "°"; I.sel = null; I.give = null; I.show = nd.tord ? null : k; if (!I.coin) I.st = 0;
    if (c === I.t) { s.ag = c; I.got++; SND.clack(); if (!m.gh) { m.gh = true; save(); } const rest = I.want.length - I.got; jlog("aigu ou obtus : trouvé", { plan: st.id, sorte: agNm(c), valeur: s.val, reste: rest });
      if (!rest) return agEnd(false);
      P.msg = { s: (num ? "OUI : " + v + (c === "a" ? ", MOINS QUE 90°." : c === "o" ? ", PLUS QUE 90°." : ".") : c === "a" ? "OUI : IL TIENT DANS LE GRAND CARRÉ." : c === "o" ? "OUI : IL DÉPASSE DU GRAND CARRÉ." : "OUI : IL REMPLIT PILE LE GRAND CARRÉ.") + " ¶ ENCORE " + rest + ".", col: C.grn }; return; }
    I.miss++; nd.miss++; SND.no(); const why = agWhy(nd, k, c, I.t, st); jlog("aigu ou obtus : raté", { plan: st.id, cherche: agNm(I.t), touché: agNm(c), valeur: s.val, ratés: I.miss });
    if (I.miss >= 3) {   /* (jamais bloqué : au 3e raté, son pourquoi d'abord, puis ceux qui restent s'allument, le grand carré posé dessus) */
      P.msg = null; P.wait = { s: why, col: C.ora, t: 0, then: () => { const rest = I.want.filter(j => !nd.sec[j].ag), nm = I.t === "d" ? "LES ANGLES DROITS" : agW() ? (I.t === "a" ? "LES AIGUS" : "LES OBTUS") : I.t === "a" ? "LES PLUS PETITS" : "LES PLUS GRANDS"; rest.forEach(j => { nd.sec[j].ag = I.t; }); I.got = I.want.length; I.show = null; I.give = nd.tord ? null : rest; SND.tick();
        P.wait = { s: "CE N'EST PAS GRAVE. ¶ " + nm + " S'ALLUMENT : ¶ " + (num ? (I.t === "a" ? "MOINS DE 90°." : I.t === "o" ? "PLUS DE 90°." : "PILE 90°.") : I.t === "a" ? "ILS TIENNENT DANS LE GRAND CARRÉ." : I.t === "o" ? "ILS DÉPASSENT DU GRAND CARRÉ." : "ILS REMPLISSENT PILE LE GRAND CARRÉ."), col: C.yel, t: 0, ov: nd.tord ? null : rest, then: () => agEnd(true) }; } }; return; }
    P.msg = { s: why, col: C.ora }; if (I.miss === 2 && I.tool && !I.coin) I.coin = true;   /* (2e raté à l'œil : le grand carré revient tout seul, sur chaque angle touché) */
  }
  function agEnd(given) {   // tous ceux de cette sorte sont trouvés : la sorte suivante, ou la fin du moment (et sa case, s'il n'y a eu aucune erreur)
    const I = P.ag, nd = P.nodes[I.n], st = cur(), m = S5(), last = I.i + 1 >= st.sort.length, n = I.want.length;
    const s = I.t === "d" ? (n > 1 ? "OUI : LES " + n + " ANGLES DROITS." : "OUI : LE SEUL ANGLE DROIT.") : agW() ? (n > 1 ? "OUI : LES " + n + " " + (I.t === "a" ? "AIGUS" : "OBTUS") + "." : "OUI : LE SEUL " + (I.t === "a" ? "AIGU" : "OBTUS") + " ICI.") : I.t === "a" ? "OUI : " + (n > 1 ? "CEUX-LÀ TIENNENT" : "LUI SEUL TIENT") + " DANS LE GRAND CARRÉ." : "OUI : " + (n > 1 ? "CEUX-LÀ DÉPASSENT" : "LUI SEUL DÉPASSE") + " DU GRAND CARRÉ.";
    const fin = () => { if (!last) return agStart(I.i + 1); I.done = true; I.sel = null; I.show = null; I.give = null; done(); };
    if (last) { if (!nd.done) { nd.done = true; P.crew++; } if (nd.miss === 0 && st.gcase && (m.gc || 0) < 3) { m.gc = (m.gc || 0) + 1; if (m.gc >= 3) P.gwon = true; jlog("case gagnée", { etape: "aigu ou obtus", cases: m.gc }); } save(); }
    P.msg = null; if (given) return fin(); SND.win(); P.wait = { s, col: C.grn, t: 0, then: fin };
  }
  function agPad(U) {   // le bouton qui dit ce qu'on affirme ; à l'œil, le bouton au carré ressort (ou range) le grand carré : il ne coûte rien
    const I = P.ag, [x, y, w, h] = U.go, tb = I.tool ? 58 : 0, bx = x + (tb ? tb + 6 : 0), bw = w - (tb ? tb + 6 : 0), L = agBtn(), lab = tw(L[0], 18, 900) <= bw - 20 ? L[0] : L[1];
    if (tb) { rr(x, y, tb, h, 14); ctx.fillStyle = C.bg2; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = I.coin ? C.yel : C.dim; ctx.stroke(); const cx = x + tb / 2, cy = y + h / 2, q = 12; ctx.save(); ctx.strokeStyle = I.coin ? C.yel : C.wht; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.strokeRect(cx - q, cy - q, 2 * q, 2 * q); ctx.lineWidth = 2; ctx.strokeRect(cx - q, cy + q - 9, 9, 9); ctx.restore(); flash("p:aide", x, y, tb, h); hit("p:aide", x, y, tb, h); HITS[HITS.length - 1].btn = true; }
    btn("p:go", lab, bx, y, bw, h, I.sel == null ? { size: 22, fill: C.bg2, col: C.wht, bd: C.dim } : { size: 22 });
  }
  /* ---------- 0.35 : MESURER UN ANGLE (le rapporteur). Aucun nombre sur le plan : on touche un angle, le rapporteur se pose dessus (son centre sur le point, sa ligne du 0 sur un rail),
     et le nombre lu s'écrit au pavé (il se fabrique, il ne se choisit pas). Le rapporteur : un demi-disque de rayon RAPR, des traits de 5 en 5, des nombres de 30 en 30 sur 2 rangées
     (dehors : le 0 est au bout « th » de la ligne ; dedans : le 0 est à l'autre bout). side = 1 : la ligne du 0 est sur le 2e rail de l'angle (a0 + w), la bonne rangée est celle du dehors ;
     side = 0 : sur le 1er rail (a0), la bonne rangée est celle du dedans. Un moment peut limiter les mesures (rap: 1) : le reste se calcule. ---------- */
  const RAPR = 108, rapSet = v => () => { const m = S5(); if ((m.mr || 0) < v) { m.mr = v; save(); } }, rapRows = () => { if (P.rp && P.rp.rows < 2) { P.rp.rows = 2; P.rp.rt = 0; } };
  const RBOX = [-125, -125, 125, 125];
  function angPlan(v, d0, rs) {   /* un seul angle : un point, 2 demi-rails ; le grand angle de l'autre côté est hors jeu (out) et ne se dessine pas (hid) */
    const pl = starPlan([v, 360 - v], null, [], { d0 }), q = pl.nodes[0].sec; q[0].rs = rs; q[1].hid = true; q[1].out = true; q[1].lx = q[1].ly = 9999; pl.box = RBOX.slice(); return pl; }
  function rapStar(tv, d0, rs) { const pl = starPlan(tv, null, [], { d0 }); if (rs) pl.nodes[0].sec.forEach((q, i) => { q.rs = rs[i]; }); pl.box = RBOX.slice(); return pl; }
  function rapX(d1, d2) { const pl = stars([[0, 0, [[d1, d1], [d2, d2]], []]]); pl.box = RBOX.slice(); return pl; }
  function rapRand() {   /* au hasard : un seul angle (de 5 en 5), un croisement avec une seule mesure, ou 3 rails avec 2 mesures (le 3e angle se calcule ; il peut dépasser 180°) */
    const r = Math.random(), d0 = 15 * Math.floor(Math.random() * 24), v5 = (a, b) => a + 5 * Math.floor(Math.random() * ((b - a) / 5 + 1));
    if (r < 0.4) { let v = v5(25, 155); if (v === 90) v = 95; return { pl: angPlan(v, d0, Math.random() < 0.5 ? 1 : 0), rap: 9 }; }
    if (r < 0.7) { let a = v5(40, 140); if (a === 90) a = 85; const d = 5 * Math.floor(Math.random() * 12); return { pl: rapX(d, d + a), rap: 1 }; }
    let a = 0, b = 0, c = 0; for (let g = 0; g < 300; g++) { a = v5(40, 150); b = v5(40, 150); c = 360 - a - b; if (c >= 60 && c <= 220 && c !== a && c !== b && a !== b && !(c > 165 && c < 195)) break; a = 0; }
    if (!a) { a = 70; b = 95; c = 195; } return { pl: rapStar([c, a, b], d0, null), rap: 2 };
  }
  function rapMk() { const r = rapRand(); this.rap = r.rap; return r.pl; }   /* (un moment au hasard range son nombre de mesures dans le moment : une fonction ordinaire, pas une flèche) */
  const RAP = () => [
    { id: "rp1", mk: () => angPlan(60, -60, 1), free: true, rap: 9, rows: 1, hello: ["ICI, AUCUN NOMBRE. ¶ POUR SAVOIR, ON MESURE.", "TOUCHE L'ANGLE : ¶ UN RAPPORTEUR SE POSE DESSUS."],
      end: [["OUI, 60° : ¶ TU AS MESURÉ UN ANGLE.", null, "v"], ["LE RAPPORTEUR : ¶ SON CENTRE SUR LE POINT.", rapSet(1), "c"], ["SON 0 SUR UN RAIL.", null, "z"], ["ET L'AUTRE RAIL ¶ MONTRE LE NOMBRE.", null, "v"]] },
    { id: "rp2", mk: () => rapStar([130, 80, 150], -130, [1, 1, 1]), free: true, rap: 9, rows: 1, onc: "ENTRE 2 NOMBRES ? ¶ UN GRAND TRAIT : ¶ 10° DE PLUS.", hello: ["3 ANGLES À MESURER."], end: [["ENTRE 2 NOMBRES, ¶ ON COMPTE LES TRAITS : ¶ 10° PAR GRAND TRAIT.", null, "v"]] },   /* (la consigne des traits vient quand le rapporteur est posé : on la lit en regardant les traits) */
    { id: "rp3", mk: () => angPlan(40, 180, 0), free: true, rap: 9, rows: 1, onc: "MESURE CET ANGLE : ¶ ÉCRIS SON NOMBRE.", hello: ["UN AUTRE ANGLE. ¶ MESURE-LE."],   /* (ici la consigne ne dit pas « l'autre rail montre le nombre » : ce serait pousser dans le piège) */
     
      end: [["ICI, LE RAIL ÉTAIT ¶ SUR LE 180, ¶ PAS SUR LE 0.", null, "b"], ["ALORS LE RAPPORTEUR A ¶ UNE 2e RANGÉE DE NOMBRES.", rapRows, "r"], ["ELLE PART À L'ENVERS : ¶ SON 0 EST SUR LE RAIL.", null, "z"], ["TOUJOURS PARTIR DU 0 ¶ QUI EST SUR UN RAIL.", rapSet(2), "z"]] },
    { id: "rp4", mk: () => rapStar([70, 140, 150], -70, [0, 1, 0]), free: true, rap: 9, hello: ["2 RANGÉES, MAINTENANT. ¶ CHERCHE LE 0 SUR UN RAIL, ¶ PUIS SUIS SA RANGÉE."], end: [[agW() ? "UN DOUTE ENTRE 2 NOMBRES ? ¶ AIGU : LE PLUS PETIT. ¶ OBTUS : LE PLUS GRAND." : "UN DOUTE ENTRE 2 NOMBRES ? ¶ ANGLE POINTU : LE PLUS PETIT. ¶ ANGLE LARGE : LE PLUS GRAND.", null, "w"]] },
    { id: "rp5", mk: () => rapStar([90, 125, 145], -90, null), free: true, rap: 9, hello: ["LES PETITS TRAITS : ¶ 5° DE PLUS."], end: [["90° : LES 2 RANGÉES ¶ DISENT LE MÊME NOMBRE.", null, "9"]] },
    { id: "rp6", mk: () => rapX(20, 80), free: true, rap: 1, hello: ["UN CROISEMENT, AUCUN NOMBRE.", "ICI, UNE SEULE MESURE. ¶ ENSUITE, TU CALCULES."], end: ["UNE MESURE, 3 CALCULS. ¶ MESURER PEU, ¶ CALCULER LE RESTE."] },
    { id: "rp7", mk: () => rapStar([200, 70, 90], 100, null), free: true, rap: 2, hello: ["3 RAILS, 2 MESURES."], end: ["UN ANGLE TROP GRAND ? ¶ MESURE LES AUTRES : ¶ 360° MOINS EUX."] },
    { id: "rp8", mk: rapMk, free: true, mcase: true, hello: ["SANS AIDE, MAINTENANT. ¶ UN POINT SANS ERREUR : ¶ UNE CASE."] },
    { id: "rp9", mk: rapMk, free: true, mcase: true }, { id: "rp10", mk: rapMk, free: true, mcase: true }, { id: "rp11", mk: rapMk, free: true, mcase: true },
  ];
  function rapSel(n, k) {   /* un angle est choisi : s'il reste une mesure, le rapporteur se pose dessus */
    const I = P.rp, q = P.nodes[n].sec[k]; I.help = false; I.on = null; if (I.left <= 0) return;
    if (q.w >= 180) { P.msg = { s: "PLUS GRAND QU'UN DEMI-TOUR : ¶ LE RAPPORTEUR S'ARRÊTE À 180°.", c: "TROP GRAND : ¶ LE RAPPORTEUR ¶ S'ARRÊTE À 180°.", col: C.wht }; return jlog("rapporteur : angle trop grand touché", { valeur: q.val }); }
    if (q.rs == null) q.rs = Math.random() < 0.5 ? 1 : 0; I.on = { n, k, side: q.rs, t: 0 }; jlog("rapporteur posé", { valeur: q.val, le_0_est: q.rs ? "rangée du dehors" : "rangée du dedans", rangées: I.rows });
  }
  function rapLit(n, k) {   /* un angle vient de s'allumer dans un moment à rapporteur : s'il a été mesuré, une mesure de moins ; quand il n'en reste plus, le rapporteur se range */
    const I = P.rp, q = P.nodes[n].sec[k], m = S5(); if (!(I.on && I.on.n === n && I.on.k === k)) { I.on = null; return; }
    q.mes = true; I.left--; I.used++; I.help = false; if (!m.mh) { m.mh = true; save(); } const rest = left(), fin = rest > 0 && I.left <= 0;
    jlog("rapporteur : angle mesuré", { valeur: q.val, ratés: q.miss, mesures_qui_restent: I.lim ? I.left : "autant qu'on veut" });
    P.msg = { s: "OUI : " + q.val + "°." + (fin ? " ¶ LE RAPPORTEUR EST RANGÉ : ¶ CALCULE " + (rest > 1 ? "LES " + rest + " AUTRES." : "LE DERNIER.") : rest > 0 ? " ¶ ENCORE " + rest + "." : ""), c: fin ? "OUI : " + q.val + "°. ¶ RAPPORTEUR RANGÉ : ¶ CALCULE " + (rest > 1 ? "LES AUTRES." : "LE DERNIER.") : null, col: C.grn };
    if (fin) I.on = null;
  }
  function rapMiss(v) {   /* un nombre mal lu : le pourquoi (la mauvaise rangée, un trait de trop), puis l'aide qui se voit (le chemin jaune depuis le 0), puis la réponse */
    const st = cur(), I = P.rp, nd = P.nodes[P.sel.n], q = nd.sec[P.sel.k], val = q.val, W = agW(), L = Math.floor(val / 30) * 30, g = Math.floor((val - L) / 10), p5 = (val - L) % 10 === 5; q.miss++; nd.miss++; SND.no(); P.typed = ""; P.idle = 0;
    const cnt = val === L ? "LE RAIL PASSE PILE ¶ SUR UN NOMBRE." : "APRÈS LE " + L + " : " + (g ? "¶ " + g + " GRAND" + (g > 1 ? "S" : "") + " TRAIT" + (g > 1 ? "S" : "") + " " : "") + (p5 ? "¶ " + (g ? "ET " : "") + "1 PETIT TRAIT." : "DE PLUS."), born = q.miss >= 2 && I.rows === 1 && !I.on.side, NEW = "UNE 2e RANGÉE : ¶ ELLE PART DU 0 ¶ QUI EST SUR LE RAIL.";
    if (born) rapRows();
    let t, c = null;
    if (v === 180 - val && val !== 90) { t = born ? NEW : v + "° ? " + (val < 90 ? (W ? "IL EST AIGU : ¶ MOINS DE 90°." : "TROP GRAND : ¶ CET ANGLE EST POINTU.") : W ? "IL EST OBTUS : ¶ PLUS DE 90°." : "TROP PETIT : ¶ CET ANGLE EST LARGE.") + (I.rows === 1 ? " ¶ OÙ EST LE 0 ?" : " ¶ PARS DU 0 SUR LE RAIL."); if (!born && I.rows === 2) c = v + "° ? " + (val < 90 ? (W ? "IL EST AIGU." : "TROP GRAND.") : W ? "IL EST OBTUS." : "TROP PETIT.") + " ¶ CHERCHE LE 0 ¶ SUR UN RAIL."; }
    else if (q.miss === 1) { if (Math.abs(v - val) <= 15) t = "PRESQUE. ¶ UN GRAND TRAIT : 10°." + (val % 10 ? " ¶ UN PETIT TRAIT : 5°." : ""); else if (I.rows === 1) t = "LIS LE NOMBRE ¶ SOUS L'AUTRE RAIL."; else { t = "PARS DU 0 SUR LE RAIL, ¶ SUIS SA RANGÉE ¶ JUSQU'À L'AUTRE RAIL."; c = "LE 0 SUR UN RAIL : ¶ SUIS SA RANGÉE ¶ JUSQU'À L'AUTRE."; } }
    else t = born ? NEW : cnt;
    if (q.miss >= 2) I.help = true;
    let msg = { s: t, c, col: C.ora };
    if (q.miss >= 3) { q.given = true; P.typed = String(val); msg = { s: "CE N'EST PAS GRAVE. ¶ LE RAIL PASSE AU " + val + (I.rows === 2 ? " ¶ DE LA RANGÉE DU 0." : "."), col: C.yel }; jlog("réponse donnée (3e raté)", { plan: st.id }); }
    jlog("raté (mesure)", { plan: st.id, attendu: val, reponse: v, dit: msg.s }); P.msg = msg;
  }
  /* ---------- 0.36 : TRACER UN ANGLE (C4, la fin) : le nombre est donné, le rapporteur est posé ; le joueur amène l'autre rail sous le bon trait, puis dit « C'EST TRACÉ » ---------- */
  function consPlan(tgt, start, B, side) { const pl = angPlan(start, side ? B - start : B, side), q = pl.nodes[0].sec; q[0].val = tgt; q[1].val = 360 - tgt; pl.cs = { tgt, cur: start, B, side }; return pl; }   /* (B : le sens du rail qui ne bouge pas, celui du 0 ; val = le nombre demandé, w = ce qui est tracé pour l'instant) */
  function csSet(c) {   /* l'angle tracé vaut c : le rail qui bouge, le secteur et son voisin caché suivent */
    const I = P.cs, nd = P.nodes[0], q = nd.sec, a0 = I.side ? I.B - c : I.B, nm = v => ((v % 360) + 360) % 360, bis = a0 + c / 2, r = rho(Math.max(c, 20)); I.cur = c;
    nd.L[0].d = nd.L[0].t = a0; nd.L[1].d = nd.L[1].t = a0 + c;
    Object.assign(q[0], { a0: nm(a0), w: c, bis, r, lx: r * Math.cos(rad(bis)), ly: r * Math.sin(rad(bis)), tx: 30 * Math.cos(rad(bis)), ty: 30 * Math.sin(rad(bis)) }); Object.assign(q[1], { a0: nm(a0 + c), w: 360 - c, bis: a0 + c + (360 - c) / 2 });
  }
  function csAim(p) {   /* le doigt (ou la souris) : le rail qui bouge pointe vers lui, de trait en trait (5°), du 5 au 180 de la rangée du 0 */
    const I = P.cs; if (!I || I.done || I.given || I.an) return; const w = W2(p), nd = P.nodes[0]; if (Math.hypot(w[0] - nd.x, w[1] - nd.y) < 14) return;
    let c = deg(Math.atan2(w[1] - nd.y, w[0] - nd.x)); c = I.side ? I.B - c : c - I.B; c = ((c % 360) + 360) % 360; if (c > 270) c = 5; else if (c > 180) c = 180; c = clamp(5 * Math.round(c / 5), 5, 180);
    if (c !== I.cur) { csSet(c); SND.tick(); } if (!I.moved) jlog("tracer : le rail est pris", { demandé: I.tgt }); I.moved = true; P.idle = 0;
  }
  function csKey(k) {   /* les flèches : haut et bas = plus ou moins 5° ; gauche et droite = le bout du rail part de ce côté-là de l'écran */
    const I = P.cs, d = rad(I.side ? I.B - I.cur : I.B + I.cur), sx = (I.side ? 1 : -1) * Math.sin(d), gx = Math.abs(sx) < 0.05 ? 1 : Math.sign(sx), dir = k === "ArrowUp" ? 1 : k === "ArrowDown" ? -1 : k === "ArrowRight" ? gx : -gx, c = clamp(I.cur + 5 * dir, 5, 180); if (c !== I.cur) { csSet(c); SND.tick(); } I.moved = true; P.idle = 0; }
  function csGo() {   /* « C'EST TRACÉ » : le bon trait allume l'angle ; sinon le pourquoi (où était le rail), puis la rangée à suivre, puis le rail y va tout seul */
    const I = P.cs, st = cur(), nd = P.nodes[0], q = nd.sec[0], t = I.tgt, v = I.cur; if (I.an) return;
    if (!I.moved && !I.given) { P.msg = { s: "GLISSE D'ABORD ¶ LE RAIL SOUS ¶ LE BON TRAIT.", col: C.wht }; SND.tick(); return; }
    if (v === t) { I.done = true; I.ghost = null; P.rp.help = false; if (I.given) q.given = true; P.sel = { n: 0, k: 0 }; P.typed = String(t); jlog("angle tracé", { plan: st.id, demandé: t, ratés: q.miss, donné: I.given ? "oui" : "non" }); return light(); }
    if (I.ghost === v) return SND.tick();   /* (rien n'a bougé depuis le dernier raté : pas un raté de plus) */
    q.miss++; nd.miss++; SND.no(); P.idle = 0; I.ghost = v;
    const L = Math.floor(t / 30) * 30, g = Math.floor((t - L) / 10), p5 = (t - L) % 10 === 5, gt = g + " GRAND" + (g > 1 ? "S" : "") + " TRAIT" + (g > 1 ? "S" : "");
    const cnt = t === L ? "SUIS LA RANGÉE DU 0 ¶ JUSQU'AU " + t + "." : "APRÈS LE " + L + " : ¶ " + (g ? gt + (p5 ? " ¶ ET 1 PETIT TRAIT." : ".") : "1 PETIT TRAIT.");
    let msg;
    if (q.miss >= 3) { I.given = true; I.ghost = null; I.an = { a: v, t: 0 }; P.rp.help = true; msg = { s: "CE N'EST PAS GRAVE. ¶ REGARDE LE RAIL.", col: C.yel }; jlog("réponse donnée (3e raté)", { plan: st.id }); }
    else if (q.miss === 2) { P.rp.help = true; msg = { s: cnt, col: C.ora }; }
    else if (P.rp.rows === 2 && v === 180 - t) msg = { s: "LÀ, C'ÉTAIT " + v + "° : ¶ L'AUTRE RANGÉE. ¶ PARS DU 0 SUR LE RAIL.", c: "LÀ : " + v + "°. ¶ L'AUTRE RANGÉE. ¶ PARS DU 0 DU RAIL.", col: C.ora };
    else if (Math.abs(v - t) <= 15) msg = { s: "PRESQUE : LÀ, " + v + "°. ¶ UN GRAND TRAIT : 10°." + (t % 10 ? " ¶ UN PETIT TRAIT : 5°." : ""), col: C.ora };
    else msg = { s: "LÀ, C'ÉTAIT " + v + "°. ¶ POUR " + t + "°, ¶ " + (v < t ? "VA PLUS LOIN DU 0." : "REVIENS VERS LE 0."), col: C.ora };
    jlog("raté (tracer)", { plan: st.id, demandé: t, tracé: v, dit: msg.s }); P.msg = msg;
  }
  const csSq = () => { const q = P.nodes[0].sec[0]; q.sq = true; KNOWN.add("carre"); };   /* (90° tracé : son petit carré se pose) */
  function consRand() { const v5 = (a, b) => a + 5 * Math.floor(Math.random() * ((b - a) / 5 + 1)); let t = v5(20, 170); if (t === 90) t = 85; let c = 0; for (let g = 0; g < 200; g++) { c = v5(20, 170); if (Math.abs(c - t) >= 25 && c !== 180 - t) break; c = 0; } if (!c) c = t > 90 ? t - 60 : t + 60; return consPlan(t, c, 15 * Math.floor(Math.random() * 24), Math.random() < 0.5 ? 1 : 0); }
  const CONS = () => [
    { id: "cs1", mk: () => consPlan(60, 20, 0, 1), free: true, rap: 9, rows: 1, hello: ["ICI, LE NOMBRE ¶ EST DONNÉ : 60°.", "À TOI DE TRACER L'ANGLE. ¶ GLISSE LE RAIL."], end: [["OUI : 60°. ¶ TU AS TRACÉ ¶ UN ANGLE.", null, "v"], ["LE 0 SUR UN RAIL, ¶ L'AUTRE RAIL ¶ SOUS LE NOMBRE.", null, "z"]] },
    { id: "cs2", mk: () => consPlan(130, 50, 0, 1), free: true, rap: 9, rows: 1, hello: ["PAS DE 130 ÉCRIT : ¶ COMPTE LES TRAITS."], end: [["APRÈS LE 120 : ¶ 1 GRAND TRAIT, ¶ 10° DE PLUS.", null, "v"]] },
    { id: "cs3", mk: () => consPlan(40, 100, 180, 0), free: true, rap: 9, hello: ["2 RANGÉES. ¶ OÙ EST LE 0 ¶ DU RAIL ?"], end: [["ICI, LE 0 DU RAIL ¶ ÉTAIT À GAUCHE : ¶ ON SUIT SA RANGÉE.", null, "z"], [agW() ? "POUR VÉRIFIER : ¶ 40°, C'EST AIGU. ¶ L'ANGLE AUSSI." : "POUR VÉRIFIER : ¶ 40°, C'EST POINTU. ¶ L'ANGLE AUSSI.", null, "v"]] },   /* (le réflexe de contrôle : le nombre dit pointu ou large, le dessin doit dire pareil) */
    { id: "cs4", mk: () => consPlan(75, 150, 30, 1), free: true, rap: 9, hello: ["UN PETIT TRAIT, ¶ C'EST 5°."], end: [["75° : APRÈS LE 60, ¶ 1 GRAND TRAIT ¶ ET 1 PETIT TRAIT.", null, "v"]] },
    { id: "cs5", mk: () => consPlan(90, 35, 200, 0), free: true, rap: 9, hello: ["ET 90° ?"], end: [["90° : ANGLE DROIT. ¶ IL A SON ¶ PETIT CARRÉ.", csSq]] },
    { id: "cs6", mk: () => consPlan(180, 70, 0, 1), free: true, rap: 9, hello: ["ET 180° ?"], end: ["180° : UNE LIGNE DROITE. ¶ LES 2 RAILS ¶ N'EN FONT QU'UN."] },
    { id: "cs7", mk: () => consPlan(145, 40, 0, 0), free: true, rap: 9, hello: ["LE RAPPORTEUR ¶ PEUT ÊTRE ¶ À L'ENVERS."], end: [["RIEN NE CHANGE : ¶ LE 0 SUR UN RAIL, ¶ PUIS SA RANGÉE.", null, "z"], [agW() ? "ET ON VÉRIFIE : ¶ 145°, C'EST OBTUS. ¶ L'ANGLE AUSSI." : "ET ON VÉRIFIE : ¶ 145°, C'EST LARGE. ¶ L'ANGLE AUSSI.", null, "v"]] },
    { id: "cs8", mk: consRand, free: true, rap: 9, ccase: true, hello: ["SANS AIDE, MAINTENANT. ¶ DU PREMIER COUP : ¶ UNE CASE."] },
    { id: "cs9", mk: consRand, free: true, rap: 9, ccase: true }, { id: "cs10", mk: consRand, free: true, rap: 9, ccase: true }, { id: "cs11", mk: consRand, free: true, rap: 9, ccase: true },
  ];
  P.essaiMots = () => {   /* (pour les robots : un tirage au hasard des mots du cahier, et ce qu'il demande) */
    const r = moRand(), sv = [P.nodes, P.lines, P.box]; P.nodes = r.pl.nodes; P.lines = r.pl.lines; P.box = r.pl.box; const q = r.mt[0], ref = q.ref || [], want = moWant(q), b = r.pl.box, keys = []; P.nodes.forEach((nd, n) => nd.sec.forEach((s, k) => { if (!s.hid) keys.push(n + "," + k); }));
    const out = { kind: q.kind, nw: want.length, ref, par: moPar(), vref: ref.length ? P.nodes[ref[0][0]].sec[ref[0][1]].val : 0, piege: q.kind === "sec" ? P.lines.some(l => l.par) : keys.some(k => !want.includes(k) && !(ref.length === 1 && ref[0][0] + "," + ref[0][1] === k)), dedans: P.nodes.every(nd => nd.x - 60 >= b[0] && nd.x + 60 <= b[2] && nd.y - 60 >= b[1] && nd.y + 60 <= b[3]), n: P.nodes.length };
    [P.nodes, P.lines, P.box] = sv; return out; };
  P.essaiCons = () => consRand().cs;   /* (pour les robots : un tirage au hasard) */
  /* ---------- 0.37 : LES MOTS DU CAHIER (étape 20 du tableau) ----------
     Les mots que le cahier attend et que le jeu ne disait pas encore : CÔTÉ, ADJACENTS (avec ses 2 faux cas : pas le même sommet, l'un dans l'autre),
     COMPLÉMENTAIRES (90° à eux 2, pas besoin de se toucher), SÉCANTE, « ONT LA MÊME MESURE ». Le geste est celui du tri (0.34) : on touche, puis on appuie sur le bouton
     qui dit ce qu'on affirme ; jamais oui / non. Un angle jaune sert de repère (st.mt = [{ kind, ref }]) : adj = les angles adjacents au jaune ; comp / supp = ceux qui font
     90° / 180° avec lui (les nombres sont là : on calcule) ; meme = ceux qui ont la même mesure (aucun nombre : les règles) ; sec = les rails qui coupent les 2 roses.
     Sauvegarde : wv (vu), wr (les mots présentés : 1 adjacents, 2 complémentaires, 4 sécante, 8 même mesure), wc (cases). */
  const moHas = b => !!((S5().wr || 0) & b), moSet = b => () => { const m = S5(); if (!((m.wr || 0) & b)) { m.wr = (m.wr || 0) | b; save(); } }, moFx = (fx, v, hi) => () => { P.mtFx = fx; P.mtShow = v || null; P.mtHi = hi || null; };   /* (une phrase peut éclairer les côtés ou le sommet du jaune (fx), montrer un angle refusé (v, pointillés orange) ou cercler de blanc l'angle dont elle parle (hi)) */
  const MBOX = [-130, -125, 130, 125], moK = (n, k) => n + "," + k, moN = key => key.split(",").map(Number), moRv = () => { const r = P.mt.ref[0]; return r ? P.nodes[r[0]].sec[r[1]].val : 0; };
  const moIsRef = (n, k) => { if (!P.mtm || P.mode !== "play") return false; const st = cur(), q = st && st.mt ? st.mt[P.mt ? P.mt.i : 0] : null; return !!q && (q.ref || []).some(r => r[0] === n && r[1] === k); };
  function moMute(pl, hide) { pl.nodes.forEach(nd => { nd.mute = true; nd.sec.forEach(s => { s.g = true; if (hide) { s.hid = true; s.lx = s.ly = 9999; } }); }); pl.box = MBOX.slice(); return pl; }   /* (aucun nombre : rien à calculer, rien à allumer ; hide : aucun angle non plus, on ne regarde que les rails) */
  const moCross = (d, a) => moMute(stars([[0, 0, [[d, d], [d + a, d + a]], [], 104]]));
  const moTwo = (d1, d2) => moMute(rails([[0, 0, 0, 0], [-58, 0, d1, d1], [58, 0, d2, d2]], [], { skip: [[1, 2]] }));   /* 2 sommets sur le même rail */
  function moFan(tv, d0, num) {   /* un éventail : des angles côte à côte d'un seul côté du point ; le reste du tour est hors jeu */
    const rest = 360 - tv.reduce((a, b) => a + b, 0), pl = starPlan(tv.concat(rest), null, tv.map((v, i) => i).concat(tv.length), num ? { d0, len: 104 } : { d0, mute: true }), q = pl.nodes[0].sec[tv.length];
    q.hid = true; q.out = true; q.lx = q.ly = 9999; pl.box = [-130, -150, 130, 100]; return pl; }
  function moPair(a, b) {   /* 2 croisements séparés, tous leurs nombres : a et 180 − a, b et 180 − b ; les angles aigus en bas et en haut (0 et 2) */
    const X = (x, v) => [x, 0, [[90 - v / 2, 90 - v / 2], [90 + v / 2, 90 + v / 2]], [0, 1, 2, 3], 70], pl = stars([X(-76, a), X(76, b)]); pl.box = [-150, -125, 150, 125]; return pl; }
  const moRails = (d, a, dd, par) => rails([[0, -50, d, d, par ? 1 : 0], [0, 50, d + dd, d + dd, par ? 1 : 0], [0, 0, d + a, d + a]], [], dd ? { skip: [[0, 1]] } : {});   /* 2 rails (dd = 0 : parallèles) et un 3e qui les coupe : le croisement 0 en haut, le 1 en bas */
  function moRand() {   // au hasard : un des mots, sur une figure neuve
    const pick = a => a[Math.floor(Math.random() * a.length)], r = Math.random();
    if (r < 0.2) return { pl: moCross(pick([0, 10, 20, 150, 165]), pick([60, 70, 80, 100, 110])), mt: [{ kind: "adj", ref: [[0, pick([0, 1, 2, 3])]] }] };
    if (r < 0.35) return { pl: moTwo(pick([65, 70, 75]), pick([105, 110, 115])), mt: [{ kind: "adj", ref: [[pick([0, 1]), pick([0, 1, 2, 3])]] }] };
    if (r < 0.5) return { pl: moFan(pick([[50, 60, 70], [40, 65, 55], [45, 50, 60], [60, 40, 50]]), 180), mt: [{ kind: "adj", ref: pick([[[0, 0]], [[0, 2]], [[0, 0], [0, 1]], [[0, 1], [0, 2]]]) }] };   /* (jamais l'angle du milieu seul : ses 2 voisins seraient adjacents, aucun piège) */
    if (r < 0.75) { const v = pick([25, 30, 35, 40, 50, 55, 60, 65]); return { pl: moPair(v, 90 - v), mt: [{ kind: pick(["comp", "supp"]), ref: [[pick([0, 1]), pick([0, 2])]] }] }; }
    if (r < 0.9) { const par = Math.random() < 0.6; return { pl: moMute(moRails(pick([0, 8]), pick([65, 70, 75, 105, 110, 115]), par ? 0 : pick([16, 22]), par)), mt: [{ kind: "meme", ref: [[0, pick([0, 1])]] }], hello: par ? null : ["ICI, LES 2 RAILS ¶ NE SONT PAS ¶ PARALLÈLES."] }; }
    const d = pick([0, 10, 170]); return { pl: moMute(Math.random() < 0.5 ? rails([[0, -50, d, d, 1], [0, 50, d, d, 1], [-42, 0, d + 80, d + 80], [42, 0, d + 100, d + 100]], [], { skip: [[2, 3]] }) : moRails(d, pick([60, 75, 110]), 0, true), true), mt: [{ kind: "sec" }] };
  }
  function moMk() { const r = moRand(); this.mt = r.mt; const h = (this.h0 || []).concat(r.hello || []); this.hello = h.length ? h : null; return r.pl; }   /* (une fonction ordinaire, pas une flèche : le moment range ce qu'il demande) */
  const MOTS = () => [
    { id: "mo1", mk: () => moCross(10, 70), free: true, mt: [{ kind: "adj", ref: [[0, 0]] }], hello: [["CET ANGLE JAUNE ¶ A 2 CÔTÉS : ¶ SES 2 RAILS.", moFx("cotes")], ["LÀ OÙ ILS ¶ SE REJOIGNENT : ¶ LE SOMMET.", moFx("sommet")]],
      end: [["LE MÊME SOMMET, ¶ UN CÔTÉ ¶ EN COMMUN :", moFx(null)], ["CE SONT ¶ DES ANGLES ¶ ADJACENTS.", moSet(1)], "TU LES APPELAIS ¶ DES VOISINS."] },
    { id: "mo2", mk: () => moTwo(70, 110), free: true, mt: [{ kind: "adj", ref: [[0, 0]] }], hello: ["2 SOMMETS, ¶ MAINTENANT."],
      end: [["CELUI-LÀ EST SUR ¶ LE MÊME RAIL, ¶ MAIS SON SOMMET ¶ EST AILLEURS.", moFx(null, ["1,1"])], ["ADJACENTS : ¶ TOUJOURS ¶ LE MÊME SOMMET.", moFx(null)]] },
    { id: "mo3", mk: () => moFan([50, 60, 70], 180), free: true, mt: [{ kind: "adj", ref: [[0, 0], [0, 1]] }], hello: ["ICI, LE JAUNE ¶ EST UN ¶ GRAND ANGLE.", "IL CONTIENT ¶ 2 ANGLES ¶ PLUS PETITS."],
      end: [["CES 2-LÀ SONT ¶ DANS LE JAUNE : ¶ PAS ADJACENTS.", moFx(null, ["0,0", "0,1"])], ["ADJACENTS : ¶ CÔTE À CÔTE, ¶ JAMAIS L'UN ¶ DANS L'AUTRE.", moFx(null)]] },
    { id: "mo4", mk: () => moFan([35, 55, 70], 180, true), free: true, mt: [{ kind: "comp", ref: [[0, 0]] }], hello: ["ICI, ¶ CHAQUE ANGLE ¶ A SON NOMBRE."],
      end: [["35° + 55° = 90° : ¶ UN ANGLE DROIT ¶ À EUX 2.", () => { P.mtSq = [0, 0]; }], ["2 ANGLES QUI FONT ¶ 90° ENSEMBLE : ¶ COMPLÉMENTAIRES.", moSet(2)], "ILS COMPLÈTENT ¶ L'ANGLE DROIT."] },
    { id: "mo5", mk: () => moPair(35, 55), free: true, mt: [{ kind: "comp", ref: [[0, 0]] }, { kind: "supp", ref: [[0, 0]] }], hello: ["2 CROISEMENTS, ¶ LOIN L'UN ¶ DE L'AUTRE."],
      end: ["COMPLÉMENTAIRES : ¶ PAS BESOIN ¶ DE SE TOUCHER.", "SEULE LA SOMME ¶ COMPTE.", "COMPLÉMENTAIRES, ¶ C'EST 90°. ¶ SUPPLÉMENTAIRES, ¶ C'EST 180°.", "C VIENT AVANT S, ¶ COMME 90 ¶ AVANT 180."] },
    { id: "mo6", mk: () => moMute(moRails(0, 70, 0, true), true), free: true, mt: [{ kind: "sec" }], hello: ["2 RAILS ROSES : ¶ PARALLÈLES. ¶ ET UN 3e RAIL."],
      end: [["UN RAIL QUI EN ¶ COUPE D'AUTRES : ¶ UNE SÉCANTE.", moSet(4)], "SÉCANTE, COMME ¶ UN SÉCATEUR : ¶ ELLE COUPE."] },
    { id: "mo7", mk: () => moMute(moRails(0, 75, 0, true)), free: true, mt: [{ kind: "meme", ref: [[0, 0]] }], hello: ["2 PARALLÈLES ¶ ET UNE SÉCANTE.", "2 ANGLES ÉGAUX ? ¶ DANS LE CAHIER, ¶ ON ÉCRIT :", ["ILS ONT ¶ LA MÊME MESURE.", moSet(8)]],
      end: [["RAILS PARALLÈLES : ¶ CORRESPONDANTS, ¶ ILS ONT LA ¶ MÊME MESURE.", moFx(null, null, ["1,0"])], ["ALTERNES-INTERNES : ¶ LA MÊME ¶ MESURE AUSSI.", moFx(null, null, ["1,2"])]] },
    { id: "mo8", mk: () => moMute(moRails(0, 75, 18, false)), free: true, mt: [{ kind: "meme", ref: [[0, 0]] }], hello: ["ICI, LES 2 RAILS ¶ NE SONT PAS ¶ PARALLÈLES."],
      end: ["SANS PARALLÈLES, ¶ SEUL L'OPPOSÉ ¶ PAR LE SOMMET ¶ A LA MÊME ¶ MESURE."] },
    { id: "mo9", mk: moMk, free: true, wcase: true, h0: ["SANS AIDE, ¶ MAINTENANT. ¶ SANS ERREUR : ¶ UNE CASE."] },
    { id: "mo10", mk: moMk, free: true, wcase: true }, { id: "mo11", mk: moMk, free: true, wcase: true }, { id: "mo12", mk: moMk, free: true, wcase: true },
  ];
  function moWant(q) {   // ce qu'il faut trouver : des angles (« croisement,angle ») ou des rails (leur numéro)
    const ref = q.ref || [], R = ref.map(r => moK(r[0], r[1])), rv = ref.length ? P.nodes[ref[0][0]].sec[ref[0][1]].val : 0, L = [];
    if (q.kind === "sec") { P.lines.forEach((l, i) => { if (!l.par) L.push("" + i); }); return L; }
    if (q.kind === "adj") { const n = ref[0][0], S = P.nodes[n].sec, m = S.length, ks = ref.map(r => r[1]); [(ks[0] - 1 + m) % m, (ks[ks.length - 1] + 1) % m].forEach(k => { const key = moK(n, k); if (!S[k].hid && !R.includes(key) && !L.includes(key)) L.push(key); }); return L; }
    P.nodes.forEach((nd, n) => nd.sec.forEach((s, k) => { const key = moK(n, k); if (s.hid || R.includes(key)) return; if (q.kind === "comp" ? s.val + rv === 90 : q.kind === "supp" ? s.val + rv === 180 : s.val === rv) L.push(key); }));
    return L;
  }
  const moKeys = () => { const I = P.mt, L = []; if (I.kind === "sec") P.lines.forEach((l, i) => L.push("" + i)); else { const one = I.ref.length === 1 ? moK(I.ref[0][0], I.ref[0][1]) : null; P.nodes.forEach((nd, n) => nd.sec.forEach((s, k) => { if (!s.hid && moK(n, k) !== one) L.push(moK(n, k)); })); } return L; };
  const moRailPt = i => { const l = P.lines[i], u = [Math.cos(rad(l.d)), Math.sin(rad(l.d))]; let best = null, bd = -1; for (let t = l.e0 + 20; t <= l.e1 - 20; t += 6) { const w = [l.x + u[0] * t, l.y + u[1] * t]; if (w[0] < P.box[0] + 24 || w[0] > P.box[2] - 24 || w[1] < P.box[1] + 24 || w[1] > P.box[3] - 24) continue; const d = Math.min(...P.nodes.map(n => Math.hypot(n.x - w[0], n.y - w[1])), ...P.lines.filter(o => o !== l).map(o => railD(o, w))); if (d > bd) { bd = d; best = w; } } return best; };   /* (pour les robots : un point du rail, loin des croisements et des autres rails) */
  function moStart(i = 0) {
    const st = cur(), q = st.mt[i], old = i && P.mt ? P.mt : null;
    P.mt = { i, kind: q.kind, ref: q.ref || [], want: moWant(q), got: [], miss: old ? old.miss : 0, qm: 0, done: false, sel: null, bad: null, given: false, t: 0 };
    P.sel = null; P.typed = ""; P.msg = null; P.idle = 0; P.mtFx = null; P.mtShow = null; P.mtHi = null;
    jlog("les mots : la question", { plan: st.id, mot: q.kind, combien: P.mt.want.length }); if (!P.mt.want.length) moEnd(true);
  }
  function moCls(key) {   // même mesure : où est cet angle par rapport au jaune
    const [n, k] = moN(key), r = P.mt.ref[0], m = P.nodes[n].sec.length;
    if (n === r[0]) return k === (r[1] + 2) % m ? "face" : "line";
    return k === r[1] ? "corr" : k === (r[1] + 2) % m ? "zed" : "autre";
  }
  const moPar = () => P.lines.filter(l => l.par === 1).length >= 2;
  function moCons() {   /* (des lignes de 16 lettres au plus : la colonne du téléphone couché) */
    const I = P.mt, n = I.want.length - I.got.length, e = " ¶ ENCORE " + n + ".";
    if (I.kind === "sec") return moHas(4) ? (I.want.length > 1 ? "LES SÉCANTES AUX" : "LA SÉCANTE AUX") + " ¶ 2 RAILS ROSES ?" + e : "TOUCHE LE RAIL ¶ QUI COUPE ¶ LES 2 ROSES.";
    if (I.kind === "adj") return (moHas(1) ? "QUI EST ADJACENT ¶ AU JAUNE ?" : "QUI A UN CÔTÉ ¶ EN COMMUN ¶ AVEC LE JAUNE ?") + e;
    if (I.kind === "comp") return (moHas(2) ? "QUI EST ¶ COMPLÉMENTAIRE ¶ DU JAUNE ?" : "QUI FAIT 90° ¶ AVEC LE JAUNE ?") + e;
    if (I.kind === "supp") return "QUI EST ¶ SUPPLÉMENTAIRE ¶ DU JAUNE ?" + e;
    return "QUI A LA MÊME ¶ MESURE QUE ¶ LE JAUNE ?" + e;
  }
  const moBtn = () => { const k = P.mt.kind; return k === "sec" ? (moHas(4) ? ["C'EST UNE SÉCANTE", "SÉCANTE"] : ["IL COUPE LES 2", "IL COUPE"]) : k === "adj" ? (moHas(1) ? ["IL EST ADJACENT", "ADJACENT"] : ["UN CÔTÉ EN COMMUN", "EN COMMUN"]) : k === "comp" ? (moHas(2) ? ["IL EST COMPLÉMENTAIRE", "COMPLÉMENTAIRE"] : ["90° À EUX 2", "90°"]) : k === "supp" ? ["IL EST SUPPLÉMENTAIRE", "SUPPLÉMENTAIRE"] : ["MÊME MESURE", "MÊME MESURE"]; };
  function moTouch(q) {
    const I = P.mt; let key = null; P.idle = 0;
    if (I.kind === "sec") { let b = -1, bd = 28 / Math.max(0.5, P.z || 1); P.lines.forEach((l, i) => { const d = railD(l, q); if (d < bd) { bd = d; b = i; } }); if (b < 0) return; key = "" + b; }
    else { const h = secAt(q); if (!h || P.nodes[h[0]].sec[h[1]].hid) return; key = moK(h[0], h[1]); if (I.ref.length === 1 && moK(I.ref[0][0], I.ref[0][1]) === key) { I.sel = null; I.bad = null; P.msg = { s: "CELUI-LÀ, ¶ C'EST LE JAUNE. ¶ TOUCHES-EN ¶ UN AUTRE.", col: C.wht }; return; } }
    if (I.got.includes(key)) { I.sel = null; P.msg = { s: "CELUI-LÀ EST ¶ DÉJÀ TROUVÉ.", col: C.wht }; return; }
    if (I.sel === key) { I.sel = null; P.msg = null; SND.tick(); return jlog("choix retiré (retouché)"); }   /* (retoucher ce qu'on a choisi le retire, comme partout) */
    I.sel = key; I.bad = null; P.msg = null; SND.tick();
  }
  function moYes(key) {
    const I = P.mt, rv = moRv(); if (I.kind === "sec") return "OUI : IL COUPE ¶ LES 2 ROSES."; if (I.kind === "adj") return "OUI : UN CÔTÉ ¶ EN COMMUN.";
    const [n, k] = moN(key), v = P.nodes[n].sec[k].val; if (I.kind === "comp" || I.kind === "supp") return "OUI : ¶ " + rv + "° + " + v + "° = " + (rv + v) + "°.";
    const c = moCls(key); return c === "face" ? "OUI : OPPOSÉS ¶ PAR LE SOMMET." : c === "corr" ? "OUI : ¶ CORRESPONDANTS." : "OUI : ¶ ALTERNES-INTERNES.";
  }
  function moFinal() {
    const I = P.mt, n = I.want.length, rv = moRv();
    if (I.kind === "sec") return n > 1 ? (moHas(4) ? "OUI : ¶ LES " + n + " SÉCANTES." : "OUI : CHACUN ¶ COUPE ¶ LES 2 ROSES.") : "OUI : IL COUPE ¶ LES 2 ROSES.";
    if (I.kind === "adj") return moHas(1) ? (n > 1 ? "OUI : LES " + n + " ¶ ANGLES ADJACENTS ¶ AU JAUNE." : "OUI : LE SEUL ¶ ANGLE ADJACENT ¶ AU JAUNE.") : n > 1 ? "OUI : LES " + n + " ONT ¶ UN CÔTÉ ¶ EN COMMUN ¶ AVEC LE JAUNE." : "OUI : UN CÔTÉ ¶ EN COMMUN ¶ AVEC LE JAUNE.";
    if (I.kind === "comp" || I.kind === "supp") { const w = moN(I.want[0]), v = P.nodes[w[0]].sec[w[1]].val; return "OUI : ¶ " + rv + "° + " + v + "° = " + (rv + v) + "°" + (n > 1 ? ", ¶ LES " + n + " FOIS." : "."); }
    return n > 1 ? "OUI : LES " + n + " ONT ¶ LA MÊME MESURE ¶ QUE LE JAUNE." : "OUI : LUI SEUL, ¶ L'OPPOSÉ ¶ PAR LE SOMMET.";
  }
  function moWhy(key) {   // le pourquoi d'un refus, lié à ce qui a été touché
    const I = P.mt, rv = moRv(); if (I.kind === "sec") return "UN RAIL ROSE ¶ NE COUPE PAS ¶ L'AUTRE ROSE : ¶ ILS SONT ¶ PARALLÈLES.";
    const [n, k] = moN(key), v = P.nodes[n].sec[k].val;
    if (I.kind === "adj") return n !== I.ref[0][0] ? "IL A UN AUTRE ¶ SOMMET : ¶ PAS ADJACENT." : I.ref.some(r => r[1] === k) ? "IL EST DANS ¶ LE JAUNE : ¶ PAS ADJACENT." : "MÊME SOMMET, ¶ MAIS AUCUN CÔTÉ ¶ EN COMMUN ¶ AVEC LE JAUNE.";
    if (I.kind === "comp") return rv + "° + " + v + "° = " + (rv + v) + "°, ¶ PAS 90°." + (rv + v === 180 ? " ¶ EUX, ILS SONT ¶ SUPPLÉMENTAIRES." : "");
    if (I.kind === "supp") return rv + "° + " + v + "° = " + (rv + v) + "°, ¶ PAS 180°." + (rv + v === 90 && moHas(2) ? " ¶ EUX, ILS SONT ¶ COMPLÉMENTAIRES." : "");
    const c = moCls(key); if (c === "line" || moPar()) return "AVEC LE JAUNE, ¶ IL FAIT 180° : ¶ PAS LA ¶ MÊME MESURE.";
    return c === "corr" ? "CORRESPONDANTS, ¶ OUI. MAIS SANS ¶ PARALLÈLES : ¶ PAS LA ¶ MÊME MESURE." : c === "zed" ? "ALTERNES-INTERNES, ¶ OUI. MAIS SANS ¶ PARALLÈLES : ¶ PAS LA ¶ MÊME MESURE." : "SANS PARALLÈLES, ¶ RIEN NE DIT ¶ QU'ILS ONT ¶ LA MÊME MESURE.";
  }
  const moAll = r => { const k = P.mt.kind, p = r > 1; return k === "sec" ? (p ? "LES RAILS ¶ QUI COUPENT ¶ LES 2 ROSES ¶ S'ALLUMENT." : "LE RAIL ¶ QUI COUPE ¶ LES 2 ROSES ¶ S'ALLUME.") : k === "adj" ? (moHas(1) ? (p ? "LES ADJACENTS ¶ S'ALLUMENT." : "L'ANGLE ADJACENT ¶ S'ALLUME.") : p ? "CEUX QUI ONT ¶ UN CÔTÉ ¶ EN COMMUN ¶ S'ALLUMENT." : "CELUI QUI A ¶ UN CÔTÉ ¶ EN COMMUN ¶ S'ALLUME.") : k === "comp" || k === "supp" ? (p ? "CEUX QUI FONT ¶ " : "CELUI QUI FAIT ¶ ") + (k === "comp" ? 90 : 180) + "° AVEC LUI ¶ S'ALLUME" + (p ? "NT." : ".") : p ? "CEUX QUI ONT ¶ LA MÊME MESURE ¶ S'ALLUMENT." : "CELUI QUI A ¶ LA MÊME MESURE ¶ S'ALLUME."; };   /* (r : combien il en restait) */
  function moGo() {
    const I = P.mt, st = cur(); P.idle = 0;
    if (I.sel == null) { P.msg = { s: I.kind === "sec" ? "TOUCHE D'ABORD ¶ UN RAIL." : "TOUCHE D'ABORD ¶ UN ANGLE.", col: C.wht }; return; }
    const key = I.sel; I.sel = null;
    if (I.want.includes(key)) { I.got.push(key); I.bad = null; SND.clack(); const rest = I.want.length - I.got.length; jlog("les mots : trouvé", { plan: st.id, mot: I.kind, quoi: key, reste: rest }); if (!rest) return moEnd(false); P.msg = { s: moYes(key) + " ¶ ENCORE " + rest + ".", col: C.grn }; return; }
    I.miss++; I.qm++; I.bad = key; SND.no(); const why = moWhy(key); jlog("les mots : raté", { plan: st.id, mot: I.kind, quoi: key, ratés: I.miss });
    if (I.qm >= 3) {   /* (jamais bloqué : au 3e raté de cette question, son pourquoi d'abord, puis ce qui reste s'allume ; I.miss compte tout le moment, pour la case) */
      const all = moAll(I.want.length - I.got.length); P.msg = null; P.wait = { s: why, col: C.ora, t: 0, then: () => { I.got = I.want.slice(); I.bad = null; I.given = true; SND.tick(); P.wait = { s: "CE N'EST PAS GRAVE. ¶ " + all, col: C.yel, t: 0, then: () => moEnd(true) }; } }; return; }
    P.msg = { s: why, col: C.ora };
  }
  function moEnd(given) {   // tout est trouvé : la question suivante du moment, ou sa fin (et sa case, s'il n'y a eu aucune erreur)
    const I = P.mt, st = cur(), m = S5(), last = I.i + 1 >= st.mt.length;
    const fin = () => { if (!last) return moStart(I.i + 1); I.done = true; I.sel = null; I.bad = null; done(); };
    if (last) { if (I.miss === 0 && st.wcase && (m.wc || 0) < 3) { m.wc = (m.wc || 0) + 1; if (m.wc >= 3) P.wwon = true; jlog("case gagnée", { etape: "les mots du cahier", cases: m.wc }); } save(); }
    P.msg = null; if (given) return fin(); SND.win(); P.wait = { s: moFinal(), col: C.grn, t: 0, then: fin };
  }
  function moPad(U) {   // le bouton qui dit ce qu'on affirme
    const I = P.mt, [x, y, w, h] = U.go, L = moBtn(), sz = tw(L[0], 20, 900) <= w - 20 ? 20 : 18, lab = tw(L[0], sz, 900) <= w - 20 ? L[0] : L[1];
    btn("p:go", lab, x, y, w, h, I.sel == null ? { size: sz, fill: C.bg2, col: C.wht, bd: C.dim } : { size: sz });
  }
  const nd0miss = () => P.sel && P.nodes[P.sel.n].sec[P.sel.k].miss > 0;
  const rapHid = (n, q) => {   /* une étiquette sous le rapporteur posé ne se dessine pas (celle de l'angle mesuré non plus : son nombre s'écrit sur la ligne « CET ANGLE MESURE ») */
    const on = P.rp && P.rp.on; if (!on || on.n !== n) return false; const nd = P.nodes[n], m = nd.sec[on.k]; if (q === m) return true;
    const ax = rad(on.side ? m.a0 + m.w - 90 : m.a0 + 90); return (q.lx - nd.x) * Math.cos(ax) + (q.ly - nd.y) * Math.sin(ax) > -36;
  };
  function rapDraw(S, z, now, U, V) {   /* le rapporteur posé : un verre sombre (ce qui est dessous ne gêne pas), ses traits, ses 2 rangées ; par-dessus : l'angle mesuré, ses 2 rails, le centre */
    const I = P.rp, on = I.on, nd = P.nodes[on.n], q = nd.sec[on.k], O = S([nd.x, nd.y]), e = calm() ? 1 : E01(on.t / 0.4), R = RAPR * z, w = P.wait, hl = w && w.ov != null ? w.ov : null, kt = w ? w.t : 9;
    const base = on.side ? q.a0 + q.w : q.a0, oth = on.side ? q.a0 : q.a0 + q.w, th1 = on.side ? q.a0 + q.w : q.a0 + 180, th = th1 + (1 - e) * (on.side ? 30 : -30), A = p => rad(th - p), ax = rad(th - 90), h = 18 * z;
    const E1 = pol(O, R, A(0)), E2 = pol(O, R, A(180)), d = [-Math.cos(ax) * h, -Math.sin(ax) * h], fs = Math.max(16, 15 * z), yel = "rgba(255,210,63,", ring = (c, r) => { ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 3.5; ctx.globalAlpha = calm() ? 1 : 0.6 + 0.4 * Math.abs(Math.sin(now / 260)); ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, TAU); ctx.stroke(); ctx.restore(); };
    { const F = [pol(O, RAPR * z, rad(th1)), pol(O, RAPR * z, rad(th1 - 180)), pol(O, RAPR * z, rad(th1 - 90))], dd = [-Math.cos(rad(th1 - 90)) * h, -Math.sin(rad(th1 - 90)) * h]; F.push([F[0][0] + dd[0], F[0][1] + dd[1]], [F[1][0] + dd[0], F[1][1] + dd[1]]); I.fit = F.every(c => c[0] >= V.x - 1 && c[0] <= V.x + V.w + 1 && c[1] >= U.vt - 1 && c[1] <= U.vb + 1); I.fs = fs; }   /* (pour les robots : le rapporteur tient-il en entier dans la vue ?) */
    { const zf = clamp((Math.min(V.w, U.vb - U.vt) / 2 - 3) / (P.cs ? RAPR + 16 : RAPR), 0.9, 1.5); if (zf < P.zt - 0.01) P.zt = zf; }   /* (l'écran a tourné, la vue est plus petite : le rapporteur rétrécit pour tenir) */
    ctx.save(); ctx.globalAlpha = e;
    ctx.beginPath(); ctx.moveTo(E2[0], E2[1]); ctx.arc(O[0], O[1], R, A(180), A(0)); ctx.lineTo(E1[0] + d[0], E1[1] + d[1]); ctx.lineTo(E2[0] + d[0], E2[1] + d[1]); ctx.closePath(); ctx.fillStyle = "rgba(22,26,54,.9)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.lineJoin = "round"; ctx.strokeStyle = C.wht; ctx.stroke();
    seg(E2, E1, "rgba(244,241,255,.5)", 1.5);
    for (let p = 0; p <= 180; p += 5) { const a = A(p), len = (p % 30 === 0 ? 12 : p % 10 === 0 ? 9 : 5) * z; seg(pol(O, R - len, a), pol(O, R - 1.5, a), C.wht, p % 10 === 0 ? 2 : 1.2); }
    ctx.strokeStyle = "rgba(244,241,255,.28)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(O[0], O[1], 76 * z, A(180), A(0)); ctx.stroke();
    const a2 = I.rows === 2 ? (calm() ? 1 : E01(I.rt / 0.6)) : 0, lab = (str, r, a, al) => { const c = pol(O, r, a); ctx.save(); ctx.globalAlpha = e * al; ctx.translate(c[0], c[1]); { let f = a + Math.PI / 2; f = Math.atan2(Math.sin(f), Math.cos(f)); if (f > Math.PI / 2 + 0.02) f -= Math.PI; else if (f < -Math.PI / 2 - 0.02) f += Math.PI; ctx.rotate(clamp(f, -1.13, 1.13)); }   /* (aucun nombre tête en bas ni debout : un 60 retourné se lit 09, et un nombre écrit tout droit de haut en bas se lit dans les 2 sens ; jamais plus de 65° de pente) */ ctx.font = "700 " + fs + "px " + FONT; ctx.textAlign = "center"; ctx.textBaseline = "middle"; const mw = Math.max(12, r * Math.PI / 6 - 5); ctx.lineJoin = "round"; ctx.lineWidth = 5; ctx.strokeStyle = "rgba(22,26,54,.96)"; ctx.strokeText(str, 0, 1, mw); ctx.fillStyle = C.wht; ctx.fillText(str, 0, 1, mw); ctx.restore(); };
    ctx.restore();
    wedge(O, 38 * z, rad(q.a0), rad(q.a0 + q.w), q.lit ? yel + ".3)" : yel + (calm() ? 0.3 : 0.22 + 0.14 * Math.abs(Math.sin(now / 260))) + ")");
    const rz = (on.side ? 88 : 64) * z;
    if (I.help && !q.lit) { ctx.save(); ctx.strokeStyle = yel + ".3)"; ctx.lineWidth = 21 * z; ctx.beginPath(); if (P.cs && !P.cs.done) ctx.arc(O[0], O[1], rz, rad(on.side ? base - 180 : base), rad(on.side ? base : base + 180)); else ctx.arc(O[0], O[1], rz, rad(q.a0), rad(q.a0 + q.w)); ctx.stroke(); ctx.restore(); }   /* (0.36 : quand on trace, toute la rangée du 0 s'éclaire : jusqu'où aller, c'est au joueur de le trouver) */
    [base, oth].forEach(dg => { const M = pol(O, 46 * z, rad(dg)), B = pol(O, (RAPR + 3) * z, rad(dg)); seg(O, M, "rgba(62,232,255,.22)", 9 * z); seg(O, M, C.rail, Math.max(2, 3.5 * z)); seg(M, B, C.rail, 2); });   /* (sous le verre, le rail devient un trait fin : le nombre qu'il croise reste lisible) */
    ctx.save(); for (let p = 0; p <= 180; p += 30) { lab(String(p), 88 * z, A(p), 1); if (a2 > 0) lab(String(180 - p), 64 * z, A(p), a2); } ctx.restore();
    if (I.help && !q.lit) ring(pol(O, rz, rad(base)), 14 * z);
    if (P.cs && !P.cs.done) { const T = P.cs; if (T.ghost != null && T.ghost !== T.cur) { const dg = rad(T.side ? T.B - T.ghost : T.B + T.ghost), a = pol(O, 14 * z, dg), b = pol(O, (RAPR + 3) * z, dg); ctx.save(); ctx.setLineDash([7, 6]); ctx.strokeStyle = C.ora; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.restore(); }   /* (le raté d'avant reste en pointillés : « LÀ, C'ÉTAIT… ») */
      const K = pol(O, (RAPR + 5) * z, rad(oth)); ctx.save(); if (!T.moved && !T.given && !calm()) { ctx.globalAlpha = 0.35 + 0.3 * Math.abs(Math.sin(now / 300)); ctx.beginPath(); ctx.arc(K[0], K[1], 17 * z, 0, TAU); ctx.fillStyle = C.rail; ctx.fill(); ctx.globalAlpha = 1; } ctx.beginPath(); ctx.arc(K[0], K[1], 9 * z, 0, TAU); ctx.fillStyle = C.rail; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke(); ctx.restore(); }   /* 0.36 : la poignée du rail qui bouge */   /* (l'aide qui se voit : la rangée à suivre, depuis son 0) */
    if (hl === "c") ring(O, (10 + 6 * (calm() ? 1 : E01(kt / 0.9))) * z); else if (hl === "z") ring(pol(O, rz, rad(base)), 15 * z); else if (hl === "b") ring(pol(O, 88 * z, rad(base)), 16 * z); else if (hl === "v") ring(pol(O, 97 * z, rad(oth)), 13 * z); else if (hl === "9") ring(pol(O, 76 * z, A(90)), 25 * z); else if (hl === "w") ring(pol(O, 76 * z, rad(oth)), 26 * z);   /* ("w" : les 2 nombres que l'autre rail croise, un par rangée) */
    ctx.save(); ctx.beginPath(); ctx.arc(O[0], O[1], 6 * z, 0, TAU); ctx.lineWidth = 2; ctx.strokeStyle = C.wht; ctx.stroke(); ctx.beginPath(); ctx.arc(O[0], O[1], 2.5 * z, 0, TAU); ctx.fillStyle = C.yel; ctx.fill(); ctx.restore();
  }
  P.essaiRap = () => { const o = {}, pl = rapMk.call(o), nd = pl.nodes[0]; return { rap: o.rap, star: !!nd.star, sec: nd.sec.map(q => [q.val, q.w, !!q.out]) }; };   /* (pour le robot : un moment au hasard, sans le poser) */
  P.cardW = (x, y, w, h) => {   /* 0.37 : la page LES MOTS (1) de l'antisèche : 2 angles adjacents (le même sommet, un côté en commun, en vert) */
    rr(x, y, w, h, 14); ctx.fillStyle = C.wht; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.yel; ctx.stroke();
    const q = Math.min(w * 0.4, (h - 56) * 0.82), O = [x + w / 2, y + h - 46];
    wedge(O, q * 0.55, rad(200), rad(260), "rgba(255,210,63,.6)"); wedge(O, q * 0.55, rad(260), rad(330), "rgba(124,92,255,.4)");
    [200, 330].forEach(a => seg(O, pol(O, q, rad(a)), C.ink, 3.5)); seg(O, pol(O, q, rad(260)), "#17a05d", 5.5);
    ctx.beginPath(); ctx.arc(O[0], O[1], 4.5, 0, TAU); ctx.fillStyle = C.ink; ctx.fill();
    text(moHas(1) ? "ADJACENTS" : "", x + w / 2, y + h - 19, { size: 16, wt: 900, col: C.ink });
  };
  P.cardV = (x, y, w, h) => {   /* 0.37 : la page LES MOTS (2) : 2 droites parallèles et la sécante qui les coupe */
    rr(x, y, w, h, 14); ctx.fillStyle = C.wht; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.yel; ctx.stroke();
    const cx = x + w / 2, cy = y + (h - 34) / 2 + 2, L = Math.min(w * 0.4, 120), g = Math.min((h - 60) * 0.3, 34), u = [Math.cos(rad(68)), Math.sin(rad(68))], t = (g + 20) / u[1];
    seg([cx - L, cy - g], [cx + L, cy - g], "#ff4fa3", 4); seg([cx - L, cy + g], [cx + L, cy + g], "#ff4fa3", 4); seg([cx - u[0] * t, cy - u[1] * t], [cx + u[0] * t, cy + u[1] * t], C.ink, 4);
    text(moHas(4) ? "SÉCANTE" : "", x + w / 2, y + h - 19, { size: 16, wt: 900, col: C.ink });
  };
  P.cardM = (x, y, w, h) => {   /* la page MESURER UN ANGLE de l'antisèche : un angle de 60° sous son rapporteur */
    rr(x, y, w, h, 14); ctx.fillStyle = C.wht; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.yel; ctx.stroke();
    const R = Math.min(w * 0.4, h - 50), O = [x + w / 2, y + h / 2 + R * 0.5 - 4], A = p => rad(-p), ink = C.ink;
    ctx.save(); ctx.beginPath(); ctx.moveTo(O[0] - R, O[1] + 9); ctx.lineTo(O[0] - R, O[1]); ctx.arc(O[0], O[1], R, Math.PI, TAU); ctx.lineTo(O[0] + R, O[1] + 9); ctx.closePath(); ctx.fillStyle = "rgba(124,92,255,.16)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.lineJoin = "round"; ctx.strokeStyle = ink; ctx.stroke(); ctx.restore();
    for (let p = 0; p <= 180; p += 10) seg(pol(O, R - (p % 30 ? 6 : 10), A(p)), pol(O, R - 1, A(p)), ink, p % 30 ? 1.3 : 2.2);
    wedge(O, R * 0.3, A(60), A(0), "rgba(255,79,163,.45)"); seg(O, pol(O, R * 1.12, A(0)), ink, 4); seg(O, pol(O, R * 1.12, A(60)), ink, 4);
    ctx.beginPath(); ctx.arc(O[0], O[1], 5, 0, TAU); ctx.fillStyle = C.yel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = ink; ctx.stroke();
    if (R >= 62) { text("0", O[0] + R - 20, O[1] - 11, { size: 16, wt: 900, col: ink }); const c = pol(O, R - 22, A(72)); text("60", c[0], c[1], { size: 16, wt: 900, col: ink }); }
  };
  function tqStart() {   // tout est allumé : « combien à eux tous ? » (la somme s'écrit : le 360 n'est pas donné)
    const st = cur(), n = P.nodes.length - 1, nd = P.nodes[n]; P.tq = { n, tv: nd.sec.map(q => q.val), sm: 0, done: false, t: 0 }; P.typed = ""; P.sel = null; P.msg = null; P.idle = 0; P.ct = clampCam([nd.x, nd.y]);
    jlog("tour complet : la somme demandée", { plan: st.id, angles: P.tq.tv.length });
  }
  function tqSu() { const m = S5(); if (P.nodes[P.tq.n].star && !m.or) { m.or = true; save(); } }   /* (la règle est trouvée autour d'un point d'où partent des rails : sa page s'ouvre dans l'antisèche) */
  function tqGo() {
    const I = P.tq, tv = I.tv, n = tv.length, calc = tv.join("° + ") + "°"; P.idle = 0;
    if (P.typed === "") { P.msg = { s: "ÉCRIS LE NOMBRE AVEC LES TOUCHES.", col: C.wht }; return; }
    const v = +P.typed; if (v < 10) { P.msg = { s: v + "° ? ÉCRIS TOUT LE NOMBRE, PUIS ALLUME.", c: "ÉCRIS TOUT LE NOMBRE.", col: C.wht }; SND.tick(); return jlog("un seul chiffre écrit (pas jugé)", { reponse: v }); }
    if (v === 360) { tqSu(); I.done = true; I.t = 0; SND.win(); P.typed = ""; P.msg = null; jlog("tour complet : somme écrite", { calcul: calc + " = 360°", ratés: I.sm }); P.wait = { s: "OUI : ¶ " + calc + " ¶ = 360°.", col: C.grn, t: 0, then: done }; return; }
    I.sm++; SND.no(); P.typed = ""; jlog("tour complet : somme ratée", { calcul: calc, écrit: v });
    if (I.sm >= 3) { tqSu(); I.done = true; I.t = 0; P.msg = null; P.wait = { s: "CE N'EST PAS GRAVE : ¶ " + calc + " ¶ = 360°.", col: C.yel, t: 0, then: done }; return; }   /* (jamais bloqué : au 3e raté, la somme est donnée) */
    if (I.sm === 2) { const a = tv[0] + tv[1], b = n === 4 ? tv[2] + tv[3] : tv[2], t2 = n === 4 && a === b && tv[0] === tv[2] ? tv[0] + " + " + tv[1] + " = " + a + ", 2 FOIS. ¶ ET " + a + " + " + a + " = ?" : n === 4 ? tv[0] + " + " + tv[1] + " = " + a + ". ¶ " + tv[2] + " + " + tv[3] + " = " + b + ". ¶ ET " + a + " + " + b + " = ?" : tv[0] + " + " + tv[1] + " = " + a + ". ¶ PUIS " + a + " + " + b + " = ?"; P.msg = { s: (n === 4 && a !== b ? "" : "PRESQUE. ¶ ") + t2, col: C.ora }; return; }   /* (3 lignes au plus : le calcul à écrire est juste dessous) */
    P.msg = v === 180 ? { s: "180° : UN DEMI-TOUR. ¶ ADDITIONNE LES " + n + " NOMBRES.", col: C.ora } : { s: "À EUX " + n + " : ¶ ADDITIONNE LES " + n + " NOMBRES.", col: C.ora };
  }
  const TRI = () => { const K = [aliRand, invRandC, invRand], O = Math.random() < 0.5 ? [0, 1, 2, 0, 1, 2] : [1, 0, 2, 1, 0, 2];
    return O.map((k, i) => ({ id: "tr" + (i + 1), mk: K[k], free: true, cib: true, cahier: true, dit: k > 0, tcase: true, hello: i || S5().tv ? null : ["ICI, TOUT EST MÉLANGÉ.", "ÉGAUX, OU 180° À EUX 2 ? ¶ À TOI DE VOIR CE QUE CHAQUE PLAN DEMANDE.", "UN PLAN SANS AUCUNE ERREUR : ¶ UNE CASE. ELLES RESTENT."] })); };
  function triCase(clean) { const st = cur(), m = S5(); if (!st || !st.tcase || !clean || (m.tc || 0) >= 3) return; m.tc = (m.tc || 0) + 1; if (m.tc >= 3) P.twon = true; save(); jlog("case gagnée", { etape: "le tri", cases: m.tc }); }
  /* 0.44 : le boss « LA GARE DE TRIAGE » : 5 voies, chacune UN moment au hasard d'une famille différente, sans aucune phrase d'aide. Les familles qui ne sont pas venues passent d'abord à la partie suivante (m.xq). La partie se garde (m.xg : l'ordre des 5 voies, combien sont faites) : quitter par le menu ne perd rien. Une voie sans aucun refus (ni « montre-moi ») : une case (m.xc) ; la 3e case ne finit PAS l'histoire. */
  const GAF = [() => ({ mk: () => makeP(2), free: true, cib: true, pvS: true, pt: true, ecrit: true }), () => ({ mk: tourRand, free: true }), () => { const k = Math.floor(Math.random() * 3); return { mk: [aliRand, invRandC, invRand][k], free: true, cib: true, cahier: true, dit: k > 0 }; }, () => ({ mk: rapMk, free: true }), () => ({ mk: consRand, free: true, rap: 9 }), () => ({ mk: moMk, free: true }), () => Object.assign({ mk: tgMk(prtRand), tpr: true }, IB), () => Object.assign({ mk: tgMk(abcRand), lq: lqRand, tpr: true }, IB)];
  function gaDeal() { const m = S5(), sh = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), q0 = (Array.isArray(m.xq) ? m.xq : []).filter(i => i >= 0 && i < GAF.length); let o = sh(q0).slice(0, 5), q = q0.filter(i => !o.includes(i)); if (o.length < 5) { const r = sh(GAF.map((f, i) => i).filter(i => !o.includes(i))), n = 5 - o.length; o = sh(o.concat(r.slice(0, n))); q = r.slice(n); } if (P.gaO) { o = P.gaO.slice(0, 5); P.gaO = null; } m.xq = q; m.xg = { o, k: 0 }; save(); return m.xg; }   /* (P.gaO : pour le robot seulement, les 5 familles de la partie qui vient) */
  const GARE = () => { const m = S5(), g = m.xg && Array.isArray(m.xg.o) && m.xg.o.length === 5 && m.xg.k >= 0 && m.xg.k < 5 ? m.xg : gaDeal();
    return g.o.map((f, i) => { const st = (GAF[f] || GAF[0])(), h = i === 0 && !m.xv ? ["ICI, 5 VOIES ¶ MÉLANGÉES.", "À CHAQUE VOIE, ¶ À TOI DE VOIR ¶ LA RÈGLE QUI SERT.", "UNE VOIE ¶ SANS ERREUR : ¶ UNE CASE."] : ["VOIE " + (i + 1) + " SUR 5."]; st.id = "ga" + (i + 1); st.gare = true; st.fam = f; if (st.mk === moMk) st.h0 = h; else st.hello = h; return st; }); };
  function gaNext() { const m = S5(), clean = (SND.nb || 0) === P.nb0 && !P.gah; if (clean && (m.xc || 0) < 3) { m.xc = (m.xc || 0) + 1; jlog("case gagnée", { etape: "la gare de triage", cases: m.xc }); } if (m.xg) m.xg.k = P.k; save(); jlog("gare : voie rallumée", { voie: P.k, sans_erreur: clean ? "oui" : "non" }); }
  /* ---------- 0.45 : DANS TA VIE (étape 28 du tableau : 3 choses de la vie, la pizza, la porte, le carrefour) ----------
     Le but : voir, dans une chose de tous les jours, la figure qu'on connaît. Chaque moment montre d'abord la chose seule, vue de dessus (aucun rail, aucun « ? ») ;
     le joueur touche LE SOMMET (là où les coupes se rencontrent, où la porte tient au mur, où les rues se croisent) : alors seulement les rails se posent sur la chose,
     et il calcule comme il sait (le tour complet, la ligne droite, les angles en face, les rues parallèles et leur preuve). Aucune règle n'est dite d'avance.
     vi1 la pizza, vi2 la porte, vi3 le carrefour : chacune donne sa page du carnet (m.vp : 1, 2, 4) ; vi4 à vi6 : les 3 mêmes choses au hasard, mélangées, sans aide.
     Sauvegarde : vv (vu), vp (les pages). Un plan « de la vie » rend vie : "pizza" | "porte" | "carrefour" ; P.vie = { kind, seen, t, miss, go } ; P.vo = la porte. */
  const VIEH = { pizza: "LE SOMMET : LÀ OÙ ¶ LES COUPES ¶ SE RENCONTRENT.", porte: "LE SOMMET : LÀ OÙ ¶ LA PORTE ¶ TIENT AU MUR.", carrefour: "LE SOMMET : LÀ OÙ ¶ LES RUES ¶ SE CROISENT." };
  const vieOff = () => !!P.vie && !P.vie.seen;
  const viePizza = (tv, giv, d0) => Object.assign(starPlan(tv, null, giv, { d0, len: 100 }), { vie: "pizza" });
  function vieTour() {   // une pizza au hasard : 3 ou 4 parts, dessin vrai (une vraie pizza n'est pas tordue), aucune part de 90° (l'œil la reconnaîtrait), toutes différentes
    const m = Math.random() < 0.5 ? 3 : 4; let tv = null;
    for (let g = 0; g < 600 && !tv; g++) { const v = []; while (v.length < m - 1) v.push(5 * (10 + Math.floor(Math.random() * (m === 3 ? 20 : 12)))); const all = v.concat(360 - v.reduce((a, b) => a + b, 0)); if (all.some(x => x < 50 || x > 160 || x === 90) || new Set(all).size < m) continue; tv = all; }
    tv = tv || (m === 3 ? [140, 125, 95] : [75, 125, 60, 100]); const tg = Math.floor(Math.random() * m);
    return viePizza(tv, tv.map((v, k) => k).filter(k => k !== tg), 15 * Math.floor(Math.random() * 24));
  }
  function viePorte(a, kg, mir) {   // un mur (une ligne droite) et une porte qui tourne autour de l'endroit où elle tient : a = l'angle entre la porte et l'ouverture ; kg = 0 : a a son nombre, 1 : c'est l'autre ; mir : en miroir
    const D = mir ? 180 + a : 360 - a, pl = stars([[0, 0, [[0, 0], [D, D]], [], 128]]), nd = pl.nodes[0]; pl.lines[1].e0 = 0; pl.lines[1].e1 = 104;
    nd.sec.forEach(s => { if (Math.sin(rad(s.bis)) > 0) { s.hid = true; s.out = true; } });   /* (de l'autre côté du mur : rien à trouver) */
    const A = nd.sec.find(s => !s.hid && Math.abs(s.val - a) < 0.5), B = nd.sec.find(s => !s.hid && s !== A); (kg ? B : A).g = true;
    return Object.assign(pl, { vie: "porte", vo: { D, open: mir ? 180 : 0, dl: 104, wl: 128 } });
  }
  const viePorteR = () => { let a = 90; while (a === 90) a = 5 * (7 + Math.floor(Math.random() * 21)); return viePorte(a, Math.random() < 0.5 ? 0 : 1, Math.random() < 0.5); };
  const vieCar = () => Object.assign(stars([[0, 0, [[15, 15], [85, 85]], [0], 128]]), { vie: "carrefour" });
  const vieCarR = () => { const a = [55, 60, 65, 70, 75, 105, 110, 115, 120, 125][Math.floor(Math.random() * 10)], g = Math.floor(Math.random() * 4), t = [0, 1, 2, 3].sort(() => Math.random() - 0.5); return Object.assign(rails([[0, 0, a, a, 1], [160, 0, a, a, 1], [0, 0, 0, 0, 0]], [[0, g]], { tg: [[1, t[0]], [1, t[1]]] }), { vie: "carrefour" }); };   /* 2 rues parallèles et une avenue : les 2 carrefours tiennent à l'écran ; un nombre à l'un, 2 angles à trouver à l'autre */
  const viePages = () => { const v = S5().vp || 0; return (v & 1) + ((v >> 1) & 1) + ((v >> 2) & 1); };
  const vieCarnet = () => { const n = viePages(); return "TON CARNET : ¶ " + n + " PAGE" + (n > 1 ? "S" : "") + "."; };
  const VIEB = [() => ({ mk: vieTour, free: true, fix: true, pg: 1, end: () => { const v = P.nodes[0].sec.map(q => q.val + "°"); return [v.length > 3 ? "OUI : " + v.slice(0, 2).join(" + ") + " ¶ + " + v.slice(2).join(" + ") + " ¶ = 360°." : "OUI : ¶ " + v.join(" + ") + " ¶ = 360°."]; } }),   /* (4 parts : la somme tient en 3 lignes de 200 de large) */
    () => ({ mk: viePorteR, free: true, fix: true, pg: 2, end: () => { const r = P.nodes[0].sec.filter(q => !q.hid); return ["OUI : ¶ " + r[0].val + "° + " + r[1].val + "° ¶ = 180°."]; } }),
    () => ({ mk: vieCarR, free: true, cib: true, fix: true, pvS: true, pv1: true, pt: true, ecrit: true, pg: 4, hello: ["2 RUES PARALLÈLES, ¶ UNE AVENUE ¶ QUI LES COUPE."], end: ["RUES PARALLÈLES : ¶ LES MÊMES ANGLES ¶ AUX 2 CARREFOURS."] })];
  const vieMix = first => VIEB.map(f => [Math.random(), f]).sort((a, b) => a[0] - b[0]).map((x, i) => { const st = x[1](); st.id = "vi" + (i + 4); if (first && i === 0) st.hello = ["LES 3 CHOSES, ¶ MÉLANGÉES. ¶ SANS AIDE."].concat(st.hello || []); return st; });
  const VIE = () => [
    { id: "vi1", mk: () => viePizza([140, 125, 95], [0, 1], -20), free: true, fix: true, pg: 1, page: true, hello: ["LES ANGLES ¶ NE SONT PAS QUE ¶ SUR LES RAILS.", "UNE PIZZA, ¶ VUE DE DESSUS."], end: () => ["LA PIZZA ENTIÈRE : ¶ UN TOUR COMPLET, ¶ 360°.", "CETTE PAGE VA ¶ DANS TON CARNET."] },
    { id: "vi2", mk: () => viePorte(65, 0, false), free: true, fix: true, pg: 2, page: true, hello: ["UNE PORTE ¶ ET SON MUR, ¶ VUS DE DESSUS."], end: () => ["LE MUR, C'EST ¶ LA LIGNE DROITE : ¶ 180° À EUX 2.", vieCarnet()] },
    { id: "vi3", mk: vieCar, free: true, fix: true, pg: 4, page: true, hello: ["2 RUES ¶ QUI SE CROISENT, ¶ VUES DE DESSUS."], end: () => ["AU CARREFOUR : ¶ EN FACE, ¶ LA MÊME MESURE.", vieCarnet()] },
  ].concat(vieMix(true));
  function vieSee() { const I = P.vie; I.seen = true; I.t = 0; P.msg = null; P.idle = 0; SND.win(); jlog("dans ta vie : le sommet est touché", { chose: I.kind, a_cote: I.miss }); if (I.go) I.go(); }
  function vieHint() { P.msg = { s: P.nodes.length > 1 ? "TOUCHE D'ABORD ¶ UN SOMMET." : "TOUCHE D'ABORD ¶ LE SOMMET.", col: C.wht }; P.idle = 0; }
  function vieTouch(q) {   // toucher le sommet de la chose (à 34 près, à l'écran) ; à côté : le pourquoi dans les mots de la chose, puis le sommet entouré
    const I = P.vie, d = Math.min(...P.nodes.map(nd => Math.hypot(q[0] - nd.x, q[1] - nd.y))); if (d <= 34 / Math.min(1, P.z || 1)) return vieSee();
    I.miss++; SND.no(); P.idle = 0; P.msg = I.miss >= 2 ? { s: P.nodes.length > 1 ? "PAS GRAVE. ¶ LES SOMMETS ¶ SONT ENTOURÉS." : "PAS GRAVE. ¶ LE SOMMET ¶ EST ENTOURÉ.", col: C.yel } : { s: VIEH[I.kind], col: C.ora }; jlog("dans ta vie : touché à côté du sommet", { chose: I.kind, fois: I.miss });
  }
  function vieDeco(S, z, now) {   // la chose, vue de dessus, sous les rails ; une fois le sommet touché elle pâlit un peu : les rails et les nombres passent devant
    const I = P.vie, k = I.kind; ctx.save(); ctx.globalAlpha = I.seen ? lerp(1, 0.62, calm() ? 1 : clamp(I.t / 0.6, 0, 1)) : 1;
    if (k === "pizza") { const nd = P.nodes[0], O = S([nd.x, nd.y]), R = 106 * z;   /* (106 : la pizza tient en entier dans la vue du petit téléphone, haute de 232) */ ctx.beginPath(); ctx.arc(O[0], O[1], R, 0, TAU); ctx.fillStyle = "#b9793a"; ctx.fill(); ctx.beginPath(); ctx.arc(O[0], O[1], R - 9 * z, 0, TAU); ctx.fillStyle = "#e8b64c"; ctx.fill();
      nd.sec.forEach(s => [-1, 1].forEach(sg => { const c = pol(O, R * 0.76, rad(s.bis + sg * s.w / 3.3)); ctx.beginPath(); ctx.arc(c[0], c[1], 8 * z, 0, TAU); ctx.fillStyle = "#b5503a"; ctx.fill(); }));
      nd.L.forEach(l => seg(O, pol(O, R, rad(l.d)), "#7a4f1e", Math.max(2, 3 * z))); }
    else if (k === "porte") { const nd = P.nodes[0], O = S([nd.x, nd.y]), v = P.vo, wl = v.wl * z, t = 16 * z, dl = v.dl * z;
      ctx.fillStyle = "#5d6788"; ctx.fillRect(O[0] - wl, O[1], wl * 2, t); ctx.fillStyle = "rgba(9,11,24,.92)"; ctx.fillRect(v.open === 0 ? O[0] + 4 * z : O[0] - dl, O[1] + 1, dl - 4 * z, t);   /* le mur, et l'ouverture que la porte ferme */
      seg([O[0] - wl, O[1]], [O[0] + wl, O[1]], "#9aa5cc", Math.max(2, 3 * z)); const E = pol(O, dl, rad(v.D)); seg(O, E, "#c98f4e", 9 * z); seg(O, E, "#8a5a28", Math.max(1.5, 2 * z));
      { const K = pol(O, dl - 14 * z, rad(v.D)), nrm = rad(v.D + (v.open === 0 ? 90 : -90)), c = pol(K, 8 * z, nrm); ctx.beginPath(); ctx.arc(c[0], c[1], 4 * z, 0, TAU); ctx.fillStyle = "#f4f1ff"; ctx.fill(); } }   /* (la poignée) */
    else { const ends = l => { const u = [Math.cos(rad(l.d)), Math.sin(rad(l.d))]; return [S([l.x + u[0] * l.e0, l.y + u[1] * l.e0]), S([l.x + u[0] * l.e1, l.y + u[1] * l.e1])]; };
      P.lines.forEach(l => { const e = ends(l); seg(e[0], e[1], "#3b4263", 36 * z); }); if (!I.seen) P.lines.forEach(l => { const e = ends(l); seg(e[0], e[1], "rgba(244,241,255,.5)", Math.max(1.5, 2 * z), [10 * z, 12 * z]); }); }   /* (les chaussées d'abord, puis leur ligne du milieu : le rail la remplace) */
    ctx.restore();
    if (!I.seen && I.miss >= 2) P.nodes.forEach(nd => { const O = S([nd.x, nd.y]); ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 4; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.arc(O[0], O[1], (26 + (calm() ? 0 : 3 * Math.sin(now / 200))) * z, 0, TAU); ctx.stroke(); ctx.restore(); });   /* (2e toucher à côté : le sommet est entouré) */
  }
  function vieIcon(kind, cx, cy, r) {   // la même chose en petit : écran de fin, page du carnet
    const O = [cx, cy]; ctx.save();
    if (kind === "pizza") { ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fillStyle = "#b9793a"; ctx.fill(); ctx.beginPath(); ctx.arc(cx, cy, r * 0.84, 0, TAU); ctx.fillStyle = "#e8b64c"; ctx.fill(); [50, 180, 290].forEach(a => { const c = pol(O, r * 0.52, rad(a)); ctx.beginPath(); ctx.arc(c[0], c[1], r * 0.13, 0, TAU); ctx.fillStyle = "#b5503a"; ctx.fill(); }); [-20, 120, 245].forEach(a => seg(O, pol(O, r, rad(a)), "#7a4f1e", 2.5)); }
    else if (kind === "porte") { const y = cy + r * 0.45, H0 = [cx - r * 0.25, y]; ctx.fillStyle = "#5d6788"; ctx.fillRect(cx - r, y, r * 2, r * 0.3); seg([cx - r, y], [cx + r, y], "#9aa5cc", 2.5); seg(H0, pol(H0, r * 1.2, rad(-65)), "#c98f4e", Math.max(4, r * 0.2)); }
    else { [15, 85].forEach(a => seg(pol(O, r, rad(a)), pol(O, r, rad(a + 180)), "#59618a", r * 0.42)); [15, 85].forEach(a => seg(pol(O, r, rad(a)), pol(O, r, rad(a + 180)), "rgba(244,241,255,.75)", 1.5, [4, 5])); }
    ctx.restore();
  }
  P.cardK = (kind, x, y, w, h) => {   /* une page du carnet « dans ta vie », dans l'antisèche : la chose en grand, et son nom */
    rr(x, y, w, h, 14); ctx.fillStyle = C.wht; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.yel; ctx.stroke();
    vieIcon(kind, x + w / 2, y + (h - 34) / 2 + 4, Math.min(w, h - 44) * 0.36); text({ pizza: "LA PIZZA", porte: "LA PORTE", carrefour: "LE CARREFOUR" }[kind], x + w / 2, y + h - 19, { size: 16, wt: 900, col: C.ink });
  };
  const vieCarte = () => { const v = S5().vp || 0, k = P.vie ? ["pizza", "porte", "carrefour"].indexOf(P.vie.kind) : -1; return k >= 0 && (v >> k) & 1 ? "KDC"[k] : v & 1 ? "K" : v & 2 ? "D" : "C"; };   /* la page du carnet à ouvrir : celle de la chose qu'on a devant soi, si elle est déjà gagnée */
  function vieEnd(y, short, w) {   // l'écran de fin : le carnet, une ligne par chose faite (son dessin, son nom, sa règle)
    const m = S5(), vp = m.vp || 0, K = [["pizza", 1, "LA PIZZA", "TOUR COMPLET : 360°"], ["porte", 2, "LA PORTE", "LIGNE DROITE : 180°"], ["carrefour", 4, "LE CARREFOUR", "EN FACE : ¶ MÊME MESURE"]].filter(q => vp & q[1]), n = K.length, tx = W / 2; let ty = y + 8;
    if (short) { const r = 17, bw = Math.min(W - 40, 440), lx = tx - bw / 2; K.forEach((q, i) => { const yy = y + 2 + i * 42; vieIcon(q[0], lx + r + 2, yy + r, r); text(q[2], lx + 2 * r + 16, yy + r + 1, { size: 16, wt: 900, col: C.yel, al: "left" }); text(q[3].replace(" ¶ ", " "), lx + 2 * r + 16 + 150, yy + r + 1, { size: 16, wt: 900, col: C.wht, al: "left" }); }); ty = y + 2 + n * 42 + 12; }   /* (couché : une ligne par chose ; en 3 colonnes, « 360° » restait seul sur sa ligne) */
    else { const r = 26, bw = Math.min(w, 300), lx = tx - bw / 2; K.forEach((q, i) => { const yy = y + 14 + i * 76; vieIcon(q[0], lx + r + 2, yy + r, r); text(q[2], lx + 2 * r + 18, yy + 18, { size: 18, wt: 900, col: C.yel, al: "left" }); text(q[3].replace(" ¶ ", " "), lx + 2 * r + 18, yy + 42, { size: 16, wt: 900, col: C.wht, al: "left" }); }); ty = y + 14 + n * 76 + 8; }
    if (n) lines(short ? "TON CARNET EST DANS L'ANTISÈCHE DU MENU" : "TON CARNET EST DANS ¶ L'ANTISÈCHE DU MENU", tx, ty, w, 16, C.grn); else lines("UNE CHOSE DE TA VIE ¶ FINIE : UNE PAGE", tx, ty + 20, w, 16, C.wht);
    if (P.et > 1.2 || calm()) { const bw = Math.min((W - 34) / 2, 220), by = H - 56 - (short ? 8 : 28), bh = short ? 48 : 56; btn("p:encore", "ENCORE", tx - bw - 5, by, bw, bh, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); btn("again", retL(), tx + 5, by, bw, bh, { size: 18 }); }
  }
  const FAMS = () => ({ croix: STORY().concat(MIX()), preuve: PREUVE(), paral: PARAL().concat(MIXP()), inv: INV(), cote: COTE(), donc: DONC(), ali: ALI(), tri: TRI(), tour: TOUR(), aigu: AIGU(), rap: RAP(), cons: CONS(), mots: MOTS(), trg: TRG(), iso: ISO(), prt: PRT(), abc: TABC(), vie: VIE() });   // (l'accès adulte : tous les moments de chaque histoire)
  const canConf = () => { const m = SAVE.pl; return !!(m && m.card && !m.card.ok && m.card.day !== today()); };
  const cur = () => P.list[P.k], ask = () => { const st = cur(); return st && st.asks && P.ai < st.asks.length ? st.asks[P.ai] : null; };
  const left = () => P.nodes.reduce((a, n) => a + n.sec.filter(need).length, 0);
  const chain = (list, then) => { let i = 0; const nx = () => { if (i >= list.length) return then(); const it = list[i++], ar = Array.isArray(it); if (ar && it[1]) it[1](); P.wait = { s: ar ? it[0] : it, col: C.wht, t: 0, then: nx, ov: ar ? it[2] : null }; }; nx(); };   /* (0.34 : une phrase peut être [texte, ce qu'elle déclenche, les angles où le grand carré se pose]) */
  const alWide = () => (!!P.als && !(P.al && P.al.ph === "sum")) || !!(P.nodes && P.nodes[0] && P.nodes[0].mute) || !!P.cs || !!P.mtm;   /* (0.34 : un point sans nombre, à trier : jamais de pavé, le plan prend aussi sa place) */   /* « tout droit ? » : hors du moment où on écrit une somme, ni pavé ni calcul à trous : le plan prend leur place */
  function bui() {
    const side = W > H * 1.2, m = 12;
    if (side) { const w = clamp(W * 0.38, 204, 264), x = W - w - m, kh = clamp((H - 130 - 15 - 8) / 4, 44, 58), y0 = H - 8 - 4 * kh - 15; const vb = alWide() ? H - 10 : H - 50; return { side, V: { x: 0, y: 0, w: x - m, h: H }, vt: 56, vb, c0: [(x - m) / 2, (56 + vb) / 2], pad: { x, y: y0, w, kh, cols: 3 }, go: [x, H - 8 - 56, w, 56], cap: [x + w / 2, 56, w, y0 - 3], eq: [(x - m) / 2, H - 26, x - m - 28] }; }
    const w = Math.min(W - 2 * m, 480), x = (W - w) / 2, kh = 46, y0 = H - m - 52 - 2 * (kh + 6), yb = alWide() ? H - m - 66 : y0 - 10; return { side, V: { x: 0, y: 158, w: W, h: yb - 158 }, vt: 158, vb: yb, c0: [W / 2, alWide() ? (158 + (P.dy || 0) + yb) / 2 : 158 + (yb - 158) / 2 + (P.dy || 0)],   /* (0.31 : « tout droit ? » : le plan va jusqu'au bouton ; sous un long texte il se serre au lieu de descendre) */ pad: { x, y: y0, w, kh, cols: 5 }, go: [x, H - m - 56, w, 56], cap: [W / 2, 58, W - 24, 122], eq: [W / 2, 141, W - 24] };
  }
  const extB = U => U.side ? 0 : Math.max(0, U.go[1] - 10 - U.vb);   /* debout, pendant une phrase qui attend, la place du pavé est libre : le plan descendu sous un long texte peut s'y montrer */
  const vh = U => U.vb - U.vt;   // la hauteur de plan vraiment visible (couché : le bas est gardé pour le calcul à trous)
  function clampCam(c, z = P.z || 1) {   // la vue ne sort pas du plan (si le plan est plus petit que la vue : il est au milieu)
    const U = bui(), V = U.V, b = P.box, hw = V.w / 2 / z, hh = vh(U) / 2 / z, g = 24 / z, f = (v, lo, hi, h, e) => hi - lo <= 2 * h ? (lo + hi) / 2 : clamp(v, lo + h - g - e, hi - h + g), sd = U.side && P.pan && P.pv && P.pv.pts && P.pv.pts.length ? 30 / z : 0;   /* 0.18 : couché, pendant une preuve à noms, les 30 px sous le bord du panneau ne comptent pas : la vue peut aller d'autant plus à droite (une lettre n'y reste jamais) */
    return [f(c[0], b[0], b[2] + sd, hw, P.pan ? 60 / z : 0), f(c[1], b[1], b[3], hh, 0)];   // (à gauche, la vue peut aller 60 px plus loin : la place des 2 boutons du zoom)
  }
  const loin = nd => { const U = bui(), z = P.z || 1; return Math.abs(nd.x - P.cam[0]) > (U.V.w / 2 - 60) / z || Math.abs(nd.y - P.cam[1]) > (vh(U) / 2 - 60) / z; };   // ce croisement n'est pas à l'écran
  function see(nd) {   // la vue glisse vers un croisement s'il n'est pas en entier à l'écran
    if (cur().fix) return; const U = bui(), dx = Math.abs(nd.x - P.cam[0]), dy = Math.abs(nd.y - P.cam[1]); const z = P.z || 1; if (dx > (U.V.w / 2 - 112) / z || dy > (vh(U) / 2 - 104) / z) P.ct = clampCam([nd.x, nd.y]);
    if (P.pan) { const c = P.ct; let sh = 0; nd.sec.forEach(s => { const lx = U.c0[0] + (s.lx - c[0]) * z, ly = U.c0[1] + (s.ly - c[1]) * z; if (ly > U.vb - 126 && lx < U.V.x + 88) sh = Math.max(sh, U.V.x + 88 - lx); }); if (sh) P.ct = clampCam([c[0] - sh / z, c[1]]); }   // aucun de ses nombres ne reste sous les boutons du zoom
  }
  /* ---------- 0.14 (l'adulte, 20 décembre : « ça doit devenir un réflexe qu'il puisse justifier les raisons de ses choix » ; « ça devenait lassant quand ça apparaissait à chaque étape, donc moins envie de lire ») ----------
     1. Hors de l'histoire, la preuve se MONTRE DU DOIGT : on touche, sur le plan, l'angle qui a dit le nombre (pt), puis on choisit la règle. Plus de 3 boutons à lire au 1er pas.
     2. Réglage d'office « de temps en temps » (pvS) : à peu près 1 angle allumé sur 3, jamais 2 de suite, plus tôt pour une règle où il s'est trompé (la mémoire par règle : SAVE.pl.pw).
     3. « LA PREUVE », dans la piste libre (run « prouve », pr) : le plan arrive avec ses nombres ; à chaque croisement, un angle à prouver. On ne calcule pas. Sans fin. */
  const PW = () => { const m = S5(); return (m.pw = m.pw || {}); }, pwUp = o => { const w = PW(); w[o] = Math.min(3, (w[o] || 0) + 1); }, pwDn = o => { const w = PW(); if (w[o]) w[o]--; };
  function surprise(R) {
    const w = PW(), weak = PVO.some(o => pvOk(R, o) && w[o] > 0); P.pvE = (P.pvE || 0) + 1;
    if (P.pvE < (P.pvNext || 2) && !(weak && P.pvE >= 2)) return false;
    P.pvE = 0; P.pvNext = cur() && (cur().gare || cur().pv1) ? 99 : 2 + Math.floor(Math.random() * 3);   /* 0.44 : dans la gare, une seule preuve par voie (une règle ratée avant peut en ramener une) */ return true;
  }
  function prep() {   // « LA PREUVE » : à chaque croisement, un angle déjà allumé (à prouver), et les nombres qu'il faut pour le prouver (plus, parfois, un nombre en trop)
    const w = PW(), rnd = L => L[Math.floor(Math.random() * L.length)];
    P.nodes.forEach(nd => nd.sec.forEach(s => { s.g = false; s.tg = false; s.lit = false; s.given = false; })); P.pq = [];
    P.nodes.forEach((nd, n) => {
      const m = nd.sec.length, T = nd.tw && m === 4 ? nd.tw : null, C0 = [];
      nd.sec.forEach((s, k) => {
        if (s.sq || s.g) return;
        C0.push({ k, o: "face", src: [[nd, (k + m / 2) % m]] });
        if (m === 4) C0.push({ k, o: "line", src: [[nd, (k + (Math.random() < 0.5 ? 1 : 3)) % 4]] }); else C0.push({ k, o: "line", src: rnd([[1, 2], [4, 5], [5, 1]]).map(d => [nd, (k + d) % 6]) });
        if (T) { C0.push({ k, o: "corr", src: [[T, k]] }); if (inner(nd, k) && zok()) C0.push({ k, o: "zed", src: [[T, (k + 2) % 4]] }); }
      });
      if (!C0.length) return;
      const types = PVO.filter(o => C0.some(c => c.o === o)); let tot = 0; const cum = types.map(o => (tot += 1 + 2 * (w[o] || 0))), x = Math.random() * tot, c = rnd(C0.filter(q => q.o === types[cum.findIndex(v => x < v)]));
      nd.sec[c.k].lit = true; c.src.forEach(([N, k2]) => { const s = N.sec[k2]; if (!s.sq && !s.lit) s.g = true; });
      if (Math.random() < 0.4) { const ex = nd.sec.filter((s, k) => k !== c.k && !kn(s)); if (ex.length) rnd(ex).g = true; }
      P.pq.push([n, c.k]);
    });
    if (P.pan && P.pq.length) { const nd = P.nodes[P.pq[0][0]]; P.ct = clampCam([nd.x, nd.y]); P.cam = P.ct.slice(); }   // la vue part du 1er angle à prouver
  }
  function nextProof() {
    const q = P.pq && P.pq.shift(); if (!q) return done(); const nd = P.nodes[q[0]]; if (P.trg) return tpStart(q[0], q[1], rels(nd, q[1]), () => { P.nodes.forEach(N => { N.done = true; }); P.crew++; nextProof(); });   /* 0.41 */
    proof(q[0], q[1], rels(nd, q[1]), () => { nd.done = true; P.crew++; nextProof(); });
  }
  function srcOf(pv, n2, k2) {   // cet angle peut-il dire le nombre de l'angle à prouver ? { o, r } (le chemin et sa relation) ou { bad } (le pourquoi du refus)
    const nd = P.nodes[pv.n], k = pv.k, m = nd.sec.length, T = nd.tw && m === 4 ? nd.tw : null, N = P.nodes[n2], s2 = N.sec[k2], S = i => nd.sec[(((k + i) % m) + m) % m];
    if (N === nd && k2 === k) return { bad: "C'EST LUI QU'ON PROUVE. QUEL AUTRE ANGLE TE L'A DIT ?" };
    if (N !== nd && N !== T) return { bad: "AUCUNE RÈGLE NE RELIE CES 2 CROISEMENTS. CHERCHE PLUS PRÈS." };
    if (!kn(s2)) return { bad: "CELUI-LÀ N'A PAS ENCORE SON NOMBRE." };
    if (N === nd) {
      const d = (k2 - k + m) % m;
      if (d === m / 2) return { o: "face", at: [[n2, k2]], r: { type: "face", o: s2.val, ko: k2 } };
      if (m === 4) return { o: "line", at: [[n2, k2]], r: { type: "l2", n: s2.val, sq: !!s2.sq, h0: (d === 1 ? S(0) : S(-1)).a0 } };
      const e = d <= 2 ? d : d - 6, pr = [[1, 2], [-2, -1], [-1, 1]].find(([a, b]) => (a === e || b === e) && kn(S(a)) && kn(S(b)));
      return pr ? { o: "line", at: pr.map(i => [n2, (((k + i) % m) + m) % m]), r: { type: "l3", a: S(pr[0]).val, b: S(pr[1]).val, h0: S(Math.min(0, pr[0])).a0 } } : { bad: "POUR UNE LIGNE DROITE, IL MANQUE ENCORE UN NOMBRE." };
    }
    if (k2 === k) return { o: "corr", at: [[n2, k2]], r: { type: "corr", o: s2.val, n: n2, ko: k2 } };
    if (k2 === (k + 2) % 4) return !inner(nd, k) ? { bad: "LE Z PASSE ENTRE LES 2 RAILS PARALLÈLES. CET ANGLE EST DEHORS : PARS D'UN AUTRE." } : zok() ? { o: "zed", at: [[n2, k2]], r: { type: "zed", o: s2.val, n: n2, ko: k2 } } : { bad: "PARS PLUTÔT DE L'ANGLE À LA MÊME PLACE." };
    return { bad: "CET ANGLE, LÀ-BAS, N'EST NI À LA MÊME PLACE, NI À L'AUTRE BOUT DU Z." };
  }
  const srcs = pv => { const L = [], nd = P.nodes[pv.n]; P.nodes.forEach((N, n) => { if (N !== nd && N !== nd.tw) return; N.sec.forEach((s, k) => { const c = srcOf(pv, n, k); if (c.o) L.push([n, k, c.o]); }); }); return L; };
  function took(pv, c, given) {   // l'angle de départ est montré : la règle, maintenant (les 3 règles sont mêlées à chaque preuve)
    pv.R = { ...pv.R, [c.o]: c.r }; pv.at = c.at || []; if (pv.abc) namePts(pv); pv.path = c.o; pv.step = 2; pv.help = false; pv.cur = null; pv.ord = [0, 1, 2].sort(() => Math.random() - 0.5); P.idle = 0; SND.tick();
    { const pool = pv.tw ? ["line", "face", "corr"].concat(zok() ? ["zed"] : []) : ["line", "face", "sq"], mix = L => L.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]); pv.keys = mix([c.o].concat(mix(pool.filter(o => o !== c.o)).slice(0, 2))); }   /* avec des parallèles : la bonne, et 2 des 3 autres (dire « même place » ou « le Z », plus seulement « rails parallèles ») */
    if (P.pan && !cur().fix && pv.at[0] && pv.at[0][0] !== pv.n) { const A = P.nodes[pv.n], B = P.nodes[pv.at[0][0]]; P.ct = clampCam([(A.x + B.x) / 2, (A.y + B.y) / 2]); }   /* l'angle montré est à l'autre croisement : la vue se place entre les 2, pour les voir ensemble */
    const far = c.o === "corr" || c.o === "zed";
    if (far && !pv.abc && P.pan && !cur().fix) { const U = bui(), A = P.nodes[pv.n], B = P.nodes[pv.at[0][0]], aw = U.V.w - (U.side ? 30 : 0) - 132, ah = vh(U) - 132, f = Math.min(aw / Math.max(1, Math.abs(A.x - B.x)), ah / Math.max(1, Math.abs(A.y - B.y)));   /* 0.26 : 2 croisements trop loin l'un de l'autre pour l'écran (téléphone couché) : la vue recule pour montrer les 2 angles et les rails entre eux (elle revient à la fin de la preuve) ; plancher 0,5 ; pendant ce pas, toucher ne ramène pas la vue : voir `touch` ; avec des noms d'angles, c'est `seePts` qui s'en charge, lettres comprises) */
      if (f < (P.zt || 1)) { if (pv.z0 === undefined) pv.z0 = P.zt || 1; P.zt = Math.max(zlim(f), 0.5); P.ct = clampCam([(A.x + B.x) / 2, (A.y + B.y) / 2], P.zt); } }
    if (pv.abc) seePts(pv);
    pv.rw = far ? 1 : 0; pv.rb = 0; pv.rh = false; pv.rc = -1;   /* 0.26 : d'un croisement à l'autre, il reste à dire ce qui rend les 2 angles égaux : les 2 rails parallèles (`railPick`) */
    P.msg = given ? { s: far ? "PAS GRAVE. LE NOMBRE VIENT DE CET ANGLE. QU'EST-CE QUI LES REND ÉGAUX ? TOUCHE-LE." : "PAS GRAVE. LE NOMBRE VIENT DE CET ANGLE. QUELLE RÈGLE LES RELIE ?", col: C.yel } : null; jlog("preuve : l'angle de départ montré", { chemin: c.o, donne: given ? "oui" : "non" });
    if (far && !S5().rwv) chain(["UN NOMBRE NE PASSE D'UN CROISEMENT À L'AUTRE QUE SI LES 2 RAILS SONT PARALLÈLES.", "DANS UNE PREUVE, ÇA SE DIT AUSSI."], () => {});   /* la toute 1re fois : pourquoi ce geste de plus (jamais une étape qui manque) */
  }
  /* 0.26 (la note de l'adulte, 21 décembre : « la preuve des droites parallèles a été omise, or c'est une preuve importante pour prouver ») :
     les 2 rails parallèles d'une preuve qui passe d'un croisement à l'autre ; le rail touché ; ce que le joueur a touché (« par » : un des 2 rails, « oth » : un autre rail, « ang » : un angle) */
  const railPair = pv => { const A = P.nodes[pv.n], B = pv.at && pv.at[0] ? P.nodes[pv.at[0][0]] : null; if (!B || B === A) return []; const shr = A.L.find(l => B.L.includes(l)); return [A.L.find(l => l !== shr), B.L.find(l => l !== shr)].filter(Boolean); };
  const railD = (l, q) => { const u = [Math.cos(rad(l.d)), Math.sin(rad(l.d))], t = clamp((q[0] - l.x) * u[0] + (q[1] - l.y) * u[1], l.e0 - 24, l.e1 + 24); return Math.hypot(q[0] - l.x - u[0] * t, q[1] - l.y - u[1] * t); };
  const railAt = (pv, q, tp, to) => { const pr = railPair(pv); let dp = 1e9, dO = 1e9; P.lines.forEach(l => { const d = railD(l, q); if (pr.includes(l)) dp = Math.min(dp, d); else dO = Math.min(dO, d); }); return dp <= tp && dp <= dO + 4 ? "par" : dO <= to ? "oth" : dp <= tp ? "par" : null; };
  const railNm = pv => { if (!(pv.abc && pv.sn && pv.sn.length && SAVE.rd && SAVE.rd.dv)) return null; const nd = P.nodes[pv.n], shr = nd.L.find(l => P.nodes[pv.at[0][0]].L.includes(l)), rn = N => N.pts[0].ln !== shr ? "(" + lt(N.pts[0].key) + lt(N.pts[1].key) + ")" : "(" + lt(N.pts[1].key) + lt(N.pts[2].key) + ")"; return [rn(pv.sn[0]), rn(pv.tn)]; };
  function railPick(kind) {
    const pv = P.pv, m = S5(); if (!pv || !pv.rw || P.wait || P.lock) return; P.idle = 0;
    if (kind === "par") { const nm = railNm(pv); pv.rw = 0; pv.rk = 1; m.rwv = true; save(); SND.tick(); P.msg = { s: "OUI : " + (nm ? nm[0] + " // " + nm[1] : "LES 2 RAILS ROSES SONT PARALLÈLES") + ". ET LA RÈGLE ?", col: C.grn }; return jlog("preuve : les rails parallèles dits", { du_premier_coup: pv.rb ? "non" : "oui" }); }
    if (m.rwv) pv.miss++; pv.rb++; SND.no(); jlog("preuve : autre chose touché que les rails parallèles", { quoi: kind === "oth" ? "un autre rail" : "un angle" });   /* (la 1re fois, c'est une découverte : rien n'est compté) */
    if (pv.rb >= 3) { pv.rw = 0; pv.rk = 1; m.rwv = true; save(); P.msg = { s: "PAS GRAVE : IL FALLAIT DIRE QUE LES 2 RAILS ROSES SONT PARALLÈLES. ET LA RÈGLE ?", col: C.yel }; return; }   // 3e refus : le jeu le dit, sans juger
    if (pv.rb >= 2) pv.rh = true; P.msg = { s: kind === "oth" ? "CE RAIL COUPE LES 2 AUTRES. LESQUELS SONT PARALLÈLES ?" : "TU AS DÉJÀ L'ANGLE. IL MANQUE CE QUI REND LES 2 ANGLES ÉGAUX.", col: C.ora };
  }
  function railTouch(q) {   /* loin des croisements, un rail se touche large (30 px) ; près d'un croisement, le doigt est dans un angle : il faut être sur le rail même (11 px), sinon c'est l'angle qui est touché (jamais « les rails » par hasard en retouchant l'angle) ; sur le croisement des 2 angles : le rail rose, puisque c'est lui qu'on attend */
    const pv = P.pv; if (P.nodes.some(nd => nd.sec.some(s => Math.hypot(q[0] - s.lx, q[1] - s.ly) < 22))) return railPick("ang");
    const mine = [P.nodes[pv.n], pv.at && pv.at[0] ? P.nodes[pv.at[0][0]] : null].filter(Boolean); if (mine.some(N => Math.hypot(q[0] - N.x, q[1] - N.y) < 12)) return railPick("par");
    const z = Math.max(0.5, P.z || 1), near = P.nodes.some(N => Math.hypot(q[0] - N.x, q[1] - N.y) <= 62), r = near ? railAt(pv, q, 11 / z, 11 / z) : railAt(pv, q, 30 / z, 26 / z); if (r) return railPick(r); if (secAt(q)) railPick("ang");   /* (vue reculée : le doigt garde la même largeur) */
  }
  function pointAt(n2, k2) {
    const pv = P.pv; if (!pv || !pv.point || pv.step !== 1 || P.wait || P.lock) return; const c = srcOf(pv, n2, k2); P.idle = 0;
    if (!c.bad) return took(pv, c, false);
    pv.miss++; pv.bad++; SND.no(); jlog("preuve : angle montré refusé", { dit: c.bad });
    if (pv.bad >= 3) { const a = srcs(pv)[0]; if (a) return took(pv, srcOf(pv, a[0], a[1]), true); }   // 3e refus : le jeu le montre, sans juger
    if (pv.bad >= 2) pv.help = true; P.msg = { s: c.bad, col: C.ora };
  }
  const secAt = q => {   // l'angle sous le doigt, qu'il ait son nombre ou non
    let lab = null, ld = 24; P.nodes.forEach((nd, n) => nd.sec.forEach((s, k) => { const d = Math.hypot(q[0] - s.lx, q[1] - s.ly); if (d < ld) { ld = d; lab = [n, k]; } })); if (lab) return lab;
    let best = null, bd = 124; P.nodes.forEach((nd, n) => { const d = Math.hypot(q[0] - nd.x, q[1] - nd.y); if (d < bd) { bd = d; best = n; } }); if (best === null || bd < 8) return null;
    const nd = P.nodes[best], ang = (deg(Math.atan2(q[1] - nd.y, q[0] - nd.x)) + 360) % 360, k = nd.sec.findIndex(s => ((ang - s.a0 + 360) % 360) < s.w); return k >= 0 ? [best, k] : null;
  };
  function arrive() {
    const st = cur(), pl = st.mk(), n0 = st.keep ? P.nodes.length : 0; Object.assign(P, { z: 1, zt: 1, fl: [], mode: "play", sel: null, typed: "", msg: null, wait: null, ai: 0, eqOn: false, idle: 0, drag: null, lock: true, pv: null, cq: null, turned: false, betDone: false, guess: null, zs: null, tfx: null, tfa: null, rcd: false, ycd: false, qcd: false, lcd: false, lq: null, lqDone: false, lqBad: false, lqHi: null, tp: null, tpN: 0, tpBad: false, tz: null, pq: null, abc: {}, pool: [...ABC].sort(() => Math.random() - 0.5), dyT: 0, gah: false, nb0: SND.nb || 0 }); if ((st.gare || st.pv1) && st.pvS) { P.pvE = 0; P.pvNext = 1; }   /* 0.44 : dans la gare, la voie des croisements demande une preuve dès le 1er angle qui peut se prouver */
    if (st.keep) { P.lines.push(...pl.lines); P.nodes.push(...pl.nodes); } else { P.lines = pl.lines; P.nodes = pl.nodes; } P.vie = pl.vie ? { kind: pl.vie, seen: false, t: 0, miss: 0, go: null } : null; P.vo = pl.vo || null;   /* 0.45 */ P.ivs = pl.inv || null; P.iv = null; P.als = pl.ali || null; P.al = null; P.tq = null; P.ag = null; P.trg = pl.trg || null; P.fit = pl.fit || null; trgZoom(); P.mt = null; P.mtFx = null; P.mtShow = null; P.mtHi = null; P.mtSq = null; P.mtm = !!st.mt; P.rp = st.rap ? { left: st.rap, lim: st.rap < 9, rows: st.rows || 2, rt: 9, on: null, used: 0, help: false, fit: true, fs: 16 } : null; P.cs = pl.cs && P.rp ? Object.assign({ moved: false, done: false, given: false, ghost: null, an: null }, pl.cs) : null; if (P.cs) P.rp.on = { n: 0, k: 0, side: pl.cs.side, t: 0 };   /* 0.31 */   /* 0.35 */   /* 0.36 */
    const xs = P.nodes.map(n => n.x), ys = P.nodes.map(n => n.y); P.box = pl.box ? pl.box.slice() : pl.bw ? [0, 0, pl.bw, pl.bh] : [Math.min(...xs) - 150, Math.min(...ys) - 140, Math.max(...xs) + 150, Math.max(...ys) + 140];
    link(P.nodes); P.cib = !!st.cib; { const U = bui(); P.pan = !st.fix && !st.rap && (P.box[2] - P.box[0] > U.V.w || P.box[3] - P.box[1] > vh(U)); P.zmin = P.pan ? clamp(Math.min(U.V.w / (P.box[2] - P.box[0]), vh(U) / (P.box[3] - P.box[1])), 0.3, 1) : 1; if (P.als) { P.pan = true; P.zmin = 0.3; } }   // (fix : les 2 croisements tiennent à l'écran, la vue reste au milieu ; « tout droit ? » règle sa vue lui-même : alView)
    if (st.sort && P.nodes[0].mute) { const U = bui(); P.z = P.zt = clamp(Math.min(U.V.w, vh(U)) / 2 / 155, 1, 1.3); }   /* (0.34 : un point à trier à l'œil : en grand quand l'écran a la place, le grand carré doit tenir en entier) */
    if (st.rap) { const U = bui(); P.z = P.zt = clamp((Math.min(U.V.w, vh(U)) / 2 - 3) / (P.cs ? RAPR + 16 : RAPR), 0.9, 1.5); }   /* (0.35 : le rapporteur doit tenir en entier, quel que soit son sens) */
    const mid = [(P.box[0] + P.box[2]) / 2, (P.box[1] + P.box[3]) / 2], f = pl.bw ? P.nodes.slice().sort((a, b) => Math.hypot(a.x - mid[0], a.y - mid[1]) - Math.hypot(b.x - mid[0], b.y - mid[1]))[0] : P.nodes[n0];
    P.ct = clampCam(P.pan ? [f.x, f.y] : mid); if (!st.keep) P.cam = P.ct.slice();
    if (st.pr) { if (P.trg) prepT(); else prep(); }
    if (st.id === "touche") intro("croisement", "touche"); if (st.id === "trois") intro("trois", "trois"); if (P.nodes.some(n => n.sec.some(s => s.sq))) KNOWN.add("carre");
    jlog("plan", { n: P.k + 1, nom: st.id, croisements: P.nodes.length, angles: left(), jeu: P.cib ? "les cibles" : "tout allumer", se_promene: P.pan ? "oui" : "non" });
    const ready = () => { P.lock = false; P.idle = 0; if (vieOff()) { P.vie.go = ready; return; }   /* 0.45 : d'abord toucher le sommet de la chose : les rails ne sont pas encore là */ if (st.lq && !P.lqDone) return lqStart(st.lq(), () => { P.lqDone = true; ready(); }); if (st.lq && left() === 0) return done();   /* 0.42 : d'abord lire et marquer la figure ; le calcul vient après */ if ((st.sum || st.sort || st.mt) && left() === 0) return done(); if (P.als) return alStart(); if (st.pr) return nextProof(); if (ask() && !st.tap) select(ask()[0], ask()[1], true); };
    const hk = isJ() ? "jhello" : "hello", h = st.hello && !(st.card && S5()[hk]) ? st.hello : P.run === "conf" ? ["CONFIRME TA CARTE : 2 CROISEMENTS DU PREMIER COUP."] : P.run === "jconf" ? ["CONFIRME TA CARTE : LES CROISEMENTS SANS NOMBRE, DU PREMIER COUP."] : null;
    if (P.als) alView(true); else if (P.ivs) { if (h) invView(!st.keep); else { invNear(); P.cam = P.ct.slice(); } }   /* 0.27 : « UN RAIL ROSE ET 2 RAILS BLEUS » se dit devant tous les rails */
    if (h) chain(h, () => { if (st.card) { S5()[hk] = true; save(); } if (st.pr) { S5().prh = true; save(); } if (P.ivs) invNear(); ready(); }); else ready();
  }
  P.enter = (run, o = {}) => {
    const m = S5(); KNOWN.clear(); INTROS.length = 0; ["angle", "carre", "plat", "degre", "calcul", "question", "tordu", "cases"].forEach(x => KNOWN.add(x));
    if (abcOn() || run === "abc" || run === "gare" || run === "vie" || o.fam === "abc" || o.fam === "vie") ["lettres", "chapeau"].forEach(x => KNOWN.add(x));   /* (présentés à la radio) */
    P.crew = 0; P.gain = 0; P.gainP = 0; P.pvn = 0; P.ivOk = 0; P.ivN = 0; P.ivDit = 0; P.iv = null; P.al = null; P.alOk = 0; P.alN = 0; P.twon = false; P.owon = false; P.rwon = false; P.ywon = false; P.qwon = false; P.lwon = false; P.tgG = null; P.gwon = false; P.mwon = false; P.bwon = false; P.wwon = false; P.pv = null; P.confOk = 0; P.show = false; P.k = 0; P.t = 0; P.panned = false; P.zoomed = false;
    if (P.pvNext > 9) P.pvNext = 0;   /* 0.44 : (la gare l'avait repoussée) */ if (!P.pvNext) { P.pvE = 0; P.pvNext = 1 + Math.floor(Math.random() * 3); }
    if (run === "menu") { P.mode = "menu"; P.pm = false; P.run = "libre"; P.cib = !!m.cib; return jlog("le grand plan ouvert (choix)"); }
    if (run === "pmenu") { P.mode = "menu"; P.pm = true; P.run = "prouve"; return jlog("la preuve sans fin ouverte (choix)"); }
    P.run = run === "libre" ? "libre" : run === "prouve" ? "prouve" : run === "preuve" ? "preuve" : run === "inv" ? "inv" : run === "cote" ? "cote" : run === "donc" ? "donc" : run === "ali" ? "ali" : run === "tri" ? "tri" : run === "tour" ? "tour" : run === "aigu" ? "aigu" : run === "rap" ? "rap" : run === "cons" ? "cons" : run === "mots" ? "mots" : run === "trg" ? "trg" : run === "iso" ? "iso" : run === "prt" ? "prt" : run === "abc" ? "abc" : run === "gare" ? "gare" : run === "vie" ? "vie" : run === "paral" ? (canConfJ() ? "jconf" : m.jcard ? "jencore" : m.jv ? "jfig" : "jtout") : canConf() ? "conf" : m.card ? "encore" : m.vu ? "figures" : "tout";
    if (P.run !== "tout") ["croisement", "pave", "trois"].forEach(x => KNOWN.add(x));
    if (P.run === "libre") { P.taille = o.t || P.taille || 1; P.list = [{ id: "libre" + P.taille, mk: () => m.jcard && Math.random() < 0.5 ? makeP(P.taille) : make(P.taille, P.taille > 1 && Math.random() < 0.5 ? { conc: true, kmin: P.taille === 2 ? 4 : 5, kmax: P.taille === 2 ? 4 : 8 } : P.taille === 2 ? { perp: Math.random() < 0.5 } : {}), free: true, lib: true, cib: !!m.cib, pvAll: !!(m.pv && m.pvOn), pvS: !!(m.pv && !m.pvOn), pt: true }]; if (m.qv && Math.random() < 0.3) P.list = [Object.assign({ id: "libretri", mk: tgMk(prtRand), lib: true, tps: true }, IB)]; }   /* 0.41 : une fois la preuve du triangle vue, un triangle vient de temps en temps à la place des rails */
    else if (P.run === "prouve") { P.taille = o.t || P.taille || 1; P.list = [{ id: "prouve" + P.taille, mk: () => m.jcard && Math.random() < 0.5 ? makeP(P.taille) : make(P.taille, P.taille === 2 ? { perp: Math.random() < 0.5 } : {}), free: true, lib: true, cib: true, pt: true, pr: true, hello: m.prh ? null : ["ICI, LES NOMBRES SONT DÉJÀ LÀ. TU NE CALCULES PAS.", "POUR L'ANGLE ENTOURÉ : TOUCHE L'ANGLE QUI TE L'A DIT, PUIS CHOISIS LA RÈGLE."] }]; if (m.qv && Math.random() < 0.3) P.list = [Object.assign({ id: "prouvetri", mk: tgMk(prtRand), lib: true, pr: true }, IB)]; }
    else if (P.run === "preuve") P.list = PREUVE().slice(m.pvu ? 1 : 0);
    else if (P.run === "jconf") P.list = [{ id: "jconf", mk: () => makeP(2), free: true, conf: true, cib: true }];
    else if (P.run === "jencore") P.list = [{ id: "jencore1", mk: () => makeP(1), free: true, cib: true, pvAll: !!(m.pv && m.pvOn), pvS: !!(m.pv && !m.pvOn), pt: true }, { id: "jencore2", mk: () => makeP(2), free: true, cib: true, pvAll: !!(m.pv && m.pvOn), pvS: !!(m.pv && !m.pvOn), pt: true }];
    else if (P.run === "inv") P.list = o.again ? [1, 2, 3, 4].map(i => ({ id: "invr" + i, mk: invRand, free: true, cib: true, cahier: true })) : INV();   /* (ENCORE, à la fin : 4 plans au hasard, autant de fois qu'on veut) */
    else if (P.run === "cote") P.list = o.again ? [1, 2, 3, 4].map(i => ({ id: "cotr" + i, mk: coMk(), cib: true, fix: true })) : COTE();   /* 0.29 (ENCORE, à la fin : 4 plans au hasard) */
    else if (P.run === "donc") P.list = o.again ? [1, 2, 3, 4].map(i => ({ id: "dnr" + i, mk: invRandC, free: true, cib: true, cahier: true, dit: true })) : DONC(); else if (P.run === "ali") P.list = o.again ? [1, 2, 3, 4].map(i => ({ id: "alr" + i, mk: aliRand, free: true, cib: true, cahier: true })) : ALI(); else if (P.run === "tri") P.list = TRI(); else if (P.run === "vie") P.list = o.again ? vieMix(false) : VIE();   /* 0.45 (ENCORE : les 3 choses au hasard) */ else if (P.run === "gare") { P.list = GARE(); P.k = clamp(S5().xg.k || 0, 0, P.list.length - 1); }   /* 0.44 : on reprend à la voie où on en était */ else if (P.run === "tour") P.list = o.again ? [1, 2, 3, 4].map(i => ({ id: "tor" + i, mk: tourRand, free: true, ocase: true })) : TOUR(); else if (P.run === "aigu") P.list = o.again ? [1, 2, 3, 4].map(i => ({ id: "agr" + i, mk: agMk, free: true, gcase: true })) : AIGU(); else if (P.run === "rap") P.list = o.again ? [1, 2, 3, 4].map(i => ({ id: "rpr" + i, mk: rapMk, free: true, mcase: true })) : RAP(); else if (P.run === "cons") P.list = o.again ? [1, 2, 3, 4].map(i => ({ id: "csr" + i, mk: consRand, free: true, rap: 9, ccase: true })) : CONS(); else if (P.run === "mots") P.list = o.again ? [1, 2, 3, 4].map(i => ({ id: "mor" + i, mk: moMk, free: true, wcase: true })) : MOTS(); else if (P.run === "trg") P.list = o.again ? [1, 2, 3, 4].map(i => ({ id: "tgr" + i, mk: tgMk(trgRand), cib: true, fix: true, free: true, trg: true, trule: true, rcase: true })) : TRG(); else if (P.run === "iso") P.list = o.again ? [1, 2, 3, 4].map(i => Object.assign({ id: "isr" + i, mk: tgMk(isoRand), ycase: true }, IB)) : ISO(); else if (P.run === "prt") P.list = o.again ? [1, 2, 3, 4].map(i => Object.assign({ id: "ptr" + i, mk: tgMk(prtRand), tpr: true, qcase: true }, IB)) : PRT(); else if (P.run === "abc") P.list = o.again ? [1, 2, 3, 4].map(i => Object.assign({ id: "abr" + i, mk: tgMk(abcRand), lq: lqRand, tpr: true, lcase: true }, IB)) : TABC();   /* 0.42 */   /* 0.41 */   /* 0.40 */   /* 0.39 */   /* 0.30 (ENCORE, à la fin : 4 plans au hasard) */
    else if (isJ()) P.list = PARAL().filter(q => (q.id !== "jpv" || m.pvu || SAVE.dev) && (P.run === "jtout" || (q.id !== "jum" && (q.id !== "zed" || !m.zv)))).concat(MIXP());
    else P.list = P.run === "conf" ? [{ id: "conf", mk: () => make(1), free: true, conf: true }] : P.run === "encore" ? [{ id: "encore1", mk: () => make(1), free: true, pvAll: !!(m.pv && m.pvOn), pvS: !!(m.pv && !m.pvOn), pt: true }, { id: "encore2", mk: () => make(2, { conc: true, kmin: 4, kmax: 4 }), free: true, pvAll: !!(m.pv && m.pvOn), pvS: !!(m.pv && !m.pvOn), pt: true }] : (P.run === "tout" ? STORY().slice(0, 2) : []).concat(STORY().slice(2), MIX());
    if (o.fam) { P.run = o.fam === "croix" ? "tout" : o.fam === "preuve" ? "preuve" : o.fam === "inv" ? "inv" : o.fam === "cote" ? "cote" : o.fam === "donc" ? "donc" : o.fam === "ali" ? "ali" : o.fam === "tri" ? "tri" : o.fam === "tour" ? "tour" : o.fam === "aigu" ? "aigu" : o.fam === "rap" ? "rap" : o.fam === "cons" ? "cons" : o.fam === "mots" ? "mots" : o.fam === "trg" ? "trg" : o.fam === "iso" ? "iso" : o.fam === "prt" ? "prt" : o.fam === "abc" ? "abc" : o.fam === "vie" ? "vie" : "jtout"; P.list = FAMS()[o.fam]; P.k = clamp(o.k || 0, 0, P.list.length - 1); ["croisement", "pave", "trois"].forEach(x => KNOWN.add(x)); }   // l'adulte entre à un moment précis
    jlog("DÉPART", { partie: "le grand plan (" + P.run + ")", ecran: W + "×" + H, avec_preuve: P.list.some(l => l.pvAll || l.pvk) ? "oui" : "non" }); arrive();
  };
  function rels(nd, k) {   // d'où ce nombre peut venir, en un seul pas, avec ce qui est déjà connu à ce croisement : les 2 chemins (la ligne droite, l'angle en face)
    if (nd.star) { const o = nd.sec.filter((q, i) => i !== k); return { face: null, line: null, corr: null, zed: null, coin: null, tour: o.every(kn) ? { type: "tour", o: o.map(q => q.val), sq: o.some(q => q.sq) } : null }; }   /* 0.33 : autour d'un point d'où partent des demi-rails, un seul chemin : le tour complet, avec TOUS les autres */
    const m = nd.sec.length, S = i => nd.sec[(((k + i) % m) + m) % m], face = kn(S(m / 2)) ? { type: "face", o: S(m / 2).val, ko: (k + m / 2) % m } : null; let line = null;
    if (m === 4) { const n = kn(S(1)) ? S(1) : kn(S(-1)) ? S(-1) : null; if (n) line = { type: "l2", n: n.val, sq: !!n.sq, h0: (n === S(1) ? S(0) : S(-1)).a0 }; }
    else { const w = [[1, 2], [-2, -1], [-1, 1]].find(([a, b]) => kn(S(a)) && kn(S(b))); if (w) line = { type: "l3", a: S(w[0]).val, b: S(w[1]).val, h0: S(Math.min(0, w[0])).a0 }; }   // (h0 : où commence la ligne droite que ces angles remplissent)
    let corr = null, zed = null, coin = null; const T = nd.tw;   // avec 2 rails parallèles : l'angle à la même place de l'autre croisement, et (entre les 2 rails) celui du Z
    if (T && m === 4) { const n = P.nodes.indexOf(T), kz = (k + 2) % 4; if (kn(T.sec[k])) corr = { type: "corr", o: T.sec[k].val, n, ko: k }; if (inner(nd, k) && kn(T.sec[kz])) zed = { type: "zed", o: T.sec[kz].val, n, ko: kz }; if (inner(nd, k) && cok()) { const kc = coK(nd, k); if (kc != null && kn(T.sec[kc])) coin = { type: "coin", o: T.sec[kc].val, n, ko: kc }; } }
    let tri = null; if (nd.zq && nd.zq[k]) { const q = nd.zq[k], T2 = P.nodes[q.n]; if (T2 && kn(T2.sec[q.ko])) zed = { type: "zed", o: T2.sec[q.ko].val, n: q.n, ko: q.ko }; }   /* 0.39 : le triangle : le Z entre un angle du triangle et son double, là où passe le rail rose */
    if (nd.t3 && nd.t3[k]) { const o = nd.t3[k].map(([n2, k2]) => P.nodes[n2].sec[k2]); if (o.every(kn)) tri = { type: "tri", a: o[0].val, b: o[1].val, sq: o.some(q => q.sq), at: nd.t3[k] }; }   /* (les 2 autres angles du triangle sont connus : 180° moins eux 2) */
    let iso = null, half = null, equi = null;   /* 0.40 : le petit trait : l'angle de même mesure a son nombre ; ou l'angle d'entre les 2 traits ; ou 3 traits et aucun nombre */
    if (nd.iq && nd.iq[k]) { const t = nd.iq[k].find(([n2, k2]) => kn(P.nodes[n2].sec[k2])); if (t) iso = { type: "iso", o: P.nodes[t[0]].sec[t[1]].val, n: t[0], ko: t[1] }; }
    if (nd.ia && nd.ia[k]) { const a = P.nodes[nd.ia[k][0]].sec[nd.ia[k][1]]; if (kn(a)) half = { type: "half", o: a.val, sq: !!a.sq }; }
    if (nd.e3 && k === nd.ki) equi = { type: "equi" };
    return { face, line, corr, zed, coin, tri, iso, half, equi };
  }
  const zok = () => !!(S5().zv || P.run === "trg" || (cur() && cur().zshow)), trok = () => !!(S5().rr || (cur() && cur().trule)), iok = () => !!(((S5().yr || 0) & 2) || (cur() && cur().irule));   /* (0.39 : la règle du triangle n'aide qu'une fois dite) */   // le chemin du Z ne sert qu'une fois vu (ou dans le plan qui le fait voir)
  const rel = (nd, k) => { const r = rels(nd, k); if (nd.star) return r.tour; return (S5().vu ? r.face || r.line : r.line || r.face) || r.corr || (zok() ? r.zed : null) || r.coin || (iok() ? r.iso : null) || (trok() ? r.tri : null) || (iok() ? r.half || r.equi : null); };   // (avant d'avoir vu la règle de la croix, l'aide passe par la ligne droite ; ce qui est à ce croisement passe avant ce qui vient de l'autre)
  const say = (r, v) => !r ? "IL FAIT " + v + "°." : r.type === "iso" ? "MÊME MESURE ¶ QUE LE " + r.o + "° : " + v + "°." : r.type === "half" ? "180° − " + r.o + "° = " + (180 - r.o) + "°. ¶ SA MOITIÉ : " + v + "°." : r.type === "equi" ? "180° PARTAGÉ ¶ EN 3 : " + v + "°." : r.type === "tour" ? r.o.join("° + ") + "° + " + v + "° = 360°." : r.type === "corr" ? "MÊME PLACE QUE LE " + r.o + "° : " + v + "°." : r.type === "zed" ? (S5().zv ? "LE Z AVEC LE " + r.o + "° : " + v + "°." : "COMME LE " + r.o + "°, APRÈS UN DEMI-TOUR : " + v + "°.") : r.type === "coin" ? "DU MÊME CÔTÉ QUE LE " + r.o + "° : " + r.o + "° + " + v + "° = 180°." : r.type === "face" ? "EN FACE DU " + r.o + "° : " + v + "°." : r.type === "l2" ? r.n + "° + " + v + "° = 180°." : r.a + "° + " + r.b + "° + " + v + "° = 180°.";
  function why(st, s, r, v) {
    if (st.pred && P.ai === 0) return s.miss === 1 ? (loin(P.nodes[0]) ? "GLISSE VERS L'AUTRE CROISEMENT : EN FACE DU 50° ?" : "REGARDE L'AUTRE CROISEMENT : EN FACE DU 50° ?") : "LÀ-BAS : 50° EN FACE DE 50°. ET ICI ?";
    const nd = P.nodes[P.sel.n];
    if (!r && P.rp) return "PAS TOUT DE SUITE : ¶ MESURE D'ABORD ¶ LES AUTRES ANGLES.";   /* 0.35 */
    if (!r && nd.trg) return nd.zq && nd.sec.length === 6 ? "PAS TOUT DE SUITE : ¶ D'ABORD SES 2 VOISINS." : P.nodes.some(o => o !== nd && o.trg && !kn(o.sec[o.ki]) && o.sec.some((q, j) => j !== o.ki && !q.hid && kn(q))) ? "UN NOMBRE EST DEHORS. ¶ D'ABORD SON VOISIN." : "PAS TOUT DE SUITE : ¶ IL FAUT 2 NOMBRES.";   /* 0.39 */
    if (r && r.type === "iso") return v === 180 - 2 * r.o ? "ÇA, C'EST LE 3e ANGLE. ¶ ICI : COMME LE " + r.o + "°." : v === 180 - r.o ? "PAS 180° À EUX 2. ¶ ICI : LA MÊME MESURE." : "2 PETITS TRAITS : ¶ ICI, LA MÊME MESURE.";   /* 0.40 : un pourquoi tient en 2 lignes de 240 au plus (téléphone couché, au-dessus du pavé) */
    if (r && r.type === "half") return v === 180 - r.o ? v + "°, C'EST POUR LES 2. ¶ PRENDS LA MOITIÉ." : v === r.o ? "ÉGAL À L'AUTRE ANGLE, ¶ PAS AU " + (r.sq ? "PETIT CARRÉ." : r.o + "°.") : r.sq ? "LE PETIT CARRÉ : 90°. ¶ IL RESTE 90° POUR 2." : "180° − " + r.o + "°, ¶ PUIS LA MOITIÉ.";
    if (r && r.type === "equi") return v === 180 ? "180°, C'EST À EUX 3. ¶ PARTAGE EN 3." : v === 90 ? "PAS DE PETIT CARRÉ. ¶ 180° PARTAGÉ EN 3." : "3 PETITS TRAITS : ¶ ICI, LA MÊME MESURE.";
    if (r && r.type === "tri") { const s0 = r.a + r.b, o = r.sq ? (r.a === 90 ? r.b : r.a) : null; return r.sq && v === 180 - o ? "LE PETIT CARRÉ COMPTE : ¶ IL VAUT 90°." : v === s0 ? v + "°, C'EST " + r.a + "° + " + r.b + "°. ¶ ENLÈVE-LE DE 180°." : v === 180 - r.a || v === 180 - r.b ? "UN SEUL NOMBRE ENLEVÉ. ¶ ENLÈVE LES 2 DE 180°." : v === 360 - s0 ? "360°, C'EST LE TOUR. ¶ UN TRIANGLE : 180°." : v === r.a || v === r.b ? "PAS FORCÉMENT ÉGAUX. ¶ UN TRIANGLE : 180°." : "DANS UN TRIANGLE : ¶ 180° À EUX 3."; }   /* (chaque moitié tient sur une ligne à 320 : le calcul à trous est juste dessous) */
    if (!r) return nd.tw && nd.tw.sec.some(kn) ? "COMMENCE PAR UN ANGLE À LA MÊME PLACE QU'UN ANGLE QUI A SON NOMBRE." : "PAS TOUT DE SUITE : COMMENCE PAR UN ANGLE VOISIN D'UN NOMBRE.";
    if (r.type === "tour") { const s0 = r.o.reduce((a, b) => a + b, 0); return r.sq && v === 450 - s0 ? "LE PETIT CARRÉ COMPTE : ¶ IL VAUT 90°." : v === s0 ? v + "° : TOUS LES AUTRES. ¶ LE TOUR COMPLET : 360°." : v === 180 - s0 || r.o.some(o => v === 180 - o) ? "PAS DE LIGNE DROITE ICI. ¶ LE TOUR COMPLET : 360°." : r.o.includes(v) ? "RIEN NE LES DIT ÉGAUX. ¶ LE TOUR COMPLET : 360°." : "TOUT AUTOUR D'UN POINT : ¶ 360° À EUX " + (r.o.length + 1) + "."; }   /* 0.33 (chaque moitié tient sur une ligne à 320 : le calcul à trous est juste dessous) */
    if (r.type === "corr") return v === 180 - r.o ? "RAILS PARALLÈLES : À LA MÊME PLACE, C'EST LE MÊME NOMBRE." : "RAILS PARALLÈLES : REGARDE L'ANGLE À LA MÊME PLACE, LÀ-BAS.";
    if (r.type === "coin") return v === r.o ? "PAS ÉGAUX ICI : ILS SONT DU MÊME CÔTÉ. À EUX 2 : 180°." : "ENTRE LES 2 RAILS, DU MÊME CÔTÉ : 180° À EUX 2.";   /* 0.29 */
    if (r.type === "zed") return S5().zv ? "SUIS LE Z : À L'AUTRE BOUT DU CHEMIN, L'ANGLE A LE MÊME NOMBRE." : "LE CALQUE L'A MONTRÉ : UN DEMI-TOUR, ET LE MÊME NOMBRE.";   // (le mot « Z » ne vient qu'après)
    if (!nd.tw && nd.sec.length === 4 && !r.sq && !(r.type === "face" && v === 180 - r.o) && !(r.type === "l2" && v === r.n) && P.nodes.some(o => o !== nd && !o.tw && o.L.some(l => nd.L.includes(l)) && o.sec.some(q => kn(q) && (q.val === v || (cok() && q.val === 180 - v)))) && (P.lines.some(l => l.par) || /^(pasp|cot)/.test(st.id)))
      return (P.ivs ? "PARALLÈLE ? ON NE SAIT PAS ENCORE. SERS-TOI DU " : "PAS DE RAILS ROSES ICI : PAS PARALLÈLES. SERS-TOI DU ") + (r.type === "face" ? r.o : r.n) + "°.";   // il a recopié un nombre de l'autre croisement : la règle ne vaut que pour des parallèles
    if (r.type === "face") return v === 180 - r.o ? "IL EST EN FACE DU " + r.o + "°, PAS À CÔTÉ." : "REGARDE L'ANGLE EN FACE : " + r.o + "°.";
    if (r.type === "l3") return "3 ANGLES SUR UNE LIGNE DROITE : 180° À EUX 3.";
    if (r.sq) return "SON VOISIN A LE PETIT CARRÉ : 90° + ? = 180°.";
    return v === r.n ? "TU AS RECOPIÉ LE NOMBRE DE SON VOISIN. À EUX 2, ILS FONT UNE LIGNE DROITE : 180°." : v === 90 - r.n ? "PAS DE PETIT CARRÉ ICI. SON VOISIN ET LUI FONT UNE LIGNE DROITE : 180°." : "SON VOISIN ET LUI FONT UNE LIGNE DROITE : 180° À EUX 2.";
  }
  function select(n, k, auto) {
    const st = cur(), nd = P.nodes[n], s = nd.sec[k], a = ask(); if (kn(s) || s.out || P.lock || P.wait || P.pv || P.cq) return;
    if (a && (a[0] !== n || a[1] !== k)) { P.msg = { s: "PAS ENCORE CELUI-LÀ : CELUI QUI CLIGNOTE.", col: C.wht }; return jlog("un autre angle touché (sans effet)"); }
    if (!auto && P.sel && P.sel.n === n && P.sel.k === k && !s.given) { P.sel = null; P.typed = ""; P.eqOn = false; P.idle = 0; P.msg = null; if (P.rp) P.rp.on = null; SND.tick(); return jlog("angle retiré (retouché)"); }   /* 0.23 : retoucher l'angle choisi le retire (l'adulte, 21 décembre : « désélectionner ») ; ce qui était écrit s'efface, rien n'est compté */
    P.sel = { n, k }; P.typed = s.given ? String(s.val) : ""; P.eqOn = s.miss >= (st.eqAfter || 1); P.idle = 0; if (!auto) { P.msg = null; SND.tick(); } intro("pave", st.id + "-pave"); see(nd); if (P.rp) rapSel(n, k);
  }
  function light() {
    const st = cur(), n = P.sel.n, k = P.sel.k, nd = P.nodes[n], s = nd.sec[k], R = rels(nd, k), r = rel(nd, k), m = S5(), first = !!(st.pred && P.ai === 0 && st.asks);
    const tpq = !s.given && !!nd.trg && tpWant(st, n, k, R), pvq = !nd.trg && !s.given && PVO.some(o => pvOk(R, o)) && (st.pvk ? st.pvk.some(a => a[0] === n && a[1] === k) : st.pvAll ? !nd.pvd : !!st.pvS && surprise(R));   // cet angle demande sa preuve (jamais celui dont la réponse a été donnée)
    s.lit = true; P.tz = nd.zq && nd.sec.length === 6 && nd.zq[k] ? k : null; SND.clack(); jlog("angle allumé", { plan: st.id, croisement: n + 1, valeur: s.val, ratés: s.miss, donné: s.given ? "oui" : "non" });
    P.msg = pvq || tpq ? null : { s: first ? (s.given ? "" : "OUI : " + s.val + "°. ") + "VÉRIFIE AVEC SES VOISINS." : say(r, s.val), col: C.grn }; P.sel = null; P.typed = ""; P.eqOn = false; P.idle = 0;   // (avant une preuve, le jeu ne dit pas d'où vient le nombre)
    if (P.rp) rapLit(n, k);   /* 0.35 */
    const adv = () => { advance(st, nd); };
    if (tpq) tpStart(n, k, R, adv); else if (pvq) proof(n, k, R, adv); else adv();   /* 0.41 : dans un triangle, la preuve a sa propre façon */
  }
  function advance(st, nd) {   // la suite, une fois l'angle allumé (et prouvé, si la preuve était demandée)
    const m = S5();
    if (!nd.done && !nd.sec.some(need)) {
      nd.done = true; P.crew++; SND.win(); const clean = nd.miss === 0; jlog("croisement allumé", { croisement: P.nodes.indexOf(nd) + 1, du_premier_coup: clean ? "oui" : "non" });
      const J = isJ(), ck = J ? "jc" : "c", cnt = !J || !!nd.dep;   // (les parallèles : seul un croisement SANS nombre compte, c'est lui qui demande la règle)
      if (clean && cnt && st.card && (m[ck] || 0) < 3) { m[ck] = (m[ck] || 0) + 1; jlog("case gagnée", { carte: J ? "parallèles" : "croix", cases: m[ck] }); } if (clean && cnt && st.conf) P.confOk++; if (clean && st.ocase && (m.oc || 0) < 3) { m.oc = (m.oc || 0) + 1; if (m.oc >= 3) P.owon = true; jlog("case gagnée", { etape: "le tour complet", cases: m.oc }); } if (clean && st.ccase && (m.bc || 0) < 3) { m.bc = (m.bc || 0) + 1; if (m.bc >= 3) P.bwon = true; jlog("case gagnée", { etape: "tracer un angle", cases: m.bc }); } if (clean && st.mcase && (m.mc || 0) < 3) { m.mc = (m.mc || 0) + 1; if (m.mc >= 3) P.mwon = true; jlog("case gagnée", { etape: "mesurer un angle", cases: m.mc }); } if (clean && st.lib) { SAVE.lum = (SAVE.lum || 0) + 1; P.gain++; } save();
    }
    if (st.asks && P.ai < st.asks.length) { P.ai++; if (P.ai < st.asks.length) { const sel = () => select(st.asks[P.ai][0], st.asks[P.ai][1], true); return st.bet === P.ai && !P.betDone && st.betHello ? chain(st.betHello, () => { P.msg = null; sel(); }) : sel(); } if (!st.free) return done(); }   // (avant le pari : une phrase qui attend, pour que la question du pari soit seule à lire)
    if (left() === 0) done();
  }
  function miss(v) {
    if (P.rp && P.rp.on && P.sel && P.rp.on.n === P.sel.n && P.rp.on.k === P.sel.k) return rapMiss(v);   /* 0.35 */
    const st = cur(), nd = P.nodes[P.sel.n], s = nd.sec[P.sel.k], r = rel(nd, P.sel.k); s.miss++; nd.miss++; SND.no(); P.typed = ""; P.idle = 0; if (r && r.type !== "coin" && r.type !== "tour" && r.type !== "tri" && !/^(iso|half|equi)$/.test(r.type)) pwUp(/^l/.test(r.type) ? "line" : r.type);
    let msg = { s: why(st, s, r, v), col: C.ora };
    if (s.miss === 2 && Math.abs(v - s.val) <= 5 && r && /^l/.test(r.type)) msg.s = "PRESQUE. RECOMPTE.";
    if (r && r.type === "tour") msg.c = msg.s.replace("LE TOUR COMPLET : 360°.", "LE TOUR : 360°.").replace("TOUS LES AUTRES.", "LES AUTRES.").replace("DROITE ICI.", "DROITE.").replace("RIEN NE LES DIT ÉGAUX.", "PAS FORCÉMENT ÉGAUX.").replace("TOUT AUTOUR D'UN POINT :", "AUTOUR DU POINT :").replace("COMPTE : ¶ IL VAUT 90°.", ": 90°.");   /* 0.33 : téléphone couché, la colonne tient 20 lettres sur 3 lignes */
    if (s.miss === 2 && r && r.type === "tri") { const s0 = r.a + r.b; msg.s = Math.abs(v - s.val) <= 5 ? "PRESQUE. RECOMPTE." : r.a + " + " + r.b + " = " + s0 + ". ¶ PUIS 180 − " + s0 + " = ?"; }   /* 0.39 : le calcul en 2 pas */
    if (s.miss === 2 && r && r.type === "half") msg.s = Math.abs(v - s.val) <= 5 ? "PRESQUE. RECOMPTE." : "180 − " + r.o + " = " + (180 - r.o) + ". ¶ LA MOITIÉ DE " + (180 - r.o) + " ?";   /* 0.40 : le calcul en 2 pas */
    if (s.miss === 2 && r && r.type === "equi") msg.s = "3 NOMBRES PAREILS ¶ POUR FAIRE 180.";
    if (s.miss === 2 && r && r.type === "tour") { const s0 = r.o.reduce((a, b) => a + b, 0); msg.s = r.o.join(" + ") + " = " + s0 + ". ¶ PUIS 360 − " + s0 + " = ?"; }   /* 0.33 : le calcul en 2 pas */
    if (s.miss >= 3) { s.given = true; P.typed = String(s.val); msg = { s: r && r.type === "half" ? "PAS GRAVE. ¶ " + (180 - r.o) + "° POUR 2 : " + s.val + "°." : "PAS GRAVE. " + (r && /^(tri|iso)$/.test(r.type) ? "¶ " : "") + (r && r.type === "iso" ? "COMME LE " + r.o + "° : " + s.val + "°." : r && r.type === "equi" ? "180° ¶ PARTAGÉ EN 3 : " + s.val + "°." : say(st.pred && P.ai === 0 ? { type: "face", o: s.val } : r, s.val)), col: C.yel }; jlog("réponse donnée (3e raté)", { plan: st.id }); }
    if (r && r.type !== "face" && s.miss >= (st.eqAfter || 1)) P.eqOn = true;   // (l'aide qui se voit : le calcul à trous, ou les 2 angles qui vont ensemble)
    jlog("raté", { plan: st.id, croisement: P.sel.n + 1, attendu: s.val, reponse: v, dit: msg.s }); P.msg = msg;
  }
  /* ---------- la preuve : « COMMENT TU LE SAIS ? » (2 choix, puis le DONC écrit avec son propre nombre) ---------- */
  /* 0.11 : à un croisement qui a un jumeau (2 rails parallèles), les 3 choix sont pris parmi 4 chemins (la ligne droite, en face, la même place là-bas, le Z là-bas) :
     tous ceux qui marchent d'abord, puis des leurres dont le refus apprend quelque chose (« le Z, c'est entre les 2 rails roses »). « À l'œil » n'y est plus.
     Et la 3e règle devient « RAILS PARALLÈLES : ÉGAUX » : « égaux » tout court ne suffit plus, il faut dire pourquoi. */
  const PVN = { face: "L'ANGLE EN FACE", corr: "LA MÊME PLACE, LÀ-BAS", zed: "LE Z, LÀ-BAS", oeil: "À L'ŒIL, ÇA SE VOIT" }, PVO = ["line", "face", "corr", "zed"], pvOk = (R, o) => !!R[o] && (o !== "zed" || zok());
  /* 0.15 : la rédaction du cahier. Les vrais noms remplacent peu à peu les mots de la rue, règle par règle : SAVE.pl.nm[règle] compte les preuves du premier coup montrées du doigt ;
     moins de 2 : le mot de la rue ; à la 2e, une phrase présente le vrai nom (elle attend le toucher), puis les 2 ensemble ; à partir de 5 : le vrai nom seul. Le petit carré suit la ligne droite. */
  const RN = { line: ["LIGNE DROITE : 180° ENSEMBLE", "LIGNE DROITE = SUPPLÉMENTAIRES", "SUPPLÉMENTAIRES : 180° ENSEMBLE"], face: ["EN FACE : ÉGAUX", "EN FACE = OPPOSÉS PAR LE SOMMET", "OPPOSÉS PAR LE SOMMET : ÉGAUX"], corr: ["MÊME PLACE : ÉGAUX", "MÊME PLACE = CORRESPONDANTS", "CORRESPONDANTS : ÉGAUX"], zed: ["LE Z : ÉGAUX", "LE Z = ALTERNES-INTERNES", "ALTERNES-INTERNES : ÉGAUX"], sq: ["PETIT CARRÉ : 90° ENSEMBLE", "PETIT CARRÉ = COMPLÉMENTAIRES", "COMPLÉMENTAIRES : 90° ENSEMBLE"] };
  const RINTRO = FILM.S;   /* 0.24 : chaque phrase qui présente un vrai nom a son geste, montré sur un schéma (film/film.js : les phrases y sont) */
  const ZEND = ["SUIS LE CHEMIN JAUNE : IL DESSINE UN Z.", "LES 2 ANGLES DANS LES COINS DU Z SONT ÉGAUX.", "UN Z SE VOIT AUSSI DANS L'AUTRE SENS. LÀ AUSSI : 2 ANGLES ÉGAUX."], wneed = w => Math.max(w && w.ov != null && !calm() ? 0.9 : 0, P.tq && P.tq.done && !calm() && w && /= 360°\.$/.test(w.s) ? 1.8 : 0, ((P.iv && P.iv.gl) || (P.al && P.al.gl)) && !calm() && w && /^(OUI : |L'AUTRE RAIL|L'AUTRE : |3 POINTS SUR)/.test(w.s) ? 1.3 : 0, P.trg && w && !calm() && P.tfx === "fold" ? 1.5 : P.trg && w && !calm() && P.tfx === "swing" ? 1.3 : 0, FILM.need(w), !calm() && w && (w.s === ZEND[0] || w.s === ZEND[2]) ? 2.1 : 0), E01 = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };   /* (le Z de l'histoire se trace sur la vraie figure : SUITE attend la fin du tracé) */   /* (1 ou 2 phrases courtes, chacune attend le toucher ; sans guillemets : à 320 px et en couché, ils restaient seuls en bout de ligne ou touchaient le bord) */
  const NM = () => { const m = S5(); return (m.nm = m.nm || {}); }, NV = () => { const m = S5(); return (m.nv = m.nv || {}); }, nlev = o => { const c = NM()[o === "sq" ? "line" : o] || 0; return c < 2 ? (o !== "sq" && NV()[o] ? 1 : 0) : c < 5 ? 1 : 2; };   /* 0.20 : SAVE.pl.nv[règle] = le vrai nom a été présenté à la radio (dans une preuve écrite, il est toujours là) : ici on passe alors aux 2 mots, sans le présenter une 2e fois */
  const rname = (o, pv) => o === "line" && pv.m !== 4 ? RN.line[0] : RN[o][nlev(o)];   // (3 angles sur une ligne droite : « supplémentaires » ne se dit que de 2 angles)
  const pvLab = pv => pv.step === 1 ? pv.opts.map(o => o === "line" ? (pv.m === 4 ? "SON VOISIN" : "SES VOISINS") + " : UNE LIGNE DROITE" : PVN[o]) : pv.point ? pv.keys.map(o => rname(o, pv)) : pv.ord.map(r => (pv.tw ? ["ENSEMBLE : 180°", "EN FACE : ÉGAUX", "RAILS PARALLÈLES : ÉGAUX"] : ["ENSEMBLE : 180°", "ILS SONT ÉGAUX", "ENSEMBLE : 90°"])[r]);
  function proof(n, k, R, then) {
    const st = cur(), nd = P.nodes[n], tw = !!(nd.tw && nd.sec.length === 4); let opts = ["line", "face", "oeil"];
    if (tw) { let keep = PVO.filter(o => pvOk(R, o)); if (keep.length > 3) keep = keep.filter(o => o !== "line"); for (const o of ["zed", "corr", "face", "line"]) if (keep.length < 3 && !keep.includes(o) && (o !== "zed" || zok())) keep.push(o); opts = PVO.filter(o => keep.includes(o)); }
    nd.pvd = true; P.pv = { n, k, R, m: nd.sec.length, val: nd.sec[k].val, step: 1, path: null, ord: [0, 1, 2], off: [], miss: 0, then, opts, tw, point: !!st.pt, keys: [], bad: 0, help: false, cur: null, ci: -1 }; P.idle = 0; see(nd);
    jlog("preuve demandée", { plan: st.id, croisement: n + 1, valeur: nd.sec[k].val, chemins: PVO.filter(o => pvOk(R, o)).join(" ") });
    { const pv = P.pv; pv.abc = abcOn() && !!st.pt; if (pv.abc) { if (Object.keys(P.abc || {}).length > 14) P.abc = {}; P.tight = false; namePts(pv); seePts(pv); } }   /* 0.17 : l'angle à prouver porte son nom */
    if (!S5().pvu && !P.pvn) P.wait = { s: "C'EST JUSTE. MAIS UN RIDER NE TE CROIT PAS.", col: C.wht, t: 0, then: () => {} };
    else if (P.pv.abc && !S5().abc) P.wait = { s: "TA CARTE LE NOM SERT ICI AUSSI : LES POINTS ONT LEURS LETTRES.", col: C.wht, t: 0, then: () => { S5().abc = true; save(); } };
  }
  function pick(i) {
    const pv = P.pv; if (!pv || P.wait || P.lock || pv.rw || pv.off.includes(pv.step * 10 + i) || (pv.point && pv.step === 1)) return; const st = cur(), R = pv.R, lab = pvLab(pv)[i]; let bad = null;
    if (pv.step === 1) {
      const o = pv.opts[i];
      if (o === "oeil") bad = st.tordu ? "CE PLAN EST TORDU : L'ŒIL NE PROUVE RIEN." : "L'ŒIL PEUT SE TROMPER : PARS D'UN NOMBRE.";
      else if (o === "line" && !R.line) bad = pv.m === 4 ? "SES VOISINS N'ONT PAS ENCORE LEUR NOMBRE." : "POUR LA LIGNE DROITE, IL MANQUE ENCORE UN NOMBRE.";
      else if (o === "face" && !R.face) bad = "L'ANGLE EN FACE N'A PAS ENCORE SON NOMBRE.";
      else if (o === "corr" && !R.corr) bad = "LÀ-BAS, CET ANGLE N'A PAS ENCORE SON NOMBRE.";
      else if (o === "zed" && !R.zed) bad = inner(P.nodes[pv.n], pv.k) ? "LÀ-BAS, CET ANGLE N'A PAS ENCORE SON NOMBRE." : "LE Z PASSE ENTRE LES 2 RAILS PARALLÈLES. CET ANGLE EST DEHORS.";
      if (!bad) {   // les 3 règles changent de place à chaque preuve : la bonne n'est jamais sous le doigt qui vient de choisir (il faut la lire)
        const ok = o === "line" ? 0 : o === "face" ? 1 : 2; do { pv.ord = [0, 1, 2].sort(() => Math.random() - 0.5); } while (pv.ord[i] === ok);
        pv.path = o; pv.step = 2; P.msg = null; P.idle = 0; SND.tick(); return jlog("preuve : ce qu'il regarde", { choix: lab }); }
    } else if (pv.point) {
      const o = pv.keys[i], far = pv.path === "corr" || pv.path === "zed"; if (o === pv.path) return proved();
      bad = o === "line" ? "180° ENSEMBLE : C'EST POUR LA LIGNE DROITE." : o === "sq" ? "90° ENSEMBLE : IL FAUT UN PETIT CARRÉ." : o === "face" ? (far ? "ÉGAUX, OUI. MAIS ILS NE SONT PAS EN FACE." : "ÉGAUX : C'EST POUR LES ANGLES EN FACE.") : !far ? "ILS SONT AU MÊME CROISEMENT : PAS BESOIN DES RAILS PARALLÈLES." : o === "corr" ? "ÉGAUX, OUI. MAIS ILS NE SONT PAS À LA MÊME PLACE." : "ÉGAUX, OUI. MAIS ILS SONT À LA MÊME PLACE : PAS UN Z.";
    } else {
      const r = pv.ord[i], far = pv.path === "corr" || pv.path === "zed"; if (r === (pv.path === "line" ? 0 : pv.path === "face" ? 1 : 2)) return proved();
      bad = r === 2 ? (pv.tw ? "ILS SONT AU MÊME CROISEMENT : PAS BESOIN DES RAILS PARALLÈLES." : "90° ENSEMBLE : IL FAUT UN PETIT CARRÉ.") : r === 1 ? (far ? "ÉGAUX, OUI. MAIS ILS NE SONT PAS EN FACE." : "ÉGAUX : C'EST POUR LES ANGLES EN FACE.") : "180° ENSEMBLE : C'EST POUR LA LIGNE DROITE.";
    }
    pv.miss++; pv.off.push(pv.step * 10 + i); P.idle = 0; SND.no(); P.msg = { s: bad, col: C.ora }; if (pv.step === 2) pwUp(pv.path); jlog("preuve : choix refusé", { etape: pv.step, choix: lab, dit: bad });
  }
  function proved() {
    const pv = P.pv, st = cur(), nd = P.nodes[pv.n], s = nd.sec[pv.k], m = S5(), clean = pv.miss === 0, r = pv.R[pv.path], other = PVO.find(o => o !== pv.path && pvOk(pv.R, o)), both = !!other, first = !m.pvu && !P.pvn;
    const far = pv.path === "corr" || pv.path === "zed", sait = "ON SAIT : " + (r.type === "l3" ? r.a + "° ET " + r.b + "°" : (r.type === "l2" ? r.n : r.o) + "°") + (far ? ", ET LES RAILS ROSES SONT PARALLÈLES." : ".");   /* (comme dans un cahier : ce qu'on sait, le couple d'angles, donc le nombre) */
    const couple = (pv.point ? rname(pv.path, pv) : { line: "LIGNE DROITE : 180° ENSEMBLE", face: "EN FACE : ÉGAUX", corr: "À LA MÊME PLACE : ÉGAUX", zed: "LE Z : ÉGAUX" }[pv.path]) + ".";
    const donc = pv.path === "line" ? "DONC 180° − " + (r.type === "l2" ? r.n + "°" : r.a + "° − " + r.b + "°") + " = " + s.val + "°." : "DONC " + s.val + "° AUSSI.", named = pv.abc && pv.sn && pv.sn.length, Tn = named ? "^" + pv.tn.s : "", An = named ? pv.sn.map(q => "^" + q.s) : [];
    const cw = { line: nlev("line") && r.type === "l2" ? "SONT SUPPLÉMENTAIRES" : "FONT UNE LIGNE DROITE", face: nlev("face") ? "SONT OPPOSÉS PAR LE SOMMET" : "SONT EN FACE", corr: nlev("corr") ? "SONT CORRESPONDANTS" : "SONT À LA MÊME PLACE", zed: nlev("zed") ? "SONT ALTERNES-INTERNES" : "FONT UN Z" }[pv.path];   /* 0.17 : comme dans un cahier, avec les noms : ON SAIT : ^AOB = 65°. / ^AOB ET ^COD SONT … / DONC ^COD = 65°. */
    const dv = !!(named && far && SAVE.rd && SAVE.rd.dv); pv.rn = dv ? railNm(pv) : null;   /* 0.18 : une fois les droites vues à la radio, les 2 rails roses se disent par leur nom : « (TB) // (KG) » (le rail rose d'un angle : celui de ses 2 bras qui n'est pas le rail commun aux 2 croisements) */
    const txt = !named ? sait + " ¶ " + couple + " ¶ " + donc : (r.type === "l3" ? "ON SAIT : " + An[0] + " = " + r.a + "° ET " + An[1] + " = " + r.b + "°. ¶ AVEC " + Tn + ", ILS FONT UNE LIGNE DROITE." : "ON SAIT : " + An[0] + " = " + (r.type === "l2" ? r.n : r.o) + "°" + (far ? (dv ? " ET " + pv.rn[0] + " // " + pv.rn[1] + "." : ", ET LES RAILS ROSES SONT PARALLÈLES.") : ".") + " ¶ " + An[0] + " ET " + Tn + " " + cw + ".") + " ¶ DONC " + Tn + " = " + (pv.path === "line" ? "180° − " + (r.type === "l2" ? r.n + "°" : r.a + "° − " + r.b + "°") + " = " : "") + s.val + "°.";
    let intro = null; if (clean && pv.point && !(pv.path === "line" && pv.m !== 4)) { const N = NM(); N[pv.path] = (N[pv.path] || 0) + 1; if (N[pv.path] === 2 && !NV()[pv.path]) { intro = RINTRO[pv.path]; jlog("vrai nom présenté", { regle: pv.path }); } }
    P.pvn++; pv.step = 3; P.msg = null; P.idle = 0; SND.win(); if (clean) pwDn(pv.path); if (pv.point) m.ptv = true; jlog("preuve faite", { plan: st.id, chemin: { line: "ligne droite", face: "en face", corr: "la même place", zed: "le Z" }[pv.path], du_premier_coup: clean ? "oui" : "non", dit: txt.replace(/ ¶ /g, " ") });
    let won = false; if (clean && st.pcase && (m.pc || 0) < 3) { m.pc = (m.pc || 0) + 1; won = m.pc >= 3; jlog("case gagnée", { pouvoir: "la preuve", cases: m.pc }); }
    if (clean && st.lib) { SAVE.lum = (SAVE.lum || 0) + 1; P.gain++; P.gainP++; }
    save(); const back = () => { if (pv.z0 !== undefined) { P.zt = pv.z0; const N = P.nodes[pv.n]; P.ct = clampCam([N.x, N.y], P.zt); } }, fin = () => { back(); P.pv = null; pv.then(); };
    if (won) return chain([txt], () => { P.pv = null; finish(); });   // la 3e case : le pouvoir tout de suite, sans finir le plan
    if (st.slow || st.ecrit || left() === 0 || intro) return chain([txt].concat(intro ? intro : first ? ["ÇA, C'EST UNE PREUVE : CE QUE TU REGARDES, LA RÈGLE, DONC LE NOMBRE."] : st.slow && both ? ["ÇA MARCHE AUSSI PAR " + { line: "LA LIGNE DROITE.", face: "L'ANGLE EN FACE.", corr: "LA MÊME PLACE, LÀ-BAS.", zed: "LE Z." }[other]] : []), fin);   // (la phrase attend : elle se lit)
    fin(); P.msg = { s: "PROUVÉ. " + (named ? Tn + " = " + s.val + "°." : say(r, s.val)), col: C.grn };
  }
  /* ---------- le pari et le calque (les parallèles) : il écrit ce qu'il pense AVANT de savoir, puis il vérifie de sa main ---------- */
  function bet(v) {   // rien n'est jugé : la même phrase que le pari soit juste ou non
    const n = P.sel.n, k = P.sel.k, nd = P.nodes[n]; P.guess = v; P.sel = null; P.typed = ""; P.msg = null; P.idle = 0; SND.tick(); jlog("pari", { plan: cur().id, attendu: nd.sec[k].val, pense: v });
    P.wait = { s: "TU PENSES " + v + "°. ON VÉRIFIE.", col: C.wht, t: 0, then: () => { P.cq = { a: P.nodes.indexOf(nd.tw), b: n, k, u: 0, done: false, rot: !!cur().betRot, co: !!cur().betCo }; P.idle = 0; } };
  }
  function cqStep(d = 1) {   // au clavier (les flèches, dans les 2 sens), ou avec le bouton qui vient si rien ne bouge ; une fois posé, il se rejoue autant qu'on veut
    const q = P.cq; if (!q) return; q.u = clamp(q.u + 0.34 * d, 0, 1); if (q.u > 0.97) q.u = 1; if (q.u < 0.03) q.u = 0; P.idle = 0; SND.tick();
    if (q.u >= 0.97) { if (!q.seen) landed(); else q.done = true; } else q.done = false;
  }
  function landed() {   // le calque est arrivé : il se pose pile sur l'autre croisement (les rails sont parallèles)
    if (P.cq.turn) { const q = P.cq; q.u = 1; q.done = true; q.seen = true; P.drag = null; SND.clack(); jlog("demi-tour fait"); return chain(["UN DEMI-TOUR : CHAQUE ANGLE SE POSE PILE SUR CELUI D'EN FACE."], () => { P.cq = null; done(); }); }
    const q = P.cq, s = P.nodes[q.b].sec[q.k], ok = P.guess === s.val; q.u = 1; q.done = true; q.seen = true; P.betDone = true; P.drag = null; SND.clack(); jlog("calque posé", { pari_juste: ok ? "oui" : "non" });
    const gco = q.co ? P.nodes[q.a].sec[coK(P.nodes[q.b], q.k)].val : 0;   /* 0.29 : le calque « du même côté » : le nombre connu se pose à côté de l'angle entouré ; un pari raté ne reçoit pas la réponse, seulement le calcul à trous */
    chain(q.co ? ["PILE DESSUS. LE " + gco + "° EST MAINTENANT À CÔTÉ DE L'ANGLE ENTOURÉ.", "À EUX 2, ILS FONT UNE LIGNE DROITE : ¶ " + gco + "° + " + (ok ? s.val + "° = 180°. TU AVAIS VU JUSTE." : "? = 180°.")] : [q.rot ? (ok ? "UN DEMI-TOUR, ET PILE DESSUS. TU AVAIS VU JUSTE : " + s.val + "°." : "UN DEMI-TOUR, ET PILE DESSUS : " + s.val + "°.") : ok ? "PILE DESSUS. TU AVAIS VU JUSTE : " + s.val + "° À LA MÊME PLACE." : "PILE DESSUS. À LA MÊME PLACE : " + s.val + "°."], () => { P.cq = null; if (ok) { P.sel = { n: q.b, k: q.k }; light(); } else select(q.b, q.k, true); });
  }
  /* ---------- 0.41 : « LA PREUVE DU TRIANGLE » : on touche ce qui a dit le nombre (des angles, un côté au petit trait), on choisit la règle, puis la preuve s'écrit comme dans un cahier.
     Sauvegarde : pl.qv (vu), pl.qr (1 : « la somme des angles » est présentée ; 2 : un petit trait a été montré dans une preuve ; 4 : une preuve a été faite), pl.qc (cases).
     P.tp = { n, k, val, sets, got, step (1 : montrer, 2 : la règle, 3 : la preuve écrite), keys, off, miss, bad, help, path, set, then } ; un élément : « a2,1 » = un angle (sommet, secteur), « s0,2 » = un côté ---------- */
  const QR = () => S5().qr || 0, qSet = b => { const m = S5(); if (!((m.qr || 0) & b)) { m.qr = (m.qr || 0) | b; save(); } };
  const tpA = (n, k) => "a" + n + "," + k, tpS = (i, j) => "s" + Math.min(i, j) + "," + Math.max(i, j), tpTk = () => (P.trg && P.trg.tk ? P.trg.tk.map(([i, j]) => tpS(i, j)) : []), tpE = e => e.slice(1).split(",").map(Number);
  function tpSets(n, k, R) {   // les façons justes de savoir ce nombre : { o : la règle, need : des groupes d'éléments (un par groupe suffit), r }
    const L = [], nd = P.nodes[n], tk = tpTk();
    if (R.tri) L.push({ o: "tri", need: R.tri.at.map(a => [tpA(a[0], a[1])]), r: R.tri });
    if (R.iso && tk.length === 2) L.push({ o: "iso", need: [[tpA(R.iso.n, R.iso.ko)], tk], r: R.iso });
    if (R.half && tk.length === 2 && nd.ia && nd.ia[k]) L.push({ o: "half", need: [[tpA(nd.ia[k][0], nd.ia[k][1])], tk], r: R.half });
    if (R.equi && tk.length === 3) L.push({ o: "equi", need: [tk], r: R.equi });
    if (R.line && R.line.type === "l2" && nd.sec.length === 4) { const ok = i => kn(nd.sec[i]) && !nd.sec[i].hid, ks = ok((k + 1) % 4) ? (k + 1) % 4 : (k + 3) % 4; if (ok(ks)) L.push({ o: "line", need: [[tpA(n, ks)]], r: R.line }); }
    return L;
  }
  const tpWant = (st, n, k, R) => {   // cet angle du triangle demande-t-il sa preuve ?
    if (!P.trg || !(st.tpv || st.tpr || st.tps) || !tpSets(n, k, R).length) return false;
    if (st.tpv) return st.tpv.some(q => { const [i, w] = Array.isArray(q) ? q : [q, "in"], N = P.nodes[i]; return i === n && k === (w === "in" ? N.ki : (N.xo || {})[w]); });
    if (st.tps && S5().pvOn) return true;   /* (« preuve partout », dans la piste libre) */
    return !P.tpN && (left() <= 1 || Math.random() < 0.4);   /* (au hasard : une seule preuve par triangle, sur un de ses angles) */
  };
  function tpStart(n, k, R, then) {
    const st = cur(), s = P.nodes[n].sec[k], sets = tpSets(n, k, R); if (!sets.length) return then();
    P.tp = { n, k, val: s.val, sets, got: [], step: 1, keys: [], off: [], miss: 0, bad: 0, help: false, path: null, set: null, then, ci: -1, cur: null }; P.tpN = (P.tpN || 0) + 1; P.idle = 0; P.msg = null; P.sel = null;
    jlog("preuve du triangle demandée", { plan: st.id, valeur: s.val, chemins: sets.map(q => q.o).join(" ") });
  }
  const tpEls = () => { const L = []; P.nodes.forEach((nd, n) => nd.sec.forEach((s, k) => { if (!s.hid) L.push(tpA(n, k)); })); return L.concat([tpS(0, 1), tpS(1, 2), tpS(0, 2)]); };
  const tpPt = e => { const a = tpE(e); if (e[0] === "a") { const N = P.nodes[a[0]], s = N.sec[a[1]]; if (!s.sq) return [s.lx, s.ly]; const b = rad(s.a0 + s.w / 2); return [N.x + 30 * Math.cos(b), N.y + 30 * Math.sin(b)]; } const V = P.trg.V; return [(V[a[0]][0] + V[a[1]][0]) / 2, (V[a[0]][1] + V[a[1]][1]) / 2]; };   // où toucher un élément : le nombre d'un angle (ou son petit carré), le milieu d'un côté
  function tpAt(q) {   // ce qui est sous le doigt : un côté (le doigt pile dessus), le nombre d'un angle, un côté (à peu près), puis l'angle où le doigt se trouve
    const V = P.trg.V, sd = (dm, t0) => { let b = null, d0 = dm; [[0, 1], [1, 2], [0, 2]].forEach(([i, j]) => { const A = V[i], B = V[j], dx = B[0] - A[0], dy = B[1] - A[1], t = ((q[0] - A[0]) * dx + (q[1] - A[1]) * dy) / (dx * dx + dy * dy); if (t < t0 || t > 1 - t0) return; const d = Math.hypot(q[0] - A[0] - t * dx, q[1] - A[1] - t * dy); if (d < d0) { d0 = d; b = tpS(i, j); } }); return b; };
    let e = sd(9, 0.3); if (e) return e;
    let ld = 26; P.nodes.forEach((nd, n) => nd.sec.forEach((s, k) => { if (s.hid) return; const p = tpPt(tpA(n, k)), d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < ld) { ld = d; e = tpA(n, k); } })); if (e) return e;
    e = sd(20, 0.2); if (e) return e;
    let bn = -1, bd = 74; P.nodes.forEach((nd, n) => { const d = Math.hypot(q[0] - nd.x, q[1] - nd.y); if (d < bd && d > 6) { bd = d; bn = n; } }); if (bn < 0) return null;
    const nd = P.nodes[bn], ang = (deg(Math.atan2(q[1] - nd.y, q[0] - nd.x)) + 360) % 360, k = nd.sec.findIndex(s => !s.hid && ((ang - s.a0 + 720) % 360) < s.w); return k >= 0 ? tpA(bn, k) : null;
  }
  function tpTouch(q) { const e = tpAt(q); if (e) tpTake(e); }
  function tpTake(e) {
    const I = P.tp; if (!I || I.step !== 1 || P.wait || P.lock) return; P.idle = 0;
    if (I.got.includes(e)) { I.got = I.got.filter(x => x !== e); SND.tick(); P.msg = null; return jlog("preuve du triangle : retiré", { quoi: e }); }   /* (retoucher ce qu'on a choisi le retire) */
    const all = I.got.concat([e]), ok = I.sets.filter(S0 => all.every(x => S0.need.some(g => g.includes(x))));
    if (!ok.length) return tpNo(e);
    I.got.push(e); SND.tick(); if (e[0] === "s") qSet(2);
    const full = ok.find(S0 => S0.need.every(g => g.some(x => I.got.includes(x))));
    jlog("preuve du triangle : montré", { quoi: e[0] === "s" ? "un côté au petit trait" : "un angle", complet: full ? full.o : "pas encore" });
    if (full) return tpRule(full, false);
    const tick = ok.some(S0 => S0.need.some(g => g[0][0] === "s" && !g.some(x => I.got.includes(x)))), say = () => { P.msg = { s: e[0] === "s" ? "OUI : MÊME LONGUEUR. ¶ ET QUEL NOMBRE ?" : ok.every(S0 => S0.o === "tri") ? "OUI. IL T'EN FAUT ¶ UN AUTRE." : "OUI. UN NOMBRE SEUL ¶ NE SUFFIT PAS. ¶ QUOI D'AUTRE ?", col: C.grn }; };
    if (e[0] === "a" && tick && !ok.some(S0 => S0.o === "tri") && !(QR() & 2)) return chain([tpW("UN NOMBRE NE PASSE ¶ D'UN ANGLE À L'AUTRE ¶ QUE S'IL Y A | UNE RAISON."), "ICI, LA RAISON ¶ EST DESSINÉE ¶ SUR LES CÔTÉS."], say);   /* la toute 1re fois : pourquoi ce geste de plus (jamais une étape qui manque) */
    say();
  }
  function tpNo(e) {   // ce qui est touché ne dit pas ce nombre : le pourquoi ; au 3e refus le jeu le montre, sans juger
    const I = P.tp, a = tpE(e), tk = tpTk(); let bad;
    if (e[0] === "a" && tk.length === 3 && !(a[0] === I.n && a[1] === I.k) && a[1] === P.nodes[a[0]].ki && kn(P.nodes[a[0]].sec[a[1]]) && !I.sets.some(q => q.need.some(g => g.includes(e)))) { P.msg = { s: tpW("PAS BESOIN | DE NOMBRE : ¶ REGARDE | LES PETITS TRAITS."), col: C.wht }; SND.tick(); return jlog("preuve du triangle : un nombre montré dans un équilatéral (pas compté)"); }   /* (3 petits traits : l'autre 60° n'est pas faux, il est en trop ; ce n'est pas un raté) */
    if (e[0] === "a") { const N = P.nodes[a[0]], s = N.sec[a[1]]; bad = a[0] === I.n && a[1] === I.k ? "C'EST LUI | QU'ON PROUVE. ¶ QUI TE L'A DIT ?" : !kn(s) ? "CELUI-LÀ N'A PAS ¶ ENCORE SON NOMBRE." : a[1] !== N.ki ? "CELUI-LÀ EST DEHORS : ¶ IL NE DIT PAS | TON NOMBRE." : "PAS AVEC LUI : ¶ IL NE DIT PAS | TON NOMBRE."; }
    else bad = !tk.length ? "ICI, LES CÔTÉS ¶ NE DISENT RIEN." : !tk.includes(e) ? "CE CÔTÉ N'A PAS ¶ DE PETIT TRAIT." : "LE PETIT TRAIT NE DIT ¶ PAS CET ANGLE-LÀ.";
    I.miss++; I.bad++; SND.no(); jlog("preuve du triangle : refusé", { quoi: e, dit: bad.replace(/ [¶|] /g, " ") });
    if (I.bad >= 3) { const S0 = I.sets.find(q => I.got.every(x => q.need.some(g => g.includes(x)))) || I.sets[0]; I.got = S0.need.map(g => g.find(x => I.got.includes(x)) || g[0]); return tpRule(S0, true); }
    if (I.bad >= 2) I.help = true; P.msg = { s: tpW(bad), col: C.ora };
  }
  const tpLab = o => { const yr = S5().yr || 0, q = QR() & 1; return o === "tri" ? (q ? "SOMME DES ANGLES : 180°" : "TRIANGLE : 180° À EUX 3") : o === "iso" ? (yr & 2 ? "ISOCÈLE : MÊME MESURE" : "2 PETITS TRAITS : MÊME MESURE") : o === "half" ? (q ? "SOMME 180°, ET " : "180° À EUX 3, ET ") + (yr & 2 ? "ISOCÈLE" : "2 PETITS TRAITS") : o === "equi" ? (yr & 4 ? "ÉQUILATÉRAL : 60° CHACUN" : "3 PETITS TRAITS : 60° CHACUN") : rname(o, { m: 4 }); };
  function tpRule(S0, given) {   // ce qu'il sait est montré : la règle, maintenant (la bonne et 2 autres, mêlées)
    const I = P.tp, mix = L => L.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]), pool = { tri: ["line", "iso", "face", "equi"], iso: ["tri", "half", "equi", "line"], half: ["iso", "tri", "equi"], equi: ["iso", "tri", "line"], line: ["tri", "face", "iso"] }[S0.o];
    I.path = S0.o; I.set = S0; I.step = 2; I.help = false; I.cur = null; I.keys = mix([S0.o].concat(mix(pool).slice(0, 2))); P.idle = 0;
    P.msg = given ? { s: "PAS GRAVE. ¶ VOILÀ CE QUI LE DIT. ¶ ET LA RÈGLE ?", col: C.yel } : null;
  }
  function tpPick(i) {
    const I = P.tp; if (!I || I.step !== 2 || P.wait || P.lock || I.off.includes(i)) return; const o = I.keys[i], w = I.path; P.idle = 0;
    if (o === w) return tpProved();
    const bad = o === "line" ? "PAS D'ANGLES VOISINS ¶ SUR UNE LIGNE, ICI." : o === "face" ? "AUCUN ANGLE ¶ EN FACE ICI." : o === "equi" ? "3 CÔTÉS PAREILS ? ¶ COMPTE LES | PETITS TRAITS." : w === "line" ? "UN DES 2 ANGLES ¶ EST DEHORS | DU TRIANGLE." : w === "equi" ? (o === "tri" ? "AUCUN NOMBRE ICI : ¶ SEULEMENT | LES PETITS TRAITS." : "3 PETITS TRAITS, ¶ PAS 2.") : o === "tri" ? (w === "iso" ? (QR() & 1 ? "LA SOMME ?" : "180° À EUX 3 ?") + " ¶ IL FAUT 2 NOMBRES." : "PAS SEULEMENT : ¶ TU N'AS MONTRÉ | QU'UN NOMBRE.") : w === "tri" ? "TU AS MONTRÉ | 2 NOMBRES, ¶ PAS UN PETIT TRAIT." : o === "iso" ? "L'ANGLE MONTRÉ | EST ENTRE ¶ LES 2 PETITS TRAITS." : "PAS BESOIN DU 180°. ¶ ICI : MÊME MESURE.";
    I.miss++; I.off.push(i); SND.no(); P.msg = { s: tpW(bad), col: C.ora }; jlog("preuve du triangle : règle refusée", { choix: tpLab(o), dit: bad.replace(/ [¶|] /g, " ") });
  }
  function tpFit(Ls) {   // des morceaux de phrase recollés tant qu'ils tiennent sur une ligne : les coupes tombent entre 2 idées, jamais au milieu (debout : taille 19 ; couché : 16, voir le dessin du texte)
    const U = bui(), lim = U.cap[2] * 18 / (U.side ? 16 : 19) - 2;
    return Ls.map(ch => { const out = []; let c0 = ""; ch.forEach(c => { const t = c0 ? c0 + " " + c : c; if (c0 && tw(t, 18, 900) > lim) { out.push(c0); c0 = c; } else c0 = t; }); out.push(c0); return out.join(" ¶ "); }).join(" ¶ ");
  }
  const tpW = s => tpFit(s.split(" ¶ ").map(l => l.split(" | ")));   // une phrase : « ¶ » coupe toujours, « | » seulement si la ligne ne tient pas
  function tpLines(I) {   // la preuve, comme dans un cahier : ce qu'on sait, la règle, donc le nombre (3 lignes, chacune en morceaux pour `tpFit`)
    if (P.trg && P.trg.ab) { const La = tpLinesAb(I); if (La) return La; }   /* 0.42 */
    const r = I.set.r, v = I.val, q = QR() & 1, yr = S5().yr || 0, w = I.path, k1 = o => ["ON SAIT :", o + "° ET 2 CÔTÉS", "DE MÊME LONGUEUR."], sum = q ? ["LA SOMME DES ANGLES", "D'UN TRIANGLE : 180°."] : ["DANS UN TRIANGLE :", "180° À EUX 3."];
    if (w === "tri") return [["ON SAIT :", r.a + "° ET " + r.b + "°."], sum, ["DONC 180°", "− " + r.a + "° − " + r.b + "° = " + v + "°."]];
    if (w === "iso") return [k1(r.o), yr & 2 ? ["ISOCÈLE :", "LES 2 ANGLES À LA BASE", "ONT LA MÊME MESURE."] : ["2 PETITS TRAITS :", "2 ANGLES", "DE MÊME MESURE."], ["DONC " + v + "° AUSSI."]];
    if (w === "half") return [k1(r.o), [q ? "SOMME 180° :" : "180° À EUX 3 :", "IL RESTE " + (180 - r.o) + "° À EUX 2."], [yr & 2 ? "ISOCÈLE :" : "MÊME MESURE :", "DONC " + v + "° CHACUN."]];
    if (w === "equi") return [["ON SAIT : 3 CÔTÉS", "DE MÊME LONGUEUR."], [yr & 4 ? "ÉQUILATÉRAL :" : "3 PETITS TRAITS :", "3 ANGLES", "DE MÊME MESURE."], ["DONC 180°", "PARTAGÉ EN 3 : 60°."]];
    const nm = rname("line", { m: 4 }), c = nm.indexOf(" : "); return [["ON SAIT : " + r.n + "°."], c > 0 ? [nm.slice(0, c + 2), nm.slice(c + 3) + "."] : [nm + "."], ["DONC 180°", "− " + r.n + "° = " + v + "°."]];
  }
  function tpProved() {
    const I = P.tp, st = cur(), clean = I.miss === 0, Ls = tpLines(I), txt = tpFit(Ls), other = I.sets.find(S0 => S0 !== I.set);
    I.step = 3; I.lines = Ls.map(c => c.join(" ")); P.msg = null; P.idle = 0; SND.win(); if (!clean) P.tpBad = true; P.pvn++; qSet(4);
    jlog("preuve du triangle faite", { plan: st.id, regle: I.path, du_premier_coup: clean ? "oui" : "non", dit: I.lines.join(" / ") });
    if (clean && st.lib) { SAVE.lum = (SAVE.lum || 0) + 1; P.gain++; P.gainP++; save(); }
    chain([txt].concat(st.both && other ? [["ÇA MARCHE AUSSI ¶ " + { tri: "PAR LES 2 AUTRES ¶ NOMBRES.", iso: "PAR LES 2 ¶ PETITS TRAITS.", half: "PAR L'ANGLE D'ENTRE ¶ LES 2 PETITS TRAITS.", equi: "PAR LES 3 ¶ PETITS TRAITS.", line: "PAR L'ANGLE ¶ DU DEHORS." }[other.o], other.o === "tri" ? tgFx("tri") : other.o === "line" ? null : tgFx("tk")]] : []), () => { const t = I.then; P.tp = null; t(); });
  }
  const tpCons = () => { const I = P.tp; return I.step === 1 ? tpFit([[P.trg && P.trg.ab ? tAn(I.n) + " = " + I.val + "° :" : "TON " + I.val + "° :", "COMMENT TU LE SAIS ?"], ["TOUCHE CE QUI", "TE L'A DIT."]]) : I.step === 2 ? "QUELLE RÈGLE ?" : ""; };
  function tpPad(U) {   // montrer : « MONTRE-MOI » après un refus ou si rien ne bouge ; la règle : 3 boutons, à la place du pavé
    const I = P.tp; if (I.step === 1) { if (!I.help && (I.bad || P.idle > 7)) btn("p:aide", "MONTRE-MOI", ...U.go, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); return; } if (I.step !== 2) return;
    const { x, w } = U.pad, B = pvBox(U);
    I.keys.forEach((o, i) => {
      const s = tpLab(o), off = I.off.includes(i), y = B.y + i * (B.bh + 6), z = tw(s, 17, 900) <= w - 20 ? 17 : 16, c2 = s.indexOf(" : ") > 0 ? s.indexOf(" : ") + 2 : s.indexOf(", ") > 0 ? s.indexOf(", ") + 1 : -1, T2 = c2 > 0 ? [s.slice(0, c2), s.slice(c2 + 1)] : null, T = tw(s, z, 900) <= w - 20 || !T2 || T2.some(l => tw(l, z, 900) > w - 20) ? wrapT(s, w - 20, z) : T2 /* (un bouton trop étroit se coupe après « : », jamais au milieu de la règle) */, lh = z * 1.22;
      rr(x, y, w, B.bh, 14); ctx.fillStyle = off ? "rgba(22,26,54,.5)" : C.bg2; ctx.fill(); ctx.save(); ctx.lineWidth = 2.5; ctx.strokeStyle = off ? C.dim : C.yel; if (off) ctx.setLineDash([4, 6]); ctx.stroke(); ctx.restore();
      T.forEach((l, j) => text(l, x + w / 2, y + B.bh / 2 + (j - (T.length - 1) / 2) * lh, { size: z, wt: 900, col: off ? C.dim : C.wht }));
      if (!off) { hit("p:y" + i, x, y, w, B.bh); HITS[HITS.length - 1].btn = true; }
    });
  }
  function tpDraw(S, z, now) {   // l'angle à prouver est entouré ; ce qui est montré s'allume en jaune ; l'aide : en pointillés ; le choix au clavier : en blanc
    const I = P.tp, T = P.trg, blink = calm() || Math.sin(now / 260) > -0.4;
    const mk = (e, col, dash, lw, r0) => { const a = tpE(e); ctx.save(); ctx.strokeStyle = col; ctx.lineCap = "round"; if (dash) ctx.setLineDash([6, 8]);
      if (e[0] === "a") { const N = P.nodes[a[0]], Q = S([N.x, N.y]), q = N.sec[a[1]]; ctx.lineWidth = lw || 5; ctx.beginPath(); ctx.arc(Q[0], Q[1], (r0 || 45) * z, rad(q.a0) + 0.07, rad(q.a0 + q.w) - 0.07); ctx.stroke(); }
      else { const A = S(T.V[a[0]]), B = S(T.V[a[1]]); ctx.globalAlpha = dash ? 1 : 0.6; ctx.lineWidth = (lw || 5) + 4; ctx.beginPath(); ctx.moveTo(lerp(A[0], B[0], 0.22), lerp(A[1], B[1], 0.22)); ctx.lineTo(lerp(A[0], B[0], 0.78), lerp(A[1], B[1], 0.78)); ctx.stroke(); }
      ctx.restore(); };
    mk(tpA(I.n, I.k), C.yel, false, 5);
    I.got.forEach(e => mk(e, C.yel, false, 5));
    if (I.step === 1 && I.help && !P.wait && blink) { const S0 = I.sets.find(q => I.got.every(x => q.need.some(g => g.includes(x)))) || I.sets[0]; S0.need.forEach(g => { if (!g.some(x => I.got.includes(x))) g.forEach(e => mk(e, C.yel, true, 4)); }); }
    if (I.step === 1 && I.cur) mk(I.cur, C.wht, false, 4, 54);
  }
  function prepT() {   // « LA PREUVE », sans fin, sur un triangle : un angle déjà allumé (à prouver), et ce qu'il faut pour le prouver
    const rnd = L => L[Math.floor(Math.random() * L.length)], T = P.trg, C0 = [];
    P.nodes.forEach(nd => nd.sec.forEach(s => { s.g = false; s.tg = false; s.lit = false; s.given = false; }));
    P.nodes.forEach((nd, n) => { const k = nd.ki, o = [0, 1, 2].filter(j => j !== n); if (nd.sec[k].sq) return;
      C0.push({ n, k, src: o.map(j => [j, P.nodes[j].ki]) });   // par les 2 autres angles
      if (nd.iq && nd.ia && T.tk.length === 2) C0.push({ n, k, src: [nd.iq[k][0]] }, { n, k, src: [nd.ia[k]] });   // par l'angle de même mesure, ou par celui d'entre les 2 traits
      if (nd.e3) C0.push({ n, k, src: [] });
      Object.keys(nd.xo || {}).forEach(j => { if (nd.xo[j] >= 0) C0.push({ n, k, src: [[n, nd.xo[j]]] }); });   // par l'angle du dehors
    });
    const c = rnd(C0); P.nodes[c.n].sec[c.k].lit = true; c.src.forEach(([n2, k2]) => { const s = P.nodes[n2].sec[k2]; if (!s.sq) s.g = true; }); P.pq = [[c.n, c.k]];
  }
  function prtRand() {   // au hasard, pour la preuve : toutes les sortes de triangles (ordinaire, tordu, petit carré, nombre dehors, isocèle, équilatéral)
    const x = Math.random(); if (x < 0.12) return { kind: "equi", t: [60, 60], eq3: true, giv: [], tg: [0, 1, 2] };
    return x < 0.45 ? trgRand.call({}) : isoRand.call({});
  }
  function PRT() {
    const Q = o => Object.assign({ cib: true, fix: true, free: true, trg: true, trule: true, irule: true }, o);
    return [
      Q({ id: "pt1", mk: tgMk({ t: [50, 60], giv: [0, 1], tg: [2], ask: true }), tpv: [2], hello: ["TU SAIS CALCULER ¶ DANS UN TRIANGLE.", "MAINTENANT : ¶ DIRE COMMENT ¶ TU LE SAIS."],
        end: () => [["50° + 60° + 70° ¶ = 180° : ¶ C'EST LEUR SOMME.", tgFx("tri")], ["DANS LE CAHIER : ¶ LA SOMME DES ANGLES ¶ D'UN TRIANGLE : 180°.", () => { qSet(1); P.tfx = "tri"; P.tfa = null; }]] }),
      Q({ id: "pt2", mk: tgMk({ t: [50, 55], rot: 180, giv: [1, 2], tg: [0], ask: true }), tpv: [0], hello: ["UN AUTRE. ¶ CALCULE, ¶ PUIS PROUVE."] }),
      Q({ id: "pt3", mk: tgMk({ t: [90, 35], sq: [0], giv: [1], tg: [2], ask: true }), tpv: [2], hello: ["ICI, UN SEUL ¶ NOMBRE ÉCRIT."], end: [["LE PETIT CARRÉ ¶ COMPTE AUSSI : ¶ IL DIT 90°.", tgFx("sq")]] }),
      Q({ id: "pt4", mk: tgMk({ t: [55, 55], iso: 2, giv: [0], tg: [1], ask: true }), tpv: [1], hello: ["UN TRIANGLE ¶ AUX 2 PETITS ¶ TRAITS."], end: [["DANS UNE PREUVE, ¶ LE PETIT TRAIT ¶ SE DIT AUSSI.", tgFx("tk")]] }),
      Q({ id: "pt5", mk: tgMk({ t: [40, 70], iso: 0, giv: [0], tg: [1], ask: true }), tpv: [1], hello: ["ICI, LE NOMBRE ¶ EST ENTRE LES 2 ¶ PETITS TRAITS."] }),
      Q({ id: "pt6", mk: tgMk({ t: [60, 60], eq3: true, giv: [], tg: [0], ask: true }), tpv: [0], hello: ["AUCUN NOMBRE. ¶ ET POURTANT, ¶ UNE PREUVE."] }),
      Q({ id: "pt7", mk: tgMk({ t: [50, 50], d: [70, 50], iso: 2, giv: [1, 2], tg: [0], ask: true }), tpv: [0], both: true, hello: ["DESSIN TORDU. ¶ ICI, PLUSIEURS ¶ PREUVES JUSTES."] }),
      Q({ id: "pt8", mk: tgMk({ t: [55, 55], iso: 2, ext: [[1, 0]], giv: [[1, 0]], tg: [1, 0, 2] }), tpv: [1], hello: ["UN CÔTÉ CONTINUE. ¶ PROUVE ¶ LE 1er ANGLE."] }),
      Q({ id: "pt9", mk: tgMk(prtRand), tpr: true, qcase: true, hello: ["UN TRIANGLE ET ¶ SA PREUVE, SANS ¶ ERREUR : UNE CASE."] }),
      Q({ id: "pt10", mk: tgMk(prtRand), tpr: true, qcase: true }), Q({ id: "pt11", mk: tgMk(prtRand), tpr: true, qcase: true }), Q({ id: "pt12", mk: tgMk(prtRand), tpr: true, qcase: true }),
    ];
  }
  /* ---------- 0.42 : LE TRIANGLE ABC ----------
     Les sommets ont des lettres (P.trg.ab). Le joueur touche ce qu'un nom désigne (un sommet, un angle ^ABC, un côté [AB]), puis ce qu'une phrase dit du triangle
     (« isocèle en A », « rectangle en A », « ^ABC = 55° ») : chaque bon toucher POSE la marque sur la figure (petit trait, petit carré, nombre). Ensuite seulement on calcule.
     Sauvegarde : pl.lv (vu), pl.lr (1 : [AB] présenté ; 2 : AB = AC ; 4 : « isocèle en » ; 8 : « rectangle en » ; 16 : « opposé »), pl.lc (cases).
     P.lq = { asks, i, got, miss, bad, help, cur, then } ; une question : { say, kind (« v » sommet, « a » angle, « s » côté), want, why(e), pose(e), ok, more } ; un sommet : « v1 ». */
  const LR = () => S5().lr || 0, lSet = b => { const m = S5(); if (!((m.lr || 0) & b)) { m.lr = (m.lr || 0) | b; save(); } };
  const tL = i => P.trg.ab[i], tO = i => [0, 1, 2].filter(j => j !== i).sort((a, b) => (tL(a) < tL(b) ? -1 : 1));
  const tAn = i => { const [j, k] = tO(i); return "^" + tL(j) + tL(i) + tL(k); };   // ^ABC : le sommet est la lettre du milieu
  const tSd = (i, j) => [tL(i), tL(j)].sort().join(""), tNm = () => P.trg.ab.slice().sort().join(""), tAe = i => tpA(i, P.nodes[i].ki), tVal = i => P.nodes[i].sec[P.nodes[i].ki].val;
  const abW = i => { const T = P.trg, V = T.V[i], G = [0, 1].map(c => (T.V[0][c] + T.V[1][c] + T.V[2][c]) / 3), d = Math.hypot(V[0] - G[0], V[1] - G[1]) || 1, r = 27 / (P.z || 1); return [V[0] + r * (V[0] - G[0]) / d, V[1] + r * (V[1] - G[1]) / d]; };   // où s'écrit la lettre d'un sommet : dehors, à l'opposé du milieu du triangle
  function trgAbc(S, z) {
    const I = P.lq; use("lettres"); P.trg.ab.forEach((ch, i) => { const p = S(abW(i)), on = !!(I && I.got.includes("v" + i)) || !!(P.lqHi && P.wait && P.lqHi.includes("v" + i));
      ctx.beginPath(); ctx.arc(p[0], p[1], 15, 0, TAU); ctx.fillStyle = "rgba(16,19,42,.94)"; ctx.fill(); ctx.lineWidth = on ? 3 : 2; ctx.strokeStyle = on ? C.yel : C.dim; ctx.stroke(); text(ch, p[0], p[1] + 1, { size: 18, wt: 900, col: on ? C.yel : C.wht }); });
  }
  function elMark(e, S, z, col, dash, lw, r0) {   // entourer un angle, un côté ou une lettre
    const T = P.trg; ctx.save(); ctx.strokeStyle = col; ctx.lineCap = "round"; if (dash) ctx.setLineDash([6, 8]);
    if (e[0] === "v") { const p = S(abW(+e.slice(1))); ctx.lineWidth = lw || 3; ctx.beginPath(); ctx.arc(p[0], p[1], r0 || 19, 0, TAU); ctx.stroke(); }
    else { const a = tpE(e); if (e[0] === "a") { const N = P.nodes[a[0]], Q = S([N.x, N.y]), q = N.sec[a[1]]; ctx.lineWidth = lw || 5; ctx.beginPath(); ctx.arc(Q[0], Q[1], (r0 || 45) * z, rad(q.a0) + 0.07, rad(q.a0 + q.w) - 0.07); ctx.stroke(); }
      else { const A = S(T.V[a[0]]), B = S(T.V[a[1]]); ctx.globalAlpha = dash ? 1 : 0.6; ctx.lineWidth = (lw || 5) + 4; ctx.beginPath(); ctx.moveTo(lerp(A[0], B[0], 0.22), lerp(A[1], B[1], 0.22)); ctx.lineTo(lerp(A[0], B[0], 0.78), lerp(A[1], B[1], 0.78)); ctx.stroke(); } }
    ctx.restore();
  }
  const lqPt = e => (e[0] === "v" ? abW(+e.slice(1)) : tpPt(e)), lqEls = kind => (kind === "v" ? ["v0", "v1", "v2"] : kind === "a" ? [0, 1, 2].map(tAe) : [tpS(0, 1), tpS(1, 2), tpS(0, 2)]);
  const lqNom = e => (e[0] === "v" ? tL(+e.slice(1)) : e[0] === "a" ? tAn(tpE(e)[0]) : "[" + tSd(...tpE(e)) + "]");
  function lqAt(q, kind) {   // ce qui est sous le doigt, lu selon ce qu'on cherche : une lettre vaut son sommet (ou son angle)
    const T = P.trg, z = P.z || 1; let bv = -1, bd = 1e9; [0, 1, 2].forEach(i => { const L = abW(i), d = Math.min(Math.hypot(q[0] - L[0], q[1] - L[1]) - 6 / z, Math.hypot(q[0] - T.V[i][0], q[1] - T.V[i][1])); if (d < bd) { bd = d; bv = i; } });
    if (kind === "v") return bd < 46 / z ? "v" + bv : tpAt(q);
    const L = abW(bv); if (Math.hypot(q[0] - L[0], q[1] - L[1]) < 20 / z) return kind === "a" ? tAe(bv) : "v" + bv;
    return tpAt(q);
  }
  function lqStart(asks, then) { P.lq = { asks, i: 0, got: [], miss: 0, bad: 0, help: false, cur: null, ci: -1, then }; P.sel = null; P.msg = null; P.idle = 0; jlog("les lettres : " + asks.length + " question(s)", { plan: cur().id }); }
  function lqTouch(q) { const I = P.lq, A = I && I.asks[I.i]; if (!A) return; const e = lqAt(q, A.kind); if (e) lqTake(e); }
  function lqTake(e0) {
    const I = P.lq, A = I && I.asks[I.i], KN = { v: "UN SOMMET", a: "UN ANGLE", s: "UN CÔTÉ" }; if (!A || P.wait || P.lock) return; P.idle = 0; let e = e0;
    if (A.kind === "v" && e[0] === "a") e = "v" + tpE(e)[0]; if (A.kind === "a" && e[0] === "v") e = tAe(+e.slice(1));
    if (e[0] !== A.kind) { P.msg = { s: tpW("ÇA, C'EST " + KN[e[0]] + ". ¶ ICI, ON CHERCHE | " + KN[A.kind] + "."), col: C.wht }; SND.tick(); return jlog("les lettres : pas la bonne sorte (pas compté)", { quoi: e }); }   /* (un côté touché quand on cherche un angle : on le dit, ce n'est pas un raté) */
    if (I.got.includes(e)) { SND.tick(); return; }
    if (A.want.includes(e)) { I.got.push(e); if (A.pose) A.pose(e); SND.tick(); jlog("les lettres : trouvé", { quoi: lqNom(e) }); if (A.want.every(x => I.got.includes(x))) return lqNext(false); P.msg = { s: A.more || "OUI. ET L'AUTRE ?", col: C.grn }; return; }
    const bad = A.why ? A.why(e) : "PAS CELUI-LÀ."; I.miss++; I.bad++; P.lqBad = true; SND.no(); jlog("les lettres : refusé", { quoi: lqNom(e), dit: bad.replace(/ [¶|] /g, " ") });
    if (I.bad >= 3) { A.want.forEach(x => { if (!I.got.includes(x)) { I.got.push(x); if (A.pose) A.pose(x); } }); return lqNext(true); }   /* au 3e refus le jeu le montre, sans juger */
    if (I.bad >= 2) I.help = true; P.msg = { s: tpW(bad), col: C.ora };
  }
  function lqNext(given) {
    const I = P.lq, A = I.asks[I.i], ok = typeof A.ok === "function" ? A.ok() : A.ok, L = (given ? ["PAS GRAVE : REGARDE."] : []).concat(ok ? [].concat(ok) : []);
    const go = () => { P.lqHi = null; I.i++; I.got = []; I.bad = 0; I.help = false; I.cur = null; I.ci = -1; P.msg = null; P.idle = 0; if (I.i >= I.asks.length) { const t = I.then; P.lq = null; if (t) t(); } };
    P.msg = null; if (L.length) chain(L.map(x => (Array.isArray(x) ? [tpW(x[0]), x[1]] : tpW(x))), go); else go();
  }
  const lqCons = () => { const I = P.lq, A = I.asks[I.i]; return A ? tpW(typeof A.say === "function" ? A.say() : A.say) : ""; };
  function lqPad(U) { const I = P.lq; if (!P.wait && !I.help && (I.bad || P.idle > 9)) btn("p:aide", "MONTRE-MOI", ...U.go, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); }
  function lqDraw(S, z, now) {
    const I = P.lq, A = I.asks[I.i], blink = calm() || Math.sin(now / 260) > -0.4; if (!A) return;
    I.got.forEach(e => { if (e[0] !== "v") elMark(e, S, z, C.yel, false, 5); }); if (P.lqHi && P.wait) P.lqHi.forEach(e => { if (e[0] !== "v") elMark(e, S, z, C.yel, false, 5); });
    if (I.help && !P.wait && blink) A.want.forEach(e => { if (!I.got.includes(e)) elMark(e, S, z, C.yel, true, e[0] === "v" ? 3 : 4, e[0] === "v" ? 21 : 0); });
    if (I.cur && !P.wait) elMark(I.cur, S, z, C.wht, false, e0(I.cur) === "v" ? 3 : 4, e0(I.cur) === "a" ? 54 : e0(I.cur) === "v" ? 23 : 0);
  }
  const e0 = e => e[0];
  const poseTk = e => { const a = tpE(e); if (!P.trg.tk.some(t => tpS(t[0], t[1]) === e)) P.trg.tk.push(a); }, poseNb = e => { const a = tpE(e); P.nodes[a[0]].sec[a[1]].g = true; }, poseSq = e => { const a = tpE(e); P.nodes[a[0]].sec[a[1]].sq = true; KNOWN.add("carre"); };
  const lqV = (i, o) => Object.assign({ kind: "v", want: ["v" + i], say: "TOUCHE | LE SOMMET " + tL(i) + ".", why: e => "LÀ, C'EST " + tL(+e.slice(1)) + ". ¶ CHERCHE | LA LETTRE " + tL(i) + "." }, o);
  const lqWhyA = i => e => "LÀ, C'EST " + tAn(tpE(e)[0]) + ". ¶ " + tAn(i) + " : LE SOMMET | EST LA LETTRE | DU MILIEU, " + tL(i) + ".";
  const lqA = (i, o) => Object.assign({ kind: "a", want: [tAe(i)], say: tAn(i) + " : | TOUCHE CET ANGLE.", why: lqWhyA(i) }, o);
  const lqS = (i, j, o) => Object.assign({ kind: "s", want: [tpS(i, j)], say: "TOUCHE | LE CÔTÉ [" + tSd(i, j) + "].", why: e => "LÀ, C'EST [" + tSd(...tpE(e)) + "]. ¶ [" + tSd(i, j) + "] VA | DE " + tSd(i, j)[0] + " À " + tSd(i, j)[1] + "." }, o);
  const lqIso = (ap, o) => { const [j, k] = [0, 1, 2].filter(x => x !== ap); return Object.assign({ kind: "s", want: [tpS(ap, j), tpS(ap, k)], pose: poseTk, say: "ON TE DIT : " + tNm() + " | EST ISOCÈLE EN " + tL(ap) + ". ¶ TOUCHE LES 2 CÔTÉS | DE MÊME LONGUEUR.", why: () => "[" + tSd(j, k) + "] NE PASSE | PAS PAR " + tL(ap) + ". ¶ ISOCÈLE EN " + tL(ap) + " : | LES 2 CÔTÉS | QUI PARTENT DE " + tL(ap) + "." }, o); };
  const lqNb = (i, o) => Object.assign({ kind: "a", want: [tAe(i)], pose: poseNb, say: "ON TE DIT : " + tAn(i) + " = " + tVal(i) + "°. ¶ TOUCHE CET ANGLE.", why: lqWhyA(i) }, o);
  const lqSq = (i, o) => Object.assign({ kind: "a", want: [tAe(i)], pose: poseSq, say: "ON TE DIT : " + tNm() + " | EST RECTANGLE EN " + tL(i) + ". ¶ OÙ EST | L'ANGLE DROIT ?", why: e => "LÀ, C'EST " + tAn(tpE(e)[0]) + ". ¶ RECTANGLE EN " + tL(i) + " : | L'ANGLE DROIT | EST EN " + tL(i) + "." }, o);
  const lqEq = o => Object.assign({ kind: "s", want: [tpS(0, 1), tpS(1, 2), tpS(0, 2)], pose: poseTk, say: "ON TE DIT : " + tNm() + " | EST ÉQUILATÉRAL. ¶ TOUCHE SES CÔTÉS | DE MÊME LONGUEUR.", more: "OUI. ENCORE UN." }, o);
  const lqFrom = L => L.map(q => (q[0] === "iso" ? lqIso(q[1]) : q[0] === "sq" ? lqSq(q[1]) : q[0] === "eq" ? lqEq() : lqNb(q[1]))), lqRand = () => lqFrom(P.trg.lqs || []);
  const ABC3 = ["ABC", "DEF", "EFG", "IJK", "KLM", "MNP", "RST", "CDE", "LMN", "PQR", "UVW", "ABD"];   /* (pas de Z : dans ce jeu, « le Z » est la forme des alternes-internes) */
  function abcRand() {   // au hasard : des phrases à lire, une figure nue (et tordue : l'œil ne dit rien) à marquer, puis le calcul
    const pick = a => a[Math.floor(Math.random() * a.length)], kind = pick((this && this.kinds) || ["isoB", "isoA", "rect", "equi", "plain", "isoB", "rect"]), rot = pick([0, 0, 180]), i3 = [0, 1, 2], V = [];
    let ab = "ABC"; for (let g = 0; g < 30; g++) { const L = pick(ABC3).split("").sort(() => Math.random() - 0.5); if ([L[0] + L[1] + L[2], L[0] + L[2] + L[1], L[1] + L[0] + L[2], L[1] + L[2] + L[0], L[2] + L[0] + L[1], L[2] + L[1] + L[0]].every(motOk)) { ab = L.join(""); break; } }
    const o = { kind, rot, ab, d: pick([[60, 60], [55, 65], [65, 55], [62, 56]]) };   /* (la figure est faite à main levée : presque 3 angles pareils, l'œil ne peut rien en tirer ; seules les phrases disent) */
    if (kind === "equi") return Object.assign(o, { t: [60, 60], eq3: true, tkH: true, tg: [pick(i3)], ask: true, lqs: [["eq"]] });
    if (kind === "rect") { const a = pick([25, 30, 35, 40, 50, 55, 65]), sq = pick(i3), g = pick(i3.filter(x => x !== sq)), f = i3.find(x => x !== sq && x !== g); V[sq] = 90; V[g] = a; V[f] = 90 - a; return Object.assign(o, { t: [V[0], V[1]], tg: [f], ask: true, lqs: [["sq", sq], ["nb", g]] }); }
    if (kind === "plain") { let a, b, c; do { a = 5 * (5 + Math.floor(Math.random() * 14)); b = 5 * (5 + Math.floor(Math.random() * 14)); c = 180 - a - b; } while (c < 25 || a === b || a === c || b === c || [a, b, c].includes(90)); const f = pick(i3), G = i3.filter(x => x !== f); V[G[0]] = a; V[G[1]] = b; V[f] = c; return Object.assign(o, { t: [V[0], V[1]], tg: [f], ask: true, lqs: [["nb", G[0]], ["nb", G[1]]] }); }
    const ap = pick([2, 2, 0, 1]), B = i3.filter(x => x !== ap);
    if (kind === "isoA") { const a = pick([20, 30, 40, 50, 70, 80, 100, 110]); V[ap] = a; V[B[0]] = V[B[1]] = (180 - a) / 2; return Object.assign(o, { t: [V[0], V[1]], iso: ap, tkH: true, tg: B, lqs: [["iso", ap], ["nb", ap]] }); }
    const b = pick([35, 40, 50, 55, 65, 70, 75]), g = pick(B); V[B[0]] = V[B[1]] = b; V[ap] = 180 - 2 * b; return Object.assign(o, { t: [V[0], V[1]], iso: ap, tkH: true, tg: i3.filter(x => x !== g), lqs: [["iso", ap], ["nb", g]] });
  }
  function TABC() {
    const Q = o => Object.assign({}, IB, o), hi = L => () => { P.lqHi = L; }, s = tpS;
    return [
      Q({ id: "ab1", mk: tgMk({ t: [50, 60], ab: "BCA" }), hello: ["UN TRIANGLE : ¶ 3 SOMMETS, ¶ 3 LETTRES."],
        lq: () => [lqV(1, { ok: [["SES 3 LETTRES | FONT SON NOM : ¶ LE TRIANGLE ABC.", hi(["v0", "v1", "v2"])]] }),
          lqA(0, { ok: [["^ABC : DE A À B, | PUIS DE B À C. ¶ LE SOMMET, C'EST | LA LETTRE DU MILIEU.", hi([s(0, 2), s(0, 1), tAe(0)])]] }), lqA(2), lqA(1, { ok: ["^BAC, ^ABC, ^ACB : ¶ LES 3 ANGLES | DU TRIANGLE ABC."] })] }),
      Q({ id: "ab2", mk: tgMk({ t: [45, 65], ab: "EFD" }), hello: ["LES CÔTÉS AUSSI ¶ ONT UN NOM."],
        lq: () => [{ kind: "s", want: [s(0, 1)], say: "TOUCHE LE CÔTÉ | QUI VA DE E À F.", why: e => "CELUI-LÀ VA | DE " + tSd(...tpE(e))[0] + " À " + tSd(...tpE(e))[1] + ".", ok: [["IL S'ÉCRIT [EF] : ¶ SES 2 BOUTS, | ENTRE CROCHETS.", () => { lSet(1); P.lqHi = [s(0, 1)]; }]] },
          lqS(0, 2),
          { kind: "s", want: [s(1, 2)], say: "QUEL CÔTÉ | NE PASSE PAS | PAR E ?", why: e => "[" + tSd(...tpE(e)) + "] PASSE PAR E : ¶ E EST | DANS SON NOM.", ok: [["[DF] : DANS SON NOM, | PAS DE E.", hi([s(1, 2)])]] }] }),
      Q({ id: "ab3", mk: tgMk({ t: [55, 55], iso: 2, ab: "STR" }), hello: ["2 PETITS TRAITS. ¶ DISONS-LE ¶ AVEC LES LETTRES."],
        lq: () => [{ kind: "s", want: [s(0, 2), s(1, 2)], say: "TOUCHE LES 2 CÔTÉS | AU PETIT TRAIT.", why: () => "[ST] N'A PAS | DE PETIT TRAIT.", ok: [["MÊME LONGUEUR. ¶ ON ÉCRIT : | RS = RT.", () => lSet(2)], "SANS CROCHETS : ¶ RS, C'EST | UNE LONGUEUR."] },
          { kind: "v", want: ["v2"], say: "CES 2 CÔTÉS | SE REJOIGNENT ¶ À QUEL SOMMET ?", why: e => "EN " + tL(+e.slice(1)) + ", UN SEUL CÔTÉ | A LE PETIT TRAIT.", ok: [["EN R. ON DIT : ¶ RST EST | ISOCÈLE EN R.", () => { lSet(4); P.lqHi = [s(0, 2), s(1, 2), "v2"]; }]] },
          { kind: "a", want: [tAe(0), tAe(1)], say: "ISOCÈLE EN R : ¶ TOUCHE LES 2 ANGLES | DE MÊME MESURE.", why: () => "^SRT EST ENTRE | LES 2 PETITS TRAITS. ¶ CE SONT | LES 2 AUTRES.", ok: ["ISOCÈLE EN R : ¶ RS = RT | ET ^RST = ^RTS."] }] }),
      Q({ id: "ab4", mk: tgMk({ t: [65, 65], d: [55, 65], iso: 2, tkH: true, ab: "KML" }), hello: ["ICI, AUCUN ¶ PETIT TRAIT. ¶ TOUT EST ¶ DANS LA PHRASE.", "LE DESSIN EST ¶ FAIT À LA MAIN : ¶ IL NE DIT RIEN."],
        lq: () => [lqIso(2, { ok: [["LK = LM : ¶ TU AS POSÉ | LES PETITS TRAITS.", hi([s(0, 2), s(1, 2)])]] }),
          { kind: "a", want: [tAe(0), tAe(1)], say: "ET LES 2 ANGLES | DE MÊME MESURE ?", why: () => "^KLM EST ENTRE | LES 2 PETITS TRAITS. ¶ CE SONT | LES 2 AUTRES.", ok: ["ISOCÈLE EN L : ¶ LK = LM | ET ^LKM = ^LMK."] }] }),
      Q({ id: "ab5", mk: tgMk({ t: [90, 35], d: [62, 56], ab: "FEG", tg: [2], ask: true }), hello: ["UN TRIANGLE ¶ RECTANGLE. ¶ LA PHRASE ¶ DIT OÙ."],
        lq: () => [lqSq(0, { ok: [["RECTANGLE EN F : ¶ LE PETIT CARRÉ | SE POSE EN F.", () => lSet(8)]] }), lqNb(1, { ok: ["TOUT EST | SUR LA FIGURE. ¶ CALCULE ^EGF."] })] }),
      Q({ id: "ab6", mk: tgMk({ t: [70, 70], d: [65, 55], iso: 2, tkH: true, ab: "BCA", tg: [1, 2] }), tpv: [1], hello: ["2 PHRASES, ¶ UNE FIGURE NUE. ¶ POSE, CALCULE, ¶ PUIS PROUVE."],
        lq: () => [lqIso(2), lqNb(0)], end: ["LA PREUVE, ¶ AVEC LES NOMS : ¶ COMME DANS ¶ LE CAHIER."] }),
      Q({ id: "ab7", mk: tgMk(abcRand), lq: lqRand, tpr: true, lcase: true, hello: ["LIRE, POSER, ¶ CALCULER, PROUVER. ¶ SANS ERREUR : ¶ UNE CASE."] }),
      Q({ id: "ab8", mk: tgMk(abcRand), lq: lqRand, tpr: true, lcase: true }), Q({ id: "ab9", mk: tgMk(abcRand), lq: lqRand, tpr: true, lcase: true }), Q({ id: "ab10", mk: tgMk(abcRand), lq: lqRand, tpr: true, lcase: true }),
    ];
  }
  function tpLinesAb(I) {   // la preuve du triangle avec les noms des angles et des côtés
    const r = I.set.r, v = I.val, w = I.path, me = tAn(I.n), ap = P.trg.ap, q = QR() & 1, B = ap == null ? [] : [0, 1, 2].filter(x => x !== ap), sides = ap == null ? "" : tL(ap) + tL(B[0]) + " = " + tL(ap) + tL(B[1]);
    if (w === "tri") { const [x, y] = r.at.map(a => a[0]); return [["ON SAIT : " + tAn(x) + " = " + tVal(x) + "°", "ET " + tAn(y) + " = " + tVal(y) + "°."], q ? ["LA SOMME DES ANGLES", "D'UN TRIANGLE : 180°."] : ["DANS UN TRIANGLE :", "180° À EUX 3."], ["DONC " + me + " = 180°", "− " + tVal(x) + "° − " + tVal(y) + "° = " + v + "°."]]; }
    if (w === "iso" && ap != null) return [["ON SAIT : " + tAn(r.n) + " = " + r.o + "°", "ET " + sides + "."], [tNm() + " EST", "ISOCÈLE EN " + tL(ap) + " :", tAn(B[0]) + " = " + tAn(B[1]) + "."], ["DONC " + me + " = " + v + "°."]];
    if (w === "half" && ap != null) return [["ON SAIT : " + tAn(ap) + " = " + r.o + "°", "ET " + sides + "."], [q ? "SOMME 180° :" : "180° À EUX 3 :", tAn(B[0]) + " + " + tAn(B[1]), "= " + (180 - r.o) + "°."], ["ISOCÈLE EN " + tL(ap) + " :", "DONC " + me + " = " + v + "°."]];
    if (w === "equi") return [["ON SAIT :", tSd(0, 1) + " = " + tSd(1, 2) + " = " + tSd(0, 2) + "."], [tNm() + " EST", "ÉQUILATÉRAL :", "3 ANGLES", "DE MÊME MESURE."], ["DONC " + me + " :", "180° PARTAGÉ", "EN 3, 60°."]];
    return null;
  }
  function done() {   // le but du moment est atteint : ses phrases (elles attendent), puis la suite
    const st = cur(), m = S5(); P.sel = null; P.lock = true; if (st.zshow) P.zs = st.zshow; P.tfx = null; P.tfa = null; if (st.page && P.vie && !((m.vp || 0) & st.pg)) { m.vp = (m.vp || 0) | st.pg; save(); jlog("page gagnée", { carnet: P.vie.kind }); }   /* 0.45 : la chose est faite : sa page */   /* (0.40 : un geste du bonjour ne se rejoue pas à la fin) */
    if (st.ycase && !P.ycd) { P.ycd = true; if (P.nodes.every(n => n.miss === 0) && (m.yc || 0) < 3) { m.yc = (m.yc || 0) + 1; if (m.yc >= 3) P.ywon = true; save(); jlog("case gagnée", { etape: "3 triangles, 3 noms", cases: m.yc }); } }   /* 0.40 */
    if (st.qcase && !P.qcd) { P.qcd = true; if (P.tpN && !P.tpBad && P.nodes.every(n => n.miss === 0) && (m.qc || 0) < 3) { m.qc = (m.qc || 0) + 1; if (m.qc >= 3) P.qwon = true; save(); jlog("case gagnée", { etape: "la preuve du triangle", cases: m.qc }); } }   /* 0.41 : un triangle et sa preuve, sans aucune erreur : une case */
    if (st.lcase && !P.lcd) { P.lcd = true; if (!P.lqBad && !P.tpBad && P.nodes.every(n => n.miss === 0) && (m.lc || 0) < 3) { m.lc = (m.lc || 0) + 1; if (m.lc >= 3) P.lwon = true; save(); jlog("case gagnée", { etape: "le triangle ABC", cases: m.lc }); } }   /* 0.42 : lu, marqué, calculé, prouvé sans aucune erreur : une case */
    if (st.rcase && !P.rcd) { P.rcd = true; if (P.nodes.every(n => n.miss === 0) && (m.rc || 0) < 3) { m.rc = (m.rc || 0) + 1; if (m.rc >= 3) P.rwon = true; save(); jlog("case gagnée", { etape: "le triangle", cases: m.rc }); } }   /* 0.39 : un triangle fini sans aucune erreur : une case */
    if (P.ivs && !P.iv) return invStart();
    if (st.sum && !(P.tq && P.tq.done)) return tqStart(); if (st.sort && !(P.ag && P.ag.done)) return agStart(0); if (st.mt && !(P.mt && P.mt.done)) return moStart(0);   /* 0.33 : avant les phrases de fin, la somme de tous les angles s'écrit */   /* 0.27 : les angles entourés sont allumés ; reste à dire quel rail est parallèle au rose */
    if (st.turn != null && !P.turned) { P.turned = true; P.msg = null; P.idle = 0; P.cq = { a: st.turn, b: st.turn, k: 0, u: 0, done: false, rot: true, turn: true, sg: 1 }; return jlog("demi-tour proposé", { plan: st.id }); }   /* 0.24 (l'adulte : « il ne me semble pas avoir vu d'animation pour les angles opposés par le sommet ») : avant la règle en mots, il fait tourner le croisement d'un demi-tour, de sa main : chaque angle se pose sur celui d'en face */
    const after = () => { if (st.rule && !m.rr) { m.rr = 1; save(); } if (st.vu) { m.vu = true; save(); } if (st.pvu) { m.pvu = true; save(); } if (st.jv) { m.jv = true; save(); } if (st.zv) { m.zv = true; save(); } next(); };
    if (P.rp && P.rp.on && !(st.end && Array.isArray(st.end[0]) && st.end[0][2] != null)) P.rp.on = null;   /* 0.35 : une phrase de fin qui ne montre rien sur le rapporteur le range : chaque angle montre alors son nombre */
    if (st.end) chain(typeof st.end === "function" ? st.end() : st.end, after); else if (st.sort || st.mt || (st.lq && !P.nodes.some(n => n.sec.some(q => q.tg)))) after(); else P.wait = { s: P.cs ? "L'ANGLE EST TRACÉ." : st.rap || st.mcase ? (P.nodes[0].sec.filter(q => !q.out).length > 1 ? "CHAQUE ANGLE A SON NOMBRE." : "L'ANGLE A SON NOMBRE.") : st.pr ? "TOUT EST PROUVÉ" : P.cib && P.lines.some(l => l.par) ? "TOUTES LES CIBLES SONT ALLUMÉES" : P.trg ? (P.nodes.filter(n => n.trg).every(n => kn(n.sec[n.ki])) || (P.trg.ab && P.trg.e3) ? "OUI : ¶ " + tgIn().join("° + ") + "° ¶ = 180°." : "L'ANGLE A ¶ SON NOMBRE.") : P.nodes.length > 1 ? "TOUT LE PLAN EST ALLUMÉ" : P.nodes[0].star ? "OUI : ¶ " + P.nodes[0].sec.map(q => q.val).join("° + ") + "° ¶ = 360°." : "CROISEMENT ALLUMÉ", col: C.grn, t: 0, then: after };
  }
  function next() {
    const m = S5(), st = cur(); P.k++; if (st.gare) gaNext();
    if (P.k >= P.list.length || (st.card && (m[isJ() ? "jc" : "c"] || 0) >= 3) || (st.pcase && (m.pc || 0) >= 3) || (st.tcase && P.twon) || (st.ocase && P.owon) || (st.gcase && P.gwon) || (st.mcase && P.mwon) || (st.ccase && P.bwon) || (st.wcase && P.wwon) || (st.rcase && P.rwon) || (st.ycase && P.ywon) || (st.qcase && P.qwon) || (st.lcase && P.lwon)) return finish();
    arrive();
  }
  function finish() {
    const m = S5(); P.mode = "end"; P.et = 0; P.wait = null; P.msg = null; P.sel = null; SND.card(); if (P.run !== "libre" && P.run !== "prouve" && P.crew > (m.b || 0)) m.b = P.crew;
    if (P.run === "conf") { if (P.confOk >= 2) { m.card.ok = true; P.show = true; } }
    else if (P.run === "jconf") { if (P.confOk >= Math.max(1, Math.min(2, P.nodes.filter(n => n.dep).length))) { m.jcard.ok = true; P.show = true; } }
    else if (P.run === "inv") { if (!m.iv) { m.iv = true; P.show = true; } }
    else if (P.run === "cote") { if (!m.cv) { m.cv = true; P.show = true; } }
    else if (P.run === "donc") { if (!m.kv) { m.kv = true; P.show = true; } } else if (P.run === "ali") { if (!m.av) { m.av = true; P.show = true; } } else if (P.run === "tri") { if (!m.tv) { m.tv = true; P.show = true; } } else if (P.run === "tour") { if (!m.ov) { m.ov = true; P.show = true; } } else if (P.run === "aigu") { if (!m.gv) { m.gv = true; P.show = true; } } else if (P.run === "rap") { if (!m.mv) { m.mv = true; P.show = true; } } else if (P.run === "cons") { if (!m.bv) { m.bv = true; P.show = true; } } else if (P.run === "mots") { if (!m.wv) { m.wv = true; P.show = true; } } else if (P.run === "trg") { if (!m.rv) { m.rv = true; P.show = true; } } else if (P.run === "iso") { if (!m.yv) { m.yv = true; P.show = true; } } else if (P.run === "prt") { if (!m.qv) { m.qv = true; P.show = true; } } else if (P.run === "abc") { if (!m.lv) { m.lv = true; P.show = true; } } else if (P.run === "gare") { if (!m.xv) { m.xv = true; P.show = true; } m.xg = null; } else if (P.run === "vie") { if (!m.vv) { m.vv = true; P.show = true; } }
    else if (isJ()) { if ((m.jc || 0) >= 3 && !m.jcard) { m.jcard = { day: today(), ok: false }; P.show = true; } }
    else if (P.run === "preuve") { if ((m.pc || 0) >= 3 && !m.pv) { m.pv = true; m.pvOn = false; P.show = true; } }   // 3 preuves du premier coup : le pouvoir (0.14 : la preuve revient « de temps en temps » d'office ; « partout » se coche)
    else if (P.run !== "libre" && P.run !== "prouve" && m.c >= 3 && !m.card) { m.card = { day: today(), ok: false }; P.show = true; }
    save(); jlog("FIN", { partie: "le grand plan (" + P.run + ")", croisements: P.crew, lumieres: P.gain, preuves: P.pvn, carte_croix: m.card ? (m.card.ok ? "confirmée" : "réussie") : "pas encore (" + m.c + " cases)", carte_paralleles: m.jcard ? (m.jcard.ok ? "confirmée" : "réussie") : "pas encore (" + (m.jc || 0) + " cases)", pouvoir_preuve: m.pv ? "gagné" : "pas encore (" + (m.pc || 0) + " cases)" });
  }
  function go() {
    if (P.wait) return tapW();
    if (vieOff()) return vieHint();   /* 0.45 */
    if (P.tq && !P.tq.done) { if (P.mode === "play") tqGo(); return; }   /* 0.33 */
    if (P.ag && !P.ag.done) { if (P.mode === "play") agGo(); return; }   /* 0.34 */
    if (P.mt && !P.mt.done) { if (P.mode === "play") moGo(); return; }   /* 0.37 */
    if (P.cs && !P.cs.done) { if (P.mode === "play" && !P.lock) csGo(); return; }   /* 0.36 */
    if (P.al) { if (P.al.ph === "sum" && P.mode === "play") alSum(); return; }
    if (P.cq) return cqStep();
    if (P.lock || P.mode !== "play" || P.pv || P.tp || P.lq) return;
    if (!P.sel) { P.msg = { s: "TOUCHE D'ABORD UN ANGLE ÉTEINT.", col: C.wht }; return; }
    if (P.typed === "") { P.msg = { s: "ÉCRIS SON NOMBRE AVEC LES TOUCHES.", col: C.wht }; return; }
    const st = cur(), s = P.nodes[P.sel.n].sec[P.sel.k], v = +P.typed; if (st.bet === P.ai && !P.betDone && ask() && P.nodes[P.sel.n].tw) return bet(v); if (st.tbet && !P.betDone) { if (v < 10) { P.msg = { s: v + "° ? ÉCRIS TOUT LE NOMBRE, PUIS ALLUME.", col: C.wht }; SND.tick(); return; } return tbet(v); }   /* 0.39 */   // le pari : pas de juste ni de faux, on vérifie
    if (v < 10) { P.msg = { s: v + "° ? ÉCRIS TOUT LE NOMBRE, PUIS ALLUME.", col: C.wht }; SND.tick(); return jlog("un seul chiffre écrit (pas jugé)", { reponse: v }); }   // aucun angle du jeu n'a un seul chiffre : c'est une touche qui n'est pas partie
    { const nd0 = P.nodes[P.sel.n]; if (nd0.kz && P.sel.k === nd0.ki && !rel(nd0, P.sel.k)) { P.msg = { s: "PAS TOUT DE SUITE : ¶ D'ABORD SES 2 VOISINS.", col: C.ora }; P.typed = ""; P.idle = 0; SND.tick(); return jlog("pas tout de suite (le milieu avant ses voisins)", { plan: st.id, reponse: v }); } }   /* 0.39 : là où passe le rail rose, l'angle du milieu (le pari) ne s'allume qu'après ses 2 voisins, même avec le bon nombre : c'est la vérification ; ce n'est pas un raté */
    if (v === s.val) light(); else miss(v);
  }
  const tapW = () => { const w = P.wait; if (!w || w.t < wneed(w)) return; jlog("phrase lue", { texte: w.s, secondes: Math.round(w.t * 10) / 10 }); P.wait = null; SND.tick(); if (w.then) w.then(); };
  const digit = d => { if (vieOff()) { if (!P.wait && !P.lock) vieHint(); return; } if (P.tq && !P.tq.done) { if (!P.wait && P.typed.length < 3) { P.typed = P.typed === "0" ? d : P.typed + d; P.idle = 0; SND.tick(); } return; } if (P.al) { if (P.al.ph === "sum" && !P.wait && P.typed.length < 3) { P.typed = P.typed === "0" ? d : P.typed + d; P.idle = 0; SND.tick(); } return; } if (!P.sel || P.wait || P.lock || P.pv || P.cq) return; const s = P.nodes[P.sel.n].sec[P.sel.k]; if (s.given) return; if (P.typed.length >= 3) return; P.typed = P.typed === "0" ? d : P.typed + d; P.idle = 0; SND.tick(); };
  P.dev = d => { if (P.mode !== "play") return; P.k = clamp(P.k + d, 0, P.list.length - 1); P.wait = null; P.msg = null; jlog("adulte : moment " + (P.k + 1) + " sur " + P.list.length, { plan: cur().id }); arrive(); };
  P.nlev = o => nlev(o); P.nv = o => NV()[o] || 0; P.nvu = o => { const N = NV(); N[o] = (N[o] || 0) + 1; save(); return N[o]; }; P.rintro = o => RINTRO[o].slice(); P.rn2 = o => RN[o][1];   /* (la radio écrit ses preuves avec les mots que le joueur a déjà) */
  P.fams = () => { const F = FAMS(); return { croix: F.croix.map(q => q.id), preuve: F.preuve.map(q => q.id), paral: F.paral.map(q => q.id), inv: F.inv.map(q => q.id), cote: F.cote.map(q => q.id), donc: F.donc.map(q => q.id), ali: F.ali.map(q => q.id), tri: F.tri.map(q => q.id), tour: F.tour.map(q => q.id), aigu: F.aigu.map(q => q.id), rap: F.rap.map(q => q.id), cons: F.cons.map(q => q.id), mots: F.mots.map(q => q.id), trg: F.trg.map(q => q.id), iso: F.iso.map(q => q.id), prt: F.prt.map(q => q.id), abc: F.abc.map(q => q.id), vie: F.vie.map(q => q.id) }; };
  P.essaiP = t => { const t0 = performance.now(), pl = makeP(t); return [pl.lines.length, pl.lines.filter(l => l.par).length, pl.nodes.length, Math.round(performance.now() - t0)]; };   /* (pour le robot : un plan à rails parallèles de la taille t) */
  P.essaiAigu = () => { const o = {}, pl = agMk.call(o), nd = pl.nodes[0]; return { sort: o.sort, tool: !!o.tool, tord: !!nd.tord, mute: !!nd.mute, star: !!nd.star, hello: o.hello, sec: nd.sec.map(q => [q.val, q.w, !!q.g]) }; };   /* (pour le robot : un moment au hasard d'« aigu ou obtus », sans le poser) */
  P.essaiTour = () => { const nd = tourRand().nodes[0]; return nd.sec.map(q => [q.val, q.w, !!q.g, !!q.sq]); };   /* (pour le robot : un point au hasard du tour complet) */
  P.essaiTri = () => TRI().map(q => [q.id, !!q.dit, !!q.tcase, q.mk.name, !!q.cahier]);   /* (pour le robot : une liste du tri au hasard) */
  P.press = id => {
    if (id === "aide") P.gah = true;   /* 0.44 : dans la gare, « montre-moi » compte comme une aide (pas de case pour cette voie) */
    if (id === "dv0" || id === "dv1") return P.dev(id === "dv1" ? 1 : -1);
    if (id === "go") return go();
    if (id === "aide" && P.ag) { const I = P.ag; if (!I.done && I.tool && !P.wait) { I.coin = !I.coin; I.st = 0; I.show = null; P.idle = 0; SND.tick(); P.msg = I.sel != null ? null : { s: I.coin ? "LE GRAND CARRÉ EST SORTI : ¶ TOUCHE UN ANGLE." : "LE GRAND CARRÉ EST RANGÉ.", col: C.wht }; jlog("aigu ou obtus : le grand carré " + (I.coin ? "sorti" : "rangé")); } return; }   /* 0.34 */
    if (id === "aide" && P.al) { if (P.al.ph === "pick" && !P.al.done && !P.al.rh) { P.al.rh = true; P.al.miss++; P.idle = 7; P.msg = null; SND.tick(); jlog("tout droit : « montre-moi » demandé"); } return; }
    if (id === "aide" && P.iv) { if (!P.iv.done && !P.iv.rh) { P.iv.rh = true; P.iv.miss++; P.idle = 7; P.msg = null; SND.tick(); jlog("parallèles ou pas : « montre-moi » demandé"); } return; }
    if (id === "aide" && P.lq) { const I = P.lq; if (!I.help && !P.wait) { I.help = true; I.miss++; P.lqBad = true; P.idle = 0; P.msg = null; SND.tick(); jlog("les lettres : « montre-moi » demandé"); } return; }
    if (id === "aide" && P.tp) { const I = P.tp; if (I.step === 1 && !I.help && !P.wait) { I.help = true; I.miss++; P.idle = 0; P.msg = null; SND.tick(); jlog("preuve du triangle : « montre-moi » demandé"); } return; }   /* 0.41 */
    if (/^y[0-2]$/.test(id)) return tpPick(+id[1]);
    if (id === "aide") { const pv = P.pv; if (pv && pv.rw && !pv.rh && !P.wait) { pv.rh = true; if (S5().rwv) pv.miss++; P.idle = 0; P.msg = null; SND.tick(); return jlog("preuve : « montre-moi » demandé (les rails parallèles)"); } if (pv && pv.point && pv.step === 1 && !pv.help) { pv.help = true; pv.miss++; P.idle = 0; P.msg = null; SND.tick(); jlog("preuve : « montre-moi » demandé"); const a = srcs(pv)[0]; if (a && a[0] !== pv.n) see(P.nodes[a[0]]); } return; }
    if (/^v[123]$/.test(id)) { P.enter("prouve", { t: +id[1] }); return; }
    if (id === "zp" || id === "zm") { if (P.mode === "play" && P.pan) { let z = zlim(P.zt * (id === "zp" ? 1.35 : 1 / 1.35)); if (Math.abs(z - 1) < 0.12) z = 1; P.zt = z; SND.tick(); zlog(); } return; }
    if (/^n\d+$/.test(id)) { const nd = P.nodes[+id.slice(1)]; if (nd && P.mode === "play") { P.ct = clampCam([nd.x, nd.y]); SND.tick(); jlog("flèche suivie vers un croisement", { croisement: +id.slice(1) + 1 }); } return; }
    if (/^d\d$/.test(id)) return digit(id[1]);
    if (id === "del" && P.tq && !P.tq.done) { P.typed = P.typed.slice(0, -1); SND.tick(); return; }
    if (id === "del" && P.al) { if (P.al.ph === "sum") { P.typed = P.typed.slice(0, -1); SND.tick(); } return; }
    if (id === "del") { if (P.sel && !P.nodes[P.sel.n].sec[P.sel.k].given) { P.typed = P.typed.slice(0, -1); SND.tick(); } return; }
    if (id === "quit") { const m = S5(); if (P.run !== "libre" && P.run !== "prouve" && P.crew > (m.b || 0)) m.b = P.crew; jlog("retour à la ville", { plan: P.k + 1 }); save(); return press("again"); }
    if (/^t[123]$/.test(id)) { P.enter("libre", { t: +id[1] }); return; }
    if (id === "jeu") { const m = S5(); m.cib = !m.cib; P.cib = m.cib; save(); return jlog("le jeu choisi", { jeu: m.cib ? "les cibles" : "tout allumer" }); }
    if (id === "encore" && P.run === "inv") return P.enter("inv", { again: true });
    if (id === "encore" && P.run === "cote") return P.enter("cote", { again: true });
    if (id === "encore" && P.run === "donc") return P.enter("donc", { again: true });
    if (id === "encore" && P.run === "ali") return P.enter("ali", { again: true });
    if (id === "encore" && P.run === "tri") return P.enter("tri", { again: true });
    if (id === "encore" && P.run === "tour") return P.enter("tour", { again: true });
    if (id === "encore" && P.run === "aigu") return P.enter("aigu", { again: true });
    if (id === "encore" && P.run === "rap") return P.enter("rap", { again: true });
    if (id === "encore" && P.run === "cons") return P.enter("cons", { again: true });
    if (id === "encore" && P.run === "mots") return P.enter("mots", { again: true });
    if (id === "encore" && P.run === "trg") return P.enter("trg", { again: true });
    if (id === "encore" && P.run === "iso") return P.enter("iso", { again: true });
    if (id === "encore" && P.run === "prt") return P.enter("prt", { again: true });
    if (id === "encore" && P.run === "abc") return P.enter("abc", { again: true });
    if (id === "encore" && P.run === "vie") return P.enter("vie", { again: true });   /* 0.45 */
    if (id === "encore" && P.run === "gare") return P.enter("gare");   /* 0.44 : 5 autres voies */
    if (/^w[0-2]$/.test(id)) return ivSay(+id[1]);
    if (id === "encore") return P.enter(P.run === "prouve" ? "prouve" : "libre", { t: P.taille });
    if (/^o[0-2]$/.test(id)) return pick(+id[1]);
    if (id === "pvt") { const m = S5(); if (!m.pv) return; m.pvOn = !m.pvOn; save(); SND.tick(); return jlog("le réglage de la preuve", { mis: m.pvOn ? "partout (à chaque croisement)" : "de temps en temps" }); }
  };
  /* ---------- le doigt : glisser = se promener ; toucher = choisir un angle ---------- */
  const W2 = p => { const c = bui().c0, z = P.z || 1; return [(p[0] - c[0]) / z + P.cam[0], (p[1] - c[1]) / z + P.cam[1]]; };
  function touch(p) {
    const q = W2(p);
    if (vieOff()) { if (!P.wait && !P.lock) vieTouch(q); return; }   /* 0.45 : la chose est seule à l'écran : on cherche son sommet */
    if (P.mt && !P.mt.done) { if (!P.wait) moTouch(q); return; }   /* 0.37 : les mots : toucher un angle (ou un rail), c'est le choisir */
    if (P.ag && !P.ag.done) { if (!P.wait) agTouch(q); return; }   /* 0.34 : on trie : toucher un angle, c'est le choisir (qu'il ait son nombre ou non) */
    if (P.al) { if (!P.al.done && !P.wait) alTouch(q); return; }   /* 0.31 : « tout droit ? » : on touche un rail bleu */
    if (P.iv) { if (!P.iv.done && !P.wait) invTouch(q); return; }   /* 0.27 : « parallèles ou pas » : on touche un rail (la vue a reculé : un toucher n'y ramène pas) */
    if (P.lq) { if (!P.wait) lqTouch(q); return; }   /* 0.42 */
    if (P.tp) { if (!P.wait) tpTouch(q); return; }   /* 0.41 : la preuve du triangle : toucher un angle ou un côté, c'est le montrer */
    if (P.z < 0.6 && !(P.pv && P.pv.step === 2)) { let bn = null, d0 = 1e9; P.nodes.forEach(nd => { const d = Math.hypot(q[0] - nd.x, q[1] - nd.y); if (d < d0) { d0 = d; bn = nd; } }); P.zt = 1; P.ct = clampCam(bn && d0 < 220 ? [bn.x, bn.y] : q, 1); SND.tick(); return jlog("vue d'ensemble : un endroit touché, la vue y revient"); }   // de loin, les nombres ne se lisent plus : toucher un endroit, c'est y revenir
    if (P.pv) { if (P.pv.point && P.pv.step === 1 && !P.wait) { const h = secAt(q); if (h) pointAt(h[0], h[1]); } else if (P.pv.rw && !P.wait) railTouch(q); return; }   // pendant une preuve : toucher un angle, c'est le montrer
    let best = null, bd = 124, lab = null, ld = 24; P.nodes.forEach((nd, n) => nd.sec.forEach((s, k) => { const d = Math.hypot(q[0] - s.lx, q[1] - s.ly); if (d < ld && !kn(s)) { ld = d; lab = [n, k]; } })); if (lab) return select(lab[0], lab[1]);   // toucher le « ? » lui-même, c'est toucher son angle
    P.nodes.forEach((nd, n) => { const d = Math.hypot(q[0] - nd.x, q[1] - nd.y); if (d < bd) { bd = d; best = n; } });
    if (best === null || bd < 8) return; const nd = P.nodes[best], ang = (deg(Math.atan2(q[1] - nd.y, q[0] - nd.x)) + 360) % 360, k = nd.sec.findIndex(s => ((ang - s.a0 + 360) % 360) < s.w); if (k >= 0) select(best, k);
  }
  P.down = p => { if (P.mode !== "play" || (P.wait && !(P.cq && P.cq.seen))) return;   /* (pendant la phrase « PILE DESSUS », le calque reste à lui : il peut le ramener et le refaire glisser) */ const U = bui(), V = U.V; if (p[0] < V.x || p[0] > V.x + V.w || p[1] < U.vt || p[1] > V.y + V.h) return; if (P.cs && !P.cs.done) { if (!P.lock) { P.drag = { cs: true, p0: p, p }; csAim(p); } return; }   /* 0.36 : tout glissé dans la vue fait tourner le rail */ P.drag = P.cq ? { cq: true, p0: p, u0: P.cq.u, p, acc: 0, pl: p } : { p0: p, c0: P.cam.slice(), mv: false, p }; };
  P.move = p => { const d = P.drag; if (!d) return; d.p = p; if (d.cs) return csAim(p);
    if (d.cq && P.cq && P.cq.turn) { const q = P.cq, A = P.nodes[q.a], U = bui(), z = P.z || 1, O = [U.c0[0] + (A.x - P.cam[0]) * z, U.c0[1] + (A.y - P.cam[1]) * z], da = Math.atan2(p[1] - O[1], p[0] - O[0]) - Math.atan2(d.pl[1] - O[1], d.pl[0] - O[0]);   /* le demi-tour : le doigt tourne autour du sommet, dans le sens qu'il veut */
      d.acc += Math.atan2(Math.sin(da), Math.cos(da)); d.pl = p; if (d.u0 < 0.03 && !d.sg && Math.abs(d.acc) > 0.1) { d.sg = true; q.sg = Math.sign(d.acc); } q.u = clamp(d.u0 + q.sg * d.acc / Math.PI, 0, 1); P.idle = 0; if (q.u >= 0.97) { q.u = 1; if (!q.seen) landed(); else if (!q.done) { q.done = true; SND.clack(); jlog("demi-tour rejoué"); } } else q.done = false; return; }
    if (d.cq) { const q = P.cq; if (!q) return; const A = P.nodes[q.a], B = P.nodes[q.b], ab = [B.x - A.x, B.y - A.y]; q.u = clamp(d.u0 + ((p[0] - d.p0[0]) * ab[0] + (p[1] - d.p0[1]) * ab[1]) / ((ab[0] * ab[0] + ab[1] * ab[1]) * (P.z || 1)), 0, 1); P.idle = 0; if (q.u >= 0.97) { q.u = 1; if (!q.seen) landed(); else if (!q.done) { q.done = true; SND.clack(); jlog("calque rejoué"); } } else q.done = false; return; }   // le calque suit le doigt le long du rail ; presque arrivé : il se pose (aimanté)
    if (!d.mv && Math.hypot(p[0] - d.p0[0], p[1] - d.p0[1]) > 9) d.mv = true; if (d.mv && P.pan) { P.cam = clampCam([d.c0[0] - (p[0] - d.p0[0]) / (P.z || 1), d.c0[1] - (p[1] - d.p0[1]) / (P.z || 1)]); P.ct = P.cam.slice(); if (!P.panned && Math.hypot(P.cam[0] - d.c0[0], P.cam[1] - d.c0[1]) > 30) { P.panned = true; jlog("il se promène sur le plan (glisser)"); } } };
  P.up = () => { const d = P.drag; P.drag = null; if (d && d.cs) return; if (d && d.cq) { if (P.cq && !P.cq.done && !P.cq.seen) jlog("calque lâché en route", { chemin: Math.round(P.cq.u * 100) + " %" }); return; } if (d && !d.mv) touch(d.p0); };
  /* ---------- zoomer, dézoomer (0.13, l'adulte le 20 décembre : « voir une plus grande partie de la figure en même temps ») : 2 boutons, pincer à 2 doigts, la molette, les touches + et - ---------- */
  const zlim = v => clamp(v, P.zmin || 1, 1.5);
  function zoomAt(z1, piv) {   // le point sous le doigt (ou le milieu de la vue) ne bouge pas
    const c0 = bui().c0, z0 = P.z || 1, p = piv || c0, w = [P.cam[0] + (p[0] - c0[0]) / z0, P.cam[1] + (p[1] - c0[1]) / z0]; P.z = P.zt = zlim(z1); P.cam = P.ct = clampCam([w[0] - (p[0] - c0[0]) / P.z, w[1] - (p[1] - c0[1]) / P.z]); zlog();
  }
  const zlog = () => { if (!P.zoomed && Math.abs(P.zt - 1) > 0.08) { P.zoomed = true; jlog("il zoome sur le plan", { zoom: Math.round(P.zt * 100) + " %" }); } };
  P.pinch0 = () => { if (P.mode !== "play" || !P.pan) return false; P.drag = null; P.pz = P.z; return true; };   // un 2e doigt : le glisser s'arrête, le pincement commence
  P.pinch = (k, mid) => zoomAt(P.pz * k, mid);
  P.wheel = (p, dy) => { if (P.mode === "play" && P.pan) zoomAt(P.z * (dy < 0 ? 1.12 : 1 / 1.12), p); };
  P.key = k => {
    if (P.mode === "play" && vieOff() && !P.wait && !P.lock) { if (k === "Enter" || k === " ") vieSee(); return; }   /* 0.45 : au clavier, on ne peut pas montrer un endroit : Entrée pose les rails */
    if (P.mode === "play" && P.cs && !P.cs.done && !P.cs.given && !P.wait && !P.lock && /^Arrow/.test(k)) return csKey(k);   /* 0.36 : les flèches font tourner le rail, trait par trait */
    if (P.mode === "end") { if (k === "Enter" || k === " ") press(P.run === "libre" || P.run === "prouve" ? "p:encore" : "again"); return; }
    if (P.mode === "menu") { if (k === "Enter" || k === " ") P.press(P.pm ? "v1" : "t1"); return; }
    if (P.mode === "play" && P.iv && P.iv.q && !P.wait) { if (/^[123]$/.test(k)) ivSay(+k - 1); return; }   /* 0.30 : dire la règle au clavier : 1, 2 ou 3 */
    if (P.mode === "play" && P.al && P.al.ph === "pick" && !P.al.done && !P.wait) {   /* 0.31 : choisir un rail bleu au clavier : les flèches passent d'un point à l'autre, Entrée le choisit */
      const I = P.al, n = I.cand.length;
      if (/^Arrow/.test(k) || k === "Tab") { const c = I.cand.indexOf(I.rc); I.rc = I.cand[(c + (k === "ArrowLeft" || k === "ArrowUp" ? (c < 0 ? 0 : -1) : 1) + n) % n]; P.idle = 0; SND.tick(); return; }
      if (k === "Enter" || k === " ") { if (I.rc >= 0) alPick(I.rc); return; }
      return;
    }
    if (P.mode === "play" && P.iv && !P.iv.done && !P.wait) {   /* 0.27 : choisir un rail au clavier : les flèches passent d'un rail bleu à l'autre, Entrée le choisit */
      const I = P.iv, n = I.cand.length;
      if (k === "ArrowRight" || k === "ArrowLeft" || k === "Tab") { const c = I.cand.indexOf(I.rc); I.rc = I.cand[(c + (k === "ArrowLeft" ? (c < 0 ? 0 : -1) : 1) + n) % n]; P.idle = 0; SND.tick(); return; }
      if (k === "Enter" || k === " ") { if (I.rc > 0) invPick(I.rc); return; }
      return;
    }
    if (P.mode === "play" && P.mt && !P.mt.done && !P.wait) {   /* 0.37 : les mots au clavier : les flèches passent d'un choix à l'autre, Entrée appuie sur le bouton */
      const I = P.mt, L = moKeys().filter(q => !I.got.includes(q));
      if (k === "ArrowRight" || k === "ArrowLeft" || k === "Tab") { if (L.length) { const c = L.indexOf(I.sel); I.sel = L[(c + (k === "ArrowLeft" ? (c < 0 ? 0 : -1) : 1) + L.length) % L.length]; I.bad = null; P.msg = null; P.idle = 0; SND.tick(); } return; }
      if (k === "Enter" || k === " ") return go();
      return;
    }
    if (P.mode === "play" && P.ag && !P.ag.done && !P.wait) {   /* 0.34 : trier au clavier : les flèches passent d'un angle à l'autre, Entrée appuie sur le bouton */
      const I = P.ag, L = P.nodes[I.n].sec.map((q, i) => i).filter(i => !P.nodes[I.n].sec[i].ag);
      if (k === "ArrowRight" || k === "ArrowLeft" || k === "Tab") { if (L.length) { const c = L.indexOf(I.sel); I.sel = L[(c + (k === "ArrowLeft" ? (c < 0 ? 0 : -1) : 1) + L.length) % L.length]; I.show = null; I.give = null; I.st = 0; P.msg = null; P.idle = 0; SND.tick(); } return; }
      if (k === "Enter" || k === " ") return go();
      return;
    }
    if (P.mode === "play" && P.lq && !P.wait) {   /* 0.42 : les lettres au clavier : les flèches passent d'un sommet, d'un angle ou d'un côté à l'autre, Entrée le touche */
      const I = P.lq, A = I.asks[I.i], L = A ? lqEls(A.kind) : []; if (!L.length) return;
      if (k === "ArrowRight" || k === "ArrowLeft" || k === "Tab") { I.ci = (I.ci + (k === "ArrowLeft" ? (I.ci < 0 ? 0 : -1) : 1) + L.length) % L.length; I.cur = L[I.ci]; P.idle = 0; SND.tick(); return; } if (k === "Enter" || k === " ") { if (I.cur) lqTake(I.cur); return; }
      return;
    }
    if (P.mode === "play" && P.tp && !P.wait) {   /* 0.41 : la preuve du triangle au clavier : les flèches passent d'un angle ou d'un côté à l'autre, Entrée le montre ; 1, 2 ou 3 : la règle */
      const I = P.tp; if (I.step === 2) { if (/^[123]$/.test(k)) tpPick(+k - 1); return; }
      if (I.step === 1) { const L = tpEls(); if (k === "ArrowRight" || k === "ArrowLeft" || k === "Tab") { I.ci = (I.ci + (k === "ArrowLeft" ? (I.ci < 0 ? 0 : -1) : 1) + L.length) % L.length; I.cur = L[I.ci]; P.idle = 0; SND.tick(); return; } if (k === "Enter" || k === " ") { if (I.cur) tpTake(I.cur); return; } }
      return;
    }
    if (P.mode === "play" && P.pv && P.pv.rw && !P.wait) {   /* 0.26 : dire les rails parallèles au clavier : les flèches passent d'un rail à l'autre, Entrée le choisit */
      const pv = P.pv, n = P.lines.length;
      if (k === "ArrowRight" || k === "ArrowLeft" || k === "Tab") { pv.rc = (pv.rc + (k === "ArrowLeft" ? (pv.rc < 0 ? 0 : -1) : 1) + n) % n; P.idle = 0; SND.tick(); return; }
      if (k === "Enter" || k === " ") { if (pv.rc >= 0) railPick(railPair(pv).includes(P.lines[pv.rc]) ? "par" : "oth"); return; }
      if (k === "+" || k === "=") return P.press("zp"); if (k === "-") return P.press("zm"); return;
    }
    if (P.mode === "play" && P.pv && P.pv.point && P.pv.step === 1 && !P.wait) {   // montrer l'angle au clavier : les flèches passent d'un nombre à l'autre, Entrée le montre
      const pv = P.pv, nd = P.nodes[pv.n], L = []; [nd, nd.tw].forEach(N => { if (N) N.sec.forEach((s, i) => { if (kn(s) && !(N === nd && i === pv.k)) L.push([P.nodes.indexOf(N), i]); }); });
      if (k === "ArrowRight" || k === "ArrowLeft" || k === "Tab") { if (L.length) { pv.ci = (pv.ci + (k === "ArrowLeft" ? (pv.ci < 0 ? 0 : -1) : 1) + L.length) % L.length; pv.cur = L[pv.ci]; P.idle = 0; SND.tick(); } return; }
      if (k === "Enter" || k === " ") { if (pv.cur) pointAt(pv.cur[0], pv.cur[1]); return; }
      if (k === "+" || k === "=") return P.press("zp"); if (k === "-") return P.press("zm"); return;
    }
    if (k === "Enter" || k === " ") return go();
    if (P.cq) { if (/^Arrow/.test(k)) cqStep(k === "ArrowLeft" || k === "ArrowUp" ? -1 : 1); return; }   // le calque au clavier : les flèches, dans les 2 sens
    if (P.pv) { if (/^[123]$/.test(k)) pick(+k - 1); return; }   // la preuve au clavier : 1, 2 ou 3
    if (k === "+" || k === "=") return P.press("zp"); if (k === "-") return P.press("zm");
    if (/^\d$/.test(k)) return digit(k); if (k === "Backspace") return P.press("del");
    if (k === "ArrowRight" || k === "ArrowLeft" || k === "Tab") {   // au clavier : passer d'un angle éteint au suivant
      const all = []; P.nodes.forEach((nd, n) => nd.sec.forEach((s, i) => { if (!kn(s)) all.push([n, i]); })); if (!all.length || ask()) return ask() && !P.sel ? select(ask()[0], ask()[1]) : undefined;
      const i = P.sel ? all.findIndex(a => a[0] === P.sel.n && a[1] === P.sel.k) : -1, j = (i + (k === "ArrowLeft" ? -1 : 1) + all.length) % all.length; select(all[j][0], all[j][1]);
    }
  };
  P.update = dt => {
    P.t += dt; P.idle += dt; if (P.wait) P.wait.t += dt; if (P.mode === "end") { P.et += dt; return; } if (P.mode !== "play") return; if (P.vie) P.vie.t += dt;
    if (P.rp) { const I = P.rp; I.rt += dt; if (I.on) { I.on.t += dt; if (!P.sel && !P.cs && !P.nodes[I.on.n].sec[I.on.k].lit) I.on = null; } }
    if (P.cs && P.cs.an) { const I = P.cs, A = I.an; A.t += dt; const u = calm() ? (A.t > 0.9 ? 1 : 0) : E01((A.t - 0.5) / 0.9); if (u >= 1) { csSet(I.tgt); I.an = null; P.msg = { s: "CE N'EST PAS GRAVE. ¶ LE RAIL EST SOUS LE " + I.tgt + ". ¶ APPUIE : C'EST TRACÉ.", c: "CE N'EST PAS GRAVE. ¶ LE RAIL EST AU " + I.tgt + ". ¶ APPUIE : C'EST TRACÉ.", col: C.yel }; } else csSet(A.a + (I.tgt - A.a) * u); }   /* (le temps de lire « ce n'est pas grave », puis le rail y va, puis la phrase dit quoi faire) */   /* 0.36 */   /* 0.35 : le rapporteur se pose (0,4 s) ; sans angle choisi, il ne reste que sur un angle déjà mesuré */
    if (P.iv && P.iv.gl) { const g = P.iv.gl; g.t += dt; if (P.wait && /^L'AUTRE RAIL/.test(P.wait.s) && !g.two) { const j = P.iv.cand.find(x => x !== P.iv.pick); P.iv.gl = { a: g.b, b: j, t: 0, two: true }; } }   /* 0.27 : à « L'AUTRE RAIL », le rose glisse jusqu'à lui : il le croise */
    if (P.tq && P.tq.done) P.tq.t += dt; if (P.ag) P.ag.st += dt; if (P.mt) P.mt.t += dt;
    if (P.als && P.mode === "play") alView();   /* (0.31 : la vue de « tout droit ? » suit la place que le texte laisse) */
    P.dy = Math.abs((P.dyT || 0) - (P.dy || 0)) < 0.5 ? (P.dyT || 0) : lerp(P.dy || 0, P.dyT || 0, Math.min(1, dt * 9));   /* 0.17 : debout, le plan descend le temps d'un texte plus long que sa place */
    if (!P.drag) { const f = Math.min(1, dt * 7); if (Math.abs(P.zt - P.z) > 0.003) { P.z = lerp(P.z, P.zt, f); P.ct = clampCam(P.ct, P.zt); } else P.z = P.zt; P.cam = [lerp(P.cam[0], P.ct[0], f), lerp(P.cam[1], P.ct[1], f)]; }
  };
  /* ---------- le dessin ---------- */
  P.card = (x, y, w, h, ok) => {   // la carte CROIX : 2 rails qui se croisent, les angles en face de la même couleur
    rr(x, y, w, h, 14); ctx.fillStyle = C.wht; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.yel; ctx.stroke();
    const q = Math.min(w * 0.4, (h - 50) * 0.5), O = [x + w / 2, y + (h - 34) / 2 + 4], a = rad(25), b = rad(-40);
    wedge(O, q * 0.62, b, a, "rgba(255,79,163,.5)"); wedge(O, q * 0.62, b + Math.PI, a + Math.PI, "rgba(255,79,163,.5)"); wedge(O, q * 0.62, a, b + Math.PI, "rgba(150,120,255,.5)"); wedge(O, q * 0.62, a + Math.PI, b + TAU, "rgba(150,120,255,.5)");
    seg(pol(O, q, a), pol(O, q, a + Math.PI), C.ink, 3.5); seg(pol(O, q, b), pol(O, q, b + Math.PI), C.ink, 3.5);
    text("CROIX", x + w / 2, y + h - 19, { size: 16, wt: 900, col: C.ink });
    if (ok) { const c = [x + w - 8, y + 8]; ctx.beginPath(); ctx.arc(c[0], c[1], 16, 0, TAU); ctx.fillStyle = C.grn; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(c[0] - 7, c[1]); ctx.lineTo(c[0] - 2, c[1] + 6); ctx.lineTo(c[0] + 8, c[1] - 6); ctx.stroke(); }
  };
  P.cardA = (x, y, w, h) => {   /* 0.34 : la page AIGU OU OBTUS de l'antisèche : 2 angles, chacun avec le grand carré (en pointillés) : l'un tient dedans, l'autre dépasse */
    rr(x, y, w, h, 14); ctx.fillStyle = C.wht; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.yel; ctx.stroke();
    const q = Math.min(w * 0.2, (h - 56) * 0.42);
    [[-1, 50, "AIGU", "rgba(255,79,163,.5)"], [1, 130, "OBTUS", "rgba(124,92,255,.5)"]].forEach(([sx, a, nm, col]) => {
      const cx = x + w / 2 + sx * w * 0.25, O = [cx - q * 0.3, y + (h - 34) / 2 + q * 0.55];
      wedge(O, q * 0.5, rad(-a), 0, col); ctx.save(); ctx.strokeStyle = "#6f6b8c"; ctx.lineWidth = 2.5; ctx.setLineDash([5, 5]); ctx.strokeRect(O[0], O[1] - q, q, q); ctx.restore();
      seg(O, pol(O, q * 1.25, 0), C.ink, 3.5); seg(O, pol(O, q * 1.25, rad(-a)), C.ink, 3.5); ctx.beginPath(); ctx.arc(O[0], O[1], 4, 0, TAU); ctx.fillStyle = C.ink; ctx.fill();
      text(nm, cx, y + h - 19, { size: 16, wt: 900, col: C.ink });
    });
  };
  P.cardG = (x, y, w, h) => {   /* 0.39 : la page LE TRIANGLE de l'antisèche : un triangle et ses 3 angles ; à côté, les 3 mêmes angles côte à côte sur une ligne droite */
    rr(x, y, w, h, 14); ctx.fillStyle = C.wht; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.yel; ctx.stroke();
    const F3 = ["rgba(255,79,163,.5)", "rgba(124,92,255,.45)", "rgba(255,210,63,.6)"], s = Math.min(w * 0.4, (h - 28) * 1.25), hh = s / (1 / Math.tan(rad(50)) + 1 / Math.tan(rad(60))), by = y + h / 2 + hh / 2, tx = x + w * 0.29, B = [tx - s / 2, by], Cc = [tx + s / 2, by], A = [B[0] + hh / Math.tan(rad(50)), by - hh], q = s * 0.24;
    wedge(B, q, rad(-50), 0, F3[0]); wedge(Cc, q, Math.PI, rad(240), F3[2]); wedge(A, q, rad(60), rad(130), F3[1]); [[A, B], [B, Cc], [Cc, A]].forEach(([p, r]) => seg(p, r, C.ink, 3.5));
    const O = [x + w * 0.76, by], R = Math.min(s * 0.4, w * 0.17); wedge(O, R, Math.PI, rad(230), F3[0]); wedge(O, R, rad(230), rad(300), F3[1]); wedge(O, R, rad(300), TAU, F3[2]);
    seg([O[0] - R * 1.2, O[1]], [O[0] + R * 1.2, O[1]], C.ink, 3.5); seg(O, pol(O, R * 1.12, rad(230)), C.ink, 2.5); seg(O, pol(O, R * 1.12, rad(300)), C.ink, 2.5); ctx.beginPath(); ctx.arc(O[0], O[1], 4, 0, TAU); ctx.fillStyle = C.ink; ctx.fill();
  };
  P.cardY = (k, x, y, w, h) => {   /* 0.40 : les pages des triangles à nom : « H » rectangle, « I » isocèle, « E » équilatéral */
    rr(x, y, w, h, 14); ctx.fillStyle = C.wht; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.yel; ctx.stroke();
    const s = Math.min(w * 0.7, (h - 36) / 0.9), cx = x + w / 2, cy = y + h / 2, hh = k === "H" ? s * 0.62 : k === "I" ? s * 0.9 : s * 0.866, bw = k === "I" ? s * 0.7 : s, B = [cx - bw / 2, cy + hh / 2], D = [cx + bw / 2, cy + hh / 2], A = k === "H" ? [B[0], cy - hh / 2] : [cx, cy - hh / 2], q = s * 0.17, ang = (p, r) => Math.atan2(r[1] - p[1], r[0] - p[0]);
    const wd = (p, r1, r2, col) => { let a1 = ang(p, r1), d = ang(p, r2) - a1; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; if (d < 0) { a1 += d; d = -d; } wedge(p, q, a1, a1 + d, col); }, PK = "rgba(255,79,163,.5)", YL = "rgba(255,210,63,.7)";
    const tick = (p, r) => { const m = [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2], d = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1, n = [-(r[1] - p[1]) / d, (r[0] - p[0]) / d], h2 = q * 0.38; seg([m[0] - n[0] * h2, m[1] - n[1] * h2], [m[0] + n[0] * h2, m[1] + n[1] * h2], C.ink, 3); };
    if (k === "H") { wd(D, B, A, PK); wd(A, B, D, YL); } else { wd(B, D, A, YL); wd(D, B, A, YL); if (k === "E") wd(A, B, D, YL); }
    [[A, B], [B, D], [D, A]].forEach(([p, r]) => seg(p, r, C.ink, 3.5));
    if (k === "H") { const c = q * 0.55; ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.strokeRect(B[0], B[1] - c, c, c); ctx.restore(); } else { tick(A, B); tick(A, D); if (k === "E") tick(B, D); }
  };
  P.cardL = (x, y, w, h) => {   /* 0.42 : la page LES LETTRES de l'antisèche : le triangle ABC, l'angle ^ABC marqué (et les 2 petits traits une fois « isocèle en » présenté) */
    rr(x, y, w, h, 14); ctx.fillStyle = C.wht; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.yel; ctx.stroke();
    const s = Math.min(w * 0.56, (h - 78) / 0.9), cx = x + w / 2, cy = y + h / 2 + 6, hh = s * 0.9, bw = s * 0.74, B = [cx - bw / 2, cy + hh / 2], D = [cx + bw / 2, cy + hh / 2], A = [cx, cy - hh / 2], q = s * 0.2, iso = !!((S5().lr || 0) & 4), ang = (p, r) => Math.atan2(r[1] - p[1], r[0] - p[0]);
    const wd = (p, r1, r2) => { let a1 = ang(p, r1), d = ang(p, r2) - a1; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; if (d < 0) { a1 += d; d = -d; } wedge(p, q, a1, a1 + d, "rgba(255,210,63,.7)"); };
    wd(B, A, D); if (iso) wd(D, B, A);
    [[A, B], [B, D], [D, A]].forEach(([p, r]) => seg(p, r, C.ink, 3.5));
    if (iso) [[A, B], [A, D]].forEach(([p, r]) => { const m = [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2], d = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1, n = [-(r[1] - p[1]) / d, (r[0] - p[0]) / d], h2 = q * 0.34; seg([m[0] - n[0] * h2, m[1] - n[1] * h2], [m[0] + n[0] * h2, m[1] + n[1] * h2], C.ink, 3); });
    text("A", A[0], A[1] - 13, { size: 18, wt: 900, col: C.ink }); text("B", B[0] - 13, B[1] + 13, { size: 18, wt: 900, col: C.ink }); text("C", D[0] + 13, D[1] + 13, { size: 18, wt: 900, col: C.ink });
  };
  P.cardT = (x, y, w, h) => {   /* 0.33 : la page LE TOUR COMPLET de l'antisèche : un point, 3 rails qui en partent, le tour tracé en 2 demi-tours */
    rr(x, y, w, h, 14); ctx.fillStyle = C.wht; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.yel; ctx.stroke();
    const q = Math.min(w * 0.36, (h - 50) * 0.44), O = [x + w / 2, y + (h - 34) / 2 + 4], A = [-100, 30, 150];
    A.forEach((a, i) => wedge(O, q * 0.5, rad(a), rad(A[(i + 1) % 3] + (i === 2 ? 360 : 0)), ["rgba(255,79,163,.5)", "rgba(124,92,255,.45)", "rgba(255,210,63,.55)"][i]));
    A.forEach(a => seg(O, pol(O, q * 1.12, rad(a)), C.ink, 3.5));
    ctx.save(); ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.strokeStyle = "#e0a800"; ctx.beginPath(); ctx.arc(O[0], O[1], q * 0.86, rad(-100), rad(80)); ctx.stroke(); ctx.strokeStyle = "#17a05d"; ctx.beginPath(); ctx.arc(O[0], O[1], q * 0.86, rad(80), rad(260)); ctx.stroke(); ctx.restore();
    ctx.beginPath(); ctx.arc(O[0], O[1], 4, 0, TAU); ctx.fillStyle = C.ink; ctx.fill();
    text("360°", x + w / 2, y + h - 19, { size: 16, wt: 900, col: C.ink });
  };
  P.cardJ = (x, y, w, h, ok) => {   // la carte PARALLÈLES : 2 rails parallèles, un 3e qui les coupe, 2 angles à la même place de la même couleur
    rr(x, y, w, h, 14); ctx.fillStyle = C.wht; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.yel; ctx.stroke();
    const q = Math.min(w * 0.4, (h - 50) * 0.5), O = [x + w / 2, y + (h - 34) / 2 + 4], a = rad(-18), b = rad(62);
    [pol(O, q * 0.5, a + Math.PI), pol(O, q * 0.5, a)].forEach(c => { wedge(c, q * 0.44, a, b, "rgba(255,79,163,.55)"); seg(pol(c, q * 0.82, b), pol(c, q * 0.82, b + Math.PI), C.ink, 3.5); });
    seg(pol(O, q * 1.05, a), pol(O, q * 1.05, a + Math.PI), C.ink, 3.5);
    text("PARALLÈLES", x + w / 2, y + h - 19, { size: 16, wt: 900, col: C.ink });
    if (ok) { const c = [x + w - 8, y + 8]; ctx.beginPath(); ctx.arc(c[0], c[1], 16, 0, TAU); ctx.fillStyle = C.grn; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(c[0] - 7, c[1]); ctx.lineTo(c[0] - 2, c[1] + 6); ctx.lineTo(c[0] + 8, c[1] - 6); ctx.stroke(); }
  };
  function zmark(nd, k, r, S, o = {}) {   /* 0.24 : o.f = la part du chemin déjà tracée (il se dessine), o.al = plus pâle (l'autre Z, celui qu'on ne suit pas) */   // l'aide qui se voit : les 2 angles qui vont ensemble (la même place, ou le Z avec son chemin)
    const T = P.nodes[r.n], O = S([nd.x, nd.y]), Q = S([T.x, T.y]), f = o.f == null ? 1 : o.f, al = o.al || 1, arc = (c, q) => { ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = C.yel; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(c[0], c[1], 45 * (P.z || 1), rad(q.a0) + 0.07, rad(q.a0 + q.w) - 0.07); ctx.stroke(); ctx.restore(); };
    if (r.type === "zed") { const far = (n, o, q) => { const a = [q.a0, q.a0 + q.w].map(rad), to = Math.atan2(o.y - n.y, o.x - n.x), d = a.map(x => Math.abs(Math.atan2(Math.sin(x - to), Math.cos(x - to)))); return a[d[0] > d[1] ? 0 : 1]; };   // (le côté de l'angle qui n'est pas le rail commun)
      ZED++; FILM.path([pol(O, 84 * (P.z || 1), far(nd, T, nd.sec[k])), O, Q, pol(Q, 84 * (P.z || 1), far(T, nd, T.sec[r.ko]))], f, C.yel, al < 1 ? 4 : 6, al); }
    if (f > 0.02) arc(O, nd.sec[k]); if (f >= 1) arc(Q, T.sec[r.ko]);
  }
  function end() {
    const m = S5(), J = isJ(), cd = J ? m.jcard : m.card, cc = (J ? m.jc : m.c) || 0, short = H < 420, lib = P.run === "libre" || P.run === "prouve", z = clamp(W * 0.06, 20, 28), w = Math.min(W - 28, 520), gw = Math.min(W - 40, 300), pr = P.run === "preuve", s1 = P.run === "vie" ? "DANS TA VIE" : P.run === "gare" ? "LA GARE DE TRIAGE" : P.run === "abc" ? "LE TRIANGLE ABC" : P.run === "prt" ? "LA PREUVE DU TRIANGLE" : P.run === "iso" ? "3 TRIANGLES, 3 NOMS" : P.run === "trg" ? "LE TRIANGLE" : P.run === "mots" ? "LES MOTS DU CAHIER" : P.run === "cons" ? "TRACER UN ANGLE" : P.run === "rap" ? "MESURER UN ANGLE" : P.run === "aigu" ? "AIGU OU OBTUS" : P.run === "tour" ? "LE TOUR COMPLET" : P.run === "tri" ? "LE TRI" : P.run === "ali" ? "TOUT DROIT ?" : P.run === "donc" ? "DONC PARALLÈLES ?" : P.run === "cote" ? "DU MÊME CÔTÉ" : P.run === "inv" ? "PARALLÈLES OU PAS ?" : P.run === "prouve" ? "LA PREUVE" : lib ? "LE GRAND PLAN" : pr ? (P.show ? "POUVOIR GAGNÉ" : "COMMENT TU LE SAIS ?") : P.show ? (cd.ok ? "CARTE CONFIRMÉE" : "CARTE RÉUSSIE") : J ? "LES PARALLÈLES" : "LA CROIX", o2 = { size: 16, fill: C.bg2, col: C.wht, bd: C.dim };
    let y = short ? 34 : Math.max(76, H * 0.11); text(s1, W / 2, y, { size: fitSize(s1, W - 230, z, 18, 900), wt: 900, col: C.yel }); y += z * 0.6 + 12;
    if (P.run === "vie") return vieEnd(y, short, w);   /* 0.45 : le carnet */
    if (P.run === "gare") {   /* 0.44 : la gare de triage : ce que le joueur vient de faire (choisir la règle seul), et les 3 cases (elles restent) */
      const tx = W / 2, nc = m.xc || 0, cut = W < 500 ? " ¶ " : " "; let ty = y + (short ? 2 : 12);
      ty = lines("TOUTES LES VOIES" + cut + "SONT RALLUMÉES", tx, ty, w, 18, C.yel) + (short ? 1 : 6); ty = lines("TU AS CHOISI LA RÈGLE" + cut + "SANS QU'ON TE LA DISE", tx, ty, w, 16, C.wht) + (short ? 1 : 6); ty += short ? 4 : 12;
      for (let i = 0; i < 3; i++) { const x = tx - 37.5 + i * 27, yy = ty; rr(x, yy, 21, 29, 5); if (i < nc) { ctx.fillStyle = C.grn; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 5, yy + 15); ctx.lineTo(x + 9, yy + 20); ctx.lineTo(x + 16, yy + 9); ctx.stroke(); } else { ctx.fillStyle = "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke(); } }
      ty += 29 + (short ? 16 : 22);   /* (couché : à 8, les cases vides touchaient la phrase) */ lines(nc >= 3 ? "LES 3 CASES SONT À TOI" : nc ? nc + " CASE" + (nc > 1 ? "S" : "") + " SUR 3, GARDÉE" + (nc > 1 ? "S" : "") : "UNE VOIE SANS ERREUR :" + cut + "UNE CASE", tx, ty, w, 16, nc >= 3 ? C.grn : C.wht);
      if (P.et > 1.2 || calm()) { const bw = Math.min((W - 34) / 2, 220), by = H - 56 - (short ? 8 : 28), bh = short ? 48 : 56; btn("p:encore", "ENCORE", tx - bw - 5, by, bw, bh, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); btn("again", retL(), tx + 5, by, bw, bh, { size: 18 }); }
      return;
    }
    if (P.run === "tour") {   /* 0.33 : le tour complet : la règle, ce qu'on en fait, et les 3 cases (elles restent) */
      const tx = W / 2, nc = m.oc || 0, g = short ? 2 : 8; let ty = y + (short ? 4 : 14);
      ty = lines("TOUT AUTOUR D'UN POINT : 360°", tx, ty, w, 18, C.yel) + g; ty = lines("UN ANGLE MANQUE ? 360° MOINS TOUS LES AUTRES", tx, ty, w, 16, C.wht) + (short ? 6 : 18);
      for (let i = 0; i < 3; i++) { const x = tx - 37.5 + i * 27, yy = ty; rr(x, yy, 21, 29, 5); if (i < nc) { ctx.fillStyle = C.grn; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 5, yy + 15); ctx.lineTo(x + 9, yy + 20); ctx.lineTo(x + 16, yy + 9); ctx.stroke(); } else { ctx.fillStyle = "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke(); } }
      ty += 29 + (short ? 14 : 22); lines(nc >= 3 ? "LES 3 CASES SONT À TOI" : nc ? nc + " CASE" + (nc > 1 ? "S" : "") + " SUR 3, GARDÉE" + (nc > 1 ? "S" : "") : "UN POINT DU PREMIER COUP : UNE CASE", tx, ty, w, 16, nc >= 3 ? C.grn : C.wht);
      if (P.et > 1.2 || calm()) { const bw = Math.min((W - 34) / 2, 220), by = H - 56 - (short ? 8 : 28), bh = short ? 48 : 56; btn("p:encore", "ENCORE", tx - bw - 5, by, bw, bh, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); btn("again", retL(), tx + 5, by, bw, bh, { size: 18 }); }
      return;
    }
    if (P.run === "abc") {   /* 0.42 : le triangle ABC : ce qu'un nom dit, et les 3 cases (elles restent) */
      const tx = W / 2, nc = m.lc || 0, cut = W < 500 ? " ¶ " : " "; let ty = y + (short ? 2 : 12);
      ty = lines("UN ANGLE, 3 LETTRES :" + cut + "LE SOMMET AU MILIEU", tx, ty, w, 16, C.yel) + (short ? 1 : 6); if ((m.lr || 0) & 4) ty = lines("ISOCÈLE EN A :" + cut + "AB = AC", tx, ty, w, 16, C.wht) + (short ? 1 : 6); ty += short ? 4 : 12;
      for (let i = 0; i < 3; i++) { const x = tx - 37.5 + i * 27, yy = ty; rr(x, yy, 21, 29, 5); if (i < nc) { ctx.fillStyle = C.grn; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 5, yy + 15); ctx.lineTo(x + 9, yy + 20); ctx.lineTo(x + 16, yy + 9); ctx.stroke(); } else { ctx.fillStyle = "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke(); } }
      ty += 29 + (short ? 16 : 22); lines(nc >= 3 ? "LES 3 CASES SONT À TOI" : nc ? nc + " CASE" + (nc > 1 ? "S" : "") + " SUR 3, GARDÉE" + (nc > 1 ? "S" : "") : "LIRE, POSER, CALCULER, PROUVER," + cut + "SANS ERREUR : UNE CASE", tx, ty, w, 16, nc >= 3 ? C.grn : C.wht);
      if (P.et > 1.2 || calm()) { const bw = Math.min((W - 34) / 2, 220), by = H - 56 - (short ? 8 : 28), bh = short ? 48 : 56; btn("p:encore", "ENCORE", tx - bw - 5, by, bw, bh, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); btn("again", retL(), tx + 5, by, bw, bh, { size: 18 }); }
      return;
    }
    if (P.run === "prt") {   /* 0.41 : la preuve du triangle : les 3 temps, la phrase du cahier (si elle a été présentée), et les 3 cases (elles restent) */
      const tx = W / 2, nc = m.qc || 0, cut = W < 500 ? " ¶ " : " "; let ty = y + (short ? 2 : 12);
      ty = lines("CE QU'ON SAIT, LA RÈGLE," + cut + "DONC LE NOMBRE", tx, ty, w, 16, C.yel) + (short ? 1 : 6); if ((m.qr || 0) & 1) ty = lines("LA SOMME DES ANGLES" + cut + "D'UN TRIANGLE : 180°", tx, ty, w, 16, C.wht) + (short ? 1 : 6); ty += short ? 4 : 12;
      for (let i = 0; i < 3; i++) { const x = tx - 37.5 + i * 27, yy = ty; rr(x, yy, 21, 29, 5); if (i < nc) { ctx.fillStyle = C.grn; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 5, yy + 15); ctx.lineTo(x + 9, yy + 20); ctx.lineTo(x + 16, yy + 9); ctx.stroke(); } else { ctx.fillStyle = "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke(); } }
      ty += 29 + (short ? 16 : 22); lines(nc >= 3 ? "LES 3 CASES SONT À TOI" : nc ? nc + " CASE" + (nc > 1 ? "S" : "") + " SUR 3, GARDÉE" + (nc > 1 ? "S" : "") : "UN TRIANGLE ET SA PREUVE," + cut + "SANS ERREUR : UNE CASE", tx, ty, w, 16, nc >= 3 ? C.grn : C.wht);
      if (P.et > 1.2 || calm()) { const bw = Math.min((W - 34) / 2, 220), by = H - 56 - (short ? 8 : 28), bh = short ? 48 : 56; btn("p:encore", "ENCORE", tx - bw - 5, by, bw, bh, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); btn("again", retL(), tx + 5, by, bw, bh, { size: 18 }); }
      return;
    }
    if (P.run === "iso") {   /* 0.40 : les 3 noms (seulement ceux qui ont été présentés), et les 3 cases (elles restent) */
      const tx = W / 2, nc = m.yc || 0, yr = m.yr || 0, cut = W < 500 ? " ¶ " : " "; let ty = y + (short ? 2 : 12);
      [[1, "RECTANGLE :" + cut + "UN ANGLE DROIT"], [2, "ISOCÈLE :" + cut + "2 ANGLES DE MÊME MESURE"], [4, "ÉQUILATÉRAL :" + cut + "3 ANGLES DE 60°"]].forEach(([b, t], i) => { if (yr & b) ty = lines(t, tx, ty, w, 16, i % 2 ? C.wht : C.yel) + (short ? 1 : 6); }); ty += short ? 4 : 12;
      for (let i = 0; i < 3; i++) { const x = tx - 37.5 + i * 27, yy = ty; rr(x, yy, 21, 29, 5); if (i < nc) { ctx.fillStyle = C.grn; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 5, yy + 15); ctx.lineTo(x + 9, yy + 20); ctx.lineTo(x + 16, yy + 9); ctx.stroke(); } else { ctx.fillStyle = "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke(); } }
      ty += 29 + (short ? 16 : 22); lines(nc >= 3 ? "LES 3 CASES SONT À TOI" : nc ? nc + " CASE" + (nc > 1 ? "S" : "") + " SUR 3, GARDÉE" + (nc > 1 ? "S" : "") : "UN TRIANGLE SANS ERREUR : UNE CASE", tx, ty, w, 16, nc >= 3 ? C.grn : C.wht);
      if (P.et > 1.2 || calm()) { const bw = Math.min((W - 34) / 2, 220), by = H - 56 - (short ? 8 : 28), bh = short ? 48 : 56; btn("p:encore", "ENCORE", tx - bw - 5, by, bw, bh, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); btn("again", retL(), tx + 5, by, bw, bh, { size: 18 }); }
      return;
    }
    if (P.run === "trg") {   /* 0.39 : le triangle : la règle, ce qu'on en fait, et les 3 cases (elles restent) */
      const tx = W / 2, nc = m.rc || 0, g = short ? 2 : 8; let ty = y + (short ? 4 : 14);
      ty = lines("DANS UN TRIANGLE : ¶ 180° À EUX 3", tx, ty, w, 18, C.yel) + g; ty = lines("UN ANGLE MANQUE ? ¶ 180° MOINS LES 2 AUTRES", tx, ty, w, 16, C.wht) + (short ? 6 : 18);
      for (let i = 0; i < 3; i++) { const x = tx - 37.5 + i * 27, yy = ty; rr(x, yy, 21, 29, 5); if (i < nc) { ctx.fillStyle = C.grn; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 5, yy + 15); ctx.lineTo(x + 9, yy + 20); ctx.lineTo(x + 16, yy + 9); ctx.stroke(); } else { ctx.fillStyle = "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke(); } }
      ty += 29 + (short ? 14 : 22); lines(nc >= 3 ? "LES 3 CASES SONT À TOI" : nc ? nc + " CASE" + (nc > 1 ? "S" : "") + " SUR 3, GARDÉE" + (nc > 1 ? "S" : "") : "UN TRIANGLE SANS ERREUR : UNE CASE", tx, ty, w, 16, nc >= 3 ? C.grn : C.wht);
      if (P.et > 1.2 || calm()) { const bw = Math.min((W - 34) / 2, 220), by = H - 56 - (short ? 8 : 28), bh = short ? 48 : 56; btn("p:encore", "ENCORE", tx - bw - 5, by, bw, bh, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); btn("again", retL(), tx + 5, by, bw, bh, { size: 18 }); }
      return;
    }
    if (P.run === "mots") {   /* 0.37 : les mots du cahier, un par ligne ; et les 3 cases (elles restent) */
      const tx = W / 2, nc = m.wc || 0, g = short ? 2 : 8; let ty = y + (short ? 4 : 14);
      ty = lines("ADJACENTS : CÔTE À CÔTE", tx, ty, w, short ? 16 : 18, C.yel) + g; ty = lines("COMPLÉMENTAIRES : 90°", tx, ty, w, 16, C.wht) + g; ty = lines("SÉCANTE : ELLE COUPE", tx, ty, w, 16, C.wht) + g; ty = lines("ÉGAUX : MÊME MESURE", tx, ty, w, 16, C.wht) + (short ? 6 : 18);
      for (let i = 0; i < 3; i++) { const x = tx - 37.5 + i * 27, yy = ty; rr(x, yy, 21, 29, 5); if (i < nc) { ctx.fillStyle = C.grn; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 5, yy + 15); ctx.lineTo(x + 9, yy + 20); ctx.lineTo(x + 16, yy + 9); ctx.stroke(); } else { ctx.fillStyle = "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke(); } }
      ty += 29 + (short ? 14 : 22); lines(nc >= 3 ? "LES 3 CASES SONT À TOI" : nc ? nc + " CASE" + (nc > 1 ? "S" : "") + " SUR 3, GARDÉE" + (nc > 1 ? "S" : "") : "SANS ERREUR : UNE CASE", tx, ty, w, 16, nc >= 3 ? C.grn : C.wht);
      if (P.et > 1.2 || calm()) { const bw = Math.min((W - 34) / 2, 220), by = H - 56 - (short ? 8 : 28), bh = short ? 48 : 56; btn("p:encore", "ENCORE", tx - bw - 5, by, bw, bh, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); btn("again", retL(), tx + 5, by, bw, bh, { size: 18 }); }
      return;
    }
    if (P.run === "cons") {   /* 0.36 : tracer un angle : le 0 sur un rail, sa rangée, l'autre rail sous le nombre ; et les 3 cases (elles restent) */
      const tx = W / 2, nc = m.bc || 0, g = short ? 2 : 8; let ty = y + (short ? 4 : 14);
      ty = lines("LE 0 SUR UN RAIL", tx, ty, w, short ? 16 : 18, C.yel) + g; ty = lines("ON SUIT LA RANGÉE DU 0", tx, ty, w, 16, C.wht) + g; ty = lines("L'AUTRE RAIL SOUS LE NOMBRE", tx, ty, w, 16, C.wht) + g; ty = lines("ET ON VÉRIFIE À L'ŒIL", tx, ty, w, 16, C.wht) + (short ? 6 : 18);
      for (let i = 0; i < 3; i++) { const x = tx - 37.5 + i * 27, yy = ty; rr(x, yy, 21, 29, 5); if (i < nc) { ctx.fillStyle = C.grn; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 5, yy + 15); ctx.lineTo(x + 9, yy + 20); ctx.lineTo(x + 16, yy + 9); ctx.stroke(); } else { ctx.fillStyle = "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke(); } }
      ty += 29 + (short ? 14 : 22); lines(nc >= 3 ? "LES 3 CASES SONT À TOI" : nc ? nc + " CASE" + (nc > 1 ? "S" : "") + " SUR 3, GARDÉE" + (nc > 1 ? "S" : "") : "TRACÉ DU PREMIER COUP : UNE CASE", tx, ty, w, 16, nc >= 3 ? C.grn : C.wht);
      if (P.et > 1.2 || calm()) { const bw = Math.min((W - 34) / 2, 220), by = H - 56 - (short ? 8 : 28), bh = short ? 48 : 56; btn("p:encore", "ENCORE", tx - bw - 5, by, bw, bh, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); btn("again", retL(), tx + 5, by, bw, bh, { size: 18 }); }
      return;
    }
    if (P.run === "rap") {   /* 0.35 : mesurer un angle : poser, lire la bonne rangée, mesurer peu ; et les 3 cases (elles restent) */
      const tx = W / 2, nc = m.mc || 0, g = short ? 2 : 8; let ty = y + (short ? 4 : 14);
      ty = lines("LE CENTRE SUR LE POINT", tx, ty, w, short ? 16 : 18, C.yel) + 3; ty = lines("LE 0 SUR UN RAIL", tx, ty, w, short ? 16 : 18, C.yel) + g; ty = lines("ON SUIT LA RANGÉE DU 0", tx, ty, w, 16, C.wht) + g; ty = lines("MESURER PEU, CALCULER", tx, ty, w, 16, C.wht) + (short ? 6 : 18);   /* (4 lignes courtes : à 320, « LE 0 » se coupait en 2) */
      for (let i = 0; i < 3; i++) { const x = tx - 37.5 + i * 27, yy = ty; rr(x, yy, 21, 29, 5); if (i < nc) { ctx.fillStyle = C.grn; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 5, yy + 15); ctx.lineTo(x + 9, yy + 20); ctx.lineTo(x + 16, yy + 9); ctx.stroke(); } else { ctx.fillStyle = "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke(); } }
      ty += 29 + (short ? 14 : 22); lines(nc >= 3 ? "LES 3 CASES SONT À TOI" : nc ? nc + " CASE" + (nc > 1 ? "S" : "") + " SUR 3, GARDÉE" + (nc > 1 ? "S" : "") : "UN POINT SANS ERREUR : UNE CASE", tx, ty, w, 16, nc >= 3 ? C.grn : C.wht);
      if (P.et > 1.2 || calm()) { const bw = Math.min((W - 34) / 2, 220), by = H - 56 - (short ? 8 : 28), bh = short ? 48 : 56; btn("p:encore", "ENCORE", tx - bw - 5, by, bw, bh, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); btn("again", retL(), tx + 5, by, bw, bh, { size: 18 }); }
      return;
    }
    if (P.run === "aigu") {   /* 0.34 : aigu ou obtus : les 2 mots, le nombre qui décide, et les 3 cases (elles restent) */
      const tx = W / 2, nc = m.gc || 0, g = short ? 2 : 8; let ty = y + (short ? 4 : 14);
      ty = lines("AIGU : MOINS DE 90°", tx, ty, w, 18, C.yel) + g; ty = lines("OBTUS : ENTRE 90° ET 180°", tx, ty, w, 18, C.yel) + g; ty = lines("UN NOMBRE EST ÉCRIT ? C'EST LUI QUI DÉCIDE", tx, ty, w, 16, C.wht) + (short ? 6 : 18);
      for (let i = 0; i < 3; i++) { const x = tx - 37.5 + i * 27, yy = ty; rr(x, yy, 21, 29, 5); if (i < nc) { ctx.fillStyle = C.grn; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 5, yy + 15); ctx.lineTo(x + 9, yy + 20); ctx.lineTo(x + 16, yy + 9); ctx.stroke(); } else { ctx.fillStyle = "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke(); } }
      ty += 29 + (short ? 14 : 22); lines(nc >= 3 ? "LES 3 CASES SONT À TOI" : nc ? nc + " CASE" + (nc > 1 ? "S" : "") + " SUR 3, GARDÉE" + (nc > 1 ? "S" : "") : "UN POINT SANS ERREUR : UNE CASE", tx, ty, w, 16, nc >= 3 ? C.grn : C.wht);
      if (P.et > 1.2 || calm()) { const bw = Math.min((W - 34) / 2, 220), by = H - 56 - (short ? 8 : 28), bh = short ? 48 : 56; btn("p:encore", "ENCORE", tx - bw - 5, by, bw, bh, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); btn("again", retL(), tx + 5, by, bw, bh, { size: 18 }); }
      return;
    }
    if (P.run === "tri") {   /* 0.32 : « le tri » : les 3 règles de l'autre sens l'une sous l'autre, et les 3 cases (elles restent) */
      const tx = W / 2, nc = m.tc || 0, g = short ? 2 : 8; let ty = y + (short ? 4 : 14);
      ty = lines("ANGLES ÉGAUX, DONC RAILS PARALLÈLES", tx, ty, w, 16, C.yel) + g; ty = lines("DU MÊME CÔTÉ : 180°, DONC PARALLÈLES", tx, ty, w, 16, C.yel) + g; ty = lines("ANGLES VOISINS : 180°, DONC ALIGNÉS", tx, ty, w, 16, C.yel) + g; ty = lines("SINON : PAS PARALLÈLES, PAS ALIGNÉS", tx, ty, w, 16, C.wht) + (short ? 6 : 18);
      for (let i = 0; i < 3; i++) { const x = tx - 37.5 + i * 27, yy = ty; rr(x, yy, 21, 29, 5); if (i < nc) { ctx.fillStyle = C.grn; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 5, yy + 15); ctx.lineTo(x + 9, yy + 20); ctx.lineTo(x + 16, yy + 9); ctx.stroke(); } else { ctx.fillStyle = "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke(); } }
      ty += 29 + (short ? 14 : 22); lines(nc >= 3 ? "3 CASES : LE TRI EST À TOI" : nc ? nc + " CASE" + (nc > 1 ? "S" : "") + " SUR 3, GARDÉE" + (nc > 1 ? "S" : "") : "UN PLAN SANS ERREUR : UNE CASE", tx, ty, w, 16, nc >= 3 ? C.grn : C.wht);
      if (P.et > 1.2 || calm()) { const bw = Math.min((W - 34) / 2, 220), by = H - 56 - (short ? 8 : 28), bh = short ? 48 : 56; btn("p:encore", "ENCORE", tx - bw - 5, by, bw, bh, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); btn("again", retL(), tx + 5, by, bw, bh, { size: 18 }); }
      return;
    }
    if (P.run === "ali") {   /* 0.31 : « tout droit ? » : pas une carte : les 2 sens et le « pas », avec un point et ses 2 angles voisins */
      const tx = W / 2; let ty = y + (short ? 4 : 14);
      ty = lines("2 ANGLES VOISINS :", tx, ty, w, 16, C.wht) + (short ? 2 : 8); ty = lines("LIGNE DROITE, DONC 180° À EUX 2", tx, ty, w, 16, C.wht) + (short ? 2 : 8); ty = lines("180° À EUX 2, DONC ALIGNÉS", tx, ty, w, 16, C.yel) + (short ? 2 : 8); ty = lines("PAS 180°, DONC PAS ALIGNÉS", tx, ty, w, 16, C.yel) + (short ? 4 : 14);
      if (!short && H - 120 - ty > 120) { const cy = (ty + H - 110) / 2 + 34, a = rad(70), L2 = Math.min(70, (H - 150 - ty) / 1.8); ctx.save(); ctx.lineCap = "round";
        ctx.fillStyle = "rgba(255,210,63,.85)"; ctx.beginPath(); ctx.moveTo(tx, cy); ctx.arc(tx, cy, 26, -Math.PI, -a); ctx.closePath(); ctx.fill(); ctx.fillStyle = "rgba(150,120,255,.85)"; ctx.beginPath(); ctx.moveTo(tx, cy); ctx.arc(tx, cy, 26, -a, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = C.pink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tx - 130, cy); ctx.lineTo(tx, cy); ctx.stroke(); ctx.strokeStyle = C.rail; ctx.beginPath(); ctx.moveTo(tx, cy); ctx.lineTo(tx + 130, cy); ctx.stroke();
        ctx.strokeStyle = C.wht; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, cy); ctx.lineTo(tx + Math.cos(a) * L2, cy - Math.sin(a) * L2); ctx.stroke();
        text("110°", tx - 50, cy - 38, { size: 17, wt: 900, col: C.wht }); text("70°", tx + 56, cy - 22, { size: 17, wt: 900, col: C.wht }); if ((H - 110 - ty) / 2 - 79 > 34) text("110° + 70° = 180°", tx, cy + 40, { size: 18, wt: 900, col: C.yel });
        ctx.restore(); }
      if (P.et > 1.2 || calm()) { const bw = Math.min((W - 34) / 2, 220), by = H - 56 - (short ? 8 : 28), bh = short ? 48 : 56; btn("p:encore", "ENCORE", tx - bw - 5, by, bw, bh, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); btn("again", retL(), tx + 5, by, bw, bh, { size: 18 }); }
      return;
    }
    if (P.run === "cote" || P.run === "donc") {   /* 0.30 : « donc parallèles ? » : les 2 sens et le « pas », avec le même dessin */   /* 0.29 : pas une carte : les règles des rails parallèles, l'une sous l'autre ; la nouvelle en jaune, avec son dessin */
      const tx = W / 2; let ty = y + (short ? 4 : 14);
      if (P.run === "donc") { ty = lines("DU MÊME CÔTÉ, ENTRE 2 RAILS :", tx, ty, w, 16, C.wht) + (short ? 2 : 8); ty = lines("PARALLÈLES, DONC 180° À EUX 2", tx, ty, w, 16, C.wht) + (short ? 2 : 8); ty = lines("180° À EUX 2, DONC PARALLÈLES", tx, ty, w, 16, C.yel) + (short ? 2 : 8); ty = lines("PAS 180°, DONC PAS PARALLÈLES", tx, ty, w, 16, C.yel) + (short ? 4 : 14); }
      else { ty = lines("2 RAILS PARALLÈLES, UN RAIL LES COUPE", tx, ty, w, 16, C.wht) + (short ? 2 : 8); ty = lines("ENTRE LES 2, DU MÊME CÔTÉ : 180° À EUX 2", tx, ty, w, 16, C.yel) + (short ? 4 : 14); }
      if (!short && H - 120 - ty > 120) { const cy = (ty + H - 110) / 2 + 16, a = rad(65), ux = Math.cos(a), uy = -Math.sin(a), L2 = Math.min(70, (H - 150 - ty) / 1.8), x1 = tx - 78, x2 = tx + 78; ctx.save(); ctx.lineCap = "round";
        ctx.fillStyle = "rgba(255,210,63,.85)"; ctx.beginPath(); ctx.moveTo(x1, cy); ctx.arc(x1, cy, 26, -a, 0); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(x2, cy); ctx.arc(x2, cy, 26, -Math.PI, -a); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = C.rail; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tx - 150, cy); ctx.lineTo(tx + 150, cy); ctx.stroke();
        [x1, x2].forEach(x => { ctx.strokeStyle = C.pink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - ux * L2, cy - uy * L2); ctx.lineTo(x + ux * L2, cy + uy * L2); ctx.stroke(); });
        text("65°", x1 + 50, cy - 20, { size: 17, wt: 900, col: C.wht }); text("115°", x2 - 44, cy - 36, { size: 17, wt: 900, col: C.wht }); if ((H - 110 - ty) / 2 - 79 > 34) text("65° + 115° = 180°", tx, cy + 92, { size: 18, wt: 900, col: C.yel });
        ctx.restore(); }
      if (P.et > 1.2 || calm()) { const bw = Math.min((W - 34) / 2, 220), by = H - 56 - (short ? 8 : 28), bh = short ? 48 : 56; btn("p:encore", "ENCORE", tx - bw - 5, by, bw, bh, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); btn("again", retL(), tx + 5, by, bw, bh, { size: 18 }); }   /* ENCORE : 4 plans au hasard (la règle doit revenir pour être sue) */
      return;
    }
    if (P.run === "inv") {   /* 0.27 : pas une carte : les 2 sens d'une même règle, l'un sous l'autre */
      const tx = W / 2, tw2 = w; let ty = y + (short ? 4 : 14);
      ty = lines("RAILS PARALLÈLES, DONC ANGLES ÉGAUX", tx, ty, tw2, 16, C.wht) + (short ? 2 : 8); ty = lines("ANGLES ÉGAUX, DONC RAILS PARALLÈLES", tx, ty, tw2, 16, C.yel) + (short ? 2 : 8); ty = lines("PAS ÉGAUX, DONC PAS PARALLÈLES", tx, ty, tw2, 16, C.yel) + (short ? 4 : 14);
      if (P.ivOk && ty + 30 < H - 92) ty = lines(P.ivOk + " RAIL" + (P.ivOk > 1 ? "S" : "") + " TROUVÉ" + (P.ivOk > 1 ? "S" : "") + " DU PREMIER COUP", tx, ty, tw2, 16, C.grn) + 10;
      if (!short && H - 120 - ty > 120) { const cy = (ty + H - 110) / 2 + 10, a = rad(65), ux = Math.cos(a), uy = -Math.sin(a), L2 = Math.min(70, (H - 150 - ty) / 1.8); ctx.save(); ctx.lineCap = "round";   /* le dessin de la règle : 2 rails roses, le même angle à la même place */
        [-64, 64].forEach(dx => { const x = tx + dx; ctx.fillStyle = "rgba(255,210,63,.85)"; ctx.beginPath(); ctx.moveTo(x, cy); ctx.arc(x, cy, 26, -a, 0); ctx.closePath(); ctx.fill(); });
        ctx.strokeStyle = C.rail; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tx - 140, cy); ctx.lineTo(tx + 140, cy); ctx.stroke();
        [-64, 64].forEach(dx => { const x = tx + dx; ctx.strokeStyle = C.pink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - ux * L2, cy - uy * L2); ctx.lineTo(x + ux * L2, cy + uy * L2); ctx.stroke(); text("65°", x + 50, cy - 20, { size: 17, wt: 900, col: C.wht }); });
        ctx.restore(); }
      if (P.et > 1.2 || calm()) { const bw = Math.min((W - 34) / 2, 220), by = H - 56 - (short ? 8 : 28), bh = short ? 48 : 56; btn("p:encore", "ENCORE", tx - bw - 5, by, bw, bh, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); btn("again", retL(), tx + 5, by, bw, bh, { size: 18 }); }   /* ENCORE : 4 plans au hasard (la règle doit revenir pour être sue) */
      return;
    }
    if (lib) {
      y += short ? 6 : 18; if (P.gain) y = lines("+ " + P.gain + " LUMIÈRE" + (P.gain > 1 ? "S" : ""), W / 2, y, w, 22, C.grn) + 2;
      y = lines("TES LUMIÈRES : " + (SAVE.lum || 0), W / 2, y, w, 16, C.wht) + 2; if (P.run !== "prouve") y = lines(P.trg ? "1 TRIANGLE ALLUMÉ" : P.crew + " CROISEMENT" + (P.crew > 1 ? "S" : "") + " ALLUMÉ" + (P.crew > 1 ? "S" : ""), W / 2, y, w, 16, C.wht) + 2;
      if (P.pvn) y = lines(P.pvn + " PREUVE" + (P.pvn > 1 ? "S" : "") + (P.gainP && P.run !== "prouve" ? " : + " + P.gainP + " LUMIÈRE" + (P.gainP > 1 ? "S" : "") : ""), W / 2, y, w, 16, C.wht) + 2;
      const by = short ? H - 8 - 48 : H - 28 - 48 - 66; if (by - 14 - y > 40) skyline((W - w) / 2, y, w, Math.min(by - 14 - y, 130), SAVE.lum || 0);
      if (P.et < 1 && !calm()) return;
      if (short) { const bw = (Math.min(W, 620) - 52) / 2, x = W / 2 - bw - 6; btn("p:encore", "ENCORE", x, by, bw, 48, { size: 18, fill: C.grn }); btn("again", retL(), x + bw + 12, by, bw, 48, o2); }
      else { btn("p:encore", "ENCORE", W / 2 - gw / 2, by, gw, 56, { size: 20, fill: C.grn }); btn("again", retL(), W / 2 - gw / 2, by + 66, gw, 48, o2); }
      return;
    }
    if (pr) {   // la preuve : pas une carte, un pouvoir ; ses 3 morceaux, l'un sous l'autre
      const bw = Math.min(short ? W * 0.42 : w, 230), bx = (short ? W * 0.27 : W / 2) - bw / 2, tx = short ? W * 0.72 : W / 2, tw2 = short ? W * 0.5 - 24 : w, pc = m.pc || 0; let ty = y + 16;
      ["TU REGARDES", "LA RÈGLE", "DONC"].forEach((t, i) => { const yy = y + 4 + i * 44; if (i) seg([bx + bw / 2, yy - 10], [bx + bw / 2, yy], C.yel, 4); rr(bx, yy, bw, 34, 10); ctx.fillStyle = C.wht; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.yel; ctx.stroke(); text(t, bx + bw / 2, yy + 17, { size: 16, wt: 900, col: C.ink }); });
      if (!short) ty = y + 4 + 3 * 44 + 18;
      if (m.pv) ty = lines("TON POUVOIR : LA PREUVE", tx, ty, tw2, 18, C.yel) + 6;
      ty = lines(P.show ? "DANS LE GRAND PLAN, UN RIDER TE DEMANDERA PARFOIS TA PREUVE" : m.pv ? "IL EST À TOI POUR DE BON" : "PREUVE : " + pc + " CASE" + (pc > 1 ? "S" : "") + " SUR 3" + (pc ? ", GARDÉE" + (pc > 1 ? "S" : "") : ""), tx, ty, tw2, 16, P.show ? C.wht : C.grn) + 6;
      if (P.crew && ty + 44 < H - 90) ty = lines(P.crew + " RIDER" + (P.crew > 1 ? "S" : "") + " RETROUVÉ" + (P.crew > 1 ? "S" : "") + " AUX CROISEMENTS", tx, ty, tw2, 16, C.wht) + 6;
      if (P.et > 1.2 || calm()) btn("again", retL(), tx - Math.min(gw, tw2) / 2, H - 56 - 28, Math.min(gw, tw2), 56, { size: 20 });
      return;
    }
    const zS = short && cd && J && P.show && !cd.ok, tw2 = zS ? W * 0.45 : short && cd ? W * 0.55 : w, tx = zS ? W - 12 - tw2 / 2 : short && cd ? W * 0.7 : W / 2; let ty = y + 12;   /* (0.24, couché, avec le schéma du Z : le texte se serre à droite pour lui laisser la place) */
    if (cd) { const zz = J && P.show && !cd.ok; let ch = short ? clamp(H - y - 32, 112, 220) : clamp(H - y - 320, 112, 220); if (zz && short) ch = clamp(ch * 0.62, 112, 220);   /* 0.24 : la ligne « LE Z : … » a son dessin, à côté de la carte (couché : la carte se fait plus petite pour lui laisser la place) */
      const cw = Math.max(110, ch * 0.74), zw = zz ? Math.min(Math.round(ch * 1.3), short ? tx - tw2 / 2 - 10 - 12 - cw - 10 : W - 28 - cw - 10) : 0, x0 = zS ? 12 : (short ? W * 0.25 : W / 2) - (cw + (zw ? zw + 10 : 0)) / 2;
      (J ? P.cardJ : P.card)(x0, y, cw, ch, !!cd.ok); if (zw) FILM.draw("zed", 0, 99, x0 + cw + 10, y, zw, ch); if (!short) ty = y + ch + 26; }
    if (P.show && !cd.ok) (J ? ["MÊME PLACE : ANGLES CORRESPONDANTS", "LE Z : ANGLES ALTERNES-INTERNES"] : ["LEUR VRAI NOM : ANGLES OPPOSÉS PAR LE SOMMET"]).forEach(l => { ty = lines(l, tx, ty, tw2, 16, C.yel) + 6; });   // les vrais noms viennent après, une fois la règle gagnée
    ty = lines(cd ? (cd.ok ? "ELLE EST À TOI POUR DE BON" : /conf$/.test(P.run) ? "PAS ENCORE CONFIRMÉE" : "À CONFIRMER UN AUTRE JOUR") : (J ? "PARALLÈLES" : "CROIX") + " : " + cc + " CASE" + (cc > 1 ? "S" : "") + " SUR 3" + (cc ? ", GARDÉE" + (cc > 1 ? "S" : "") : ""), tx, ty, tw2, 16, C.grn) + 6;
    if (P.crew && ty + 44 < H - 90) ty = lines(P.crew + " RIDER" + (P.crew > 1 ? "S" : "") + " RETROUVÉ" + (P.crew > 1 ? "S" : "") + " AUX CROISEMENTS", tx, ty, tw2, 16, C.wht) + 6;
    if (P.et > 1.2 || calm()) btn("again", retL(), tx - Math.min(gw, tw2) / 2, H - 56 - 28, Math.min(gw, tw2), 56, { size: 20 });
  }
  function menu() {   // le grand plan : sa taille, et le jeu (tout allumer, ou seulement les cibles)
    const land = W > H * 1.2 && H < 600, m = 12, cw = Math.min(W, 560), x0 = land ? m : (W - cw) / 2 + m, w0 = land ? W - 2 * m : cw - 2 * m, yb = H - (land ? 8 : m) - 48, o2 = { size: 16, fill: C.bg2, col: C.wht, bd: C.dim };
    const pre = P.pm ? "p:v" : "p:t", SZ = [[pre + "1", "PETIT", "3 RAILS"], [pre + "2", "MOYEN", "4 RAILS"], [pre + "3", "GRAND", "5 RAILS : ON S'Y PROMÈNE"]], sub = P.pm ? "LES NOMBRES SONT DÉJÀ LÀ. TU NE CALCULES PAS : TU PROUVES." : P.cib ? "LES CIBLES : SEULEMENT LES ANGLES ENTOURÉS" : "TOUT ALLUMER : TOUS LES ANGLES DU PLAN", lj = P.cib ? "AUTRE JEU : TOUT ALLUMER" : "AUTRE JEU : LES CIBLES";
    text(P.pm ? "LA PREUVE" : "LE GRAND PLAN", Math.max(x0 + 2, 100), 32, { size: 22, wt: 900, col: C.yel, al: "left" });
    const btn2 = (id, lab, x, y, w, h, o) => {   // un bouton dont le texte passe sur 2 lignes quand il est trop long (la vraie police est plus large que celle de secours)
      if (tw(lab, 16, 900) <= w - 20) return btn(id, lab, x, y, w, h, o); rr(x, y, w, h, 14); ctx.fillStyle = o.fill; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = o.bd; ctx.stroke();
      const T = wrapT(lab, w - 20, 16); T.forEach((l, j) => text(l, x + w / 2, y + h / 2 + (j - (T.length - 1) / 2) * 19.5, { size: 16, wt: 900, col: o.col })); hit(id, x, y, w, h); HITS[HITS.length - 1].btn = true;
    };
    const M5 = S5(), coche = (x, y, w) => {   // le réglage AVEC PREUVE (gagné à la fin de « COMMENT TU LE SAIS ? ») : une case à cocher
      rr(x, y, w, 48, 14); ctx.fillStyle = C.bg2; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = M5.pvOn ? C.grn : C.dim; ctx.stroke();
      const s = "PREUVE PARTOUT", lw = tw(s, 16, 900), bx = x + w / 2 - (lw + 36) / 2, by = y + 12; rr(bx, by, 24, 24, 6); if (M5.pvOn) { ctx.fillStyle = C.grn; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3.5; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(bx + 5, by + 12); ctx.lineTo(bx + 10, by + 18); ctx.lineTo(bx + 19, by + 6); ctx.stroke(); } else { ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke(); }
      text(s, bx + 36 + lw / 2, y + 24, { size: 16, wt: 900, col: C.wht }); hit("p:pvt", x, y, w, 48); HITS[HITS.length - 1].btn = true;
    };
    if (land) {
      const lw = w0 * 0.54, bh = Math.min(60, (yb - 12 - 56 - 16) / 3), rx = x0 + lw + 16, rw = w0 - lw - 16; SZ.forEach((l, i) => lvBtn(l[0], l[1], l[2], 1, x0, 56 + i * (bh + 8), lw, bh, true));
      const y = 62 + para(sub, rx + rw / 2, 62, rw, 128, C.wht, 16) + 14; const yj = Math.min(y, yb - 12 - 48); if (!P.pm) { btn2("p:jeu", lj, rx, yj, rw, 48, o2); if (M5.pv) coche(rx, yj + 56, rw); } btn("piste", "RETOUR", x0, yb, lw, 48, o2);
    } else {
      let y = 60 + para(sub, W / 2, 60, w0, 104, C.wht, 16) + 10; const bh = clamp((yb - 70 - (M5.pv ? 58 : 0) - y - 16) / 3, 56, 68); SZ.forEach((l, i) => lvBtn(l[0], l[1], l[2], 1, x0, y + i * (bh + 8), w0, bh, true));
      if (!P.pm) { if (M5.pv) coche(x0, yb - 116, w0); btn2("p:jeu", lj, x0, yb - 58, w0, 48, o2); } btn("piste", "RETOUR", x0, yb, w0, 48, o2);
    }
  }
  function keypad(U) {
    const { x, y, w, kh, cols } = U.pad, o = { size: 22, fill: C.bg2, col: C.wht, bd: C.dim }; use("pave");
    const del = (bx, by, bw, bh) => { rr(bx, by, bw, bh, 14); ctx.fillStyle = C.bg2; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.dim; ctx.stroke(); const cx = bx + bw / 2, cy = by + bh / 2; ctx.save(); ctx.strokeStyle = C.wht; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(cx + 11, cy); ctx.lineTo(cx - 11, cy); ctx.moveTo(cx - 4, cy - 7); ctx.lineTo(cx - 11, cy); ctx.lineTo(cx - 4, cy + 7); ctx.stroke(); ctx.restore(); flash("p:del", bx, by, bw, bh); hit("p:del", bx, by, bw, bh); HITS[HITS.length - 1].btn = true; };
    if (cols === 5) { const g = 6, kw = (w - 4 * g) / 5, yb = y + 2 * (kh + g), dw = Math.max(64, kw); for (let i = 0; i < 10; i++) { const d = (i + 1) % 10; btn("p:d" + d, "" + d, x + (i % 5) * (kw + g), y + Math.floor(i / 5) * (kh + g), kw, kh, o); } del(x, yb, dw, 52); btn("p:go", (P.sel || P.al || P.tq) && P.typed ? "ALLUME " + P.typed + "°" : "ALLUME", x + dw + g, yb, w - dw - g, 52, { size: 22 }); }   // (le bouton dit le nombre qu'il va allumer : on voit que la touche est prise)
    else { const g = 5, kw = (w - 2 * g) / 3, yb = y + 3 * (kh + g); for (let d = 1; d <= 9; d++) btn("p:d" + d, "" + d, x + ((d - 1) % 3) * (kw + g), y + Math.floor((d - 1) / 3) * (kh + g), kw, kh, o); del(x, yb, 46, kh); btn("p:d0", "0", x + 46 + g, yb, 46, kh, o); btn("p:go", "ALLUME", x + 2 * (46 + g), yb, w - 2 * (46 + g), kh, { size: 20 }); }
  }
  const pvBox = U => { const y1 = U.go[1] + U.go[3], bh = U.side ? Math.min(56, (y1 - U.pad.y - 12) / 3) : 48; return { y: y1 - 3 * bh - 12, bh }; };   // les 3 boutons de la preuve, à la place du pavé
  function ivPad(U) {   /* 0.30 : les 3 règles à dire après « parallèles ou pas » (même place que les boutons de la preuve) */
    const Q = P.iv.q, { x, w } = U.pad, B = pvBox(U);
    Q.opts.forEach((o, i) => {
      const s = ivLab(o), off = Q.off.includes(i), y = B.y + i * (B.bh + 6), z = tw(s, 17, 900) <= w - 20 ? 17 : 16, T = wrapT(s, w - 20, z), lh = z * 1.22;
      rr(x, y, w, B.bh, 14); ctx.fillStyle = off ? "rgba(22,26,54,.5)" : C.bg2; ctx.fill(); ctx.save(); ctx.lineWidth = 2.5; ctx.strokeStyle = off ? C.dim : C.yel; if (off) ctx.setLineDash([4, 6]); ctx.stroke(); ctx.restore();
      T.forEach((l, j) => text(l, x + w / 2, y + B.bh / 2 + (j - (T.length - 1) / 2) * lh, { size: z, wt: 900, col: off ? C.dim : C.wht }));
      if (!off) { hit("p:w" + i, x, y, w, B.bh); HITS[HITS.length - 1].btn = true; }
    });
  }
  function pvPad(U) {
    const pv = P.pv; if (pv.rw) { if (!pv.rh && (pv.rb || P.idle > 7)) btn("p:aide", "MONTRE-MOI", ...U.go, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); return; }   /* 0.26 : les règles n'arrivent qu'une fois les rails parallèles dits */
    if (pv.point && pv.step === 1) { if (!pv.help && (pv.bad || P.idle > 7)) btn("p:aide", "MONTRE-MOI", ...U.go, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); return; }   // (jamais bloqué : après un refus, ou si rien ne bouge)
    const L = pvLab(pv), { x, w } = U.pad, B = pvBox(U);
    L.forEach((s, i) => {
      const off = pv.off.includes(pv.step * 10 + i), y = B.y + i * (B.bh + 6), z = tw(s, 17, 900) <= w - 20 ? 17 : 16, T = wrapT(s, w - 20, z), lh = z * 1.22;
      rr(x, y, w, B.bh, 14); ctx.fillStyle = off ? "rgba(22,26,54,.5)" : C.bg2; ctx.fill(); ctx.save(); ctx.lineWidth = 2.5; ctx.strokeStyle = off ? C.dim : C.yel; if (off) ctx.setLineDash([4, 6]); ctx.stroke(); ctx.restore();
      T.forEach((l, j) => text(l, x + w / 2, y + B.bh / 2 + (j - (T.length - 1) / 2) * lh, { size: z, wt: 900, col: off ? C.dim : C.wht }));
      if (!off) { hit("p:o" + i, x, y, w, B.bh); HITS[HITS.length - 1].btn = true; }
    });
  }
  const eqParts = () => {   // le calcul à trous, pour l'angle choisi (seulement quand l'aide est là)
    if (P.tq && !P.tq.done && !P.wait) { const e = [[P.tq.tv.join("° + ") + "° =", C.wht], [P.typed ? P.typed + "°" : "?", C.yel]]; e.tour = true; return e; }   /* 0.33 : la somme qu'on écrit */
    if (P.cs && !P.cs.done && !P.wait) { const e = [["ANGLE À TRACER :", C.wht], [P.cs.tgt + "°", C.yel]]; e.tour = true; return e; }   /* 0.36 */
    if (P.rp && P.rp.on && !P.sel && !P.wait && P.nodes[P.rp.on.n] && P.nodes[P.rp.on.n].sec[P.rp.on.k].lit) { const e = [["CET ANGLE MESURE", C.wht], [P.nodes[P.rp.on.n].sec[P.rp.on.k].val + "°", C.yel]]; e.tour = true; return e; }   /* (mesuré : son nombre reste écrit là tant que le rapporteur est posé) */
    if (P.rp && P.rp.on && P.sel && !P.wait && !P.lock && P.rp.on.n === P.sel.n && P.rp.on.k === P.sel.k) { const e = [["CET ANGLE MESURE", C.wht], [P.typed ? P.typed + "°" : "?", C.yel]]; e.tour = true; return e; }   /* 0.35 : le nombre lu s'écrit ici, pas sur le rapporteur */
    const st = cur(); if (!P.sel || P.wait || P.lock || (st.pred && P.ai === 0) || (st.tbet && !P.betDone)) return null; const nd = P.nodes[P.sel.n], s = nd.sec[P.sel.k], r = rel(nd, P.sel.k); if (!r || /^(face|corr|zed|iso)$/.test(r.type) || !(st.eqHelp && !P.cib || P.eqOn)) return null;
    const q = [s.given ? s.val + "°" : "?", C.yel]; if (r.type === "tour") { const e = [[r.o.map(o => o + "°").join(" + ") + " +", C.wht], q, ["= 360°", C.wht]]; e.tour = true; return e; } if (r.type === "half") return [q, ["+", C.wht], q, ["+", C.wht], [r.o + "°", C.wht], ["= 180°", C.wht]]; if (r.type === "equi") return [q, ["+", C.wht], q, ["+", C.wht], q, ["= 180°", C.wht]];   /* 0.40 : le même trou 2 ou 3 fois */ return r.type === "coin" ? [[r.o + "°", C.wht], ["+", C.wht], q, ["= 180°", C.wht]] : r.type === "l2" ? [[r.n + "°", C.wht], ["+", C.wht], q, ["= 180°", C.wht]] : [[r.a + "°", C.wht], ["+", C.wht], [r.b + "°", C.wht], ["+", C.wht], q, ["= 180°", C.wht]];
  };
  const COURT = {   /* 0.24 : téléphone couché, la colonne de texte n'a que 3 lignes. Une phrase réécrite en long garde là sa forme courte, choisie au dessin si la longue ne tient pas (`cap`) */
    "PAS GRAVE. LE NOMBRE VIENT DE CET ANGLE. QUELLE RÈGLE LES RELIE ?": "PAS GRAVE. IL VIENT DE LÀ. ET LA RÈGLE ?",
    "COMMENCE PAR UN ANGLE À LA MÊME PLACE QU'UN ANGLE QUI A SON NOMBRE.": "D'ABORD UN ANGLE À LA MÊME PLACE QU'UN NOMBRE.",
    "PAS TOUT DE SUITE : COMMENCE PAR UN ANGLE VOISIN D'UN NOMBRE.": "PAS TOUT DE SUITE : COMMENCE À CÔTÉ D'UN NOMBRE.",
    "TU AS RECOPIÉ LE NOMBRE DE SON VOISIN. À EUX 2, ILS FONT UNE LIGNE DROITE : 180°.": "TU AS RECOPIÉ SON VOISIN. À 2 : UNE LIGNE DROITE.",
    "SON VOISIN ET LUI FONT UNE LIGNE DROITE : 180° À EUX 2.": "SON VOISIN ET LUI : UNE LIGNE DROITE, 180°.",
    "PAS DE PETIT CARRÉ ICI. SON VOISIN ET LUI FONT UNE LIGNE DROITE : 180°.": "PAS DE PETIT CARRÉ ICI : UNE LIGNE DROITE, 180°.",
    "LE Z PASSE ENTRE LES 2 RAILS PARALLÈLES. CET ANGLE EST DEHORS : PARS D'UN AUTRE.": "CET ANGLE N'EST PAS ENTRE LES 2 RAILS ROSES : PAS DE Z.",
    "LE Z PASSE ENTRE LES 2 RAILS PARALLÈLES. CET ANGLE EST DEHORS.": "CET ANGLE N'EST PAS ENTRE LES 2 RAILS ROSES : PAS DE Z.",
    "CET ANGLE, LÀ-BAS, N'EST NI À LA MÊME PLACE, NI À L'AUTRE BOUT DU Z.": "LÀ-BAS, IL N'EST NI À LA MÊME PLACE, NI DANS LE Z.",
    "ILS SONT AU MÊME CROISEMENT : PAS BESOIN DES RAILS PARALLÈLES.": "MÊME CROISEMENT : PAS BESOIN DES PARALLÈLES.",
    "SUIS LE Z : À L'AUTRE BOUT DU CHEMIN, L'ANGLE A LE MÊME NOMBRE.": "SUIS LE Z : AU BOUT, LE MÊME NOMBRE.",
    "PAS GRAVE. LE NOMBRE VIENT DE CET ANGLE. QU'EST-CE QUI LES REND ÉGAUX ? TOUCHE-LE.": "PAS GRAVE. IL VIENT DE LÀ. ÉGAUX GRÂCE À QUOI ?",
    "PAS GRAVE : IL FALLAIT DIRE QUE LES 2 RAILS ROSES SONT PARALLÈLES. ET LA RÈGLE ?": "PAS GRAVE : LES RAILS PARALLÈLES. ET LA RÈGLE ?",
    "CE RAIL COUPE LES 2 AUTRES. LESQUELS SONT PARALLÈLES ?": "PAS CE RAIL. LESQUELS SONT PARALLÈLES ?",
    "TU AS DÉJÀ L'ANGLE. IL MANQUE CE QUI REND LES 2 ANGLES ÉGAUX.": "L'ANGLE, TU L'AS. ÉGAUX GRÂCE À QUOI ?",
    "OUI : LES 2 RAILS ROSES SONT PARALLÈLES. ET LA RÈGLE ?": "OUI : RAILS PARALLÈLES. ET LA RÈGLE ?",
  };
  /* 0.26 : un point à toucher sur un rail (la main de la 1re fois ; le robot) : sur un des 2 rails parallèles (« par ») ou sur un autre (« oth »), loin des nombres et des autres rails, dans la vue si on la donne */
  const railPt = (pv, S, kind, box) => { const pr = railPair(pv), nd = P.nodes[pv.n], L = kind === "par" ? pr : P.lines.filter(l => !pr.includes(l));
    for (const l of L) { const u = [Math.cos(rad(l.d)), Math.sin(rad(l.d))], t0 = (nd.x - l.x) * u[0] + (nd.y - l.y) * u[1];
      for (const dt of [70, -70, 100, -100, 50, -50, 130, -130, 160, -160]) { const t = t0 + dt; if (t < l.e0 + 6 || t > l.e1 - 6) continue; const q = [l.x + u[0] * t, l.y + u[1] * t];
        if (P.nodes.some(N => Math.hypot(q[0] - N.x, q[1] - N.y) < 38 || N.sec.some(s => Math.hypot(q[0] - s.lx, q[1] - s.ly) < 30))) continue; if (P.lines.some(o => o !== l && railD(o, q) < 34)) continue;
        const c = S(q); if (box && (c[0] < box[0] + 14 || c[0] > box[0] + box[2] - 14 || c[1] < box[1] + 14 || c[1] > box[1] + box[3] - 14 || (P.pan && c[0] < box[0] + 70 && c[1] > box[1] + box[3] - 116))) continue; return [c[0], c[1]]; } }   /* (jamais sous les 2 boutons du zoom) */
    return null; };
  P.cap = () => {
    if (P.wait) return [P.wait.s, P.wait.col]; if (P.zt < 0.6 && !P.cq && !P.pv && !P.lock) return ["VUE D'ENSEMBLE. TOUCHE UN ENDROIT POUR Y ALLER.", C.wht]; if (P.msg && !seeCons(P.msg)) { const U = bui(), c = COURT[P.msg.s] || P.msg.c; return [c && U.side && paraFit(P.msg.s, U.cap[2], 400, 16).h > ((P.ag && !P.ag.done) || (P.mt && !P.mt.done) || P.lq ? U.go[1] - 10 : P.pv || P.tp || (P.iv && P.iv.q) ? pvBox(U).y - 4 : U.cap[3]) - U.cap[1] + 1 ? c : P.msg.s, P.msg.col]; }   /* 0.23 : le message reste tant qu'on veut ; le bouton CONSIGNE montre la consigne à sa place */
    return base();
  };
  P.menu = () => { const play = P.mode === "play", b = !play ? null : P.wait ? [P.wait.s] : base(), n = P.list ? P.list.length : 0;   /* (pour le MENU : où on est, la consigne du moment) */
    return { ou: (P.run === "vie" ? "DANS TA VIE" : P.run === "gare" ? "LA GARE DE TRIAGE" : P.run === "libre" || P.run === "prouve" ? "LE GRAND PLAN" : P.run === "preuve" ? "COMMENT TU LE SAIS ?" : P.run === "inv" ? "PARALLÈLES OU PAS ?" : P.run === "cote" ? "DU MÊME CÔTÉ" : P.run === "donc" ? "DONC PARALLÈLES ?" : P.run === "ali" ? "TOUT DROIT ?" : P.run === "tour" ? "LE TOUR COMPLET" : P.run === "tri" ? "LE TRI" : P.run === "aigu" ? agT() : P.run === "rap" ? "MESURER UN ANGLE" : P.run === "cons" ? "TRACER UN ANGLE" : P.run === "mots" ? "LES MOTS DU CAHIER" : P.run === "trg" ? "LE TRIANGLE" : P.run === "iso" ? "3 TRIANGLES, 3 NOMS" : P.run === "prt" ? "LA PREUVE DU TRIANGLE" : P.run === "abc" ? "LE TRIANGLE ABC" : isJ() ? "LES PARALLÈLES" : "LA CROIX") + (play && n > 1 ? " · " + (P.k + 1) + " SUR " + n : ""), cons: b ? b[0] : null, conf: P.run === "conf" || P.run === "jconf", jeu: play, carte: P.run === "vie" ? vieCarte() : P.run === "gare" ? (["J", "T", "X", "M", "M", "W", "G", "L"][cur() ? cur().fam : 2] || "X") : P.run === "iso" ? ((S5().yr || 0) & 4 ? "E" : (S5().yr || 0) & 2 ? "I" : "H") : P.run === "abc" ? "L" : P.run === "trg" || P.run === "prt" ? "G" : P.run === "tour" ? "T" : P.run === "aigu" ? "A" : P.run === "rap" || P.run === "cons" ? "M" : P.run === "mots" ? (play && P.mt && (P.mt.kind === "sec" || P.mt.kind === "meme") ? "V" : "W") : isJ() ? "J" : "X" }; };
  function base() {   // la consigne du moment, sans le message qui la cache
    if (vieOff()) return [P.nodes.length > 1 ? "OÙ EST UN SOMMET ? ¶ TOUCHE-LE." : "OÙ EST LE SOMMET ? ¶ TOUCHE-LE.", C.wht];   /* 0.45 */
    if (P.cq && P.cq.turn) return ["FAIS TOURNER CE CROISEMENT AVEC TON DOIGT : UN DEMI-TOUR.", C.wht];
    if (P.tq && !P.tq.done) { const n = P.tq.tv.length; return [(P.nodes[P.tq.n].star ? "LES " + n + " ANGLES AUTOUR DE CE POINT" : "LES 4 ANGLES DE CE CROISEMENT") + " : ¶ COMBIEN À EUX " + n + " ?", C.wht]; }   /* 0.33 */
    if (P.mt && !P.mt.done) return [moCons(), C.wht];   /* 0.37 */
    if (P.ag && !P.ag.done) return [agCons(), C.wht];   /* 0.34 */
    if (P.al && P.al.ph === "sum") { const n = P.nodes[P.al.cur].tv.length; return ["CES " + n + " ANGLES VOISINS : COMBIEN À EUX " + n + " ?", C.wht]; }
    if (P.al && !P.al.done) return [P.al.mode === "par" ? "UN SEUL RAIL BLEU CONTINUE SON RAIL ROSE TOUT DROIT. TOUCHE-LE." : "UN SEUL RAIL BLEU NE CONTINUE PAS TOUT DROIT. TOUCHE-LE.", C.wht];
    if (P.iv && P.iv.q) return ["COMMENT TU LE SAIS ? CHOISIS LA RÈGLE.", C.wht];
    if (P.iv && !P.iv.done) return [(P.iv.mode === "par" ? "UN SEUL DE CES " + P.iv.cand.length + " RAILS BLEUS EST PARALLÈLE AU ROSE." : "UN SEUL DE CES " + P.iv.cand.length + " RAILS N'EST PAS PARALLÈLE AU ROSE.") + " TOUCHE-LE.", C.wht];
    if (P.lock) return null;   /* (le demi-tour vient quand le croisement est fini, donc fermé : sa consigne passe avant) */
    if (P.cq) return [P.cq.rot ? "GLISSE CE CROISEMENT JUSQU'À L'AUTRE. IL FAIT UN DEMI-TOUR." : "GLISSE CE CROISEMENT LE LONG DU RAIL, JUSQU'À L'AUTRE.", C.wht];
    if (P.lq) return [lqCons(), C.wht];   /* 0.42 */
    if (P.tp) return [tpCons(), C.wht];   /* 0.41 */
    if (P.pv && P.pv.rw) return [!S5().rwv ? "TOUCHE UN DES 2 RAILS PARALLÈLES." : P.pv.rh ? "LES 2 RAILS ROSES SONT PARALLÈLES : TOUCHES-EN UN." : "QU'EST-CE QUI REND CES 2 ANGLES ÉGAUX ? TOUCHE-LE.", C.wht];
    if (P.pv) return [P.pv.step === 1 ? (P.pv.abc ? "^" + P.pv.tn.s + " = " + P.pv.val + "°" : "TON " + P.pv.val + "°") + " : COMMENT TU LE SAIS ?" + (P.pv.point ? " TOUCHE L'ANGLE QUI TE L'A DIT." : "") : P.pv.point ? (P.pv.abc && P.pv.sn && P.pv.sn.length === 1 ? "^" + P.pv.sn[0].s + " ET ^" + P.pv.tn.s : "CES ANGLES-LÀ") + " : QUELLE RÈGLE ?" : (P.pv.path === "face" ? "LUI ET L'ANGLE EN FACE." : P.pv.path === "corr" ? "LUI ET L'ANGLE À LA MÊME PLACE." : P.pv.path === "zed" ? "LUI ET L'ANGLE DU Z." : (P.pv.m === 4 ? "SON VOISIN" : "SES VOISINS") + " ET LUI : UNE LIGNE DROITE.") + " LA RÈGLE ?", C.wht];
    if (P.cs) return [P.cs.given ? "LE RAIL EST SOUS LE " + P.cs.tgt + ". ¶ APPUIE : C'EST TRACÉ." : "GLISSE LE RAIL ¶ SOUS LE BON TRAIT.", C.wht];   /* 0.36 */
    if (P.rp) { const I = P.rp, on = !!(I.on && P.sel && I.on.n === P.sel.n && I.on.k === P.sel.k), n = left();   /* 0.35 */
      if (!P.sel) return [I.left <= 0 ? "LE RAPPORTEUR EST RANGÉ. ¶ CALCULE : ENCORE " + n + "." : I.lim ? "TOUCHE UN ANGLE. ¶ IL RESTE " + I.left + " MESURE" + (I.left > 1 ? "S." : ".") : S5().mh ? "TOUCHE UN ANGLE À MESURER : ¶ ENCORE " + n + "." : "TOUCHE UN ANGLE : ¶ LE RAPPORTEUR SE POSE DESSUS.", C.wht];
      if (on) return [cur().onc && !nd0miss() ? cur().onc : I.rows === 1 ? "L'AUTRE RAIL MONTRE ¶ UN NOMBRE : ÉCRIS-LE." : "LE 0 SUR UN RAIL : ¶ LIS SA RANGÉE, ¶ ÉCRIS LE NOMBRE.", C.wht]; }
    const st = cur(), a = ask();
    if (!P.sel) return [a ? "TOUCHE L'ANGLE QUI CLIGNOTE" : P.pan && !P.panned ? "TOUCHE UN ANGLE. GLISSE POUR TE PROMENER." : P.cib ? "LES ANGLES ENTOURÉS :" + (W < 500 ? " ¶ " : " ") + "ENCORE " + left() : "TOUCHE UN ANGLE ÉTEINT :" + (W < 500 ? " ¶ " : " ") + "ENCORE " + left(), C.wht];   /* 0.44 : debout, la coupe est avant ENCORE (à 414 le nombre restait seul sur sa ligne) */
    if (st.tbet && !P.betDone) return [st.betS || "LE 3e ANGLE : ¶ ÉCRIS CE QUE ¶ TU PENSES", C.wht];   /* 0.39 */
    const bt = st.bet === P.ai && !P.betDone && a && P.nodes[P.sel.n].tw;
    return [st.pred && P.ai === 0 ? "EN FACE DU 70° : ÉCRIS CE QUE TU PENSES" : bt ? (st.betCo ? "DU MÊME CÔTÉ QUE LE " + P.nodes[P.sel.n].tw.sec[coK(P.nodes[P.sel.n], P.sel.k)].val + "° : ÉCRIS CE QUE TU PENSES" : st.betRot ? "PAS À LA MÊME PLACE, CETTE FOIS : ÉCRIS CE QUE TU PENSES" : "À LA MÊME PLACE QUE LE " + P.nodes[P.sel.n].tw.sec[P.sel.k].val + "° : ÉCRIS CE QUE TU PENSES") : "ÉCRIS SON NOMBRE, PUIS ALLUME", C.wht];
  };
  P.draw = now => {
    if (P.mode === "end") return end(); if (P.mode === "menu") return menu(); if (P.fit) trgZoom();
    const U = bui(), ext = Math.min(P.dy || 0, extB(U)), V = ext ? { ...U.V, h: U.V.h + ext } : U.V, st = cur(), a = ask(), m = S5(), c0 = U.c0, z = P.z || 1, S = p => [c0[0] + (p[0] - P.cam[0]) * z, c0[1] + (p[1] - P.cam[1]) * z], pulse = calm() ? 0.3 : 0.22 + 0.14 * Math.abs(Math.sin(now / 260));
    const cp = P.cap(), cy1 = P.wait ? U.go[1] - 10 : ((P.ag && !P.ag.done) || (P.mt && !P.mt.done) || P.lq) && U.side ? U.go[1] - 10 : (P.pv || P.tp || (P.iv && P.iv.q)) && U.side ? pvBox(U).y - 4 : U.cap[3], capBot = cp && !U.side ? U.cap[1] + paraFit(cp[0], U.cap[2], cy1 - U.cap[1]).h + (cp[0].indexOf("^") >= 0 ? 3 : 0) : 0; { const d0 = P.dyT || 0; P.dyT = P.wait && capBot > U.vt ? capBot - U.vt + 10 : 0; if (P.dyT !== d0 && P.pv && P.pv.abc) seePts(P.pv); }   /* (le texte se mesure avant le plan : s'il déborde, le plan lui laisse la place) */
    ctx.save(); ctx.beginPath(); ctx.rect(V.x, V.y, V.w, V.h); ctx.clip();
    { const b0 = S([P.box[0], P.box[1]]), b1 = S([P.box[2], P.box[3]]); ctx.fillStyle = "rgba(22,26,54,.55)"; ctx.fillRect(b0[0], b0[1], b1[0] - b0[0], b1[1] - b0[1]); ctx.strokeStyle = "rgba(244,241,255,.05)"; ctx.lineWidth = 1; for (let g = Math.ceil(P.box[0] / 44) * 44; g < P.box[2]; g += 44) { const q = S([g, 0]); if (q[0] > V.x && q[0] < V.x + V.w) { ctx.beginPath(); ctx.moveTo(q[0], Math.max(b0[1], V.y)); ctx.lineTo(q[0], Math.min(b1[1], V.y + V.h)); ctx.stroke(); } } for (let g = Math.ceil(P.box[1] / 44) * 44; g < P.box[3]; g += 44) { const q = S([0, g]); if (q[1] > V.y && q[1] < V.y + V.h) { ctx.beginPath(); ctx.moveTo(Math.max(b0[0], V.x), q[1]); ctx.lineTo(Math.min(b1[0], V.x + V.w), q[1]); ctx.stroke(); } } }   // le sol du plan, vu de haut
    if (P.vie) vieDeco(S, z, now);   /* 0.45 : la chose de la vie, sous les rails */
    ctx.save(); if (P.vie) ctx.globalAlpha = P.vie.seen ? (calm() ? 1 : clamp(P.vie.t / 0.6, 0, 1)) : 0;   /* 0.45 : les parts et les rails ne se posent sur la chose qu'une fois son sommet touché */
    const vis = (O, r) => O[0] > V.x - r && O[0] < V.x + V.w + r && O[1] > V.y - r && O[1] < V.y + V.h + r;
    use("croisement"); if (P.nodes.some(n => n.L.length === 3 && !n.ray && !n.star)) use("trois");
    if (P.als) { const I = P.al, foc = !I ? -1 : I.ph === "sum" ? I.cur : I.done && st.cahier ? I.pick : -1, top = U.vt + (U.side ? 0 : (P.dy || 0)); P.nodes.forEach((nd, j) => { const O = S([nd.x, nd.y]), up = (nd.sg > 0 ? 96 : 34) * z + 4, dn = (nd.sg > 0 ? 34 : 96) * z + 4; nd.off = foc >= 0 && j !== foc && !(O[1] - up >= top && O[1] + dn <= U.vb); }); }   /* 0.31 : « tout droit ? » : quand la vue montre un seul point, un autre point ne se dessine que s'il tient en entier (sinon il passerait sous le texte ou le pavé) */
    if (P.trg) { const Q = P.trg.V.map(S); ctx.save(); ctx.beginPath(); ctx.moveTo(Q[0][0], Q[0][1]); ctx.lineTo(Q[1][0], Q[1][1]); ctx.lineTo(Q[2][0], Q[2][1]); ctx.closePath(); ctx.fillStyle = "rgba(62,232,255,.1)"; ctx.fill(); ctx.restore(); }   /* 0.39 : le dedans du triangle, un peu plus clair */
    if (P.trg) { P.nodes.forEach(o => o.sec.forEach(q => { q.ci = null; })); const A = P.nodes.find(o => o.kz); if (A && P.wait && (P.tfx === "zz" || P.tfx === "tri")) { const va = []; A.sec.forEach(q => { if (kn(q) && !va.includes(q.val)) va.push(q.val); }); A.kz.forEach(q => { const t2 = A.zq[q]; P.nodes[t2.n].sec[t2.ko].ci = va.indexOf(A.sec[q].val) % 4; }); } }   /* (0.39 : le 50° du bas prend la couleur du 50° de là-haut : les 3 couleurs de la ligne droite sont dans le triangle) */
    P.nodes.forEach((nd, n) => {   // les parts allumées (sous les rails)
      const O = S([nd.x, nd.y]); if (!vis(O, 130) || nd.off) return; const vals = []; nd.sec.forEach(s => { if (kn(s) && !vals.includes(s.val)) vals.push(s.val); }); nd.vals = vals;
      nd.sec.forEach((s, k) => { if (s.hid) return; const gs = (!!P.ag && !P.ag.done && P.ag.n === n && P.ag.sel === k) || (!!P.mt && !P.mt.done && P.mt.sel === n + "," + k), sel = (P.sel && P.sel.n === n && P.sel.k === k) || gs, on = nd.mute ? !!s.ag : kn(s); if (on) wedge(O, 38 * z, rad(s.a0), rad(s.a0 + s.w), nd.mute ? AGF[s.ag] : FILL[s.ci != null ? s.ci : vals.indexOf(s.val) % 4]); if (sel && (!on || gs)) wedge(O, 38 * z, rad(s.a0), rad(s.a0 + s.w), "rgba(255,210,63," + (on ? pulse + 0.25 : pulse) + ")"); });   /* (0.34 : un point sans nombre : une part ne se colore qu'une fois triée ; l'angle choisi pour le tri bat en jaune, même s'il a son nombre) */
    });
    if (P.tq && P.tq.done) { const nd = P.nodes[P.tq.n], O = S([nd.x, nd.y]), R = 100 * z, a0 = rad(nd.sec[0].a0), k = calm() ? 1 : clamp(P.tq.t / 1.6, 0, 1), k1 = Math.min(1, k * 2), k2 = Math.max(0, k * 2 - 1); ctx.save(); ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.strokeStyle = C.yel; ctx.beginPath(); ctx.arc(O[0], O[1], R, a0, a0 + Math.PI * k1); ctx.stroke(); if (k2 > 0) { ctx.strokeStyle = C.grn; ctx.beginPath(); ctx.arc(O[0], O[1], R, a0 + Math.PI, a0 + Math.PI * (1 + k2)); ctx.stroke(); } ctx.restore(); }   /* 0.33 : la somme est écrite : le tour complet se trace autour du point, un demi-tour (jaune) puis l'autre (vert) */
    P.lines.forEach(l => {
      const u = [Math.cos(rad(l.d)), Math.sin(rad(l.d))], A = S([l.x + u[0] * l.e0, l.y + u[1] * l.e0]), B = S([l.x + u[0] * l.e1, l.y + u[1] * l.e1]); if (l.ray && P.nodes[l.nj] && P.nodes[l.nj].off) return; if (l.br) { seg(A, B, C.wht, Math.max(1.5, 2 * z)); return; }   /* (0.31 : un trait blanc, pas un rail) */ seg(A, B, l.par ? "rgba(255,79,163,.2)" : "rgba(62,232,255,.16)", 13 * z); seg(A, B, l.par ? C.pink : C.rail, Math.max(2, 4 * z));
      if (l.ray) { if (l.arr) { const t = S([l.x + u[0] * 84, l.y + u[1] * 84]), e = Math.max(6, 9 * z); seg([t[0] + u[0] * e - u[1] * e, t[1] + u[1] * e + u[0] * e], t, C.wht, 2.5); seg([t[0] + u[0] * e + u[1] * e, t[1] + u[1] * e - u[0] * e], t, C.wht, 2.5); } return; }   /* (0.31 : un demi-rail : pas de chevrons de parallèles ; celui qui arrive porte une flèche vers son point) */
      if (!l.par) return; const on = P.nodes.filter(n => n.L.includes(l)).map(n => (n.x - l.x) * u[0] + (n.y - l.y) * u[1]); let last = -1e9;   // un rail parallèle : rose, et marqué de chevrons (jamais la couleur seule)
      for (let q = Math.ceil((l.e0 + 24) / 35) * 35; q < l.e1 - 24; q += 35) { if (q - last < 126 || on.some(o => Math.abs(o - q) < 88)) continue; last = q; const c = S([l.x + u[0] * q, l.y + u[1] * q]); if (!vis(c, 20)) continue; if (z < 0.5) continue; [-5 * z, 5 * z].forEach(o => { const t = [c[0] + u[0] * o, c[1] + u[1] * o], e = 7 * z; seg([t[0] - u[0] * e - u[1] * e, t[1] - u[1] * e + u[0] * e], t, C.wht, 2.5); seg([t[0] - u[0] * e + u[1] * e, t[1] - u[1] * e - u[0] * e], t, C.wht, 2.5); }); }
    });
    ctx.restore();
    const eq = eqParts(); if (eq && !eq.tour && P.sel && rel(P.nodes[P.sel.n], P.sel.k).type === "tri") { rel(P.nodes[P.sel.n], P.sel.k).at.concat([[P.sel.n, P.sel.k]]).forEach(([n2, k2]) => trgArc(P.nodes[n2], k2, S, z, C.yel, 5)); }   /* 0.39 : l'aide du triangle : ses 3 angles */ else if (eq && !eq.tour && P.sel && !/^(coin|half|equi)$/.test(rel(P.nodes[P.sel.n], P.sel.k).type)) { const nd = P.nodes[P.sel.n], r = rel(nd, P.sel.k), O = S([nd.x, nd.y]), a = rad(r.h0); seg(pol(O, 74 * z, a), pol(O, 74 * z, a + Math.PI), C.yel, 6); ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(O[0], O[1], 50 * z, a, a + Math.PI); ctx.stroke(); ctx.restore(); }   // l'aide se voit avant le calcul : la ligne droite que ces angles remplissent
    if (P.trg && P.sel && !P.wait && !P.lock && P.eqOn) { const r = rel(P.nodes[P.sel.n], P.sel.k); if (r && /^(iso|half|equi)$/.test(r.type)) isoMarks(S, z, "rgba(255,210,63,.6)"); }   /* 0.40 */
    if (P.sel && !P.wait && !P.lock) { const nd = P.nodes[P.sel.n], r = rel(nd, P.sel.k); if (st.bet === P.ai && !P.betDone && a && nd.tw) zmark(nd, P.sel.k, { type: "corr", n: P.nodes.indexOf(nd.tw), ko: st.betCo ? coK(nd, P.sel.k) : st.betRot ? (P.sel.k + 2) % 4 : P.sel.k }, S); else if (P.eqOn && r && (r.type === "corr" || r.type === "zed" || r.type === "coin")) zmark(nd, P.sel.k, r, S); }   // le pari : les 2 angles « à la même place » sont entourés ; après un raté : les 2 angles qui vont ensemble
    const zOf = (nd, j, o) => zmark(nd, j, { type: "zed", n: P.nodes.indexOf(nd.tw), ko: (j + 2) % 4 }, S, o), zIn = nd => [0, 1, 2, 3].filter(j => inner(nd, j));
    if (P.zs) { const nd = P.nodes[P.zs[0]], i = P.wait ? ZEND.indexOf(P.wait.s) : -1, tr = calm() ? 1 : E01(((P.wait ? P.wait.t : 9) - 0.25) / 1.6);   // le Z se montre après ses 2 nombres : il se trace (0.24), puis l'autre Z, dans l'autre sens
      if (i === 2) { zOf(nd, P.zs[1], { al: 0.3 }); const j = zIn(nd).find(x => x !== P.zs[1]); if (j != null) zOf(nd, j, { f: tr }); } else zOf(nd, P.zs[1], { f: i === 0 ? tr : 1 }); }
    else if (cp && /(^|[^A-ZÀ-Ý])Z([^A-ZÀ-Ý]|$)/.test(cp[0]) && !P.cq) {   /* 0.24 (l'adulte : « quand tu parles du Z, corrections ou consignes, montre-le ») : une phrase cite le Z : il est sur la figure. Celui de l'angle en jeu en clair, l'autre plus pâle ; si l'angle n'est dans aucun Z, les 2 Z de ces rails */
      const ref = P.pv ? [P.pv.n, P.pv.k] : P.sel ? [P.sel.n, P.sel.k] : null, ok4 = n => !!n && !!n.tw && n.sec.length === 4 && n.tw.sec.length === 4; let nd = ref ? P.nodes[ref[0]] : null; if (!ok4(nd)) nd = P.nodes.find(ok4) || null;
      if (!nd && P.nodes.some(n => n.kz)) { const A = P.nodes.find(n => n.kz), one = P.tz != null && A.zq[P.tz] ? P.tz : -1; A.kz.forEach(q => zmark(A, q, { type: "zed", n: A.zq[q].n, ko: A.zq[q].ko }, S, { al: one < 0 ? 0.62 : q === one ? 1 : 0.3 })); }   /* 0.39 : dans le triangle, les 2 Z passent par la pointe */
      else if (nd) { const inn = zIn(nd), mine = ref && P.nodes[ref[0]] === nd && inn.includes(ref[1]) ? ref[1] : -1; inn.forEach(j => { if (j !== mine) zOf(nd, j, { al: mine >= 0 ? 0.3 : 0.62 }); }); if (mine >= 0) zOf(nd, mine); } }
    if (P.pv) {   // la preuve : l'angle à prouver est entouré ; ce qu'il a choisi de regarder s'allume en jaune (la ligne droite, ou l'angle en face)
      const pv = P.pv, nd = P.nodes[pv.n], O = S([nd.x, nd.y]), arc = (q, lw) => { ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(O[0], O[1], 45 * z, rad(q.a0) + 0.07, rad(q.a0 + q.w) - 0.07); ctx.stroke(); ctx.restore(); };
      const mark = (n2, k2, dash, col, r0) => { const N = P.nodes[n2], Q = S([N.x, N.y]), q = N.sec[k2]; ctx.save(); ctx.strokeStyle = col || C.yel; ctx.lineWidth = dash ? 4 : 5; ctx.lineCap = "round"; if (dash) ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.arc(Q[0], Q[1], (r0 || 45) * z, rad(q.a0) + 0.07, rad(q.a0 + q.w) - 0.07); ctx.stroke(); ctx.restore(); };
      const nu = pv.point && pv.step === 2 && !pv.off.some(v => v >= 20);   /* montré du doigt, la règle pas encore dite : seuls les 2 angles sont entourés (le trait jaune dirait la règle à sa place) ; il vient après une règle refusée, et avec le DONC */
      if (nu) { arc(nd.sec[pv.k], 5); (pv.at || []).forEach(a => mark(a[0], a[1], false)); }
      else if (pv.path === "line") { const a = rad(pv.R.line.h0); seg(pol(O, 74 * z, a), pol(O, 74 * z, a + Math.PI), C.yel, 6); ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(O[0], O[1], 52 * z, a, a + Math.PI); ctx.stroke(); ctx.restore(); }
      if (!nu && pv.path === "face") arc(nd.sec[pv.R.face.ko], 5);
      if (!nu && (pv.path === "corr" || pv.path === "zed")) zmark(nd, pv.k, pv.R[pv.path], S);   // les 2 angles qui vont ensemble, d'un croisement à l'autre
      if (!nu && pv.path !== "line") arc(nd.sec[pv.k], 5);   // (sur la ligne droite, le demi-tour jaune l'entoure déjà)
      { const pr = pv.rw || pv.rk ? railPair(pv) : [], lseg = l => { const u = [Math.cos(rad(l.d)), Math.sin(rad(l.d))]; return [S([l.x + u[0] * l.e0, l.y + u[1] * l.e0]), S([l.x + u[0] * l.e1, l.y + u[1] * l.e1])]; };   /* 0.26 : les 2 rails parallèles : dits, ils restent soulignés de jaune (c'est une des choses qu'on sait) ; à l'aide, ou la 1re fois, ils battent */
        if (pv.rk) pr.forEach(l => { const [A, B] = lseg(l); seg(A, B, "rgba(255,210,63,.42)", 15 * z); });
        if (pv.rw && (pv.rh || !S5().rwv) && !P.wait && (calm() || Math.sin(now / 260) > -0.4)) pr.forEach(l => { const [A, B] = lseg(l); seg(A, B, "rgba(255,255,255,.4)", 17 * z); });
        if (pv.rw && pv.rc >= 0 && P.lines[pv.rc]) { const [A, B] = lseg(P.lines[pv.rc]); seg(A, B, "rgba(255,255,255,.75)", 9 * z); } }
      if (pv.point && pv.step === 1) {   // montrer du doigt : l'aide (les angles qui peuvent le dire, en pointillés) et le choix au clavier
        if (pv.help && (calm() || Math.sin(now / 260) > -0.4)) srcs(pv).forEach(a => mark(a[0], a[1], true)); if (pv.cur) mark(pv.cur[0], pv.cur[1], false, C.wht, 54);   /* le curseur du clavier : blanc, plus large, pour ne pas le confondre avec l'angle entouré */
      }
    }
    if (P.lq) lqDraw(S, z, now);   /* 0.42 */
    if (P.tp) tpDraw(S, z, now);   /* 0.41 */
    if (st.pr && !P.pv && P.pq && P.pq.length) { const N = P.nodes[P.pq[0][0]], Q = S([N.x, N.y]), q = N.sec[P.pq[0][1]]; ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(Q[0], Q[1], 45 * z, rad(q.a0) + 0.07, rad(q.a0 + q.w) - 0.07); ctx.stroke(); ctx.restore(); }   // « l'angle entouré » se voit déjà pendant les phrases du début
    if (P.iv && P.iv.gl) {   /* 0.27 : le rose glisse le long du rail qui coupe jusqu'au rail touché : il le couvre (parallèle) ou il le croise (pas parallèle). Seulement dans un plan dessiné juste. Dessiné AVANT les croisements : il passe sous les nombres */
      const g = P.iv.gl, l = P.lines[0], k = calm() ? 1 : E01(g.t / 1.1), A0 = P.nodes[g.a], B0 = P.nodes[g.b], ox = lerp(A0.x, B0.x, k) - P.nodes[0].x, oy = lerp(A0.y, B0.y, k) - P.nodes[0].y, u = [Math.cos(rad(l.d)), Math.sin(rad(l.d))], A = S([l.x + u[0] * l.e0 + ox, l.y + u[1] * l.e0 + oy]), B = S([l.x + u[0] * l.e1 + ox, l.y + u[1] * l.e1 + oy]);
      ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = C.ink; ctx.lineWidth = 9 * z; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); ctx.setLineDash([12 * z, 9 * z]); ctx.strokeStyle = C.pink; ctx.lineWidth = 5 * z; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); ctx.restore();
    }
    if (st && st.mt && P.mode === "play") {   /* 0.37 : les mots : le repère jaune, ce qui est trouvé (vert, coché), le dernier refus (orange, en pointillés) */
      const I = P.mt, ref = (st.mt[I ? I.i : 0] || {}).ref || [], line = (p, q, col, lw, dash) => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.restore(); };
      const tick = p => { ctx.save(); ctx.beginPath(); ctx.arc(p[0], p[1], 10, 0, 7); ctx.fillStyle = C.grn; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(p[0] - 4.5, p[1]); ctx.lineTo(p[0] - 1, p[1] + 3.5); ctx.lineTo(p[0] + 5, p[1] - 4); ctx.stroke(); ctx.restore(); };
      const band = (key, col, dash) => { const [n, k] = moN(key), nd = P.nodes[n], s = nd.sec[k], O = S([nd.x, nd.y]); ctx.save(); if (!dash) { ctx.globalAlpha = 0.34; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(O[0], O[1]); ctx.arc(O[0], O[1], 47 * z, rad(s.a0), rad(s.a0 + s.w)); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; } ctx.strokeStyle = col; ctx.lineWidth = 7 * z; if (dash) ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(O[0], O[1], 47 * z, rad(s.a0) + 0.05, rad(s.a0 + s.w) - 0.05); ctx.stroke(); ctx.restore(); return [O, s, nd]; };
      const rail = (i, col, dash) => { const l = P.lines[i], u = [Math.cos(rad(l.d)), Math.sin(rad(l.d))]; ctx.save(); ctx.globalAlpha = 0.6; line(S([l.x + u[0] * l.e0, l.y + u[1] * l.e0]), S([l.x + u[0] * l.e1, l.y + u[1] * l.e1]), col, 13 * z, dash); ctx.restore(); };
      if (ref.length) { const nd = P.nodes[ref[0][0]], O = S([nd.x, nd.y]), s0 = nd.sec[ref[0][1]], tot = ref.reduce((a, r) => a + nd.sec[r[1]].w, 0), a0 = rad(s0.a0), a1 = rad(s0.a0 + tot);
        ctx.save(); ctx.globalAlpha = 0.42; ctx.fillStyle = C.yel; ctx.beginPath(); ctx.moveTo(O[0], O[1]); ctx.arc(O[0], O[1], (ref.length > 1 ? 57 : 47) * z, a0, a1); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = C.yel; ctx.lineWidth = 7 * z; ctx.beginPath(); ctx.arc(O[0], O[1], (ref.length > 1 ? 57 : 47) * z, a0 + 0.05, a1 - 0.05); ctx.stroke(); ctx.restore();
        if (P.mtFx === "cotes") [a0, a1].forEach(a => line(O, [O[0] + 98 * z * Math.cos(a), O[1] + 98 * z * Math.sin(a)], C.yel, 6));
        if (P.mtFx === "sommet") { ctx.save(); ctx.beginPath(); ctx.arc(O[0], O[1], 10, 0, 7); ctx.fillStyle = C.yel; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); } }
      if (I) {
        I.got.forEach(key => { if (I.kind === "sec") { rail(+key, C.grn); const w = moRailPt(+key); if (w) tick(S(w)); return; } const [O, s, nd] = band(key, C.grn), k = moN(key)[1], m = nd.sec.length;
          if (I.kind === "adj" && I.ref.length) { const hi = I.ref[I.ref.length - 1][1], a = rad((hi + 1) % m === k ? s.a0 : s.a0 + s.w); line(O, [O[0] + 92 * z * Math.cos(a), O[1] + 92 * z * Math.sin(a)], C.grn, 5); }   /* (le côté en commun) */
          const ta = rad(s.a0 + Math.min(16, s.w / 3)); tick([O[0] + 47 * z * Math.cos(ta), O[1] + 47 * z * Math.sin(ta)]); });
        if (I.bad != null && !I.done) { if (I.kind === "sec") rail(+I.bad, C.ora, [9, 14]); else band(I.bad, C.ora, true); }
        if (I.sel != null && !I.done && I.kind === "sec") rail(+I.sel, C.yel);
      }
      (P.mtShow || []).forEach(key => band(key, C.ora, true));
      (P.mtHi || []).forEach(key => { const [n, k] = moN(key), nd = P.nodes[n], s = nd.sec[k], O = S([nd.x, nd.y]), r = 58 * z; ctx.save(); ctx.strokeStyle = C.wht; ctx.lineWidth = 4; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(O[0], O[1]); ctx.arc(O[0], O[1], r, rad(s.a0), rad(s.a0 + s.w)); ctx.closePath(); ctx.stroke(); ctx.restore(); });
      if (P.mtSq) { const nd = P.nodes[P.mtSq[0]], O = S([nd.x, nd.y]); squareAt(O, rad(nd.sec[P.mtSq[1]].a0), 1, 26 * z); }
    }
    if (P.ag) {   /* 0.34 : le grand carré (un angle droit) posé sur l'angle touché, sur celui qu'on vient de juger, et pendant les phrases qui le citent : un côté sur le 1er rail de l'angle, l'autre (jaune) à 90° */
      const I = P.ag, nd = P.nodes[I.n], O = S([nd.x, nd.y]), w = P.wait, L = [];
      if (!nd.tord) { if (!I.done) { if (I.coin && I.sel != null) L.push([I.sel, I.st]); if (I.show != null && I.show !== I.sel) L.push([I.show, I.coin ? 9 : I.st]); if (!w) (I.give || []).forEach(k => L.push([k, 9])); }
        if (w && w.ov != null) nd.sec.forEach((s, k) => { if (Array.isArray(w.ov) ? w.ov.includes(k) : s.ag === w.ov) L.push([k, w.t]); }); }
      L.forEach(([k, t]) => { const s = nd.sec[k], e = calm() ? 1 : E01(t / 0.35), R = 108 * z * (0.55 + 0.45 * e), a = rad(s.a0), u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], A = [O[0] + u[0] * R, O[1] + u[1] * R], B = [A[0] + v[0] * R, A[1] + v[1] * R], D = [O[0] + v[0] * R, O[1] + v[1] * R];
        ctx.save(); ctx.globalAlpha = e; ctx.beginPath(); ctx.moveTo(O[0], O[1]); ctx.lineTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(D[0], D[1]); ctx.closePath(); ctx.fillStyle = "rgba(244,241,255,.13)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.lineJoin = "round"; ctx.strokeStyle = C.wht; ctx.stroke(); ctx.restore();
        seg(O, D, C.yel, 4); squareAt(O, a, 1, 14 * z, C.yel); });
    }
    if (P.trg && P.trg.tk && P.trg.tk.length) trgTicks(S, z);   /* 0.40 */
    if (P.trg && P.trg.ab) trgAbc(S, z);   /* 0.42 : les lettres des 3 sommets */
    if (P.trg && P.tfx && P.wait) {   /* 0.39 : une phrase de fin du triangle montre ce qu'elle dit : la ligne droite de là-haut, les 2 Z, les 3 angles du triangle */
      const A = P.nodes.find(n => n.kz), tr = calm() ? 1 : E01((P.wait.t - 0.15) / 1.1);
      if (P.tfx === "line" && A) { const O = S([A.x, A.y]), a0 = rad(A.sec[(A.ki + 5) % 6].a0); seg(pol(O, 86 * z, a0), pol(O, 86 * z, a0 + Math.PI), C.yel, 6); ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(O[0], O[1], 58 * z, a0, a0 + Math.PI * Math.max(0.02, tr)); ctx.stroke(); ctx.restore(); }
      if (P.tfx === "zz" && A) { const t2 = calm() ? 2 : clamp((P.wait.t - 0.15) / 0.9, 0, 2); A.kz.forEach((q, i) => { const f = clamp(t2 - i, 0, 1); if (f > 0) zmark(A, q, { type: "zed", n: A.zq[q].n, ko: A.zq[q].ko }, S, { f }); }); }   /* (un Z, puis l'autre) */
      if (P.tfx === "tri") P.nodes.forEach(n => { if (n.trg) trgArc(n, n.ki, S, z, C.wht, 5); });
      if (P.tfx === "arcs") (P.tfa || []).forEach(i => { const n = P.nodes[i]; if (n && n.trg) trgArc(n, n.ki, S, z, C.yel, 5); });   /* 0.40 */
      if (P.tfx === "sq") P.nodes.forEach(n => { if (n.trg && n.sec[n.ki].sq) { const O = S([n.x, n.y]); ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(O[0], O[1], 36 * z, 0, TAU); ctx.stroke(); ctx.restore(); } });
      if (P.tfx === "sides" || P.tfx === "tk") (P.trg.tk || []).forEach(([i, j]) => seg(S(P.trg.V[i]), S(P.trg.V[j]), "rgba(255,210,63,.55)", 7 * z));
      if ((P.tfx === "base" || P.tfx === "base0") && P.trg.ap != null) { const [i, j] = [0, 1, 2].filter(q => q !== P.trg.ap); seg(S(P.trg.V[i]), S(P.trg.V[j]), "rgba(255,255,255,.8)", 7 * z); if (P.tfx === "base") [i, j].forEach(q => trgArc(P.nodes[q], P.nodes[q].ki, S, z, C.yel, 5)); }
      if (P.tfx === "swing" && P.trg.ap != null) {   /* un côté tourne autour de la pointe et se pose sur l'autre : la même longueur */
        const T = P.trg, [i, j] = [0, 1, 2].filter(q => q !== T.ap), A2 = S(T.V[T.ap]), B = S(T.V[i]), D = S(T.V[j]), a1 = Math.atan2(B[1] - A2[1], B[0] - A2[0]); let da = Math.atan2(D[1] - A2[1], D[0] - A2[0]) - a1; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
        const L = Math.hypot(B[0] - A2[0], B[1] - A2[1]), a = a1 + da * tr; seg(A2, B, "rgba(255,210,63,.4)", 6 * z); ctx.save(); ctx.strokeStyle = "rgba(255,210,63,.6)"; ctx.lineWidth = 2; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.arc(A2[0], A2[1], L, a1, a, da < 0); ctx.stroke(); ctx.restore(); seg(A2, pol(A2, L, a), C.yel, 6 * z); }
      if ((P.tfx === "fold" || P.tfx === "fold1") && P.trg.ap != null) {   /* le triangle se plie en 2 le long du trait qui part de la pointe : la moitié qui a son nombre se pose sur l'autre */
        const T = P.trg, bs = [0, 1, 2].filter(q => q !== T.ap), i = kn(P.nodes[bs[0]].sec[P.nodes[bs[0]].ki]) ? bs[0] : bs[1], j = bs[0] + bs[1] - i, A2 = S(T.V[T.ap]), B = S(T.V[i]), D = S(T.V[j]), M = [(B[0] + D[0]) / 2, (B[1] + D[1]) / 2], ul = Math.hypot(M[0] - A2[0], M[1] - A2[1]) || 1, u = [(M[0] - A2[0]) / ul, (M[1] - A2[1]) / ul], ff = P.tfx === "fold1" || calm() ? 1 : E01((P.wait.t - 0.2) / 1.2), kf = 1 - 2 * ff;
        const F = p => { const d = [p[0] - A2[0], p[1] - A2[1]], a = d[0] * u[0] + d[1] * u[1], b = -d[0] * u[1] + d[1] * u[0]; return [A2[0] + a * u[0] - kf * b * u[1], A2[1] + a * u[1] + kf * b * u[0]]; };
        const nd = P.nodes[i], q = nd.sec[nd.ki], Wd = [B]; for (let g = 0; g <= 8; g++) Wd.push(pol(B, 38 * z, rad(q.a0 + q.w * g / 8)));
        const poly = (pts, fill, stroke) => { ctx.save(); ctx.beginPath(); pts.forEach((p, n) => { const c = F(p); if (n) ctx.lineTo(c[0], c[1]); else ctx.moveTo(c[0], c[1]); }); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.stroke(); } ctx.restore(); };
        poly([A2, M, B], "rgba(255,210,63,.22)", C.yel); poly(Wd, "rgba(255,210,63,.8)", null);
        ctx.save(); ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(A2[0], A2[1]); ctx.lineTo(M[0], M[1]); ctx.stroke(); ctx.restore(); }
    }
    const zb = P.pan && !(P.dy > 1) ? [V.x + 58, U.vb - 106] : null;   // le coin des 2 boutons du zoom
    const chip = (str, lp, col, bg, bd) => {
      const fs = P.pv && P.pv.z0 !== undefined && z >= 0.78 ? Math.max(16, 17 * z) : 17 * z; if (fs < 10) { if (!vis(lp, 10)) return; ctx.beginPath(); ctx.arc(lp[0], lp[1], Math.max(3.5, 9 * z), 0, TAU); ctx.fillStyle = bg; ctx.fill(); if (bd) { ctx.lineWidth = 1.5; ctx.strokeStyle = bd; ctx.stroke(); } return; }   // de très loin : un point de la couleur de l'étiquette (les nombres ne se liraient plus)
      const hw = tw(str, fs, 900) / 2 + 7, top = Math.max(U.vt, capBot + 2), bot = eq && U.side ? U.vb : V.y + V.h, under = zb && lp[0] - hw < zb[0] && lp[1] + fs > zb[1], ok = fs >= 16 && !under && lp[0] - hw >= V.x && lp[0] + hw <= V.x + V.w && lp[1] - fs >= top && lp[1] + fs <= bot; if (!ok && (!vis(lp, 30) || lp[1] + fs > bot)) return;
      const b = text(str, lp[0], lp[1], { size: fs, wt: 900, col, bg, pad: 4 * Math.min(1, z), bd, noTxt: !ok }); if (ok) anchor(b, lp[0], lp[1], 6 * Math.max(1, z));
    };
    P.nodes.forEach((nd, n) => {
      const O = S([nd.x, nd.y]); if (!vis(O, 130) || nd.off || vieOff()) return;   /* (0.45 : la chose est seule : ni arc, ni nombre, ni point) */
      nd.sec.forEach((s, k) => {
        if (s.hid) return; const gs = (!!P.ag && !P.ag.done && P.ag.n === n && P.ag.sel === k) || (!!P.mt && !P.mt.done && P.mt.sel === n + "," + k), sel = (P.sel && P.sel.n === n && P.sel.k === k) || gs, isA = a && a[0] === n && a[1] === k, on = nd.mute ? !!s.ag : kn(s), lp = S([s.lx, s.ly]);
        ctx.save(); ctx.strokeStyle = gs ? C.yel : on ? C.wht : sel || isA ? C.yel : "rgba(244,241,255,.4)"; ctx.lineWidth = 2.5; if (!on && !sel) ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.arc(O[0], O[1], 38 * z, rad(s.a0), rad(s.a0 + s.w)); ctx.stroke(); ctx.restore();
        if (nd.ray) return;   /* (0.31 : un point de « tout droit ? » : ses nombres sont dessinés à part, toujours lisibles) */
        if (s.ag && !nd.mute) { ctx.save(); ctx.strokeStyle = C.wht; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(O[0], O[1], 44 * z, rad(s.a0) + 0.06, rad(s.a0 + s.w) - 0.06); ctx.stroke(); ctx.restore(); }   /* (0.34 : un angle trié qui garde son nombre : un 2e arc le marque) */
        if (s.sq && Math.abs(s.w - 90) > 1) { const u = [Math.cos(rad(s.a0)), Math.sin(rad(s.a0))], v = [Math.cos(rad(s.a0 + s.w)), Math.sin(rad(s.a0 + s.w))], q = 15 * z; use("carre"); ctx.save(); ctx.strokeStyle = C.wht; ctx.lineWidth = 3; ctx.lineJoin = "miter"; ctx.beginPath(); ctx.moveTo(O[0] + u[0] * q, O[1] + u[1] * q); ctx.lineTo(O[0] + (u[0] + v[0]) * q, O[1] + (u[1] + v[1]) * q); ctx.lineTo(O[0] + v[0] * q, O[1] + v[1] * q); ctx.stroke(); ctx.restore(); return; }   /* 0.42 : sur une figure à main levée, l'angle droit n'est pas dessiné droit : le petit carré suit les 2 côtés */
        if (s.sq || s.ag === "d") return squareAt(O, rad(s.a0), 1, 14 * z);
        if (P.cq && P.cq.done && n === P.cq.b) return;   // (le calque posé porte les nombres)
        if (s.r > 58 && (nd.mute ? on : on || sel || !P.cib || s.tg)) seg(pol(O, 41 * z, rad(s.bis)), pol(O, (s.r - 15) * z, rad(s.bis)), "rgba(244,241,255,.5)", 1.5);   // un nombre loin de son angle (angle étroit) : un fil le relie
        if (nd.mute) { if (s.ag) chip(agNm(s.ag), lp, C.ink, C.wht); return; }   /* (0.34 : pas de nombre ici : le mot de sa sorte, une fois trié) */
        if (rapHid(n, s)) return;   /* 0.35 */
        if (s.g && s.ci != null) chip(s.val + "°", lp, CHIP[s.ci][1], CHIP[s.ci][0]);   /* 0.39 */
        else if (s.g) chip(s.val + "°", lp, C.ink, moIsRef(n, k) ? C.yel : C.wht);   /* (0.37 : le nombre de l'angle jaune est sur fond jaune) */
        else if (s.lit) { const c = CHIP[nd.vals.indexOf(s.val) % 4]; chip(s.val + "°", lp, c[1], c[0]); }
        else if (sel) chip(P.typed ? P.typed + "°" : "?", lp, C.ink, C.yel);
        else if (vieOff()) { }   /* 0.45 : pas de « ? » avant les rails */
        else if (!P.cib || s.tg) { use("question"); const bl = isA && !calm() && Math.sin(now / 260) > 0; chip("?", lp, bl ? C.ink : C.wht, bl ? C.yel : "rgba(22,26,54,.94)", (s.tg && P.cib) || isA ? C.yel : C.dim); }
      });
      if (P.rp && P.rp.on && P.rp.on.n === n) { /* 0.35 : le centre du rapporteur est dessiné là */ } else if (vieOff()) { } else if (nd.done && !nd.trg && !P.vie) rider(O[0], O[1], -Math.PI / 2, 0.72 * z, LOOKS[n % LOOKS.length]);   /* (0.39 : pas de rider sur un sommet du triangle : il cachait l'angle) */ else { ctx.beginPath(); ctx.arc(O[0], O[1], Math.max(3, 5 * z), 0, TAU); ctx.fillStyle = C.wht; ctx.fill(); }
    });
    if (P.rp && P.rp.on) rapDraw(S, z, now, U, V);   /* 0.35 */
    if (P.pv && P.pv.pts) { use("lettres"); P.pv.pts.forEach(q => { const c = S([q.x, q.y]); if (!vis(c, 14)) return; const inn = c[0] - 13 >= V.x && c[0] + 13 <= V.x + V.w - (U.side ? 30 : 0) && c[1] - 13 >= Math.max(U.vt, capBot + 2) && c[1] + 13 <= U.vb; ctx.beginPath(); ctx.arc(c[0], c[1], 12, 0, TAU); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.wht; ctx.stroke(); text(lt(q.key), c[0], c[1] + 1, { size: 16, wt: 900, col: C.wht, noTxt: !inn }); }); }   /* 0.17 : les points qui nomment les angles de cette preuve, chacun avec sa lettre */
    if (st.tap && a && !P.sel && !P.wait && !P.lock && P.idle > 1.2) { const s = P.nodes[a[0]].sec[a[1]], h = S([s.lx, s.ly]); handShape(h[0] + 10, h[1] + 26 + 4 * Math.sin(now / 300), 0.95, true); P.handOn = true; }
    else if (P.pan && !P.panned && !P.sel && !P.wait && !P.lock && !P.pv && P.idle > 2.2 && !a) { handShape(c0[0] + 46 * Math.sin(now / 520), c0[1] + V.h * 0.3, 0.9, true); P.handOn = true; }
    else if (P.pv && P.pv.point && P.pv.step === 1 && !m.ptv && !P.wait && !P.msg && P.idle > 3) { const a = srcs(P.pv)[0]; if (a) { const s = P.nodes[a[0]].sec[a[1]], h = S([s.lx, s.ly]); handShape(h[0] + 10, h[1] + 26 + 4 * Math.sin(now / 300), 0.95, true); P.handOn = true; } }   /* la toute 1re fois : la main montre le geste */
    else if (P.tp && P.tp.step === 1 && !(QR() & 4) && !P.wait && !P.msg && P.idle > 3) { const g = P.tp.sets[0].need.find(g0 => !g0.some(x => P.tp.got.includes(x))); if (g) { const h = S(tpPt(g[0])); handShape(h[0] + 10, h[1] + 26 + 4 * Math.sin(now / 300), 0.95, true); P.handOn = true; } }   /* 0.41 : la toute 1re preuve d'un triangle : la main montre le geste */
    else if (P.pv && P.pv.rw && !m.rwv && !P.wait && !P.msg && P.idle > 3) { const h = railPt(P.pv, S, "par", [V.x, U.vt, V.w - (U.side ? 30 : 0), U.vb - U.vt]); if (h) { handShape(h[0] + 10, h[1] + 26 + 4 * Math.sin(now / 300), 0.95, true); P.handOn = true; } else P.handOn = false; }   /* 0.26 : la toute 1re fois, la main montre un rail parallèle */
    else P.handOn = false;
    if (P.cq) {   // le calque : une copie du 1er croisement (ses 4 parts, ses 2 rails) qu'il fait glisser le long du rail commun, jusqu'à l'autre
      const q = P.cq, A = P.nodes[q.a], B = P.nodes[q.b], g = [lerp(A.x, B.x, q.u), lerp(A.y, B.y, q.u)], O = S(g), vals = A.vals || [], ph = q.rot ? q.u * Math.PI * (q.sg || 1) : 0, all = vals.concat(A.sec.map(s => s.val).filter((v, i, L) => !vals.includes(v) && L.indexOf(v) === i)), ci = s => Math.max(0, all.indexOf(s.val)) % 4, tr = (x, y) => [x * Math.cos(ph) - y * Math.sin(ph), x * Math.sin(ph) + y * Math.cos(ph)];   // (rot : le calque tourne d'un demi-tour en glissant)
      ctx.save(); ctx.globalAlpha = 0.14; ctx.fillStyle = C.wht; ctx.beginPath(); ctx.arc(O[0], O[1], 70 * z, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = "rgba(244,241,255,.8)"; ctx.lineWidth = 2; ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.arc(O[0], O[1], 70 * z, 0, TAU); ctx.stroke(); ctx.restore();
      A.sec.forEach(s => wedge(O, 38 * z, rad(s.a0) + ph, rad(s.a0 + s.w) + ph, FILL[ci(s)].replace(/[\d.]+\)$/, ".82)")));
      A.L.forEach(l => { const an = rad(l.d) + ph; seg(pol(O, 66 * z, an), pol(O, 66 * z, an + Math.PI), C.wht, 3); });
      if (q.done) A.sec.filter(kn).forEach(s => { const c = CHIP[ci(s)], d = tr(s.lx - A.x, s.ly - A.y); chip(s.val + "°", [O[0] + d[0] * z, O[1] + d[1] * z], c[1], c[0]); });   // (seulement les nombres déjà connus)
      if (q.co && q.done) { const kg = coK(B, q.k), a0 = rad((q.k + 1) % 4 === kg ? B.sec[q.k].a0 : B.sec[kg].a0), Q = S([B.x, B.y]); seg(pol(Q, 74 * z, a0), pol(Q, 74 * z, a0 + Math.PI), C.yel, 6); ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(Q[0], Q[1], 50 * z, a0, a0 + Math.PI); ctx.stroke(); ctx.restore(); chip("?", S([B.sec[q.k].lx, B.sec[q.k].ly]), C.ink, C.yel); }   /* 0.29 : le calque posé (l'angle entouré garde son « ? » par-dessus) : la ligne droite que le nombre connu et l'angle entouré remplissent à eux 2 */
      if (!P.drag && (q.seen ? P.idle > 2.4 : P.idle > 1.2 && !P.wait)) { const u = (now / 1700) % 1, T = q.done ? A : B, h = q.turn ? pol(O, 58 * z, rad(A.L[0].d) + Math.PI * (q.sg || 1) * (q.done ? 1 - u : u)) : S([lerp(g[0], T.x, u), lerp(g[1], T.y, u)]);   /* la main : vers l'autre croisement ; une fois posé, elle montre le retour (on peut le refaire) */ handShape(h[0] + 8, h[1] + 24, 0.95, true); P.handOn = true; }
    }
    ctx.restore();
    // les textes et les boutons
    if (U.side) { const g = ctx.createLinearGradient(V.w - 30, 0, V.w + 8, 0); g.addColorStop(0, "rgba(9,11,24,0)"); g.addColorStop(1, "rgba(9,11,24,.96)"); ctx.fillStyle = g; ctx.fillRect(V.w - 30, 0, W, H); ctx.fillStyle = "rgba(9,11,24,.96)"; ctx.fillRect(V.w + 8, 0, W, H); }
    const cb = consBtn(P.msg && P.msg.col !== C.grn && !P.wait && !(P.zt < 0.6 && !P.cq && !P.pv && !P.lock) && base() ? P.msg : null), cx0 = casesX(cb);
    if (((st.card && P.run !== "conf") || st.pcase || st.tcase || st.ocase || st.gcase || st.rcase || st.ycase || st.qcase || st.lcase || st.gare) && cx0 >= 0) { use("cases"); const nc = st.gare ? m.xc || 0 : st.lcase ? m.lc || 0 : st.qcase ? m.qc || 0 : st.ycase ? m.yc || 0 : st.rcase ? m.rc || 0 : st.gcase ? m.gc || 0 : st.ocase ? m.oc || 0 : st.tcase ? m.tc || 0 : st.pcase ? m.pc || 0 : (isJ() ? m.jc : m.c) || 0; for (let i = 0; i < 3; i++) { const x = cx0 + i * 27, y = 15; rr(x, y, 21, 29, 5); if (i < nc) { ctx.fillStyle = C.grn; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 5, y + 15); ctx.lineTo(x + 9, y + 20); ctx.lineTo(x + 16, y + 9); ctx.stroke(); } else { ctx.fillStyle = "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke(); } } }
    if (U.side) { ctx.fillStyle = "rgba(9,11,24,.6)"; rr(4, 4, 90, 52, 14); ctx.fill(); }
    if (SAVE.dev && P.mode === "play" && !(cb && W < 520)) { const x = W - (JOURNAL0 ? 112 : 60) - 92, o = { size: 20, fill: C.bg2, col: C.yel, bd: C.yel }; btn("p:dv0", "<", x, 8, 44, 44, o); btn("p:dv1", ">", x + 48, 8, 44, 44, o); }   // l'accès adulte : le moment d'avant, le moment d'après
    if (P.pan && !(P.dy > 1) && !P.als && !(P.ivs && (P.iv || P.wait)) && !(P.pv && P.pv.pts && P.pv.pts.some(q => { const c = S([q.x, q.y]); return c[0] < V.x + 66 && c[1] > U.vb - 114 && c[1] < U.vb + 12; }))) { const o = on =>   /* 0.18 : si la vue n'a pas pu écarter une lettre des 2 boutons du zoom (petit écran), ce sont les boutons qui s'effacent le temps de la preuve (on peut toujours pincer) */ ({ size: 24, fill: C.bg2, col: on ? C.wht : C.dim, bd: C.dim }), x = V.x + 8, y = U.vb - 100; btn("p:zp", "+", x, y, 44, 44, o(P.zt < 1.49)); btn("p:zm", "−", x, y + 48, 44, 44, o(P.zt > P.zmin + 0.01)); }
    P.fl = [];
    if (P.iv && P.iv.q && P.iv.pick != null) [[0, P.iv.k], [P.iv.pick, P.iv.tk]].forEach(([n, k]) => { const nd = P.nodes[n], q = nd.sec[k], c = S([nd.x, nd.y]); ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(c[0], c[1], 45 * z, rad(q.a0) + 0.07, rad(q.a0 + q.w) - 0.07); ctx.stroke(); ctx.restore(); });   /* 0.30 : pendant « comment tu le sais ? », les 2 angles dont on parle portent un arc jaune (dessiné avant les nombres : il ne les couvre pas) */
    if (P.ivs && z < 0.85) { const I = P.ivs; [[0, I.k]].concat(I.cand.map(i => [i, I.tk])).forEach(([n, k]) => { const q = P.nodes[n].sec[k]; if (!kn(q)) return; const c = S([q.lx, q.ly]), t = q.val + "°", w = 46; c[0] = clamp(c[0], V.x + 26, V.x + V.w - 26); rr(c[0] - w / 2, c[1] - 14, w, 28, 9); ctx.fillStyle = n ? C.grn : C.wht; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.ink; ctx.stroke(); if (P.iv && P.iv.q && (n === 0 || n === P.iv.pick)) { rr(c[0] - w / 2 - 4, c[1] - 18, w + 8, 36, 12); ctx.lineWidth = 3; ctx.strokeStyle = C.yel; ctx.stroke(); } /* 0.30 : les 2 nombres dont parle « comment tu le sais ? » sont cerclés de jaune */ text(t, c[0], c[1] + 1, { size: 16, wt: 900, col: C.ink }); }); }   /* 0.27 : de loin, les nombres qui comptent (celui du rose, ceux des angles entourés allumés) restent lisibles */
    if (P.als) {   /* 0.31 : « tout droit ? » : les nombres toujours lisibles ; le rail refusé souligné d'orange, celui du clavier de blanc, le bon bat après 2 refus ; la ligne droite qui se trace ; les 3 points et leurs lettres */
      const I = P.al, w = P.wait, lseg = l => { const u = [Math.cos(rad(l.d)), Math.sin(rad(l.d))]; return [S([l.x + u[0] * l.e0, l.y + u[1] * l.e0]), S([l.x + u[0] * l.e1, l.y + u[1] * l.e1])]; }, blue = j => P.nodes[j].L.find(l => l.bl);
      if (I && !I.done) { I.no.forEach(j => { if (!blue(j).par) { const [A, B] = lseg(blue(j)); seg(A, B, "rgba(255,154,60,.38)", 15 * z); } });
        if (I.rh) I.good.forEach(j => { const [A, B] = lseg(blue(j)); seg(A, B, "rgba(255,210,63," + (calm() ? 0.5 : 0.3 + 0.3 * Math.abs(Math.sin(now / 300))) + ")", 15 * z); });
        if (I.rc >= 0) { const [A, B] = lseg(blue(I.rc)); seg(A, B, "rgba(255,255,255,.75)", 9 * z); } }
      if (I && I.done && I.gl && w) {   /* (plan dessiné juste) la ligne droite qui continue le rose se trace : le bleu est dessus, ou il s'en écarte */
        const autre = /^L'AUTRE : /.test(w.s), k = calm() ? 1 : E01(w.t / 1.1); I.cand.forEach(j => { const mine = j === I.pick; if (!mine && !(autre || I.gl2)) return; const nd = P.nodes[j], f = (mine ? (/^OUI : /.test(w.s) ? k : 1) : autre ? k : 1), A = S([nd.x, nd.y]), B = S([nd.x + 128 * f, nd.y]); ctx.save(); ctx.lineCap = "round"; ctx.setLineDash([10 * z, 8 * z]); ctx.strokeStyle = C.yel; ctx.lineWidth = Math.max(2.5, 4 * z); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); ctx.restore(); }); if (autre) I.gl2 = true; }
      if (I) P.nodes.forEach((nd, j) => { if (!nd.ray || nd.off) return; const O = S([nd.x, nd.y]), bl = nd.L.find(l => l.bl), su = I.sums[j] != null, me = I.ph === "sum" && I.cur === j, r = Math.max(17, 21 * z); ctx.save(); ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(O[0], O[1], r, Math.PI, rad(bl.d), nd.sg < 0);   /* le petit arc près du point : tout l'angle, du rose au bleu (comme chez les angles voisins) ; il s'allume quand sa somme est écrite */
        ctx.strokeStyle = su ? C.yel : me ? "rgba(255,210,63," + (calm() ? 0.9 : 0.45 + 0.5 * Math.abs(Math.sin(now / 300))) + ")" : "rgba(255,255,255,.55)"; ctx.lineWidth = su || me ? 5 : 2.5; if (!su) ctx.setLineDash([5, 6]); ctx.stroke(); ctx.restore(); });
      alChips(S, z).forEach(c => { rr(c.x - c.w / 2, c.y - 14, c.w, 28, 9); ctx.fillStyle = c.sum ? C.yel : C.wht; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.ink; ctx.stroke(); text(c.t, c.x, c.y + 1, { size: 16, wt: 900, col: C.ink }); });
      if (I && I.done && w && /ALIGNÉS|\^/.test(w.s)) {   /* les 3 points A, O, B (et C, D sur les traits blancs quand la phrase nomme les angles) */
        const nd = P.nodes[I.pick], hb = nd.sec.find(q => q.hid), hv = [Math.cos(rad(hb.bis)), Math.sin(rad(hb.bis))], ray = i => { const l = nd.L[i], u = [Math.cos(rad(l.d)), Math.sin(rad(l.d))]; return S([nd.x + u[0] * (l.br ? 80 : 118), nd.y + u[1] * (l.br ? 80 : 118)]); }, m = nd.L.length - 1, O = S([nd.x, nd.y]);
        if (nd.tv.reduce((a, b) => a + b, 0) === 180 && /^3 POINTS SUR/.test(w.s)) { const k = calm() ? 1 : E01(w.t / 1.1), A = ray(0), B = ray(m); seg(A, [lerp(A[0], B[0], k), lerp(A[1], B[1], k)], "rgba(255,210,63,.7)", 9 * z); }
        const lettre = (c, t, dx, dy) => { ctx.beginPath(); ctx.arc(c[0], c[1], 4, 0, TAU); ctx.fillStyle = C.wht; ctx.fill(); const x = c[0] + dx, yy = c[1] + dy; ctx.beginPath(); ctx.arc(x, yy, 12, 0, TAU); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.wht; ctx.stroke(); text(t, x, yy + 1, { size: 16, wt: 900, col: C.wht }); };
        lettre(ray(0), "A", hv[0] * 17, hv[1] * 17); lettre(O, "O", hv[0] * 17, hv[1] * 17); lettre(ray(m), "B", hv[0] * 17, hv[1] * 17);
        if (/\^/.test(w.s)) for (let i = 1; i < m; i++) { const l = nd.L[i], u = [Math.cos(rad(l.d)), Math.sin(rad(l.d))]; lettre(ray(i), "CD"[i - 1], u[0] * 17, u[1] * 17); }
      }
    }
    if (P.iv) {   /* 0.27 : « parallèles ou pas » : le rail refusé est souligné d'orange, le rail du clavier de blanc, le bon rail bat après 2 refus ; et les nombres qui comptent (celui du rose, ceux des angles entourés) restent lisibles quand la vue a reculé */
      const I = P.iv, lseg = l => { const u = [Math.cos(rad(l.d)), Math.sin(rad(l.d))]; return [S([l.x + u[0] * l.e0, l.y + u[1] * l.e0]), S([l.x + u[0] * l.e1, l.y + u[1] * l.e1])]; };
      if (!I.done) { I.no.forEach(i => { if (!P.lines[i].par) { const [A, B] = lseg(P.lines[i]); seg(A, B, "rgba(255,154,60,.38)", 15 * z); } });
        if (I.rh) I.good.forEach(i => { const [A, B] = lseg(P.lines[i]); seg(A, B, "rgba(255,210,63," + (calm() ? 0.5 : 0.3 + 0.3 * Math.abs(Math.sin(now / 300))) + ")", 15 * z); });
        if (I.rc > 0 && P.lines[I.rc]) { const [A, B] = lseg(P.lines[I.rc]); seg(A, B, "rgba(255,255,255,.75)", 9 * z); } }
      if (!I.done && !P.wait && !P.msg && P.idle > 6 && I.rh) { const h = invPt(I.good[0], S, [V.x, U.vt, V.w - (U.side ? 30 : 0), U.vb - U.vt]); if (h) { handShape(h[0] + 10, h[1] + 26 + 4 * Math.sin(now / 300), 0.95, true); P.handOn = true; } }
    }
    if (!P.cq && !P.lock && !P.pv) {   /* (0.26 : pas pendant une preuve : la flèche invitait à partir ailleurs au milieu de la question, et, sur un petit écran, elle se posait sur un angle ou un rail à toucher : la vue sautait à un autre croisement) */   // tout ce qui se voit est allumé, mais il en reste ailleurs : une flèche au bord, qu'on peut toucher (son journal : il allumait tout, la 4e cible était hors de l'écran)
      const x0 = V.x + 28, x1 = V.x + V.w - (U.side ? 46 : 28), y0 = U.vt + 28, y1 = U.vb - 28, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, out = []; let here = false;
      const lab = q => { const lp = S([q.lx, q.ly]); return lp[0] > V.x + 24 && lp[0] < V.x + V.w - (U.side ? 40 : 24) && lp[1] > U.vt + 20 && lp[1] < U.vb - 20; };   /* l'étiquette « ? » de cet angle se voit en entier */
      P.nodes.forEach((nd, n) => { const nds = nd.sec.filter(need); if (!nds.length) return; const O = S([nd.x, nd.y]); if (nds.some(lab) || (O[0] > x0 && O[0] < x1 && O[1] > y0 && O[1] < y1)) here = true; else out.push([n, O]); });   /* « à l'écran » : une étiquette à allumer s'y voit, ou le croisement est bien dedans */
      if (!here) out.sort((a, b) => Math.hypot(a[1][0] - cx, a[1][1] - cy) - Math.hypot(b[1][0] - cx, b[1][1] - cy)).forEach(([n, O]) => {   // (le plus près d'abord ; 2 flèches ne se montent jamais dessus : la plus proche suffit)
        const dx = O[0] - cx, dy = O[1] - cy, t = Math.min(dx ? (dx > 0 ? x1 - cx : x0 - cx) / dx : 1e9, dy ? (dy > 0 ? y1 - cy : y0 - cy) / dy : 1e9); let ax = cx + dx * t, ay = cy + dy * t; if (P.pan && ax < V.x + 82 && ay > U.vb - 130) ax = V.x + 82;
        /* 0.27 : une flèche ne se pose jamais sur un angle éteint qui se touche (vu dans LES CIBLES, couché : aucune cible à l'écran, donc une flèche, posée sur l'étiquette d'un angle qui n'est pas une cible ; le doigt touchait la flèche, la vue partait). Elle glisse le long de son bord jusqu'à une place libre ; s'il n'y en a pas, elle n'est pas dessinée. */
        { const sur = (x, y) => [[0, 0], [18, 0], [-18, 0], [0, 18], [0, -18]].some(([ox, oy]) => { const w = W2([x + ox, y + oy]), r = secAt(w); if (!r) return false; const nd = P.nodes[r[0]], q = nd.sec[r[1]]; return !kn(q) && (Math.hypot(w[0] - q.lx, w[1] - q.ly) < 30 || Math.hypot(w[0] - nd.x, w[1] - nd.y) < rho(q.w) + 12); });
          if (sur(ax, ay)) { const hor = Math.abs(ay - y0) < 1 || Math.abs(ay - y1) < 1; let ok = null; for (const d of [26, -26, 52, -52, 78, -78, 104, -104, 130, -130]) { const x = hor ? ax + d : ax, y = hor ? ay : ay + d; if (x < x0 || x > x1 || y < y0 || y > y1 || (P.pan && x < V.x + 82 && y > U.vb - 130) || sur(x, y)) continue; ok = [x, y]; break; } if (!ok) return; ax = ok[0]; ay = ok[1]; } }
        if (P.fl.length >= 3 || P.fl.some(f => Math.hypot(f.x - ax, f.y - ay) < 50)) return;   /* 3 flèches au plus (les plus proches) : sur un petit écran, plus cacherait le plan */
        const bob = calm() ? 0 : 3 * Math.sin(now / 240), an = Math.atan2(dy, dx); ctx.save(); ctx.translate(ax + Math.cos(an) * bob, ay + Math.sin(an) * bob); ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.fillStyle = "rgba(16,19,42,.94)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.yel; ctx.stroke(); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-8, -10); ctx.lineTo(-3, 0); ctx.lineTo(-8, 10); ctx.closePath(); ctx.fillStyle = C.yel; ctx.fill(); ctx.restore();   /* un rond qui se touche, une flèche dedans */
        hit("p:n" + n, ax - 22, ay - 22, 44, 44); P.fl.push({ n, x: ax, y: ay });
      });
    }
    if (P.cq && P.cq.seen && P.wait) text(P.cq.turn ? "TU PEUX LE REFAIRE TOURNER." : "TU PEUX LE REFAIRE GLISSER.", U.eq[0], U.eq[1], { size: 16, wt: 700, col: C.yel });   // le calque posé se rejoue, autant qu'on veut, avant SUITE
    if (cp) { if (capBot > U.vt) { ctx.fillStyle = "rgba(11,13,26,.95)"; ctx.fillRect(0, U.vt - 1, W, capBot - U.vt + 7); } para(cp[0], U.cap[0], U.cap[1], U.cap[2], cy1, cp[1], (P.tp || P.lq) && U.side ? 16 : 19); }   /* 0.41 : couché, la preuve du triangle s'écrit en 16 : ses lignes tiennent sans se recouper */
    if (eq) { if (U.side) { ctx.fillStyle = "rgba(9,11,24,.96)"; rr(U.eq[0] - U.eq[2] / 2, U.eq[1] - 22, U.eq[2], 44, 12); ctx.fill(); } eqLine(eq, U.eq[0], U.eq[1], U.eq[2] - 16, eq.tour ? 0 : 180); }
    if (P.wait) { if (U.side) FILM.panel(P.wait, 8, U.vt, V.w - 8, U.vb); else FILM.panel(P.wait, 12, Math.max(U.vt, capBot + 8), W - 12, U.go[1] - 12); FILM.rem = Math.max(FILM.rem, wneed(P.wait) - P.wait.t, 0);
      if (P.wait.t > wneed(P.wait)) btn("p:go", "SUITE", ...U.go, { size: 22, fill: C.grn }); else hit("p:go", ...U.go); }
    else if (P.cs) { if (!P.cs.done) btn("p:go", "C'EST TRACÉ", ...U.go, P.cs.moved || P.cs.given ? { size: 22 } : { size: 22, fill: C.bg2, col: C.wht, bd: C.dim }); }   /* 0.36 : pas de pavé, un seul bouton */
    else if (P.mt && !P.mt.done) moPad(U);   /* 0.37 : les mots : pas de pavé, un seul bouton */
    else if (P.ag && !P.ag.done) agPad(U);   /* 0.34 : on ne calcule plus : le pavé s'efface, un seul bouton */
    else if (P.lq) lqPad(U);   /* 0.42 */
    else if (P.tp) tpPad(U);   /* 0.41 */
    else if (P.pv) pvPad(U);
    else if (P.cq) { if (!P.cq.done && P.idle > 8) btn("p:go", P.cq.turn ? "TOURNE POUR MOI" : "GLISSE POUR MOI", ...U.go, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); }   // (jamais bloqué : si rien ne bouge, un bouton le fait avancer)
    else if (P.al && P.al.ph === "sum") keypad(U);
    else if (P.al) { if (!P.al.done && !P.al.rh && (P.al.miss || P.idle > 14)) btn("p:aide", "MONTRE-MOI", ...U.go, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); }
    else if (P.iv && P.iv.q) ivPad(U);
    else if (P.iv) { if (!P.iv.done && !P.iv.rh && (P.iv.miss || P.idle > 14)) btn("p:aide", "MONTRE-MOI", ...U.go, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim }); }   /* (0.27 : on ne calcule plus : le pavé s'efface ; jamais bloqué : MONTRE-MOI fait battre le bon rail) */
    else if (KNOWN.has("pave")) { if (vieOff()) { ctx.save(); ctx.globalAlpha = 0.3; keypad(U); ctx.restore(); } else keypad(U); }   /* (0.45 : le pavé est pâle tant qu'il ne sert pas) */
  };
  P.etat = () => { const m = SAVE.pl || {}; return { iv: !!m.iv, cv: !!m.cv, kv: !!m.kv, av: !!m.av, tv: !!m.tv, tc: m.tc || 0, tdir: P.tdir, ov: !!m.ov, or: !!(m.or || m.ov), oc: m.oc || 0, odir: P.odir, gv: !!m.gv, gr: m.gr || 0, gc: m.gc || 0, gdir: P.gdir, mv: !!m.mv, mr: m.mr || 0, mc: m.mc || 0, mdir: P.mdir, bv: !!m.bv, bc: m.bc || 0, sdir: P.sdir, wv: !!m.wv, wc: m.wc || 0, wr: m.wr || 0, wdir: P.wdir, rv: !!m.rv, rr: m.rr || 0, rc: m.rc || 0, rdir: P.rdir, yv: !!m.yv, yr: m.yr || 0, yc: m.yc || 0, ydir: P.ydir, qv: !!m.qv, qr: m.qr || 0, qc: m.qc || 0, qdir: P.qdir, lv: !!m.lv, lr: m.lr || 0, lc: m.lc || 0, xv: !!m.xv, xc: m.xc || 0, vv: !!m.vv, vp: m.vp || 0, vdir: P.vdir, bdir: P.bdir, xdir: P.xdir, adir: P.adir, ddir: P.ddir, idir: P.idir, jopen: !!m.card || P.jdir, jcard: m.jcard || null, jc: m.jc || 0, confJ: canConfJ(), jv: !!m.jv, zv: !!m.zv, jdir: P.jdir, open: !!SAVE.card3 || P.direct, lit: (m.card ? 1 : 0) + (m.jcard ? 1 : 0), card: m.card || null, c: m.c || 0, b: m.b || 0, conf: canConf(), libre: !!m.card || P.direct, vu: !!m.vu, pv: !!m.pv, pvOn: !!m.pvOn, pc: m.pc || 0, pvu: !!m.pvu, pdir: P.pdir, prh: !!m.prh, ptv: !!m.ptv }; };
  P.st = () => {
    const st = cur(), U = bui(), V = U.V, c0 = U.c0, z = P.z || 1, S = p => [c0[0] + (p[0] - P.cam[0]) * z, c0[1] + (p[1] - P.cam[1]) * z], m = S5(), top = U.vt, inV = q => q[0] > V.x + 6 && q[0] < V.x + V.w - 6 && q[1] > top + 6 && q[1] < U.vb - 6, a = ask(), eq = eqParts();
    const ivS = P.iv ? { on: !P.iv.done, mode: P.iv.mode, kind: P.iv.kind, cand: P.iv.cand.slice(), good: P.iv.good.slice(), no: P.iv.no.slice(), miss: P.iv.miss, rh: !!P.iv.rh, q: P.iv.q ? { opts: P.iv.q.opts.slice(), off: P.iv.q.off.slice(), bon: P.iv.q.opts.indexOf(P.iv.kind), labs: P.iv.q.opts.map(ivLab) } : null, rc: P.iv.rc, gl: P.iv.gl ? [P.iv.gl.a, P.iv.gl.b, +P.iv.gl.t.toFixed(2)] : null, k: P.iv.k, tk: P.iv.tk, par: P.lines.map(l => !!l.par), pk: P.lines.map((l, i) => invPt(i, S, [V.x, U.vt, V.w - (U.side ? 30 : 0), U.vb - U.vt])) } : null;
    const alS = P.al ? { on: !P.al.done && P.al.ph === "pick", mode: P.al.mode, cand: P.al.cand.slice(), good: P.al.good.slice(), no: P.al.no.slice(), miss: P.al.miss, rh: !!P.al.rh, rc: P.al.rc, pick: P.al.pick == null ? -1 : P.al.pick, tv: P.nodes.map(n => (n.tv || []).slice()), par: P.nodes.map(n => !!(n.ray && n.L.find(l => l.bl).par)), pk: P.al.cand.map(j => alPt(j, S)), cons: (base() || [null])[0], ph: P.al.ph, cur: P.al.cur, sums: P.al.sums.slice(), sm: P.al.sm.slice(), ch: alChips(S, P.z || 1).map(c => [Math.round(c.x), Math.round(c.y), c.t, c.w, c.j, !!c.sum]) } : null;
    return { al: alS, als: !!P.als, alOk: P.alOk || 0, alN: P.alN || 0, iv: ivS, ivs: !!P.ivs, ivOk: P.ivOk || 0, ivN: P.ivN || 0, ivDit: P.ivDit || 0, mode: P.mode, run: P.run, k: P.k, n: P.list.length, id: st ? st.id : null, vie: P.vie ? { kind: P.vie.kind, seen: P.vie.seen, miss: P.vie.miss } : null, gare: st && st.gare ? { fam: st.fam, bad: (SND.nb || 0) - (P.nb0 || 0) + (P.gah ? 1 : 0), xc: m.xc || 0, o: m.xg ? m.xg.o.slice() : null, kg: m.xg ? m.xg.k : -1, q: (m.xq || []).slice() } : null, cib: !!P.cib, taille: P.taille || 0, pan: !!P.pan, panned: !!P.panned, lock: !!P.lock, sel: P.sel ? [P.sel.n, P.sel.k] : null, typed: P.typed, ask: a, msg: P.msg ? P.msg.s : null, wait: P.wait ? P.wait.s : null, cap: (P.cap() || [null])[0], eq: eq ? eq.map(q => q[0]).join(" ") : null, left: P.mode === "play" ? left() : 0, crew: P.crew, gain: P.gain, gainP: P.gainP || 0, pvn: P.pvn || 0, pc: m.pc || 0, tc: m.tc || 0, twon: !!P.twon, oc: m.oc || 0, owon: !!P.owon, gc: m.gc || 0, gwon: !!P.gwon, gr: m.gr || 0, mc: m.mc || 0, mwon: !!P.mwon, mr: m.mr || 0, bc: m.bc || 0, bwon: !!P.bwon, wc: m.wc || 0, wwon: !!P.wwon, wr: m.wr || 0, rc: m.rc || 0, rwon: !!P.rwon, rr: m.rr || 0, yc: m.yc || 0, ywon: !!P.ywon, yr: m.yr || 0, qc: m.qc || 0, qwon: !!P.qwon, qr: m.qr || 0, lc: m.lc || 0, lwon: !!P.lwon, lr: m.lr || 0, lqBad: !!P.lqBad, lqHi: P.lqHi || null, lq: P.lq && P.lq.asks[P.lq.i] ? { i: P.lq.i, n: P.lq.asks.length, kind: P.lq.asks[P.lq.i].kind, want: P.lq.asks[P.lq.i].want.slice(), got: P.lq.got.slice(), miss: P.lq.miss, bad: P.lq.bad, help: P.lq.help, cur: P.lq.cur || null, cons: lqCons(), els: lqEls(P.lq.asks[P.lq.i].kind).map(e => ({ e, nm: lqNom(e), p: S(lqPt(e)), at: lqAt(lqPt(e), P.lq.asks[P.lq.i].kind) })) } : null, ab: P.trg && P.trg.ab ? P.trg.ab.map((c, i) => ({ c, p: S(abW(i)), an: tAn(i) })) : null, tpN: P.tpN || 0, tp: P.tp ? { n: P.tp.n, k: P.tp.k, val: P.tp.val, step: P.tp.step, path: P.tp.path, got: P.tp.got.slice(), sets: P.tp.sets.map(q => ({ o: q.o, need: q.need })), keys: P.tp.keys.slice(), labs: P.tp.keys.map(tpLab), off: P.tp.off.slice(), miss: P.tp.miss, bad: P.tp.bad, help: P.tp.help, cur: P.tp.cur || null, lines: P.tp.lines || null, cons: tpCons(), els: tpEls().map(e => ({ e, p: S(tpPt(e)), at: tpAt(tpPt(e)) })) } : null, tfx: P.tfx || null, tgG: P.tgG == null ? null : P.tgG, tbet: !!(st && st.tbet && !P.betDone), trg: P.trg ? { tk: (P.trg.tk || []).length, ap: P.trg.ap == null ? null : P.trg.ap, iq: P.nodes.map(n => (n.iq ? 1 : 0)), V: P.trg.V.map(S), ki: P.nodes.map(n => n.ki), kz: (P.nodes.find(n => n.kz) || {}).kz || null, fit: P.fit } : null, mtFx: P.mtFx || null, mtShow: P.mtShow || null, mtHi: P.mtHi || null, mtSq: !!P.mtSq, mt: P.mt ? { i: P.mt.i, kind: P.mt.kind, ref: P.mt.ref.map(r => r[0] + "," + r[1]), want: P.mt.want.slice(), got: P.mt.got.slice(), miss: P.mt.miss, done: P.mt.done, sel: P.mt.sel, bad: P.mt.bad, given: P.mt.given, cons: P.mt.done ? null : moCons(), btn: moBtn(), keys: moKeys(), rp: P.lines.map((l, i) => { const w = moRailPt(i); return w ? S(w) : null; }) } : null, cs: P.cs ? { tgt: P.cs.tgt, cur: P.cs.cur, B: P.cs.B, side: P.cs.side, moved: P.cs.moved, done: P.cs.done, given: P.cs.given, ghost: P.cs.ghost, an: !!P.cs.an } : null, rp: P.rp ? { left: P.rp.left, lim: P.rp.lim, rows: P.rp.rows, used: P.rp.used, help: P.rp.help, fit: P.rp.fit, fs: P.rp.fs, on: P.rp.on ? { n: P.rp.on.n, k: P.rp.on.k, side: P.rp.on.side, t: +P.rp.on.t.toFixed(2), val: P.nodes[P.rp.on.n].sec[P.rp.on.k].val } : null } : null, ag: P.ag ? { n: P.ag.n, i: P.ag.i, t: P.ag.t, want: P.ag.want.slice(), got: P.ag.got, miss: P.ag.miss, done: P.ag.done, coin: P.ag.coin, tool: P.ag.tool, sel: P.ag.sel, show: P.ag.show, st: +P.ag.st.toFixed(2), cls: P.nodes[P.ag.n].sec.map(q => agCls(q.val)), cons: P.ag.done ? null : agCons(), btn: agBtn() } : null, tq: P.tq ? { n: P.tq.n, tv: P.tq.tv.slice(), sm: P.tq.sm, done: P.tq.done, t: +P.tq.t.toFixed(2) } : null, pouvoir: !!m.pv, pvOn: !!m.pvOn, pv: P.pv ? { n: P.pv.n, k: P.pv.k, step: P.pv.step, path: P.pv.path, off: P.pv.off.slice(), miss: P.pv.miss, line: !!P.pv.R.line, face: !!P.pv.R.face, labs: pvLab(P.pv), opts: P.pv.opts.slice(), bon: P.pv.opts.map(o => pvOk(P.pv.R, o)), tw: !!P.pv.tw, ord: P.pv.ord.slice(), abc: !!P.pv.abc, rn: P.pv.rn || null, tn: P.pv.tn ? P.pv.tn.s : null, sn: (P.pv.sn || []).map(q => q.s), pts: (P.pv.pts || []).map(q => { const c = S([q.x, q.y]); return { l: lt(q.key), k: q.key, d: q.end ? Math.round(q.d) : 0, x: c[0], y: c[1], vis: c[0] - 12 >= V.x && c[0] + 12 <= V.x + V.w - (U.side ? 30 : 0) && c[1] - 12 >= top + Math.max(0, (P.dy || 0) - 8) && c[1] + 12 <= U.vb + Math.min(P.dy || 0, extB(U)) }; }), point: !!P.pv.point, nu: !!(P.pv.point && P.pv.step === 2 && !P.pv.off.some(v => v >= 20)), at: (P.pv.at || []).slice(), keys: (P.pv.keys || []).slice(), help: !!P.pv.help, cons: (base() || [null])[0], rp: P.pv.rw ? railPair(P.pv).map(l => P.lines.indexOf(l)) : [], rw: !!P.pv.rw, rh: !!P.pv.rh, rb: P.pv.rb || 0, rk: !!P.pv.rk, rc: P.pv.rc === undefined ? -1 : P.pv.rc, rpk: P.pv.rw ? railPt(P.pv, S, "par", [V.x, top, V.w - (U.side ? 30 : 0), U.vb - top]) : null, opk: P.pv.rw ? railPt(P.pv, S, "oth", [V.x, top, V.w - (U.side ? 30 : 0), U.vb - top]) : null, bad: P.pv.bad || 0, cur: P.pv.cur || null, src: P.pv.point && P.pv.step === 1 ? srcs(P.pv) : [] } : null, pm: !!P.pm, pq: P.pq ? P.pq.length : 0, pvNext: P.pvNext || 0, pvE: P.pvE || 0, ptv: !!m.ptv, pw: { ...(m.pw || {}) }, nm: { ...(m.nm || {}) }, cases: m.c, card: m.card || null, jc: m.jc || 0, jcard: m.jcard || null, jv: !!m.jv, zv: !!m.zv, eqOn: !!P.eqOn, zs: !!P.zs, guess: P.guess, bet: !!(st && st.bet === P.ai && !P.betDone && a), z: P.z || 1, zt: P.zt || 1, zmin: P.zmin || 1, fl: (P.fl || []).slice(), cq: P.cq ? (() => { const A = P.nodes[P.cq.a], B = P.nodes[P.cq.b], g = S([lerp(A.x, B.x, P.cq.u), lerp(A.y, B.y, P.cq.u)]), e = S([B.x, B.y]); return { u: P.cq.u, done: P.cq.done, seen: !!P.cq.seen, rot: !!P.cq.rot, turn: !!P.cq.turn, x: g[0], y: g[1], bx: e[0], by: e[1] }; })() : null, par: P.lines.filter(l => l.par).length, vu: !!m.vu, show: P.show, hand: !!P.handOn, view: [V.x, top, V.w, U.vb - top],
      nodes: P.mode === "play" ? P.nodes.map(nd => { const O = S([nd.x, nd.y]); return { x: O[0], y: O[1], done: nd.done, miss: nd.miss, m: nd.sec.length, star: !!nd.star, mute: !!nd.mute, tord: !!nd.tord, dep: !!nd.dep, tw: nd.tw ? P.nodes.indexOf(nd.tw) : -1, sec: nd.sec.map(s => { const q = S([s.tx, s.ty]), lp = S([s.lx, s.ly]); return { x: q[0], y: q[1], lx: lp[0], ly: lp[1], val: s.val, w: s.w, inn: !!(nd.tw && inner(nd, nd.sec.indexOf(s))), g: !!s.g, sq: !!s.sq, ag: s.ag || null, out: !!s.out, hid: !!s.hid, mes: !!s.mes, lit: !!s.lit, tg: !!s.tg, miss: s.miss, given: !!s.given, vis: inV(q) }; }) }; }) : [] };
  };
  P.essaiTrg = kinds => { const sp = trgRand.call({ kinds }), pl = trgPlan(sp); return pl ? { sp, vals: pl.nodes.map(n => n.sec[n.ki].val), dess: pl.nodes.map(n => n.sec[n.ki].w), fit: pl.fit, lab: [].concat(...pl.nodes.map(n => n.sec.filter(q => !q.hid && !q.sq).map(q => [q.lx, q.ly]))), nb: pl.nodes.map(n => n.sec.filter(q => !q.hid).map(q => [q.val, !!q.g, !!q.sq, !!q.tg])) } : { sp, nul: true }; };   /* (pour le robot : un triangle au hasard, sans le poser) */
  P.essaiAbc = () => { const sp = abcRand(), pl = trgPlan(sp); if (!pl) return { sp, nul: true }; const N0 = P.nodes, T0 = P.trg, z0 = P.z; P.nodes = pl.nodes; P.trg = pl.trg; P.z = 1; let r; try { r = { sp, nom: tNm(), an: [0, 1, 2].map(tAn), vals: [0, 1, 2].map(tVal), asks: lqRand().map(a => ({ kind: a.kind, say: a.say, want: a.want })), els: ["v", "a", "s"].map(kd => lqEls(kd).map(e => [e, lqAt(lqPt(e), kd)])), ab: [0, 1, 2].map(abW), V: pl.trg.V, fit: pl.fit }; } finally { P.nodes = N0; P.trg = T0; P.z = z0; } return r; };   /* (pour le robot : un triangle ABC au hasard, sans le poser) */
  P.essaiPrt = sp0 => { const sp = sp0 || prtRand(), pl = trgPlan(sp); if (!pl) return { sp, nul: true }; const N0 = P.nodes, T0 = P.trg; P.nodes = pl.nodes; P.trg = pl.trg; let r; try { r = { sp, tk: pl.trg.tk.length, els: tpEls().map(e => [e, tpAt(tpPt(e))]), sets: pl.nodes.map((nd, n) => tpSets(n, nd.ki, rels(nd, nd.ki)).map(q => q.o)) }; } finally { P.nodes = N0; P.trg = T0; } return r; };   /* (pour le robot : un triangle au hasard de la preuve ; chaque élément se retrouve-t-il sous son propre point ?) */
  P.essaiIso = (kinds, sp0) => { const sp = sp0 || isoRand.call({ kinds }), pl = trgPlan(sp); return pl ? { sp, vals: pl.nodes.map(n => n.sec[n.ki].val), dess: pl.nodes.map(n => n.sec[n.ki].w), fit: pl.fit, lab: [].concat(...pl.nodes.map(n => n.sec.filter(q => !q.hid && !q.sq).map(q => [q.lx, q.ly]))), nb: pl.nodes.map(n => n.sec.filter(q => !q.hid).map(q => [q.val, !!q.g, !!q.sq, !!q.tg])), tk: pl.trg.tk.length } : { sp, nul: true }; };   /* (pour le robot : un triangle à nom au hasard, sans le poser) */
  P.essaiAli = () => { const pl = aliRand(); return { mode: pl.ali.mode, good: pl.ali.good.slice(), tv: pl.nodes.map(n => n.tv.slice()), dv: pl.nodes.map(n => n.sec.filter(q => !q.hid).map(q => q.w)) }; };   /* (pour le robot : une figure au hasard de « tout droit ? », sans la poser) */
  P.essaiInv = co => { const pl = invRand(co); P.lines = pl.lines; P.nodes = pl.nodes; link(P.nodes); P.ivs = pl.inv; P.iv = null; P.cq = null; P.zs = null; const xs = P.nodes.map(n => n.x); P.box = [Math.min(...xs) - 150, -140, Math.max(...xs) + 150, 140]; P.pan = true; P.z = P.zt = 1; P.zmin = 0.3; P.sel = null; P.pv = null; P.msg = null; P.wait = null; P.lock = false; P.cam = P.ct = clampCam([P.nodes[0].x, P.nodes[0].y]); return { ...pl.inv, ref: P.nodes[0].sec[pl.inv.k].val, vals: pl.inv.cand.map(i => P.nodes[i].sec[pl.inv.tk].val), giv: P.nodes.map(n => n.sec.findIndex(q => q.g)), d: P.lines.map(l => l.d), t: P.lines.map(l => l.t) }; };   /* pour le robot : un « parallèles ou pas » au hasard, posé là */
  P.essai = (t, o) => { const pl = o && o.par ? makeP(t) : make(t, o || {}); P.lines = pl.lines; P.nodes = pl.nodes; link(P.nodes); P.cq = null; P.zs = null; P.box = [0, 0, pl.bw || 300, pl.bh || 300]; P.pan = true; P.z = P.zt = 1; P.zmin = 0.3; P.sel = null; P.pv = null; P.msg = null; P.wait = null; P.lock = false; P.cam = P.ct = clampCam([P.nodes[0].x, P.nodes[0].y]); return P.nodes.length; };   // pour le robot : un plan au hasard, posé là
  P.voir = n => { const nd = P.nodes[n]; P.cam = P.ct = clampCam([nd.x, nd.y]); };   // pour le robot : la vue sur un croisement
  return P;
})();
