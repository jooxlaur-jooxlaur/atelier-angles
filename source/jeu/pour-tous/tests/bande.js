/* Le robot des MIROIRS (la bande, le rebond) : il joue en débutant, puis confirme la carte un autre jour (19 décembre 2026).
   Il part d'une sauvegarde où les 2 cartes des Rails sont réussies (c'est ce qui ouvre les Miroirs dans la ville).
   Ce qu'il vérifie en plus des contrôles communs (textes, boutons, garde-fou) :
   - aucun nombre de rebond n'est à l'écran avant le tir « mesure » (la leçon de Rebonds 0.2 : un nombre affiché n'est pas compris) ;
   - les phrases attendent le joueur ; viser la lampe d'un dessin tordu ne fait jamais gagner ; chaque raté dit son pourquoi ;
   - l'aide vient par marches (le calcul à trous, puis la réponse au 3e raté) ; la carte REBOND vient de 3 réussites du premier coup.
   NODE_PATH=… node pour-tous/tests/bande.js <dossier> [414|320|896couche|360|1280|568couche] [vite] */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-bande", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
const file = process.env.FICHIER ? path.resolve(process.env.FICHIER) : path.resolve(__dirname, "..", "debut-180.html");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] } });
  const errs = [], pbs = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const T = commun({ p, out, VP, pbs, vite }), { st, wt, look, until, tap, has, reste } = T;
  const URL0 = "file:///" + file.replace(/\\/g, "/") + (vite ? "?vite" : "");
  const bs = async () => (await st()).bande, ub = (f, why) => until(s => s.bande && f(s.bande), why).then(s => s.bande);
  const tir = async id => { const s = await ub(q => q.id === id && q.mode === "aim" && !q.lock, "arriver au tir " + id); await wt(500); return s; };
  const aimTo = async a => {   // viser au doigt : le rider tourne autour du point du mur
    const s = await bs(), R = s.r * 0.8, pt = t => { const u = -s.s * R * Math.cos(t * Math.PI / 180), v = R * Math.sin(t * Math.PI / 180); return s.hz ? [s.cx + u, s.cy + v] : [s.cx + v, s.cy + u]; }, k = Math.max(2, Math.ceil(Math.abs(a - s.a) / 10));
    await p.mouse.move(...pt(s.a)); await p.mouse.down(); for (let i = 1; i <= k; i++) await p.mouse.move(...pt(s.a + (a - s.a) * i / k)); await p.mouse.up(); await p.waitForTimeout(40);
    const q = await bs(); if (q.a !== a) pbs.push("viser : l'angle réglé est " + q.a + " au lieu de " + a);
  };
  const aimPred = async a => {   // montrer où la balle repartira : on tourne le chemin de sortie, de l'autre côté du point du mur
    const s = await bs(), R = s.r * 0.8, pt = t => { const u = s.s * R * Math.cos(t * Math.PI / 180), v = R * Math.sin(t * Math.PI / 180); return s.hz ? [s.cx + u, s.cy + v] : [s.cx + v, s.cy + u]; }, k = Math.max(2, Math.ceil(Math.abs(a - s.pa) / 10));
    await p.mouse.move(...pt(s.pa)); await p.mouse.down(); for (let i = 1; i <= k; i++) await p.mouse.move(...pt(s.pa + (a - s.pa) * i / k)); await p.mouse.up(); await p.waitForTimeout(40);
    const q = await bs(); if (q.pa !== a) pbs.push("prédire : l'angle montré est " + q.pa + " au lieu de " + a); if (q.a !== s.a) pbs.push("prédire : le tireur a bougé pendant la prédiction");
  };
  const rate = async (a, re, nm) => { const s0 = await bs(); await aimTo(a); await look(nm + "-regle"); await tap("b:go"); const s = await ub(q => q.mode === "aim" && q.falls > s0.falls, "le raté " + nm); await wt(300); await look(nm + "-pourquoi"); if (s.k !== s0.k) pbs.push(nm + " : un tir raté fait passer"); if (!re.test(s.msg || "")) pbs.push(nm + " : le pourquoi attendu n'est pas dit (« " + s.msg + " »)"); return s; };
  const lire = async (re, nm, garde) => { const s = await ub(q => q.wait && q.wait !== "eq" && re.test(q.wait), "la phrase " + nm + " (" + re + ")"); await wt(500); await look(nm); if (garde) await reste("bandeWait", 8, nm); await tap("b:go"); return s; };
  const touche = async (a, nm, phrase) => {   // un tir juste : la lampe s'allume ; (figures) la phrase ou le calcul attend, puis SUITE
    const s0 = await bs(); if (s0.given) await ub(q => q.a === s0.e, "le tireur se pose sur la réponse (" + nm + ")"); else await aimTo(a); await look(nm + "-juste"); await tap("b:go");
    if (phrase) { const s = await ub(q => q.lit && q.wait, "la lampe allumée " + nm); await wt(500); await look(nm + "-allumee"); if (phrase === "eq" ? s.wait !== "eq" : !phrase.test(s.wait)) pbs.push(nm + " : après la lampe, il manque " + phrase + " (« " + s.wait + " »)"); await tap("b:go"); }
    return until(s => !s.bande || s.bande.k > s0.k || s.bande.mode === "end", "passer " + nm);
  };
  const ouvrir = async () => { await tap("city"); await until(s => s.ph === "city", "la ville"); await p.waitForTimeout(90); };
  try {
    await p.goto(URL0); await p.evaluate(() => { const d = new Date(), t = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); localStorage.setItem("angles-180-debut", JSON.stringify({ cmd: true, card: { day: t, ok: false }, card2: { day: t, ok: false }, cases: 3, c2: 3, b1: 9, b2: 8 })); });
    await p.reload(); await p.waitForTimeout(400); await ouvrir(); await look("ville-miroirs-ouverts"); let s = await st(); if (!s.m4.open) pbs.push("ville : les Miroirs ne sont pas ouverts");
    await tap("start"); await lire(/DES RIDERS ATTENDENT DANS LE NOIR/, "histoire", true); s = await tir("geste"); if ((await st()).ph !== "bande") pbs.push("ville : CONTINUER ne mène pas aux Miroirs");
    /* ---------- le geste, sans nombre ---------- */
    let g = await st(); if (g.known.includes("barc") || g.known.includes("blampe")) pbs.push("geste : un nombre de rebond est déjà présenté"); if (!s.full) pbs.push("geste : pas de pointillé entier");
    await wt(1800); s = await bs(); if (!s.hand) pbs.push("geste : la main ne montre pas le geste"); await look("geste-main");
    await tap("b:go"); s = await ub(q => q.falls === 1 && q.mode === "aim", "le 1er raté"); await wt(300); await look("geste-rate"); if (!/POINTILLÉ/.test(s.msg || "")) pbs.push("geste : le raté ne dit pas quoi faire");
    await touche(60, "geste");
    s = await tir("geste2"); if (s.full) pbs.push("geste2 : le pointillé ne doit aller que jusqu'au mur"); await look("geste2");
    await rate(45, /TRACE/, "geste2-1"); await rate(55, /TRACE/, "geste2-2"); s = await rate(70, /PAS GRAVE. SUIS LE POINTILLÉ/, "geste2-3"); if (!s.full) pbs.push("geste2 : 3 ratés sans le pointillé entier"); await touche(30, "geste2");
    /* ---------- la mesure : les nombres naissent du tir du joueur ---------- */
    s = await tir("mesure"); await look("mesure"); if (!/TIRE OÙ TU VEUX/.test(s.cap || "")) pbs.push("mesure : la consigne manque"); await aimTo(40); await tap("b:go");
    await lire(/ELLE ARRIVE À 40°/, "mesure-arrive", true); await lire(/ELLE REPART À 40°/, "mesure-repart");
    s = await ub(q => q.mode === "aim" && q.m1 === 40 && !q.wait, "le 2e tir de mesure"); await wt(300); await look("mesure-2e"); if (!/AUTRE ANGLE/.test(s.cap || "")) pbs.push("mesure : le 2e tir n'est pas demandé");
    await tap("b:go"); await wt(300); s = await bs(); if (!/BOUGE PLUS LOIN/.test(s.msg || "") || s.mode !== "aim") pbs.push("mesure : le même angle doit être refusé, avec le pourquoi"); await look("mesure-meme-angle");
    if (!s.old) pbs.push("mesure : la 1re trace ne reste pas"); await aimTo(65); await tap("b:go"); await lire(/ELLE ARRIVE À 65°/, "mesure-arrive-2");
    s = await ub(q => q.pm && !q.wait, "la prédiction"); await wt(300); await look("mesure-predire"); if (!/ELLE REPART OÙ \? MONTRE-LE, PUIS TIRE/.test(s.cap || "") || s.pa === 65) pbs.push("mesure : la prédiction n'est pas demandée, ou elle est déjà sur la réponse");
    await aimPred(65); await look("mesure-predire-regle"); await tap("b:go"); await lire(/ELLE REPART À 65°\. COMME TU L'AS MONTRÉ\./, "mesure-repart-2"); await lire(/UN REBOND : ELLE REPART COMME ELLE ARRIVE/, "mesure-regle", true);
    /* ---------- les figures : avec aide, puis tordu, puis le trait droit ---------- */
    s = await tir("aide1"); await look("aide1"); g = await st(); if (!g.known.includes("blampe") || s.dr !== null || !s.vu) pbs.push("aide1 : dessin vrai, le nombre de la lampe présenté, la règle notée comme vue");
    await rate(50, /ELLE REPART COMME ELLE ARRIVE. TU ARRIVES À 50°, LA LAMPE EST À 35°/, "aide1-rate"); await reste("bandeMsg", 8, "aide1 (le pourquoi)"); await touche(35, "aide1", /ARRIVE À 35°, REPART À 35°/);
    await lire(/CE DESSIN EST TORDU/, "tordu-phrase", true); s = await tir("tordu"); await look("tordu"); await rate(s.dr, /LE DESSIN EST TORDU : LA VUE MENT. LIS LE NOMBRE/, "tordu-vise-la-lampe"); await touche(65, "tordu", /ARRIVE À 65°/);
    s = await tir("ligne"); await look("ligne"); g = await st(); if (!s.skel || !s.lin || s.x !== 125 || s.dr !== null || !g.known.includes("blin")) pbs.push("ligne : dessin vrai, 125° donné de l'autre côté du mur, et le calcul à trous");
    await rate(35, /LE MUR EST UNE LIGNE DROITE : 125° \+ \? = 180°/, "ligne-rate"); await touche(55, "ligne", "eq");
    s = await tir("droit"); await look("droit"); g = await st(); if (!s.skel || !s.perp || s.x !== 50 || !g.known.includes("bperp")) pbs.push("droit : il faut le trait droit, 50° donné, et le calcul à trous");
    await rate(50, /50°, C'EST DEPUIS LE TRAIT DROIT/, "droit-recopie"); await touche(40, "droit", "eq");
    s = await tir("droit2"); await look("droit2"); if (s.skel) pbs.push("droit2 : le calcul à trous est déjà là"); s = await rate(s.dr, /LE DESSIN EST TORDU : LA VUE MENT. CALCULE/, "droit2-vise"); if (!s.skel) pbs.push("droit2 : pas de calcul à trous après le 1er raté");
    await rate(65, /65°, C'EST DEPUIS LE TRAIT DROIT/, "droit2-recopie"); s = await rate(80, /PAS GRAVE. 65° \+ 25° = 90°/, "droit2-3e"); if (!s.given) pbs.push("droit2 : 3e raté sans la réponse"); await touche(25, "droit2-donnee", "eq");
    /* ---------- sans aide : les 3 cases de la carte REBOND ---------- */
    await lire(/SANS AIDE. 3 RÉUSSITES DU PREMIER COUP : TA CARTE/, "mix-phrase", true); s = await tir("mix1"); await look("mix1"); if (s.dr === null || s.skel) pbs.push("mix1 : il faut un dessin tordu, sans aide"); let vus = s.lin ? "L" : s.perp ? "P" : "D";
    await rate(s.dr, /LE DESSIN EST TORDU/, "mix1-vise"); await touche(s.e, "mix1", s.calc ? "eq" : /ARRIVE À/); s = await bs(); if (s.cases !== 0) pbs.push("mix1 : une case est donnée après un raté");
    for (let i = 2; i <= 4; i++) { s = await tir("mix" + i); vus += s.lin ? "L" : s.perp ? "P" : "D"; if (i === 2) await look("mix2"); await touche(s.e, "mix" + i, s.calc ? "eq" : /ARRIVE À/); }
    if (!/P/.test(vus) || !/D/.test(vus) || !/L/.test(vus)) pbs.push("mix : les 3 façons doivent être mélangées (" + vus + ")");
    s = await ub(q => q.mode === "end", "la fin (la carte)"); await wt(1800); await look("fin-carte"); if (!s.card || s.card.ok || !s.show || s.cases !== 3) pbs.push("fin : la carte REBOND doit être réussie, pas encore confirmée"); if (!await has("again")) pbs.push("fin : pas de bouton LA VILLE");
    await tap("again"); await until(s => s.ph === "city", "le retour à la ville"); await p.waitForTimeout(90); await look("ville-apres"); s = await st(); if (s.m4.lit !== 1) pbs.push("ville : le quartier des Miroirs n'est pas allumé");
    await tap("carnet"); await until(s => s.ph === "carnet", "mes cartes"); await p.waitForTimeout(90); await look("mes-cartes-3"); await tap("back"); await p.waitForTimeout(120);
    /* ---------- rejouer le même jour, puis un autre jour : la carte se confirme ---------- */
    await tap("m3"); s = await tir("encore1"); if (s.run !== "encore" || s.n !== 4) pbs.push("rejouer : 4 tirs mélangés, sans redonner la carte"); await look("encore1");
    await p.goto(URL0 + (vite ? "&" : "?") + "demain"); await p.waitForTimeout(400); await ouvrir(); await tap("m3"); await lire(/CONFIRME TA CARTE : 2 TIRS SANS AIDE/, "conf-phrase"); s = await tir("conf1"); if (s.run !== "conf" || s.n !== 2) pbs.push("demain : 2 tirs sans aide pour confirmer");
    await touche(s.e, "conf1", s.calc ? "eq" : /ARRIVE À/); s = await tir("conf2"); await touche(s.e, "conf2", s.calc ? "eq" : /ARRIVE À/);
    s = await ub(q => q.mode === "end", "la fin de la confirmation"); await wt(1800); await look("conf-fin"); if (!s.card.ok || !s.show) pbs.push("demain : 2 réussites du premier coup ne confirment pas la carte REBOND");
    /* ---------- au clavier ---------- */
    await tap("again"); await until(s => s.ph === "city", "la ville"); await p.waitForTimeout(90); await tap("m3"); s = await tir("encore1"); const a0 = s.a; const kk = a0 <= 70 ? ["ArrowRight", 10] : ["ArrowLeft", -10]; await p.keyboard.press(kk[0]); await p.keyboard.press(kk[0]); await p.waitForTimeout(80); s = await bs(); if (s.a !== a0 + kk[1]) pbs.push("clavier : 2 flèches ne tournent pas de 10 (" + s.a + ")");
    await tap("b:quit"); s = await until(s => s.ph === "city", "VILLE ramène à la ville"); await look("ville-fin");
    /* ---------- une prédiction qui ne tombe pas juste : jamais jugée ---------- */
    await p.goto(URL0); await p.waitForTimeout(500);   /* (0.33 : laisser le jeu finir sa propre sauvegarde du début avant de poser celle du robot ; 1 passage sur 150 lançait sinon les Miroirs déjà gagnés) */ await p.evaluate(() => { const d = new Date(), t = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); localStorage.setItem("angles-180-debut", JSON.stringify({ cmd: true, card: { day: t, ok: false }, card2: { day: t, ok: false }, cases: 3, c2: 3, b1: 9, b2: 8 })); });
    await p.reload(); await p.waitForTimeout(400); await ouvrir(); await tap("m3"); await lire(/DES RIDERS ATTENDENT/, "bis-histoire"); await tir("geste"); await touche(60, "bis-geste"); await tir("geste2"); await touche(30, "bis-geste2");
    await tir("mesure"); await aimTo(40); await tap("b:go"); await lire(/ELLE ARRIVE À 40°/, "bis-arrive"); await lire(/ELLE REPART À 40°/, "bis-repart"); await ub(q => q.mode === "aim" && q.m1 === 40 && !q.wait, "le 2e tir (bis)"); await aimTo(65); await tap("b:go"); await lire(/ELLE ARRIVE À 65°/, "bis-arrive-2");
    s = await ub(q => q.pm && !q.wait, "la prédiction (bis)"); const montre = s.pa; await tap("b:go"); s = await lire(/^ELLE REPART À 65°$/, "bis-prediction-a-cote"); if (s.pred !== montre) pbs.push("prédiction à côté : ce qu'il avait montré ne reste pas à l'écran"); await lire(/UN REBOND : ELLE REPART COMME ELLE ARRIVE/, "bis-regle"); await tir("aide1");
    /* ---------- ?miroirs : l'adulte entre sans les cartes des Rails, et sa partie des Rails ne change pas ---------- */
    await p.evaluate(() => localStorage.removeItem("angles-180-debut")); await p.goto(URL0 + (vite ? "&" : "?") + "miroirs"); await p.waitForTimeout(400); await tap("start"); await lire(/DES RIDERS ATTENDENT/, "direct-histoire"); s = await st(); if (s.ph !== "bande" || s.card || s.card2) pbs.push("?miroirs : on doit entrer dans les Miroirs sans recevoir les cartes des Rails");
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "BANDE : À REVOIR\n- " + pbs.join("\n- ") : "BANDE : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
