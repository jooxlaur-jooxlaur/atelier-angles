/* ================= LE FILM (22 décembre 2026, début 0.24) =================
   L'adulte, après la 0.21 : « pour tes explications, par exemple pour alternes-internes mais aussi pour toute autre explication, mets les
   animations qui expliquent chaque étape, et laisse le temps de les voir. Si nécessaire, fais une phrase résumée après l'explication, avec
   toujours le visuel pour illustrer. » Et : « il ne me semble pas avoir vu d'animation pour les angles opposés par le sommet. »
   Avant, un vrai nom arrivait par 1 ou 2 phrases à lire. Maintenant chaque phrase a son geste, montré sur un petit schéma posé sur la figure :
   une phrase = un geste = une image qui bouge une fois, puis reste. Le bouton SUITE n'arrive qu'après le geste (le temps de le voir) ;
   REVOIR le rejoue autant qu'on veut. Avec « moins d'effets », l'image finale est là tout de suite.
   Les phrases sont ici (plan.js et radio.js les prennent ici : `FILM.S`), dans l'ordre où elles se lisent ; la dernière de chaque film
   garde tout le dessin : c'est le résumé. Une scène n'a rien d'autre à faire qu'appeler FILM.panel(sa phrase qui attend, sa zone de figure) :
   le film reconnaît ses phrases. L'antisèche du menu rejoue les mêmes films (FILM.draw). */
const FILM = (() => {
  const S = {
    face: ["LE POINT OÙ 2 RAILS SE CROISENT S'APPELLE LE SOMMET.", "UN DEMI-TOUR AUTOUR DU SOMMET : L'ANGLE SE POSE SUR CELUI D'EN FACE.", "EN FACE. DANS UN CAHIER, ON ÉCRIT : OPPOSÉS PAR LE SOMMET."],
    line: ["CÔTE À CÔTE SUR UNE LIGNE DROITE, ILS REMPLISSENT UN DEMI-TOUR : 180°.", "2 ANGLES QUI FONT 180° ENSEMBLE. ON ÉCRIT : SUPPLÉMENTAIRES."],
    corr: ["L'ANGLE GLISSE LE LONG DU 3e RAIL : IL SE POSE SUR L'AUTRE, PILE.", "À LA MÊME PLACE, D'UN CROISEMENT À L'AUTRE. ON ÉCRIT : CORRESPONDANTS."],
    zed: ["LES 2 ANGLES DU Z. DANS UN CAHIER, ON ÉCRIT : ALTERNES-INTERNES.", "INTERNES : LES 2 ANGLES SONT ENTRE LES 2 RAILS PARALLÈLES.", "ALTERNES : UN ANGLE DE CHAQUE CÔTÉ DU 3e RAIL.", "LE Z SE VOIT DANS LES 2 SENS : 2 AUTRES ANGLES ALTERNES-INTERNES."],
  };
  const D = { face: [1.5, 2.5, 1.2], line: [2.3, 1.0], corr: [2.4, 1.0], zed: [2.3, 1.6, 2.7, 2.3] };   // la durée de chaque geste, en secondes
  const F = { S, rem: 0, w: null }, LIL = "#b9a4ff";
  const of = s => { for (const k in S) { const i = S[k].indexOf(s); if (i >= 0) return { k, i, d: D[k][i] }; } return null; };
  const need = w => { const f = w && of(w.s); return f && !calm() ? f.d + 0.3 : 0.4; };   // SUITE attend la fin du geste
  const E = (t, t0, d) => { const k = clamp((t - t0) / d, 0, 1); return k * k * (3 - 2 * k); }, dg = a => a * Math.PI / 180;
  let cx = 0, cy = 0, u = 1;
  const Pt = (x, y) => [cx + x * u, cy + y * u], ray = (O, a, r) => [O[0] + r * u * Math.cos(dg(a)), O[1] + r * u * Math.sin(dg(a))], mix = (A, B, k) => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k];
  const wedge = (O, a0, a1, r, col, al, line) => { ctx.save(); ctx.beginPath(); ctx.moveTo(O[0], O[1]); ctx.arc(O[0], O[1], r * u, dg(a0), dg(a1)); ctx.closePath(); ctx.globalAlpha = al; ctx.fillStyle = col; ctx.fill(); if (line) { ctx.globalAlpha = 1; ctx.strokeStyle = line; ctx.lineWidth = 3.5; ctx.lineJoin = "round"; ctx.stroke(); } ctx.restore(); };
  const path = (L, k, col, lw, al = 1) => {   // une ligne brisée, tracée jusqu'à la fraction k de sa longueur (le chemin qui se dessine)
    if (k <= 0) return; const len = L.slice(1).map((p, i) => Math.hypot(p[0] - L[i][0], p[1] - L[i][1])); let rest = len.reduce((a, b) => a + b, 0) * Math.min(1, k);
    ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
    for (let i = 0; i < len.length && rest > 0; i++) { const q = Math.min(1, rest / (len[i] || 1)), p = mix(L[i], L[i + 1], q); ctx.lineTo(p[0], p[1]); rest -= len[i]; } ctx.stroke(); ctx.restore();
  };
  const dot = (O, al, ring) => { ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = C.yel; ctx.beginPath(); ctx.arc(O[0], O[1], 7, 0, TAU); ctx.fill(); if (ring) { ctx.strokeStyle = C.yel; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(O[0], O[1], ring, 0, TAU); ctx.stroke(); } ctx.restore(); };
  const beat = t => (calm() || t > 90 ? 0 : 0.5 + 0.5 * Math.sin(t * 4.2));
  function cross(k, i, t) {   // 2 rails qui se croisent : le sommet, le demi-tour, la ligne droite
    const lin = k === "line", O = Pt(0, lin ? 34 : 6), aA = lin ? 0 : -12, aB = -64, g = k === "face" && i === 0 ? E(t, 0, 0.7) : 1;
    const rails = () => { seg(ray(O, aA, -170 * g), ray(O, aA, 170 * g), C.rail, 5); seg(ray(O, aB, -170 * g), ray(O, aB, 170 * g), C.rail, 5); };
    if (k === "face") {
      if (i === 0) { rails(); const p = E(t, 0.7, 0.4); dot(O, p, 13 + 6 * beat(t)); return; }
      if (i === 1) { const th = 180 * E(t, 0.5, 1.6), end = th >= 179.9;
        wedge(O, aB, aA, 64, C.pink, 0.6); if (end) wedge(O, aB + 180, aA + 180, 64, C.pink, 0.6); rails();
        if (!end) wedge(O, aB + th, aA + th, 64, C.pink, 0.35, C.yel); else wedge(O, aB + 180, aA + 180, 64, C.pink, 0, C.yel);
        if (th > 2) { const m = (aA + aB) / 2; ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 3; ctx.setLineDash([5, 7]); ctx.beginPath(); ctx.arc(O[0], O[1], 82 * u, dg(m), dg(m + th)); ctx.stroke(); ctx.restore(); const h = ray(O, m + th, 82), a = dg(m + th) + Math.PI / 2; seg(h, [h[0] - 11 * Math.cos(a - 0.5), h[1] - 11 * Math.sin(a - 0.5)], C.yel, 3); seg(h, [h[0] - 11 * Math.cos(a + 0.5), h[1] - 11 * Math.sin(a + 0.5)], C.yel, 3); }
        dot(O, 1, 0); return; }
      const b = beat(t); wedge(O, aB, aA, 64, C.pink, 0.6, b > 0.5 || calm() || t > 90 ? C.yel : null); wedge(O, aB + 180, aA + 180, 64, C.pink, 0.6, b <= 0.5 || calm() || t > 90 ? C.yel : null); rails(); dot(O, 1, 13); return;
    }
    const a = E(t, 0, 0.4), sw = i === 0 ? 180 * E(t, 0.6, 1.3) : 180;   // la ligne droite : les 2 angles d'un même côté, puis l'arc qui fait le demi-tour au-dessus d'eux
    wedge(O, aB, 0, 62, C.pink, 0.6 * (i ? 1 : a)); wedge(O, -180, aB, 62, LIL, 0.6 * (i ? 1 : a)); seg(ray(O, aA, -170), ray(O, aA, 170), C.yel, 8); rails();
    if (sw > 1) { ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(O[0], O[1], 84 * u, 0, dg(-sw), true); ctx.stroke(); ctx.restore(); }
    const la = i ? 1 : E(t, 1.9, 0.3); if (la > 0) text("180°", O[0], O[1] - 84 * u - 17, { size: 18, wt: 900, col: C.yel, a: la });
  }
  function par(k, i, t) {   // 2 rails parallèles (roses) coupés par un 3e : la même place, le Z dans ses 2 sens
    const G1 = Pt(-56, 8), G2 = Pt(56, 8), aP = -58, r = 46;
    const rails = hi => { if (hi > 0) { ctx.save(); ctx.globalAlpha = hi; seg(Pt(-170, 8), Pt(170, 8), C.yel, 11); ctx.restore(); } seg(Pt(-170, 8), Pt(170, 8), C.rail, 5); [G1, G2].forEach(G => seg(ray(G, aP, -130), ray(G, aP, 130), C.pink, 5)); };
    const Z1 = [ray(G1, aP, 64), G1, G2, ray(G2, aP + 180, 64)], Z2 = [ray(G1, aP + 180, 64), G1, G2, ray(G2, aP, 64)];
    if (k === "corr") { const p = i === 0 ? E(t, 0.5, 1.6) : 1, b = beat(t), all = calm() || t > 90;
      wedge(G1, aP, 0, r, C.pink, 0.6, i && (all || b > 0.5) ? C.yel : null); if (p >= 0.999) wedge(G2, aP, 0, r, C.pink, 0.6, i === 0 || all || b <= 0.5 ? C.yel : null); rails(0);
      if (p < 0.999) wedge(mix(G1, G2, p), aP, 0, r, C.pink, 0.35, C.yel); return; }
    if (i === 0) { wedge(G1, aP, 0, r, C.pink, 0.6); wedge(G2, aP + 180, 180, r, C.pink, 0.6); rails(0); path(Z1, E(t, 0.4, 1.6), C.yel, 6); return; }
    if (i === 1) { const a = E(t, 0.3, 1.0); ctx.save(); ctx.globalAlpha = 0.34 * a; ctx.fillStyle = LIL; ctx.beginPath(); [ray(G1, aP, -140), ray(G1, aP, 140), ray(G2, aP, 140), ray(G2, aP, -140)].forEach((p, j) => (j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); ctx.restore();
      wedge(G1, aP, 0, r, C.pink, 0.6, a >= 1 ? C.yel : null); wedge(G2, aP + 180, 180, r, C.pink, 0.6, a >= 1 ? C.yel : null); rails(0); path(Z1, 1, C.yel, 4, 0.3); return; }
    if (i === 2) { const up = t > 0.7 && t <= 1.6, dn = t > 1.6 && t <= 2.5, end = t > 2.5, tint = y => { ctx.save(); ctx.globalAlpha = 0.13; ctx.fillStyle = C.wht; ctx.fillRect(cx - 200 * u, y < 0 ? cy - 200 * u : G1[1], 400 * u, y < 0 ? G1[1] - cy + 200 * u : 200 * u); ctx.restore(); };
      if (up) tint(-1); if (dn) tint(1);
      wedge(G1, aP, 0, r, C.pink, up || end ? 0.7 : 0.3, up || end ? C.yel : null); wedge(G2, aP + 180, 180, r, C.pink, dn || end ? 0.7 : 0.3, dn || end ? C.yel : null); rails(E(t, 0, 0.6) * 0.75); return; }
    wedge(G1, aP, 0, r, C.pink, 0.22); wedge(G2, aP + 180, 180, r, C.pink, 0.22); wedge(G1, 0, aP + 180, r, LIL, 0.6); wedge(G2, 180, aP + 360, r, LIL, 0.6); rails(0); path(Z1, 1, C.yel, 4, 0.25); path(Z2, E(t, 0.4, 1.6), C.yel, 6);
  }
  function draw(k, i, t, x, y, w, h) {   // l'image i du film k, t secondes après son début, dans ce rectangle
    if (calm()) t = 99; cx = x + w / 2; cy = y + h / 2; u = Math.min(w / 300, h / 196);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); if (k === "face" || k === "line") cross(k, i, t); else { par(k, i, t); if (k === "zed") ZED++; } ctx.restore();
  }
  function panel(w, x0, y0, x1, y1) {   // appelé par une scène pendant une phrase qui attend : si c'est une phrase de film, son image se pose sur la figure
    const f = w && of(w.s); if (!f) return false;
    const pw = Math.min(x1 - x0, 400), ph = Math.min(y1 - y0, 270), x = (x0 + x1 - pw) / 2, y = (y0 + y1 - ph) / 2, t = w.t - (w.f0 || 0);
    TXT = TXT.filter(b => !(b.x + b.w / 2 > x && b.x + b.w / 2 < x + pw && b.y + b.h / 2 > y && b.y + b.h / 2 < y + ph));   /* (les nombres de la figure, dessous, ne se lisent plus : ils ne comptent plus) */
    ctx.save(); rr(x, y, pw, ph, 16); ctx.fillStyle = "rgb(9,11,24)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.dim; ctx.stroke(); ctx.restore(); hit("fm:panel", x, y, pw, ph);
    draw(f.k, f.i, t, x + 4, y + 4, pw - 8, ph - 8); F.rem = Math.max(0, need(w) - w.t); F.w = w;
    if (!calm() && t > f.d) btn("fm:re", "REVOIR", x + pw - 104, y + ph - 52, 96, 44, { size: 16, fill: C.bg2, col: C.wht, bd: C.dim });
    return true;
  }
  F.path = path; F.of = of; F.need = need; F.draw = draw; F.panel = panel; F.dur = (k, i) => D[k][i];
  F.again = () => { if (F.w) { F.w.f0 = F.w.t; SND.tick(); jlog("film revu", { phrase: F.w.s }); } };
  return F;
})();
