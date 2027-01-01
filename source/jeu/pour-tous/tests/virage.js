/* Le robot débutant de « PROUVE TON VIRAGE » (début 0.43, étape 26 du tableau) : la preuve sur les plateaux au curseur.
   Il part d'une sauvegarde où tout est vu jusqu'au triangle ABC : la ville annonce « LA SUITE : PROUVE TON VIRAGE », le tableau a sa ligne (étape 26, page 5), CONTINUER y mène.
   Il joue les 8 plateaux en se trompant exprès :
   - pv1 (angle droit) : il tombe d'abord (il recopie la part écrite), puis, à la preuve : il attend (MONTRE-MOI est proposé, la consigne ne bouge pas), il touche
     son propre nombre (« ça, c'est ton nombre », pas compté), revoit la consigne, touche 40°, le retire, touche le petit carré puis 40° ;
     aux 3 mots : SUPPLÉMENTAIRES (refusé, compté), ADJACENTS (vrai, mais ne dit pas le total : pas compté), COMPLÉMENTAIRES ; les 3 lignes ; pas de case ;
   - pv2 (ligne droite) : 2 touchers à côté (MONTRE-MOI), la ligne, MONTRE-MOI (pas de case), un mot refusé ;
   - pv3 (2 angles collés) : tout au clavier, sans erreur : une case ; pv4 (une part d'un tout) : sans erreur : 2 cases ;
   - pvb1 à pvb4 (mélangés, tordus) : sans erreur (3 cases), un mot refusé, puis 2 sans erreur.
   Puis : l'écran de fin (3, 1 et 0 case), ENCORE (tout au hasard), le menu (où on est, la consigne sans marque de coupe), la ville et le tableau après,
   la piste libre (2 preuves sur 8, 1 lumière de plus pour une preuve sans erreur), 480 preuves au hasard (chaque chose se touche là où elle est,
   aucun nombre sur un autre), et ?virage. */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-virage", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
const file = process.env.FICHIER ? path.resolve(process.env.FICHIER) : path.resolve(__dirname, "..", "debut-180.html");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] } });
  const errs = [], pbs = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const T = commun({ p, out, VP, pbs, vite }), { st, wt, look, until, tap, has, reste } = T;
  const URL0 = "file:///" + file.replace(/\\/g, "/") + (vite ? "?vite" : "");
  const pause = ms => p.waitForTimeout(ms), textes = () => p.evaluate(() => api.txt().map(t => t.s)), tab = () => p.evaluate(() => api.tab()), menu = () => p.evaluate(() => api.menu());
  const jour = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }, c0 = () => ({ day: jour(), ok: false });
  const dit = m => (m || "").replace(/ ¶ /g, " ");   // (une phrase se coupe selon la largeur de l'écran : on la compare sans ses coupes)
  const TOUT = { cmd: true, card: c0(), card2: c0(), card3: c0(), cases: 3, c2: 3, c3: 3, b1: 9, b2: 8, b3: 13, m4: { vu: true, hello: true, c: 3, card: c0(), b: 4 }, pl: { vu: true, hello: true, c: 3, card: c0(), b: 5, pvu: true, pc: 3, pv: true, jv: true, zv: true, jhello: true, jc: 3, jcard: c0(), iv: true, cv: true, kv: true, av: true, tv: true, tc: 3, nm: { line: 6, face: 6, corr: 6, zed: 6 }, ov: true, or: true, oc: 3, gv: true, gr: 2, gh: true, gc: 3, mv: true, mr: 2, mh: true, mc: 3, bv: true, bc: 3, wv: true, wc: 3, wr: 15, rv: true, rr: 1, rc: 3, yv: true, yr: 7, yc: 3, qv: true, qr: 7, qc: 3, lv: true, lr: 15, lc: 3 }, rd: { vu: true, hello: true, c: 3, card: c0(), b: 6, dv: true, fb: true, rl: true, sg: true, sn: 7 } };
  const ouvrir = async () => { await tap("city"); await until(s => s.ph === "city", "la ville"); await pause(90); };
  const poser = async v => { await p.goto(URL0); await p.evaluate(x => localStorage.setItem("angles-180-debut", JSON.stringify(x)), v); await p.reload(); await pause(400); for (let i = 0; i < 40 && !(await has("start")); i++) await pause(100); await ouvrir(); };
  const table = async nm => { await tap("m0"); const s = await until(q => q.ph === "rails", nm + " : l'écran LES RAILS"); await pause(120); return s; };
  const page = async n => { for (let i = 0; i < 5 && (await tab()).pg !== n; i++) { await tap("tpage"); await pause(90); } if ((await tab()).pg !== n) pbs.push("le bouton PAGE n'arrive pas à la page " + (n + 1)); };
  /* ---- les plateaux (comme le robot des voisins) ---- */
  const plate = async id => { const s = await until(s => s.ph === "play" && s.mode === "turn" && s.id === id, "arriver au plateau " + id); await wt(900); return st(); };
  const turnTo = async target => {
    const s = await st(), R = s.r * 0.8, pt = t => [s.cx + R * Math.cos((s.h0 + t) * Math.PI / 180), s.cy + R * Math.sin((s.h0 + t) * Math.PI / 180)], k = Math.max(2, Math.ceil(Math.abs(target - s.turn) / 12));
    await p.mouse.move(...pt(s.turn)); await p.mouse.down(); for (let i = 1; i <= k; i++) await p.mouse.move(...pt(s.turn + (target - s.turn) * i / k)); await p.mouse.up(); await pause(40);
  };
  const want = async (target, nm) => { await turnTo(target); const s = await st(); if (s.turn !== target && !s.wait) pbs.push(nm + " : le virage réglé est " + s.turn + " au lieu de " + target); };
  const fall = async (target, re, nm) => {
    const s0 = await st(); await want(target, nm); await tap("go");
    const s = await until(s => s.mode === "turn" && s.falls > s0.falls, "la chute " + nm); await wt(300); await look(nm);
    if (s.k !== s0.k || s.pf) pbs.push(nm + " : une mauvaise réponse fait passer, ou demande une preuve"); if (!re.test(s.msg || "")) pbs.push(nm + " : le pourquoi attendu n'est pas dit (« " + s.msg + " »)"); return s;
  };
  const hello = async (id, re, nm, garde) => {
    let s = await until(s => s.ph === "play" && s.id === id && !!s.wait, "la phrase d'arrivée de " + id); await wt(500); await look(nm + "-" + id + "-phrase");
    if (!re.test(s.wait)) pbs.push(id + " : la phrase d'arrivée est « " + s.wait + " »"); if (!s.lock) pbs.push(id + " : le plateau n'attend pas la fin de la phrase");
    if (garde) await reste("wait", 8, id + " (la phrase d'arrivée)"); await tap("go"); s = await until(s => !s.wait && !s.lock, "le plateau " + id + " rendu au joueur"); await wt(300); return st();
  };
  const kind = s => s.fig.sum ? "A" : s.fig.w ? "E" : s.fig.tot === 180 ? "L" : "C";
  /* ---- la preuve ---- */
  const BON = { C: "COMPLÉMENTAIRES", L: "SUPPLÉMENTAIRES", A: "ADJACENTS", E: "ADJACENTS" }, NEED = { C: "g,sq", L: "g,ln", A: "p,g", E: "t,g" };
  const LIG = (k, f, a) => k === "C" ? `ON SAIT : ${f.g}° ET LE PETIT CARRÉ. ¶ ILS SONT COMPLÉMENTAIRES. ¶ DONC 90° − ${f.g}° = ${a}°.` : k === "L" ? `ON SAIT : ${f.g}° ET LA LIGNE DROITE. ¶ ILS SONT SUPPLÉMENTAIRES. ¶ DONC 180° − ${f.g}° = ${a}°.` : k === "A" ? `ON SAIT : ${f.p}° ET ${f.g}°. ¶ ILS SONT ADJACENTS. ¶ DONC ${f.p}° + ${f.g}° = ${a}°.` : `ON SAIT : ${f.tot}° EN TOUT, ET ${f.g}°. ¶ ILS SONT ADJACENTS. ¶ DONC ${f.tot}° − ${f.g}° = ${a}°.`;
  const REF = (k, f, mot) => k === "C" ? "LE PETIT CARRÉ DIT 90°, PAS 180°." : k === "L" ? "LA LIGNE DROITE DIT 180°, PAS 90°." : "ENSEMBLE, ILS FONT " + f.tot + "°, PAS " + (mot === "COMPLÉMENTAIRES" ? 90 : 180) + "°.";
  const pf = async (f, why) => { await until(q => q.pf && f(q.pf, q), why); await pause(70); return st(); };
  const touche = async (id, nm) => { const s = await st(), e = s.pf && s.pf.els.find(x => x.id === id); if (!e) { pbs.push(nm + " : rien à toucher pour « " + id + " » (" + (s.pf ? s.pf.els.map(x => x.id).join(",") : "pas de preuve") + ")"); return s; } await p.mouse.click(e.x, e.y); await pause(90); return st(); };
  const acote = async () => { const s = await st(), sd = Math.sign(s.exit) || 1, a = (s.h0 - sd * 100) * Math.PI / 180; await p.mouse.click(s.cx + s.r * 0.55 * Math.cos(a), s.cy + s.r * 0.55 * Math.sin(a)); await pause(90); return st(); };   // (un toucher sur le plateau, loin de la figure)
  const seul = async nm => {   // aucun mot seul sur sa ligne (sauf le mot du couple, après « ILS SONT », dans une colonne étroite : coupe voulue), et aucune marque de coupe à l'écran
    const L = await p.evaluate(() => { const B = api.hits().filter(h => h.btn); return api.txt().filter(t => !B.some(h => t.x >= h.x - 1 && t.x + t.w <= h.x + h.w + 1 && t.y >= h.y - 1 && t.y + t.h <= h.y + h.h + 1)).map(t => t.s); });
    L.forEach(l => { if (/\|/.test(l)) pbs.push(nm + " : une marque de coupe est écrite (« " + l + " »)"); if (!/ /.test(l) && /^[A-ZÀ-Ý'’-]+[.,?!…]*$/.test(l) && !/^(MENU|OUI\.|COMPLÉMENTAIRES\.?|SUPPLÉMENTAIRES\.?|ADJACENTS\.?)$/.test(l)) pbs.push(nm + " : un mot seul sur sa ligne (« " + l + " »)"); });
  };
  const nombreVu = async (nm, ans) => { const r = await p.evaluate(a => api.txt().filter(t => t.s === a + "°" && t.size > 21), ans); if (!r.length) pbs.push(nm + " : le nombre du virage (" + ans + "°) n'est pas écrit pendant la preuve"); r.forEach(t => { if (t.x < 186 && t.x + t.w > 96 && t.y < 48 && t.y + t.h > 12) pbs.push(nm + " : le nombre du virage est sous les 3 cases"); }); };
  const question = async (nm, vu) => {   // le virage est fait : la preuve est demandée
    let s = await pf(f => f.st === 1 && f.els.length >= 3, nm + " : la preuve demandée"); await wt(500); s = await st(); const k = kind(s);
    if (vu) { await look(nm + "-comment"); await seul(nm + "-comment"); } await nombreVu(nm, s.pf.ans);
    if (s.pf.kind !== k || s.pf.need.join() !== NEED[k]) pbs.push(nm + " : pour « " + k + " », il faut toucher " + NEED[k] + " (" + s.pf.kind + " : " + s.pf.need.join() + ")");
    if (dit(s.cap) !== s.pf.ans + "° : COMMENT TU LE SAIS ? TOUCHE CE QUI TE L'A DIT.") pbs.push(nm + " : la consigne de la preuve est « " + s.cap + " »"); if (s.pf.ans !== Math.abs(s.exit)) pbs.push(nm + " : le nombre à prouver n'est pas celui du virage");
    if (await has("go")) pbs.push(nm + " : ROULE ne doit pas être là pendant la preuve"); if (s.wait) pbs.push(nm + " : le calcul est affiché avant la preuve");
    return s;
  };
  const mots = async (nm, vu) => {   // les 2 données sont touchées : les 3 mots
    const s = await pf(f => f.st === 2, nm + " : les 3 mots"); await wt(300); if (vu) { await look(nm + "-mots"); await seul(nm + "-mots"); }
    if (dit(s.cap) !== "CES 2 ANGLES SONT…") pbs.push(nm + " : la consigne des mots est « " + s.cap + " »"); if (s.pf.ord.slice().sort().join() !== "ADJACENTS,COMPLÉMENTAIRES,SUPPLÉMENTAIRES") pbs.push(nm + " : les 3 mots (" + s.pf.ord.join() + ")");
    for (let i = 0; i < 3; i++) if (!await has("pf:r" + i)) pbs.push(nm + " : il manque le bouton du mot " + (i + 1)); if (await has("pf:aide") || await has("go")) pbs.push(nm + " : aux 3 mots, ni MONTRE-MOI ni ROULE"); if (s.pf.ok !== BON[s.pf.kind]) pbs.push(nm + " : le mot juste attendu n'est pas le bon (" + s.pf.ok + ")");
    return s;
  };
  const mot = async w => { const s = await st(); await tap("pf:r" + s.pf.ord.indexOf(w)); await pause(90); return st(); };
  const refus = async (w, nm, compte) => {
    const s0 = await st(), s = await mot(w), k = s0.pf.kind; await look(nm); await seul(nm);
    if (!s.pf || s.pf.st !== 2) { pbs.push(nm + " : un mot refusé ne doit pas finir la preuve"); return s; }
    const att = compte ? REF(k, s0.fig, w) : "ADJACENTS, OUI. ET LE TOTAL ?"; if (dit(s.msg) !== att) pbs.push(nm + " : le pourquoi (« " + s.msg + " », attendu « " + att + " »)");
    if (s.pf.miss !== s0.pf.miss + (compte ? 1 : 0)) pbs.push(nm + " : " + (compte ? "le refus doit être compté" : "« adjacents » est vrai : pas compté") + " (" + s0.pf.miss + " → " + s.pf.miss + ")");
    if (!s.pf.no.includes(w) || await has("pf:r" + s.pf.ord.indexOf(w))) pbs.push(nm + " : le mot refusé doit rester là, éteint"); if (!(await textes()).includes(w)) pbs.push(nm + " : le mot refusé n'est plus écrit"); if (!await has("cons")) pbs.push(nm + " : après un message, le bouton CONSIGNE doit être là");
    return s;
  };
  const prouve = async (nm, vu, garde) => {   // le mot juste : les 3 lignes
    const s0 = await st(), k = s0.pf.kind; await mot(BON[k]); const s = await until(q => q.pf && q.pf.lines, nm + " : les 3 lignes"); await wt(500); if (vu) { await look(nm + "-prouve"); await seul(nm + "-prouve"); }
    const att = LIG(k, s0.fig, s0.pf.ans); if (s.pf.lines !== att || s.wait !== att) pbs.push(nm + " : la preuve écrite (« " + s.pf.lines + " », attendu « " + att + " »)");
    const TX = await textes(); if (!TX.includes("C'EST PROUVÉ.")) pbs.push(nm + " : « C'EST PROUVÉ. » n'est pas écrit"); if (TX.filter(l => /^(ON SAIT|ET L|ILS SONT|COMPLÉMENTAIRES\.|SUPPLÉMENTAIRES\.|DONC|ET \d)/.test(l)).length > 5) pbs.push(nm + " : la preuve tient en 5 lignes au plus (" + TX.join(" | ") + ")");
    if (dit(TX.filter(l => /^(ON SAIT|ET L|ILS SONT|COMPLÉMENTAIRES\.|SUPPLÉMENTAIRES\.|DONC|ET \d)/.test(l)).join(" ")) !== dit(att)) pbs.push(nm + " : ce qui est écrit à l'écran n'est pas la preuve (" + TX.join(" | ") + ")");
    if (garde) await reste("wait", 8, nm + " (les 3 lignes)"); if (!await has("go")) pbs.push(nm + " : pas de bouton SUITE");
    return s;
  };
  const suite = async nm => { const s0 = await st(); await tap("go"); return until(q => q.k > s0.k || q.ph !== "play", nm + " : repartir après la preuve"); };
  const preuve = async (nm, faux, vu) => {   // une preuve entière, au doigt (les données dans l'autre ordre), avec ou sans un mot refusé d'abord
    let s = await question(nm, vu); for (const id of s.pf.need.slice().reverse()) await touche(id, nm); s = await mots(nm, vu);
    if (faux) await refus(s.pf.kind === "L" || s.pf.kind === "A" || s.pf.kind === "E" ? "COMPLÉMENTAIRES" : "SUPPLÉMENTAIRES", nm + "-refus", true);
    await prouve(nm, vu, false); return suite(nm);
  };
  try {
    /* ---------- la ville l'annonce et y mène ; le tableau a sa 26e ligne ---------- */
    await poser(TOUT); { const T2 = await textes(); await look("ville"); if (!T2.includes("ÉTAPES : 25 SUR 29")) pbs.push("ville : « ÉTAPES : 25 SUR 29 » attendu (" + T2.filter(x => /ÉTAPES/.test(x)).join(" | ") + ")"); if (!T2.join(" ").includes("LA SUITE : PROUVE TON VIRAGE")) pbs.push("ville : « LA SUITE : PROUVE TON VIRAGE » attendu (" + T2.filter(x => /SUITE/.test(x)).join(" | ") + ")"); if (!T2.includes("CONTINUER")) pbs.push("ville : le bouton doit dire CONTINUER"); }
    await table("tableau"); { const t = await tab(), T2 = await textes(); await look("tableau-page5"); if (t.pg !== 4 || t.si !== 25) pbs.push("tableau : il s'ouvre à la page 5, suite 26 (" + JSON.stringify([t.pg + 1, t.si + 1]) + ")"); if (t.L.length !== 29) pbs.push("tableau : 29 étapes attendues (" + t.L.length + ")");
      ["PROUVE TON VIRAGE", "À DÉCOUVRIR", "PAGE 5 SUR 5"].forEach(a => { if (!T2.includes(a)) pbs.push("tableau : il manque « " + a + " » (" + T2.join(" | ") + ")"); }); if (!T2.join(" ").includes("LA SUITE : L'ÉTAPE 26.")) pbs.push("tableau : « LA SUITE : L'ÉTAPE 26. » attendu (" + T2.join(" | ") + ")"); }
    await tap("back"); await until(q => q.ph === "city", "la ville"); await pause(90); await tap("start");
    /* ---------- pv1, l'angle droit : le débutant ---------- */
    let s = await hello("pv1", /^TROUVE L'ANGLE\. ¶ APRÈS, PROUVE-LE\.$/, "deb", true); await look("pv1");
    if (s.run !== "pvr" || s.n !== 8) pbs.push("l'histoire a 8 plateaux (" + s.run + ", " + s.n + ")"); if (kind(s) !== "C" || s.fig.g !== 40 || s.fig.dr !== null || !s.ppf || s.exit !== -50) pbs.push("pv1 : un angle droit, 40° écrit, dessin vrai, preuve demandée");
    await fall(-40, /./, "pv1-recopie"); await want(s.exit, "pv1"); await tap("go");
    s = await question("pv1", true); if (await has("pf:aide")) pbs.push("pv1 : MONTRE-MOI est proposé avant qu'on ait cherché");
    await reste("cap", 9, "pv1 (la question de la preuve)"); if (!await has("pf:aide")) pbs.push("pv1 : après 8 s sans rien toucher, MONTRE-MOI doit être proposé"); await look("pv1-attente");
    s = await touche("q", "pv1"); await look("pv1-son-nombre"); await seul("pv1-son-nombre"); if (dit(s.msg) !== "ÇA, C'EST TON NOMBRE. QUI TE L'A DIT ?") pbs.push("pv1 : toucher son propre nombre : « " + s.msg + " »"); if (s.pf.got.length || s.pf.miss) pbs.push("pv1 : toucher son nombre ne choisit rien et n'est pas compté");
    if (!await has("cons")) pbs.push("pv1 : après un message, le bouton CONSIGNE doit être là"); else { await tap("cons"); await pause(90); s = await st(); await look("pv1-consigne-revue"); if (!/COMMENT TU LE SAIS/.test(s.cap || "")) pbs.push("pv1 : CONSIGNE doit remontrer la consigne (« " + s.cap + " »)"); }
    s = await touche("g", "pv1"); await look("pv1-40"); await seul("pv1-40"); if (s.pf.got.join() !== "g" || dit(s.cap) !== "OUI. ET LE 90°, D'OÙ VIENT-IL ?") pbs.push("pv1 : après 40°, la consigne demande d'où vient le 90° (« " + s.cap + " », " + s.pf.got.join() + ")"); if (s.msg) pbs.push("pv1 : un bon toucher efface le message");
    s = await touche("g", "pv1"); if (s.pf.got.length || !/COMMENT TU LE SAIS/.test(s.cap || "")) pbs.push("pv1 : retoucher 40° doit le retirer (" + s.pf.got.join() + ")");
    s = await touche("sq", "pv1"); await look("pv1-carre"); await seul("pv1-carre"); if (s.pf.got.join() !== "sq" || dit(s.cap) !== "OUI : 90°. ET QUOI D'AUTRE ?") pbs.push("pv1 : après le petit carré : « " + s.cap + " »");
    await touche("g", "pv1"); s = await mots("pv1", true); if (s.pf.miss || s.pf.aid) pbs.push("pv1 : rien ne doit être compté au 1er temps");
    await refus("SUPPLÉMENTAIRES", "pv1-supplementaires", true); await refus("ADJACENTS", "pv1-adjacents", false);
    s = await prouve("pv1", true, true); s = await suite("pv1"); if ((await st()).pfc !== 0) pbs.push("pv1 : un mot refusé : pas de case");
    /* ---------- pv2, la ligne droite : à côté, la ligne, MONTRE-MOI ---------- */
    s = await plate("pv2"); if (kind(s) !== "L" || s.fig.g !== 130 || s.fig.dr !== null || s.wait || s.lock) pbs.push("pv2 : une ligne droite, 130° écrit, dessin vrai, sans phrase d'arrivée");
    await want(s.exit, "pv2"); await tap("go"); s = await question("pv2", true); const t0 = s.turn;
    s = await acote(); if (s.pf.got.length || s.msg || s.turn !== t0 || await has("pf:aide")) pbs.push("pv2 : un toucher à côté ne fait rien (ni choix, ni message, ni virage)");
    s = await acote(); if (!await has("pf:aide")) pbs.push("pv2 : au 2e toucher à côté, MONTRE-MOI doit être proposé"); if (s.turn !== t0) pbs.push("pv2 : pendant la preuve, le phare ne tourne plus"); await look("pv2-a-cote");
    s = await touche("ln", "pv2"); await look("pv2-ligne"); if (s.pf.got.join() !== "ln" || dit(s.cap) !== "OUI : 180°. ET QUOI D'AUTRE ?") pbs.push("pv2 : après la ligne droite : « " + s.cap + " » (" + s.pf.got.join() + ")");
    await tap("pf:aide"); await pause(90); s = await st(); await look("pv2-montre-moi"); if (!s.pf.aid || s.pf.got.slice().sort().join() !== "g,ln") pbs.push("pv2 : MONTRE-MOI doit allumer les 2 données (" + s.pf.got.join() + ")");
    s = await mots("pv2", true); await refus("COMPLÉMENTAIRES", "pv2-complementaires", true); await prouve("pv2", true, false); await suite("pv2"); if ((await st()).pfc !== 0) pbs.push("pv2 : MONTRE-MOI : pas de case");
    /* ---------- pv3, 2 angles collés : tout au clavier, sans erreur ---------- */
    s = await plate("pv3"); if (kind(s) !== "A" || s.fig.p !== 45 || s.fig.g !== 70 || s.exit !== 115) pbs.push("pv3 : 2 angles collés, 45° et 70°");
    await want(s.exit, "pv3"); await p.keyboard.press("Enter"); s = await question("pv3", true);
    { const t1 = s.turn; await p.keyboard.press("ArrowRight"); await pause(60); s = await st(); if (s.turn !== t1) pbs.push("pv3 : pendant la preuve, les flèches ne tournent plus le phare"); if (s.pf.kc !== 0) pbs.push("pv3 : la 1re flèche pose le curseur sur la 1re chose (" + s.pf.kc + ")");
      for (const id of ["p", "g"]) { const Lk = s.pf.els.filter(e => e.id !== "q").map(e => e.id), i = Lk.indexOf(id); for (let g = 0; g < 6 && (await st()).pf.kc !== i; g++) { await p.keyboard.press("Tab"); await pause(50); } if ((await st()).pf.kc !== i) pbs.push("pv3 : le clavier n'arrive pas sur « " + id + " »"); if (id === "p") await look("pv3-clavier-curseur"); await p.keyboard.press("Enter"); await pause(80); s = await st(); if (id === "p" && (s.pf.got.join() !== "p" || dit(s.cap) !== "OUI. ET QUOI D'AUTRE ?")) pbs.push("pv3 : Entrée touche ce que le curseur montre (« " + s.cap + " », " + s.pf.got.join() + ")"); } }
    s = await mots("pv3", true); for (let g = 0; g < 5 && (await st()).pf.kc !== s.pf.ord.indexOf("ADJACENTS"); g++) { await p.keyboard.press("ArrowDown"); await pause(50); } await look("pv3-clavier-mot");
    { const s0 = s; await p.keyboard.press("Enter"); s = await until(q => q.pf && q.pf.lines, "pv3 : les 3 lignes, au clavier"); await wt(600); await look("pv3-prouve"); await seul("pv3-prouve"); if (s.pf.lines !== LIG("A", s0.fig, 115)) pbs.push("pv3 : la preuve écrite (« " + s.pf.lines + " »)"); await p.keyboard.press("Enter"); await until(q => q.k > s0.k, "pv3 : Entrée fait SUITE"); if ((await st()).pfc !== 1) pbs.push("pv3 : une preuve sans erreur : une case (" + (await st()).pfc + ")"); }
    /* ---------- pv4, une part d'un tout : sans erreur ---------- */
    s = await plate("pv4"); if (kind(s) !== "E" || s.fig.tot !== 140 || s.fig.g !== 55 || s.exit !== -85) pbs.push("pv4 : une part d'un tout (140° en tout, 55° écrit)");
    await want(s.exit, "pv4"); await tap("go"); s = await question("pv4", true); s = await touche("t", "pv4"); await look("pv4-le-tout"); if (s.pf.got.join() !== "t" || dit(s.cap) !== "OUI. ET QUOI D'AUTRE ?") pbs.push("pv4 : après le tout : « " + s.cap + " »");
    await touche("g", "pv4"); await mots("pv4", true); await prouve("pv4", true, false); await suite("pv4"); if ((await st()).pfc !== 2) pbs.push("pv4 : 2 cases attendues (" + (await st()).pfc + ")");
    /* ---------- pvb1 à pvb4 : mélangés, tordus ---------- */
    s = await hello("pvb1", /^TOUT EST MÉLANGÉ, ¶ ET LES DESSINS SONT TORDUS\.$/, "deb", false); const vus = {};
    for (let i = 1; i <= 4; i++) { s = i === 1 ? s : await plate("pvb" + i); const k = kind(s); vus[k] = 1; if (s.fig.dr === null || !s.ppf || s.skel) pbs.push("pvb" + i + " : un dessin tordu, sans aide, avec sa preuve"); await look("pvb" + i + "-" + k);
      await want(s.exit, "pvb" + i); await tap("go"); s = await preuve("pvb" + i, i === 2, i <= 2); const c = (await st()).pfc; if (c !== 3) pbs.push("pvb" + i + " : 3 cases attendues (" + c + ")"); }
    if (Object.keys(vus).length !== 4) pbs.push("le mélange doit montrer les 4 sortes de figures (" + Object.keys(vus).join() + ")");
    /* ---------- la fin, ENCORE, le menu ---------- */
    s = await until(q => q.ph === "end", "la fin de l'histoire"); await wt(2600); await look("fin-3-cases"); await seul("fin");
    { const TX = await textes(); ["PROUVE TON VIRAGE", "TU TROUVES L'ANGLE,", "ET TU LE PROUVES.", "3 CASES : C'EST À TOI.", "ENCORE"].forEach(a => { if (!TX.includes(a)) pbs.push("fin : il manque « " + a + " » (" + TX.join(" | ") + ")"); }); if (!(await st()).pfv) pbs.push("fin : l'histoire doit être comptée comme vue"); if (!await has("pvagain") || !await has("again")) pbs.push("fin : ENCORE et le retour");
      await p.evaluate(() => { SAVE.pfc = 1; }); await pause(120); await look("fin-1-case"); if (!(await textes()).includes("1 CASE SUR 3, GARDÉE.")) pbs.push("fin, 1 case : « 1 CASE SUR 3, GARDÉE. » attendu (" + (await textes()).join(" | ") + ")");
      await p.evaluate(() => { SAVE.pfc = 0; }); await pause(120); await look("fin-0-case"); await seul("fin-0-case"); if (!(await textes()).includes("UNE CASE = UNE PREUVE")) pbs.push("fin, 0 case : la phrase qui dit ce qu'est une case (" + (await textes()).join(" | ") + ")"); await p.evaluate(() => { SAVE.pfc = 3; save(); }); await pause(90); }
    await tap("pvagain"); s = await plate("pva1"); if (s.wait || s.lock || s.fig.dr === null || !s.ppf) pbs.push("ENCORE : tout de suite au hasard, tordu, sans phrase d'arrivée");
    await tap("menu"); await pause(90); { const m = await menu(); if (!m || !/^PROUVE TON VIRAGE · 1 SUR 8$/.test(m.ou)) pbs.push("menu : il doit dire où on est (« " + (m && m.ou) + " »)"); await look("menu"); await tap("mn:go"); await pause(120); }
    await want(s.exit, "pva1"); await tap("go"); s = await question("pva1", false);
    await tap("menu"); await pause(90); { const m = await menu(); if (!m || !/COMMENT TU LE SAIS \?/.test(m.cons || "") || /\|/.test(m.cons || "")) pbs.push("menu, pendant la preuve : la consigne (« " + (m && m.cons) + " »)"); await look("menu-preuve"); await tap("mn:ville"); await until(q => q.ph === "city", "le menu ramène à la ville"); await pause(120); }
    /* ---------- la ville et le tableau, après ---------- */
    { const T2 = await textes(); await look("ville-apres"); if (!T2.includes("ÉTAPES : 26 SUR 29")) pbs.push("ville, après : « ÉTAPES : 26 SUR 29 » attendu (" + T2.filter(x => /ÉTAPES/.test(x)).join(" | ") + ")"); if (T2.join(" ").includes("LA SUITE : PROUVE TON VIRAGE")) pbs.push("ville, après : la suite annonce encore « prouve ton virage »"); }
    await table("tableau-apres"); await page(4); { const T2 = await textes(); await look("tableau-apres"); if (!T2.includes("3 CASES : VIRAGE PROUVÉ") && !T2.includes("VIRAGE PROUVÉ")) pbs.push("tableau, après : « 3 CASES : VIRAGE PROUVÉ » attendu (" + T2.join(" | ") + ")"); if (T2.filter(a => a === "DANS LE NOIR").length !== 2 || !T2.includes("ÉTAPE 28") || !T2.includes("ÉTAPE 29") || T2.some(a => /DANS TA VIE|CARNET/.test(a))) pbs.push("tableau, après : les étapes 28 et 29 restent dans le noir, sans dire leur nom (" + T2.join(" | ") + ")"); }   /* 0.45 */
    await tap("tpvr"); s = await plate("pva1"); if (!(await tab()).from) pbs.push("tableau : le retour n'est pas armé");
    await p.evaluate(() => api.press("again")); await pause(120); { const q = await st(), t = await tab(); if (q.ph !== "rails" || t.pg !== 4) pbs.push("tableau : une étape choisie dans le tableau y ramène, même page (" + q.ph + ", page " + (t.pg + 1) + ")"); }
    { const V = JSON.parse(JSON.stringify(TOUT)); V.pfv = true; V.pfc = 1; await poser(V); await table("tableau-vu"); await page(4); const T2 = await textes(); if (!T2.includes("VU : VIRAGE PROUVÉ")) pbs.push("tableau, 1 case : « VU : VIRAGE PROUVÉ » attendu (" + T2.join(" | ") + ")"); await tap("back"); await until(q => q.ph === "city", "la ville"); await pause(90); }
    /* ---------- la piste libre : 2 preuves sur 8 ; sans erreur, 1 lumière de plus ---------- */
    await tap("piste"); await until(q => q.ph === "piste", "la piste libre"); await pause(120); await tap("lv2"); let np = 0;
    for (let i = 1; i <= 8; i++) { s = await plate("piste" + i); const l0 = s.lum; if (s.tr !== 2) pbs.push("piste : niveau 2 attendu"); await want(s.exit, "piste" + i); await tap("go");
      if (s.ppf) { np++; if (np === 1) await look("piste-preuve-" + kind(s)); await preuve("piste" + i, np === 1, np <= 2); const l1 = (await st()).lum; if (l1 !== l0 + 2 + (np === 1 ? 0 : 1)) pbs.push("piste" + i + " : " + (np === 1 ? "un mot refusé : 2 lumières, pas 3" : "preuve sans erreur : 2 lumières + 1") + " (" + l0 + " → " + l1 + ")"); }
      else { const q = await until(q => q.wait === "eq" || q.pf, "piste" + i + " : le calcul affiché"); if (q.pf) pbs.push("piste" + i + " : une preuve est demandée sur un plateau qui n'en a pas"); await wt(450); await tap("go"); } }
    await until(q => q.ph === "tend", "la fin de la série"); await pause(200); await look("piste-fin"); if (np !== 2) pbs.push("piste libre : 2 preuves par série de 8 (" + np + ")");
    /* ---------- 480 preuves au hasard : chaque chose se touche là où elle est ; aucun nombre sur un autre ---------- */
    await tap("encore"); await plate("piste1");
    for (const kd of ["C", "L", "A", "E"]) {
      await p.evaluate(k => api.essaiP(k), kd); await pause(700); await look("hasard-" + kd);
      const bad = await p.evaluate(async kd => {
        const cut = (a, c) => Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x) > 2 && Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y) > 2, o = [];
        for (let i = 0; i < 120 && o.length < 5; i++) {
          const f = api.essaiP(kd), nm = kd + " " + f.join("/"); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const E = G.pf.els.slice(), need = G.pf.need;
          for (const id of need) { const e = E.find(x => x.id === id); if (!e) { o.push(nm + " : rien à toucher pour « " + id + " »"); continue; } G.pf.got = []; G.pf.nx = 0; pfTouch([e.x, e.y]); if (G.pf.got.join() !== id) o.push(nm + " : toucher « " + id + " » choisit « " + G.pf.got.join() + " »"); }
          G.pf.got = []; G.pf.nx = 0; G.msg = null; const q = E.find(x => x.id === "q"); if (!q) o.push(nm + " : le nombre du virage n'est pas là"); else { pfTouch([q.x, q.y]); if (G.pf.got.length || !G.msg) o.push(nm + " : toucher sa réponse choisit quelque chose"); } G.msg = null; G.pf.stray = 0; G.pf.help = false; G.pf.t = 0;
          const TN = api.txt().filter(t => /^(\d+°|\?)$/.test(t.s)); for (let a = 0; a < TN.length; a++) for (let c = a + 1; c < TN.length; c++) if (cut(TN[a], TN[c])) o.push(nm + " : " + TN[a].s + " sur " + TN[c].s);
          api.st().anc.forEach(a => { const d = Math.hypot(a.x - a.ax, a.y - a.ay); if (d > a.max + 0.5) o.push(nm + " : « " + a.s + " » loin de son angle"); });
        }
        return o; }, kd);
      bad.forEach(x => pbs.push("hasard : " + x));
    }
    /* ---------- ?virage y mène tout droit ---------- */
    await p.goto(URL0 + (vite ? "&" : "?") + "virage"); await pause(500); await p.evaluate(() => localStorage.clear()); await p.reload(); await pause(500); await tap("start"); s = await hello("pv1", /^TROUVE L'ANGLE\./, "direct", false); if (s.run !== "pvr") pbs.push("?virage : l'histoire ne s'ouvre pas");
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "VIRAGE : À REVOIR\n- " + pbs.join("\n- ") : "VIRAGE : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
