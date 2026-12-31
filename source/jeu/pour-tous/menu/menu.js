/* ================= LE MENU (21 décembre 2026, début 0.23) =================
   L'adulte, après avoir joué la 0.21 sur son téléphone : « je suis obligé à chaque fois de rafraîchir la page pour retourner à la fenêtre
   principale du jeu », « il n'y a pas de pause », « revoir nos cartes avec les noms mathématiques sans quitter le jeu », et surtout :
   « de quoi est-ce que l'utilisateur aurait besoin ici ? ». Un seul bouton, toujours au même endroit (en haut à gauche, là où était
   « VILLE »), sur tous les écrans. Il répond à 6 besoins :
     1. m'arrêter sans rien perdre : le jeu est figé (ni temps, ni musique, ni aide qui avance) ; REPRENDRE remet exactement où j'étais.
        Ouvrir le menu n'est jamais un choix dans le jeu : rien n'est compté, rien n'est touché sur la figure.
     2. savoir où je suis : le monde, le quartier, le moment (« LA RADIO · 3 SUR 11 »).
     3. revoir ce que je sais : L'ANTISÈCHE, mes cartes gagnées, chacune avec son dessin et sa règle en une phrase, dans les mots que j'ai
        déjà (le nom du cahier seulement s'il a été présenté). Elle donne la règle, jamais le nombre. Fermée le temps de confirmer une carte :
        ce moment-là se joue de mémoire.
     4. revoir la consigne du moment (aussi, sans menu : le bouton CONSIGNE qui apparaît quand un message a pris sa place).
     5. partir : la ville, ou l'accueil. Ce qui est gagné est gardé.
     6. régler : le son, moins d'effets.
   Tout en bas, pour l'adulte : le numéro de version et l'accès adulte (plus besoin de l'adresse ni de l'écran titre : marche hors ligne).
   Une scène dit où on est par sa fonction menu() : { ou, cons, conf }. Les boutons s'appellent mn:… ; le clavier : Échap ouvre et ferme,
   les flèches passent d'un bouton à l'autre, Entrée appuie. */
const MENU = { open: false, page: "main", ci: -1, f: 0, kb: false, ids: [], fl: [], fi: 0, f0: 0 };
const seeCons = m => !!m && G.cv === m;   // ce message-là est rangé pour l'instant : on revoit la consigne (le même bouton le ramène)
function consBtn(m, x = 96, y = 8) {   // après une erreur, le message reste tant qu'on veut ; ce bouton montre la consigne à sa place, sans rien jouer (l'adulte, 21 décembre : « je ne peux pas revoir la consigne sans toucher un point »)
  G.cm = m || null; if (!m) return false;
  btn("cons", seeCons(m) ? "MESSAGE" : "CONSIGNE", x, y, 108, 44, { size: 16, fill: C.bg2, col: C.yel, bd: C.yel }); return true;
}
const casesX = cb => (!cb ? 100 : W >= 352 + (JOURNAL0 ? 52 : 0) ? 212 : -1);   // les 3 cases d'une carte : à droite du MENU, puis du bouton CONSIGNE quand il est là (sur un écran étroit, elles lui laissent la place un instant : -1)
function menuBtn() { btn("menu", "MENU", 10, 8, 78, 44, { size: 16, fill: C.bg2, col: C.wht, bd: C.dim }); }
function menuInfo() {   // où est le joueur, et ce qu'on lui demande en ce moment
  const sc = SC(); if (sc) return sc.menu();
  if (G.ph === "play") { const b = G.wait ? (G.wait.eq ? null : [G.wait.s]) : capBase(); return { ou: (G.run === "train" ? "LA PISTE LIBRE" : G.run === "conf" ? "CONFIRMER MES CARTES" : G.run === "pvr" ? "PROUVE TON VIRAGE" : "LES RAILS · " + QN[G.cardN - 1]) + (PL.length ? " · " + Math.min(G.k + 1, PL.length) + " SUR " + PL.length : ""), cons: b ? b[0] : null, conf: G.run === "conf", jeu: true, fin: G.run === "train", carte: G.run === "train" || G.run === "conf" || G.run === "pvr" ? 0 : G.cardN }; }
  return { ou: { title: "L'ACCUEIL", city: "LA VILLE", carnet: "MES CARTES", rails: "LES RAILS", end: "LES RAILS", piste: "LA PISTE LIBRE", tend: "LA PISTE LIBRE" }[G.ph] || "LA VILLE", cons: null, conf: false, jeu: false };
}
function menuOpen() {
  if (MENU.open || JOPEN || document.getElementById("dev")) return;
  Object.assign(MENU, { open: true, page: "main", f: 0, kb: false, ci: -1 }); PD = false; PIN = 0; PTS.clear(); jlog("menu ouvert", { ou: menuInfo().ou });
}
function menuClose() { if (!MENU.open) return; MENU.open = false; jlog("menu fermé"); }
function sheetList() { const E4 = BANDE.etat(), E5 = PLAN.etat(), cof = c => c === "N" ? RADIO.etat().card : c === "R" ? E4.card : c === "X" ? E5.card : c === "J" ? E5.jcard : SAVE[CK(c)]; return [].concat(...[1, 2, 3, "X", "J", "N", "R"].filter(cof).map(c => (c === "J" && E5.zv ? ["J", "Z"] : [c]))).concat(E5.or ? ["T"] : []).concat(E5.gr >= 2 ? ["A"] : []).concat(E5.mr >= 1 ? ["M"] : []).concat(E5.wr & 3 ? ["W"] : []).concat(E5.wr & 12 ? ["V"] : []).concat(RADIO.etat().sn ? ["S"] : []).concat(E5.rr ? ["G"] : []).concat(E5.yr & 1 ? ["H"] : []).concat(E5.yr & 2 ? ["I"] : []).concat(E5.yr & 4 ? ["E"] : []).concat(E5.lv || E5.lr ? ["L"] : []).concat(E5.pv || RADIO.etat().fb ? ["P"] : []).concat(E5.vp & 1 ? ["K"] : []).concat(E5.vp & 2 ? ["D"] : []).concat(E5.vp & 4 ? ["C"] : []); }   /* 0.33 : le tour complet a sa page (pas de carte : une règle trouvée se retrouve quand même) */   /* (0.24 : le Z a sa page, juste après la carte PARALLÈLES : une idée par page, et son dessin à côté) */   // les cartes gagnées, dans l'ordre de MES CARTES ; puis le pouvoir (la preuve), s'il est gagné
function sheetFilm(c) {   /* 0.24 : les images d'une carte (film/film.js), seulement pour un vrai nom déjà présenté : [film, image], dans l'ordre */
  const nl = o => PLAN.nlev(o) > 0, L = c === 2 && nl("line") ? ["line"] : c === "X" && nl("face") ? ["face"] : c === "J" && nl("corr") ? ["corr"] : c === "Z" && nl("zed") ? ["zed"] : [];
  return [].concat(...L.map(k => FILM.S[k].map((s, i) => [k, i])));
}
function sheet(c) {   // ce que dit une carte de l'antisèche : sa règle, avec les mots du jeu ; le nom du cahier seulement s'il a été présenté (PLAN.nlev)
  const nl = o => PLAN.nlev(o) > 0, rd = RADIO.etat(), Y = C.yel, Wh = C.wht;
  if (c === 1) return [["LE PETIT CARRÉ : UN ANGLE DROIT, 90°.", Y], ["LES PARTS D'UN ANGLE DROIT FONT 90° ENSEMBLE.", Wh]].concat(nl("sq") ? [["2 ANGLES QUI FONT 90° ENSEMBLE, ON ÉCRIT : COMPLÉMENTAIRES.", Wh]] : []);   /* (ce mot arrive dans les preuves des plans avec « supplémentaires » : PLAN.nlev("sq")) */
  if (c === 2) return [["UNE LIGNE DROITE : UN ANGLE PLAT, 180°.", Y], ["SUR UNE LIGNE DROITE, LES PARTS FONT 180° ENSEMBLE.", Wh]].concat(nl("line") ? [["2 ANGLES QUI FONT 180° ENSEMBLE, ON ÉCRIT : SUPPLÉMENTAIRES.", Wh]] : []).concat(PLAN.etat().av ? [["L'AUTRE SENS : 180° ENSEMBLE, DONC ALIGNÉS.", Wh]] : []);   /* 0.31 */
  if (c === 3) return [["2 ANGLES COLLÉS : LEURS NOMBRES S'AJOUTENT.", Y], ["LE TOUT, MOINS UNE PART : L'AUTRE PART.", Wh]];
  if (c === "X") return [["2 RAILS SE CROISENT : 2 ANGLES EN FACE L'UN DE L'AUTRE SONT ÉGAUX.", Y]].concat(nl("face") ? [["EN FACE, ON ÉCRIT : OPPOSÉS PAR LE SOMMET.", Wh]] : []);
  if (c === "J") return [["2 RAILS PARALLÈLES, COUPÉS PAR UN 3e RAIL :", Wh], ["LES ANGLES À LA MÊME PLACE SONT ÉGAUX." + (nl("corr") ? " ON ÉCRIT : CORRESPONDANTS." : ""), Y]];
  if (c === "Z") return [["ENTRE LES 2 RAILS PARALLÈLES, LE CHEMIN JAUNE DESSINE UN Z :", Wh], ["LES 2 ANGLES DANS LES COINS DU Z SONT ÉGAUX." + (nl("zed") ? " ON ÉCRIT : ALTERNES-INTERNES." : ""), Y]].concat(PLAN.etat().cv ? [["ENTRE LES 2 RAILS, DU MÊME CÔTÉ : 180° À EUX 2." + (PLAN.etat().kv ? " L'AUTRE SENS EST VRAI AUSSI." : ""), Wh]] : []);   /* 0.29 */
  if (c === "N") return [["^AOB : LA ROUTE A, O, B. L'ANGLE EST DANS LE PLI, EN O.", Y], ["LA LETTRE DU MILIEU, C'EST LE SOMMET.", Wh]].concat(rd.dv ? [["(AB) : UNE DROITE, UN RAIL QUI NE S'ARRÊTE PAS. ¶ (AB) // (CD) SE LIT : (AB) EST PARALLÈLE À (CD).", Wh]] : []);
  if (c === "A") return [["AIGU : PLUS PETIT QU'UN ANGLE DROIT. ¶ MOINS DE 90°.", Y], ["OBTUS : PLUS GRAND QU'UN ANGLE DROIT. ¶ ENTRE 90° ET 180°.", Y]];   /* 0.34 (2 phrases seulement : à 568 couché, une 3e passait sous les boutons) */
  if (c === "M") return [["LE CENTRE SUR LE POINT, ¶ LE 0 SUR UN RAIL.", Y], [PLAN.etat().mr >= 2 ? "2 RANGÉES : ON PART DU 0 ¶ QUI EST SUR UN RAIL." : "L'AUTRE RAIL MONTRE LE NOMBRE.", Y]];   /* 0.35 (2 phrases seulement, comme la page A) */
  if (c === "W") { const r = PLAN.etat().wr; return (r & 1 ? [["ADJACENTS : ¶ MÊME SOMMET, ¶ UN CÔTÉ EN COMMUN.", Y]] : []).concat(r & 2 ? [["COMPLÉMENTAIRES : ¶ 90° À EUX 2.", Y]] : []); }   /* 0.37 : les mots du cahier (2 phrases au plus par page) */
  if (c === "S") { const r = RADIO.etat().sn; return (r & 1 ? [["∈ : APPARTIENT À", Y]] : []).concat(r & 2 ? [["∉ : N'APPARTIENT PAS À", Y]] : []).concat(r & 4 ? [["≠ : N'EST PAS ÉGAL À", Y]] : []); }   /* 0.38 : les signes du cahier (3 phrases d'une ligne) */
  if (c === "V") { const r = PLAN.etat().wr; return (r & 4 ? [["SÉCANTE : UNE DROITE ¶ QUI EN COUPE D'AUTRES.", Y]] : []).concat(r & 8 ? [["ÉGAUX, DANS LE CAHIER : ¶ ONT LA MÊME MESURE.", Y]] : []); }
  if (c === "H") return [["UN ANGLE DROIT : ¶ UN TRIANGLE RECTANGLE.", Y], ["SES 2 AUTRES ANGLES : ¶ 90° À EUX 2.", Wh]];   /* 0.40 : une page par nom présenté */
  if (c === "I") return [["2 CÔTÉS DE MÊME LONGUEUR : ¶ UN TRIANGLE ISOCÈLE.", Y], ["SES 2 ANGLES À LA BASE ¶ ONT LA MÊME MESURE.", Wh]];
  if (c === "E") return [["3 CÔTÉS DE MÊME LONGUEUR : ¶ UN TRIANGLE ÉQUILATÉRAL.", Y], ["SES 3 ANGLES : ¶ 60° CHACUN.", Wh]];
  if (c === "G") return [[PLAN.etat().qr & 1 ? "LA SOMME DES ANGLES ¶ D'UN TRIANGLE : 180°." : "DANS UN TRIANGLE : ¶ 180° À EUX 3.", Y], ["UN ANGLE MANQUE ? ¶ 180° MOINS LES 2 AUTRES.", Wh]];   /* 0.39 */
  if (c === "L") return [["^ABC : LE SOMMET EST ¶ LA LETTRE DU MILIEU.", Y]].concat(PLAN.etat().lr & 4 ? [["ISOCÈLE EN A : ¶ AB = AC ET ^ABC = ^ACB.", Wh]] : []);   /* 0.42 : le triangle ABC (seulement ce qui a été présenté) */
  if (c === "K") return [["UNE PIZZA ENTIÈRE : ¶ UN TOUR COMPLET, 360°.", Y], ["UNE PART MANQUE ? ¶ 360° MOINS LES AUTRES.", Wh]];   /* 0.45 : le carnet « dans ta vie » : une page par chose faite (K la pizza, D la porte, C le carrefour) */
  if (c === "D") return [["LE MUR : LIGNE DROITE. ¶ 180° À EUX 2.", Y], ["LA PORTE S'OUVRE DE 65° ? ¶ DE L'AUTRE CÔTÉ : 115°.", Wh]];
  if (c === "C") return [["2 RUES QUI SE CROISENT : ¶ EN FACE, LA MÊME MESURE.", Y], ["À CÔTÉ : 180° À EUX 2.", Wh]];
  if (c === "T") return [["TOUT AUTOUR D'UN POINT : ¶ LE TOUR COMPLET, 360°.", Y], ["UN ANGLE MANQUE ? ¶ 360° MOINS TOUS LES AUTRES.", Wh]];   /* 0.33 */
  if (c === "P") return [["UNE PREUVE S'ÉCRIT EN 3 LIGNES.", Y], ["ON SAIT : UN ANGLE ET SON NOMBRE. ¶ PUIS LA RÈGLE QUI RELIE LES 2 ANGLES. ¶ DONC : LE NOMBRE CHERCHÉ.", Wh]];   /* (le pouvoir : la forme d'une preuve, dans les mots des plans) */
  return [["UN REBOND : ELLE REPART COMME ELLE ARRIVE.", Y]];
}
/* 0.25 (l'adulte, 21 décembre : « l'app devra pouvoir être installée hors ligne ») : le gardien `sw-180.js` (posé à côté de la page par publier.sh)
   met le jeu en réserve sur l'appareil. HL passe à 1 quand la réserve est faite : le menu l'écrit (« prêt hors ligne »). Jamais depuis un fichier ouvert à la main (file:). */
let HL = 0, INST = null;   /* INST : l'offre d'installation du navigateur (Chrome), gardée pour le bouton du panneau de l'adulte : elle ne s'affiche pas toute seule par-dessus le jeu */
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); INST = e; });
window.addEventListener("appinstalled", () => { INST = null; });
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) window.addEventListener("load", () => {
  navigator.serviceWorker.register("sw-180.js", { scope: "./angles-180-debut.html" }).then(reg => {
    const vu = w => { if (!w) return; if (w.state === "activated") HL = 1; else w.addEventListener("statechange", () => { if (w.state === "activated") HL = 1; }); };
    vu(reg.active); vu(reg.installing || reg.waiting); reg.addEventListener("updatefound", () => vu(reg.installing));
  }).catch(() => {});
});
function menuDo(id) {
  const c = menuInfo(), sc = SC(), M = MENU;
  if (id === "mn:panel") return;   /* (toucher le panneau entre 2 boutons ne fait rien ; à côté du panneau : on reprend) */
  if (id === "mn:go" || id === "mn:veil") return menuClose();
  if (id === "mn:back") { M.page = M.page === "film" ? "cartes" : "main"; M.f = 0; return; }
  if (id === "mn:film") { const L = sheetList(), k = L[clamp(M.ci, 0, L.length - 1)]; M.fl = sheetFilm(k); if (!M.fl.length) return; M.page = "film"; M.fi = 0; M.f0 = performance.now(); M.f = 0; return jlog("menu : une carte revue en images", { carte: String(k) }); }
  if (id === "mn:fre") { M.f0 = performance.now(); return; }
  if (id === "mn:fnext") { M.fi++; M.f0 = performance.now(); if (M.fi >= M.fl.length) { M.page = "cartes"; M.f = 0; } return; }
  if (id === "mn:cons") { M.page = "cons"; M.f = 0; return jlog("menu : la consigne revue"); }
  if (id === "mn:cartes") { const L = sheetList(), n = L.length; M.page = "cartes"; M.f = 0; if (M.ci < 0 || M.ci >= n) M.ci = Math.max(0, L.indexOf(c.carte));   /* (elle s'ouvre sur la carte de l'endroit où l'on joue, si elle est gagnée ; sinon sur la 1re) */ return jlog("menu : l'antisèche ouverte", { cartes: n, fermee: c.conf ? "oui (une carte se confirme)" : "non" }); }
  if (id === "mn:prev" || id === "mn:next") { const n = sheetList().length; if (n) M.ci = (M.ci + (id === "mn:next" ? 1 : n - 1)) % n; return; }
  if (id === "mn:son") return setMute(!SAVE.mute);
  if (id === "mn:calm") { SAVE.calm = !calm(); save(); return; }
  if (id === "mn:adulte") { menuClose(); return devAsk(); }
  if (id === "mn:ville" || id === "mn:accueil") {
    const home = id === "mn:accueil"; menuClose(); TAB.from = false;   /* (0.28 : LA VILLE, c'est la ville, même si l'étape venait du tableau) */ jlog(home ? "menu : retour à l'accueil" : c.fin ? "menu : fin de la série" : "menu : retour à la ville");
    if (sc) sc.press("quit");   /* (la scène garde ce qui est gagné, puis rend la main : on est dans la ville) */
    else if (G.ph === "play") { if (c.fin) { finish(); if (!home) return; } else if (G.run !== "conf") { const q = BQ[G.run]; if (q && G.crew.length > (SAVE[q] || 0)) { SAVE[q] = G.crew.length; save(); } } }   /* (les riders déjà relevés restent dans ta bande) */
    reset(); if (!home) G.ph = "city"; return;
  }
}
function menuKey(k) {
  const M = MENU, n = M.ids.length;
  if (k === "Escape") return M.page === "main" ? menuClose() : menuDo("mn:back");
  if (k === "Enter" || k === " ") return menuDo(M.kb && M.ids[M.f] ? M.ids[M.f] : "mn:go");
  const d = k === "ArrowDown" || k === "ArrowRight" ? 1 : k === "ArrowUp" || k === "ArrowLeft" ? n - 1 : 0;
  if (d && n) { M.f = M.kb ? (M.f + d) % n : 0; M.kb = true; SND.tick(); }
}
function menuDraw() {
  const M = MENU, c = menuInfo(), land = W > H * 1.2 && H < 600, ids = [], o2 = { size: 18, fill: C.bg2, col: C.wht, bd: C.dim };
  ctx.fillStyle = "rgba(9,11,24,.975)"; ctx.fillRect(0, 0, W, H); hit("mn:veil", 0, 0, W, H);   /* (le jeu se devine à peine dessous : il est là, en pause, sans gêner la lecture) */
  const ring = (id, x, y, w, h) => { if (ids.push(id) - 1 === M.f && M.kb) { ctx.save(); ctx.strokeStyle = C.wht; ctx.lineWidth = 3; ctx.setLineDash([5, 6]); rr(x - 4, y - 4, w + 8, h + 8, 17); ctx.stroke(); ctx.restore(); } };
  const B = (id, label, x, y, w, h, o) => { btn(id, label, x, y, w, h, o || o2); ring(id, x, y, w, h); };
  const T = (id, label, on, x, y, w, h) => {   // un réglage : une case (cochée ou non) et son nom : jamais la couleur seule
    rr(x, y, w, h, 14); ctx.fillStyle = C.bg2; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.dim; ctx.stroke(); flash(id, x, y, w, h);
    const z = fitSize(label, w - 64, 18, 16, 900), lw = tw(label, z, 900), bx = x + (w - lw - 34) / 2, cy = y + h / 2;
    rr(bx, cy - 11, 22, 22, 5); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke();
    if (on) { ctx.save(); ctx.strokeStyle = C.grn; ctx.lineWidth = 3.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(bx + 5, cy); ctx.lineTo(bx + 10, cy + 6); ctx.lineTo(bx + 18, cy - 6); ctx.stroke(); ctx.restore(); }
    text(label, bx + 34, cy, { size: z, wt: 900, col: C.wht, al: "left" }); hit(id, x, y, w, h); HITS[HITS.length - 1].btn = true; ring(id, x, y, w, h);
  };
  const head = (s, sub) => { text(s, W / 2, land ? 22 : 30, { size: 22, wt: 900, col: C.yel }); return sub ? lines(sub, W / 2, land ? 46 : 58, W - 24, 16, C.dim) : land ? 40 : 50; };
  const foot = (y, x, w, h) => { B("mn:back", "RETOUR", x, y, (w - 10) / 2, h); B("mn:go", c.jeu ? "REPRENDRE" : "FERMER", x + (w + 10) / 2, y, (w - 10) / 2, h, { size: 18 }); };
  if (M.page === "cons" && !c.cons) M.page = "main";
  if (M.page === "cons") {   // la consigne du moment, en grand
    const cw = Math.min(W - 28, 520), x = (W - cw) / 2, y0 = head("LA CONSIGNE", c.ou) + 8, bh = land ? 46 : 54, by = H - 12 - bh;
    hit("mn:panel", x, y0 - 4, cw, by - y0); const F = paraFit(c.cons, cw, by - y0 - 16, 20); para(c.cons, W / 2, y0 + Math.max(0, (by - y0 - 16 - F.h) / 2.6), cw, by - 12, C.wht, 20);
    foot(by, x, cw, bh);
  } else if (M.page === "film" && M.fl.length) {   // une carte revue en images : un geste, sa phrase ; SUITE passe au geste d'après
    const n = M.fl.length, fi = clamp(M.fi, 0, n - 1), k = M.fl[fi][0], i = M.fl[fi][1], cw = Math.min(W - 28, land ? 760 : 460), x = (W - cw) / 2, y0 = head("L'ANTISÈCHE", "EN IMAGES · " + (fi + 1) + " SUR " + n) + (land ? 4 : 8), bh = land ? 46 : 52, by = H - 12 - bh;
    hit("mn:panel", x, y0 - 4, cw, by - y0);
    const pw = land ? Math.min(cw * 0.54, 340) : cw, ph = land ? by - y0 - 10 : clamp((by - y0) * 0.56, 130, 260);
    ctx.save(); rr(x, y0, pw, ph, 14); ctx.fillStyle = C.bg; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.dim; ctx.stroke(); ctx.restore(); FILM.draw(k, i, (performance.now() - M.f0) / 1000, x + 4, y0 + 4, pw - 8, ph - 8);
    if (land) { const tx = x + pw + 14, twd = x + cw - tx, F = paraFit(FILM.S[k][i], twd, by - y0 - 20, 19); para(FILM.S[k][i], tx + twd / 2, y0 + Math.max(0, (by - y0 - 20 - F.h) / 2.4), twd, by - 10, C.wht, 19); } else para(FILM.S[k][i], W / 2, y0 + ph + 12, cw, by - 10, C.wht, 19);
    const w3 = (cw - 20) / 3, o3 = { ...o2, size: 16 }; B("mn:back", "RETOUR", x, by, w3, bh, o3); B("mn:fre", "REVOIR", x + w3 + 10, by, w3, bh, o3); B("mn:fnext", fi + 1 >= n ? "FINI" : "SUITE", x + 2 * (w3 + 10), by, w3, bh, { size: 18 });
  } else if (M.page === "cartes") {   // l'antisèche : une carte à la fois, son dessin et sa règle
    const L = sheetList(), n = L.length, cw = Math.min(W - 28, land ? 760 : 460), x = (W - cw) / 2, y0 = head("L'ANTISÈCHE", n && !c.conf ? (L[clamp(M.ci, 0, n - 1)] === "P" ? "TON POUVOIR · " : L[clamp(M.ci, 0, n - 1)] === "Z" ? "LE Z · " : L[clamp(M.ci, 0, n - 1)] === "T" ? "LE TOUR COMPLET · " : L[clamp(M.ci, 0, n - 1)] === "A" ? "AIGU OU OBTUS · " : L[clamp(M.ci, 0, n - 1)] === "M" ? "MESURER UN ANGLE · " : L[clamp(M.ci, 0, n - 1)] === "W" || L[clamp(M.ci, 0, n - 1)] === "V" ? "LES MOTS · " : L[clamp(M.ci, 0, n - 1)] === "S" ? "LES SIGNES · " : L[clamp(M.ci, 0, n - 1)] === "G" ? "LE TRIANGLE · " : L[clamp(M.ci, 0, n - 1)] === "H" ? "RECTANGLE · " : L[clamp(M.ci, 0, n - 1)] === "I" ? "ISOCÈLE · " : L[clamp(M.ci, 0, n - 1)] === "E" ? "ÉQUILATÉRAL · " : L[clamp(M.ci, 0, n - 1)] === "L" ? "LES LETTRES · " : "KDC".includes(L[clamp(M.ci, 0, n - 1)]) ? "TON CARNET · " : "CARTE ") + (clamp(M.ci, 0, n - 1) + 1) + " SUR " + n : null) + (land ? 4 : 8), bh = land ? 46 : 52, by = H - 12 - bh;
    hit("mn:panel", x, y0 - 4, cw, by - y0);
    if (c.conf || !n) { const s = c.conf ? "TU CONFIRMES UNE CARTE : CE MOMENT SE JOUE DE MÉMOIRE. ¶ L'ANTISÈCHE REVIENT JUSTE APRÈS." : "TA PREMIÈRE CARTE SE GAGNE AUX RAILS. ¶ CHAQUE CARTE GAGNÉE VIENT SE RANGER ICI, AVEC SA RÈGLE."; para(s, W / 2, y0 + 18, cw, by - 12, C.wht, 19); foot(by, x, cw, bh); }
    else {
      const ci = clamp(M.ci, 0, n - 1), k = L[ci], S = sheet(k), pic = k !== "P", nav = n > 1, fm = sheetFilm(k).length > 0, oy = { size: 16, fill: C.bg2, col: C.yel, bd: C.yel }, navH = (nav || fm) && !land ? 52 : 0, zy1 = by - 10 - navH, tall = z => S.map(q => paraFit(q[0], land && pic ? cw - 26 - clamp(zy1 - y0 - 4, 110, 210) * 0.74 : cw, 400, z).h).reduce((a, b) => a + b, 0) + (S.length - 1) * 10;
      let zt = 19; while (!land && pic && zt > 16 && zy1 - y0 - 14 - tall(zt) < 150) zt--;   /* (debout : le dessin de la carte prend la place que le texte laisse, jamais moins de 110 px) */
      const ch = !pic ? 0 : land ? clamp(zy1 - y0 - 4, 110, 210) : clamp(zy1 - y0 - 14 - tall(zt), 110, 210), cwd = k === "Z" ? Math.min(ch * 1.5, land ? cw * 0.46 : cw) : k === "T" || k === "H" || k === "I" || k === "E" || k === "L" || k === "K" || k === "D" || k === "C" ? ch : k === "A" || k === "M" || k === "W" || k === "V" || k === "S" || k === "G" ? Math.min(ch * 1.5, land ? cw * 0.46 : cw) : ch * 0.74, cx = land ? x + 8 : W / 2 - cwd / 2, tx = land && pic ? cx + cwd + 18 : x, twd = x + cw - tx, ty0 = land || !pic ? y0 + 2 : y0 + ch + 14;
      if (k === 1) KNOWN.add("carre"); if (k === "N") KNOWN.add("chapeau");   /* (le petit carré, le chapeau : présentés avant que leur carte soit gagnée) */
      const ok = pic && k !== "Z" && k !== "T" && k !== "A" && k !== "M" && k !== "W" && k !== "V" && k !== "S" && k !== "G" && k !== "H" && k !== "I" && k !== "E" && k !== "L" && k !== "K" && k !== "D" && k !== "C" && !!(k === "N" ? RADIO.etat().card : k === "R" ? BANDE.etat().card : k === "X" ? PLAN.etat().card : k === "J" ? PLAN.etat().jcard : SAVE[CK(k)]).ok;
      if (!pic) { } else if (k === "N") RADIO.card(cx, y0, cwd, ch, ok); else if (k === "R") BANDE.card(cx, y0, cwd, ch, ok); else if (k === "X") PLAN.card(cx, y0, cwd, ch, ok); else if (k === "J") PLAN.cardJ(cx, y0, cwd, ch, ok); else if (k === "Z") FILM.draw("zed", 0, 99, cx, y0, cwd, ch); else if (k === "T") PLAN.cardT(cx, y0, cwd, ch); else if (k === "A") PLAN.cardA(cx, y0, cwd, ch); else if (k === "M") PLAN.cardM(cx, y0, cwd, ch); else if (k === "W") PLAN.cardW(cx, y0, cwd, ch); else if (k === "V") PLAN.cardV(cx, y0, cwd, ch); else if (k === "S") RADIO.cardS(cx, y0, cwd, ch); else if (k === "G") PLAN.cardG(cx, y0, cwd, ch); else if (k === "H" || k === "I" || k === "E") PLAN.cardY(k, cx, y0, cwd, ch); else if (k === "L") PLAN.cardL(cx, y0, cwd, ch); else if (k === "K" || k === "D" || k === "C") PLAN.cardK(k === "K" ? "pizza" : k === "D" ? "porte" : "carrefour", cx, y0, cwd, ch); else cardDraw(cx, y0, cwd, ch, ok, k);
      let z = pic ? zt : 20, hs; for (;;) { hs = S.map(q => paraFit(q[0], twd, 400, z).h); if (hs.reduce((a, b) => a + b, 0) + (S.length - 1) * 10 <= zy1 - ty0 || z <= 16) break; z--; }   /* (toutes les phrases de la carte à la même taille, la plus grande qui tient) */
      let ty = ty0 + (land || !pic ? Math.max(0, (zy1 - ty0 - hs.reduce((a, b) => a + b, 0) - (S.length - 1) * 10) / 2.4) : 0); S.forEach((q, i) => { para(q[0], tx + twd / 2, ty, twd, ty + hs[i] + 2, q[1], z); ty += hs[i] + 10; });
      if (!land && (nav || fm)) { const aw = 64; if (nav) { B("mn:prev", "<", x, zy1 + 4, aw, 46, { ...o2, size: 24 }); B("mn:next", ">", x + cw - aw, zy1 + 4, aw, 46, { ...o2, size: 24 }); }
        if (fm) B("mn:film", "EN IMAGES", x + (nav ? aw + 8 : 0), zy1 + 4, cw - (nav ? 2 * aw + 16 : 0), 46, oy); else text("UNE AUTRE CARTE", W / 2, zy1 + 27, { size: 16, wt: 900, col: C.dim }); }   /* (0.24 : EN IMAGES rejoue l'explication de cette carte, geste par geste) */
      if (land && (nav || fm)) { const aw = 56; let bx = x; if (nav) { B("mn:prev", "<", bx, by, aw, bh, { ...o2, size: 24 }); B("mn:next", ">", bx + aw + 10, by, aw, bh, { ...o2, size: 24 }); bx += 2 * aw + 20; }
        const m3 = fm ? 3 : 2, bw = (x + cw - bx - (m3 - 1) * 10) / m3; if (fm) { B("mn:film", "EN IMAGES", bx, by, bw, bh, oy); bx += bw + 10; } B("mn:back", "RETOUR", bx, by, bw, bh, fm ? { ...o2, size: 16 } : o2); B("mn:go", c.jeu ? "REPRENDRE" : "FERMER", bx + bw + 10, by, bw, bh, { size: fm ? 16 : 18 }); }
      else foot(by, x, cw, bh);
    }
  } else {   // la page principale
    const ville = G.ph !== "city" && !(G.ph === "title" && !SAVE.cmd), home = G.ph !== "title";
    const I = [["mn:go", c.jeu ? "REPRENDRE" : "FERMER LE MENU", 1]]; if (c.cons) I.push(["mn:cons", "LA CONSIGNE"]); I.push(["mn:cartes", "L'ANTISÈCHE"]);
    const J = []; if (ville) J.push(["mn:ville", c.fin ? "FIN DE LA SÉRIE" : "LA VILLE"]); if (home) J.push(["mn:accueil", "L'ACCUEIL"]);
    const R = [["mn:son", "LE SON", !SAVE.mute], ["mn:calm", "MOINS D'EFFETS", calm()]], vs = "essai " + VERSION, y0 = head(c.jeu ? "PAUSE" : "MENU", c.ou) + (land ? 6 : 10);
    const put = (q, x, y, w, h) => { if (q.length === 3 && typeof q[2] === "boolean") T(q[0], q[1], q[2], x, y, w, h); else B(q[0], q[1], x, y, w, h, q[2] === 1 ? { size: 20 } : o2); };
    const bot = (x, y, w, h) => { text(vs, x + 2, y + h / 2 - (HL ? 10 : 0), { size: 16, wt: 400, col: C.dim, al: "left" }); if (HL) text("prêt hors ligne", x + 2, y + h / 2 + 10, { size: 16, wt: 400, col: C.grn, al: "left" });   /* (0.25 : le jeu est en réserve sur l'appareil) */ B("mn:adulte", "ADULTE", x + w - 104, y, 104, h, SAVE.dev ? { size: 16, fill: C.bg2, col: C.yel, bd: C.yel } : { size: 16, fill: C.bg2, col: C.dim, bd: "rgba(138,144,189,.5)" });   /* (jaune : l'accès est ouvert, le bouton mène droit au panneau) */ };
    if (land) {
      const cw = Math.min((W - 44) / 2, 320), xl = W / 2 - cw - 7, xr = W / 2 + 7, A = I.concat([["bot"]]), Bc = J.concat(R), rows = Math.max(A.length, Bc.length), g = 6, h = clamp((H - y0 - 10 - (rows - 1) * g) / rows, 44, 54);
      hit("mn:panel", xl - 8, y0 - 6, 2 * cw + 30, rows * (h + g) + 6);
      A.forEach((q, i) => { const y = y0 + i * (h + g); if (q[0] === "bot") bot(xl, y, cw, h); else put(q, xl, y, cw, h); }); Bc.forEach((q, i) => put(q, xr, y0 + i * (h + g), cw, h));
    } else {
      const cw = Math.min(W - 32, 360), x = (W - cw) / 2, stack = J.length > 1 && J.some(q => tw(q[1], 18, 900) > (cw - 10) / 2 - 20), nr = I.length + (J.length ? (stack ? J.length : 1) : 0) + R.length + 1,   /* (« FIN DE LA SÉRIE » ne tient pas dans un demi-bouton à 320 px avec la vraie police : alors chaque bouton prend sa ligne) */ g = clamp((H - y0 - 10 - nr * 50 - 6) / (nr - 1), 5, 12), h = clamp((H - y0 - 10 - (nr - 1) * g - 6) / nr, 44, 54); let y = y0;
      hit("mn:panel", x - 8, y0 - 6, cw + 16, nr * (h + g) + 6);
      I.forEach(q => { put(q, x, y, cw, q[2] === 1 ? h + 6 : h); y += (q[2] === 1 ? h + 6 : h) + g; });
      if (stack) J.forEach(q => { put(q, x, y, cw, h); y += h + g; });
      else if (J.length) { const w = (cw - (J.length - 1) * 10) / J.length; J.forEach((q, i) => put(q, x + i * (w + 10), y, w, h)); y += h + g; }
      R.forEach(q => { put(q, x, y, cw, h); y += h + g; }); bot(x, y, cw, h);
    }
  }
  M.ids = ids; if (M.f >= ids.length) M.f = 0;
}
