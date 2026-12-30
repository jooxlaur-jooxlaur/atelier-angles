/* Le robot de TRACER UN ANGLE (0.36, 30 décembre 2026) : l'étape 19, le geste inverse de la mesure.
   Le nombre est donné, le rapporteur est déjà posé ; le joueur amène l'autre rail sous le bon trait, puis appuie sur C'EST TRACÉ.
   Il entre par ?tracer et joue les 11 moments, en débutant qui se trompe exprès :
   - cs1 : il appuie sans avoir bougé le rail, s'arrête un trait trop loin (le pourquoi dit où il était, l'essai reste en pointillés), rappuie sans bouger (pas un raté de plus),
           se trompe encore (la rangée à suivre s'éclaire), puis trace 60° en glissant ;
   - cs2 : 3 ratés : le rail va tout seul sous le 130, il n'a plus qu'à appuyer ;
   - cs3 : 2 rangées, le 0 du rail est à gauche : il suit l'autre rangée (140 au lieu de 40), le pourquoi le dit ; il trace d'un seul toucher ; la fin apprend à vérifier (pointu ou large) ;
   - cs4 : 75°, trop près du 0 puis un trait à côté ; il finit au clavier (flèches, Entrée) ;
   - cs5 : 90°, le petit carré se pose ; cs6 : 180°, la ligne droite ; cs7 : le rapporteur retourné, l'autre rangée encore ;
   - cs8 à cs11, au hasard : un raté au 1er (pas de case), puis 3 du premier coup : 3 cases et la fin ; ENCORE : 4 au hasard, les cases restent ;
   - 80 tirages au hasard : de 5 en 5, jamais 90, le rail part loin du bon trait et jamais sur le piège de l'autre rangée ;
   - partout : pas de pavé de chiffres, le rapporteur tient en entier dans la vue, ses nombres font 16 px au moins, on ne se promène pas ;
   - la ville annonce « LA SUITE : TRACER UN ANGLE » et y mène ; le tableau a sa ligne (étape 19 sur 19, page 4), on la rejoue, le menu dit où on est, le retour.
   NODE_PATH=… node pour-tous/tests/tracer.js <dossier> [414|320|896couche|360|1280|568couche|393] [vite] */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-tracer", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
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
  const RAPR = 108, OUI = /^L'ANGLE EST TRACÉ\.$/;
  const pret = async (id, tgt) => { const s = await up(q => q.id === id && q.mode === "play" && !q.lock && !q.wait, id + " : le plan"); await wt(450); await look(id); const r = await ps();
    if (r.run !== "cons") pbs.push(id + " : l'histoire attendue est « cons » (" + r.run + ")"); if (r.pan) pbs.push(id + " : on ne se promène pas ici"); if (!r.cs || !r.rp || !r.rp.on) { pbs.push(id + " : le rapporteur doit être posé d'office (" + JSON.stringify([r.cs, r.rp]) + ")"); return r; }
    if (!r.rp.fit) pbs.push(id + " : le rapporteur ne tient pas en entier dans la vue"); if (r.rp.fs < 16) pbs.push(id + " : ses nombres font moins de 16 px (" + r.rp.fs + ")");
    if (tgt != null && r.cs.tgt !== tgt) pbs.push(id + " : " + tgt + "° attendu (" + r.cs.tgt + ")"); if (r.cs.moved || r.cs.done || r.cs.given) pbs.push(id + " : au départ, rien n'est fait (" + JSON.stringify(r.cs) + ")"); if (r.cs.cur === r.cs.tgt) pbs.push(id + " : le rail part déjà sous le bon trait");
    if (r.nodes[0].sec[0].lit || r.nodes[0].sec[0].w !== r.cs.cur || r.nodes[0].sec[0].val !== r.cs.tgt) pbs.push(id + " : l'angle dessiné doit suivre le rail (" + JSON.stringify(r.nodes[0].sec[0]) + ")");
    if (r.eq !== "ANGLE À TRACER : " + r.cs.tgt + "°") pbs.push(id + " : la ligne « ANGLE À TRACER : " + r.cs.tgt + "° » manque (« " + r.eq + " »)"); if (r.cap !== "GLISSE LE RAIL ¶ SOUS LE BON TRAIT.") pbs.push(id + " : la consigne (« " + r.cap + " »)");
    if (await has("p:d1") || await has("p:del")) pbs.push(id + " : pas de pavé de chiffres ici"); if (!(await has("p:go"))) pbs.push(id + " : le bouton C'EST TRACÉ manque"); { const T2 = await textes(); if (!T2.includes("C'EST TRACÉ")) pbs.push(id + " : le bouton doit dire C'EST TRACÉ (" + T2.join(" | ").slice(0, 200) + ")"); }
    return r; };
  const pt = (s, c, k = 0.72) => { const N = s.nodes[0], I = s.cs, d = (I.side ? I.B - c : I.B + c) * Math.PI / 180, r = k * RAPR * s.z; return [N.x + r * Math.cos(d), N.y + r * Math.sin(d)]; };
  const vise = async (c, nm, mode) => {   // amener le rail sous le trait c : en glissant (le long de l'arc), d'un seul toucher, ou au clavier
    const s = await ps(), c0 = s.cs.cur;
    if (mode === "touche") { const a = pt(s, c); await p.mouse.click(a[0], a[1]); }
    else if (mode === "clavier") { const n = Math.abs(c - c0) / 5; for (let i = 0; i < n; i++) await p.keyboard.press(c > c0 ? "ArrowUp" : "ArrowDown"); { const a = (await ps()).cs.cur, x0 = pt(await ps(), a)[0]; await p.keyboard.press("ArrowRight"); await pause(40); const r = await ps(), x1 = pt(r, r.cs.cur)[0]; if (r.cs.cur !== a && x1 < x0 - 0.5) pbs.push(nm + " : la flèche droite envoie le bout du rail à gauche"); if (r.cs.cur !== a) { await p.keyboard.press(r.cs.cur > a ? "ArrowDown" : "ArrowUp"); await pause(40); } } }
    else { const a = pt(s, c0, 0.95); await p.mouse.move(a[0], a[1]); await p.mouse.down(); const n = Math.max(3, Math.round(Math.abs(c - c0) / 6)); for (let i = 1; i <= n; i++) { const b = pt(s, c0 + (c - c0) * i / n, 0.95 - 0.23 * i / n); await p.mouse.move(b[0], b[1]); } await p.mouse.up(); }
    await pause(70); const r = await ps(); if (!r.cs || r.cs.cur !== c) pbs.push(nm + " : le rail n'arrive pas sous le " + c + " (" + JSON.stringify(r.cs) + ")"); else if (r.nodes[0].sec[0].w !== c) pbs.push(nm + " : l'angle dessiné ne suit pas le rail (" + r.nodes[0].sec[0].w + ")"); if (r.cs && !r.cs.moved) pbs.push(nm + " : le rail bougé n'est pas noté"); if (r.nodes[0].sec[0].lit) pbs.push(nm + " : bouger le rail ne doit rien allumer"); return r; };
  const mal = async (c, re, nm, mode) => { const s0 = await vise(c, nm, mode); await tap("p:go"); await pause(90); const s = await ps(); await look(nm + "-pourquoi"); if (s.nodes[0].sec[0].lit) pbs.push(nm + " : un angle faux (" + c + "°) est accepté"); if (!re.test(s.msg || "")) pbs.push(nm + " : le pourquoi attendu n'est pas dit (« " + s.msg + " », attendu " + re + ")"); if (s.nodes[0].sec[0].miss !== s0.nodes[0].sec[0].miss + 1) pbs.push(nm + " : le raté n'est pas compté"); if (!s.rp || !s.rp.on) pbs.push(nm + " : le rapporteur doit rester posé après un raté"); return s; };
  const trace = async (nm, mode, entree) => { const s0 = await ps(), t = s0.cs.tgt; await vise(t, nm, mode); await look(nm + "-pret"); if (entree) await p.keyboard.press("Enter"); else await tap("p:go"); await pause(90); const s = await ps(); if (s.id === s0.id && s.mode === "play" && !s.nodes[0].sec[0].lit) pbs.push(nm + " : le bon trait (" + t + "°) n'allume pas l'angle (« " + s.msg + " »)"); return s; };
  const dit = (s, re, nm) => { if (!re.test(s.msg || "")) pbs.push(nm + " : « " + s.msg + " », attendu " + re); };
  const loin = s => { const t = s.cs.tgt; for (const d of [40, -40, 30, -30, 55, -55]) { const c = t + d; if (c >= 10 && c <= 175 && c !== 180 - t && c !== s.cs.cur) return c; } return t > 90 ? t - 25 : t + 25; };   // un trait faux, ni tout près ni sur l'autre rangée
  try {
    await p.goto(URL0 + (vite ? "&" : "?") + "tracer"); await p.waitForTimeout(500); await tap("start");
    /* ---------- cs1 : 60°, une rangée ; appuyer sans bouger, un trait trop loin, encore raté, puis tracé en glissant ---------- */
    { const r = await up(q => q.wait && /^ICI, LE NOMBRE/.test(q.wait), "cs1 : le bonjour"); if (!r.rp || !r.rp.on) pbs.push("cs1 : le rapporteur doit être là dès le bonjour"); }
    await lire(/^ICI, LE NOMBRE ¶ EST DONNÉ : 60°\.$/, "cs1-bonjour", true); await lire(/^À TOI DE TRACER L'ANGLE\. ¶ GLISSE LE RAIL\.$/, "cs1-bonjour-2");
    let s = await pret("cs1", 60); if (s.n !== 11) pbs.push("?tracer doit lancer les 11 moments (" + s.n + ")"); { const e = await etat(); if (e.bv || e.bc) pbs.push("départ : ni étape vue, ni case (" + JSON.stringify([e.bv, e.bc]) + ")"); }
    if (s.rp.rows !== 1 || s.rp.on.side !== 1) pbs.push("cs1 : une seule rangée, son 0 sur le rail");
    await tap("p:go"); await pause(70); s = await ps(); dit(s, /^GLISSE D'ABORD ¶ LE RAIL SOUS ¶ LE BON TRAIT\.$/, "cs1, C'EST TRACÉ sans avoir bougé"); if (s.nodes[0].sec[0].miss) pbs.push("cs1 : appuyer sans avoir bougé n'est pas un raté"); await look("cs1-sans-bouger");
    s = await mal(70, /^PRESQUE : LÀ, 70°\. ¶ UN GRAND TRAIT : 10°\.$/, "cs1-presque"); if (s.cs.ghost !== 70) pbs.push("cs1 : l'essai raté doit rester noté (pointillés)"); if (s.rp.help) pbs.push("cs1 : l'aide jaune ne vient qu'au 2e raté");
    await tap("p:go"); await pause(70); s = await ps(); if (s.nodes[0].sec[0].miss !== 1) pbs.push("cs1 : rappuyer sans avoir bougé ne compte pas un raté de plus (" + s.nodes[0].sec[0].miss + ")");
    s = await mal(120, /^SUIS LA RANGÉE DU 0 ¶ JUSQU'AU 60\.$/, "cs1-rangee"); if (!s.rp.help) pbs.push("cs1 : au 2e raté, la rangée à suivre doit s'éclairer");
    s = await trace("cs1"); if (!s.rp.on) pbs.push("cs1 : le rapporteur reste posé pendant les phrases de fin");
    await lire(/^OUI : 60°\. ¶ TU AS TRACÉ ¶ UN ANGLE\.$/, "cs1-fin-1"); await lire(/^LE 0 SUR UN RAIL, ¶ L'AUTRE RAIL ¶ SOUS LE NOMBRE\.$/, "cs1-fin-2");
    /* ---------- cs2 : 130°, les traits ; 3 ratés : le rail y va tout seul ---------- */
    await lire(/^PAS DE 130 ÉCRIT : ¶ COMPTE LES TRAITS\.$/, "cs2-bonjour"); s = await pret("cs2", 130);
    { await tap("menu"); await pause(90); const m = await menu(); if (!m || !/^TRACER UN ANGLE/.test(m.ou)) pbs.push("menu : il doit dire où on est (« " + (m && m.ou) + " »)"); if (!m || !/^GLISSE LE RAIL/.test(m.cons || "")) pbs.push("menu : la consigne (« " + (m && m.cons) + " »)"); await look("cs2-menu"); await tap("mn:go"); await pause(90); }
    await mal(120, /^PRESQUE : LÀ, 120°\. ¶ UN GRAND TRAIT : 10°\.$/, "cs2-1"); await mal(150, /^APRÈS LE 120 : ¶ 1 GRAND TRAIT\.$/, "cs2-2", "touche");
    s = await mal(90, /^CE N'EST PAS GRAVE\. ¶ REGARDE LE RAIL\.$/, "cs2-3"); if (!s.cs.given) pbs.push("cs2 : au 3e raté, le rail doit aller au bon trait");
    s = await up(q => q.cs && !q.cs.an && q.cs.cur === 130, "cs2 : le rail arrive sous le 130"); await pause(120); await look("cs2-montre"); s = await ps(); if (s.cap !== "CE N'EST PAS GRAVE. ¶ LE RAIL EST SOUS LE 130. ¶ APPUIE : C'EST TRACÉ." && s.cap !== "CE N'EST PAS GRAVE. ¶ LE RAIL EST AU 130. ¶ APPUIE : C'EST TRACÉ.") pbs.push("cs2, montré : la consigne (« " + s.cap + " »)"); if (s.nodes[0].sec[0].lit) pbs.push("cs2 : montré n'est pas allumé : c'est lui qui appuie");
    { const a = pt(s, 60); await p.mouse.click(a[0], a[1]); await pause(70); const r = await ps(); if (r.cs.cur !== 130) pbs.push("cs2 : une fois montré, le rail ne bouge plus"); }
    await tap("p:go"); await pause(90); await lire(/^APRÈS LE 120 : ¶ 1 GRAND TRAIT, ¶ 10° DE PLUS\.$/, "cs2-fin");
    /* ---------- cs3 : 2 rangées, le 0 du rail à gauche ; l'autre rangée ---------- */
    await lire(/^2 RANGÉES\. ¶ OÙ EST LE 0 ¶ DU RAIL \?$/, "cs3-bonjour"); s = await pret("cs3", 40); if (s.rp.rows !== 2 || s.rp.on.side !== 0) pbs.push("cs3 : 2 rangées, le 0 du rail sur la rangée du dedans");
    s = await mal(140, /^LÀ, C'ÉTAIT 140° : ¶ L'AUTRE RANGÉE\. ¶ PARS DU 0 SUR LE RAIL\.$/, "cs3-piege"); await trace("cs3", "touche");
    await lire(/^ICI, LE 0 DU RAIL ¶ ÉTAIT À GAUCHE : ¶ ON SUIT SA RANGÉE\.$/, "cs3-fin"); await lire(/^POUR VÉRIFIER : ¶ 40°, C'EST POINTU\. ¶ L'ANGLE AUSSI\.$/, "cs3-fin-2");
    /* ---------- cs4 : 75°, le petit trait ; trop près du 0, puis à côté ; le clavier ---------- */
    await lire(/^UN PETIT TRAIT, ¶ C'EST 5°\.$/, "cs4-bonjour"); s = await pret("cs4", 75);
    await mal(30, /^LÀ, C'ÉTAIT 30°\. ¶ POUR 75°, ¶ VA PLUS LOIN DU 0\.$/, "cs4-loin"); await mal(80, /^APRÈS LE 60 : ¶ 1 GRAND TRAIT ¶ ET 1 PETIT TRAIT\.$/, "cs4-traits"); await trace("cs4", "clavier", true);
    await lire(/^75° : APRÈS LE 60, ¶ 1 GRAND TRAIT ¶ ET 1 PETIT TRAIT\.$/, "cs4-fin");
    /* ---------- cs5 : 90°, le petit carré ; cs6 : 180°, la ligne droite ---------- */
    await lire(/^ET 90° \?$/, "cs5-bonjour"); s = await pret("cs5", 90); await mal(110, /^LÀ, C'ÉTAIT 110°\. ¶ POUR 90°, ¶ REVIENS VERS LE 0\.$/, "cs5-loin"); await trace("cs5");
    { const r = await up(q => q.wait && /^90° : ANGLE DROIT/.test(q.wait), "cs5 : la phrase de fin"); await wt(600); const r2 = await ps(); if (!r2.nodes[0].sec[0].sq) pbs.push("cs5 : le petit carré doit se poser sur l'angle de 90°"); if (r2.rp.on) pbs.push("cs5 : à la fin, le rapporteur est rangé (le carré se voit)"); } await lire(/^90° : ANGLE DROIT\. ¶ IL A SON ¶ PETIT CARRÉ\.$/, "cs5-fin");
    await lire(/^ET 180° \?$/, "cs6-bonjour"); s = await pret("cs6", 180); { const a = pt(s, 205, 0.8); await p.mouse.click(a[0], a[1]); await pause(70); const r = await ps(); if (r.cs.cur !== 180) pbs.push("cs6 : un peu au-delà du 180, le rail s'arrête au 180 (" + r.cs.cur + ")"); } await trace("cs6");
    await lire(/^180° : UNE LIGNE DROITE\. ¶ LES 2 RAILS ¶ N'EN FONT QU'UN\.$/, "cs6-fin");
    /* ---------- cs7 : le rapporteur retourné ---------- */
    await lire(/^LE RAPPORTEUR ¶ PEUT ÊTRE ¶ À L'ENVERS\.$/, "cs7-bonjour"); s = await pret("cs7", 145); await mal(35, /^LÀ, C'ÉTAIT 35° : ¶ L'AUTRE RANGÉE\. ¶ PARS DU 0 SUR LE RAIL\.$/, "cs7-piege"); await trace("cs7");
    await lire(/^RIEN NE CHANGE : ¶ LE 0 SUR UN RAIL, ¶ PUIS SA RANGÉE\.$/, "cs7-fin"); await lire(/^ET ON VÉRIFIE : ¶ 145°, C'EST LARGE\. ¶ L'ANGLE AUSSI\.$/, "cs7-fin-2");
    /* ---------- cs8 à cs11 : au hasard ; un raté (pas de case), puis 3 du premier coup ---------- */
    await lire(/^SANS AIDE, MAINTENANT\. ¶ DU PREMIER COUP : ¶ UNE CASE\.$/, "cs8-bonjour");
    for (let i = 8; i <= 11; i++) { const id = "cs" + i; s = await pret(id); if (s.rp.rows !== 2) pbs.push(id + " : 2 rangées"); if (i === 8) await mal(loin(s), /^LÀ, C'ÉTAIT \d+°\. ¶ POUR \d+°, ¶ (VA PLUS LOIN DU 0|REVIENS VERS LE 0)\.$/, id + "-rate"); await trace(id, i === 10 ? "touche" : null);
      { const r = await up(q => q.wait, id + " : la phrase de fin"); if (r.rp && r.rp.on) pbs.push(id + " : à la fin, le rapporteur doit être rangé (l'angle montre son nombre)"); if (!r.nodes[0].sec[0].lit) pbs.push(id + " : l'angle tracé doit être allumé"); } await lire(OUI, id + "-oui");
      const e = await etat(); if (e.bc !== i - 8) pbs.push(id + " : " + (i - 8) + " case(s) attendue(s) (" + e.bc + ")"); }
    /* ---------- la fin ---------- */
    s = await up(q => q.mode === "end", "la fin"); await wt(1500); await look("fin"); { const T2 = await textes(), J = T2.join(" ").replace(/\s+/g, " ");
      ["TRACER UN ANGLE", "ENCORE"].forEach(a => { if (!T2.includes(a)) pbs.push("fin : il manque « " + a + " » (" + J + ")"); }); if (!/LE 0 SUR UN RAIL.*ON SUIT LA RANGÉE DU 0.*L'AUTRE RAIL SOUS LE NOMBRE.*ET ON VÉRIFIE À L'ŒIL/.test(J)) pbs.push("fin : les 4 phrases manquent (" + J + ")"); if (!J.includes("LES 3 CASES SONT À TOI")) pbs.push("fin : la ligne des cases manque (" + J + ")"); }
    if (!(await etat()).bv) pbs.push("fin : l'étape n'est pas notée comme vue");
    /* ---------- ENCORE : 4 au hasard, les cases restent ---------- */
    await tap("p:encore"); s = await pret("csr1"); if (s.n !== 4) pbs.push("encore : 4 moments attendus (" + s.n + ")"); await trace("csr1"); await lire(OUI, "csr1-oui"); s = await pret("csr2"); if ((await etat()).bc !== 3) pbs.push("encore : les 3 cases restent");
    /* ---------- 80 tirages au hasard ---------- */
    { const vus = new Set(), cotes = new Set(); for (let i = 0; i < 80; i++) { const N = await p.evaluate(() => PLAN.essaiCons()); vus.add(N.tgt); cotes.add(N.side);
      if (N.tgt % 5 || N.tgt < 20 || N.tgt > 170 || N.tgt === 90) pbs.push("hasard " + i + " : de 5 en 5, de 20 à 170, jamais 90 (" + JSON.stringify(N) + ")"); if (N.cur % 5 || N.cur < 20 || N.cur > 170) pbs.push("hasard " + i + " : le rail part d'un trait, de 20 à 170 (" + JSON.stringify(N) + ")");
      if (Math.abs(N.cur - N.tgt) < 25) pbs.push("hasard " + i + " : le rail part trop près du bon trait (" + JSON.stringify(N) + ")"); if (N.cur === 180 - N.tgt) pbs.push("hasard " + i + " : le rail part sur le piège de l'autre rangée (" + JSON.stringify(N) + ")"); if (N.B % 15) pbs.push("hasard " + i + " : le rail du 0 penche de 15 en 15 (" + JSON.stringify(N) + ")"); }
      if (vus.size < 12) pbs.push("hasard : trop peu de nombres différents en 80 tirages (" + vus.size + ")"); if (cotes.size !== 2) pbs.push("hasard : les 2 sens du rapporteur doivent sortir"); }
    /* ---------- la ville l'annonce et y mène ; le tableau ---------- */
    const AVANT = JSON.parse(JSON.stringify(TOUT)); Object.assign(AVANT.pl, { ov: true, or: true, oc: 3, gv: true, gr: 2, gh: true, gc: 3, mv: true, mr: 2, mh: true, mc: 3 });
    await poser(AVANT); { const T2 = await textes(); await look("ville"); if (!T2.includes("ÉTAPES : 18 SUR 20")) pbs.push("ville : « ÉTAPES : 18 SUR 20 » attendu (" + T2.filter(x => /ÉTAPES/.test(x)).join(" | ") + ")"); if (!T2.join(" ").includes("LA SUITE : TRACER UN ANGLE")) pbs.push("ville : « LA SUITE : TRACER UN ANGLE » attendu (" + T2.filter(x => /SUITE/.test(x)).join(" | ") + ")"); if (!T2.includes("CONTINUER")) pbs.push("ville : le bouton doit dire CONTINUER"); }
    await table("tableau"); { const t = await tab(), T2 = await textes(); await look("tableau-page4"); if (t.pg !== 3 || t.si !== 18) pbs.push("tableau : il s'ouvre à la page 4, suite 19 (" + JSON.stringify([t.pg + 1, t.si + 1]) + ")"); if (t.L.length !== 20) pbs.push("tableau : 20 étapes attendues (" + t.L.length + ")");
      ["TRACER UN ANGLE", "À DÉCOUVRIR", "ÉTAPE 20", "DANS LE NOIR", "PAGE 4 SUR 4"].forEach(a => { if (!T2.includes(a)) pbs.push("tableau : il manque « " + a + " » (" + T2.join(" | ") + ")"); }); if (!T2.join(" ").includes("LA SUITE : L'ÉTAPE 19.")) pbs.push("tableau : « LA SUITE : L'ÉTAPE 19. » attendu (" + T2.join(" | ") + ")"); }
    await tap("back"); await ph("city"); await tap("start"); s = await until(q => q.ph === "plan" && q.plan && q.plan.id === "cs1", "CONTINUER mène à tracer un angle"); if (s.plan.run !== "cons") pbs.push("ville : l'histoire attendue est « cons » (" + s.plan.run + ")");
    { const V = JSON.parse(JSON.stringify(AVANT)); Object.assign(V.pl, { bv: true, bc: 1 }); await poser(V); const T2 = await textes(); await look("ville-apres"); if (!T2.includes("ÉTAPES : 19 SUR 20")) pbs.push("ville, après : « ÉTAPES : 19 SUR 20 » attendu (" + T2.filter(x => /ÉTAPES/.test(x)).join(" | ") + ")"); if (T2.join(" ").includes("LA SUITE : TRACER UN ANGLE")) pbs.push("ville, après : la suite annonce encore cette étape"); if (!T2.join(" ").includes("LA SUITE : LES MOTS DU CAHIER")) pbs.push("ville, après : « LA SUITE : LES MOTS DU CAHIER » attendu"); }
    await table("tableau-apres"); await page(3); { const T2 = await textes(); await look("tableau-apres"); if (!T2.includes("VU : ANGLE TRACÉ")) pbs.push("tableau, après : « VU : ANGLE TRACÉ » attendu (" + T2.join(" | ") + ")"); }
    await tap("tcon"); await until(q => q.ph === "plan" && q.plan && q.plan.id === "cs1", "la ligne du tableau rejoue l'étape"); await pause(300); if (!(await tab()).from) pbs.push("tableau : le retour n'est pas armé"); await menuDit("rejoue", /^TRACER UN ANGLE/);
    await lire(/^ICI, LE NOMBRE/, "rejoue-bonjour"); await lire(/^À TOI DE TRACER/, "rejoue-bonjour-2"); await pret("cs1", 60); await mal(100, /^LÀ, C'ÉTAIT 100°\. ¶ POUR 60°, ¶ REVIENS VERS LE 0\.$/, "rejoue-loin");
    await revenir("rejoue", 3); await tap("back"); await ph("city");
    { const V = JSON.parse(JSON.stringify(AVANT)); Object.assign(V.pl, { bv: true, bc: 3 }); await poser(V); await table("tableau-3-cases"); await page(3); const T2 = await textes(); await look("tableau-3-cases"); if (!T2.join(" ").includes("3 CASES : ANGLE TRACÉ")) pbs.push("tableau, 3 cases : « 3 CASES : ANGLE TRACÉ » attendu (" + T2.join(" | ") + ")"); }
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "TRACER : À REVOIR\n- " + pbs.join("\n- ") : "TRACER : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
