/* Le robot du TOUR COMPLET (0.33, 29 décembre 2026) : l'étape 16, tout autour d'un point : 360°.
   Il entre par ?tour et joue les 11 moments :
   - to1 : il allume les 3 angles du croisement, puis écrit la somme des 4 ; il se trompe exprès (180, puis 350) : chaque raté a son pourquoi ; à 360, le tour se trace et la phrase attend la fin du tracé ;
   - to2 : 3 rails qui partent d'un point, les 3 nombres donnés : il écrit 240 (un oubli), puis 360 ;
   - après to2, l'antisèche du menu a la page LE TOUR COMPLET (pas avant) ;
   - to3 à to7 : un angle sans nombre ; il écrit la somme des autres, 180 moins un autre, le nombre d'un autre, oublie le petit carré, se trompe 3 fois (la réponse est donnée) ;
   - to8 à to11, au hasard : un raté au 1er (pas de case), puis 3 points du premier coup : 3 cases et la fin ; ENCORE : 4 points au hasard, les cases restent ;
   - 60 points au hasard : 360 en vrai et en dessin, un seul angle sans nombre, des nombres tous différents, le petit carré seulement sur un angle droit dessiné droit ;
   - la ville annonce « LA SUITE : LE TOUR COMPLET » et y mène ; le tableau a sa ligne (étape 16 sur 16), on la rejoue, le menu dit où on est, le retour.
   NODE_PATH=… node pour-tous/tests/tour.js <dossier> [414|320|896couche|360|1280|568couche|393] [vite] */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-tour", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
const file = process.env.FICHIER ? path.resolve(process.env.FICHIER) : path.resolve(__dirname, "..", "debut-180.html");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] } });
  const errs = [], pbs = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const T = commun({ p, out, VP, pbs, vite }), { st, wt, look, until, tap, has, reste } = T;
  const URL0 = "file:///" + file.replace(/\\/g, "/") + (vite ? "?vite" : "");
  const ps = async () => (await st()).plan, up = async (f, why) => { const s = await until(q => q.plan && f(q.plan), why); await p.waitForTimeout(70); return s.plan; };   // (70 ms : le temps qu'une image soit dessinée, les boutons sont ceux de l'écran)
  const jour = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  const sauve = async (plus = {}, ok = false) => { const t = jour(), c = { day: ok ? "2000-1-1" : t, ok }; await p.evaluate(v => localStorage.setItem("angles-180-debut", JSON.stringify(v)), { cmd: true, card: c, card2: c, card3: c, cases: 3, c2: 3, c3: 3, b1: 9, b2: 8, b3: 13, m4: { vu: true, hello: true, c: 3, card: c, b: 4 }, ...plus }); };
  const ph = async nm => { const r = await until(q => q.ph === nm, "arriver à l'écran « " + nm + " »"); await p.waitForTimeout(90); return r; };
  const ouvrir = async () => { await tap("city"); await until(s => s.ph === "city", "la ville"); await p.waitForTimeout(90); };
  const lire = async (re, nm, garde) => { const s = await up(q => q.wait && re.test(q.wait), "la phrase " + nm + " (" + re + ")"); await wt(500); await look(nm); if (garde) await reste("planWait", 8, nm); await tap("p:go"); return s; };
  const glisse = async (dx, dy) => { const s = await ps(), cx = s.view[0] + s.view[2] / 2, cy = s.view[1] + s.view[3] / 2; await p.mouse.move(cx, cy); await p.mouse.down(); for (let i = 1; i <= 6; i++) await p.mouse.move(cx + dx * i / 6, cy + dy * i / 6); await p.mouse.up(); await p.waitForTimeout(60); };
  const voir = async (n, k) => {   // se promener (au doigt) jusqu'à voir cet angle en entier
    for (let i = 0; i < 12; i++) {
      const s = await ps(), q = s.nodes[n].sec[k], v = s.view, inn = (x, y) => x > v[0] + 34 && x < v[0] + v[2] - 34 && y > v[1] + 24 && y < v[1] + v[3] - 24 && !(s.pan && x < v[0] + 70 && y > v[1] + v[3] - 116);   // (pas sous les 2 boutons du zoom)
      if (inn(q.x, q.y) && inn(q.lx, q.ly)) return true;
      const mx = (q.x + q.lx) / 2, my = (q.y + q.ly) / 2, c = (a, m) => Math.max(-m, Math.min(m, a)), dx = c(v[0] + v[2] / 2 - mx, v[2] / 2 - 24), dy = c(v[1] + v[3] / 2 - my, v[3] / 2 - 24); if (Math.hypot(dx, dy) < 12) return true;
      await glisse(dx, dy);
    }
    { const s = await ps(), q = s.nodes[n].sec[k]; pbs.push("se promener : l'angle " + n + "/" + k + " n'arrive jamais à l'écran (" + JSON.stringify({ q: [q.x, q.y, q.lx, q.ly].map(Math.round), view: s.view.map(Math.round), z: s.z, zt: s.zt, pan: s.pan, id: s.id, wait: s.wait, msg: s.msg, pv: s.pv && { step: s.pv.step, rw: s.pv.rw }, nodes: s.nodes.map(N => [Math.round(N.x), Math.round(N.y)]), lock: s.lock, sel: s.sel, jeu: await p.evaluate(() => ({ box: PLAN.box, cam: PLAN.cam, ct: PLAN.ct, drag: !!PLAN.drag, n0: [PLAN.nodes[0].x, PLAN.nodes[0].y], hits: api.hits().map(h => h.id + ":" + [h.x, h.y, h.w, h.h].map(Math.round).join(",")) })), essai: await (async () => { await glisse(0, 70); return p.evaluate(() => ({ cam: PLAN.cam, jl: JL.slice(-6) })); })() }) + ")"); } return false;   /* (l'état complet : ce raté est rare, il faut pouvoir le comprendre du premier coup) */
  };
  const touche = async (n, k) => { await T.calme(ps); await voir(n, k); const s = await ps(), q = s.nodes[n].sec[k]; await p.mouse.click(q.x, q.y); await p.waitForTimeout(50); return T.rails(ps); };   /* 0.26 : si la preuve passe d'un croisement à l'autre, le robot dit aussi les rails parallèles */
  const ecris = async v => { for (const d of String(v)) await tap("p:d" + d); await p.waitForTimeout(30); const s = await ps(); if (s.typed !== String(v)) pbs.push("écrire : « " + s.typed + " » au lieu de « " + v + " »"); };
  const choisi = async (n, k, nm) => { let s = await ps(); if (!s.sel || s.sel[0] !== n || s.sel[1] !== k) s = await touche(n, k); if (!s.sel || s.sel[0] !== n || s.sel[1] !== k) pbs.push(nm + " : l'angle touché n'est pas choisi"); return s; };
  const rate = async (n, k, v, re, nm) => { const s0 = await choisi(n, k, nm); await ecris(v); await tap("p:go"); await p.waitForTimeout(60); const s = await ps(); await look(nm + "-pourquoi"); if (s.nodes[n].sec[k].lit) pbs.push(nm + " : une réponse fausse allume l'angle"); if (!re.test(s.msg || "")) pbs.push(nm + " : le pourquoi attendu n'est pas dit (« " + s.msg + " »)"); if (s.nodes[n].sec[k].miss !== s0.nodes[n].sec[k].miss + 1) pbs.push(nm + " : le raté n'est pas compté"); return s; };
  const allume = async (n, k, nm, photo) => { const s0 = await choisi(n, k, nm), q = s0.nodes[n].sec[k]; if (!q.given) await ecris(q.val); if (photo) await look(nm + "-ecrit"); await tap("p:go"); await p.waitForTimeout(60); const s = await st(); if (s.plan && s.plan.mode === "play" && s.plan.nodes[n] && !s.plan.nodes[n].sec[k].lit && s.plan.id === s0.id) pbs.push(nm + " : la bonne réponse n'allume pas l'angle"); return s.plan; };
  const tout = async (nm, o = {}) => {   // allumer tout ce qui reste (ou seulement les cibles), croisement par croisement ; o.rate : un raté au 1er croisement
    let s = await ps(), raté = false; const id = s.id;
    for (let n = 0; n < s.nodes.length; n++) for (let k = 0; k < s.nodes[n].m; k++) {
      s = await ps(); if (!s || s.mode !== "play" || s.id !== id || s.wait) return; const q = s.nodes[n].sec[k]; if (q.g || q.sq || q.lit || (s.cib && !q.tg)) continue;
      if (s.eq && !q.miss && !o.aide) pbs.push(nm + " : un calcul à trous est affiché sans qu'il se soit trompé (« " + s.eq + " »)");
      if (o.rate && n === 0 && !raté) { raté = true; await choisi(n, k, nm); await ecris(q.val === 17 ? 18 : 17); await tap("p:go"); await p.waitForTimeout(60); const r = await ps(); if (!r.msg) pbs.push(nm + " : un raté sans pourquoi"); await look(nm + "-rate"); }
      await allume(n, k, nm + "-" + n + "-" + k, o.photo && n === 0 && k < 3);
    }
  };
  const suite = async (nm, max = 8) => { const vus = [], id0 = (await ps()).id; for (let i = 0; i < max; i++) { const s = await ps(); if (!s || s.mode !== "play" || !s.wait || s.id !== id0) break; vus.push(s.wait); await wt(350); await look(nm + "-" + (i + 1)); await tap("p:go"); await p.waitForTimeout(90); } return vus; };   // lire toutes les phrases qui attendent (chacune est photographiée)
  const tab = () => p.evaluate(() => api.tab()), textes = () => p.evaluate(() => api.txt().map(t => t.s)), joint = async () => (await textes()).join(" | "), pause = ms => p.waitForTimeout(ms);
  const menu = () => p.evaluate(() => api.menu());
  const c0 = () => ({ day: jour(), ok: false });
  const poser = async v => { await p.goto(URL0); await p.evaluate(x => localStorage.setItem("angles-180-debut", JSON.stringify(x)), v); await p.reload(); await pause(400); for (let i = 0; i < 40 && !(await has("start")); i++) await pause(100); await ouvrir(); };
  const table = async nm => { await tap("m0"); const s = await until(q => q.ph === "rails", nm + " : l'écran LES RAILS"); await pause(120); return s; };
  const page = async n => { for (let i = 0; i < 4 && (await tab()).pg !== n; i++) { await tap("tpage"); await pause(90); } if ((await tab()).pg !== n) pbs.push("le bouton PAGE n'arrive pas à la page " + (n + 1)); };
  const revenir = async (nm, pg) => { await p.evaluate(() => api.press("again")); await pause(120); const s = await st(), t = await tab(); if (s.ph !== "rails") pbs.push(nm + " : la fin d'une étape choisie dans le tableau doit y ramener (" + s.ph + ")"); if (t.pg !== pg) pbs.push(nm + " : le retour doit se faire sur la même page (" + (t.pg + 1) + ")"); };
  const menuDit = async (nm, re) => { await tap("menu"); await pause(90); const m = await menu(); if (!m || !re.test(m.ou)) pbs.push(nm + " : le menu doit dire où on est (« " + (m && m.ou) + " », attendu " + re + ")"); await look(nm + "-menu"); await tap("mn:go"); await pause(90); };
  const TOUT = { cmd: true, card: c0(), card2: c0(), card3: c0(), cases: 3, c2: 3, c3: 3, b1: 9, b2: 8, b3: 13, m4: { vu: true, hello: true, c: 3, card: c0(), b: 4 }, pl: { vu: true, hello: true, c: 3, card: c0(), b: 5, pvu: true, pc: 3, pv: true, jv: true, zv: true, jhello: true, jc: 3, jcard: c0(), iv: true, cv: true, kv: true, av: true, tv: true, tc: 3, nm: {} }, rd: { vu: true, hello: true, c: 3, card: c0(), b: 6, dv: true, fb: true, rl: true } };
  const etat = () => p.evaluate(() => PLAN.etat());
  const lent = async (re, nm) => { const s = await up(q => q.wait && re.test(q.wait), "la phrase " + nm + " (" + re + ")"); await p.evaluate(() => api.press("p:go")); await pause(60); const r = await ps(); if (!r.wait || r.wait !== s.wait) pbs.push(nm + " : la phrase doit attendre la fin du tour qui se trace (SUITE trop tôt)"); await pause(vite ? 650 : 2200);   /* (en accéléré, le temps du jeu va 4 fois plus vite) */ const q = await ps(); await look(nm); if (!q.tq || !q.tq.done || q.tq.t < 1.6) pbs.push(nm + " : le tour complet n'est pas tracé (" + JSON.stringify(q.tq) + ")"); await tap("p:go"); return s; };   // « OUI : … = 360° » : le tour se trace, SUITE attend
  const somme = async (nm, faux = []) => {   // la somme de tous les angles, écrite ; faux : des nombres faux d'abord, chacun avec le pourquoi attendu
    let s = await up(q => q.tq && !q.tq.done && !q.wait, nm + " : la somme demandée"); await wt(300); await look(nm + "-somme"); const n = s.tq.tv.length;
    if (!new RegExp(" : ¶ COMBIEN À EUX " + n + " \\?$").test(s.cap || "")) pbs.push(nm + " : la question de la somme n'est pas dite (« " + s.cap + " »)");
    if (s.eq !== s.tq.tv.join("° + ") + "° = ?") pbs.push(nm + " : le calcul à écrire n'est pas affiché (« " + s.eq + " »)"); if (s.tq.tv.reduce((a, b) => a + b, 0) !== 360) pbs.push(nm + " : les angles ne font pas 360 (" + s.tq.tv + ")");
    for (const [v, re] of faux) { await ecris(v); await tap("p:go"); await pause(80); const r = await ps(); await look(nm + "-somme-ratee-" + v); if (!r.tq || r.tq.done) pbs.push(nm + " : une somme fausse (" + v + ") est acceptée"); if (!re.test(r.msg || "")) pbs.push(nm + " : somme " + v + ", le pourquoi attendu n'est pas dit (« " + r.msg + " », attendu " + re + ")"); }
    await ecris(360); s = await ps(); if (s.eq !== s.tq.tv.join("° + ") + "° = 360°") pbs.push(nm + " : le nombre écrit ne se voit pas dans le calcul (« " + s.eq + " »)"); await look(nm + "-somme-ecrite"); await tap("p:go"); await lent(/= 360°\.$/, nm + "-tour");
  };
  const pret = async id => { const s = await up(q => q.id === id && q.mode === "play" && !q.lock && !q.wait, id + " : le plan"); await wt(300); await look(id); if (s.run !== "tour") pbs.push(id + " : l'histoire attendue est « tour » (" + s.run + ")"); return s; };
  const vide = s => s.nodes[0].sec.findIndex(q => !q.g && !q.sq && !q.lit);
  const point = (s, id, m) => { const N = s.nodes[0], V = N.sec.map(q => q.val); if (!N.star) pbs.push(id + " : un point d'où partent des rails est attendu"); if (m && N.m !== m) pbs.push(id + " : " + m + " rails attendus (" + N.m + ")"); if (V.reduce((a, b) => a + b, 0) !== 360) pbs.push(id + " : les angles ne font pas 360 (" + V + ")"); if (N.sec.filter(q => !q.g && !q.sq && !q.lit).length !== 1) pbs.push(id + " : un seul angle sans nombre attendu"); if (Math.round(N.sec.reduce((a, q) => a + q.w, 0)) !== 360) pbs.push(id + " : le dessin ne fait pas le tour"); return V; };
  const fini = async (id, V) => { const re = new RegExp("^OUI : ¶ " + V.join("° \\+ ") + "° ¶ = 360°\\.$"); await lire(re, id + "-oui"); };
  try {
    await p.goto(URL0 + (vite ? "&" : "?") + "tour"); await p.waitForTimeout(500); await tap("start");
    /* ---------- to1 : le croisement, la somme des 4 ---------- */
    await lire(/^UN CROISEMENT, UN SEUL NOMBRE\. ¶ ALLUME SES 3 AUTRES ANGLES\.$/, "to1-bonjour", true); let s = await pret("to1"); if (s.n !== 11) pbs.push("?tour doit lancer les 11 moments (" + s.n + ")"); if ((await etat()).oc !== 0 || (await etat()).ov) pbs.push("départ : ni case, ni étape vue");
    await tout("to1"); if ((await etat()).or) pbs.push("to1 : la page de l'antisèche ne s'ouvre pas avant la règle"); await somme("to1", [[180, /^180° : UN DEMI-TOUR\. ¶ ADDITIONNE LES 4 NOMBRES\.$/], [350, /^PRESQUE\. ¶ 70 \+ 110 = 180, 2 FOIS\. ¶ ET 180 \+ 180 = \?$/]]);
    await lire(/^UN DEMI-TOUR : 180°\. ¶ L'AUTRE DEMI-TOUR : 180°\. ¶ 180° \+ 180° = 360°\.$/, "to1-fin-1"); await lire(/^360°, C'EST LE TOUR COMPLET : ¶ TOUT AUTOUR DU POINT\.$/, "to1-fin-2");
    /* ---------- to2 : 3 rails qui partent d'un point ---------- */
    await lire(/^ICI, 3 RAILS PARTENT D'UN POINT ET S'ARRÊTENT LÀ\.$/, "to2-bonjour"); await lire(/ET POURTANT…$/, "to2-bonjour-2"); s = await up(q => q.id === "to2" && q.tq, "to2"); if (!s.nodes[0].star || s.nodes[0].m !== 3 || s.nodes[0].sec.some(q => !q.g)) pbs.push("to2 : 3 rails d'un point, les 3 nombres donnés");
    await somme("to2", [[240, /^À EUX 3 : ¶ ADDITIONNE LES 3 NOMBRES\.$/], [250, /^PRESQUE\. ¶ 130 \+ 110 = 240\. ¶ PUIS 240 \+ 120 = \?$/]]); await lire(/^ENCORE 360°\. ¶ TOUT AUTOUR D'UN POINT : ¶ TOUJOURS 360°\.$/, "to2-fin");
    /* ---------- l'antisèche : la règle trouvée a sa page, pas avant ---------- */
    await lire(/^MAINTENANT, UN ANGLE N'A PAS SON NOMBRE\.$/, "to3-bonjour"); await pause(200);
    { await tap("menu"); await pause(90); await tap("mn:cartes"); await pause(120); const m = await menu(), J = (await textes()).join(" "); await look("antiseche"); if (!m || m.page !== "cartes") pbs.push("antisèche : elle ne s'ouvre pas"); if (!/LE TOUR COMPLET · \d SUR \d/.test(J)) pbs.push("antisèche : elle doit s'ouvrir sur la page LE TOUR COMPLET (" + J.slice(0, 300) + ")"); if (!/TOUT AUTOUR D'UN POINT : LE TOUR COMPLET, 360°\./.test(J.replace(/\s+/g, " ")) || !/360° MOINS TOUS LES AUTRES/.test(J.replace(/\s+/g, " "))) pbs.push("antisèche : la règle du tour complet manque (" + J.slice(0, 300) + ")"); await tap("mn:back"); await pause(90); await tap("mn:go"); await pause(120); }
    /* ---------- to3 : un angle manque (le calcul à trous est là) ---------- */
    await lire(/^LE TOUR COMPLET FAIT TOUJOURS 360°\.$/, "to3-bonjour-2"); s = await up(q => q.id === "to3" && !q.lock && !q.wait && q.sel, "to3"); await look("to3"); point(s, "to3", 3);
    if (s.eq !== "150° + 80° + ? = 360°") pbs.push("to3 : le calcul à trous attendu dès le début (« " + s.eq + " »)");
    await rate(0, 2, 230, /^230° : TOUS LES AUTRES\. ¶ LE TOUR COMPLET : 360°\.$/, "to3"); await rate(0, 2, 100, /^150 \+ 80 = 230\. ¶ PUIS 360 − 230 = \?$/, "to3-2"); await allume(0, 2, "to3"); await fini("to3", [150, 80, 130]);
    /* ---------- to4 : tordu ---------- */
    await lire(/^CE PLAN EST TORDU\. SEULS LES NOMBRES SONT VRAIS\.$/, "to4-bonjour"); s = await pret("to4"); point(s, "to4", 3); if (s.eq) pbs.push("to4 : pas de calcul à trous avant un raté (« " + s.eq + " »)");
    await rate(0, vide(s), 80, /^PAS DE LIGNE DROITE ICI\. ¶ LE TOUR COMPLET : 360°\.$/, "to4"); s = await ps(); if (s.eq !== "100° + 95° + ? = 360°") pbs.push("to4 : après un raté, le calcul à trous (« " + s.eq + " »)"); await allume(0, 2, "to4"); await fini("to4", [100, 95, 165]);
    /* ---------- to5 : 4 rails ; 3 ratés : la réponse est donnée ---------- */
    await lire(/^4 RAILS, MAINTENANT\. 3 NOMBRES\.$/, "to5-bonjour"); s = await pret("to5"); point(s, "to5", 4);
    await rate(0, 3, 125, /^RIEN NE LES DIT ÉGAUX\. ¶ LE TOUR COMPLET : 360°\.$/, "to5"); await rate(0, 3, 110, /^75 \+ 125 \+ 60 = 260\. ¶ PUIS 360 − 260 = \?$/, "to5-2");
    await choisi(0, 3, "to5-3"); await ecris(111); await tap("p:go"); await pause(80); s = await ps(); await look("to5-donne"); if (!/^PAS GRAVE\. 75° \+ 125° \+ 60° \+ 100° = 360°\.$/.test(s.msg || "") || s.typed !== "100") pbs.push("to5 : au 3e raté, la réponse est donnée avec son calcul (« " + s.msg + " », « " + s.typed + " »)"); await allume(0, 3, "to5"); await fini("to5", [75, 125, 60, 100]);
    /* ---------- to6 : le petit carré ---------- */
    await lire(/^LE PETIT CARRÉ EST LÀ, SANS NOMBRE\. ¶ TU SAIS CE QU'IL VAUT\.$/, "to6-bonjour"); s = await pret("to6"); point(s, "to6", 4); if (!s.nodes[0].sec[0].sq || s.nodes[0].sec[0].w !== 90) pbs.push("to6 : le petit carré sur un angle dessiné droit");
    await rate(0, 3, 150, /^LE PETIT CARRÉ COMPTE : ¶ IL VAUT 90°\.$/, "to6"); s = await ps(); if (s.eq !== "90° + 140° + 70° + ? = 360°") pbs.push("to6 : le calcul à trous doit écrire le 90° du petit carré (« " + s.eq + " »)"); await allume(0, 3, "to6"); await fini("to6", [90, 140, 70, 60]);
    /* ---------- to7 : 200°, dessiné plus petit qu'un demi-tour ---------- */
    await lire(/^ICI, L'ANGLE SANS NOMBRE EST TRÈS OUVERT\.$/, "to7-bonjour"); s = await pret("to7"); point(s, "to7", 3); if (s.nodes[0].sec[0].w !== 200) pbs.push("to7 : l'angle de 200° doit être dessiné en vrai (plus qu'un demi-tour)");
    await rate(0, 0, 20, /^PAS DE LIGNE DROITE ICI\. ¶ LE TOUR COMPLET : 360°\.$/, "to7"); await allume(0, 0, "to7"); await lire(/^200° : PLUS QU'UN DEMI-TOUR \(180°\)\. ¶ UN ANGLE PEUT ÊTRE AUSSI GRAND\.$/, "to7-fin");
    /* ---------- to8 à to11 : au hasard ; un raté (pas de case), puis 3 du premier coup ---------- */
    await lire(/^SANS AIDE, MAINTENANT\. ¶ UN POINT ALLUMÉ DU PREMIER COUP : ¶ UNE CASE\.$/, "to8-bonjour");
    for (let i = 8; i <= 11; i++) { const id = "to" + i; s = await pret(id); const V = point(s, id), k = vide(s); if (new Set(V).size !== V.length) pbs.push(id + " : 2 angles ont le même nombre (" + V + ")");
      if (i === 8) { const autres = V.filter((v, j) => j !== k).reduce((a, b) => a + b, 0); await rate(0, k, autres > 999 ? 17 : autres, /TOUS LES AUTRES|PETIT CARRÉ COMPTE/, id); }
      await allume(0, k, id); const c = (await etat()).oc, att = i - 8; if (c !== att) pbs.push(id + " : " + c + " case(s), " + att + " attendue(s)"); await fini(id, V); }
    /* ---------- la fin ---------- */
    s = await up(q => q.mode === "end", "la fin"); await wt(1500); await look("fin"); { const T2 = await textes(), J = T2.join(" ");
      ["LE TOUR COMPLET", "ENCORE"].forEach(a => { if (!T2.includes(a)) pbs.push("fin : il manque « " + a + " » (" + J + ")"); }); if (!/TOUT AUTOUR D'UN POINT : 360°.*UN ANGLE MANQUE \? 360° MOINS TOUS LES AUTRES/.test(J.replace(/\s+/g, " "))) pbs.push("fin : la règle manque (" + J + ")"); if (!J.includes("LES 3 CASES SONT À TOI")) pbs.push("fin : la ligne des cases manque (" + J + ")"); }
    if (!(await etat()).ov) pbs.push("fin : l'étape n'est pas notée comme vue");
    /* ---------- ENCORE : 4 points au hasard, les cases restent ---------- */
    await tap("p:encore"); s = await pret("tor1"); if (s.n !== 4) pbs.push("encore : 4 points attendus (" + s.n + ")"); { const V = point(s, "tor1"); await allume(0, vide(s), "tor1"); await fini("tor1", V); } s = await pret("tor2"); if ((await etat()).oc !== 3) pbs.push("encore : les 3 cases restent");
    /* ---------- 60 points au hasard ---------- */
    for (let i = 0; i < 60; i++) { const N = await p.evaluate(() => PLAN.essaiTour()), V = N.map(q => q[0]);
      if (V.reduce((a, b) => a + b, 0) !== 360 || N.reduce((a, q) => a + q[1], 0) !== 360) pbs.push("hasard " + i + " : pas 360 (" + JSON.stringify(N) + ")"); if (N.filter(q => !q[2] && !q[3]).length !== 1) pbs.push("hasard " + i + " : un seul angle sans nombre (" + JSON.stringify(N) + ")"); if (new Set(V).size !== V.length || V.some(v => v < 35 || v > 170 || v % 5)) pbs.push("hasard " + i + " : des nombres tous différents, de 35 à 170, de 5 en 5 (" + V + ")");
      if (N.some(q => q[3] && (q[0] !== 90 || q[1] !== 90)) || N.some(q => !q[3] && q[0] === 90)) pbs.push("hasard " + i + " : le petit carré seulement sur un angle droit dessiné droit, et jamais de 90 écrit (" + JSON.stringify(N) + ")"); if (N.some(q => q[1] < 70)) pbs.push("hasard " + i + " : un angle dessiné trop étroit pour son nombre (" + JSON.stringify(N) + ")"); }
    /* ---------- la ville l'annonce et y mène ; le tableau ---------- */
    await poser(TOUT); { const T2 = await textes(); await look("ville"); if (!T2.includes("ÉTAPES : 15 SUR 20")) pbs.push("ville : « ÉTAPES : 15 SUR 20 » attendu (" + T2.filter(x => /ÉTAPES/.test(x)).join(" | ") + ")"); if (!T2.join(" ").includes("LA SUITE : LE TOUR COMPLET")) pbs.push("ville : « LA SUITE : LE TOUR COMPLET » attendu (" + T2.filter(x => /SUITE/.test(x)).join(" | ") + ")"); if (!T2.includes("CONTINUER")) pbs.push("ville : le bouton doit dire CONTINUER"); }
    await table("tableau"); { const t = await tab(), T2 = await textes(); await look("tableau-page3"); if (t.pg !== 2 || t.si !== 15) pbs.push("tableau : il s'ouvre à la page 3, suite 16 (" + JSON.stringify([t.pg + 1, t.si + 1]) + ")"); if (t.L.length !== 20) pbs.push("tableau : 20 étapes attendues (" + t.L.length + ")");
      ["LE TOUR COMPLET", "À DÉCOUVRIR", "ÉTAPE 17", "DANS LE NOIR", "PAGE 3 SUR 4"].forEach(a => { if (!T2.includes(a)) pbs.push("tableau : il manque « " + a + " » (" + T2.join(" | ") + ")"); }); if (T2.some(a => /POINTU|AIGU|OBTUS/.test(a))) pbs.push("tableau : l'étape 17, dans le noir, ne dit pas son nom"); if (!T2.join(" ").includes("LA SUITE : L'ÉTAPE 16.")) pbs.push("tableau : « LA SUITE : L'ÉTAPE 16. » attendu"); }
    await tap("back"); await ph("city"); await tap("start"); s = await until(q => q.ph === "plan" && q.plan && q.plan.id === "to1", "CONTINUER mène au tour complet"); if (s.plan.run !== "tour") pbs.push("ville : l'histoire attendue est « tour » (" + s.plan.run + ")");
    { const V = JSON.parse(JSON.stringify(TOUT)); V.pl.ov = true; V.pl.oc = 1; await poser(V); const T2 = await textes(); await look("ville-apres"); if (!T2.includes("ÉTAPES : 16 SUR 20")) pbs.push("ville, après : « ÉTAPES : 16 SUR 20 » attendu (" + T2.filter(x => /ÉTAPES/.test(x)).join(" | ") + ")"); if (T2.join(" ").includes("LA SUITE : LE TOUR COMPLET")) pbs.push("ville, après : la suite annonce encore le tour complet"); }
    await table("tableau-apres"); await page(2); { const T2 = await textes(); await look("tableau-apres"); if (!T2.includes("VU : 360° AU TOTAL")) pbs.push("tableau, après : « VU : 360° AU TOTAL » attendu (" + T2.join(" | ") + ")"); }
    await tap("q6"); await until(q => q.ph === "plan" && q.plan && q.plan.id === "to1", "la ligne du tableau rejoue le tour complet"); await pause(300); if (!(await tab()).from) pbs.push("tableau : le retour n'est pas armé"); await menuDit("rejoue", /^LE TOUR COMPLET/); await revenir("rejoue", 2); await tap("back"); await ph("city");
    { const V = JSON.parse(JSON.stringify(TOUT)); V.pl.ov = true; V.pl.oc = 3; await poser(V); await table("tableau-3-cases"); await page(2); const T2 = await textes(); await look("tableau-3-cases"); if (!T2.join(" ").includes("3 CASES : LE TOUR, 360°")) pbs.push("tableau, 3 cases : « 3 CASES : LE TOUR, 360° » attendu (" + T2.join(" | ") + ")"); }
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "TOUR : À REVOIR\n- " + pbs.join("\n- ") : "TOUR : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
