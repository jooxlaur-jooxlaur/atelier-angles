/* Le robot du TABLEAU DES ÉTAPES (0.28, 23 décembre 2026) : la question de l'adulte, « un tableau de niveaux bien structuré qui permettra au joueur de naviguer ».
   Il joue en débutant et se trompe exprès :
   - il touche une étape encore dans le noir (trop loin, sur l'autre page, la dernière) : rien ne se lance, le jeu dit laquelle faire d'abord ;
   - il change de page au mauvais moment (le message s'efface), fait le tour des pages ;
   - il entre dans une étape et ressort par le MENU (LA VILLE mène à la ville, pas au tableau).
   Ce qu'il vérifie en plus des contrôles communs (textes, boutons) :
   - la ville compte les étapes (« ÉTAPES : n SUR 18 ») et LES RAILS s'y touche ;
   - le tableau s'ouvre à la page de la suite ; une étape dans le noir ne dit pas son nom (« ÉTAPE n ») ; le mot POUVOIR n'est écrit qu'une fois gagné ;
   - chaque ligne ouverte lance SON étape (les 6 quartiers, la preuve, les 4 histoires de la radio, « parallèles ou pas ? », « du même côté »), et le menu y dit le même nom que le tableau ;
   - la fin d'une étape choisie dans le tableau y ramène, sur la même page, et son bouton le dit (LES RAILS) ; par la ville ou la piste libre, elle ramène à la ville.
   NODE_PATH=… node pour-tous/tests/tableau.js <dossier> [414|320|896couche|360|1280|568couche|393] [vite] */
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
    if (!T2.includes("PAGE " + (t.pg + 1) + " SUR 4")) pbs.push(nm + " : le bouton des pages ne dit pas « PAGE " + (t.pg + 1) + " SUR 4 »"); if (!T2.includes("LES RAILS") || !T2.includes("RETOUR")) pbs.push(nm + " : le titre LES RAILS ou le bouton RETOUR manque");
    await look(nm); return t;
  };
  const noir = async (id, re, nm) => { await tap(id); await pause(90); const s = await st(); if (s.ph !== "rails") pbs.push(nm + " : toucher une étape dans le noir ne doit rien lancer (" + s.ph + ")"); if (!re.test(s.cmsg || "")) pbs.push(nm + " : le pourquoi attendu n'est pas dit (« " + s.cmsg + " »)"); if ((await tab()).from) pbs.push(nm + " : rien n'a été lancé, le retour ne doit pas être armé"); await look(nm); };
  const revenir = async (nm, pg) => { await p.evaluate(() => api.press("again")); await pause(120); const s = await st(), t = await tab(); if (s.ph !== "rails") pbs.push(nm + " : la fin d'une étape choisie dans le tableau doit y ramener (" + s.ph + ")"); if (t.pg !== pg) pbs.push(nm + " : le retour doit se faire sur la même page (" + (t.pg + 1) + ")"); };
  const menuDit = async (nm, re) => { await tap("menu"); await pause(90); const m = await menu(); if (!m || !re.test(m.ou)) pbs.push(nm + " : le menu doit dire où on est (« " + (m && m.ou) + " », attendu " + re + ")"); await look(nm + "-menu"); await tap("mn:go"); await pause(90); };
  try {
    /* ================= A. tout au début : une seule carte ================= */
    await poser({ cmd: true, card: c0(), cases: 3, b1: 9 });
    { const T2 = await textes(); await look("A-ville"); if (!T2.includes("ÉTAPES : 1 SUR 21")) pbs.push("A, ville : « ÉTAPES : 1 SUR 21 » attendu (" + T2.filter(x => /ÉTAPES|QUARTIERS/.test(x)).join(" | ") + ")"); if (T2.some(x => /QUARTIERS :/.test(x))) pbs.push("A, ville : le mot QUARTIERS reste dans la ville"); if (!(await has("m0"))) pbs.push("A, ville : LES RAILS ne se touche pas"); }
    await table("A"); let t = await lignes("A-page1", ["CARTE RÉUSSIE", "À DÉCOUVRIR", "DANS LE NOIR", "LA SUITE : L'ÉTAPE 2."]);
    if (t.pg !== 0 || t.si !== 1) pbs.push("A : le tableau s'ouvre à la page de la suite (page " + (t.pg + 1) + ", suite " + (t.si + 1) + ")"); if (t.L.filter(e => e.open).length !== 2) pbs.push("A : 2 étapes ouvertes attendues (" + t.L.filter(e => e.open).map(e => e.id) + ")");
    await noir("q4", /^ENCORE DANS LE NOIR\. ¶ L'ÉTAPE 2 D'ABORD\.$/, "A-noir-4");                       /* il touche une étape trop loin */
    await tap("tpage"); await pause(90); t = await lignes("A-page2", ["DANS LE NOIR", "LA SUITE : L'ÉTAPE 2. ELLE EST PAGE 1."]); if (t.pg !== 1) pbs.push("A : PAGE doit mener à la page 2"); if ((await st()).cmsg) pbs.push("A : changer de page doit effacer le message");
    await noir("tinv", /^ENCORE DANS LE NOIR\. ¶ L'ÉTAPE 2 D'ABORD\.$/, "A-noir-11"); await noir("q6", /^ENCORE DANS LE NOIR\. ¶ L'ÉTAPE 2 D'ABORD\.$/, "A-noir-13");
    await page(3); await lignes("A-page4", ["ÉTAPE 19", "DANS LE NOIR"]); if ((await textes()).some(a => /TRACER/.test(a))) pbs.push("A-page4 : une étape dans le noir ne dit pas son nom");   /* 0.36 : la 4e page */
    await tap("tpage"); await pause(90); if ((await tab()).pg !== 0) pbs.push("A : après la dernière page, PAGE revient à la 1re");
    await tap("q2"); let s = await until(q => q.ph === "play", "A : l'étape 2 se lance"); if (s.run !== "ligne") pbs.push("A : l'étape 2 doit lancer la ligne droite (" + s.run + ")"); if (!(await tab()).from) pbs.push("A : une étape lancée du tableau doit y ramener");
    await menuDit("A-etape2", /^LES RAILS · LA LIGNE DROITE/); await tap("menu"); await pause(90); await tap("mn:ville"); s = await until(q => q.ph === "city", "A : LA VILLE du menu mène à la ville"); if ((await tab()).from) pbs.push("A : LA VILLE du menu doit oublier le tableau");
    await table("A2"); await p.keyboard.press("Enter"); await pause(120); if ((await st()).ph !== "city") pbs.push("A : au clavier, Entrée sur le tableau = RETOUR");
    await table("A3"); await tap("back"); await pause(120); if ((await st()).ph !== "city") pbs.push("A : RETOUR ramène à la ville");
    /* ================= B. au milieu : la croix gagnée, la preuve commencée ================= */
    await poser({ cmd: true, card: c0(), card2: c0(), card3: c0(), cases: 3, c2: 3, c3: 3, b1: 9, b2: 8, b3: 13, m4: { vu: true, hello: true, c: 3, card: c0(), b: 4 }, pl: { vu: true, hello: true, c: 3, card: c0(), b: 5, pvu: true, pc: 1 } });
    await table("B"); t = await lignes("B-page1", ["1 CASE SUR 3", "À DÉCOUVRIR", "COMMENT TU LE SAIS ?", "LES PARALLÈLES", "LA SUITE : L'ÉTAPE 5."]); if (t.si !== 4) pbs.push("B : la suite est l'étape 5 (" + (t.si + 1) + ")"); if (await p.evaluate(() => api.txt().some(x => /POUVOIR/.test(x.s)))) pbs.push("B : le mot POUVOIR est écrit avant d'être gagné");
    await page(1); await lignes("B-page2", ["LA SUITE : L'ÉTAPE 5. ELLE EST PAGE 1."]); await noir("tnom", /^ENCORE DANS LE NOIR\. ¶ L'ÉTAPE 5 D'ABORD\.$/, "B-noir-7"); await page(0);
    await tap("tpv"); s = await until(q => q.ph === "plan" && q.plan, "B : l'étape 5 se lance"); if (s.plan.run !== "preuve") pbs.push("B : l'étape 5 doit lancer la preuve (" + s.plan.run + ")"); await pause(300); await menuDit("B-etape5", /^COMMENT TU LE SAIS \?/); await revenir("B-etape5", 0);
    /* ================= C. tout est vu : chaque ligne ramène au bon endroit, et on en revient ================= */
    const TOUT = { cmd: true, card: c0(), card2: c0(), card3: c0(), cases: 3, c2: 3, c3: 3, b1: 9, b2: 8, b3: 13, m4: { vu: true, hello: true, c: 3, card: c0(), b: 4 }, pl: { vu: true, hello: true, c: 3, card: c0(), b: 5, pvu: true, pc: 3, pv: true, jv: true, zv: true, jhello: true, jc: 3, jcard: c0(), iv: true, cv: true, kv: true, av: true, tv: true, ov: true, gv: true, gr: 2, gh: true, mv: true, mr: 2, mh: true, bv: true, wv: true, wr: 15, nm: {} }, rd: { vu: true, hello: true, c: 3, card: c0(), b: 6, dv: true, fb: true, rl: true, sg: true, sn: 7 } };
    await poser(TOUT); { const T2 = await textes(); await look("C-ville"); if (!T2.includes("ÉTAPES : 21 SUR 21")) pbs.push("C, ville : « ÉTAPES : 21 SUR 21 » attendu (" + T2.filter(x => /ÉTAPES/.test(x)).join(" | ") + ")"); }
    await table("C"); t = await lignes("C-page1", ["CARTE RÉUSSIE", "POUVOIR GAGNÉ", "REJOUE CE QUE TU VEUX."]); if (t.pg !== 0 || t.si !== -1) pbs.push("C : tout est vu, le tableau s'ouvre à la page 1 (" + JSON.stringify([t.pg, t.si]) + ")");
    await page(1); await lignes("C-page2", ["LA RADIO", "CARTE RÉUSSIE", "LE NOM DES RAILS", "VU : LE SIGNE //", "ÉCRIS LA PREUVE", "VU : ON SAIT, DONC", "LA PREUVE EN 2 PAS", "VU : L'ANGLE RELAIS", "PARALLÈLES OU PAS ?", "VU : LES 2 SENS", "DU MÊME CÔTÉ", "VU : 180° À EUX 2"]); await page(2); await lignes("C-page3", ["DONC PARALLÈLES ?", "VU : DONC PARALLÈLES", "TOUT DROIT ?", "VU : DONC ALIGNÉS", "LE TRI", "VU : TOUT MÉLANGÉ", "LE TOUR COMPLET", "VU : 360° AU TOTAL", "AIGU OU OBTUS", "VU : AIGU, OBTUS", "MESURER UN ANGLE", "VU : LE RAPPORTEUR"]); if ((await textes()).includes("DANS LE NOIR")) pbs.push("C-page3 : plus aucune étape dans le noir (0.35 : l'étape 18 est construite)"); await page(3); await lignes("C-page4", ["TRACER UN ANGLE", "VU : ANGLE TRACÉ", "LES MOTS DU CAHIER", "VU : LES MOTS", "LES SIGNES DU CAHIER", "VU : ∈, ∉ ET ≠", "PAGE 4 SUR 4"]); if ((await textes()).includes("DANS LE NOIR")) pbs.push("C-page4 : plus aucune étape dans le noir (0.36 : l'étape 19 est construite)");
    const OU = [["q1", 0, q => q.ph === "play", /^LES RAILS · L'ANGLE DROIT/], ["q2", 0, q => q.ph === "play" && q.run === "ligne", /^LES RAILS · LA LIGNE DROITE/], ["q3", 0, q => q.ph === "play" && q.run === "voisins", /^LES RAILS · LES ANGLES VOISINS/],
      ["q4", 0, q => q.ph === "plan" && q.plan && q.plan.run === "encore", /^LA CROIX/], ["tpv", 0, q => q.ph === "plan" && q.plan && q.plan.run === "preuve", /^COMMENT TU LE SAIS \?/], ["q5", 0, q => q.ph === "plan" && q.plan && q.plan.run === "jencore", /^LES PARALLÈLES/],
      ["tnom", 1, q => q.ph === "radio" && q.radio && q.radio.run === "encore", /^LA RADIO · 1 SUR 4$/], ["tdr", 1, q => q.ph === "radio" && q.radio && q.radio.run === "droites" && q.radio.k === 0, /^LE NOM DES RAILS · 1 SUR \d+$/], ["tfab", 1, q => q.ph === "radio" && q.radio && q.radio.run === "fab" && q.radio.k === 0, /^ÉCRIS LA PREUVE · 1 SUR \d+$/],
      ["trel", 1, q => q.ph === "radio" && q.radio && q.radio.run === "rel" && q.radio.k === 0, /^LA PREUVE EN 2 PAS · 1 SUR \d+$/], ["tinv", 1, q => q.ph === "plan" && q.plan && q.plan.run === "inv" && q.plan.id === "inv1", /^PARALLÈLES OU PAS \?/], ["tcot", 1, q => q.ph === "plan" && q.plan && q.plan.run === "cote" && q.plan.id === "cot1", /^DU MÊME CÔTÉ/], ["tdon", 2, q => q.ph === "plan" && q.plan && q.plan.run === "donc" && q.plan.id === "dn1", /^DONC PARALLÈLES \?/], ["tali", 2, q => q.ph === "plan" && q.plan && q.plan.run === "ali" && q.plan.id === "al1", /^TOUT DROIT \?/], ["ttri", 2, q => q.ph === "plan" && q.plan && q.plan.run === "tri" && q.plan.id === "tr1", /^LE TRI/], ["q6", 2, q => q.ph === "plan" && q.plan && q.plan.run === "tour" && q.plan.id === "to1", /^LE TOUR COMPLET/], ["tagu", 2, q => q.ph === "plan" && q.plan && q.plan.run === "aigu" && q.plan.id === "ag1", /^AIGU OU OBTUS/], ["tmes", 2, q => q.ph === "plan" && q.plan && q.plan.run === "rap" && q.plan.id === "rp1", /^MESURER UN ANGLE/], ["tcon", 3, q => q.ph === "plan" && q.plan && q.plan.run === "cons" && q.plan.id === "cs1", /^TRACER UN ANGLE/], ["tmot", 3, q => q.ph === "plan" && q.plan && q.plan.run === "mots" && q.plan.id === "mo1", /^LES MOTS DU CAHIER/], ["tsig", 3, q => q.ph === "radio" && q.radio && q.radio.run === "sig" && q.radio.k === 0, /^LES SIGNES DU CAHIER · 1 SUR \d+$/]];   /* 0.38 : l'étape 21 */   /* 0.37 : l'étape 20 */   /* 0.36 : l'étape 19, page 4 */   /* 0.33 : l'étape 16 ; 0.34 : l'étape 17 */
    for (const [id, pg, f, re] of OU) {
      await page(pg); await tap(id); await until(f, "C : la ligne " + id + " lance son étape"); await pause(350); if (!(await tab()).from) pbs.push("C, " + id + " : le retour au tableau n'est pas armé");
      if (id === "tnom") { const k = await p.evaluate(() => RADIO.list.map(x => x.kind)); if (k.some(x => !["lire", "ecrire", "trou"].includes(x))) pbs.push("C, la radio : l'entraînement au NOM ne doit donner que des noms d'angles (" + k + ")"); }
      await look("C-" + id); await menuDit("C-" + id, re); await revenir("C-" + id, pg);
    }
    /* ---- une étape rejouée jusqu'à sa vraie fin : son bouton dit LES RAILS, et y ramène ---- */
    await page(1); await tap("tinv"); await until(q => q.ph === "plan" && q.plan && q.plan.id === "inv1", "C : « parallèles ou pas ? » rejoué");
    for (let i = 0; i < 400; i++) { s = await ps(); if (!s || s.mode === "end") break; if (s.wait) { await tap("p:go"); await pause(60); continue; } if (s.iv && s.iv.on) { await T.calme(ps); const r = await ps(); if (r.iv && r.iv.on && !r.wait) { const c = r.iv.pk[r.iv.good[0]]; if (c) await p.mouse.click(c[0], c[1]); await pause(120); } continue; } if (s.lock) { await pause(80); continue; } await tout("C-rejoue-" + s.id); await pause(120); }
    s = await up(q => q.mode === "end", "C : la fin de l'étape rejouée"); await wt(1500); await pause(200); await look("C-fin");
    { const T2 = await textes(); if (!T2.includes("LES RAILS")) pbs.push("C, fin : le bouton doit dire LES RAILS (il y ramène) (" + T2.join(" | ") + ")"); if (T2.includes("LA VILLE")) pbs.push("C, fin : le bouton dit LA VILLE alors qu'il ramène au tableau"); }
    await tap("again"); await pause(150); s = await st(); t = await tab(); if (s.ph !== "rails" || t.pg !== 1) pbs.push("C, fin : le bouton LES RAILS doit ramener au tableau, page 2 (" + s.ph + ", page " + (t.pg + 1) + ")"); await look("C-retour");
    await tap("back"); await pause(120); if ((await st()).ph !== "city" || (await tab()).from) pbs.push("C : RETOUR ramène à la ville et oublie le tableau");
    /* ---- par la ville (CONTINUER, PISTE LIBRE), la fin d'une étape ramène à la ville, et son bouton le dit ---- */
    await tap("piste"); await pause(120); await tap("gradio"); await until(q => q.ph === "radio", "C : la radio par la piste libre"); await pause(200); if ((await tab()).from) pbs.push("C : par la piste libre, le retour au tableau ne doit pas être armé"); await p.evaluate(() => api.press("again")); await pause(120); if ((await st()).ph !== "city") pbs.push("C : par la piste libre, la fin ramène à la ville");
    /* ================= D. la suite est sur la page 2 : le tableau s'y ouvre ================= */
    { const v = JSON.parse(JSON.stringify(TOUT)); v.rd = { vu: true, hello: true, c: 3, card: c0(), b: 6, dv: true }; delete v.pl.iv; delete v.pl.cv; delete v.pl.kv; await poser(v); }
    await table("D"); t = await lignes("D-page2", ["VU : LE SIGNE //", "À DÉCOUVRIR", "LA SUITE : L'ÉTAPE 9."]); if (t.pg !== 1 || t.si !== 8) pbs.push("D : le tableau doit s'ouvrir à la page 2, suite 9 (" + JSON.stringify([t.pg + 1, t.si + 1]) + ")");
    await noir("trel", /^ENCORE DANS LE NOIR\. ¶ L'ÉTAPE 9 D'ABORD\.$/, "D-noir-10");
    await tap("tfab"); s = await until(q => q.ph === "radio" && q.radio && q.radio.run === "fab", "D : l'étape 9 se lance (la même histoire que par CONTINUER)"); await pause(200); await revenir("D-etape9", 1);
    { const T2 = await textes(); if (!T2.join(" ").includes("LA SUITE : L'ÉTAPE 9.")) pbs.push("D : de retour, la suite est toujours annoncée (" + T2.filter(x => /SUITE/.test(x)).join(" | ") + ")"); }
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "TABLEAU : À REVOIR\n- " + pbs.join("\n- ") : "TABLEAU : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
