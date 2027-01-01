/* Le robot des SIGNES DU CAHIER (∈, ∉, ≠ ; début 0.38, 30 décembre 2026) : la radio, après « les mots du cahier ».
   Il joue en débutant, se trompe exprès à chaque moment, puis vérifie la ville, le tableau des étapes et l'antisèche.
   Ce qu'il vérifie en plus des contrôles communs (textes, boutons, garde-fou) :
   - aucun signe n'est à l'écran avant d'avoir été présenté : ∈ après le 1er point que le joueur a touché, ∉ après le 1er point « pas sur la droite », ≠ après le 1er angle « pas la même mesure » ;
   - chaque phrase attend le joueur ; chaque mauvais essai dit son pourquoi ; au 2e raté la droite dont on parle bat ; au 3e la réponse est donnée ;
   - un point se touche ou se tape au clavier ; au croisement, 2 droites sont justes pour « S ∈ ( ? ? ) » ;
   - « ≠ » : l'angle opposé par le sommet, le correspondant (rails parallèles) et l'angle lui-même sont refusés, chacun avec sa raison ;
   - le dernier moment relie le signe à ce qu'il sert : correspondants, pas la même mesure, donc pas parallèles ;
   - 150 tirages au hasard de chaque sorte : toujours une bonne réponse, toujours un piège ;
   - la ville annonce l'étape et y mène, le tableau a sa ligne 21, l'antisèche a sa page.
   NODE_PATH=… node pour-tous/tests/signes.js <dossier> [414|320|896couche|360|1280|568couche|393] [vite] */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-signes", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
const file = process.env.FICHIER ? path.resolve(process.env.FICHIER) : path.resolve(__dirname, "..", "debut-180.html");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] } });
  const errs = [], pbs = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const T = commun({ p, out, VP, pbs, vite }), { st, wt, look, until, tap, has, reste } = T;
  const URL0 = "file:///" + file.replace(/\\/g, "/") + (vite ? "?vite" : "");
  const pause = ms => p.waitForTimeout(ms), rs = async () => (await st()).radio, ur = (f, why) => until(s => s.radio && f(s.radio), why).then(s => s.radio);
  const textes = () => p.evaluate(() => api.txt().map(t => t.s)), tab = () => p.evaluate(() => api.tab()), menu = () => p.evaluate(() => api.menu()), etat = () => p.evaluate(() => RADIO.etat());
  const signes = async () => ((await textes()).join(" ").match(/[∈∉≠]/g) || []).filter((x, i, a) => a.indexOf(x) === i).sort().join("");
  const moment = async (id, photo = true) => { const s = await ur(q => q.id === id && q.mode === "pick" && !q.lock && !q.wait, "arriver au moment " + id); await wt(400); if (photo) await look(id); return rs(); };
  const lire = async (re, nm, garde) => { const s = await ur(q => q.wait && re.test(q.wait), "la phrase " + nm + " (" + re + ")"); await wt(500); await look(nm); if (garde) await reste("radioWait", 8, nm); await tap("r:go"); return s; };
  const point = async L => { const s = await rs(), q = s.pts[L]; if (!q) throw new Error("pas de point " + L); await p.mouse.click(q[0], q[1]); await pause(60); };
  const nomme = async n => { for (const L of n) await point(L); await pause(60); await ur(x => x.mode !== "fly", "la route « " + n + " » arrive"); await pause(60); return rs(); };
  const figure = (s, nm) => { const P = Object.entries(s.pts); for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const d = Math.hypot(P[i][1][0] - P[j][1][0], P[i][1][1] - P[j][1][1]); if (d < 44) pbs.push(nm + " : les points " + P[i][0] + " et " + P[j][0] + " sont trop près pour le doigt (" + Math.round(d) + " px)"); }
    P.forEach(([L, q]) => { if (q[0] < 12 || q[0] > VP[0] - 12 || q[1] < 56 || q[1] > VP[1] - 12) pbs.push(nm + " : le point " + L + " sort de l'écran"); }); };
  const pret = async (id, kind, cap, sg) => { const s = await moment(id); figure(s, id); if (s.run !== "sig") pbs.push(id + " : l'histoire attendue est « sig » (" + s.run + ")"); if (s.kind !== kind) pbs.push(id + " : la sorte attendue est « " + kind + " » (" + s.kind + ")");
    if (s.cap !== cap) pbs.push(id + " : la consigne (« " + s.cap + " », attendu « " + cap + " »)"); const g = await signes(); if (g !== sg) pbs.push(id + " : les signes à l'écran devraient être « " + sg + " » (« " + g + " » ; présentés : " + s.known.join(",") + ")");
    if (s.falls || s.given || s.help) pbs.push(id + " : au départ, aucun raté ni aide"); return s; };
  const rate = async (act, re, nm) => { const f0 = (await rs()).falls; const s = await act(); await look(nm); if (s.falls !== f0 + 1) pbs.push(nm + " : un raté de plus attendu (" + f0 + " → " + s.falls + ")"); if (!re.test(s.msg || "")) pbs.push(nm + " : le pourquoi (« " + s.msg + " », attendu " + re + ")"); if (s.cap !== s.msg) pbs.push(nm + " : le pourquoi doit être affiché (« " + s.cap + " »)"); if (s.mode !== "pick") pbs.push(nm + " : après un raté, on rejoue (" + s.mode + ")"); if (!s.bad && s.falls < 3) pbs.push(nm + " : ce qui est refusé doit rester marqué"); return s; };
  const unPt = L => async () => { await point(L); await pause(80); return rs(); }, unNom = n => () => nomme(n);
  const bon = async (act, re, nm, litR) => { const k = (await rs()).k; await act(); const s = await ur(x => (x.k === k && x.mode === "lit" && x.wait) || x.k !== k || x.mode === "end", nm + " : la bonne réponse"); if (s.k !== k) { pbs.push(nm + " : une phrase devait rester à l'écran"); return s; }
    if (!re.test(s.wait)) pbs.push(nm + " : la phrase (« " + s.wait + " », attendu " + re + ")"); if (litR && (!s.litR || s.litR.slice().sort().join() !== litR.slice().sort().join())) pbs.push(nm + " : la droite allumée (" + JSON.stringify(s.litR) + ", attendu " + JSON.stringify(litR) + ")"); await wt(450); await look(nm); await reste("radioWait", 4, nm); await tap("r:go"); return s; };
  const jour = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }, c0 = () => ({ day: jour(), ok: false });
  const TOUT = { cmd: true, card: c0(), card2: c0(), card3: c0(), cases: 3, c2: 3, c3: 3, b1: 9, b2: 8, b3: 13, m4: { vu: true, hello: true, c: 3, card: c0(), b: 4 }, pl: { vu: true, hello: true, c: 3, card: c0(), b: 5, pvu: true, pc: 3, pv: true, jv: true, zv: true, jhello: true, jc: 3, jcard: c0(), iv: true, cv: true, kv: true, av: true, tv: true, tc: 3, nm: { line: 6, face: 6, corr: 6, zed: 6 }, ov: true, or: true, oc: 3, gv: true, gr: 2, gh: true, gc: 3, mv: true, mr: 2, mh: true, mc: 3, bv: true, bc: 3, wv: true, wc: 3, wr: 15 }, rd: { vu: true, hello: true, c: 3, card: c0(), b: 6, dv: true, fb: true, rl: true } };
  const ouvrir = async () => { await tap("city"); await until(s => s.ph === "city", "la ville"); await pause(90); };
  const poser = async v => { await p.goto(URL0); await p.evaluate(x => localStorage.setItem("angles-180-debut", JSON.stringify(x)), v); await p.reload(); await pause(400); for (let i = 0; i < 40 && !(await has("start")); i++) await pause(100); await ouvrir(); };
  const ph = async nm => { const r = await until(q => q.ph === nm, "arriver à l'écran « " + nm + " »"); await pause(90); return r; };
  const table = async nm => { await tap("m0"); const s = await until(q => q.ph === "rails", nm + " : l'écran LES RAILS"); await pause(120); return s; };
  const page = async n => { for (let i = 0; i < 4 && (await tab()).pg !== n; i++) { await tap("tpage"); await pause(90); } if ((await tab()).pg !== n) pbs.push("le bouton PAGE n'arrive pas à la page " + (n + 1)); };
  try {
    await p.goto(URL0 + (vite ? "&" : "?") + "signes"); await pause(500); await tap("start");
    /* ---------- sg1 : un point sur une droite ; le signe ∈ vient après ---------- */
    await lire(/^DANS UN CAHIER, ON DIT AUSSI OÙ SONT LES POINTS\.$/, "sg1-bonjour", true);
    let s = await pret("sg1", "app", "TOUCHE UN POINT QUI EST SUR LA DROITE (AB).", ""); if (s.need !== 1) pbs.push("sg1 : un seul point à toucher (" + s.need + ")"); if (s.app.good.slice().sort().join("") !== "ABGH") pbs.push("sg1 : les points justes sont A, G, H, B (" + s.app.good + ")"); if (s.known.length) pbs.push("sg1 : aucun signe n'est encore présenté (" + s.known + ")");
    await rate(unPt("C"), /^C N'EST PAS SUR \(AB\)\. IL EST SUR \(CD\)\.$/, "sg1-rate");
    s = await rate(unPt("E"), /^E N'EST PAS SUR \(AB\)\. IL EST SUR \(EF\)\.$/, "sg1-rate-2"); if (!s.help) pbs.push("sg1 : au 2e raté, la droite doit battre");
    await bon(unPt("G"), /^G EST SUR LA DROITE \(AB\)\.$/, "sg1-oui", [0]);
    await lire(/^DANS LE CAHIER, ON ÉCRIT : ¶ G ∈ \(AB\)\.$/, "sg1-signe", true); if (!(await rs()).known.includes("app")) pbs.push("sg1 : le signe ∈ doit être noté comme présenté"); if ((await etat()).sn !== 1) pbs.push("sg1 : la sauvegarde note ∈ (" + (await etat()).sn + ")");
    await lire(/^G ∈ \(AB\) SE LIT : ¶ G APPARTIENT À \(AB\)\.$/, "sg1-se-lit");
    /* ---------- sg2 : la consigne s'écrit avec le signe ---------- */
    s = await pret("sg2", "app", "? ∈ (CD) ¶ TOUCHE UN POINT QUI CONVIENT.", "∈"); if (s.app.good.slice().sort().join("") !== "CDG") pbs.push("sg2 : les points justes sont C, G, D (" + s.app.good + ")");
    await rate(unPt("H"), /^H N'EST PAS SUR \(CD\)\. IL EST SUR \(AB\)\.$/, "sg2-rate");
    await bon(unPt("D"), /^D ∈ \(CD\)\.$/, "sg2-oui", [1]);
    /* ---------- sg3 : pas sur la droite ; le signe barré vient après ; 3 ratés : la réponse est donnée ---------- */
    await lire(/^ET QUAND UN POINT N'EST PAS SUR UNE DROITE \?$/, "sg3-bonjour");
    s = await pret("sg3", "app", "TOUCHE UN POINT QUI N'EST PAS SUR LA DROITE (AB).", ""); if (s.app.good.slice().sort().join("") !== "CDEF") pbs.push("sg3 : les points justes (" + s.app.good + ")");
    await rate(unPt("H"), /^H EST SUR \(AB\) : ¶ H ∈ \(AB\)\.$/, "sg3-rate"); await rate(unPt("G"), /^G EST SUR \(AB\) : ¶ G ∈ \(AB\)\.$/, "sg3-rate-2");
    { const f0 = (await rs()).falls; await point("B"); await pause(80); s = await rs(); await look("sg3-donne"); if (s.falls !== f0 + 1 || !/^PAS GRAVE\. TOUCHE [A-Z]\.$/.test(s.msg || "")) pbs.push("sg3 : au 3e raté, la réponse est donnée (« " + s.msg + " »)"); const G = s.given; if (typeof G !== "string" || !s.app.good.includes(G)) pbs.push("sg3 : le point donné doit être juste (" + G + ")");
      const autre = s.app.good.find(L => L !== G); await point(autre); await pause(80); const r = await rs(); if (r.mode !== "pick") pbs.push("sg3 : une fois la réponse donnée, seul ce point répond"); 
      await bon(unPt(G), new RegExp("^" + G + " N'EST PAS SUR LA DROITE \\(AB\\)\\.$"), "sg3-oui", [0]);
      await lire(new RegExp("^DANS LE CAHIER : ¶ " + G + " ∉ \\(AB\\)\\. ¶ LE SIGNE EST BARRÉ\\.$"), "sg3-signe", true); if ((await etat()).sn !== 3) pbs.push("sg3 : la sauvegarde note ∉ (" + (await etat()).sn + ")");
      await lire(new RegExp("^LA BARRE DIT NON : ¶ " + G + " N'APPARTIENT PAS À \\(AB\\)\\.$"), "sg3-barre"); }
    /* ---------- sg4 : « ? ∉ (KN) », au clavier ---------- */
    s = await pret("sg4", "app", "? ∉ (KN) ¶ TOUCHE UN POINT QUI CONVIENT.", "∉"); if (s.par.length !== 2) pbs.push("sg4 : 2 rails roses attendus"); if (s.app.good.slice().sort().join("") !== "ILPT") pbs.push("sg4 : les points justes (" + s.app.good + ")");
    await rate(unPt("R"), /^R EST SUR \(KN\) : ¶ R ∈ \(KN\)\.$/, "sg4-rate");
    await bon(async () => { await p.keyboard.press("t"); }, /^T ∉ \(KN\)\.$/, "sg4-oui-clavier", [0]);
    /* ---------- sg5 : le point qui est sur les 2 droites ---------- */
    s = await pret("sg5", "app", "UN SEUL POINT APPARTIENT À (KN) ET À (TI). TOUCHE-LE.", ""); if (s.app.good.join("") !== "R") pbs.push("sg5 : un seul point juste, R (" + s.app.good + ")");
    await rate(unPt("S"), /^S EST SUR \(KN\), MAIS PAS SUR \(TI\)\.$/, "sg5-rate"); s = await rate(unPt("L"), /^L N'EST SUR AUCUNE DES 2\.$/, "sg5-rate-2"); if (!s.help) pbs.push("sg5 : au 2e raté, les 2 droites doivent battre");
    await bon(unPt("R"), /^R ∈ \(KN\) ET R ∈ \(TI\)\.$/, "sg5-oui", [0, 1]); await lire(/^R EST LÀ OÙ LES 2 DROITES SE COUPENT\.$/, "sg5-coupent");
    /* ---------- sg6 : « S ∈ ( ? ? ) » : 2 droites justes ---------- */
    s = await pret("sg6", "rail", "SUR QUELLE DROITE EST S ? TOUCHE 2 DE SES POINTS.", "∈"); if (s.thru !== "S" || s.thruR.join() !== "0,2") pbs.push("sg6 : S est sur les droites 0 et 2 (" + JSON.stringify([s.thru, s.thruR]) + ")"); if (!(await textes()).includes("S ∈")) pbs.push("sg6 : « S ∈ » doit être écrit devant les 2 cases");
    await rate(unNom("TI"), /^S N'EST PAS SUR \(TI\) : ¶ S ∉ \(TI\)\.$/, "sg6-rate"); await rate(unNom("TL"), /^PAS DE RAIL DE T À L\.$/, "sg6-rate-2");
    await bon(unNom("LP"), /^S ∈ \(LP\)\.$/, "sg6-oui", [2]); await lire(/^S ∈ \(KN\) AUSSI : ¶ S EST SUR 2 DROITES\.$/, "sg6-aussi");
    /* ---------- sg7 : pas la même mesure ; le signe ≠ vient après ---------- */
    await lire(/^LES ANGLES, MAINTENANT\.$/, "sg7-bonjour");
    s = await pret("sg7", "trou", "^EOB = 65°. ¶ NOMME UN ANGLE QUI N'A PAS LA MÊME MESURE.", ""); if (!s.neq || s.g.deg !== 65 || s.tgt.length !== 2) pbs.push("sg7 : un angle de 65°, 2 réponses justes (" + JSON.stringify([s.neq, s.g, s.tgt]) + ")");
    await rate(unNom("KOT"), /^\^KOT ET \^EOB SONT EN FACE : LA MÊME MESURE\.$/, "sg7-rate"); await rate(unNom("BOE"), /^\^BOE, C'EST LUI : LA MÊME MESURE, FORCÉMENT\.$/, "sg7-rate-2");
    await bon(unNom("BOK"), /^\^EOB = 65° ¶ ET \^BOK = 115°\.$/, "sg7-oui"); await lire(/^DANS LE CAHIER : ¶ \^EOB ≠ \^BOK\.$/, "sg7-signe", true); if ((await etat()).sn !== 7) pbs.push("sg7 : la sauvegarde note ≠ (" + (await etat()).sn + ")");
    await lire(/^≠ SE LIT : ¶ N'EST PAS ÉGAL À\. ¶ LA BARRE DIT NON, COMME DANS ∉\.$/, "sg7-se-lit");
    /* ---------- sg8 : « ^AGC ≠ ? », avec des rails parallèles : le correspondant est refusé ---------- */
    s = await pret("sg8", "trou", "^AGC = 70°. ¶ ^AGC ≠ ? ¶ NOMME UN ANGLE QUI CONVIENT.", "≠"); if (s.par.length !== 2 || s.tgt.length !== 4) pbs.push("sg8 : 2 rails roses, 4 réponses justes (" + JSON.stringify([s.par, s.tgt]) + ")");
    await rate(unNom("GHE"), /^\^GHE ET \^AGC SONT À LA MÊME PLACE, ET \(CD\) \/\/ \(EF\) : LA MÊME MESURE\.$/, "sg8-rate");
    await bon(unNom("CGH"), /^\^AGC = 70° ¶ ET \^CGH = 110° : ¶ \^AGC ≠ \^CGH\.$/, "sg8-oui");
    /* ---------- sg9 : correspondants, pas la même mesure, donc pas parallèles ---------- */
    await lire(/^ICI, RIEN NE DIT QUE LES 2 RAILS SONT PARALLÈLES\.$/, "sg9-bonjour");
    s = await pret("sg9", "trou", "^OVE = 65° ET ^POB = 75°. ¶ ^OVE ≠ ? ¶ NOMME UN ANGLE QUI CONVIENT.", "≠"); if (s.par.length || !s.g2 || s.g2.deg !== 75 || s.tgt.length !== 6) pbs.push("sg9 : aucun rail rose, un 2e nombre de 75°, 6 réponses justes (" + JSON.stringify([s.par, s.g2, s.tgt.length]) + ")");
    await rate(unNom("NVK"), /^\^NVK ET \^OVE SONT EN FACE : LA MÊME MESURE\.$/, "sg9-rate");
    await bon(unNom("POB"), /^\^OVE = 65° ¶ ET \^POB = 75° : ¶ \^OVE ≠ \^POB\.$/, "sg9-oui"); await lire(/^\^OVE ET \^POB SONT À LA MÊME PLACE, ¶ ET \^OVE ≠ \^POB\.$/, "sg9-corr"); await lire(/^DONC \(KE\) ET \(DB\) NE SONT PAS PARALLÈLES\.$/, "sg9-donc", true);
    await ur(q => q.id === "smix1" || q.mode === "end", "après l'histoire"); if (!(await etat()).sg) pbs.push("fin de l'histoire : l'étape n'est pas notée comme vue");
    /* ---------- 3 moments au hasard, du premier coup ---------- */
    const vus = {}; for (let i = 1; i <= 3; i++) { const id = "smix" + i; s = await moment(id); figure(s, id); const g = await signes();
      if (s.thru) { if (!/^SUR QUELLE DROITE EST [A-Z] \? TOUCHE 2 DE SES POINTS\.$/.test(s.cap)) pbs.push(id + " : la consigne (« " + s.cap + " »)"); if (!s.thruR.length || s.thruR.length === s.rails.length) pbs.push(id + " : il faut une droite juste et un piège (" + JSON.stringify(s.thruR) + ")"); if (!(await textes()).includes(s.thru + " ∈")) pbs.push(id + " : « " + s.thru + " ∈ » doit être écrit devant les 2 cases");
        const r = [...s.rails[s.thruR[Math.floor(Math.random() * s.thruR.length)]]]; await bon(unNom(r[0] + r[r.length - 1]), new RegExp("^" + s.thru + " ∈ \\([A-Z]{2}\\)\\.$"), id + "-oui"); }
      else if (s.kind === "app") { if (!/^\? [∈∉] \([A-Z]{2}\) ¶ TOUCHE UN POINT QUI CONVIENT\.$/.test(s.cap)) pbs.push(id + " : la consigne (« " + s.cap + " »)"); if (!s.app.good.length || !s.app.bad.length) pbs.push(id + " : il faut au moins un point juste et un piège (" + JSON.stringify(s.app) + ")");
        if (i === 1) await rate(unPt(s.app.bad[0]), /./, id + "-rate"); await bon(unPt(s.app.good[Math.floor(Math.random() * s.app.good.length)]), /^[A-Z] [∈∉] \([A-Z]{2}\)\.$/, id + "-oui"); }
      else { if (!/^\^[A-Z]{3} = \d+°\. ¶ \^[A-Z]{3} ≠ \? ¶ NOMME UN ANGLE QUI CONVIENT\.$/.test(s.cap)) pbs.push(id + " : la consigne (« " + s.cap + " »)"); if (!s.oks.length) pbs.push(id + " : aucune réponse juste"); if (g !== "≠") pbs.push(id + " : le signe ≠ doit être écrit (« " + g + " »)");
        await bon(unNom(s.oks[Math.floor(Math.random() * s.oks.length)]), /^\^[A-Z]{3} = \d+° ¶ ET \^[A-Z]{3} = \d+° : ¶ \^[A-Z]{3} ≠ \^[A-Z]{3}\.$/, id + "-oui"); }
      vus[s.kind + (s.thru ? "-thru" : "")] = 1; await pause(250); for (let j = 0; j < 4; j++) { const r = await rs(); if (r.id !== id || !r.wait) break; await wt(300); await look(id + "-suite"); await tap("r:go"); await pause(200); } }
    ["app", "trou", "rail-thru"].forEach(k => { if (!vus[k]) pbs.push("les 3 au hasard : il manque la sorte « " + k + " » (" + Object.keys(vus) + ")"); });
    await ur(q => q.mode === "end", "la fin"); for (let i = 0; i < 40 && !(await has("again")); i++) await wt(200); await look("fin"); { const J = (await textes()).join(" | "); if (!J.includes("TU SAIS LIRE ∈, ∉ ET ≠")) pbs.push("fin : « TU SAIS LIRE ∈, ∉ ET ≠ » attendu (" + J + ")"); }
    /* ---------- 150 tirages au hasard de chaque sorte ---------- */
    for (let i = 0; i < 150; i++) { const N = await p.evaluate(() => RADIO.essaiSig()); if (N.a.good < 1 || N.a.good >= N.a.n) pbs.push("hasard " + i + " (point) : une bonne réponse et un piège au moins (" + JSON.stringify(N.a) + ")"); if (N.d.tgt < 1 || N.d.n - N.d.tgt < 2) pbs.push("hasard " + i + " (angle) : une bonne réponse, et un piège en plus de l'angle lui-même (" + JSON.stringify(N.d) + ")"); if (N.d.g === 90) pbs.push("hasard " + i + " : jamais un angle droit ici (" + JSON.stringify(N.d) + ")"); if (N.u.tgt < 0 || N.u.on < 1 || N.u.on >= N.u.n) pbs.push("hasard " + i + " (droite) : une droite juste et un piège au moins (" + JSON.stringify(N.u) + ")"); }
    /* ---------- la ville l'annonce et y mène ; le mot SÉCANTE revient s'il est connu ---------- */
    await poser(TOUT); { const T2 = await textes(); await look("ville"); if (!T2.includes("ÉTAPES : 20 SUR 29")) pbs.push("ville : « ÉTAPES : 20 SUR 29 » attendu (" + T2.filter(x => /ÉTAPES/.test(x)).join(" | ") + ")"); if (!T2.join(" ").includes("LA SUITE : LES SIGNES DU CAHIER")) pbs.push("ville : « LA SUITE : LES SIGNES DU CAHIER » attendu (" + T2.filter(x => /SUITE/.test(x)).join(" | ") + ")"); if (!T2.includes("CONTINUER")) pbs.push("ville : le bouton doit dire CONTINUER"); }
    await table("tableau"); { const t = await tab(), T2 = await textes(); await look("tableau-page4"); if (t.pg !== 3 || t.si !== 20) pbs.push("tableau : il s'ouvre à la page 4, suite 21 (" + JSON.stringify([t.pg + 1, t.si + 1]) + ")"); if (t.L.length !== 29) pbs.push("tableau : 29 étapes attendues (" + t.L.length + ")");
      ["LES SIGNES DU CAHIER", "À DÉCOUVRIR", "PAGE 4 SUR 5"].forEach(a => { if (!T2.includes(a)) pbs.push("tableau : il manque « " + a + " » (" + T2.join(" | ") + ")"); }); if (!T2.join(" ").includes("LA SUITE : L'ÉTAPE 21.")) pbs.push("tableau : « LA SUITE : L'ÉTAPE 21. » attendu (" + T2.join(" | ") + ")"); }
    await tap("back"); await ph("city"); await tap("start"); { const r = await until(q => q.ph === "radio" && q.radio && q.radio.id === "sg1", "CONTINUER mène aux signes du cahier"); if (r.radio.run !== "sig") pbs.push("ville : l'histoire attendue est « sig » (" + r.radio.run + ")"); }
    { let par = 0; for (let i = 0; i < 300; i++) { const N = await p.evaluate(() => RADIO.essaiDif()); if (N.par) par++; if (!N.n) pbs.push("≠ au hasard " + i + " : aucune réponse juste"); if (N.serre) pbs.push("≠ au hasard " + i + " : une réponse juste poserait son nombre sur le nombre donné (face à face entre les rails roses)"); } if (!par) pbs.push("≠ au hasard : aucune figure à rails parallèles en 300 tirages"); }   /* 0.47 */
    { const ids = await p.evaluate(() => RADIO.ids()); if (ids.filter(x => !/^pg/.test(x)).slice(-9).join() !== "sg1,sg2,sg3,sg4,sg5,sg6,sg7,sg8,sg9") pbs.push("l'adulte doit pouvoir entrer aux 9 moments des signes (" + ids.slice(-10) + ")"); }
    await p.evaluate(() => { RADIO.enter({ k: RADIO.ids().indexOf("sg5") }); }); s = await moment("sg5", false); await bon(unPt("R"), /^R ∈ \(KN\) ET R ∈ \(TI\)\.$/, "sg5b-oui", [0, 1]); await lire(/^R EST LÀ OÙ LES 2 DROITES SE COUPENT\.$/, "sg5b-coupent"); await lire(/^ON DIT : \(KN\) ET \(TI\) SONT SÉCANTES EN R\.$/, "sg5b-secantes");
    s = await moment("sg6", false); await rate(unNom("TI"), /^S N'EST PAS SUR \(TI\) : ¶ S ∉ \(TI\)\.$/, "sg6b-rate"); await p.evaluate(() => { RADIO.enter({ k: RADIO.ids().indexOf("sg8") }); }); s = await moment("sg8", false); await rate(unNom("GHE"), /^\^GHE ET \^AGC SONT CORRESPONDANTS, ET \(CD\) \/\/ \(EF\) : LA MÊME MESURE\.$/, "sg8b-rate-vrai-nom");
    /* ---------- après : la ville, le tableau, l'étape rejouée, le menu, l'antisèche ---------- */
    { const V = JSON.parse(JSON.stringify(TOUT)); Object.assign(V.rd, { sg: true, sn: 7 }); await poser(V); const T2 = await textes(); await look("ville-apres"); if (!T2.includes("ÉTAPES : 21 SUR 29")) pbs.push("ville, après : « ÉTAPES : 21 SUR 29 » attendu (" + T2.filter(x => /ÉTAPES/.test(x)).join(" | ") + ")"); if (T2.join(" ").includes("LA SUITE : LES SIGNES")) pbs.push("ville, après : la suite annonce encore cette étape"); }
    await table("tableau-apres"); await page(3); { const T2 = await textes(); await look("tableau-apres"); if (!T2.includes("VU : ∈, ∉ ET ≠")) pbs.push("tableau, après : « VU : ∈, ∉ ET ≠ » attendu (" + T2.join(" | ") + ")"); }
    await tap("tsig"); await until(q => q.ph === "radio" && q.radio && q.radio.id === "sg1", "la ligne du tableau rejoue l'étape"); await pause(300); if (!(await tab()).from) pbs.push("tableau : le retour n'est pas armé");
    await lire(/^DANS UN CAHIER/, "rejoue-bonjour"); s = await moment("sg1", false); if (s.known.length) pbs.push("rejouée, l'histoire présente de nouveau ses signes (" + s.known + ")"); if ((await signes()) !== "") pbs.push("rejoue : aucun signe à l'écran avant sa présentation");
    { await tap("menu"); await pause(90); const m = await menu(); if (!m || !/^LES SIGNES DU CAHIER · 1 SUR 12/.test(m.ou)) pbs.push("menu : il doit dire où on est (« " + (m && m.ou) + " »)"); await look("menu"); await tap("mn:cartes"); await pause(120); const J = (await textes()).join(" ").replace(/\s+/g, " "); await look("antiseche"); if (!/LES SIGNES · \d+ SUR \d+/.test(J)) pbs.push("antisèche : elle doit s'ouvrir sur la page LES SIGNES (" + J.slice(0, 300) + ")");
      ["∈ : APPARTIENT À", "∉ : N'APPARTIENT PAS À", "≠ : N'EST PAS ÉGAL À", "G ∈ (AB) C ∉ (AB)"].forEach(a => { if (!J.includes(a)) pbs.push("antisèche : il manque « " + a + " » (" + J.slice(0, 400) + ")"); }); await tap("mn:back"); await pause(90); await tap("mn:go"); await pause(90); }
    await p.evaluate(() => api.press("again")); await pause(120); { const r = await st(), t = await tab(); if (r.ph !== "rails" || t.pg !== 3) pbs.push("rejoue : la fin d'une étape choisie dans le tableau y ramène, même page (" + r.ph + ", " + (t.pg + 1) + ")"); }
    /* la piste libre de la radio mêle les signes aux autres moments */
    { const V = JSON.parse(JSON.stringify(TOUT)); Object.assign(V.rd, { sg: true, sn: 7 }); let vu = false; for (let i = 0; i < 12 && !vu; i++) { const L = await p.evaluate(v => { localStorage.setItem("angles-180-debut", JSON.stringify(v)); SAVE.rd = v.rd; RADIO.enter({}); return { run: RADIO.st().run, n: RADIO.st().n, known: RADIO.st().known }; }, V); if (L.run !== "encore") { pbs.push("piste libre : l'histoire attendue est « encore » (" + L.run + ")"); break; } if (L.known.length !== 3) pbs.push("piste libre : les 3 signes sont connus (" + L.known + ")"); vu = true; } }
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "SIGNES : À REVOIR\n- " + pbs.join("\n- ") : "SIGNES : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
