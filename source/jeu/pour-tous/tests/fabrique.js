/* Le robot de LA PREUVE À FABRIQUER (début 0.19, 20 décembre 2026) : la suite de la radio, après les droites.
   Il joue en débutant, se trompe exprès à chaque étape, puis rejoue la piste libre où ces preuves se mêlent aux autres gestes.
   Ce qu'il vérifie en plus des contrôles communs (textes, boutons, garde-fou) :
   - rien n'est écrit d'avance : « ON SAIT » ne paraît qu'après l'indice touché, les couples après l'indice, les nombres après le couple ;
   - ce qui n'est pas un indice répond sans compter (l'angle du rider, un angle sans nombre) ; chaque refus dit son pourquoi ;
   - le couple est relu SUR L'ÉCRAN (sommets, sens d'ouverture) : le robot ne croit pas le jeu sur parole ;
   - le signe // s'écrit quand il sert, et seulement là ; l'oublier la 1re fois n'est pas compté (c'est la découverte) ; un // de trop s'enlève sans compter ;
   - 2 nombres : 2 chemins justes, ou un seul qui va droit au rider ; l'aide donne l'étape où l'on est, pas toute la preuve ;
   - la preuve finie a la forme du cahier (ON SAIT … [ET ( ) // ( )] / le couple / DONC [180° − …]) et attend le joueur ;
   - le clavier suffit ; la ville annonce puis n'annonce plus ; la piste libre mêle les gestes et allume ses lumières ;
   - 0.20, LE VRAI NOM DU COUPLE : une preuve écrite ne porte jamais un mot de la rue (« SONT EN FACE ») ; un nom jamais vu est présenté par ses
     phrases, qui attendent, APRÈS le choix du joueur (son bouton porte le mot qu'il a déjà) et avant que la ligne s'écrive ; il est alors noté vu
     (gardé sur l'appareil) et n'est jamais présenté 2 fois ; le bouton porte ensuite les 2 mots, puis le vrai nom seul après 3 réussites.
     L'histoire est jouée par un joueur qui n'a encore vu aucun vrai nom.
   NODE_PATH=… node pour-tous/tests/fabrique.js <dossier> [414|320|896couche|360|1280|568couche|393] [vite] */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-fabrique", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
const file = process.env.FICHIER ? path.resolve(process.env.FICHIER) : path.resolve(__dirname, "..", "debut-180.html");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] } });
  const errs = [], pbs = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const T = commun({ p, out, VP, pbs, vite }), { st, wt, look, until, tap, has, reste } = T;
  const URL0 = "file:///" + file.replace(/\\/g, "/") + (vite ? "?vite" : "");
  const rs = async () => (await st()).radio, ur = (f, why) => until(s => s.radio && f(s.radio), why).then(s => s.radio);
  const txt = re => p.evaluate(r => api.txt().some(t => new RegExp(r).test(t.s)), re.source);
  const moment = async id => { const s = await ur(q => (id instanceof RegExp ? id.test(q.id) : q.id === id) && q.mode === "pick" && !q.lock && !q.wait, "arriver au moment " + id); await wt(400); return rs(); };   // (relu après l'attente : les points sont ceux de la figure dessinée)
  const lire = async (re, nm, garde) => { const s = await ur(q => q.wait && re.test(q.wait), "la phrase " + nm + " (" + re + ")"); await wt(500); await look(nm); if (garde) await reste("radioWait", 8, nm); await tap("r:go"); return s; };
  const point = async L => { const s = await rs(), q = s.pts[L]; if (!q) throw new Error("pas de point " + L); await p.mouse.click(q[0], q[1]); await p.waitForTimeout(50); };
  const nomme = async n => { for (const L of n) await point(L); await p.waitForTimeout(60); return rs(); };
  const SU = { line: 6, face: 6, corr: 6, zed: 6 }, cartes = (plus, nm) => { const d = new Date(), t = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(), c = () => ({ day: t, ok: false }); return { cmd: true, card: c(), card2: c(), card3: c(), cases: 3, c2: 3, c3: 3, b1: 9, b2: 8, m4: { vu: true, hello: true, c: 3, card: c() }, pl: { vu: true, hello: true, c: 3, card: c(), pvu: true, pc: 3, pv: true, jv: true, zv: true, jhello: true, jc: 3, jcard: c(), nm: nm || {} }, rd: { vu: true, hello: true, c: 3, card: c(), b: 6, ...plus } }; };   /* (nm : les vrais noms déjà sus dans les plans ; sans lui, aucun n'a encore été vu) */
  const ouvrir = async () => { for (let i = 0; i < 40 && !(await has("city")); i++) await p.waitForTimeout(100); await tap("city"); await until(s => s.ph === "city", "la ville"); await p.waitForTimeout(90); };
  const pair = (s, i, autre) => { const r = [...s.rails[i]]; if (!autre) return r[0] + r[r.length - 1]; const j = Math.floor(Math.random() * (r.length - 1)); return Math.random() < 0.5 ? r[j] + r[j + 1] : r[j + 1] + r[j]; };   // 2 points d'un rail : ses bouts, ou 2 voisins au hasard, dans un sens ou l'autre
  const horsRail = s => { const L = Object.keys(s.pts); for (const a of L) for (const c of L) if (a !== c && !s.rails.some(r => r.includes(a) && r.includes(c))) return a + c; return null; };
  const dir = (s, a, c) => { const A = s.pts[a], C = s.pts[c], d = Math.hypot(C[0] - A[0], C[1] - A[1]) || 1; return [(C[0] - A[0]) / d, (C[1] - A[1]) / d]; };
  const paralleles = (s, n1, n2) => { const u = dir(s, n1[0], n1[1]), v = dir(s, n2[0], n2[1]); return Math.abs(u[0] * v[1] - u[1] * v[0]) < 0.03; };
  const figure = (s, nm) => {   // la figure : des points assez loin les uns des autres pour le doigt, 2 rails roses vraiment parallèles
    const P = Object.entries(s.pts); for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (Math.hypot(P[i][1][0] - P[j][1][0], P[i][1][1] - P[j][1][1]) < 44) pbs.push(nm + " : les points " + P[i][0] + " et " + P[j][0] + " sont trop près pour le doigt (" + Math.round(Math.hypot(P[i][1][0] - P[j][1][0], P[i][1][1] - P[j][1][1])) + " px)");
    P.forEach(([L, q]) => { if (q[0] < 12 || q[0] > VP[0] - 12 || q[1] < 56 || q[1] > VP[1] - 12) pbs.push(nm + " : le point " + L + " sort de l'écran"); });
    if (s.par.length !== 2) return pbs.push(nm + " : il faut 2 rails roses (" + s.par.length + ")"); if (!paralleles(s, pair(s, s.par[0]), pair(s, s.par[1]))) pbs.push(nm + " : les 2 rails roses ne sont pas parallèles à l'écran");
    s.rails.forEach((r, i) => { if (!s.par.includes(i) && s.par.some(j => paralleles(s, pair(s, i), pair(s, j)))) pbs.push(nm + " : un rail qui n'est pas rose est parallèle à un rose"); });
  };
  const passe = async (s, nm) => until(x => !x.radio || x.radio.k !== s.k || x.radio.mode === "end", "passer " + nm);
  const clic = async (x, y) => { await p.mouse.click(x, y); await p.waitForTimeout(70); return rs(); };
  const sec = async key => { const s = await rs(), q = s.secs.find(x => x.key === key); if (!q) throw new Error("pas d'angle " + key); return clic(q.x, q.y); };
  const rose = async () => { const s = await rs(); if (!s.fab.pk) throw new Error("pas de rail rose à toucher"); return clic(s.fab.pk[0], s.fab.pk[1]); };
  const couple = async rel => { const s = await rs(), i = s.fab.opts.indexOf(rel); if (i < 0) throw new Error("le couple " + rel + " n'est pas proposé (" + s.fab.opts + ")"); if (!(await has("r:c" + i))) throw new Error("pas de bouton pour " + rel); await tap("r:c" + i); await p.waitForTimeout(70); return rs(); };
  const nombre = async v => { const s = await rs(), i = s.fab.nums.indexOf(v); if (i < 0) throw new Error("le nombre " + v + " n'est pas proposé (" + s.fab.nums + ")"); await tap("r:n" + i); await p.waitForTimeout(70); return rs(); };
  const MOTS = { face: /^SONT OPPOSÉS PAR LE SOMMET$/, line: /^SONT SUPPLÉMENTAIRES$/, corr: /^SONT CORRESPONDANTS$/, zed: /^SONT ALTERNES-INTERNES$/ };   /* 0.20 : dans la preuve écrite, le vrai nom seulement */
  const RUE = { face: "SONT EN FACE", line: "FONT UNE LIGNE DROITE", corr: "SONT À LA MÊME PLACE", zed: "FONT UN Z" }, DEUX = { face: "EN FACE = OPPOSÉS PAR LE SOMMET", line: "LIGNE DROITE = SUPPLÉMENTAIRES", corr: "MÊME PLACE = CORRESPONDANTS", zed: "LE Z = ALTERNES-INTERNES" }, VRAI = { face: "SONT OPPOSÉS PAR LE SOMMET", line: "SONT SUPPLÉMENTAIRES", corr: "SONT CORRESPONDANTS", zed: "SONT ALTERNES-INTERNES" };
  const NOMS = { face: [/^EN FACE\. DANS UN CAHIER, ON ÉCRIT : OPPOSÉS PAR LE SOMMET\.$/], line: [/^2 ANGLES QUI FONT 180° ENSEMBLE\. ON ÉCRIT : SUPPLÉMENTAIRES\.$/], corr: [/^À LA MÊME PLACE, D'UN CROISEMENT À L'AUTRE\. ON ÉCRIT : CORRESPONDANTS\.$/], zed: [/^LES 2 ANGLES DU Z\. DANS UN CAHIER, ON ÉCRIT : ALTERNES-INTERNES\.$/, /^ALTERNES : DE CHAQUE CÔTÉ DU 3e RAIL\. ¶ INTERNES : ENTRE LES 2 AUTRES\.$/] };
  let presentes = 0, niveaux = {};
  const boutons = (s, nm) => s.fab.opts.forEach((o, i) => { const l = s.fab.lvs[i], veut = [RUE, DEUX, VRAI][l][o]; niveaux[l] = (niveaux[l] || 0) + 1; if (s.fab.labs[i] !== veut) pbs.push(nm + " : le bouton du couple « " + o + " » (niveau " + l + ") devrait dire « " + veut + " », il dit « " + s.fab.labs[i] + " »"); });   // le bouton : le mot de la rue tant que le nom n'est pas vu, les 2 mots tant qu'il est récent, puis le vrai nom seul
  const presente = async (rel, nm, photo) => {   // les phrases qui présentent un vrai nom : chacune attend ; le nom n'est noté vu qu'après
    let s = await rs(); if (s.nv[rel]) pbs.push(nm + " : « " + rel + " » est noté vu avant que sa phrase soit lue");
    for (const re of NOMS[rel]) { s = await ur(q => !!q.wait, "la phrase du vrai nom (" + nm + ")"); if (!re.test(s.wait)) pbs.push(nm + " : la phrase qui présente le vrai nom n'est pas celle attendue (« " + s.wait + " »)"); await wt(450); if (photo) await look(nm + "-vrai-nom"); await reste("radioWait", 5, nm + " (le vrai nom)"); await tap("r:go"); await p.waitForTimeout(90); }
    s = await rs(); if (s.nv[rel] !== 1) pbs.push(nm + " : le nom présenté doit être noté vu (" + JSON.stringify(s.nv) + ")"); const o = await p.evaluate(() => (JSON.parse(localStorage.getItem("angles-180-debut")).pl || {}).nv || {}); if (o[rel] !== 1) pbs.push(nm + " : le nom vu doit être gardé sur l'appareil"); presentes++; return s; };
  const arrivee = async (i, nm) => {   // arriver à un moment de la piste libre ; une preuve à trou dont le nom n'a jamais été vu le présente d'abord
    let s = await ur(q => q.k === i && q.mode === "pick" && (!q.lock || !!q.wait), "le moment " + (i + 1) + " " + nm); if (s.wait) { if (!s.ni || !(s.kind === "trou" || s.kind === "ptrou")) pbs.push(nm + " : une phrase attend sans raison (« " + s.wait + " »)"); else await presente(s.rel, nm + "-" + (i + 1), true); }
    s = await ur(q => q.mode === "pick" && !q.lock && !q.wait && q.k === i, "le moment " + (i + 1) + " " + nm + " (prêt)"); await wt(250); s = await rs();
    if ((s.kind === "trou" || s.kind === "ptrou") && !new RegExp(" ¶ \\^[A-Z]{3} ET (\\?|\\^[A-Z]{3}) " + VRAI[s.rel] + "\\. ¶ DONC ").test(s.cap || "")) pbs.push(nm + " : la preuve à trou doit porter le vrai nom du couple (« " + s.cap + " »)"); return s; };
  const FORME = /^ON SAIT : \^([A-Z]{3}) = (\d+)°( ET \(([A-Z]{2})\) \/\/ \(([A-Z]{2})\))?\. ¶ \^([A-Z]{3}) ET \^([A-Z]{3}) ([A-ZÀÉÊ' -]+)\. ¶ DONC \^([A-Z]{3}) = (180° − (\d+)° = )?(\d+)°\.$/;
  const vrai = (s, gk, xk) => {   // le couple, relu sur l'écran (sans croire le jeu) : les 2 angles, leurs sommets, le sens de leur ouverture
    const G = s.secs.find(q => q.key === gk), X = s.secs.find(q => q.key === xk), u = q => { const O = s.pts[q.v], d = Math.hypot(q.x - O[0], q.y - O[1]) || 1; return [(q.x - O[0]) / d, (q.y - O[1]) / d]; }, a = u(G), c = u(X), dot = a[0] * c[0] + a[1] * c[1];
    if (G.v === X.v) return dot < -0.985 ? "face" : G.deg + X.deg === 180 ? "line" : null;
    const O1 = s.pts[G.v], O2 = s.pts[X.v], w = [O2[0] - O1[0], O2[1] - O1[1]], versX = a[0] * w[0] + a[1] * w[1] > 0, versG = c[0] * w[0] + c[1] * w[1] < 0;
    return dot > 0.985 ? "corr" : dot < -0.985 && versX && versG ? "zed" : null;
  };
  const preuve = (s, t, nm) => {   // la preuve finie : la forme du cahier, les bons angles, le bon couple (relu sur l'écran), le // seulement quand il sert, le bon calcul
    const f = (t || "").match(FORME); if (!f) return pbs.push(nm + " : la preuve n'a pas la forme du cahier (« " + t + " »)");
    const G = s.fab.gs.find(q => q.key === s.fab.g), R = G ? vrai(s, G.key, s.fab.x) : null; if (!G) return pbs.push(nm + " : aucun indice n'est noté");
    if (f[1] !== G.nm || +f[2] !== G.deg) pbs.push(nm + " : ON SAIT ne dit pas l'indice touché (« " + t + " »)"); if (f[6] !== f[1] || f[7] !== s.fab.xn || f[9] !== s.fab.xn) pbs.push(nm + " : le couple ou le DONC ne nomment pas les 2 bons angles (« " + t + " »)");
    if (!R) pbs.push(nm + " : sur l'écran, ces 2 angles ne forment aucun couple (" + G.nm + ", " + s.fab.xn + ")"); else if (!MOTS[R].test(f[8])) pbs.push(nm + " : le couple écrit n'est pas celui qu'on voit (" + R + " : « " + f[8] + " »)");
    if (R && R !== G.rel) pbs.push(nm + " : le jeu dit " + G.rel + ", l'écran montre " + R);
    const par = R === "corr" || R === "zed"; if (par !== !!f[3]) pbs.push(nm + " : le signe // doit être écrit quand il sert, et seulement là (« " + t + " »)");
    if (f[3]) { if (!paralleles(s, f[4], f[5])) pbs.push(nm + " : les 2 droites écrites ne sont pas parallèles à l'écran"); [f[4], f[5]].forEach(d => { const i = s.rails.findIndex(r => r.includes(d[0]) && r.includes(d[1])); if (!s.par.includes(i)) pbs.push(nm + " : la droite (" + d + ") n'est pas un rail rose"); }); }
    const v = +f[12]; if (v !== s.fab.val) pbs.push(nm + " : le DONC ne donne pas la mesure de l'angle du rider (" + v + " au lieu de " + s.fab.val + ")");
    if (R === "line" ? (!f[10] || +f[11] !== G.deg || v !== 180 - G.deg) : (!!f[10] || v !== G.deg)) pbs.push(nm + " : le calcul du DONC ne va pas avec le couple (« " + t + " »)");
  };
  const fini = async (s0, nm, apres) => {   // la preuve finie reste écrite et attend ; puis les phrases d'après
    const q = await ur(x => x.mode === "lit" && !!x.wait, "la preuve finie de " + nm); await wt(450); await look(nm + "-fini"); preuve(q, q.wait, nm + "-fini"); if (q.lit !== s0.fab.x) pbs.push(nm + " : l'angle du rider doit s'allumer"); await reste("radioWait", 6, nm + "-fini"); await tap("r:go");
    for (const re of apres || []) await lire(re, nm + "-apres", true);
  };
  const juste = async (nm, photo, clavier, rue) => {   // une preuve écrite du premier coup, par un chemin juste au hasard
    let s = await rs(); const C = s.fab.gs.filter(q => q.rel), G = C[Math.floor(Math.random() * C.length)], R = G.rel, par = R === "corr" || R === "zed";
    if (!C.length) return pbs.push(nm + " : aucun indice ne mène au rider"); if (s.fab.gs.length > 2) pbs.push(nm + " : jamais plus de 2 nombres");
    s.fab.gs.forEach(q => { const v = vrai(s, q.key, s.fab.x); if (v !== q.rel) pbs.push(nm + " : pour " + q.nm + ", le jeu dit " + q.rel + " et l'écran montre " + v); });
    if (!/^D'ABORD, CE QUE TU SAIS : TOUCHE UN ANGLE QUI A SON NOMBRE\.$/.test(s.cap || "")) pbs.push(nm + " : la consigne du début manque (« " + s.cap + " »)"); if (await has("r:c0") || await has("r:n0")) pbs.push(nm + " : des boutons sont là avant le 1er indice");
    if (photo) await look(nm);
    if (clavier) { const i = s.fab.gs.findIndex(q => q.key === G.key); await p.keyboard.press("ArrowRight"); for (let k = 0; k < i; k++) await p.keyboard.press("ArrowRight"); await p.keyboard.press("Enter"); await p.waitForTimeout(60); s = await rs(); if (s.fab.g !== G.key) pbs.push(nm + " : au clavier, Entrée ne choisit pas l'indice montré");
      if (par) { for (let k = 0; k < 6 && (await rs()).curS !== s.fab.gs.length; k++) await p.keyboard.press("ArrowRight"); await p.keyboard.press("Enter"); await p.waitForTimeout(60); s = await rs(); if (!s.fab.par) pbs.push(nm + " : au clavier, les rails roses ne se choisissent pas"); }
      boutons(s, nm); const l0 = s.fab.lvs[s.fab.opts.indexOf(R)]; await p.keyboard.press(String(s.fab.opts.indexOf(R) + 1)); await p.waitForTimeout(60); s = await rs(); if (!!s.wait !== (l0 === 0)) pbs.push(nm + " : un vrai nom se présente quand il n'a jamais été vu, et seulement là (niveau " + l0 + ", « " + s.wait + " »)");
      if (s.wait) { for (let k = 0; k < 3 && (await rs()).wait; k++) { await wt(450); await p.keyboard.press("Enter"); await p.waitForTimeout(90); } s = await rs(); if (!s.nv[R]) pbs.push(nm + " : au clavier, Entrée doit passer la phrase du vrai nom et le noter vu"); presentes++; }
      if (s.fab.step !== 3) pbs.push(nm + " : au clavier, le chiffre ne choisit pas le couple"); await p.keyboard.press(String(s.fab.nums.indexOf(s.fab.val) + 1)); }
    else { if (par && Math.random() < 0.5) await rose(); await sec(G.key); if (par && !(await rs()).fab.par) await rose(); s = await rs(); if (s.fab.g !== G.key || s.fab.step !== 2) pbs.push(nm + " : l'indice touché n'est pas pris"); boutons(s, nm); const l0 = s.fab.lvs[s.fab.opts.indexOf(R)];
      if (s.fab.opts.length !== 3 || !s.fab.opts.includes(R)) pbs.push(nm + " : il faut 3 couples, dont le bon (" + s.fab.opts + ")"); if (photo) await look(nm + "-couple"); s = await couple(R); if (!!s.wait !== (l0 === 0)) pbs.push(nm + " : un vrai nom se présente quand il n'a jamais été vu, et seulement là (niveau " + l0 + ", « " + s.wait + " »)"); if (s.wait) s = await presente(R, nm, photo); if (s.fab.step !== 3) pbs.push(nm + " : le bon couple ne mène pas au DONC");
      if (!new RegExp(" ¶ \\^[A-Z]{3} ET \\^[A-Z]{3} " + VRAI[R] + "\\. ¶ DONC ").test(s.cap || "")) pbs.push(nm + " : la 2e ligne doit s'écrire avec le vrai nom (« " + s.cap + " »)");
      if (s.fab.nums.length !== 3 || !s.fab.nums.includes(s.fab.val) || new Set(s.fab.nums).size !== 3) pbs.push(nm + " : il faut 3 nombres différents, dont le bon (" + s.fab.nums + ")"); if (!/ ¶ DONC \^[A-Z]{3} = \?$/.test(s.cap || "")) pbs.push(nm + " : la ligne DONC attend son nombre (« " + s.cap + " »)"); if (photo) await look(nm + "-donc"); await nombre(s.fab.val); }
    const q = await ur(x => x.mode === "lit" && !!x.wait, "la preuve finie de " + nm); if (q.falls) pbs.push(nm + " : un chemin juste a compté " + q.falls + " raté(s)"); await wt(400); if (photo) await look(nm + "-fini"); preuve(q, q.wait, nm + "-fini"); await tap("r:go"); return passe(s, nm);
  };
  const ancien = async (s, nm) => {   // un moment d'avant (lire, dire, trou, droites) réussi
    if (s.kind === "rail" || s.kind === "para" || s.kind === "ptrou") await nomme(s.kind === "para" ? pair(s, s.par[0]) + pair(s, s.par[1]) : pair(s, s.rtgt[0]));
    else if (s.kind === "lire") { const q = s.secs.find(x => x.key === s.tgt[0]); await p.mouse.click(q.x, q.y); } else await nomme(s.oks[0]);
    const q = await ur(x => x.mode === "lit" || x.mode === "end" || x.k !== s.k, "réussir " + nm); if (q.k === s.k && q.mode === "lit" && q.wait) { await wt(450); await tap("r:go"); } return passe(s, nm);
  };
  try {
    /* ---------- avant les droites : cette suite n'est pas annoncée ---------- */
    await p.goto(URL0); await p.evaluate(c => localStorage.setItem("angles-180-debut", c), JSON.stringify(cartes())); await p.reload(); await p.waitForTimeout(400); await ouvrir(); if (await txt(/ÉCRIS LA PREUVE/)) pbs.push("ville : « ÉCRIS LA PREUVE » est annoncé avant les droites");
    /* ---------- la ville annonce la suite ---------- */
    await p.evaluate(c => localStorage.setItem("angles-180-debut", c), JSON.stringify(cartes({ dv: true }))); await p.reload(); await p.waitForTimeout(400); await ouvrir(); await look("ville-la-suite");
    if (!(await txt(/LA SUITE : ÉCRIS LA PREUVE/))) pbs.push("ville : « LA SUITE : ÉCRIS LA PREUVE » n'est pas annoncé"); if (!(await txt(/^CONTINUER$/))) pbs.push("ville : le gros bouton devrait dire CONTINUER");
    await tap("start"); await lire(/^UN RIDER DEMANDE COMBIEN FAIT SON ANGLE\.$/, "histoire-1", true); let g = await st(); if (g.ph !== "radio" || g.radio.run !== "fab") pbs.push("ville : CONTINUER ne mène pas à la preuve à fabriquer");
    await lire(/^CETTE FOIS, LA PREUVE, C'EST TOI QUI L'ÉCRIS\.$/, "histoire-2", true);
    /* ---------- fab1 : en face. Ce qui n'est pas un indice répond sans compter ; un mauvais couple dit pourquoi ---------- */
    let s = await moment("fab1"); await look("fab1"); if (!/^D'ABORD, CE QUE TU SAIS : TOUCHE UN ANGLE QUI A SON NOMBRE\.$/.test(s.cap || "")) pbs.push("fab1 : la consigne manque (« " + s.cap + " »)");
    if (s.fab.gs.length !== 1 || s.fab.gs[0].rel !== "face" || vrai(s, s.fab.gs[0].key, s.fab.x) !== "face") pbs.push("fab1 : un seul nombre, en face du rider"); if (await has("r:c0")) pbs.push("fab1 : les couples sont proposés avant le 1er indice"); if (await txt(/ON SAIT/)) pbs.push("fab1 : « ON SAIT » est écrit avant le geste du joueur");
    s = await sec(s.fab.x); await look("fab1-le-rider"); if (!/^\^[A-Z]{3}, C'EST L'ANGLE DU RIDER : ON LE CHERCHE\.$/.test(s.msg || "") || s.falls) pbs.push("fab1 : toucher l'angle du rider doit répondre, sans compter (« " + s.msg + " », " + s.falls + ")");
    { const vide = s.secs.find(q => q.key !== s.fab.x && !s.fab.gs.some(k => k.key === q.key)); s = await sec(vide.key); await look("fab1-sans-nombre"); if (!/^\^[A-Z]{3} N'A PAS DE NOMBRE : ON NE SAIT RIEN DE LUI\.$/.test(s.msg || "") || s.falls || s.fab.g) pbs.push("fab1 : un angle sans nombre n'est pas un indice, et rien n'est compté (« " + s.msg + " »)"); }
    s = await sec(s.fab.gs[0].key); await look("fab1-indice"); if (s.fab.g !== s.fab.gs[0].key || s.fab.step !== 2) pbs.push("fab1 : l'angle au nombre doit devenir l'indice"); if (!/^ON SAIT : \^[A-Z]{3} = \d+°\. ¶ \^[A-Z]{3} ET \^[A-Z]{3} : QUEL COUPLE \?$/.test(s.cap || "")) pbs.push("fab1 : la 1re ligne doit s'écrire, et la 2e attendre le couple (« " + s.cap + " »)");
    if (s.fab.opts.length !== 3 || !s.fab.opts.includes("face") || !s.fab.opts.includes("line")) pbs.push("fab1 : 3 couples, dont le bon et son faux ami (" + s.fab.opts + ")"); boutons(s, "fab1"); if (s.fab.lvs.some(l => l) || s.fab.labs.some(l => /OPPOSÉS|SUPPLÉMENTAIRES|CORRESPONDANTS|ALTERNES/.test(l))) pbs.push("fab1 : aucun vrai nom n'a été vu : les 3 boutons portent les mots que le joueur a déjà (" + s.fab.labs + ")"); for (let i = 0; i < 3; i++) if (!(await has("r:c" + i))) pbs.push("fab1 : il manque un bouton de couple");
    s = await couple("line"); await look("fab1-faux-ami"); if (!/^ILS SONT EN FACE, PAS CÔTE À CÔTE\.$/.test(s.msg || "") || s.falls !== 1 || s.fab.step !== 2) pbs.push("fab1 : le faux ami doit dire pourquoi (« " + s.msg + " »)"); if (await has("r:c" + s.fab.opts.indexOf("line"))) pbs.push("fab1 : un couple refusé ne doit plus se choisir"); await reste("radioMsg", 6, "fab1 (le pourquoi)");
    { const autre = s.fab.opts.find(o => o !== "face" && o !== "line"); s = await couple(autre); await look("fab1-autre-famille"); if (!/^MÊME CROISEMENT, O\. (LA MÊME PLACE|LE Z) : D'UN CROISEMENT À L'AUTRE\.$/.test(s.msg || "") || s.falls !== 2) pbs.push("fab1 : un couple de 2 croisements doit dire pourquoi (« " + s.msg + " »)"); }
    s = await couple("face"); if (!s.wait || s.fab.c !== "face" || s.fab.step !== 2 || await has("r:c0") || await has("r:n0")) pbs.push("fab1 : le couple choisi, le vrai nom est présenté avant que la ligne s'écrive (« " + s.wait + " »)"); if (await txt(/SONT EN FACE\./)) pbs.push("fab1 : « SONT EN FACE. » ne s'écrit jamais dans la preuve");
    s = await presente("face", "fab1", true); await look("fab1-donc"); if (s.fab.step !== 3 || s.msg) pbs.push("fab1 : le bon couple mène au DONC"); if (!/ ¶ \^[A-Z]{3} ET \^[A-Z]{3} SONT OPPOSÉS PAR LE SOMMET\. ¶ DONC \^[A-Z]{3} = \?$/.test(s.cap || "")) pbs.push("fab1 : la 2e ligne doit s'écrire, la 3e attendre (« " + s.cap + " »)");
    if (s.fab.nums.join() !== [...s.fab.nums].sort((a, c) => a - c).join() || s.fab.nums.length !== 3) pbs.push("fab1 : 3 nombres, rangés"); await sec(s.secs.find(q => q.key !== s.fab.g && q.key !== s.fab.x).key); s = await rs(); if (s.fab.step !== 3 || !s.fab.g) pbs.push("fab1 : à la ligne DONC, toucher un autre angle ne change rien (0.23 : seul l'indice se retouche, pour le retirer : robot menu)");
    await nombre(s.fab.val); await fini(s, "fab1", [/^UNE PREUVE, C'EST 3 LIGNES : ON SAIT, LE COUPLE, DONC\.$/]);
    /* ---------- fab2 : la ligne droite. Les 3 marches de l'aide, jusqu'au nombre donné ---------- */
    s = await moment("fab2"); if (s.fab.gs[0].rel !== "line") pbs.push("fab2 : le nombre est à côté du rider"); s = await sec(s.fab.gs[0].key); boutons(s, "fab2"); await look("fab2-couples"); if (s.fab.labs[s.fab.opts.indexOf("face")] !== DEUX.face || s.fab.labs[s.fab.opts.indexOf("line")] !== RUE.line) pbs.push("fab2 : le nom vu à l'instant porte ses 2 mots, celui qui n'est pas encore vu garde le mot de la rue (" + s.fab.labs + ")"); s = await couple("face"); if (!/^ILS SONT CÔTE À CÔTE, PAS EN FACE\.$/.test(s.msg || "")) pbs.push("fab2 : « en face » doit être refusé avec son pourquoi (« " + s.msg + " »)");
    s = await couple("line"); s = await presente("line", "fab2", true); if (!/ SONT SUPPLÉMENTAIRES\. ¶ DONC \^[A-Z]{3} = \?$/.test(s.cap || "")) pbs.push("fab2 : la 2e ligne s'écrit avec SUPPLÉMENTAIRES (« " + s.cap + " »)"); { const G = s.fab.gs[0]; s = await nombre(G.deg); await look("fab2-egaux"); if (!/^SUPPLÉMENTAIRES : 180° À EUX 2\. PAS ÉGAUX\.$/.test(s.msg || "") || s.falls !== 2) pbs.push("fab2 : recopier le nombre doit dire pourquoi (« " + s.msg + " »)"); if (s.given) pbs.push("fab2 : la réponse n'est pas donnée au 2e raté");
      const tiers = s.fab.nums.find(v => v !== G.deg && v !== s.fab.val); s = await nombre(tiers); await look("fab2-donne"); if (s.given !== true || s.fab.gv !== "n" || !new RegExp("^PAS GRAVE\\. 180° − " + G.deg + "° = " + s.fab.val + "°\\.$").test(s.msg || "")) pbs.push("fab2 : au 3e raté, le calcul est donné (« " + s.msg + " »)"); }
    await nombre(s.fab.val); await fini(s, "fab2");
    /* ---------- fab3 : 2 rails roses. Le couple ne suffit pas : il manque un indice (la découverte, pas comptée) ---------- */
    await lire(/^2 CROISEMENTS, ET 2 RAILS PARALLÈLES\.$/, "fab3-histoire", true); s = await moment("fab3"); figure(s, "fab3"); if (s.fab.gs[0].rel !== "corr") pbs.push("fab3 : le nombre est à la même place que le rider");
    s = await sec(s.fab.gs[0].key); await look("fab3-indice"); s = await couple("corr"); s = await presente("corr", "fab3", true); await look("fab3-il-manque"); if (!s.fab.need || s.falls || !/^OUI\. MAIS POURQUOI ÉGAUX \? IL MANQUE UN INDICE : TOUCHE-LE\.$/.test(s.msg || "")) pbs.push("fab3 : le bon couple sans les parallèles doit demander l'indice qui manque, sans compter (« " + s.msg + " », " + s.falls + ")");
    if (await has("r:c0") || await has("r:n0")) pbs.push("fab3 : tant que l'indice manque, pas de bouton"); await reste("radioMsg", 6, "fab3 (il manque un indice)");
    s = await sec(s.fab.x); await look("fab3-pas-un-angle"); if (!/^L'INDICE QUI MANQUE N'EST PAS UN ANGLE\. REGARDE LES RAILS\.$/.test(s.msg || "") || s.falls || !s.fab.need) pbs.push("fab3 : un angle touché quand l'indice manque reçoit une piste, sans compter (« " + s.msg + " »)");
    s = await ur(q => /^TOUCHE UN DES 2 RAILS PARALLÈLES : LES ROSES\.$/.test(q.msg || ""), "la piste quand rien ne bouge (jamais bloqué)"); await look("fab3-piste"); if (s.falls) pbs.push("fab3 : la piste donnée n'est pas un raté");
    s = await rose(); await look("fab3-parallele"); if (!s.fab.par || s.fab.step !== 3) pbs.push("fab3 : toucher un rail rose ajoute le // et mène au DONC"); if (!/^ON SAIT : \^[A-Z]{3} = \d+° ET \([A-Z]{2}\) \/\/ \([A-Z]{2}\)\. ¶ /.test(s.cap || "")) pbs.push("fab3 : la 1re ligne doit gagner « ET ( ) // ( ) » (« " + s.cap + " »)");
    await nombre(s.fab.val); await fini(s, "fab3", [/^SANS LE SIGNE \/\/, RIEN NE DIT QUE CES 2 ANGLES SONT ÉGAUX\. IL FAIT PARTIE DE LA PREUVE\.$/]);
    /* ---------- fab4 : le Z. Cette fois l'indice oublié compte ; au 3e raté, il est donné ---------- */
    s = await moment("fab4"); figure(s, "fab4"); if (s.fab.gs[0].rel !== "zed") pbs.push("fab4 : le nombre et le rider font un Z"); s = await sec(s.fab.gs[0].key);
    s = await couple("corr"); await look("fab4-meme-place"); if (!/^ILS SONT DE CHAQUE CÔTÉ DE \([A-Z]{2}\) : PAS À LA MÊME PLACE\.$/.test(s.msg || "")) pbs.push("fab4 : « correspondants » doit être refusé avec son pourquoi (« " + s.msg + " »)");
    { const autre = s.fab.opts.find(o => o !== "zed" && o !== "corr"); s = await couple(autre); await look("fab4-un-croisement"); if (!/^\^[A-Z]{3} EST EN [A-Z], \^[A-Z]{3} EN [A-Z] : PAS LE MÊME CROISEMENT\.$/.test(s.msg || "") || s.falls !== 2) pbs.push("fab4 : un couple d'un seul croisement doit dire pourquoi (« " + s.msg + " »)"); }
    s = await couple("zed"); s = await presente("zed", "fab4", true); await look("fab4-donne"); if (s.given !== true || s.fab.gv !== "par" || !/^PAS GRAVE\. TOUCHE UN DES 2 RAILS PARALLÈLES\.$/.test(s.msg || "")) pbs.push("fab4 : au 3e raté (l'indice oublié), il est donné (« " + s.msg + " »)");
    { const G = s.fab.g; await sec(s.fab.x); s = await rs(); if (s.fab.g !== G || !s.fab.need) pbs.push("fab4 : une fois l'indice donné, rien d'autre ne répond"); } s = await rose(); if (s.fab.step !== 3) pbs.push("fab4 : le rail rose touché mène au DONC"); await nombre(s.fab.val); await fini(s, "fab4");
    /* ---------- fab5 : 2 nombres, 2 chemins justes ; un // de trop s'enlève sans compter ---------- */
    await lire(/^ICI, 2 ANGLES ONT LEUR NOMBRE\. CHOISIS TON INDICE\.$/, "fab5-histoire", true); s = await moment("fab5"); figure(s, "fab5"); await look("fab5");
    if (s.fab.gs.length !== 2 || s.fab.gs.some(q => !q.rel) || s.fab.gs[0].rel === s.fab.gs[1].rel) pbs.push("fab5 : 2 nombres, 2 couples différents, tous les 2 justes (" + JSON.stringify(s.fab.gs) + ")");
    s.fab.gs.forEach(q => { if (vrai(s, q.key, s.fab.x) !== q.rel) pbs.push("fab5 : pour " + q.nm + ", l'écran ne montre pas " + q.rel); });
    if (presentes !== 4) pbs.push("après fab4, les 4 vrais noms doivent avoir été présentés, une fois chacun (" + presentes + ")"); s = await rose(); await look("fab5-rose-d-abord"); if (!s.fab.par || !/^ON SAIT : \([A-Z]{2}\) \/\/ \([A-Z]{2}\)\. ¶ TOUCHE AUSSI UN ANGLE QUI A SON NOMBRE\.$/.test(s.cap || "")) pbs.push("fab5 : les rails roses peuvent se dire d'abord (« " + s.cap + " »)");
    { const [A, Bq] = s.fab.gs, prox = s.fab.gs.find(q => q.rel === "face" || q.rel === "line"); s = await sec(A.key); const o1 = s.fab.opts.join(); s = await sec(Bq.key); await look("fab5-change"); if (s.fab.g !== Bq.key || !s.fab.opts.includes(Bq.rel)) pbs.push("fab5 : on peut changer d'indice ; les couples proposés suivent (" + o1 + " puis " + s.fab.opts + ")");
      if (prox) { if (s.fab.g !== prox.key) s = await sec(prox.key);   /* (0.23 : retoucher l'indice déjà choisi le retirerait) */ boutons(s, "fab5"); if (s.fab.lvs.some(l => l !== 1)) pbs.push("fab5 : les 4 noms viennent d'être vus : les boutons portent les 2 mots (" + s.fab.labs + ")"); let f0 = 0; if (prox.rel === "face") { s = await couple("line"); f0 = 1; await look("fab5-pas-supplementaires"); if (!/^ILS SONT EN FACE : ÉGAUX, PAS 180° ENSEMBLE\.$/.test(s.msg || "")) pbs.push("fab5 : une fois SUPPLÉMENTAIRES vu, son refus parle de la somme, pas de la place (« " + s.msg + " »)"); }
        s = await couple(prox.rel); if (s.wait) pbs.push("fab5 : un vrai nom déjà présenté est présenté une 2e fois (« " + s.wait + " »)"); await look("fab5-de-trop"); if (s.fab.par || s.falls !== f0 || !/^\([A-Z]{2}\) \/\/ \([A-Z]{2}\) NE SERT PAS ICI : LES 2 ANGLES ONT LE MÊME SOMMET\.$/.test(s.msg || "") || s.fab.step !== 3) pbs.push("fab5 : un // de trop s'enlève, sans compter (« " + s.msg + " »)"); }
      else { s = await couple(Bq.rel); if (s.fab.step !== 3 || s.falls) pbs.push("fab5 : avec le // déjà dit, le bon couple mène droit au DONC"); } }
    await nombre(s.fab.val); await fini(s, "fab5", [/^L'AUTRE NOMBRE MARCHAIT AUSSI\. UNE PREUVE PEUT PASSER PAR 2 CHEMINS\.$/]);
    /* ---------- fab6 : 2 nombres, un seul va droit au rider ; l'aide donne l'étape où l'on est ---------- */
    await lire(/^ENCORE 2 NOMBRES\. UN SEUL VA DROIT AU RIDER\.$/, "fab6-histoire", true); s = await moment("fab6"); figure(s, "fab6"); await look("fab6");
    { const bon = s.fab.gs.find(q => q.rel), leurre = s.fab.gs.find(q => !q.rel); if (s.fab.gs.length !== 2 || !bon || !leurre) pbs.push("fab6 : 2 nombres, dont un sans couple direct (" + JSON.stringify(s.fab.gs) + ")"); if (leurre && vrai(s, leurre.key, s.fab.x)) pbs.push("fab6 : le 2e nombre forme un couple avec le rider : ce n'est pas un leurre");
      if (leurre && bon && leurre.deg === bon.deg) pbs.push("fab6 : les 2 nombres devraient être différents");
      s = await sec(leurre.key); await look("fab6-pas-direct"); if (!/^DE \^[A-Z]{3} À \^[A-Z]{3} : PAS DE COUPLE DIRECT\. PRENDS L'AUTRE NOMBRE\.$/.test(s.msg || "") || s.falls !== 1 || s.fab.g) pbs.push("fab6 : le nombre sans couple direct doit dire pourquoi (« " + s.msg + " »)");
      await sec(leurre.key); s = await sec(leurre.key); await look("fab6-donne-indice"); if (s.given !== true || s.fab.gv !== "g" || !new RegExp("^PAS GRAVE\\. TOUCHE LE " + bon.deg + "°\\.$").test(s.msg || "")) pbs.push("fab6 : au 3e raté, le bon nombre est montré (« " + s.msg + " »)");
      s = await sec(leurre.key); if (s.fab.g) pbs.push("fab6 : une fois le bon nombre montré, l'autre ne se prend plus"); s = await sec(bon.key); if (s.fab.g !== bon.key || s.given) pbs.push("fab6 : le bon nombre touché, l'aide s'arrête");
      const faux = s.fab.opts.find(o => o !== bon.rel); s = await couple(faux); await look("fab6-donne-couple"); if (s.given !== true || s.fab.gv !== "c" || !/^PAS GRAVE\. ILS SONT CORRESPONDANTS\.$/.test(s.msg || "")) pbs.push("fab6 : après 3 ratés, un mauvais couple reçoit le bon (« " + s.msg + " »)");
      { const reste2 = s.fab.opts.find(o => o !== bon.rel && o !== faux); await tap("r:c" + s.fab.opts.indexOf(reste2)); s = await rs(); if (s.fab.c || s.falls !== 4) pbs.push("fab6 : une fois le couple donné, un autre bouton ne répond plus"); }
      s = await couple(bon.rel); if (!s.fab.need || s.fab.gv !== "par") pbs.push("fab6 : sans le //, l'indice qui manque est demandé, puis donné"); s = await rose(); await nombre(s.fab.val); }
    await fini(s, "fab6", [/^L'AUTRE NOMBRE MÈNE AUSSI AU RIDER, MAIS EN 2 COUPLES\. C'EST LA SUITE\.$/]);
    await moment(/^fmix/); g = await st(); if (!g.rd.fb) pbs.push("après le 6e moment, la preuve à fabriquer doit être notée vue (sauvegarde)");
    /* ---------- le mélange : 3 preuves sur des figures au hasard, du premier coup (la 3e au clavier) ---------- */
    for (let i = 0; i < 3; i++) { s = await moment(/^fmix/); if (s.kind !== "fab") pbs.push("mélange : ce sont des preuves à fabriquer"); await juste("melange-" + (i + 1), true, i === 2); } if (presentes !== 4) pbs.push("mélange : aucun vrai nom ne doit être présenté une 2e fois (" + presentes + " présentations)");
    await until(x => x.radio && x.radio.mode === "end", "la fin"); await wt(1500); await look("fin"); if (!(await txt(/TU SAIS ÉCRIRE UNE PREUVE/))) pbs.push("fin : ce qui est acquis n'est pas dit"); await tap("again"); await until(x => x.ph === "city", "retour à la ville"); await p.waitForTimeout(140);
    if (await txt(/ÉCRIS LA PREUVE/)) pbs.push("ville : « ÉCRIS LA PREUVE » est encore annoncé après"); await look("ville-apres");
    /* ---------- avant ce chapitre, la piste libre ne demande pas de preuve à fabriquer ---------- */
    await p.evaluate(c => localStorage.setItem("angles-180-debut", c), JSON.stringify(cartes({ dv: true }, SU))); await p.reload(); await p.waitForTimeout(400); await ouvrir(); await p.evaluate(() => api.press("gradio")); s = await ur(q => q.mode === "pick", "la piste libre avant");   /* (ce joueur-là sait déjà les 4 vrais noms par les plans : rien ne lui est présenté) */ if (s.run !== "encore") pbs.push("piste libre : avant le chapitre, on rejoue librement (" + s.run + ")");
    for (let i = 0; i < s.n; i++) { s = await ur(q => q.mode === "pick" && !q.lock && !q.wait && q.k === i, "le moment " + (i + 1) + " d'avant"); await wt(250); s = await rs(); if (s.kind === "fab") pbs.push("piste libre : une preuve à fabriquer est demandée avant son chapitre"); if (s.ni) pbs.push("piste libre : un vrai nom déjà su par les plans est présenté"); if ((s.kind === "trou" || s.kind === "ptrou") && !(s.cap || "").includes(" " + VRAI[s.rel] + ".")) pbs.push("piste libre : la preuve à trou doit porter le vrai nom (« " + s.cap + " »)"); await ancien(s, "avant-" + (i + 1)); }
    await until(x => x.radio && x.radio.mode === "end", "la fin de la piste libre d'avant"); await wt(1400); await tap("again"); await until(x => x.ph === "city", "retour à la ville"); await p.waitForTimeout(140); if (!(await txt(/LA SUITE : ÉCRIS LA PREUVE/))) pbs.push("ville : la suite doit rester annoncée tant que le chapitre n'est pas fait");
    /* ---------- après : la piste libre mêle les preuves à fabriquer aux autres gestes (un joueur qui n'a vu aucun vrai nom : chacun est présenté une fois, là où il sert) ---------- */
    await p.evaluate(c => localStorage.setItem("angles-180-debut", c), JSON.stringify(cartes({ dv: true, fb: true }))); await p.reload(); await p.waitForTimeout(400); await ouvrir(); presentes = 0; niveaux = {};
    const vus = {}; let lum0 = (await p.evaluate(() => JSON.parse(localStorage.getItem("angles-180-debut")).lum)) || 0;
    for (let tour = 0; tour < 3; tour++) {
      await p.evaluate(() => api.press("gradio")); s = await ur(q => q.run === "encore" && q.mode === "pick", "la piste libre");
      for (let i = 0; i < s.n; i++) { s = await arrivee(i, "libre-" + tour); vus[s.kind] = (vus[s.kind] || 0) + 1;
        if (s.kind === "fab") { await juste("libre-" + tour + "-" + (i + 1), tour === 0, false); }
        else await ancien(s, "libre-" + tour + "-" + (i + 1)); }
      await until(x => x.radio && x.radio.mode === "end", "la fin de la piste libre"); await wt(1400); if (tour === 0) await look("libre-fin"); await tap("again"); await until(x => x.ph === "city", "retour à la ville"); await p.waitForTimeout(140);
    }
    if (!vus.fab || !(vus.lire || vus.ecrire || vus.trou || vus.rail || vus.para || vus.ptrou)) pbs.push("piste libre : les preuves à fabriquer et les autres gestes doivent se mêler (" + JSON.stringify(vus) + ")");
    { const lum = (await p.evaluate(() => JSON.parse(localStorage.getItem("angles-180-debut")).lum)) || 0; if (lum <= lum0) pbs.push("piste libre : une preuve du premier coup doit allumer une lumière (" + lum0 + " → " + lum + ")"); }
    console.log("piste libre, gestes joués : " + JSON.stringify(vus) + " ; vrais noms présentés : " + presentes + " ; boutons vus par niveau : " + JSON.stringify(niveaux));
    if (presentes < 1 || presentes > 4) pbs.push("piste libre : chaque vrai nom est présenté une fois au plus (" + presentes + ")"); { const nv = (await p.evaluate(() => JSON.parse(localStorage.getItem("angles-180-debut")).pl.nv)) || {}; if (Object.values(nv).filter(v => v >= 1).length < presentes) pbs.push("piste libre : les noms présentés doivent rester notés (" + JSON.stringify(nv) + ")"); }
    /* ---------- 3 réussites du premier coup depuis la présentation : le bouton porte le vrai nom seul ---------- */
    await p.evaluate(() => { const o = JSON.parse(localStorage.getItem("angles-180-debut")); o.pl.nv = { face: 4, line: 4, corr: 4, zed: 4 }; localStorage.setItem("angles-180-debut", JSON.stringify(o)); }); await p.reload(); await p.waitForTimeout(400); await ouvrir(); niveaux = {}; presentes = 0;
    await p.evaluate(() => api.press("gradio")); s = await ur(q => q.run === "encore" && q.mode === "pick", "la piste libre, noms sus");
    for (let i = 0; i < s.n; i++) { s = await arrivee(i, "su"); if (s.kind === "fab") await juste("su-" + (i + 1), true, false); else await ancien(s, "su-" + (i + 1)); }
    if (presentes || niveaux[0] || niveaux[1] || !niveaux[2]) pbs.push("noms sus : les boutons portent le vrai nom seul, et rien n'est présenté (" + JSON.stringify(niveaux) + ", " + presentes + " présentations)");
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "FABRIQUE : À REVOIR\n- " + pbs.join("\n- ") : "FABRIQUE : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
