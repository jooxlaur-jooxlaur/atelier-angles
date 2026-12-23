/* Le robot de « DU MÊME CÔTÉ » (0.29, 23 décembre 2026 ; étape D1c de jeu-entier.md) : entre 2 rails parallèles, du même côté du rail qui coupe : 180° à eux 2.
   Il joue en débutant et se trompe exprès :
   - au pari, il pense « égaux » (70°) ; il lâche le calque en route ; après le calque, il écrit encore 70° (le Z ?), puis 110° ;
   - plan tordu : il recopie le nombre, puis se trompe de calcul ; rails pas roses : il fait « 180° moins l'autre » (le piège) ;
   - au hasard : il confond chaque fois (égal au lieu de 180°, 180° au lieu d'égal) avant de trouver.
   Ce qu'il vérifie en plus des contrôles communs (textes, boutons) :
   - la ville annonce la suite, le tableau a sa ligne (étape 12 sur 13, 3 pages), CONTINUER y mène ;
   - le pari n'est pas jugé ; un pari raté ne reçoit pas la réponse (« 70° + ? = 180° ») ; chaque raté a son pourquoi ; l'aide qui se voit vient après un raté seulement ;
   - la fin : la règle, ENCORE (4 plans au hasard), l'histoire est comptée (12 sur 13), la ligne du tableau la rejoue et y ramène ; l'antisèche a la règle.
   NODE_PATH=… node pour-tous/tests/cote.js <dossier> [414|320|896couche|360|1280|568couche|393] [vite] */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-tableau", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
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
  const rail = async i => { await T.calme(ps); const s = await ps(), c = s.iv && s.iv.pk[i]; if (!c) { pbs.push("question : pas de point où toucher le rail " + i + " (" + JSON.stringify(s.iv && s.iv.pk) + ")"); return s; } await p.mouse.click(c[0], c[1]); await p.waitForTimeout(90); return ps(); };
  const question = async (nm, n, mode) => { const s = await up(q => q.iv && q.iv.on && !q.wait, nm + " : la question"); await T.calme(ps); await wt(500); await look(nm + "-question"); const r = await ps();
    if (r.iv.cand.length !== n || r.iv.mode !== mode) pbs.push(nm + " : question inattendue (" + JSON.stringify([r.iv.cand, r.iv.mode]) + ")"); if (r.iv.good.length !== 1) pbs.push(nm + " : il faut un seul bon rail (" + r.iv.good + ")");
    if (await has("p:d1")) pbs.push(nm + " : le pavé de chiffres est encore là pendant la question"); if (!new RegExp(mode === "par" ? "UN SEUL DE CES " + n + " RAILS BLEUS EST PARALLÈLE AU ROSE\\. TOUCHE-LE\\." : "UN SEUL DE CES " + n + " RAILS N'EST PAS PARALLÈLE AU ROSE\\. TOUCHE-LE\\.").test(r.cap || "")) pbs.push(nm + " : la consigne de la question manque (« " + r.cap + " »)");
    r.iv.cand.forEach(i => { if (!r.iv.pk[i]) pbs.push(nm + " : le rail " + i + " n'a pas de place où le toucher à l'écran"); }); { const [w0, h0] = VP; r.nodes.forEach((N, i) => { if (N.x < 8 || N.x > w0 - 8 || N.y < 8 || N.y > h0 - 8) pbs.push(nm + " : à la question, le croisement " + i + " n'est pas à l'écran (" + Math.round(N.x) + ", " + Math.round(N.y) + ")"); }); } if (await has("p:zp")) pbs.push(nm + " : les boutons du zoom restent pendant la question"); const vr = r.nodes[0].sec[r.iv.k].val; r.iv.cand.forEach(i => { const eq = r.nodes[i].sec[r.iv.tk].val === vr; if (r.iv.good.includes(i) !== (mode === "par" ? eq : !eq)) pbs.push(nm + " : le bon rail ne suit pas les nombres (rail " + i + ")"); if (!r.nodes[i].sec[r.iv.tk].lit) pbs.push(nm + " : la question vient avant que l'angle entouré du rail " + i + " soit allumé"); });
    return r; };
  const bon = async (nm, re) => { let s = await ps(); s = await rail(s.iv.good[0]); s = await up(q => q.wait && /^OUI : /.test(q.wait), nm + " : le bon rail"); await wt(400); await look(nm + "-oui"); if (re && !re.test(s.wait)) pbs.push(nm + " : le OUI attendu manque (« " + s.wait + " »)"); if (s.iv && s.iv.on) pbs.push(nm + " : la question reste ouverte après le bon rail"); return s; };
  /* ---------- les outils du tableau ---------- */
  const tab = () => p.evaluate(() => api.tab()), textes = () => p.evaluate(() => api.txt().map(t => t.s)), joint = async () => (await textes()).join(" | "), pause = ms => p.waitForTimeout(ms);
  const menu = () => p.evaluate(() => api.menu());
  const c0 = () => ({ day: jour(), ok: false });
  const poser = async v => { await p.goto(URL0); await p.evaluate(x => localStorage.setItem("angles-180-debut", JSON.stringify(x)), v); await p.reload(); await pause(400); for (let i = 0; i < 40 && !(await has("start")); i++) await pause(100); await ouvrir(); };
  const table = async nm => { await tap("m0"); const s = await until(q => q.ph === "rails", nm + " : l'écran LES RAILS"); await pause(120); return s; };
  const page = async n => { for (let i = 0; i < 4 && (await tab()).pg !== n; i++) { await tap("tpage"); await pause(90); } if ((await tab()).pg !== n) pbs.push("le bouton PAGE n'arrive pas à la page " + (n + 1)); };
  const lignes = async (nm, attendu) => {   // ce que la page montre : chaque ligne a son nom (ou « ÉTAPE n » dans le noir) et son état ; aucun nom d'une étape encore dans le noir n'est écrit
    const t = await tab(), T2 = await textes(), per = 6, L = t.L.slice(t.pg * per, t.pg * per + per);
    L.forEach((e, j) => { const n = t.pg * per + j + 1; if (e.open) { if (!T2.includes(e.nm)) pbs.push(nm + " : le nom de l'étape " + n + " manque (« " + e.nm + " »)"); } else { if (!T2.includes("ÉTAPE " + n)) pbs.push(nm + " : l'étape " + n + ", dans le noir, doit s'appeler « ÉTAPE " + n + " »"); } if (!T2.includes(String(n))) pbs.push(nm + " : le numéro " + n + " manque"); if (!(T2.join("|").includes(""))) return; });
    t.L.forEach((e, i) => { if (!e.open && T2.some(x => x.includes(e.nm))) pbs.push(nm + " : le nom d'une étape encore dans le noir est écrit (« " + e.nm + " »)"); });
    for (const e of L) if (!(await has(e.id))) pbs.push(nm + " : la ligne " + e.id + " ne se touche pas");
    (attendu || []).forEach(a => { if (!T2.includes(a) && !T2.join(" ").includes(a)) pbs.push(nm + " : il manque « " + a + " » (" + T2.join(" | ") + ")"); });
    if (!T2.includes("PAGE " + (t.pg + 1) + " SUR 3")) pbs.push(nm + " : le bouton des pages ne dit pas « PAGE " + (t.pg + 1) + " SUR 3 »"); if (!T2.includes("LES RAILS") || !T2.includes("RETOUR")) pbs.push(nm + " : le titre LES RAILS ou le bouton RETOUR manque");
    await look(nm); return t;
  };
  const noir = async (id, re, nm) => { await tap(id); await pause(90); const s = await st(); if (s.ph !== "rails") pbs.push(nm + " : toucher une étape dans le noir ne doit rien lancer (" + s.ph + ")"); if (!re.test(s.cmsg || "")) pbs.push(nm + " : le pourquoi attendu n'est pas dit (« " + s.cmsg + " »)"); if ((await tab()).from) pbs.push(nm + " : rien n'a été lancé, le retour ne doit pas être armé"); await look(nm); };
  const revenir = async (nm, pg) => { await p.evaluate(() => api.press("again")); await pause(120); const s = await st(), t = await tab(); if (s.ph !== "rails") pbs.push(nm + " : la fin d'une étape choisie dans le tableau doit y ramener (" + s.ph + ")"); if (t.pg !== pg) pbs.push(nm + " : le retour doit se faire sur la même page (" + (t.pg + 1) + ")"); };
  const menuDit = async (nm, re) => { await tap("menu"); await pause(90); const m = await menu(); if (!m || !re.test(m.ou)) pbs.push(nm + " : le menu doit dire où on est (« " + (m && m.ou) + " », attendu " + re + ")"); await look(nm + "-menu"); await tap("mn:go"); await pause(90); };
  const drag = async (x0, y0, x1, y1) => { await p.mouse.move(x0, y0); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8); await p.mouse.up(); await p.waitForTimeout(70); };
  const dit = async (re, nm) => { const s = await up(q => q.wait && re.test(q.wait), nm + " : la phrase attendue (" + re + ")"); await wt(450); await look(nm); await tap("p:go"); await pause(110); return s; };
  const demande = async (n, k, nm) => { const s = await up(q => !q.wait && !q.lock && !q.cq && q.sel && q.sel[0] === n && q.sel[1] === k, nm + " : l'angle " + n + "/" + k + " est demandé"); if (!(await has("p:d1"))) pbs.push(nm + " : le pavé de chiffres manque"); return s; };
  const faux = async (v, re, nm, aide) => { await ecris(v); await tap("p:go"); await pause(80); const s = await ps(); await look(nm); if (!s.sel) pbs.push(nm + " : une réponse fausse ne doit pas fermer l'angle"); else if (s.nodes[s.sel[0]].sec[s.sel[1]].lit) pbs.push(nm + " : une réponse fausse allume l'angle"); if (!re.test(s.msg || "")) pbs.push(nm + " : le pourquoi attendu n'est pas dit (« " + s.msg + " », attendu " + re + ")"); if (aide && s.eq !== aide) pbs.push(nm + " : le calcul à trous attendu manque (« " + s.eq + " », attendu « " + aide + " »)"); return s; };
  const juste = async (v, re, nm) => { const s0 = await ps(), n = s0.sel[0], k = s0.sel[1]; await ecris(v); await tap("p:go"); await pause(90); const s = await ps(); if (s.mode === "play" && s.id === s0.id && !s.nodes[n].sec[k].lit) pbs.push(nm + " : la bonne réponse (" + v + ") n'allume pas l'angle"); if (re && !re.test(s.msg || "") && !(s.wait)) pbs.push(nm + " : la phrase de l'angle allumé manque (« " + s.msg + " », attendu " + re + ")"); return s; };
  const TOUT = { cmd: true, card: c0(), card2: c0(), card3: c0(), cases: 3, c2: 3, c3: 3, b1: 9, b2: 8, b3: 13, m4: { vu: true, hello: true, c: 3, card: c0(), b: 4 }, pl: { vu: true, hello: true, c: 3, card: c0(), b: 5, pvu: true, pc: 3, pv: true, jv: true, zv: true, jhello: true, jc: 3, jcard: c0(), iv: true, nm: {} }, rd: { vu: true, hello: true, c: 3, card: c0(), b: 6, dv: true, fb: true, rl: true } };
  try {
    /* ================= la ville et le tableau annoncent la suite ================= */
    await poser(TOUT); let T2 = await textes(); await look("ville");
    if (!T2.includes("ÉTAPES : 11 SUR 14")) pbs.push("ville : « ÉTAPES : 11 SUR 14 » attendu (" + T2.filter(x => /ÉTAPES/.test(x)).join(" | ") + ")"); if (!T2.join(" ").includes("LA SUITE : DU MÊME CÔTÉ")) pbs.push("ville : « LA SUITE : DU MÊME CÔTÉ » attendu (" + T2.filter(x => /SUITE/.test(x)).join(" | ") + ")"); if (!T2.includes("CONTINUER")) pbs.push("ville : le bouton doit dire CONTINUER");
    await table("tableau"); let t = await tab(); T2 = await textes(); await look("tableau-page2");
    if (t.pg !== 1 || t.si !== 11) pbs.push("tableau : il s'ouvre à la page 2, suite 12 (" + JSON.stringify([t.pg + 1, t.si + 1]) + ")"); if (t.L.length !== 14) pbs.push("tableau : 14 étapes attendues (" + t.L.length + ")");
    ["DU MÊME CÔTÉ", "À DÉCOUVRIR", "PAGE 2 SUR 3"].forEach(a => { if (!T2.includes(a)) pbs.push("tableau : il manque « " + a + " » (" + T2.join(" | ") + ")"); }); if (!T2.join(" ").includes("LA SUITE : L'ÉTAPE 12.")) pbs.push("tableau : « LA SUITE : L'ÉTAPE 12. » attendu");
    await page(2); T2 = await textes(); await look("tableau-page3"); ["ÉTAPE 13", "DANS LE NOIR", "PAGE 3 SUR 3"].forEach(a => { if (!T2.includes(a)) pbs.push("tableau, page 3 : il manque « " + a + " » (" + T2.join(" | ") + ")"); });
    await noir("q6", /^ENCORE DANS LE NOIR\. ¶ L'ÉTAPE 12 D'ABORD\.$/, "tableau-noir-13"); await tap("back"); await ph("city");
    /* ================= cot1 : le pari (faux), le calque, la règle ================= */
    await tap("start"); let s = await until(q => q.ph === "plan" && q.plan && q.plan.id === "cot1", "CONTINUER mène à « du même côté »"); if (s.plan.run !== "cote") pbs.push("cot1 : l'histoire attendue est « cote » (" + s.plan.run + ")"); if ((await tab()).from) pbs.push("cot1 : par CONTINUER, le retour au tableau ne doit pas être armé");
    await dit(/^2 RAILS ROSES PARALLÈLES, UN RAIL QUI LES COUPE\. UN SEUL NOMBRE : 70°\.$/, "cot1-bonjour-1"); await dit(/^L'ANGLE ENTOURÉ ET LE 70° SONT ENTRE LES 2 RAILS ROSES, DU MÊME CÔTÉ DU RAIL BLEU\.$/, "cot1-bonjour-2");
    s = await demande(1, 1, "cot1"); await pause(200); await look("cot1-pari"); if (!/^DU MÊME CÔTÉ QUE LE 70° : ÉCRIS CE QUE TU PENSES$/.test(s.cap || "")) pbs.push("cot1 : la question du pari n'est pas dite (« " + s.cap + " »)"); if (s.eq) pbs.push("cot1 : un calcul à trous est affiché avant tout raté");
    if (s.nodes[1].sec[1].val !== 110 || s.nodes[0].sec[0].val !== 70 || !s.nodes[0].sec[0].g) pbs.push("cot1 : le plan attendu est 70° donné, 110° cherché");
    await ecris(70); await look("cot1-pari-ecrit"); await tap("p:go"); s = await up(q => q.wait && /^TU PENSES 70°\. ON VÉRIFIE\.$/.test(q.wait), "cot1 : le pari n'est pas jugé"); await look("cot1-on-verifie"); if (s.nodes[1].sec[1].lit) pbs.push("cot1 : le pari allume l'angle"); await tap("p:go");
    s = await up(q => q.cq && !q.wait, "cot1 : le calque"); await pause(90); await look("cot1-calque-depart"); if (await has("p:d1")) pbs.push("cot1 : le pavé est encore là pendant le calque"); if (!/GLISSE CE CROISEMENT LE LONG DU RAIL/.test(s.cap || "")) pbs.push("cot1 : le geste n'est pas dit (« " + s.cap + " »)");
    { const A = s.nodes[0], B = s.nodes[1]; await drag(s.cq.x, s.cq.y, s.cq.x + (B.x - A.x) * 0.5, s.cq.y + (B.y - A.y) * 0.5); s = await ps(); await look("cot1-calque-en-route"); if (!s.cq || s.cq.done || s.wait) pbs.push("cot1 : lâché en route, le calque ne doit pas être posé"); if (s.cq.u < 0.3 || s.cq.u > 0.7) pbs.push("cot1 : le calque ne suit pas le doigt (" + s.cq.u + ")");
      await drag(s.cq.x, s.cq.y, B.x + 6, B.y + 2); }
    s = await up(q => q.wait && /^PILE DESSUS\. LE 70° EST MAINTENANT À CÔTÉ DE L'ANGLE ENTOURÉ\.$/.test(q.wait), "cot1 : le calque posé"); await wt(500); await look("cot1-calque-pose"); if (!s.cq || !s.cq.done) pbs.push("cot1 : le calque posé doit rester visible pendant sa phrase"); await tap("p:go"); await pause(110);
    s = await up(q => q.wait && /^À EUX 2, ILS FONT UNE LIGNE DROITE : ¶ 70° \+ \? = 180°\.$/.test(q.wait), "cot1 : un pari raté ne reçoit pas la réponse"); await wt(400); await look("cot1-ligne-droite"); await tap("p:go"); await pause(110);
    s = await demande(1, 1, "cot1, après le calque"); if (s.cq) pbs.push("cot1 : le calque doit partir"); if (s.nodes[1].sec[1].lit) pbs.push("cot1 : l'angle est allumé alors que le pari était faux");
    await faux(70, /^PAS ÉGAUX ICI : ILS SONT DU MÊME CÔTÉ\. À EUX 2 : 180°\.$/, "cot1-rate", "70° + ? = 180°");
    await juste(110, /^DU MÊME CÔTÉ QUE LE 70° : 70° \+ 110° = 180°\.$/, "cot1"); await dit(/^ENTRE 2 RAILS PARALLÈLES, DU MÊME CÔTÉ : ¶ 180° À EUX 2$/, "cot1-regle");
    /* ================= cot2 : tordu ; il recopie, puis se trompe de calcul ================= */
    await up(q => q.id === "cot2", "cot2 arrive"); await dit(/^CE PLAN EST TORDU\. LES RAILS ROSES RESTENT PARALLÈLES\.$/, "cot2-bonjour-1"); await dit(/^L'ANGLE ENTOURÉ EST DU MÊME CÔTÉ QUE LE 55°\. EN UN COUP \?$/, "cot2-bonjour-2");
    s = await demande(0, 3, "cot2"); await pause(150); await look("cot2"); if (s.eq) pbs.push("cot2 : un calcul à trous est affiché avant tout raté"); if (!/^ÉCRIS SON NOMBRE, PUIS ALLUME$/.test(s.cap || "")) pbs.push("cot2 : pas de pari ici (« " + s.cap + " »)");
    await faux(55, /^PAS ÉGAUX ICI : ILS SONT DU MÊME CÔTÉ\. À EUX 2 : 180°\.$/, "cot2-rate-1", "55° + ? = 180°"); await faux(135, /^ENTRE LES 2 RAILS, DU MÊME CÔTÉ : 180° À EUX 2\.$/, "cot2-rate-2", "55° + ? = 180°");
    await juste(125, /^DU MÊME CÔTÉ QUE LE 55° : 55° \+ 125° = 180°\.$/, "cot2"); await dit(/^TORDU OU PAS : DU MÊME CÔTÉ, 180° À EUX 2\.$/, "cot2-fin");
    /* ================= cot3 : celui du même côté, puis celui du Z ================= */
    await up(q => q.id === "cot3", "cot3 arrive"); await dit(/^2 ANGLES ENTOURÉS, ENTRE LES 2 RAILS ROSES\.$/, "cot3-bonjour-1"); await dit(/^D'ABORD CELUI QUI EST DU MÊME CÔTÉ QUE LE 70°\.$/, "cot3-bonjour-2");
    s = await demande(1, 2, "cot3"); await pause(150); await look("cot3"); await juste(110, /^DU MÊME CÔTÉ QUE LE 70° : 70° \+ 110° = 180°\.$/, "cot3-meme-cote");
    s = await demande(1, 1, "cot3, le Z"); await juste(70, null, "cot3-z"); await dit(/^DU MÊME CÔTÉ : ¶ 180° À EUX 2\. ¶ DANS LE Z : ÉGAUX\.$/, "cot3-fin");
    /* ================= cot4 : 2 rails pas roses : le piège ================= */
    await up(q => q.id === "cot4", "cot4 arrive"); await dit(/^ICI, LES 2 RAILS NE SONT PAS ROSES\.$/, "cot4-bonjour"); s = await demande(1, 1, "cot4"); await pause(150); await look("cot4");
    await faux(100, /^PAS DE RAILS ROSES ICI : PAS PARALLÈLES\. SERS-TOI DU 60°\.$/, "cot4-piege"); await juste(120, null, "cot4"); await dit(/^PAS PARALLÈLES : NI LE MÊME NOMBRE, NI 180° À EUX 2\. RIEN NE PASSE D'UN CROISEMENT À L'AUTRE\.$/, "cot4-fin");
    /* ================= cot5 à cot8 : au hasard ; il confond chaque fois avant de trouver ================= */
    const hasard = async (id, bonjour) => {
      await up(q => q.id === id, id + " arrive"); if (bonjour) { await dit(/^SANS AIDE, MAINTENANT\. UN SEUL NOMBRE, UN SEUL ANGLE ENTOURÉ\.$/, id + "-bonjour-1"); await dit(/^ÉGAUX, OU 180° À EUX 2 \? REGARDE BIEN OÙ SONT LES 2 ANGLES\.$/, id + "-bonjour-2"); }
      let s = await up(q => !q.wait && !q.lock && q.sel, id + " : un angle est demandé"); await pause(150); await look(id); const n = s.sel[0], k = s.sel[1], v = s.nodes[n].sec[k].val, G = []; s.nodes.forEach((N, i) => N.sec.forEach((q, j) => { if (q.g) G.push([i, j, q.val]); }));
      if (G.length !== 1 || G[0][0] === n) pbs.push(id + " : un seul nombre, à l'autre croisement (" + JSON.stringify(G) + ")"); if (s.nodes.reduce((a, N) => a + N.sec.filter(q => q.tg).length, 0) !== 1) pbs.push(id + " : un seul angle entouré attendu"); if (s.eq) pbs.push(id + " : un calcul à trous est affiché avant tout raté");
      const g = G[0][2]; if (v !== g && v !== 180 - g) pbs.push(id + " : le nombre cherché n'est ni égal ni 180° moins l'autre (" + g + ", " + v + ")");
      if (v !== g) { await faux(g, /^PAS ÉGAUX ICI : ILS SONT DU MÊME CÔTÉ\. À EUX 2 : 180°\.$/, id + "-confond", g + "° + ? = 180°"); await juste(v, new RegExp("^DU MÊME CÔTÉ QUE LE " + g + "° : " + g + "° \\+ " + v + "° = 180°\\.$"), id); return "coin"; }
      await faux(180 - g, /^(RAILS PARALLÈLES : À LA MÊME PLACE, C'EST LE MÊME NOMBRE\.|SUIS LE Z : À L'AUTRE BOUT DU CHEMIN, L'ANGLE A LE MÊME NOMBRE\.)$/, id + "-confond"); await juste(v, new RegExp("^(MÊME PLACE QUE LE " + g + "° : " + v + "°\\.|LE Z AVEC LE " + g + "° : " + v + "°\\.)$"), id); return "egal";
    };
    const finPlan = async id => { const s = await ps(); if (s.mode === "play" && s.id === id && s.wait) { await wt(300); await tap("p:go"); await pause(110); } };
    const K = []; for (const id of ["cot5", "cot6", "cot7", "cot8"]) { K.push(await hasard(id, id === "cot5")); await finPlan(id); }
    if (K[0] !== "coin" || K[2] !== "coin") pbs.push("au hasard : le 1er et le 3e sont « du même côté » (" + K + ")"); if (K[1] !== "egal") pbs.push("au hasard : le 2e est un angle égal (même place ou Z) (" + K + ")");
    /* ================= la fin ================= */
    s = await up(q => q.mode === "end", "la fin de l'histoire"); await wt(1500); await pause(200); await look("fin"); T2 = await textes(); { const J = T2.join(" ");
      if (!T2.includes("DU MÊME CÔTÉ")) pbs.push("fin : le titre DU MÊME CÔTÉ manque (" + T2.join(" | ") + ")"); if (!/DU MÊME CÔTÉ : 180° À EUX 2/.test(J)) pbs.push("fin : la règle manque (" + T2.join(" | ") + ")"); if (!T2.includes("ENCORE") || !T2.includes("LA VILLE")) pbs.push("fin : les boutons ENCORE et LA VILLE sont attendus (" + T2.join(" | ") + ")"); }
    if (!(await p.evaluate(() => PLAN.etat().cv))) pbs.push("fin : l'histoire n'est pas comptée comme vue");
    await tap("p:encore"); s = await up(q => q.mode === "play" && q.id === "cotr1", "ENCORE : 4 plans au hasard"); if (s.n !== 4) pbs.push("ENCORE : 4 plans attendus (" + s.n + ")");
    for (const id of ["cotr1", "cotr2", "cotr3", "cotr4"]) { await up(q => q.id === id && !q.wait && !q.lock && q.sel, id + " : un angle est demandé"); const r = await ps(); await juste(r.nodes[r.sel[0]].sec[r.sel[1]].val, null, id); await pause(120); await finPlan(id); }
    s = await up(q => q.mode === "end", "la fin de ENCORE"); await wt(1500); await pause(200); await look("fin-encore"); await tap("again"); await ph("city"); T2 = await textes(); await look("ville-apres");
    if (!T2.includes("ÉTAPES : 12 SUR 14")) pbs.push("ville, après : « ÉTAPES : 12 SUR 14 » attendu (" + T2.filter(x => /ÉTAPES/.test(x)).join(" | ") + ")"); if (T2.join(" ").includes("LA SUITE : DU MÊME CÔTÉ")) pbs.push("ville, après : la suite annonce encore « du même côté »");
    /* ================= le tableau : la ligne est vue, elle rejoue l'histoire et y ramène ; le menu dit son nom ================= */
    await table("tableau-apres"); await page(1); T2 = await textes(); await look("tableau-apres"); if (!T2.includes("VU : 180° À EUX 2")) pbs.push("tableau, après : « VU : 180° À EUX 2 » attendu (" + T2.join(" | ") + ")"); if (!T2.join(" ").includes("LA SUITE : L'ÉTAPE 13.")) pbs.push("tableau, après : « LA SUITE : L'ÉTAPE 13. » attendu (" + T2.join(" | ") + ")");
    await tap("tcot"); await until(q => q.ph === "plan" && q.plan && q.plan.id === "cot1", "la ligne du tableau rejoue l'histoire"); await pause(300); if (!(await tab()).from) pbs.push("tableau : le retour n'est pas armé"); await menuDit("rejoue", /^DU MÊME CÔTÉ/); await revenir("rejoue", 1); await tap("back"); await ph("city");
    /* ================= l'antisèche a la règle (sur la page du Z) ================= */
    await tap("menu"); await pause(120); await tap("mn:cartes"); await pause(150); let vu = false; for (let i = 0; i < 12 && !vu; i++) { const J = (await textes()).join(" ").replace(/\s+/g, " "); if (/CHEMIN JAUNE DESSINE UN Z/.test(J)) { vu = true; await look("antiseche-z"); if (!/ENTRE LES 2 RAILS, DU MÊME CÔTÉ : 180° À EUX 2\./.test(J)) pbs.push("antisèche : la règle « du même côté » manque sur la page du Z (" + J + ")"); } else { await tap("mn:next"); await pause(150); } }
    if (!vu) pbs.push("antisèche : la page du Z n'a pas été trouvée");
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "CÔTÉ : À REVOIR\n- " + pbs.join("\n- ") : "CÔTÉ : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
