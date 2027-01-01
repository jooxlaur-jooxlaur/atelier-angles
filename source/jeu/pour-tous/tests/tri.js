/* Le robot du « TRI » (0.32, 25 décembre 2026) : l'étape 15, les 3 règles de l'autre sens mélangées (alignés ; parallèles par les angles égaux ; parallèles par 180° du même côté).
   Il entre par ?tri et joue les 6 plans au hasard, quelle que soit leur sorte :
   - il se trompe exprès au 1er (un nombre ou une somme), au 2e (un mauvais rail), au 3e (une autre règle) : aucune case ne se remplit ;
   - puis 3 plans sans erreur : une case chacun (elles restent) ; la fin écrit les 3 règles et « 3 CASES : LE TRI EST À TOI » ;
   - ENCORE relance 6 plans, sans redire le bonjour ; avec 2 cases gardées, le 1er plan sans erreur finit l'étape tout de suite ;
   - 30 listes au hasard : 6 plans, 2 de chaque sorte, jamais 2 fois de suite la même ; la règle se dit dans les plans à rails qui se croisent ;
   - la ville annonce « LA SUITE : LE TRI » et y mène ; le tableau a sa ligne (étape 15 sur 16), on la rejoue, le menu dit où on est, le retour.
   NODE_PATH=… node pour-tous/tests/tri.js <dossier> [414|320|896couche|360|1280|568couche|393] [vite] */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-tri", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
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
  const rail = async j => { await T.calme(ps); const s = await ps(), c = s.al && s.al.pk[j]; if (!c) { pbs.push("question : pas de point où toucher le rail bleu " + j); return s; } await p.mouse.click(c[0], c[1]); await p.waitForTimeout(90); return ps(); };
  const tot = a => a.reduce((x, y) => x + y, 0);
  const dansVue = (r, c, nm, quoi) => { const hw = (c[3] || 46) / 2; if (c[0] - hw < r.view[0] || c[0] + hw > r.view[0] + r.view[2] || c[1] - 14 < r.view[1] || c[1] + 14 > r.view[1] + r.view[3]) pbs.push(nm + " : " + quoi + " « " + c[2] + " » sort de la vue (" + c.slice(0, 2) + " ; vue " + r.view.map(Math.round) + ")"); };
  const pasDessus = (L, nm) => { for (let a = 0; a < L.length; a++) for (let b2 = a + 1; b2 < L.length; b2++) if (Math.abs(L[a][0] - L[b2][0]) < (L[a][3] + L[b2][3]) / 2 && Math.abs(L[a][1] - L[b2][1]) < 28) pbs.push(nm + " : 2 étiquettes l'une sur l'autre (« " + L[a][2] + " » et « " + L[b2][2] + " »)"); };
  const somme = async (nm, o = {}) => {   // écrire la somme de chaque point ; o.faux[j] : des nombres faux à écrire d'abord, chacun avec le pourquoi attendu ; o.dabord : toucher d'abord ce point ; o.clavier : au clavier
    let vu = false;
    for (let g = 0; g < 8; g++) {
      let s = await up(q => q.al && !q.wait && (q.al.ph === "pick" || q.al.ph === "sum"), nm + " : les sommes"); if (s.al.ph === "pick") return s; await T.calme(ps); s = await ps();
      if (!g && o.dabord != null && s.nodes[o.dabord].y > s.view[1] + 8 && s.nodes[o.dabord].y < s.view[1] + s.view[3] - 8) { const N = s.nodes[o.dabord]; await p.mouse.click(N.x, N.y + 14); await p.waitForTimeout(120); await T.calme(ps); s = await ps(); if (s.al.cur !== o.dabord) pbs.push(nm + " : toucher un autre point doit le choisir (" + s.al.cur + ")"); }
      const j = s.al.cur, tv = s.al.tv[j], sum = tot(tv), N = s.nodes[j], mes = s.al.ch.filter(c => c[4] === j);
      if (!vu) { vu = true; await wt(400); await look(nm + "-somme"); s = await ps();
        if (!new RegExp("^CES " + tv.length + " ANGLES VOISINS : COMBIEN À EUX " + tv.length + " \\?$").test(s.al.cons || "")) pbs.push(nm + " : la consigne de la somme manque (« " + s.al.cons + " »)"); if (!(await has("p:d1")) || !(await has("p:go"))) pbs.push(nm + " : le pavé de chiffres manque pour écrire la somme"); if (await has("p:aide")) pbs.push(nm + " : MONTRE-MOI n'a rien à faire pendant une somme");
        if (s.al.on) pbs.push(nm + " : la question du rail est ouverte avant les sommes");
        { const c = s.al.pk[j]; await p.mouse.click(c[0], c[1]); await p.waitForTimeout(90); const r = await ps(); if (!r.al || r.al.ph !== "sum" || r.wait) pbs.push(nm + " : toucher un rail bleu avant les sommes ne doit rien choisir"); } }
      if (N.x < s.view[0] + 8 || N.x > s.view[0] + s.view[2] - 8 || N.y < s.view[1] + 8 || N.y > s.view[1] + s.view[3] - 8) pbs.push(nm + " : pendant sa somme, le point " + j + " n'est pas dans la vue (" + [N.x, N.y].map(Math.round) + " ; vue " + s.view.map(Math.round) + ")");
      mes.forEach(c => dansVue(s, c, nm + " (somme du point " + j + ")", "le nombre")); pasDessus(mes, nm + " (somme du point " + j + ")"); if (mes.length !== tv.length) pbs.push(nm + " : le point " + j + " doit montrer " + tv.length + " nombres (" + mes.length + ")");
      const F = (o.faux || {})[j] || []; if (o.faux) delete o.faux[j]; for (const [v, re, compte] of F) { const m0 = (await ps()).al.sm[j]; await ecris(v); await tap("p:go"); await p.waitForTimeout(90); const r = await ps(); await look(nm + "-somme-" + v); if (!re.test(r.cap || "") && !re.test(r.wait || "")) pbs.push(nm + " : après " + v + ", le pourquoi attendu manque (« " + (r.wait || r.cap) + " », attendu " + re + ")"); if (r.wait) { await tap("p:go"); await p.waitForTimeout(90); } if ((await ps()).al.sm[j] !== m0 + (compte === false ? 0 : 1)) pbs.push(nm + " : après " + v + ", le compte des ratés est faux (" + r.al.sm[j] + ")"); }
      s = await ps(); if (!s.al || s.al.sums[j] != null) continue;   // (au 3e raté, la somme est donnée)
      if (o.clavier) { for (const d of String(sum)) { await p.keyboard.press(d); await p.waitForTimeout(40); } await look(nm + "-somme-clavier"); await p.keyboard.press("Enter"); } else { const t0 = (await ps()).typed || ""; if (t0 && String(sum).startsWith(t0)) { for (const d of String(sum).slice(t0.length)) await tap("p:d" + d); } else await ecris(sum); if (g < 1) { await look(nm + "-somme-ecrite"); if (VP[0] < VP[1] && !(await textes()).includes("ALLUME " + sum + "°")) pbs.push(nm + " : le bouton doit dire « ALLUME " + sum + "° »"); } await tap("p:go"); }
      await p.waitForTimeout(90); const r = await ps(); if (!r.al || r.al.sums[j] !== sum) pbs.push(nm + " : la bonne somme (" + sum + ") n'est pas prise");
    }
    pbs.push(nm + " : les sommes ne finissent pas"); return ps(); };
  const question = async (nm, n, mode, o) => { await somme(nm, o); await up(q => q.al && q.al.on && !q.wait, nm + " : la question"); await T.calme(ps); await wt(500); await look(nm + "-question"); const r = await ps(), A = r.al, [w0, h0] = VP;
    if (A.cand.length !== n || A.mode !== mode) pbs.push(nm + " : question inattendue (" + JSON.stringify([A.cand, A.mode]) + ")"); if (A.good.length !== 1) pbs.push(nm + " : il faut un seul bon rail (" + A.good + ")");
    { const bons = A.cand.filter(j => (tot(A.tv[j]) === 180) === (mode === "par")); if (bons.length !== 1 || bons[0] !== A.good[0]) pbs.push(nm + " : le bon rail ne suit pas les nombres (" + JSON.stringify(A.tv) + ", " + A.good + ")"); }
    if (await has("p:d1")) pbs.push(nm + " : le pavé de chiffres est encore là à la question du rail"); if (await has("p:zp")) pbs.push(nm + " : les boutons du zoom restent pendant la question");
    if (!(mode === "par" ? /^UN SEUL RAIL BLEU CONTINUE SON RAIL ROSE TOUT DROIT\. TOUCHE-LE\.$/ : /^UN SEUL RAIL BLEU NE CONTINUE PAS TOUT DROIT\. TOUCHE-LE\.$/).test(A.cons || "")) pbs.push(nm + " : la consigne de la question manque (« " + A.cons + " »)");
    r.nodes.forEach((N, i) => { if (N.x < 8 || N.x > w0 - 8 || N.y < r.view[1] + 4 || N.y > r.view[1] + r.view[3] - 4) pbs.push(nm + " : à la question, le point " + i + " n'est pas dans la vue (" + Math.round(N.x) + ", " + Math.round(N.y) + " ; vue " + r.view.map(Math.round) + ")"); });
    A.pk.forEach((c, j) => { if (c[0] < r.view[0] + 6 || c[0] > r.view[0] + r.view[2] - 6 || c[1] < r.view[1] + 6 || c[1] > r.view[1] + r.view[3] - 6) pbs.push(nm + " : le rail bleu " + j + " ne se touche pas dans la vue (" + c + " ; vue " + r.view.map(Math.round) + ")"); A.ch.forEach(q => { if (Math.abs(q[0] - c[0]) < q[3] / 2 + 4 && Math.abs(q[1] - c[1]) < 18) pbs.push(nm + " : le point où toucher le rail " + j + " est sous l'étiquette « " + q[2] + " »"); }); });
    A.ch.forEach(c => { dansVue(r, c, nm, "l'étiquette"); if (!c[5]) pbs.push(nm + " : à la question, chaque point doit montrer son addition (« " + c[2] + " »)"); }); pasDessus(A.ch, nm); A.cand.forEach(j => { const c = A.ch.find(q => q[4] === j), at = A.tv[j].join("° + ") + "° = " + tot(A.tv[j]) + "°"; if (!c || c[2] !== at) pbs.push(nm + " : l'addition du point " + j + " est mal écrite (« " + (c && c[2]) + " », attendu « " + at + " »)"); });
    return r; };
  const bon = async (nm, re) => { let s = await ps(); const g = s.al.good[0]; s = await rail(g); s = await up(q => q.wait && /^OUI : /.test(q.wait), nm + " : le bon rail"); await wt(400); await look(nm + "-oui"); if (re && !re.test(s.wait)) pbs.push(nm + " : le OUI attendu manque (« " + s.wait + " »)"); if (s.al && s.al.on) pbs.push(nm + " : la question reste ouverte après le bon rail"); return s; };
  const cahier = async (nm, re) => { const v = await suite(nm + "-fin"), c = v.find(x => /^ON SAIT/.test(x)) || ""; if (!re.test(c)) pbs.push(nm + " : la preuve du cahier (« " + c + " », attendu " + re + ")"); return v; };
  const railI = async i => { await T.calme(ps); const s = await ps(), c = s.iv && s.iv.pk[i]; if (!c) { pbs.push("question : pas de point où toucher le rail " + i + " (" + JSON.stringify(s.iv && s.iv.pk) + ")"); return s; } await p.mouse.click(c[0], c[1]); await p.waitForTimeout(90); return ps(); };
  const questionI = async (nm, n, mode) => { const s = await up(q => q.iv && q.iv.on && !q.wait, nm + " : la question"); await T.calme(ps); await wt(500); await look(nm + "-question"); const r = await ps();
    if (r.iv.cand.length !== n || r.iv.mode !== mode) pbs.push(nm + " : question inattendue (" + JSON.stringify([r.iv.cand, r.iv.mode]) + ")"); if (r.iv.good.length !== 1) pbs.push(nm + " : il faut un seul bon rail (" + r.iv.good + ")");
    if (await has("p:d1")) pbs.push(nm + " : le pavé de chiffres est encore là pendant la question"); if (!new RegExp(mode === "par" ? "UN SEUL DE CES " + n + " RAILS BLEUS EST PARALLÈLE AU ROSE\\. TOUCHE-LE\\." : "UN SEUL DE CES " + n + " RAILS N'EST PAS PARALLÈLE AU ROSE\\. TOUCHE-LE\\.").test(r.cap || "")) pbs.push(nm + " : la consigne de la question manque (« " + r.cap + " »)");
    r.iv.cand.forEach(i => { if (!r.iv.pk[i]) pbs.push(nm + " : le rail " + i + " n'a pas de place où le toucher à l'écran"); }); { const [w0, h0] = VP; r.nodes.forEach((N, i) => { if (N.x < 8 || N.x > w0 - 8 || N.y < 8 || N.y > h0 - 8) pbs.push(nm + " : à la question, le croisement " + i + " n'est pas à l'écran (" + Math.round(N.x) + ", " + Math.round(N.y) + ")"); }); } if (await has("p:zp")) pbs.push(nm + " : les boutons du zoom restent pendant la question"); const vr = r.nodes[0].sec[r.iv.k].val; r.iv.cand.forEach(i => { const eq = r.iv.kind === "coin" ? r.nodes[i].sec[r.iv.tk].val + vr === 180 : r.nodes[i].sec[r.iv.tk].val === vr; if (r.iv.good.includes(i) !== (mode === "par" ? eq : !eq)) pbs.push(nm + " : le bon rail ne suit pas les nombres (rail " + i + ")"); if (!r.nodes[i].sec[r.iv.tk].lit) pbs.push(nm + " : la question vient avant que l'angle entouré du rail " + i + " soit allumé"); });
    return r; };
  const bonI = async (nm, re) => { let s = await ps(); s = await railI(s.iv.good[0]); s = await up(q => q.wait && /^OUI : /.test(q.wait), nm + " : le bon rail"); await wt(400); await look(nm + "-oui"); if (re && !re.test(s.wait)) pbs.push(nm + " : le OUI attendu manque (« " + s.wait + " »)"); if (s.iv && s.iv.on) pbs.push(nm + " : la question reste ouverte après le bon rail"); return s; };
  const dire = async (i, nm) => { await tap("p:w" + i); await p.waitForTimeout(90); return ps(); };
  const regle = async (nm) => {   // après le OUI : SUITE, puis la question « COMMENT TU LE SAIS ? » et ses 3 boutons
    await tap("p:go"); const s = await up(q => q.iv && q.iv.q && !q.wait, nm + " : la question « comment tu le sais ? »"); await wt(350); await look(nm + "-regle");
    if (!/^COMMENT TU LE SAIS \? CHOISIS LA RÈGLE\.$/.test(s.cap || "")) pbs.push(nm + " : la consigne de la règle manque (« " + s.cap + " »)"); for (const i of [0, 1, 2]) if (!(await has("p:w" + i))) pbs.push(nm + " : le bouton de règle " + i + " manque");
    if (s.iv.q.labs.length !== 3 || s.iv.q.labs[2] !== "DU MÊME CÔTÉ : 180°") pbs.push(nm + " : les 3 règles attendues (" + JSON.stringify(s.iv.q.labs) + ")"); if (s.iv.q.bon !== ["corr", "zed", "coin"].indexOf(s.iv.kind)) pbs.push(nm + " : la bonne règle n'est pas celle du plan (" + s.iv.q.bon + ", " + s.iv.kind + ")");
    if (await has("p:d1")) pbs.push(nm + " : le pavé de chiffres est là pendant la règle"); { const T2 = await p.evaluate(() => api.txt().map(t => t.s)); s.iv.q.labs.forEach(l => { if (!T2.includes(l) && !l.split(" = ").every(x => T2.some(y => y.includes(x)))) pbs.push(nm + " : le bouton « " + l + " » n'est pas écrit"); }); }
    return s; };
  const TOUT = { cmd: true, card: c0(), card2: c0(), card3: c0(), cases: 3, c2: 3, c3: 3, b1: 9, b2: 8, b3: 13, m4: { vu: true, hello: true, c: 3, card: c0(), b: 4 }, pl: { vu: true, hello: true, c: 3, card: c0(), b: 5, pvu: true, pc: 3, pv: true, jv: true, zv: true, jhello: true, jc: 3, jcard: c0(), iv: true, cv: true, kv: true, av: true, nm: {} }, rd: { vu: true, hello: true, c: 3, card: c0(), b: 6, dv: true, fb: true, rl: true } };
  const cases = () => p.evaluate(() => PLAN.etat().tc);
  const joue = async (id, err) => {   // un plan du tri, quelle que soit sa sorte ; err : "calc", "rail" ou "regle" = une erreur exprès ; rend [la sorte, une faute a été faite]
    let s = await up(q => q.id === id && !q.wait && (q.al || (q.ivs && !q.lock)), id + " : le plan"); await wt(300); await look(id); let faute = false;
    if (s.run !== "tri") pbs.push(id + " : l'histoire attendue est « tri » (" + s.run + ")");
    if (s.als) {
      const o = err === "calc" ? { faux: { 0: [[s.al.tv[0][0], /ON ADDITIONNE/]] } } : {}; if (err === "calc") faute = true;
      s = await question(id, s.nodes.length, s.al.mode, o);
      if (err === "rail" || err === "regle") { const w = s.al.cand.find(j => j !== s.al.good[0]), r = await rail(w); await look(id + "-refus"); if (!r.al.miss || !(r.msg || r.cap)) pbs.push(id + " : le mauvais rail bleu doit être refusé, avec son pourquoi"); faute = true; }
      s = await bon(id, null); await cahier(id, / ¶ DONC .*(NE SONT PAS|SONT) ALIGNÉS\.$/); return ["ali", faute];
    }
    if (!s.ivs) { pbs.push(id + " : ni « tout droit », ni « parallèles » (" + s.run + ")"); return ["?", false]; }
    if (err === "calc") { let c = null; s.nodes.forEach((N, n) => N.sec.forEach((q, k) => { if (!c && q.tg && !q.lit && !q.g && !q.sq) c = [n, k, q.val]; })); if (c) { await choisi(c[0], c[1], id); await ecris(c[2] === 17 ? 18 : 17); await tap("p:go"); await p.waitForTimeout(60); const r = await ps(); await look(id + "-rate"); if (!r.msg) pbs.push(id + " : un nombre raté sans pourquoi"); } }   // (un nombre faux exprès sur le 1er angle entouré)
    await tout(id); s = await ps(); if (s.nodes.some(N => N.sec.some(q => q.miss))) faute = true;
    s = await questionI(id, s.nodes.length - 1, s.iv ? s.iv.mode : "par");
    if (err === "rail") { const w = s.iv.cand.find(i => !s.iv.good.includes(i)), r = await railI(w); await look(id + "-refus"); if (!r.msg) pbs.push(id + " : le mauvais rail doit être refusé, avec son pourquoi"); faute = true; }
    s = await bonI(id, null); s = await regle(id); const kind = s.iv.kind, bonne = s.iv.q.bon;
    if (err === "regle") { const r = await dire((bonne + 1) % 3); await look(id + "-regle-refus"); if (!r.msg) pbs.push(id + " : une règle refusée doit dire son pourquoi"); faute = true; }
    await dire(bonne); await cahier(id, / ¶ .* ¶ DONC CES 2 RAILS (NE SONT PAS|SONT) PARALLÈLES\.$/); return [kind, faute];
  };
  const apres = async id => { const s = await up(q => q.mode === "end" || (q.id !== id && q.mode === "play"), id + " : la suite du plan"); return s.mode === "end"; };
  try {
    await p.goto(URL0 + (vite ? "&" : "?") + "tri"); await p.waitForTimeout(500); await tap("start");
    /* ---------- les 6 plans : 3 erreurs exprès (aucune case), puis 3 plans sans erreur (3 cases) ---------- */
    let s = await lire(/^ICI, TOUT EST MÉLANGÉ\.$/, "tr1-bonjour", true); await lire(/ÉGAUX, OU 180° À EUX 2 \?/, "tr1-bonjour-2"); await lire(/UN PLAN SANS AUCUNE ERREUR : ¶ UNE CASE\. ELLES RESTENT\./, "tr1-bonjour-3");
    s = await ps(); if (s.run !== "tri" || s.n !== 6) pbs.push("?tri doit lancer les 6 plans du tri (" + s.run + ", " + s.n + ")"); if ((await cases()) !== 0) pbs.push("départ : aucune case attendue");
    const sortes = []; let att = 0, fini = false;
    for (let i = 1; i <= 6 && !fini; i++) { const id = "tr" + i, [k, f] = await joue(id, [null, "calc", "rail", "regle"][i] || null); sortes.push(k); if (!f) att = Math.min(3, att + 1); const c = await cases(); if (c !== att) pbs.push(id + " : " + c + " case(s), " + att + " attendue(s) (sorte " + k + ", faute : " + f + ")"); if (i <= 3 && !f) pbs.push(id + " : l'erreur exprès n'a pas pu se faire (sorte " + k + ")"); fini = await apres(id); if (fini && att < 3 && i < 6) pbs.push(id + " : l'étape finit avant le 6e plan sans les 3 cases"); }
    if (sortes.filter(k => k === "ali").length < 1 || sortes.filter(k => k !== "ali").length < 2) pbs.push("le mélange : des plans des 2 familles attendus (" + sortes + ")");
    /* ---------- la fin ---------- */
    s = await up(q => q.mode === "end", "la fin"); await wt(1500); await look("fin"); { const T2 = await textes(), J = T2.join(" ");
      if (!T2.includes("LE TRI")) pbs.push("fin : le titre manque (" + J + ")"); if (!/ANGLES ÉGAUX, DONC RAILS PARALLÈLES.*DU MÊME CÔTÉ : 180°, DONC PARALLÈLES.*ANGLES VOISINS : 180°, DONC ALIGNÉS.*SINON : PAS PARALLÈLES, PAS ALIGNÉS/.test(J)) pbs.push("fin : les 3 règles manquent (" + J + ")");
      if (!J.includes(att >= 3 ? "3 CASES : LE TRI EST À TOI" : att ? att + " CASE" + (att > 1 ? "S" : "") + " SUR 3, GARDÉE" : "UN PLAN SANS ERREUR : UNE CASE")) pbs.push("fin : la ligne des cases manque (" + att + " ; " + J + ")"); if (!T2.includes("ENCORE")) pbs.push("fin : le bouton ENCORE manque"); if (/\bZ\b/.test(J)) pbs.push("fin : le mot « Z » sur un écran sans figure"); }
    if (!(await p.evaluate(() => PLAN.etat().tv))) pbs.push("fin : l'étape n'est pas notée comme vue"); if (att !== 3) pbs.push("fin : 3 cases attendues après 3 plans sans erreur (" + att + ")");
    /* ---------- ENCORE : 6 plans, sans le bonjour ; les cases restent ---------- */
    await tap("p:encore"); s = await up(q => q.mode === "play" && q.id === "tr1", "encore : le 1er plan"); await wt(400); if (s.wait && /MÉLANGÉ/.test(s.wait)) pbs.push("encore : le bonjour ne se redit pas"); if (s.n !== 6) pbs.push("encore : 6 plans attendus (" + s.n + ")"); await joue("tr1", null); if ((await cases()) !== 3) pbs.push("encore : les 3 cases restent"); if (await apres("tr1")) pbs.push("encore : avec 3 cases déjà gagnées, l'étape ne finit pas au 1er plan");
    /* ---------- 30 listes au hasard ---------- */
    for (let i = 0; i < 30; i++) { const L = await p.evaluate(() => PLAN.essaiTri()), N = L.map(q => q[3]);
      if (L.length !== 6 || L.some((q, j) => q[0] !== "tr" + (j + 1) || !q[2] || !q[4])) pbs.push("liste " + i + " : 6 plans tr1 à tr6, chacun avec sa case et sa preuve (" + JSON.stringify(L) + ")"); if (["aliRand", "invRandC", "invRand"].some(n => N.filter(x => x === n).length !== 2)) pbs.push("liste " + i + " : 2 plans de chaque sorte (" + N + ")"); if (N.some((n, j) => j && n === N[j - 1])) pbs.push("liste " + i + " : 2 fois de suite la même sorte (" + N + ")"); if (L.some(q => q[1] !== (q[3] !== "aliRand"))) pbs.push("liste " + i + " : la règle se dit dans les plans à rails qui se croisent, pas ailleurs (" + JSON.stringify(L) + ")"); }
    /* ---------- la ville l'annonce et y mène ; 2 cases gardées : le 1er plan sans erreur finit l'étape ---------- */
    { const V = JSON.parse(JSON.stringify(TOUT)); V.pl.tc = 2; await poser(V); const T2 = await textes(); await look("ville"); if (!T2.includes("ÉTAPES : 14 SUR 29")) pbs.push("ville : « ÉTAPES : 14 SUR 29 » attendu (" + T2.filter(x => /ÉTAPES/.test(x)).join(" | ") + ")"); if (!T2.join(" ").includes("LA SUITE : LE TRI")) pbs.push("ville : « LA SUITE : LE TRI » attendu (" + T2.filter(x => /SUITE/.test(x)).join(" | ") + ")"); if (!T2.includes("CONTINUER")) pbs.push("ville : le bouton doit dire CONTINUER"); }
    await table("tableau"); { const t = await tab(), T2 = await textes(); await look("tableau-page3"); if (t.pg !== 2 || t.si !== 14) pbs.push("tableau : il s'ouvre à la page 3, suite 15 (" + JSON.stringify([t.pg + 1, t.si + 1]) + ")"); if (t.L.length !== 29) pbs.push("tableau : 29 étapes attendues (" + t.L.length + ")");
      ["LE TRI", "À DÉCOUVRIR", "ÉTAPE 16", "DANS LE NOIR", "PAGE 3 SUR 5"].forEach(a => { if (!T2.includes(a)) pbs.push("tableau : il manque « " + a + " » (" + T2.join(" | ") + ")"); }); if (!T2.join(" ").includes("LA SUITE : L'ÉTAPE 15.")) pbs.push("tableau : « LA SUITE : L'ÉTAPE 15. » attendu"); }
    await tap("back"); await ph("city"); await tap("start"); s = await until(q => q.ph === "plan" && q.plan && q.plan.id === "tr1", "CONTINUER mène au tri"); if (s.plan.run !== "tri") pbs.push("ville : l'histoire attendue est « tri » (" + s.plan.run + ")");
    await lire(/^ICI, TOUT EST MÉLANGÉ\.$/, "v-tr1-bonjour"); await lire(/ÉGAUX, OU 180°/, "v-tr1-bonjour-2"); await lire(/UNE CASE\. ELLES RESTENT/, "v-tr1-bonjour-3"); await joue("tr1", null); if ((await cases()) !== 3) pbs.push("2 cases gardées : un plan sans erreur fait la 3e");
    if (!(await apres("tr1"))) pbs.push("la 3e case doit finir l'étape tout de suite"); await wt(1500); await look("fin-3e-case"); if (!(await textes()).join(" ").includes("3 CASES : LE TRI EST À TOI")) pbs.push("fin, 3e case : « 3 CASES : LE TRI EST À TOI » attendu");
    /* ---------- une fois vue : la ville, le tableau (rejouer, le menu dit où on est, le retour) ---------- */
    { const V = JSON.parse(JSON.stringify(TOUT)); V.pl.tv = true; V.pl.tc = 1; await poser(V); const T2 = await textes(); await look("ville-apres"); if (!T2.includes("ÉTAPES : 15 SUR 29")) pbs.push("ville, après : « ÉTAPES : 15 SUR 29 » attendu (" + T2.filter(x => /ÉTAPES/.test(x)).join(" | ") + ")"); if (T2.join(" ").includes("LA SUITE : LE TRI")) pbs.push("ville, après : la suite annonce encore le tri"); }
    await table("tableau-apres"); await page(2); { const T2 = await textes(); await look("tableau-apres"); if (!T2.includes("VU : TOUT MÉLANGÉ")) pbs.push("tableau, après : « VU : TOUT MÉLANGÉ » attendu (" + T2.join(" | ") + ")"); }
    await tap("ttri"); await until(q => q.ph === "plan" && q.plan && q.plan.id === "tr1", "la ligne du tableau rejoue le tri"); await pause(300); if (!(await tab()).from) pbs.push("tableau : le retour n'est pas armé"); await menuDit("rejoue", /^LE TRI/); await revenir("rejoue", 2); await tap("back"); await ph("city");
    { const V = JSON.parse(JSON.stringify(TOUT)); V.pl.tv = true; V.pl.tc = 3; await poser(V); await table("tableau-3-cases"); await page(2); const T2 = await textes(); await look("tableau-3-cases"); if (!T2.join(" ").includes("LE TRI EST À TOI"))   /* (0.47 : couché, « 3 CASES : » s'efface si la ligne ne tient pas) */ pbs.push("tableau, 3 cases : « 3 CASES : LE TRI EST À TOI » attendu (" + T2.join(" | ") + ")"); }
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "TRI : À REVOIR\n- " + pbs.join("\n- ") : "TRI : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
