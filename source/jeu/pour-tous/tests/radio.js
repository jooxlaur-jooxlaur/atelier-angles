/* Le robot de LA RADIO (les noms des angles, début 0.16, 20 décembre 2026) : il joue en débutant, se trompe exprès, puis confirme la carte un autre jour.
   Il part d'une sauvegarde où toutes les cartes d'avant sont réussies (c'est la carte PARALLÈLES qui ouvre la radio).
   Ce qu'il vérifie en plus des contrôles communs (textes, boutons, garde-fou) :
   - rien n'est récité : le chapeau n'est à l'écran qu'après la route que le joueur a tracée lui-même ; le mot SOMMET vient après son 1er nom écrit ;
   - les phrases attendent le joueur ; chaque mauvaise route dit son pourquoi (pas de rail, tout droit, un autre angle, un autre sommet) ;
   - essayer (la route libre) n'est jamais compté ; l'aide vient par marches (le pourquoi, le sommet qui bat ou la route dessinée, la réponse au 3e raté) ;
   - un même angle accepte tous ses noms (les 2 sens, le point proche ou le point loin du bras) ;
   - la preuve à trou garde la forme du cahier (ON SAIT / le couple / DONC) ;
   - la carte LE NOM vient de 3 réussites du premier coup, se confirme un autre jour ; MES CARTES passe à 2 pages ; la piste libre a son bouton.
   NODE_PATH=… node pour-tous/tests/radio.js <dossier> [414|320|896couche|360|1280|568couche|393] [vite] */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-radio", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
const file = process.env.FICHIER ? path.resolve(process.env.FICHIER) : path.resolve(__dirname, "..", "debut-180.html");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] } });
  const errs = [], pbs = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const T = commun({ p, out, VP, pbs, vite }), { st, wt, look, until, tap, has, reste } = T;
  const URL0 = "file:///" + file.replace(/\\/g, "/") + (vite ? "?vite" : ""), plus = q => URL0 + (vite ? "&" : "?") + q;
  const rs = async () => (await st()).radio, ur = (f, why) => until(s => s.radio && f(s.radio), why).then(s => s.radio);
  const txt = re => p.evaluate(r => api.txt().some(t => new RegExp(r).test(t.s)), re.source);
  const moment = async id => { const s = await ur(q => q.id === id && q.mode === "pick" && !q.lock && !q.wait, "arriver au moment " + id); await wt(400); return s; };
  const lire = async (re, nm, garde) => { const s = await ur(q => q.wait && re.test(q.wait), "la phrase " + nm + " (" + re + ")"); await wt(500); await look(nm); if (garde) await reste("radioWait", 8, nm); await tap("r:go"); return s; };
  const point = async L => { const s = await rs(), q = s.pts[L]; if (!q) throw new Error("pas de point " + L); await p.mouse.click(q[0], q[1]); await p.waitForTimeout(40); };
  const pose = async () => ur(q => q.mode !== "fly", "la route arrivée");
  const nomme = async n => { for (const L of n) await point(L); return pose(); };
  const secteur = async key => { const s = await rs(), q = s.secs.find(x => x.key === key); await p.mouse.click(q.x, q.y); await p.waitForTimeout(60); return rs(); };
  const rate = async (n, re, nm, compte = true) => { const s0 = await rs(); const s = await nomme(n); await wt(250); await look(nm); if (s.k !== s0.k || s.mode !== "pick") pbs.push(nm + " : une mauvaise route fait passer"); if (!re.test(s.msg || "")) pbs.push(nm + " : le pourquoi attendu n'est pas dit (« " + s.msg + " »)"); if (compte ? s.falls !== s0.falls + 1 : s.falls !== s0.falls) pbs.push(nm + " : le raté est mal compté (" + s0.falls + " → " + s.falls + ")"); if (s.nm) pbs.push(nm + " : après un raté, les 3 cases doivent se vider"); return s; };
  const autreSec = (s, memeSommet = true) => { const t = s.secs.find(q => q.key === s.tgt[0]); return s.secs.find(q => !s.tgt.includes(q.key) && (q.v === t.v) === memeSommet && (!s.g || q.key !== s.g.key)); };
  const juste = async nm => {   // la bonne réponse, du premier coup (au hasard parmi les noms justes)
    const s = await rs(); if (nm) await look(nm);
    if (s.kind === "lire") await secteur(s.tgt[0]); else await nomme(s.oks[Math.floor(Math.random() * s.oks.length)]);
    const q = await ur(x => x.mode === "lit" || x.mode === "end" || x.k !== s.k, "réussir " + (nm || s.id)); if (q.k === s.k && q.mode === "lit" && q.wait) { if (s.kind === "trou" && !/^ON SAIT : .* ¶ \^[A-Z]{3} ET \^[A-Z]{3} (SONT OPPOSÉS PAR LE SOMMET|SONT SUPPLÉMENTAIRES)\. ¶ DONC \^[A-Z]{3} = /.test(q.wait)) pbs.push((nm || s.id) + " : la preuve finie n'a pas la forme du cahier, avec le vrai nom du couple (« " + q.wait + " »)"); if (s.kind === "trou" && s.ni) pbs.push((nm || s.id) + " : le vrai nom est présenté une 2e fois"); await wt(450); if (nm) await look(nm + "-fini"); await tap("r:go"); }
    return until(x => !x.radio || x.radio.k !== s.k || x.radio.mode === "end", "passer " + (nm || s.id));
  };
  const cartes = () => { const d = new Date(), t = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(), c = () => ({ day: t, ok: false }); return { cmd: true, card: c(), card2: c(), card3: c(), cases: 3, c2: 3, c3: 3, b1: 9, b2: 8, m4: { vu: true, hello: true, c: 3, card: c() }, pl: { vu: true, hello: true, c: 3, card: c(), pvu: true, pc: 3, pv: true, jv: true, zv: true, jhello: true, jc: 3, jcard: c() } }; };
  const ouvrir = async () => { for (let i = 0; i < 40 && !(await has("city")); i++) await p.waitForTimeout(100); await tap("city"); await until(s => s.ph === "city", "la ville"); await p.waitForTimeout(90); };
  try {
    /* ---------- sans la carte PARALLÈLES : la radio est fermée ---------- */
    await p.goto(URL0); await p.evaluate(c => { const o = JSON.parse(c); delete o.pl.jcard; localStorage.setItem("angles-180-debut", JSON.stringify(o)); }, JSON.stringify(cartes()));
    await p.reload(); await p.waitForTimeout(400); await ouvrir(); let s = await st(); if (s.rd.open) pbs.push("ville : la radio est ouverte sans la carte PARALLÈLES"); await tap("piste"); await p.waitForTimeout(120); if (await has("gradio")) pbs.push("piste libre : le bouton LA RADIO est là sans la carte PARALLÈLES"); await p.evaluate(() => api.press("gradio")); if ((await st()).ph === "radio") pbs.push("la radio s'ouvre sans la carte PARALLÈLES");
    /* ---------- la ville annonce la suite ---------- */
    await p.evaluate(c => localStorage.setItem("angles-180-debut", c), JSON.stringify(cartes())); await p.reload(); await p.waitForTimeout(400); await ouvrir(); await look("ville-la-suite"); s = await st(); if (!s.rd.open) pbs.push("ville : la radio n'est pas ouverte après la carte PARALLÈLES"); if (!(await txt(/LA SUITE : LA RADIO/))) pbs.push("ville : « LA SUITE : LA RADIO » n'est pas annoncé"); if (!(await txt(/^CONTINUER$/))) pbs.push("ville : le gros bouton devrait dire CONTINUER");
    await tap("start"); await lire(/LA RADIO\. D'ICI, ON GUIDE LES RIDERS SANS LES VOIR/, "histoire", true); if ((await st()).ph !== "radio") pbs.push("ville : CONTINUER ne mène pas à la radio");
    let g = await st(); if (!g.known.includes("lettres") || g.known.includes("chapeau") || g.known.includes("pli")) pbs.push("début : seules les lettres sont présentées (ni le pli, ni le chapeau)");
    await lire(/CHAQUE POINT A SA LETTRE/, "lettres");
    /* ---------- la route : le 1er geste ---------- */
    s = await moment("route"); if (!/TOUCHE A, PUIS O, PUIS B/.test(s.cap || "")) pbs.push("route : la consigne manque (« " + s.cap + " »)"); if (Object.keys(s.pts).length !== 5 || s.secs.length !== 4) pbs.push("route : la croix doit avoir 5 points et 4 angles");
    { const P = Object.values(s.pts); for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) < 46) pbs.push("route : 2 points sont trop près pour le doigt"); }
    await wt(1900); s = await rs(); if (!s.hand) pbs.push("route : la main ne montre pas le 1er point"); await look("route-main");
    await point("C"); s = await rs(); if (s.nm || !/D'ABORD A/.test(s.msg || "")) pbs.push("route : un autre point que A doit être refusé, avec quoi faire (« " + s.msg + " »)"); await look("route-dabord");
    await point("A"); s = await rs(); if (s.nm !== "A") pbs.push("route : la lettre touchée ne s'écrit pas"); if (!(await has("r:del"))) pbs.push("route : pas de bouton EFFACE après une lettre"); await look("route-une-lettre"); await tap("r:del"); s = await rs(); if (s.nm) pbs.push("route : EFFACE n'efface pas");
    await point("A"); await point("O"); await look("route-2-lettres"); await point("B");
    await lire(/LA ROUTE A, O, B PLIE EN O/, "route-plie", true); g = await st(); if (!g.known.includes("pli")) pbs.push("route : le pli doit être présenté quand il s'allume"); await lire(/DANS LE PLI : UN ANGLE/, "route-angle");
    /* ---------- la route libre : on essaie, rien n'est compté ---------- */
    s = await moment("libre"); await look("libre"); if (!/AUTRE ROUTE/.test(s.cap || "")) pbs.push("libre : la consigne manque");
    await rate("AOC", /A, O, C : TOUT DROIT\. PAS DE PLI/, "libre-tout-droit", false); await rate("ABO", /PAS DE RAIL DE A À B/, "libre-pas-de-rail", false); await rate("BOA", /B, O, A : LE MÊME ANGLE\. ESSAIE [A-D], O, [A-D]\./, "libre-meme-angle", false); await reste("radioMsg", 8, "libre (le pourquoi)");
    g = await st(); if (g.known.includes("chapeau")) pbs.push("libre : le chapeau est présenté avant que le joueur ait tracé sa route");
    await nomme("DOC"); await lire(/D, O, C : ELLE PLIE EN O\. UN AUTRE ANGLE/, "libre-plie"); await ur(q => q.wait && /CETTE ROUTE/.test(q.wait), "la phrase du nom"); g = await st(); if (g.known.includes("chapeau")) pbs.push("libre : le chapeau vient après « c'est le nom de l'angle »"); await lire(/CETTE ROUTE, C'EST LE NOM DE L'ANGLE : D O C/, "libre-nom", true);
    await lire(/ON L'ÉCRIT AVEC UN CHAPEAU : \^DOC/, "libre-chapeau", true); g = await st(); if (!g.known.includes("chapeau")) pbs.push("libre : le chapeau doit être présenté ici"); await lire(/LE CHAPEAU VEUT DIRE : ANGLE/, "libre-chapeau-dit");
    /* ---------- lire un nom : allumer l'angle ---------- */
    s = await moment("lire1"); await look("lire1"); if (!/UN RIDER EST DANS \^AOD\. ALLUME CET ANGLE/.test(s.cap || "")) pbs.push("lire1 : la consigne manque (« " + s.cap + " »)"); if (await has("r:del")) pbs.push("lire1 : pas de bouton EFFACE quand on allume");
    { const c0 = s.crew; let w = autreSec(s); s = await secteur(w.key); await wt(250); await look("lire1-rate"); if (s.falls !== 1 || !new RegExp("ÇA, C'EST \\^" + w.nm).test(s.msg || "")) pbs.push("lire1 : le raté doit dire le nom de l'angle touché (« " + s.msg + " »)"); await reste("radioMsg", 8, "lire1 (le pourquoi)");
      w = s.secs.filter(q => !s.tgt.includes(q.key))[1]; s = await secteur(w.key); await wt(250); await look("lire1-aide"); if (!s.help || s.given) pbs.push("lire1 : au 2e raté, la route demandée doit se dessiner (et rien de plus)");
      s = await secteur(w.key); await wt(250); await look("lire1-donne"); if (s.given !== true || !/PAS GRAVE\. \^AOD EST ICI/.test(s.msg || "")) pbs.push("lire1 : au 3e raté, la réponse est donnée (« " + s.msg + " »)"); s = await secteur(w.key); if (s.falls !== 3 || s.mode !== "pick") pbs.push("lire1 : une fois la réponse donnée, un autre angle ne fait plus rien");
      await secteur(s.tgt[0]); s = await lire(/\^AOD, C'EST LA ROUTE A, O, D\. L'ANGLE EST DANS SON PLI/, "lire1-dit"); if (s.crew !== c0 + 1) pbs.push("lire1 : le rider retrouvé n'est pas compté"); }
    s = await moment("lire2"); if (!/\^COB/.test(s.cap || "")) pbs.push("lire2 : le nom demandé manque"); await juste("lire2");
    /* ---------- écrire un nom ---------- */
    s = await moment("ecrire1"); await look("ecrire1"); if (!/OÙ EST CE RIDER \? DIS SON ANGLE : TOUCHE 3 POINTS/.test(s.cap || "")) pbs.push("ecrire1 : la consigne manque (« " + s.cap + " »)"); if (!["DOC", "COD"].every(n => s.oks.includes(n)) || s.oks.length !== 2) pbs.push("ecrire1 : les 2 sens doivent être acceptés, et eux seuls (" + s.oks + ")");
    await rate("ODC", /PAS DE RAIL DE D À C/, "ecrire1-sommet-devant"); s = await rate("DOB", /D, O, B : TOUT DROIT\. PAS DE PLI/, "ecrire1-tout-droit"); if (!s.help) pbs.push("ecrire1 : au 2e raté, le sommet doit battre");
    await nomme("COD"); s = await lire(/\^COD OU \^DOC : LE MÊME ANGLE, LU DANS LES 2 SENS/, "ecrire1-2-sens", true); await lire(/LA LETTRE DU MILIEU, C'EST LE SOMMET : LÀ OÙ ÇA PLIE/, "ecrire1-sommet");
    s = await moment("ecrire2"); await look("ecrire2"); if (s.vs[0] !== "S") pbs.push("ecrire2 : le sommet ne doit pas toujours s'appeler O");
    { const w = autreSec(s); s = await rate(w.nm, new RegExp("ÇA, C'EST \\^" + w.nm + "\\. LE RIDER EST À CÔTÉ"), "ecrire2-a-cote"); await rate(w.nm, /ÇA, C'EST/, "ecrire2-2e"); s = await rate(w.nm, /PAS GRAVE\. TOUCHE ., PUIS S, PUIS ./, "ecrire2-donne"); if (!s.given || s.given[1] !== "S") pbs.push("ecrire2 : au 3e raté, le nom est donné");
      const hors = Object.keys(s.pts).find(L => L !== s.given[0]); await point(hors); s = await rs(); if (s.nm) pbs.push("ecrire2 : une fois le nom donné, seul le bon point s'écrit"); for (const L of s.given) await point(L); await until(x => x.radio && x.radio.id !== "ecrire2", "passer ecrire2"); }
    /* ---------- 2 croisements : un bras porte 2 points ---------- */
    await lire(/2 CROISEMENTS/, "deux-phrase"); s = await moment("deux1"); await look("deux1"); if (Object.keys(s.pts).length !== 8 || s.vs.length !== 2) pbs.push("deux1 : 8 points, 2 sommets attendus"); if (!/\^BGD/.test(s.cap || "")) pbs.push("deux1 : le nom demandé (avec le point loin du bras) manque");
    { const P = Object.values(s.pts); for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) < 44) pbs.push("deux1 : 2 points sont trop près pour le doigt (" + Math.round(Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1])) + " px)"); }
    { const w = autreSec(s, false); s = await secteur(w.key); await wt(250); await look("deux1-autre-sommet"); if (s.falls !== 1 || !/ÇA, C'EST \^/.test(s.msg || "")) pbs.push("deux1 : l'angle de l'autre croisement doit être nommé"); await secteur(s.tgt[0]); await until(x => x.radio && x.radio.id !== "deux1", "passer deux1"); }
    s = await moment("deux2"); await look("deux2"); if (!["GHE", "EHG", "AHE", "EHA"].every(n => s.oks.includes(n)) || s.oks.length !== 4) pbs.push("deux2 : les 4 noms du même angle doivent être acceptés (" + s.oks + ")");
    await nomme("AHE"); await until(x => x.radio && x.radio.id === "autre", "passer deux2");
    s = await moment("autre"); await look("autre"); if (!/LE MÊME ANGLE : DONNE-LUI UN AUTRE NOM/.test(s.cap || "") || s.prev !== "AHE") pbs.push("autre : la consigne manque, ou le 1er nom n'est pas retenu");
    await rate("AHE", /C'EST LE MÊME NOM\. UN AUTRE/, "autre-meme-nom", false); await rate("AGC", /\^AGC EST EN G\. L'ANGLE ENTOURÉ EST EN H/, "autre-autre-sommet"); await rate("GAH", /G ET H SONT DU MÊME CÔTÉ DE A/, "autre-meme-cote");
    await nomme("EHG"); await lire(/\^AHE OU \^EHG : UN ANGLE PEUT AVOIR PLUSIEURS NOMS/, "autre-plusieurs", true); await lire(/LE SOMMET, LUI, RESTE AU MILIEU/, "autre-sommet");
    /* ---------- la preuve à trou, comme dans un cahier ---------- */
    /* 0.20 : une preuve écrite porte toujours le vrai nom du couple ; ce joueur ne l'a encore jamais vu : il est présenté juste avant, par une phrase qui attend */
    await lire(/UNE PREUVE, ÉCRITE COMME DANS UN CAHIER/, "trou-phrase", true); s = await rs(); if (s.nv.face || !s.ni) pbs.push("trou1 : le nom du couple doit être présenté avant la preuve, et n'être noté vu qu'une fois sa phrase lue (" + JSON.stringify(s.nv) + ")");
    await lire(/^EN FACE\. DANS UN CAHIER, ON ÉCRIT : OPPOSÉS PAR LE SOMMET\.$/, "trou-le-vrai-nom", true); await lire(/IL Y MANQUE UN ANGLE\. TROUVE-LE/, "trou-phrase-2");
    s = await moment("trou1"); await look("trou1"); if (!/^ON SAIT : \^(AOB|BOA) = 65°\. ¶ \^(AOB|BOA) ET \? SONT OPPOSÉS PAR LE SOMMET\. ¶ DONC \? = 65°\.$/.test(s.cap || "")) pbs.push("trou1 : la preuve à trou doit s'écrire avec le vrai nom du couple (« " + s.cap + " »)"); if (s.nv.face !== 1) pbs.push("trou1 : le nom présenté doit être noté vu (" + JSON.stringify(s.nv) + ")");
    { const o = await p.evaluate(() => JSON.parse(localStorage.getItem("angles-180-debut")).pl.nv); if (!o || o.face !== 1) pbs.push("trou1 : le nom vu doit être gardé sur l'appareil"); }
    await rate(s.g.nm, /CELUI-LÀ, ON LE SAIT DÉJÀ/, "trou1-le-donne"); await rate("BOC", /\^BOC N'EST PAS EN FACE DE \^/, "trou1-voisin");
    await nomme("COD"); s = await lire(/^ON SAIT : \^(AOB|BOA) = 65°\. ¶ \^(AOB|BOA) ET \^COD SONT OPPOSÉS PAR LE SOMMET\. ¶ DONC \^COD = 65°\.$/, "trou1-fini", true);
    await lire(/^2 ANGLES QUI FONT 180° ENSEMBLE\. ON ÉCRIT : SUPPLÉMENTAIRES\.$/, "trou2-le-vrai-nom", true);
    s = await moment("trou2"); if (s.nv.line !== 1) pbs.push("trou2 : SUPPLÉMENTAIRES doit être noté vu (" + JSON.stringify(s.nv) + ")"); await look("trou2"); { const d = s.g.deg, v = 180 - d; if (s.val !== v || !new RegExp("ET \\? SONT SUPPLÉMENTAIRES\\. ¶ DONC \\? = 180° − " + d + "° = " + v + "°\\.$").test(s.cap || "")) pbs.push("trou2 : le calcul doit être une soustraction depuis 180° (« " + s.cap + " »)"); if (s.tgt.length !== 2) pbs.push("trou2 : sur la ligne droite, les 2 voisins sont justes");
      const opp = s.secs.find(q => q.v === s.g.v && q.key !== s.g.key && !s.tgt.includes(q.key)); await rate(opp.nm, /EST EN FACE DE \^[A-Z]{3} : ÉGAUX, PAS 180° ENSEMBLE\.$/, "trou2-en-face"); await nomme(s.secs.find(q => q.key === s.tgt[1]).nm); await lire(new RegExp("DONC \\^[A-Z]{3} = 180° − " + d + "° = " + v + "°\\.$"), "trou2-fini"); }
    /* ---------- le mélange : 3 réussites du premier coup = la carte ---------- */
    await lire(/SANS AIDE\. 3 RÉUSSITES DU PREMIER COUP : TA CARTE/, "mix-phrase", true); s = await moment("mix1"); if (!(await st()).rd.vu) pbs.push("mélange : l'histoire doit être notée comme vue"); await look("mix1");
    if (s.kind === "lire") { const w = autreSec(s) || autreSec(s, false); await secteur(w.key); } else { const w = autreSec(s) || autreSec(s, false); await nomme(w.nm); } s = await rs(); if (s.falls !== 1) pbs.push("mélange : le raté exprès n'est pas compté"); await juste(); s = await rs(); if (s.cases !== 0) pbs.push("mélange : une réussite après un raté ne donne pas de case");
    { const vus = {}; for (let i = 0; i < 3; i++) { s = await ur(q => q.mode === "pick" && !q.lock && !q.wait, "le moment suivant du mélange"); await wt(350); vus[s.kind] = (vus[s.kind] || 0) + 1; await juste("mix-" + s.id); } console.log("mélange : " + JSON.stringify(vus)); }
    s = await ur(q => q.mode === "end", "la fin (carte)"); await wt(2400); await look("carte-reussie"); if (!s.card || s.card.ok || !s.show) pbs.push("fin : la carte LE NOM doit être réussie (pas encore confirmée)"); if (!(await txt(/^CARTE RÉUSSIE$/)) || !(await txt(/^LE NOM$/))) pbs.push("fin : « CARTE RÉUSSIE » et la carte LE NOM manquent à l'écran");
    await tap("again"); await until(x => x.ph === "city", "la ville après la carte"); await wt(200); await look("ville-apres"); if (await txt(/LA SUITE : LA RADIO/)) pbs.push("ville : la radio est encore annoncée après la carte");
    /* ---------- mes cartes : 7 cartes, 2 pages ---------- */
    await tap("carnet"); await until(x => x.ph === "carnet", "mes cartes"); await wt(200); await look("mes-cartes-page-1"); if (!(await has("cpage")) || !(await txt(/^PAGE 1 SUR 2$/))) pbs.push("mes cartes : avec 7 cartes, il faut 2 pages"); await tap("cpage"); await wt(150); await look("mes-cartes-page-2"); if (!(await txt(/^PAGE 2 SUR 2$/)) || !(await txt(/^REBOND$/))) pbs.push("mes cartes : la page 2 doit montrer la 7e carte"); await tap("cpage"); await wt(100); if (!(await txt(/^LE NOM$/))) pbs.push("mes cartes : la carte LE NOM manque en page 1"); await tap("back"); await until(x => x.ph === "city", "la ville"); await p.waitForTimeout(140);
    /* ---------- la piste libre : LA RADIO, encore et encore (au doigt, puis au clavier) ---------- */
    await tap("piste"); await until(x => x.ph === "piste", "la piste libre"); await wt(200); await look("piste-radio"); for (const id of ["lv1", "lv2", "lv3", "gplan", "gpreuve", "gradio", "back"]) if (!(await has(id))) pbs.push("piste libre : il manque " + id);
    { const kinds = {}, lum0 = (await st()).lum; let n = 0;
      for (let tour = 0; tour < 3; tour++) { await tap("gradio"); s = await ur(q => q.run === "encore" && q.mode === "pick" && !q.lock, "la radio, encore"); if (s.wait) pbs.push("encore : pas de phrase d'accueil quand on revient"); if (!(s.nv.face >= 1 && s.nv.line >= 1)) pbs.push("encore : les 2 noms présentés dans l'histoire doivent rester notés vus (" + JSON.stringify(s.nv) + ")");
        for (let i = 0; i < 4; i++) { s = await ur(q => q.mode === "pick" && !q.lock && !q.wait, "encore " + (i + 1)); await wt(300); kinds[s.kind] = (kinds[s.kind] || 0) + 1; n++;
          { const P = Object.entries(s.pts); for (let a = 0; a < P.length; a++) for (let c = a + 1; c < P.length; c++) { const d = Math.hypot(P[a][1][0] - P[c][1][0], P[a][1][1] - P[c][1][1]); if (d < 44) pbs.push("encore : les points " + P[a][0] + " et " + P[c][0] + " sont à " + Math.round(d) + " px (trop près pour le doigt)"); } }
          if (tour === 2 && s.kind !== "lire") { const nmk = s.oks[0]; await look("clavier-" + s.kind); await p.keyboard.press(nmk[0]); await p.keyboard.press(nmk[1]); let q = await rs(); if (q.nm !== nmk.slice(0, 2)) pbs.push("clavier : les lettres tapées ne s'écrivent pas"); await p.keyboard.press("Backspace"); q = await rs(); if (q.nm !== nmk[0]) pbs.push("clavier : Retour arrière n'efface pas"); await p.keyboard.press(nmk[1]); await p.keyboard.press(nmk[2]); q = await ur(x => x.mode === "lit" || x.k !== s.k || x.mode === "end", "réussir au clavier"); if (q.k === s.k && q.wait) { await wt(450); await p.keyboard.press("Enter"); } await until(x => !x.radio || x.radio.k !== s.k || x.radio.mode === "end", "passer (clavier)"); }
          else if (tour === 2) { const i0 = s.secs.findIndex(q => q.key === s.tgt[0]); for (let j = 0; j <= i0; j++) await p.keyboard.press("ArrowRight"); let q = await rs(); if (!q.kb || q.curS !== i0) pbs.push("clavier : les flèches ne choisissent pas l'angle"); await look("clavier-lire"); await p.keyboard.press("Enter"); await until(x => !x.radio || x.radio.k !== s.k || x.radio.mode === "end", "passer (clavier, lire)"); }
          else await juste("encore-" + (tour + 1) + "-" + (i + 1)); }
        s = await ur(q => q.mode === "end", "la fin (encore)"); await wt(1500); if (tour === 0) { await look("encore-fin"); if (!(await txt(/^\+ 4 LUMIÈRES$/))) pbs.push("encore : la fin doit dire les lumières gagnées"); } await tap("again"); await until(x => x.ph === "city", "la ville"); await p.waitForTimeout(140); await tap("piste"); await until(x => x.ph === "piste", "la piste libre"); await wt(120); }
      { const l1 = (await st()).lum; if (l1 !== lum0 + 12) pbs.push("encore : 12 réussites du premier coup doivent allumer 12 lumières (" + (l1 - lum0) + ")"); }
      console.log("encore : " + n + " figures au hasard, " + JSON.stringify(kinds)); }
    /* ---------- le bouton VILLE garde ce qui est gagné ---------- */
    await tap("gradio"); await ur(q => q.mode === "pick", "la radio"); await p.waitForTimeout(140); await tap("r:quit"); await until(x => x.ph === "city", "la ville par le bouton VILLE"); s = await st(); if (!s.rd.card) pbs.push("VILLE : la carte gagnée a disparu");
    /* ---------- un autre jour : la carte se confirme ---------- */
    await p.goto(plus("demain")); await p.waitForTimeout(400); await ouvrir(); await look("demain-ville"); if (!(await txt(/^CONFIRMER$/))) pbs.push("demain : la ville devrait proposer CONFIRMER"); s = await st(); if (!s.rd.conf) pbs.push("demain : la carte LE NOM devrait pouvoir se confirmer");
    { let guard = 0; while (guard++ < 8) { await tap("start"); const q = await until(x => x.ph !== "city", "quitter la ville"); if (q.ph === "radio") break; await p.evaluate(() => { const o = JSON.parse(localStorage.getItem("angles-180-debut")); ["card", "card2", "card3"].forEach(k => { if (o[k]) o[k].ok = true; }); if (o.m4 && o.m4.card) o.m4.card.ok = true; if (o.pl) { if (o.pl.card) o.pl.card.ok = true; if (o.pl.jcard) o.pl.jcard.ok = true; } localStorage.setItem("angles-180-debut", JSON.stringify(o)); }); await p.reload(); await p.waitForTimeout(400); await ouvrir(); } }   // (les autres cartes passent avant : le robot les confirme d'un coup, ce n'est pas son sujet)
    await lire(/CONFIRME TA CARTE : 2 ANGLES SANS AIDE/, "demain-phrase"); s = await rs(); if (s.run !== "conf" || s.n !== 2) pbs.push("demain : 2 angles à confirmer attendus"); await juste("demain-1"); await ur(q => q.mode === "pick" && !q.wait && q.k === 1, "le 2e angle à confirmer"); await wt(300); await juste("demain-2");
    s = await ur(q => q.mode === "end", "la fin (confirmation)"); await wt(2400); await look("carte-confirmee"); if (!s.card || !s.card.ok) pbs.push("demain : la carte LE NOM devrait être confirmée"); if (!(await txt(/^CARTE CONFIRMÉE$/))) pbs.push("demain : « CARTE CONFIRMÉE » manque");
    /* ---------- ?radio : l'adulte entre sans les cartes d'avant, et sa partie ne change pas ---------- */
    await p.evaluate(() => localStorage.removeItem("angles-180-debut")); await p.goto(plus("radio")); await p.waitForTimeout(400); await tap("start"); await lire(/LA RADIO\. D'ICI/, "direct-histoire"); s = await st(); if (s.ph !== "radio" || s.card3 || s.rd.card) pbs.push("?radio : on doit entrer à la radio sans recevoir de carte");
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "RADIO : À REVOIR\n- " + pbs.join("\n- ") : "RADIO : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
