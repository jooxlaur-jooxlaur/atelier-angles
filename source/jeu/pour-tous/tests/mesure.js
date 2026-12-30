/* Le robot de MESURER UN ANGLE (0.35, 30 décembre 2026) : l'étape 18, le rapporteur.
   Il entre par ?rapporteur et joue les 11 moments, en débutant qui se trompe exprès :
   - rp1 : il appuie sans rien toucher, touche le vide, pose le rapporteur, le retire, lit un trait trop loin puis la mauvaise rangée (chaque raté a son pourquoi) ;
           les phrases de fin montrent le centre, le 0, le nombre ; l'antisèche gagne la page MESURER UN ANGLE ;
   - rp2 : 3 angles, les traits à compter ; 3 ratés : le nombre est donné, avec son pourquoi ;
   - rp3 : le piège du 0 (une seule rangée, le rail est sur le 180) : au 2e raté, la 2e rangée naît ;
   - rp4 : 2 rangées, la mauvaise rangée lue pour un aigu puis pour un obtus ; rp5 : les petits traits, 90, un nombre écrit au clavier ;
   - rp6 : un croisement, une seule mesure, puis 3 calculs (le rapporteur ne revient pas) ; rp7 : un angle de 200° (le rapporteur s'arrête à 180), 2 mesures, 360 moins eux ;
   - rp8 à rp11, au hasard : un raté au 1er (pas de case), puis 3 sans erreur : 3 cases et la fin ; ENCORE : 4 au hasard, les cases restent ;
   - 80 moments au hasard : les nombres de 5 en 5, jamais 90 seul, assez de mesures pour finir ;
   - partout : le rapporteur tient en entier dans la vue, ses nombres font 16 px au moins ;
   - la ville annonce « LA SUITE : MESURER UN ANGLE » et y mène ; le tableau a sa ligne (étape 18 sur 18), on la rejoue, le menu dit où on est, le retour.
   NODE_PATH=… node pour-tous/tests/mesure.js <dossier> [414|320|896couche|360|1280|568couche|393] [vite] */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-mesure", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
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
  const pret = async id => { const s = await up(q => q.id === id && q.mode === "play" && !q.lock && !q.wait, id + " : le plan"); await wt(300); await look(id); if (s.run !== "rap") pbs.push(id + " : l'histoire attendue est « rap » (" + s.run + ")"); if (s.pan) pbs.push(id + " : on ne se promène pas ici"); if (!s.rp) pbs.push(id + " : pas de rapporteur dans ce moment"); if (s.nodes[0].sec.some(q => q.g || q.sq)) pbs.push(id + " : aucun nombre ne doit être donné"); return s; };
  const jeu = s => s.nodes[0].sec.map((q, k) => k).filter(k => !s.nodes[0].sec[k].out);   // les angles en jeu
  const pose = async (k, nm) => { await choisi(0, k, nm); await pause(vite ? 220 : 650); const s = await ps(); await look(nm + "-pose");
    if (!s.rp || !s.rp.on || s.rp.on.k !== k) { pbs.push(nm + " : le rapporteur ne se pose pas sur l'angle touché (" + JSON.stringify(s.rp) + ")"); return s; }
    if (!s.rp.fit) pbs.push(nm + " : le rapporteur ne tient pas en entier dans la vue"); if (s.rp.fs < 16) pbs.push(nm + " : ses nombres font moins de 16 px (" + s.rp.fs + ")");
    if (s.eq !== "CET ANGLE MESURE ?" && !s.nodes[0].sec[k].given && !s.typed) pbs.push(nm + " : la ligne « CET ANGLE MESURE ? » manque (« " + s.eq + " »)");
    if (s.rp.rows === 1 && !s.rp.on.side && !/^rp3$/.test(s.id)) pbs.push(nm + " : une seule rangée, et son 0 n'est pas sur le rail");
    return s; };
  const mal = async (k, v, re, nm) => { await pose(k, nm); const s0 = await ps(); await ecris(v); await tap("p:go"); await pause(80); const s = await ps(); await look(nm + "-pourquoi"); if (s.nodes[0].sec[k].lit) pbs.push(nm + " : un nombre faux (" + v + ") allume l'angle"); if (!re.test(s.msg || "")) pbs.push(nm + " : le pourquoi attendu n'est pas dit (« " + s.msg + " », attendu " + re + ")"); if (s.nodes[0].sec[k].miss !== s0.nodes[0].sec[k].miss + 1) pbs.push(nm + " : le raté n'est pas compté"); if (!s.rp.on) pbs.push(nm + " : après un raté, le rapporteur doit rester posé"); return s; };
  const mesure = async (k, nm, clavier) => { const s0 = await pose(k, nm), q = s0.nodes[0].sec[k], u0 = s0.rp.used; if (!q.given) { if (clavier) { for (const d of String(q.val)) await p.keyboard.press(d); await pause(60); } else await ecris(q.val); } const s1 = await ps(); if (s1.eq !== "CET ANGLE MESURE " + q.val + "°") pbs.push(nm + " : le nombre écrit ne se voit pas (« " + s1.eq + " »)"); await look(nm + "-ecrit"); if (clavier) await p.keyboard.press("Enter"); else await tap("p:go"); await pause(80); const s = await ps(); if (s.id === s0.id && s.mode === "play") { if (!s.nodes[0].sec[k].lit) pbs.push(nm + " : le bon nombre n'allume pas l'angle"); else { if (!s.nodes[0].sec[k].mes) pbs.push(nm + " : l'angle n'est pas noté comme mesuré"); if (s.rp.used !== u0 + 1) pbs.push(nm + " : la mesure n'est pas comptée"); } } return s; };
  const calcule = async (k, nm) => { const s0 = await choisi(0, k, nm); await pause(120); const s1 = await ps(); if (s1.rp && s1.rp.on) pbs.push(nm + " : le rapporteur se pose encore alors qu'il est rangé"); const q = s1.nodes[0].sec[k]; if (!q.given) await ecris(q.val); await tap("p:go"); await pause(80); const s = await ps(); if (s.id === s0.id && s.mode === "play" && !s.nodes[0].sec[k].lit) pbs.push(nm + " : le bon nombre (calculé) n'allume pas l'angle"); if (s.id === s0.id && s.mode === "play" && s.nodes[0].sec[k].mes) pbs.push(nm + " : un angle calculé est noté comme mesuré"); return s; };
  const dit = (s, re, nm) => { if (!re.test(s.msg || "")) pbs.push(nm + " : « " + s.msg + " », attendu " + re); };
  const resous = async (id, rate) => {   // finir un moment : mesurer tant qu'il reste une mesure (jamais l'angle de plus de 180°), puis calculer
    let first = true; for (let t = 0; t < 8; t++) { const s = await ps(); if (!s || s.id !== id || s.mode !== "play" || s.wait) break; const R = jeu(s).filter(k => !s.nodes[0].sec[k].lit); if (!R.length) break;
      if (s.rp.left > 0) { const k = R.find(j => s.nodes[0].sec[j].w < 180); if (k == null) { pbs.push(id + " : il reste une mesure et aucun angle à mesurer"); break; } if (rate && first) { first = false; const q = s.nodes[0].sec[k]; await mal(k, q.val === 90 ? 80 : 180 - q.val, /./, id + "-rate"); } await mesure(k, id + "-m" + t); }
      else await calcule(R[0], id + "-c" + t); }
  };
  try {
    await p.goto(URL0 + (vite ? "&" : "?") + "rapporteur"); await p.waitForTimeout(500); await tap("start");
    /* ---------- rp1 : le rapporteur se pose ; un trait trop loin, la mauvaise rangée ; le centre, le 0, le nombre ---------- */
    await lire(/^ICI, AUCUN NOMBRE\. ¶ POUR SAVOIR, ON MESURE\.$/, "rp1-bonjour", true); await lire(/^TOUCHE L'ANGLE : ¶ UN RAPPORTEUR SE POSE DESSUS\.$/, "rp1-bonjour-2");
    let s = await pret("rp1"); if (s.n !== 11) pbs.push("?rapporteur doit lancer les 11 moments (" + s.n + ")"); { const e = await etat(); if (e.mv || e.mr || e.mc) pbs.push("départ : ni étape vue, ni outil, ni case (" + JSON.stringify([e.mv, e.mr, e.mc]) + ")"); }
    if (jeu(s).length !== 1 || s.nodes[0].sec[0].val !== 60) pbs.push("rp1 : un seul angle, de 60° (" + JSON.stringify(s.nodes[0].sec.map(q => [q.val, q.out])) + ")"); if (s.rp.rows !== 1 || s.rp.on) pbs.push("rp1 : une seule rangée, rien de posé au départ"); if (s.cap !== "TOUCHE UN ANGLE : ¶ LE RAPPORTEUR SE POSE DESSUS.") pbs.push("rp1 : la consigne (« " + s.cap + " »)");
    await tap("p:go"); await pause(60); dit(await ps(), /^TOUCHE D'ABORD UN ANGLE ÉTEINT\.$/, "rp1, ALLUME sans angle");
    { const N = s.nodes[0]; await p.mouse.click(N.x - 30, N.y + 46); await pause(80); const r = await ps(); if (r.sel || (r.rp && r.rp.on)) pbs.push("rp1 : toucher le vide (l'autre côté de l'angle) ne doit rien choisir"); }
    s = await pose(0, "rp1"); if (s.rp.on.side !== 1) pbs.push("rp1 : la ligne du 0 doit être sur le rail couché"); if (s.cap !== "L'AUTRE RAIL MONTRE ¶ UN NOMBRE : ÉCRIS-LE.") pbs.push("rp1, posé : la consigne (« " + s.cap + " »)");
    await tap("p:go"); await pause(60); dit(await ps(), /^ÉCRIS SON NOMBRE AVEC LES TOUCHES\.$/, "rp1, ALLUME sans nombre");
    await touche(0, 0); await pause(80); s = await ps(); if (s.sel || s.rp.on) pbs.push("rp1 : retoucher l'angle doit le retirer, et ranger le rapporteur");
    s = await mal(0, 70, /^PRESQUE\. ¶ UN GRAND TRAIT : 10°\.$/, "rp1-trait"); if (s.rp.help) pbs.push("rp1 : l'aide jaune ne vient qu'au 2e raté");
    s = await mal(0, 120, /^120° \? TROP GRAND : ¶ CET ANGLE EST POINTU\. ¶ OÙ EST LE 0 \?$/, "rp1-rangee"); if (!s.rp.help) pbs.push("rp1 : au 2e raté, la rangée à suivre doit se voir"); if (s.rp.rows !== 1) pbs.push("rp1 : pas de 2e rangée ici");
    s = await mesure(0, "rp1"); if (!s.rp.on) pbs.push("rp1 : le rapporteur reste posé pendant les phrases de fin");
    await lire(/^OUI, 60° : ¶ TU AS MESURÉ UN ANGLE\.$/, "rp1-fin-1"); await lire(/^LE RAPPORTEUR : ¶ SON CENTRE SUR LE POINT\.$/, "rp1-fin-2"); if ((await etat()).mr !== 1) pbs.push("rp1 : le rapporteur doit être noté comme présenté"); await lire(/^SON 0 SUR UN RAIL\.$/, "rp1-fin-3"); await lire(/^ET L'AUTRE RAIL ¶ MONTRE LE NOMBRE\.$/, "rp1-fin-4");
    /* ---------- rp2 : 3 angles, les traits ; 3 ratés : le nombre est donné ---------- */
    await lire(/^3 ANGLES À MESURER\.$/, "rp2-bonjour");
    s = await pret("rp2"); if (s.nodes[0].sec.map(q => q.val).join() !== "130,80,150") pbs.push("rp2 : 130, 80, 150 attendus"); if (s.cap !== "TOUCHE UN ANGLE À MESURER : ¶ ENCORE 3.") pbs.push("rp2 : la consigne (« " + s.cap + " »)");
    { await tap("menu"); await pause(90); await tap("mn:cartes"); await pause(120); const m = await menu(), J = (await textes()).join(" ").replace(/\s+/g, " "); await look("antiseche"); if (!m || m.page !== "cartes") pbs.push("antisèche : elle ne s'ouvre pas"); if (!/MESURER UN ANGLE · \d SUR \d/.test(J)) pbs.push("antisèche : elle doit s'ouvrir sur la page MESURER UN ANGLE (" + J.slice(0, 300) + ")"); if (!/LE CENTRE SUR LE POINT, LE 0 SUR UN RAIL\./.test(J) || !/L'AUTRE RAIL MONTRE LE NOMBRE\./.test(J)) pbs.push("antisèche : les 2 phrases manquent (" + J.slice(0, 400) + ")"); if (/2 RANGÉES/.test(J)) pbs.push("antisèche : la 2e rangée n'est pas encore présentée"); await tap("mn:back"); await pause(90); await tap("mn:go"); await pause(120); }
    { const r = await pose(0, "rp2-traits"); if (r.cap !== "ENTRE 2 NOMBRES ? ¶ UN GRAND TRAIT : ¶ 10° DE PLUS.") pbs.push("rp2, posé : la consigne des traits (« " + r.cap + " »)"); } await mal(0, 120, /^PRESQUE\. ¶ UN GRAND TRAIT : 10°\.$/, "rp2-1"); await mal(0, 20, /^APRÈS LE 120 : ¶ 1 GRAND TRAIT DE PLUS\.$/, "rp2-2"); s = await mal(0, 20, /^CE N'EST PAS GRAVE\. ¶ LE RAIL PASSE AU 130\.$/, "rp2-3"); if (s.typed !== "130" || !s.nodes[0].sec[0].given) pbs.push("rp2 : au 3e raté, le nombre est écrit pour lui");
    s = await mesure(0, "rp2-a"); dit(s, /^OUI : 130°\. ¶ ENCORE 2\.$/, "rp2, 1er angle"); if (s.eq !== "CET ANGLE MESURE 130°") pbs.push("rp2 : une fois mesuré, le nombre reste écrit tant que le rapporteur est posé (« " + s.eq + " »)"); s = await mesure(1, "rp2-b"); dit(s, /^OUI : 80°\. ¶ ENCORE 1\.$/, "rp2, 2e angle"); await mesure(2, "rp2-c");
    await lire(/^ENTRE 2 NOMBRES, ¶ ON COMPTE LES TRAITS : ¶ 10° PAR GRAND TRAIT\.$/, "rp2-fin");
    /* ---------- rp3 : le piège du 0 ; la 2e rangée naît ---------- */
    await lire(/^UN AUTRE ANGLE\. ¶ MESURE-LE\.$/, "rp3-bonjour"); s = await pret("rp3"); s = await pose(0, "rp3"); if (s.cap !== "MESURE CET ANGLE : ¶ ÉCRIS SON NOMBRE.") pbs.push("rp3, posé : la consigne ne doit pas pousser dans le piège (« " + s.cap + " »)"); if (s.rp.on.side !== 0 || s.rp.rows !== 1 || s.rp.on.val !== 40) pbs.push("rp3 : 40°, une rangée, le rail sur le 180 (" + JSON.stringify(s.rp) + ")");
    s = await mal(0, 140, /^140° \? TROP GRAND : ¶ CET ANGLE EST POINTU\. ¶ OÙ EST LE 0 \?$/, "rp3-piege"); if (s.rp.rows !== 1) pbs.push("rp3 : la 2e rangée ne vient pas au 1er raté");
    s = await mal(0, 140, /^UNE 2e RANGÉE : ¶ ELLE PART DU 0 ¶ QUI EST SUR LE RAIL\.$/, "rp3-rangee"); if (s.rp.rows !== 2 || !s.rp.help) pbs.push("rp3 : au 2e raté, la 2e rangée et le chemin jaune");
    await mesure(0, "rp3");
    await lire(/^ICI, LE RAIL ÉTAIT ¶ SUR LE 180, ¶ PAS SUR LE 0\.$/, "rp3-fin-1"); await lire(/^ALORS LE RAPPORTEUR A ¶ UNE 2e RANGÉE DE NOMBRES\.$/, "rp3-fin-2"); await lire(/^ELLE PART À L'ENVERS : ¶ SON 0 EST SUR LE RAIL\.$/, "rp3-fin-3"); await lire(/^TOUJOURS PARTIR DU 0 ¶ QUI EST SUR UN RAIL\.$/, "rp3-fin-4"); if ((await etat()).mr !== 2) pbs.push("rp3 : la 2e rangée doit être notée comme présentée");
    /* ---------- rp4 : 2 rangées ; la mauvaise rangée pour un aigu, puis pour un obtus ---------- */
    await lire(/^2 RANGÉES, MAINTENANT\. ¶ CHERCHE LE 0 SUR UN RAIL, ¶ PUIS SUIS SA RANGÉE\.$/, "rp4-bonjour"); s = await pret("rp4"); if (s.rp.rows !== 2) pbs.push("rp4 : 2 rangées"); if (s.nodes[0].sec.map(q => q.val).join() !== "70,140,150") pbs.push("rp4 : 70, 140, 150 attendus");
    s = await pose(0, "rp4"); if (s.cap !== "LE 0 SUR UN RAIL : ¶ LIS SA RANGÉE, ¶ ÉCRIS LE NOMBRE.") pbs.push("rp4, posé : la consigne (« " + s.cap + " »)"); if (s.rp.on.side !== 0) pbs.push("rp4 : pour le 70°, le 0 est sur la rangée du dedans");
    await mal(0, 110, /^110° \? TROP GRAND : ¶ CET ANGLE EST POINTU\. ¶ PARS DU 0 SUR LE RAIL\.$/, "rp4-aigu"); await mal(0, 30, /^APRÈS LE 60 : ¶ 1 GRAND TRAIT DE PLUS\.$/, "rp4-traits"); await mesure(0, "rp4-a");
    await mal(1, 40, /^40° \? TROP PETIT : ¶ CET ANGLE EST LARGE\. ¶ PARS DU 0 SUR LE RAIL\.$/, "rp4-obtus"); await mesure(1, "rp4-b"); await mesure(2, "rp4-c");
    await lire(/^UN DOUTE ENTRE 2 NOMBRES \? ¶ ANGLE POINTU : LE PLUS PETIT\. ¶ ANGLE LARGE : LE PLUS GRAND\.$/, "rp4-fin");
    /* ---------- rp5 : les petits traits, 90, le clavier ---------- */
    await lire(/^LES PETITS TRAITS : ¶ 5° DE PLUS\.$/, "rp5-bonjour"); s = await pret("rp5"); if (s.nodes[0].sec.map(q => q.val).join() !== "90,125,145") pbs.push("rp5 : 90, 125, 145 attendus");
    await mal(0, 60, /^PARS DU 0 SUR LE RAIL, ¶ SUIS SA RANGÉE ¶ JUSQU'À L'AUTRE RAIL\.$/, "rp5-loin"); await mesure(0, "rp5-a");
    await mal(1, 120, /^PRESQUE\. ¶ UN GRAND TRAIT : 10°\. ¶ UN PETIT TRAIT : 5°\.$/, "rp5-presque"); await mal(1, 120, /^APRÈS LE 120 : ¶ 1 PETIT TRAIT\.$/, "rp5-petit"); await mesure(1, "rp5-b"); await mesure(2, "rp5-c", true);
    await lire(/^90° : LES 2 RANGÉES ¶ DISENT LE MÊME NOMBRE\.$/, "rp5-fin");
    /* ---------- rp6 : un croisement, une seule mesure, 3 calculs ---------- */
    await lire(/^UN CROISEMENT, AUCUN NOMBRE\.$/, "rp6-bonjour"); await lire(/^ICI, UNE SEULE MESURE\. ¶ ENSUITE, TU CALCULES\.$/, "rp6-bonjour-2"); s = await pret("rp6");
    if (s.nodes[0].m !== 4 || s.nodes[0].star) pbs.push("rp6 : un croisement de 2 rails attendu"); if (s.cap !== "TOUCHE UN ANGLE. ¶ IL RESTE 1 MESURE.") pbs.push("rp6 : la consigne (« " + s.cap + " »)"); if (!s.rp.lim || s.rp.left !== 1) pbs.push("rp6 : une seule mesure");
    s = await mesure(0, "rp6-mesure"); dit(s, /^OUI : \d+°\. ¶ LE RAPPORTEUR EST RANGÉ : ¶ CALCULE LES 3 AUTRES\.$/, "rp6, après la mesure"); if (s.rp.on || s.rp.left !== 0) pbs.push("rp6 : après sa mesure, le rapporteur est rangé"); await look("rp6-range");
    { const v0 = s.nodes[0].sec[0].val; await choisi(0, 1, "rp6-voisin"); await pause(100); let r = await ps(); if (r.rp.on) pbs.push("rp6 : le rapporteur revient alors qu'il n'a plus de mesure"); await ecris(v0); await tap("p:go"); await pause(80); r = await ps(); dit(r, /LIGNE DROITE/, "rp6, le voisin recopié"); await look("rp6-voisin-pourquoi"); if (!r.eq || !/= 180°$/.test(r.eq)) pbs.push("rp6 : après ce raté, le calcul à trous (« " + r.eq + " »)"); }
    await calcule(1, "rp6-c1"); await calcule(2, "rp6-c2"); await calcule(3, "rp6-c3"); await lire(/^UNE MESURE, 3 CALCULS\. ¶ MESURER PEU, ¶ CALCULER LE RESTE\.$/, "rp6-fin");
    /* ---------- rp7 : 200°, 2 mesures, 360 moins eux ---------- */
    await lire(/^3 RAILS, 2 MESURES\.$/, "rp7-bonjour"); s = await pret("rp7"); if (s.nodes[0].sec.map(q => q.val).join() !== "200,70,90") pbs.push("rp7 : 200, 70, 90 attendus"); if (s.cap !== "TOUCHE UN ANGLE. ¶ IL RESTE 2 MESURES.") pbs.push("rp7 : la consigne (« " + s.cap + " »)");
    await choisi(0, 0, "rp7-grand"); await pause(120); s = await ps(); await look("rp7-grand"); if (s.rp.on) pbs.push("rp7 : le rapporteur ne se pose pas sur un angle de 200°"); dit(s, /^PLUS GRAND QU'UN DEMI-TOUR : ¶ LE RAPPORTEUR S'ARRÊTE À 180°\.$/, "rp7, l'angle trop grand");
    await ecris(150); await tap("p:go"); await pause(80); dit(await ps(), /^PAS TOUT DE SUITE : ¶ MESURE D'ABORD ¶ LES AUTRES ANGLES\.$/, "rp7, un nombre au hasard");
    s = await mesure(1, "rp7-a"); dit(s, /^OUI : 70°\. ¶ ENCORE 2\.$/, "rp7, 1re mesure"); s = await mesure(2, "rp7-b"); dit(s, /^OUI : 90°\. ¶ LE RAPPORTEUR EST RANGÉ : ¶ CALCULE LE DERNIER\.$/, "rp7, 2e mesure"); if (s.cap && !/RAPPORTEUR/.test(s.cap)) pbs.push("rp7 : le message doit rester à l'écran");
    await calcule(0, "rp7-c"); await lire(/^UN ANGLE TROP GRAND \? ¶ MESURE LES AUTRES : ¶ 360° MOINS EUX\.$/, "rp7-fin");
    /* ---------- rp8 à rp11 : au hasard ; un raté (pas de case), puis 3 sans erreur ---------- */
    await lire(/^SANS AIDE, MAINTENANT\. ¶ UN POINT SANS ERREUR : ¶ UNE CASE\.$/, "rp8-bonjour");
    for (let i = 8; i <= 11; i++) { const id = "rp" + i; s = await pret(id); if (s.rp.rows !== 2) pbs.push(id + " : 2 rangées"); await resous(id, i === 8); { const r = await up(q => q.wait, id + " : la phrase de fin"); if (r.rp && r.rp.on) pbs.push(id + " : à la fin, le rapporteur doit être rangé (tous les nombres se voient)"); if (r.nodes[0].sec.some(q => !q.out && !q.lit)) pbs.push(id + " : un angle sans son nombre à la fin"); } await lire(/^(CHAQUE ANGLE A SON NOMBRE|L'ANGLE A SON NOMBRE)\.$/, id + "-oui"); const c = (await etat()).mc, att = i - 8; if (c !== att) pbs.push(id + " : " + c + " case(s), " + att + " attendue(s)"); }
    /* ---------- la fin ---------- */
    s = await up(q => q.mode === "end", "la fin"); await wt(1500); await look("fin"); { const T2 = await textes(), J = T2.join(" ").replace(/\s+/g, " ");
      ["MESURER UN ANGLE", "ENCORE"].forEach(a => { if (!T2.includes(a)) pbs.push("fin : il manque « " + a + " » (" + J + ")"); }); if (!/LE CENTRE SUR LE POINT.*LE 0 SUR UN RAIL.*ON SUIT LA RANGÉE DU 0.*MESURER PEU, CALCULER/.test(J)) pbs.push("fin : les 3 phrases manquent (" + J + ")"); if (!J.includes("LES 3 CASES SONT À TOI")) pbs.push("fin : la ligne des cases manque (" + J + ")"); }
    if (!(await etat()).mv) pbs.push("fin : l'étape n'est pas notée comme vue");
    /* ---------- ENCORE : 4 au hasard, les cases restent ---------- */
    await tap("p:encore"); s = await pret("rpr1"); if (s.n !== 4) pbs.push("encore : 4 moments attendus (" + s.n + ")"); await resous("rpr1", false); await lire(/^(CHAQUE ANGLE A SON NOMBRE|L'ANGLE A SON NOMBRE)\.$/, "rpr1-oui"); s = await pret("rpr2"); if ((await etat()).mc !== 3) pbs.push("encore : les 3 cases restent");
    /* ---------- 80 moments au hasard ---------- */
    { const sortes = new Set(); for (let i = 0; i < 80; i++) { const N = await p.evaluate(() => PLAN.essaiRap()), J = N.sec.filter(q => !q[2]), V = J.map(q => q[0]); sortes.add(N.rap);
      if (N.sec.reduce((a, q) => a + q[0], 0) !== 360 || N.sec.reduce((a, q) => a + q[1], 0) !== 360) pbs.push("hasard " + i + " : pas 360 (" + JSON.stringify(N) + ")"); if (V.some(v => v % 5 || v < 25 || v > 220)) pbs.push("hasard " + i + " : des nombres de 5 en 5, de 25 à 220 (" + V + ")"); if (N.sec.some(q => q[0] !== q[1])) pbs.push("hasard " + i + " : le dessin doit être juste (" + JSON.stringify(N) + ")");
      if (N.rap === 9 && (J.length !== 1 || V[0] === 90 || V[0] > 155)) pbs.push("hasard " + i + " : un seul angle, jamais 90 (" + JSON.stringify(N) + ")"); if (N.rap === 1 && (N.star || J.length !== 4 || V.includes(90))) pbs.push("hasard " + i + " : un croisement, jamais droit (" + JSON.stringify(N) + ")");
      if (N.rap === 2 && (J.length !== 3 || new Set(V).size !== 3 || V.filter(v => v >= 180).length > 1 || V.some(v => v > 165 && v < 195) || V.filter(v => v < 180).length < 2)) pbs.push("hasard " + i + " : 3 rails, 3 nombres différents, un seul peut dépasser 180 (" + JSON.stringify(N) + ")"); if (![1, 2, 9].includes(N.rap)) pbs.push("hasard " + i + " : nombre de mesures inattendu (" + N.rap + ")"); }
      if (sortes.size !== 3) pbs.push("hasard : les 3 sortes de moments doivent sortir en 80 essais (" + [...sortes] + ")"); }
    /* ---------- la ville l'annonce et y mène ; le tableau ---------- */
    const AVANT = JSON.parse(JSON.stringify(TOUT)); Object.assign(AVANT.pl, { ov: true, or: true, oc: 3, gv: true, gr: 2, gh: true, gc: 3 });
    await poser(AVANT); { const T2 = await textes(); await look("ville"); if (!T2.includes("ÉTAPES : 17 SUR 18")) pbs.push("ville : « ÉTAPES : 17 SUR 18 » attendu (" + T2.filter(x => /ÉTAPES/.test(x)).join(" | ") + ")"); if (!T2.join(" ").includes("LA SUITE : MESURER UN ANGLE")) pbs.push("ville : « LA SUITE : MESURER UN ANGLE » attendu (" + T2.filter(x => /SUITE/.test(x)).join(" | ") + ")"); if (!T2.includes("CONTINUER")) pbs.push("ville : le bouton doit dire CONTINUER"); if (T2.some(t => /RAPPORTEUR/.test(t))) pbs.push("ville : un mot pas encore présenté est écrit"); }
    await table("tableau"); { const t = await tab(), T2 = await textes(); await look("tableau-page3"); if (t.pg !== 2 || t.si !== 17) pbs.push("tableau : il s'ouvre à la page 3, suite 18 (" + JSON.stringify([t.pg + 1, t.si + 1]) + ")"); if (t.L.length !== 18) pbs.push("tableau : 18 étapes attendues (" + t.L.length + ")");
      ["MESURER UN ANGLE", "À DÉCOUVRIR", "PAGE 3 SUR 3"].forEach(a => { if (!T2.includes(a)) pbs.push("tableau : il manque « " + a + " » (" + T2.join(" | ") + ")"); }); if (T2.some(a => /RAPPORTEUR/.test(a))) pbs.push("tableau : le mot « rapporteur » avant de l'avoir présenté"); if (!T2.join(" ").includes("LA SUITE : L'ÉTAPE 18.")) pbs.push("tableau : « LA SUITE : L'ÉTAPE 18. » attendu"); }
    await tap("back"); await ph("city"); await tap("start"); s = await until(q => q.ph === "plan" && q.plan && q.plan.id === "rp1", "CONTINUER mène à mesurer un angle"); if (s.plan.run !== "rap") pbs.push("ville : l'histoire attendue est « rap » (" + s.plan.run + ")");
    { const V = JSON.parse(JSON.stringify(AVANT)); Object.assign(V.pl, { mv: true, mr: 2, mh: true, mc: 1 }); await poser(V); const T2 = await textes(); await look("ville-apres"); if (!T2.includes("ÉTAPES : 18 SUR 18")) pbs.push("ville, après : « ÉTAPES : 18 SUR 18 » attendu (" + T2.filter(x => /ÉTAPES/.test(x)).join(" | ") + ")"); if (T2.join(" ").includes("LA SUITE : MESURER UN ANGLE")) pbs.push("ville, après : la suite annonce encore cette étape"); }
    await table("tableau-apres"); await page(2); { const T2 = await textes(); await look("tableau-apres"); if (!T2.includes("VU : LE RAPPORTEUR")) pbs.push("tableau, après : « VU : LE RAPPORTEUR » attendu (" + T2.join(" | ") + ")"); }
    await tap("tmes"); await until(q => q.ph === "plan" && q.plan && q.plan.id === "rp1", "la ligne du tableau rejoue l'étape"); await pause(300); if (!(await tab()).from) pbs.push("tableau : le retour n'est pas armé"); await menuDit("rejoue", /^MESURER UN ANGLE/);
    await lire(/^ICI, AUCUN NOMBRE/, "rejoue-bonjour"); await lire(/^TOUCHE L'ANGLE/, "rejoue-bonjour-2"); await pret("rp1"); await mal(0, 120, /^120° \? IL EST AIGU : ¶ MOINS DE 90°\. ¶ OÙ EST LE 0 \?$/, "rejoue-aigu");   /* (les 2 mots sont connus : le pourquoi les dit) */
    await revenir("rejoue", 2); await tap("back"); await ph("city");
    { const V = JSON.parse(JSON.stringify(AVANT)); Object.assign(V.pl, { mv: true, mr: 2, mh: true, mc: 3 }); await poser(V); await table("tableau-3-cases"); await page(2); const T2 = await textes(); await look("tableau-3-cases"); if (!T2.join(" ").includes("3 CASES : LE RAPPORTEUR")) pbs.push("tableau, 3 cases : « 3 CASES : LE RAPPORTEUR » attendu (" + T2.join(" | ") + ")"); }
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "MESURE : À REVOIR\n- " + pbs.join("\n- ") : "MESURE : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
