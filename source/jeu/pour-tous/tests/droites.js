/* Le robot des DROITES (le nom d'un rail et le signe //, début 0.18, 20 décembre 2026) : la suite de la radio, après la carte LE NOM.
   Il joue en débutant, se trompe exprès, puis rejoue la piste libre où les 3 nouveaux gestes se mêlent aux anciens.
   Ce qu'il vérifie en plus des contrôles communs (textes, boutons, garde-fou) :
   - rien n'est récité : les parenthèses ne sont à l'écran qu'après le 1er rail que le joueur a montré lui-même ; le signe // qu'après ses 2 rails roses ;
   - les phrases attendent le joueur ; chaque mauvais essai dit son pourquoi (pas de rail, un autre rail, pas rose, déjà dit, il coupe les 2) ;
   - essayer (le 1er rail) n'est jamais compté ; l'aide vient par marches (le pourquoi, le rail qui bat, la réponse au 3e raté) ;
   - un rail à 4 points accepte tous ses noms ; un rail allumé va d'un bord à l'autre ;
   - 2 rails dits parallèles le sont vraiment à l'écran, et sont roses ; la preuve garde la forme du cahier (ON SAIT … ET (AB) // (CD) / le couple / DONC) ;
   - une fois les droites vues, la ville n'annonce plus cette suite et la piste libre mêle les gestes.
   NODE_PATH=… node pour-tous/tests/droites.js <dossier> [414|320|896couche|360|1280|568couche|393] [vite] */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-droites", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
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
  const cartes = (plus, nm) => { const d = new Date(), t = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(), c = () => ({ day: t, ok: false }); return { cmd: true, card: c(), card2: c(), card3: c(), cases: 3, c2: 3, c3: 3, b1: 9, b2: 8, m4: { vu: true, hello: true, c: 3, card: c() }, pl: { vu: true, hello: true, c: 3, card: c(), pvu: true, pc: 3, pv: true, jv: true, zv: true, jhello: true, jc: 3, jcard: c(), nm: nm || { line: 6, face: 6, corr: 6, zed: 6 } }, rd: { vu: true, hello: true, c: 3, card: c(), b: 6, ...plus } }; };   /* (nm : les vrais noms déjà sus dans les plans ; l'histoire se joue avec CORRESPONDANTS et ALTERNES-INTERNES jamais vus) */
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
  const PREUVE = /^ON SAIT : \^([A-Z]{3}) = (\d+)° ET \(([A-Z]{2})\) \/\/ (\?|\(([A-Z]{2})\))\. ¶ \^([A-Z]{3}) ET \^([A-Z]{3}) (SONT CORRESPONDANTS|SONT ALTERNES-INTERNES)\. ¶ DONC \^([A-Z]{3}) = (\d+)°\.$/;
  const preuve = (s, t, nm, finie) => {   // la preuve écrite : la forme du cahier, les bons angles, la bonne droite, 2 droites vraiment parallèles
    const f = (t || "").match(PREUVE); if (!f) return pbs.push(nm + " : la preuve n'a pas la forme du cahier (« " + t + " »)");
    if (f[1] !== s.g.nm && f[1] !== [...s.g.nm].reverse().join("")) pbs.push(nm + " : ON SAIT ne nomme pas l'angle au nombre (« " + t + " »)"); if (+f[2] !== s.g.deg || f[2] !== f[10]) pbs.push(nm + " : le nombre n'est pas le même au début et à la fin (« " + t + " »)");
    if (f[6] !== f[1] || f[7] !== f[9] || f[7] !== s.x.nm) pbs.push(nm + " : le couple ou le DONC ne nomment pas les 2 angles de la figure (« " + t + " »)");
    if (!s.rails[s.gi].includes(f[3][0]) || !s.rails[s.gi].includes(f[3][1]) || !s.par.includes(s.gi)) pbs.push(nm + " : la droite écrite n'est pas un rail rose (« " + t + " »)");
    if (![...f[3]].some(L => f[1].includes(L))) pbs.push(nm + " : la droite écrite ne porte aucun point de l'angle connu (« " + t + " »)");
    if (finie ? !f[5] : f[4] !== "?") pbs.push(nm + " : " + (finie ? "la preuve finie doit écrire la 2e droite" : "avant la réponse, la 2e droite doit être un « ? »") + " (« " + t + " »)");
    if (f[5] && !paralleles(s, f[3], f[5])) pbs.push(nm + " : les 2 droites écrites ne sont pas parallèles à l'écran (« " + t + " »)");
    if ((s.rel === "corr") !== /CORRESPONDANTS/.test(f[8])) pbs.push(nm + " : le couple écrit n'est pas celui de la figure (" + s.rel + " : « " + f[8] + " »)");
  };
  const passe = async (s, nm) => until(x => !x.radio || x.radio.k !== s.k || x.radio.mode === "end", "passer " + nm);
  const juste = async (nm, photo) => {   // un moment des droites réussi du premier coup (au hasard parmi les noms justes)
    let s = await rs(); figure(s, nm); if (photo) await look(nm);
    if (s.need !== (s.kind === "para" ? 4 : 2)) pbs.push(nm + " : le nombre de cases n'est pas le bon (" + s.need + ")");
    if (s.kind === "ptrou" && !s.msg) preuve(s, s.cap, nm, false);
    const n = s.kind === "para" ? (Math.random() < 0.5 ? pair(s, s.par[0], true) + pair(s, s.par[1], true) : pair(s, s.par[1], true) + pair(s, s.par[0], true)) : pair(s, s.rtgt[0], true);
    await nomme(n); const q = await ur(x => x.mode === "lit" || x.mode === "end" || x.k !== s.k, "réussir " + nm);
    if (q.k === s.k && q.mode === "lit") { if (!q.litR || q.litR.slice().sort().join() !== s.rtgt.slice().sort().join()) pbs.push(nm + " : le rail allumé n'est pas celui qu'on a dit"); if (s.kind === "ptrou") { if (!q.wait) pbs.push(nm + " : la preuve finie doit rester à l'écran"); else preuve(q, q.wait, nm + "-fini", true); } if (q.wait) { await wt(450); if (photo) await look(nm + "-fini"); await tap("r:go"); } }
    return passe(s, nm);
  };
  const rate = async (n, re, nm, compte = true) => { const s0 = await rs(); const s = await nomme(n); await wt(250); await look(nm); if (s.k !== s0.k || s.mode !== "pick") pbs.push(nm + " : un mauvais essai fait passer"); if (!re.test(s.msg || "")) pbs.push(nm + " : le pourquoi attendu n'est pas dit (« " + s.msg + " »)"); if (compte ? s.falls !== s0.falls + 1 : s.falls !== s0.falls) pbs.push(nm + " : le raté est mal compté (" + s0.falls + " → " + s.falls + ")"); return s; };
  try {
    /* ---------- sans la carte LE NOM : cette suite n'est pas annoncée ---------- */
    await p.goto(URL0); await p.evaluate(c => { const o = JSON.parse(c); delete o.rd; localStorage.setItem("angles-180-debut", JSON.stringify(o)); }, JSON.stringify(cartes()));
    await p.reload(); await p.waitForTimeout(400); await ouvrir(); if (await txt(/LE NOM DES RAILS/)) pbs.push("ville : « LE NOM DES RAILS » est annoncé avant la carte LE NOM");
    /* ---------- la ville annonce la suite ---------- */
    await p.evaluate(c => localStorage.setItem("angles-180-debut", c), JSON.stringify(cartes(undefined, { line: 6, face: 6 }))); await p.reload(); await p.waitForTimeout(400); await ouvrir(); await look("ville-la-suite");
    if (!(await txt(/LA SUITE : LE NOM DES RAILS/))) pbs.push("ville : « LA SUITE : LE NOM DES RAILS » n'est pas annoncé"); if (!(await txt(/^CONTINUER$/))) pbs.push("ville : le gros bouton devrait dire CONTINUER");
    await tap("start"); await lire(/LES RAILS AUSSI ONT UN NOM/, "histoire", true); let g = await st(); if (g.ph !== "radio" || g.radio.run !== "droites") pbs.push("ville : CONTINUER ne mène pas aux droites");
    if (g.known.includes("parenth") || g.known.includes("parsign")) pbs.push("début : ni les parenthèses ni le signe // ne sont présentés avant le geste");
    /* ---------- le 1er rail : on essaie, rien n'est compté ---------- */
    let s = await moment("rail1"); figure(s, "rail1"); await look("rail1"); if (!/TOUCHE 2 POINTS DU MÊME RAIL/.test(s.cap || "")) pbs.push("rail1 : la consigne manque (« " + s.cap + " »)"); if (!s.free || s.need !== 2) pbs.push("rail1 : on doit pouvoir choisir son rail, 2 cases");
    if (await txt(/^[()]$/)) pbs.push("rail1 : des parenthèses sont à l'écran avant d'être présentées");
    { const h = horsRail(s); await rate(h, new RegExp("^PAS DE RAIL DE " + h[0] + " À " + h[1] + "\\.$"), "rail1-pas-de-rail", false); await reste("radioMsg", 6, "rail1 (le pourquoi)"); await nomme(h); await nomme(h); s = await rs(); if (!/ESSAIE [A-Z], PUIS [A-Z]\.$/.test(s.msg || "")) pbs.push("rail1 : au 3e essai sans rail, le jeu doit proposer 2 points (« " + s.msg + " »)"); await look("rail1-essaie"); }
    await point("A"); s = await rs(); if (s.nm !== "A") pbs.push("rail1 : la lettre touchée ne s'écrit pas"); if (!(await has("r:del"))) pbs.push("rail1 : pas de bouton EFFACE après une lettre"); await tap("r:del"); s = await rs(); if (s.nm) pbs.push("rail1 : EFFACE n'efface pas");
    await nomme("AG"); s = await ur(q => q.mode === "lit", "le rail allumé"); if (!s.litR || s.litR.length !== 1 || !s.rails[s.litR[0]].includes("A") || !s.rails[s.litR[0]].includes("G")) pbs.push("rail1 : le rail de A et G doit s'allumer");
    await lire(/^A ET G : LE RAIL QUI PASSE PAR CES 2 POINTS\.$/, "rail1-allume", true); g = await st(); if (!g.known.includes("parenth")) pbs.push("rail1 : les parenthèses doivent être présentées quand le rail s'allume");
    await lire(/^ON L'ÉCRIT \(AG\)\. LES PARENTHÈSES DISENT : LE RAIL EN ENTIER\. IL CONTINUE DES 2 CÔTÉS\.$/, "rail1-parentheses", true);
    /* ---------- un rider sur un rail : dire lequel ; les 3 marches de l'aide ---------- */
    s = await moment("rail2"); await look("rail2"); if (!/UN RIDER ROULE SUR UN RAIL\. DIS LEQUEL : TOUCHE 2 DE SES POINTS\./.test(s.cap || "")) pbs.push("rail2 : la consigne manque (« " + s.cap + " »)"); if (s.free) pbs.push("rail2 : ici le rail est demandé");
    { const autre = s.rails.findIndex((r, i) => i !== s.rtgt[0]), n = pair(s, autre); await rate(n, new RegExp("^\\(" + n + "\\), C'EST UN AUTRE RAIL\\. LE RIDER N'EST PAS DESSUS\\.$"), "rail2-autre-rail"); await reste("radioMsg", 6, "rail2 (le pourquoi)"); }
    s = await rs(); if (s.help) pbs.push("rail2 : pas d'aide dessinée dès le 1er raté"); { const h = horsRail(s); await rate(h, /^PAS DE RAIL DE [A-Z] À [A-Z]\.$/, "rail2-pas-de-rail"); } s = await rs(); if (!s.help) pbs.push("rail2 : au 2e raté, le rail du rider doit battre");
    { const autre = s.rails.findIndex((r, i) => i !== s.rtgt[0]); await nomme(pair(s, autre)); await wt(250); s = await rs(); await look("rail2-donne"); if (typeof s.given !== "string") pbs.push("rail2 : au 3e raté, la réponse doit être donnée"); if (!/^PAS GRAVE\. TOUCHE [A-Z], PUIS [A-Z]\.$/.test(s.msg || "")) pbs.push("rail2 : la réponse donnée doit dire quoi toucher (« " + s.msg + " »)");
      const d = String(s.given); await point(Object.keys(s.pts).find(L => L !== d[0])); s = await rs(); if (s.nm) pbs.push("rail2 : une fois la réponse donnée, un autre point ne doit pas s'écrire"); await nomme(d); }
    await lire(/^UN RAIL QUI NE S'ARRÊTE PAS, ON L'APPELLE UNE DROITE : LA DROITE \([A-Z]{2}\)\.$/, "rail2-droite", true);
    /* ---------- un rail à 4 points : plusieurs noms ---------- */
    s = await moment("rail3"); await look("rail3"); if (s.rails[s.rtgt[0]].length !== 4) pbs.push("rail3 : le rider doit rouler sur le rail à 4 points"); { const r = s.rails[s.rtgt[0]]; await nomme(r[1] + r[2]); }
    await lire(/^\([A-Z]{2}\), \([A-Z]{2}\), \([A-Z]{2}\) : LA MÊME DROITE\. 2 DE SES POINTS SUFFISENT\.$/, "rail3-plusieurs-noms", true);
    /* ---------- les 2 rails roses : le signe // naît entre les 2 noms ---------- */
    await lire(/^LES 2 RAILS ROSES NE SE CROISENT JAMAIS : ILS SONT PARALLÈLES\.$/, "para1-histoire", true); s = await moment("para1"); await look("para1"); g = await st(); if (g.known.includes("parsign")) pbs.push("para1 : le signe // est présenté avant que le joueur ait dit les 2 rails");
    if (await txt(/^\/\/$/)) pbs.push("para1 : le signe // est à l'écran avant d'être présenté"); if (!/DIS LES 2 RAILS PARALLÈLES : 2 POINTS DE L'UN, PUIS 2 POINTS DE L'AUTRE\./.test(s.cap || "")) pbs.push("para1 : la consigne manque (« " + s.cap + " »)"); if (s.need !== 4) pbs.push("para1 : il faut 4 cases");
    { const gris = s.rails.findIndex((r, i) => !s.par.includes(i)), n = pair(s, gris); await rate(n, new RegExp("^\\(" + n + "\\) N'EST PAS UN DES 2 RAILS PARALLÈLES\\.$"), "para1-pas-rose"); }
    { const r1 = pair(s, s.par[0]), r2 = pair(s, s.par[1]), milieu = s.rails[s.par[0]][1]; await nomme(r1); s = await rs(); if (s.nm !== r1 || s.mode !== "pick") pbs.push("para1 : le 1er rail rose doit rester écrit en attendant le 2e"); await look("para1-un-rail");
      await point(milieu); s = await rs(); if (s.nm !== r1 || !new RegExp("^\\(" + r1 + "\\) EST DIT\\. TOUCHE 2 POINTS DE L'AUTRE RAIL PARALLÈLE\\.$").test(s.msg || "")) pbs.push("para1 : un point du rail déjà dit doit recevoir une réponse (« " + s.msg + " », écrit " + s.nm + ")"); await look("para1-deja-dit");
      const gris = s.rails.findIndex((r, i) => !s.par.includes(i)), n = pair(s, gris); await nomme(n); await wt(200); s = await rs(); await look("para1-2e-pas-rose"); if (s.nm !== r1 || !/N'EST PAS UN DES 2 RAILS PARALLÈLES/.test(s.msg || "")) pbs.push("para1 : après un 2e rail raté, le 1er doit rester écrit, avec le pourquoi (« " + s.msg + " », écrit " + s.nm + ")");
      await nomme(r2); }
    s = await ur(q => q.mode === "lit" && q.id === "para1", "les 2 rails roses allumés"); if (!s.litR || s.litR.length !== 2) pbs.push("para1 : les 2 rails roses doivent s'allumer");
    await lire(/^ENTRE LES 2 NOMS, ON ÉCRIT \/\/ : 2 TRAITS QUI NE SE CROISENT PAS, COMME CES RAILS\.$/, "para1-signe", true); g = await st(); if (!g.known.includes("parsign")) pbs.push("para1 : le signe // doit être présenté à ce moment-là");
    { const w = await lire(/^\([A-Z]{2}\) \/\/ \([A-Z]{2}\) SE LIT : \([A-Z]{2}\) EST PARALLÈLE À \([A-Z]{2}\)\.$/, "para1-se-lit", true), f = w.wait.match(/^\(([A-Z]{2})\) \/\/ \(([A-Z]{2})\) SE LIT : \(([A-Z]{2})\) EST PARALLÈLE À \(([A-Z]{2})\)\.$/); if (f[1] !== f[3] || f[2] !== f[4]) pbs.push("para1 : la phrase « se lit » ne reprend pas les 2 mêmes noms (« " + w.wait + " »)"); if (!paralleles(w, f[1], f[2])) pbs.push("para1 : les 2 droites dites parallèles ne le sont pas à l'écran"); }
    /* ---------- la preuve du cahier, avec une droite qui manque ---------- */
    /* 0.20 : la preuve est déjà écrite, avec le vrai nom du couple ; ce joueur ne l'a jamais vu : une phrase le présente juste avant, et attend */
    await lire(/^UNE PREUVE DU CAHIER, AVEC DES PARALLÈLES\.$/, "ptrou1-histoire"); s = await rs(); if (s.nv.corr || !s.ni) pbs.push("ptrou1 : CORRESPONDANTS doit être présenté avant la preuve, et noté vu seulement après sa phrase (" + JSON.stringify(s.nv) + ")");
    await lire(/^L'ANGLE GLISSE LE LONG DU 3e RAIL : IL SE POSE SUR L'AUTRE, PILE\.$/, "ptrou1-le-geste", true); await lire(/^À LA MÊME PLACE, D'UN CROISEMENT À L'AUTRE\. ON ÉCRIT : CORRESPONDANTS\.$/, "ptrou1-le-vrai-nom", true); await lire(/^IL Y MANQUE UNE DROITE\. TROUVE-LA\.$/, "ptrou1-manque", true);
    s = await moment("ptrou1"); await look("ptrou1"); preuve(s, s.cap, "ptrou1", false); if (s.nv.corr !== 1) pbs.push("ptrou1 : CORRESPONDANTS doit être noté vu (" + JSON.stringify(s.nv) + ")"); if (s.rel !== "corr") pbs.push("ptrou1 : la 1re preuve est celle des angles à la même place");
    { const n = pair(s, s.gi); await rate(n, new RegExp("^\\(" + n + "\\) EST DÉJÀ ÉCRIT\\. CHERCHE L'AUTRE RAIL PARALLÈLE\\.$"), "ptrou1-deja-ecrit"); const gris = s.rails.findIndex((r, i) => !s.par.includes(i)), m = pair(s, gris); await rate(m, new RegExp("^\\(" + m + "\\) COUPE LES 2 RAILS PARALLÈLES\\. IL N'EST PARALLÈLE À AUCUN\\.$"), "ptrou1-coupe"); s = await rs(); if (!s.help) pbs.push("ptrou1 : au 2e raté, le rail cherché doit battre"); await look("ptrou1-aide"); }
    await juste("ptrou1-juste", true); await lire(/^LES 2 ANGLES DU Z\. DANS UN CAHIER, ON ÉCRIT : ALTERNES-INTERNES\.$/, "ptrou2-le-vrai-nom", true); await lire(/^INTERNES : LES 2 ANGLES SONT ENTRE LES 2 RAILS PARALLÈLES\.$/, "ptrou2-internes", true); await lire(/^ALTERNES : UN ANGLE DE CHAQUE CÔTÉ DU 3e RAIL\.$/, "ptrou2-alternes", true); await lire(/^LE Z SE VOIT DANS LES 2 SENS : 2 AUTRES ANGLES ALTERNES-INTERNES\.$/, "ptrou2-l-autre-sens", true);
    s = await moment("ptrou2"); if (s.nv.zed !== 1) pbs.push("ptrou2 : ALTERNES-INTERNES doit être noté vu (" + JSON.stringify(s.nv) + ")"); if (s.rel !== "zed") pbs.push("ptrou2 : la 2e preuve est celle du Z"); if (s.dv) pbs.push("les droites ne sont « vues » qu'après la 2e preuve"); await juste("ptrou2", true);
    g = await st(); if (!g.rd.dv) pbs.push("après la 2e preuve, les droites doivent être notées vues (sauvegarde)");
    /* ---------- le mélange : les 3 gestes sur des figures au hasard ---------- */
    for (let i = 0; i < 3; i++) { s = await moment(/^dmix/); if (s.ni) pbs.push("mélange : un vrai nom déjà présenté est présenté une 2e fois"); await juste("melange-" + (i + 1) + "-" + s.kind, true); }
    await until(x => x.radio && x.radio.mode === "end", "la fin des droites"); await wt(1500); await look("fin"); if (!(await txt(/TU SAIS ÉCRIRE/))) pbs.push("fin : ce qui est acquis n'est pas dit"); await tap("again"); await until(x => x.ph === "city", "retour à la ville"); await p.waitForTimeout(140);
    if (await txt(/LE NOM DES RAILS/)) pbs.push("ville : « LE NOM DES RAILS » est encore annoncé après"); await look("ville-apres");
    /* ---------- avant d'avoir vu les droites, la piste libre de la radio ne les demande pas ---------- */
    await p.evaluate(c => localStorage.setItem("angles-180-debut", c), JSON.stringify(cartes())); await p.reload(); await p.waitForTimeout(400); await ouvrir(); await p.evaluate(() => api.press("gradio")); s = await ur(q => q.mode === "pick", "la piste libre avant les droites"); if (s.run !== "encore") pbs.push("piste libre : avant les droites, on rejoue librement (pas le chapitre : « " + s.run + " »)");
    for (let i = 0; i < s.n; i++) { s = await ur(q => q.mode === "pick" && !q.lock && !q.wait && q.k === i, "le moment " + (i + 1) + " d'avant les droites"); await wt(250); s = await rs(); if (s.kind === "rail" || s.kind === "para" || s.kind === "ptrou") pbs.push("piste libre : un geste des droites est demandé avant le chapitre"); if (s.kind === "lire") { const q = s.secs.find(x => x.key === s.tgt[0]); await p.mouse.click(q.x, q.y); } else await nomme(s.oks[0]); const q = await ur(x => x.mode === "lit" || x.mode === "end" || x.k !== s.k, "réussir un ancien geste"); if (q.k === s.k && q.mode === "lit" && q.wait) { await wt(450); await tap("r:go"); } await passe(s, "ancien geste"); }
    await until(x => x.radio && x.radio.mode === "end", "la fin de la piste libre d'avant"); await wt(1400); await tap("again"); await until(x => x.ph === "city", "retour à la ville"); await p.waitForTimeout(140); if (!(await txt(/LA SUITE : LE NOM DES RAILS/))) pbs.push("ville : la suite doit rester annoncée tant que les droites ne sont pas vues");
    await p.evaluate(c => localStorage.setItem("angles-180-debut", c), JSON.stringify(cartes({ dv: true }))); await p.reload(); await p.waitForTimeout(400); await ouvrir();
    /* ---------- la piste libre : les nouveaux gestes se mêlent aux anciens ---------- */
    const vus = {};
    for (let tour = 0; tour < 3; tour++) {
      await p.evaluate(() => api.press("gradio")); s = await ur(q => q.run === "encore" && q.mode === "pick", "la piste libre de la radio"); if (!(await st()).known.includes("parsign")) pbs.push("piste libre : le signe // doit être connu d'entrée");
      for (let i = 0; i < s.n; i++) { s = await ur(q => q.mode === "pick" && !q.lock && !q.wait && q.k === i, "le moment " + (i + 1) + " de la piste libre"); await wt(250); s = await rs(); vus[s.kind] = (vus[s.kind] || 0) + 1;
        if (s.kind === "rail" || s.kind === "para" || s.kind === "ptrou") await juste("libre-" + tour + "-" + (i + 1) + "-" + s.kind, tour === 0);
        else { if (s.kind === "lire") { const q = s.secs.find(x => x.key === s.tgt[0]); await p.mouse.click(q.x, q.y); } else await nomme(s.oks[0]); const q = await ur(x => x.mode === "lit" || x.mode === "end" || x.k !== s.k, "réussir un ancien geste"); if (q.k === s.k && q.mode === "lit" && q.wait) { await wt(450); await tap("r:go"); } await passe(s, "ancien geste"); } }
      await until(x => x.radio && x.radio.mode === "end", "la fin de la piste libre"); await wt(1400); await tap("again"); await until(x => x.ph === "city", "retour à la ville"); await p.waitForTimeout(140);
    }
    if (!(vus.rail || vus.para || vus.ptrou) || !(vus.lire || vus.ecrire || vus.trou)) pbs.push("piste libre : les nouveaux gestes et les anciens doivent se mêler (" + JSON.stringify(vus) + ")");
    console.log("piste libre, gestes joués : " + JSON.stringify(vus));
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "DROITES : À REVOIR\n- " + pbs.join("\n- ") : "DROITES : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
