/* Le robot débutant de « DANS TA VIE » (début 0.45, étape 28 du tableau : 3 choses de la vie, la pizza, la porte, le carrefour ; le carnet).
   Sa tête et sa preuve montrée du doigt sont recopiées du robot de la gare (mk45.py).
   Il part d'une sauvegarde où tout est vu, la gare comprise : la ville annonce « LA SUITE : DANS TA VIE », le tableau a sa ligne (étape 28, page 5).
   - la pizza, en se trompant exprès partout (un chiffre trop tôt, ALLUME trop tôt, 2 touchers à côté du sommet, un nombre faux) ; puis il quitte : sa page est gardée ;
   - par CONTINUER : la pizza, la porte, le carrefour (une erreur à chacun des 2 derniers), puis les 3 mêmes mélangées (une preuve au carrefour à 2 rues parallèles) ;
   - le carnet dans l'antisèche du menu (une ligne par chose faite, pas avant) ; l'écran de fin ; ENCORE (le sommet au clavier) ; la ville, le tableau ;
   - ?vie, et le bouton de l'adulte. */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-vie", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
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
      const s = await ps(); if (!s.pan) return true;   /* (un plan qui tient à l'écran ne se promène pas) */ const q = s.nodes[n].sec[k], v = s.view, inn = (x, y) => x > v[0] + 34 && x < v[0] + v[2] - 34 && y > v[1] + 24 && y < v[1] + v[3] - 24 && !(s.pan && x < v[0] + 70 && y > v[1] + v[3] - 116);   // (pas sous les 2 boutons du zoom)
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
  const TOUT = { cmd: true, card: c0(), card2: c0(), card3: c0(), cases: 3, c2: 3, c3: 3, b1: 9, b2: 8, b3: 13, m4: { vu: true, hello: true, c: 3, card: c0(), b: 4 }, pl: { vu: true, hello: true, c: 3, card: c0(), b: 5, pvu: true, pc: 3, pv: true, jv: true, zv: true, jhello: true, jc: 3, jcard: c0(), iv: true, cv: true, kv: true, av: true, tv: true, tc: 3, nm: { line: 6, face: 6, corr: 6, zed: 6 }, ov: true, or: true, oc: 3, gv: true, gr: 2, gh: true, gc: 3, mv: true, mr: 2, mh: true, mc: 3, bv: true, bc: 3, wv: true, wc: 3, wr: 15, rv: true, rr: 1, rc: 3, yv: true, yr: 7, yc: 3, qv: true, qr: 7, qc: 3 }, rd: { vu: true, hello: true, c: 3, card: c0(), b: 6, dv: true, fb: true, rl: true, sg: true, sn: 7 } };
  const etat = () => p.evaluate(() => PLAN.etat());
  const cible = s => { for (let n = 0; n < s.nodes.length; n++) for (let k = 0; k < s.nodes[n].m; k++) { const q = s.nodes[n].sec[k]; if (q.tg && !q.lit && !q.hid) return [n, k]; } return null; };
  const prouveP = async (id, nm) => { let s = await ps(); for (let g = 0; g < 4 && s && s.pv && s.wait; g++) { await wt(300); await look(nm + "-avant" + (g + 1)); await tap("p:go"); await pause(140); s = await ps(); }   /* (la 1re fois, une phrase dit que les points ont leurs lettres) */ s = await up(q => q.pv && q.pv.point && q.pv.step === 1 && !q.wait, nm + " : la question de la preuve"); await wt(250); await look(nm + "-question");
    if (!/COMMENT TU LE SAIS \?/.test(s.cap || "")) pbs.push(nm + " : la question de la preuve n'est pas posée (« " + s.cap + " »)"); if (!s.pv.src.length) { pbs.push(nm + " : aucun angle ne peut dire ce nombre"); return; }
    const a = s.pv.src[0]; await touche(a[0], a[1]); s = await up(q => q.pv && q.pv.step === 2 && !q.wait, nm + " : les 3 règles"); await wt(200); await look(nm + "-regles");
    const i = s.pv.keys.indexOf(s.pv.path); if (i < 0) { pbs.push(nm + " : la bonne règle n'est pas proposée (" + s.pv.keys + ")"); return; } await tap("p:o" + i); s = await up(q => q.id !== id || q.mode !== "play" || (!!q.wait && /DONC/.test(q.wait)) || (!q.pv && !q.wait), nm + " : la preuve écrite"); await wt(400); await look(nm + "-cahier");
    if (!s.wait || !/^ON SAIT : .+ ¶ .+ ¶ .*DONC .+\.$/.test(s.wait)) pbs.push(nm + " : la preuve s'écrit en 3 lignes qui attendent, « ON SAIT … / le couple / DONC … » (« " + s.wait + " » ; message « " + s.msg + " »)"); else { if (!/\/\//.test(s.wait) && s.pv && s.pv.rw) pbs.push(nm + " : la preuve passe d'un croisement à l'autre : elle doit dire les rails parallèles (« " + s.wait + " »)"); await reste("planWait", 3, nm); await tap("p:go"); await pause(140); } };
  /* ================= DANS TA VIE : ce robot-ci ================= */
  const garde = () => p.evaluate(() => { const m = JSON.parse(localStorage.getItem("angles-180-debut") || "{}").pl || {}; return { vv: !!m.vv, vp: m.vp || 0 }; });   // ce qui est gardé sur l'appareil
  const TOUTV = Object.assign({}, TOUT, { pfv: true, pfc: 3 }); TOUTV.pl = Object.assign({}, TOUT.pl, { lv: true, lr: 7, lc: 3, xv: true, xc: 3 });
  const NOM = { pizza: "LA PIZZA", porte: "LA PORTE", carrefour: "LE CARREFOUR" }, BIT = { pizza: 1, porte: 2, carrefour: 4 };
  const POURQUOI = { pizza: /^LE SOMMET : LÀ OÙ ¶ LES COUPES ¶ SE RENCONTRENT\.$/, porte: /^LE SOMMET : LÀ OÙ ¶ LA PORTE ¶ TIENT AU MUR\.$/, carrefour: /^LE SOMMET : LÀ OÙ ¶ LES RUES ¶ SE CROISENT\.$/ };
  const faux = v => (v === 17 ? 18 : 17);
  const loin = s => {   // un point de la vue loin de tout sommet (et loin du coin du MENU) : toucher là, c'est toucher à côté
    const v = s.view, C4 = [[v[0] + v[2] - 26, v[1] + v[3] - 26], [v[0] + v[2] - 26, v[1] + 60], [v[0] + 26, v[1] + v[3] - 26]]; const d = c => Math.min(...s.nodes.map(N => Math.hypot(N.x - c[0], N.y - c[1])));
    return C4.sort((a, b2) => d(b2) - d(a))[0]; };
  /* --- une chose de la vie : ses phrases, la chose seule, le sommet (avec 2 touchers à côté exprès si o.err), les rails, le calcul (un nombre faux exprès si o.err), la preuve au carrefour à 2 rues --- */
  const chose = async (id, k, o = {}) => {
    let s = await up(q => q.id === id && q.mode === "play" && (!!q.wait || (!!q.vie && !q.lock)), id + " : l'arrivée"); const kind = s.vie && s.vie.kind, deux = s.nodes.length > 1;
    if (s.run !== "vie") pbs.push(id + " : l'histoire attendue est « vie » (" + s.run + ")"); if (!s.vie) { pbs.push(id + " : ce moment n'est pas une chose de la vie"); return null; } if (o.kind && kind !== o.kind) pbs.push(id + " : la chose attendue est « " + o.kind + " » (" + kind + ")"); if (s.vie.seen) pbs.push(id + " : les rails sont déjà posés à l'arrivée");
    if (s.k !== k - 1) pbs.push(id + " : le moment " + k + " est attendu (" + (s.k + 1) + ")");
    const H = (o.hello || []).concat(deux ? [/^2 RUES PARALLÈLES, ¶ UNE AVENUE ¶ QUI LES COUPE\.$/] : []);
    for (let i = 0; i < H.length; i++) await lire(H[i], id + "-bonjour" + (i + 1), i === 0);
    s = await up(q => q.id === id && q.vie && !q.vie.seen && !q.wait && !q.lock, id + " : la chose seule"); await wt(300); await look(id + "-" + kind + "-seule");
    { const att = deux ? /^OÙ EST UN SOMMET \? ¶ TOUCHE-LE\.$/ : /^OÙ EST LE SOMMET \? ¶ TOUCHE-LE\.$/; if (!att.test(s.cap || "")) pbs.push(id + " : la consigne attendue est " + att + " (« " + s.cap + " »)"); if (s.sel) pbs.push(id + " : aucun angle ne doit être choisi avant les rails"); if (s.pv) pbs.push(id + " : aucune preuve avant les rails"); }
    if (o.err) {   /* il tape un chiffre, appuie sur ALLUME, touche 2 fois à côté : jamais un raté compté, toujours quoi faire */
      await tap("p:d5"); await pause(60); s = await ps(); if (s.typed) pbs.push(id + " : un chiffre s'écrit avant les rails (« " + s.typed + " »)"); if (!/^TOUCHE D'ABORD ¶ (LE|UN) SOMMET\.$/.test(s.msg || "")) pbs.push(id + " : un chiffre avant les rails doit dire quoi faire (« " + s.msg + " »)"); await look(id + "-chiffre-trop-tot");
      await tap("p:go"); await pause(60); s = await ps(); if (s.vie.seen || !/^TOUCHE D'ABORD/.test(s.msg || "")) pbs.push(id + " : ALLUME avant les rails doit dire quoi faire (« " + s.msg + " »)");
      let c = loin(s); await p.mouse.click(c[0], c[1]); await pause(90); s = await ps(); await look(id + "-a-cote-1"); if (s.vie.seen) pbs.push(id + " : toucher loin du sommet pose les rails"); if (s.vie.miss !== 1) pbs.push(id + " : le toucher à côté n'est pas vu (" + s.vie.miss + ")"); if (!POURQUOI[kind].test(s.msg || "")) pbs.push(id + " : le pourquoi attendu est " + POURQUOI[kind] + " (« " + s.msg + " »)");
      c = loin(s); await p.mouse.click(c[0], c[1]); await pause(90); s = await ps(); await wt(200); await look(id + "-a-cote-2"); if (s.vie.seen) pbs.push(id + " : le 2e toucher à côté pose les rails"); if (!/^PAS GRAVE\. ¶ LES? SOMMETS? ¶ (EST ENTOURÉ|SONT ENTOURÉS)\.$/.test(s.msg || "")) pbs.push(id + " : au 2e toucher à côté, le sommet est entouré et c'est dit (« " + s.msg + " »)");
      if ((await ps()).nodes.some(N => N.sec.some(q => q.miss))) pbs.push(id + " : chercher le sommet ne doit compter aucun raté"); }
    if (o.clavier) { await p.keyboard.press("Enter"); await pause(90); } else { const N = s.nodes[deux && o.autre ? 1 : 0]; await p.mouse.click(N.x, N.y); await pause(90); }
    s = await up(q => q.id === id && q.vie && q.vie.seen && !q.lock, id + " : les rails posés sur la chose"); await wt(vite ? 300 : 800); await look(id + "-" + kind + "-rails");
    if (/SOMMET/.test(s.cap || "")) pbs.push(id + " : la consigne parle encore du sommet (« " + s.cap + " »)");
    /* le calcul */
    let f = false, np = 0;
    for (let g = 0; g < 30; g++) { s = await ps(); if (!s || s.id !== id || s.mode !== "play") break; if (s.pv) { np++; await prouveP(id, id + "-preuve" + np); continue; } if (s.wait) break;
      let c = null; for (let n = 0; n < s.nodes.length && !c; n++) for (let j = 0; j < s.nodes[n].m && !c; j++) { const q = s.nodes[n].sec[j]; if (q.g || q.sq || q.lit || q.hid || q.out || (s.cib && !q.tg)) continue; c = [n, j]; } if (!c) break;
      if (o.err && !f) { f = true; await rate(c[0], c[1], faux(s.nodes[c[0]].sec[c[1]].val), /./, id + "-faux"); } await allume(c[0], c[1], id + "-" + g, g === 0); await pause(90); }
    if (deux && !np) pbs.push(id + " : au carrefour à 2 rues parallèles, une preuve est attendue"); if (!deux && np) pbs.push(id + " : pas de preuve attendue ici (" + np + ")");
    /* les phrases de la fin */
    const E = o.end || (kind === "pizza" ? [/^OUI : (¶ \d+° \+ \d+° \+ \d+°|\d+° \+ \d+° ¶ \+ \d+° \+ \d+°) ¶ = 360°\.$/] : kind === "porte" ? [/^OUI : ¶ \d+° \+ \d+° ¶ = 180°\.$/] : [/^RUES PARALLÈLES : ¶ LES MÊMES ANGLES ¶ AUX 2 CARREFOURS\.$/]);
    for (let i = 0; i < E.length; i++) await lire(E[i], id + "-fin" + (i + 1), i === 0);
    return kind; };
  const fin = async (nm, ret) => { await up(q => q.mode === "end", nm + " : l'écran de fin"); for (let i = 0; i < 40 && !(await textes()).includes("ENCORE"); i++) await wt(200); await look(nm); const T2 = await textes(), J = T2.join(" ").replace(/\s+/g, " ");
    ["DANS TA VIE", "LA PIZZA", "LA PORTE", "LE CARREFOUR", "ENCORE", ret].forEach(a => { if (!T2.includes(a)) pbs.push(nm + " : il manque « " + a + " » (" + J + ")"); });
    ["TOUR COMPLET : 360°", "LIGNE DROITE : 180°", "MÊME MESURE", "TON CARNET EST DANS", "L'ANTISÈCHE DU MENU"].forEach(a => { if (!J.includes(a)) pbs.push(nm + " : il manque « " + a + " » (" + J + ")"); });
    if (/\d SUR \d/.test(J)) pbs.push(nm + " : un compte à l'écran de fin (" + J + ")"); const g = await garde(); if (!g.vv) pbs.push(nm + " : l'étape n'est pas notée comme vue"); if (g.vp !== 7) pbs.push(nm + " : les 3 pages du carnet sont attendues (" + g.vp + ")"); };
  const carnet = async (nm, pages) => {   // le carnet, dans l'antisèche du menu : une page par chose faite, aucune page avant
    await tap("menu"); await pause(120); let m = await menu(); if (!m || !/^DANS TA VIE/.test(m.ou)) pbs.push(nm + " : le menu doit dire « DANS TA VIE » (« " + (m && m.ou) + " »)"); await look(nm + "-menu");
    if (!(await has("mn:cartes"))) { pbs.push(nm + " : l'antisèche n'est pas proposée dans le menu"); await tap("mn:go"); return; } await tap("mn:cartes"); await pause(160); await look(nm + "-carnet"); let J = (await textes()).join(" ").replace(/\s+/g, " ");
    if (!/TON CARNET · /.test(J)) pbs.push(nm + " : l'antisèche doit s'ouvrir à une page de « TON CARNET » (" + J + ")"); m = await menu(); const vues = {};
    for (let i = 0; i < m.n; i++) { J = (await textes()).join(" ").replace(/\s+/g, " "); if (/TON CARNET · /.test(J)) { ["LA PIZZA", "LA PORTE", "LE CARREFOUR"].forEach((a, k) => { if (J.includes(a)) vues[k] = true; }); await look(nm + "-carnet-page" + (i + 1)); if (!/360°|180°|MÊME MESURE/.test(J)) pbs.push(nm + " : une page du carnet sans sa règle (" + J + ")"); } await tap("mn:next"); await pause(110); }
    [1, 2, 4].forEach((bit, k) => { const la = !!vues[k], du = !!(pages & bit); if (la !== du) pbs.push(nm + " : la page « " + ["LA PIZZA", "LA PORTE", "LE CARREFOUR"][k] + " » " + (du ? "manque au carnet" : "est au carnet avant d'être gagnée")); });
    await tap("mn:back"); await pause(90); await tap("mn:go"); await pause(120); };
  try {
    /* ---------- avant : la ville annonce « DANS TA VIE », le tableau a sa ligne (étape 28, page 5) ---------- */
    await poser(TOUTV); let s = await st(); await look("ville-avant");
    { const J = await joint(); if (!/LA SUITE : DANS TA VIE/.test(J)) pbs.push("ville : « LA SUITE : DANS TA VIE » attendu (" + J + ")"); if (!/ÉTAPES : 27 SUR 29/.test(J)) pbs.push("ville : « ÉTAPES : 27 SUR 29 » attendu (" + J + ")"); if (!(await textes()).includes("CONTINUER")) pbs.push("ville : CONTINUER attendu"); }
    await table("tableau"); { const t = await tab(), T2 = await textes(); await look("tableau-avant"); if (t.pg !== 4 || t.si !== 27) pbs.push("tableau : il s'ouvre à la page 5, suite 28 (" + JSON.stringify([t.pg + 1, t.si + 1]) + ")"); if (t.L.length !== 29) pbs.push("tableau : 29 étapes attendues (" + t.L.length + ")"); if (!t.L[27] || t.L[27].id !== "tvie" || !t.L[27].open || t.L[27].vu) pbs.push("tableau : la ligne 28 est « dans ta vie », ouverte, pas encore vue (" + JSON.stringify(t.L[27]) + ")");
      ["DANS TA VIE", "PAGE 5 SUR 5"].forEach(a => { if (!T2.includes(a)) pbs.push("tableau : il manque « " + a + " » (" + T2.join(" | ") + ")"); }); if (!T2.join(" ").includes("LA SUITE : L'ÉTAPE 28")) pbs.push("tableau : « LA SUITE : L'ÉTAPE 28. » attendu (" + T2.join(" | ") + ")"); }
    /* ---------- la pizza (il se trompe exprès partout), puis il quitte : sa page est gardée, l'histoire reprend au début ---------- */
    await tap("tvie"); await ph("plan");
    await chose("vi1", 1, { kind: "pizza", err: true, hello: [/^LES ANGLES ¶ NE SONT PAS QUE ¶ SUR LES RAILS\.$/, /^UNE PIZZA, ¶ VUE DE DESSUS\.$/], end: [/^LA PIZZA ENTIÈRE : ¶ UN TOUR COMPLET, ¶ 360°\.$/, /^CETTE PAGE VA ¶ DANS TON CARNET\.$/] });
    await up(q => q.id === "vi2" && !!q.wait, "la porte arrive"); { const g = await garde(); if (g.vp !== 1) pbs.push("après la pizza : 1 page gardée attendue (" + g.vp + ")"); if (g.vv) pbs.push("après la pizza : l'étape n'est pas encore vue"); }
    await carnet("vi2", 1); await tap("p:go"); await pause(120);
    await tap("p:quit"); await pause(200); s = await st(); if (s.ph !== "city") pbs.push("quitter par le menu ramène à la ville (" + s.ph + ")");
    await p.reload(); await pause(500); for (let i = 0; i < 40 && !(await has("start")); i++) await pause(100); await ouvrir(); await look("ville-au-retour");
    { const J = await joint(); if (!/LA SUITE : DANS TA VIE/.test(J)) pbs.push("au retour : la ville annonce toujours « DANS TA VIE » (" + J + ")"); const g = await garde(); if (g.vp !== 1) pbs.push("au retour : la page de la pizza est gardée (" + g.vp + ")"); }
    /* ---------- par CONTINUER : les 3 choses, puis les 3 mêmes mélangées ---------- */
    await tap("start"); await ph("plan");
    await chose("vi1", 1, { kind: "pizza", hello: [/^LES ANGLES ¶ NE SONT PAS QUE ¶ SUR LES RAILS\.$/, /^UNE PIZZA, ¶ VUE DE DESSUS\.$/], end: [/^LA PIZZA ENTIÈRE : ¶ UN TOUR COMPLET, ¶ 360°\.$/, /^CETTE PAGE VA ¶ DANS TON CARNET\.$/] });
    await chose("vi2", 2, { kind: "porte", err: true, hello: [/^UNE PORTE ¶ ET SON MUR, ¶ VUS DE DESSUS\.$/], end: [/^LE MUR, C'EST ¶ LA LIGNE DROITE : ¶ 180° À EUX 2\.$/, /^TON CARNET : ¶ 2 PAGES\.$/] });
    await chose("vi3", 3, { kind: "carrefour", err: true, hello: [/^2 RUES ¶ QUI SE CROISENT, ¶ VUES DE DESSUS\.$/], end: [/^AU CARREFOUR : ¶ EN FACE, ¶ LA MÊME MESURE\.$/, /^TON CARNET : ¶ 3 PAGES\.$/] });
    { const vus = {}; for (let i = 4; i <= 6; i++) { const kd = await chose("vi" + i, i, { hello: i === 4 ? [/^LES 3 CHOSES, ¶ MÉLANGÉES\. ¶ SANS AIDE\.$/] : [], err: i === 5, autre: true }); vus[kd] = true; if (i === 4) await carnet("vi5", 7); } ["pizza", "porte", "carrefour"].forEach(a => { if (!vus[a]) pbs.push("le mélange : « " + a + " » n'est pas venu"); }); }
    await fin("fin-1", "LA VILLE");
    /* ---------- ENCORE : 3 choses au hasard, au clavier pour le sommet ; puis la ville (28 sur 28) et le tableau ---------- */
    await tap("p:encore");
    { const vus = {}; for (let i = 4; i <= 6; i++) { const kd = await chose("vi" + i, i - 3, { clavier: i !== 5 }); vus[kd] = true; } if (Object.keys(vus).length !== 3) pbs.push("ENCORE : les 3 choses sont attendues (" + Object.keys(vus) + ")"); }
    await fin("fin-2", "LA VILLE");
    await p.evaluate(() => api.press("again")); await pause(200); s = await st(); if (s.ph !== "city") pbs.push("la fin ramène à la ville (" + s.ph + ")"); await look("ville-apres");
    { const J = await joint(); if (!/ÉTAPES : 28 SUR 29/.test(J)) pbs.push("ville : « ÉTAPES : 28 SUR 29 » attendu (" + J + ")"); if (/LA SUITE : DANS TA VIE/.test(J)) pbs.push("ville : l'étape est faite, elle n'est plus « la suite » (" + J + ")"); }
    await table("tableau-apres"); await page(4); { const T2 = await textes(); await look("tableau-apres"); if (!T2.includes("VU : 3 PAGES AU CARNET")) pbs.push("tableau : « VU : 3 PAGES AU CARNET » attendu (" + T2.join(" | ") + ")"); }
    await tap("tvie"); await ph("plan"); await up(q => q.id === "vi1" && !!q.wait, "rejouée depuis le tableau"); await tap("p:quit"); await pause(200); s = await st(); if (s.ph !== "city") pbs.push("quitter par le menu ramène à la ville (" + s.ph + ")");
    /* ---------- ?vie (sans rien d'autre) et le bouton de l'adulte ---------- */
    { await p.evaluate(() => localStorage.clear()); await p.goto(URL0 + (vite ? "&" : "?") + "vie"); await pause(500); await tap("start"); const r = await up(q => q.id === "vi1" && !!q.wait, "?vie : la pizza"); await wt(300); await look("direct"); if (r.run !== "vie") pbs.push("?vie : l'histoire attendue est « vie » (" + r.run + ")"); if (!/^LES ANGLES ¶ NE SONT PAS QUE ¶ SUR LES RAILS\.$/.test(r.wait)) pbs.push("?vie : le bonjour est attendu (« " + r.wait + " »)"); }
    { await poser(TOUTV); await p.evaluate(() => { SAVE.dev = true; devPanel(); }); await pause(150); if (!(await p.$('#dev [data-k="vie"]'))) pbs.push("adulte : le bouton « Dans ta vie » manque dans le panneau"); else { await p.click('#dev [data-k="vie"]'); await pause(300); const r = await st(); if (r.ph !== "plan" || !r.plan || r.plan.run !== "vie") pbs.push("adulte : le bouton doit ouvrir « dans ta vie » (" + r.ph + ")"); await look("adulte"); } }
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "VIE : À REVOIR\n- " + pbs.join("\n- ") : "VIE : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
