/* Le robot des PARALLÈLES (0.10, 20 décembre 2026) : il joue en débutant le 5e quartier des Rails (après la carte CROIX et le pouvoir de la preuve).
   Ce qu'il vérifie en plus des contrôles communs (textes, boutons, garde-fou) :
   - les 2 croisements de l'histoire tiennent à l'écran ; aucun vrai nom ni « le Z » avant la règle ;
   - le pari : rien n'est jugé (ni raté, ni allumé), la même phrase que le pari soit juste ou non ;
   - le calque : il part du 1er croisement, suit le doigt, se pose sur l'autre ; le plan et le pavé ne répondent pas pendant ce temps ;
     si rien ne bouge, un bouton vient ; au clavier : les flèches ; un pari juste allume l'angle, un pari faux le laisse à écrire ;
   - chaque pourquoi (à la même place, à l'œil sur un plan tordu, le Z, recopier alors que les rails ne sont pas parallèles) ;
   - le Z ne se montre qu'après ses 2 nombres ; les plans au hasard : un croisement sans nombre, une cible par croisement ;
   - un croisement sans nombre allumé du premier coup = une case ; 3 cases = la carte PARALLÈLES, ses vrais noms après ; la ville (6 quartiers), mes cartes (6) ;
   - rejouer, le grand plan qui reçoit des rails parallèles, un autre jour (la carte se confirme), ?paral.
   NODE_PATH=… node pour-tous/tests/paral.js <dossier> [414|320|896couche|360|1280|568couche] [vite] */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-paral", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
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
      const s = await ps(), q = s.nodes[n].sec[k], v = s.view, inn = (x, y) => x > v[0] + 34 && x < v[0] + v[2] - 34 && y > v[1] + 24 && y < v[1] + v[3] - 24; if (inn(q.x, q.y) && inn(q.lx, q.ly)) return true;
      const mx = (q.x + q.lx) / 2, my = (q.y + q.ly) / 2, c = (a, m) => Math.max(-m, Math.min(m, a)), dx = c(v[0] + v[2] / 2 - mx, v[2] / 2 - 24), dy = c(v[1] + v[3] / 2 - my, v[3] / 2 - 24); if (Math.hypot(dx, dy) < 12) return true;
      await glisse(dx, dy);
    }
    pbs.push("se promener : l'angle " + n + "/" + k + " n'arrive jamais à l'écran"); return false;
  };
  const touche = async (n, k) => { await voir(n, k); const s = await ps(), q = s.nodes[n].sec[k]; await p.mouse.click(q.x, q.y); await p.waitForTimeout(50); return ps(); };
  const ecris = async v => { for (const d of String(v)) await tap("p:d" + d); await p.waitForTimeout(30); const s = await ps(); if (s.typed !== String(v)) pbs.push("écrire : « " + s.typed + " » au lieu de « " + v + " »"); };
  const choisi = async (n, k, nm) => { let s = await ps(); if (!s.sel || s.sel[0] !== n || s.sel[1] !== k) s = await touche(n, k); if (!s.sel || s.sel[0] !== n || s.sel[1] !== k) pbs.push(nm + " : l'angle touché n'est pas choisi"); return s; };
  const rate = async (n, k, v, re, nm) => { const s0 = await choisi(n, k, nm); await ecris(v); await tap("p:go"); await p.waitForTimeout(60); const s = await ps(); await look(nm + "-pourquoi"); if (s.nodes[n].sec[k].lit) pbs.push(nm + " : une réponse fausse allume l'angle"); if (!re.test(s.msg || "")) pbs.push(nm + " : le pourquoi attendu n'est pas dit (« " + s.msg + " »)"); if (s.nodes[n].sec[k].miss !== s0.nodes[n].sec[k].miss + 1) pbs.push(nm + " : le raté n'est pas compté"); return s; };
  const allume = async (n, k, nm, photo) => { const s0 = await choisi(n, k, nm), q = s0.nodes[n].sec[k]; if (!q.given) await ecris(q.val); if (photo) await look(nm + "-ecrit"); await tap("p:go"); await p.waitForTimeout(60); const s = await st(); if (s.plan && s.plan.mode === "play" && s.plan.nodes[n] && !s.plan.nodes[n].sec[k].lit && s.plan.id === s0.id) pbs.push(nm + " : la bonne réponse n'allume pas l'angle"); return s.plan; };
  const tout = async (nm, o = {}) => {   // allumer tout ce qui reste (ou seulement les cibles), croisement par croisement ; o.rate : un raté au 1er croisement
    let s = await ps(), raté = false; const id = s.id;
    for (let n = 0; n < s.nodes.length; n++) for (let k = 0; k < s.nodes[n].m; k++) {
      s = await ps(); if (!s || s.mode !== "play" || s.id !== id || s.wait) return; const q = s.nodes[n].sec[k]; if (q.g || q.sq || q.lit || (s.cib && !q.tg)) continue;
      if (s.eq && !q.miss && !o.aide) pbs.push(nm + " : un calcul à trous est affiché sans qu'il se soit trompé (« " + s.eq + " »)");
      if (o.rate && n === 0 && !raté) { raté = true; await choisi(n, k, nm); await ecris(q.val === 7 ? 8 : 7); await tap("p:go"); await p.waitForTimeout(60); const r = await ps(); if (!r.msg) pbs.push(nm + " : un raté sans pourquoi"); await look(nm + "-rate"); }
      await allume(n, k, nm + "-" + n + "-" + k, o.photo && n === 0 && k < 3);
    }
  };
  const txt = re => p.evaluate(r => api.txt().some(t => new RegExp(r).test(t.s)), re.source);
  const drag = async (x0, y0, x1, y1) => { await p.mouse.move(x0, y0); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8); await p.mouse.up(); await p.waitForTimeout(70); };
  const toutes = async nm => { const s = await ps(); for (const nd of s.nodes) for (const q of nd.sec) if ((q.tg || q.g) && !q.vis && !s.pan) pbs.push(nm + " : un angle demandé ou un nombre n'est pas à l'écran"); };
  const pari = async (v, nm) => {   // écrire ce qu'on pense, puis ALLUME : rien n'est jugé
    await lire(/CE CROISEMENT EST ALLUMÉ\. L'AUTRE N'A AUCUN NOMBRE\./, nm + "-l-autre", true); let s = await up(q => q.bet && q.sel && !q.lock && !q.wait, nm + " : le pari"); if (s.msg) pbs.push(nm + " : la question du pari doit être seule à lire (« " + s.msg + " »)"); await look(nm + "-pari"); if (!/À LA MÊME PLACE QUE LE 70° : ÉCRIS CE QUE TU PENSES/.test(s.cap || "")) pbs.push(nm + " : la question du pari n'est pas posée (« " + s.cap + " »)");
    await ecris(v); await tap("p:go"); await p.waitForTimeout(70); s = await ps(); if (!new RegExp("^TU PENSES " + v + "°\\. ON VÉRIFIE\\.$").test(s.wait || "")) pbs.push(nm + " : après le pari, la phrase attendue n'est pas dite (« " + s.wait + " »)");
    if (s.nodes[1].miss || s.nodes[1].sec[0].miss || s.nodes[1].sec[0].lit) pbs.push(nm + " : un pari ne doit être ni compté comme un raté ni allumé"); await wt(500); await look(nm + "-on-verifie"); await tap("p:go");
    s = await up(q => q.cq && !q.wait, nm + " : le calque"); await p.waitForTimeout(80); if (await has("p:d1")) pbs.push(nm + " : le pavé est encore là pendant le calque"); if (await has("p:go")) pbs.push(nm + " : un bouton est là dès le début du calque"); if (!/GLISSE CE CROISEMENT LE LONG DU RAIL/.test(s.cap || "")) pbs.push(nm + " : le geste n'est pas dit (« " + s.cap + " »)");
    if (Math.hypot(s.cq.x - s.nodes[0].x, s.cq.y - s.nodes[0].y) > 2) pbs.push(nm + " : le calque ne part pas du 1er croisement"); return s;
  };
  const PL = { vu: true, hello: true, c: 3, card: { day: jour(), ok: false }, b: 5, pvu: true, pc: 3, pv: true, pvOn: false };
  try {
    await p.goto(URL0); await sauve({ pl: PL }); await p.reload(); await p.waitForTimeout(400); await ouvrir(); let s = await st(); await look("ville-suite-paralleles");
    if (!(await txt(/LES PARALL/))) pbs.push("ville : « LA SUITE : LES PARALLÈLES » n'est pas annoncé"); if (!(await txt(/^CONTINUER$/))) pbs.push("ville : le gros bouton devrait dire CONTINUER"); if (!(await txt(/4 SUR 6/))) pbs.push("ville : LES RAILS devrait dire 4 quartiers sur 6");
    await tap("start"); await ph("plan");
    /* ---------- jum : le 1er croisement (règles connues), le pari, le calque (pari faux), puis la règle ---------- */
    await lire(/LES 2 RAILS ROSES SONT PARALLÈLES/, "jum-bonjour", true); await lire(/UN 3e RAIL LES COUPE/, "jum-bonjour-2", true); s = await up(q => q.id === "jum" && !q.lock && q.sel, "le 1er plan"); await look("jum");
    if (s.run !== "jtout") pbs.push("jum : la partie devrait être « jtout » (" + s.run + ")"); if (s.par !== 2) pbs.push("jum : 2 rails parallèles attendus"); if (s.pan) pbs.push("jum : les 2 croisements doivent tenir à l'écran sans se promener"); await toutes("jum");
    if (s.nodes[0].tw !== 1 || s.nodes[1].tw !== 0) pbs.push("jum : les 2 croisements devraient être jumeaux"); if (await txt(/CORRESPONDANT|ALTERNE|LE Z/)) pbs.push("jum : un vrai nom ou le Z est écrit avant la règle");
    await allume(0, 2, "jum-face"); await allume(0, 1, "jum-voisin"); s = await allume(0, 3, "jum-dernier"); if (!s.nodes[0].done) pbs.push("jum : le 1er croisement devrait être allumé");
    s = await pari(110, "jum"); await look("jum-calque-depart");
    await touche(1, 0); s = await ps(); if (s.sel) pbs.push("jum : toucher le plan pendant le calque choisit un angle"); await p.keyboard.press("7"); s = await ps(); if (s.typed) pbs.push("jum : un chiffre s'écrit pendant le calque");
    s = await ps(); await drag(s.cq.x, s.cq.y, s.cq.x + (s.cq.bx - s.cq.x) * 0.4, s.cq.y + (s.cq.by - s.cq.y) * 0.4); s = await ps(); await look("jum-calque-en-route"); if (!s.cq || s.cq.done || Math.abs(s.cq.u - 0.4) > 0.06) pbs.push("jum : le calque ne suit pas le doigt (" + (s.cq ? s.cq.u : "plus de calque") + ")"); if (s.wait) pbs.push("jum : le calque lâché en route ne doit rien dire");
    for (let i = 0; i < 150 && !(await has("p:go")); i++) await p.waitForTimeout(100); await look("jum-calque-bouton"); if (!(await has("p:go"))) pbs.push("jum : si rien ne bouge, un bouton doit venir (jamais bloqué)"); else { await tap("p:go"); await p.waitForTimeout(70); s = await ps(); if (!s.cq || Math.abs(s.cq.u - 0.74) > 0.07) pbs.push("jum : le bouton ne fait pas avancer le calque"); }
    s = await ps(); await drag(s.cq.x, s.cq.y, s.cq.bx, s.cq.by); s = await lire(/^PILE DESSUS\. À LA MÊME PLACE : 70°\.$/, "jum-calque-pose", true); if (!s.cq || !s.cq.done) pbs.push("jum : le calque devrait être posé");
    s = await up(q => !q.cq && q.sel && q.sel[0] === 1 && q.sel[1] === 0 && !q.wait, "l'angle parié, à écrire"); if (s.nodes[1].sec[0].lit) pbs.push("jum : un pari faux ne doit pas allumer l'angle"); if (s.bet) pbs.push("jum : le pari ne se refait pas");
    await rate(1, 0, 110, /RAILS PARALLÈLES : À LA MÊME PLACE, C'EST LE MÊME NOMBRE/, "jum-apres"); s = await ps(); if (!s.eqOn || s.eq) pbs.push("jum : après un raté, l'aide est les 2 angles entourés, pas un calcul"); await allume(1, 0, "jum-meme-place");
    await lire(/^RAILS PARALLÈLES : À LA MÊME PLACE, LES ANGLES SONT ÉGAUX$/, "jum-regle", true);
    /* ---------- jum2 : tordu ---------- */
    await lire(/CE PLAN EST TORDU\. LES RAILS ROSES RESTENT PARALLÈLES/, "jum2-bonjour"); s = await up(q => q.id === "jum2" && !q.lock && q.sel, "le plan tordu"); if (!(await st()).pl.jv) pbs.push("jum2 : la règle devrait être notée vue"); await toutes("jum2");
    await rate(1, 1, 110, /REGARDE L'ANGLE À LA MÊME PLACE, LÀ-BAS/, "jum2-a-l-oeil"); s = await allume(1, 1, "jum2-meme-place"); if (!/MÊME PLACE QUE LE 130° : 130°\./.test(s.msg || "")) pbs.push("jum2 : la réussite ne dit pas d'où vient le nombre (« " + s.msg + " »)");
    s = await up(q => q.sel && q.sel[1] === 0, "son voisin"); s = await allume(1, 0, "jum2-voisin"); await lire(/TORDU OU PAS : MÊME PLACE, MÊME NOMBRE/, "jum2-fin");
    /* ---------- zed : la même place, puis en face ; le Z ne se montre qu'après ---------- */
    await lire(/ENCORE 2 RAILS PARALLÈLES/, "zed-bonjour"); s = await up(q => q.id === "zed" && !q.lock && q.sel, "le plan du Z"); if (await txt(/LE Z/)) pbs.push("zed : le Z est écrit avant ses 2 nombres"); if (s.zs) pbs.push("zed : le chemin est montré avant ses 2 nombres");
    if (!s.nodes[0].sec[0].inn || !s.nodes[1].sec[2].inn || s.nodes[1].sec[0].inn) pbs.push("zed : les angles « entre les 2 rails » ne sont pas les bons"); await allume(1, 0, "zed-meme-place"); await allume(1, 2, "zed-en-face");
    s = await lire(/60° ICI\. 60° LÀ-BAS\. SUIS LE CHEMIN JAUNE/, "zed-chemin", true); if (!s.zs) pbs.push("zed : le chemin en Z n'est pas montré"); await lire(/DE CHAQUE CÔTÉ DU 3e : ÉGAUX\. C'EST LE Z/, "zed-regle", true);
    /* ---------- zed2 : tordu, le Z en un seul coup ---------- */
    await lire(/EN UN COUP \?/, "zed2-bonjour"); s = await up(q => q.id === "zed2" && !q.lock && q.sel, "le Z tordu"); if (!(await st()).pl.zv) pbs.push("zed2 : le Z devrait être noté vu"); await toutes("zed2");
    await rate(0, 0, 65, /ENTRE LES 2 RAILS ROSES, DE L'AUTRE CÔTÉ DU 3e : LE Z/, "zed2-a-l-oeil"); s = await allume(0, 0, "zed2-z"); await lire(/LE Z, EN UN SEUL COUP/, "zed2-fin");
    /* ---------- pasp : pas de rails roses ; le piège de celui qui recopie ---------- */
    await lire(/LES 2 RAILS NE SONT PAS ROSES/, "pasp-bonjour"); s = await up(q => q.id === "pasp" && !q.lock && q.sel, "les rails pas parallèles"); if (s.par) pbs.push("pasp : aucun rail parallèle attendu"); if (s.nodes[1].tw !== -1) pbs.push("pasp : ces 2 croisements ne sont pas jumeaux"); await toutes("pasp");
    await rate(1, 0, 80, /PAS DE RAILS ROSES ICI : PAS PARALLÈLES\. SERS-TOI DU 120°/, "pasp-recopie"); await allume(1, 0, "pasp-juste"); await lire(/PAS PARALLÈLES : RIEN NE PASSE/, "pasp-fin");
    /* ---------- les plans au hasard : un croisement sans nombre du premier coup = une case ---------- */
    await lire(/SANS AIDE : LES ANGLES ENTOURÉS/, "mixp-bonjour"); await lire(/3 CROISEMENTS SANS NOMBRE DU PREMIER COUP : TA CARTE/, "mixp-bonjour-2", true); s = await up(q => q.id === "mixp1" && !q.lock, "le 1er plan au hasard"); await wt(300); await look("mixp1");
    const regarde = (s, nm) => { const dep = s.nodes.filter(n => n.dep); if (s.par !== 2) pbs.push(nm + " : 2 rails parallèles attendus"); if (!dep.length) pbs.push(nm + " : aucun croisement sans nombre"); dep.forEach(n => { if (n.sec.some(q => q.g || q.sq)) pbs.push(nm + " : un croisement « sans nombre » a un nombre"); if (n.tw < 0) pbs.push(nm + " : un croisement sans nombre n'a pas de jumeau"); }); s.nodes.forEach(n => { if (n.sec.filter(q => q.tg).length !== 1) pbs.push(nm + " : une cible par croisement attendue"); }); if (!s.cib) pbs.push(nm + " : ce plan se joue aux cibles"); return dep.length; };
    if (regarde(s, "mixp1") !== 1 || s.nodes.length !== 2) pbs.push("mixp1 : 2 croisements dont 1 sans nombre attendus"); await tout("mixp1"); s = await lire(/TOUTES LES CIBLES SONT ALLUMÉES/, "mixp1-fin"); if (s.jc !== 1) pbs.push("mixp1 : 1 case attendue, " + s.jc + " trouvée(s)");
    s = await up(q => q.id === "mixp2" && !q.lock, "le 2e plan au hasard"); await wt(300); await look("mixp2"); if (regarde(s, "mixp2") !== 2) pbs.push("mixp2 : 2 croisements sans nombre attendus");
    { const n = s.nodes.findIndex(q => q.dep), k = s.nodes[n].sec.findIndex(q => q.tg), r = await rate(n, k, 7, /./, "mixp2-rate"); if (!r.msg) pbs.push("mixp2 : un raté sans pourquoi"); }
    await tout("mixp2"); s = await lire(/TOUTES LES CIBLES SONT ALLUMÉES/, "mixp2-fin"); if (s.jc !== 2) pbs.push("mixp2 : 2 cases attendues (un croisement sans nombre raté), " + s.jc + " trouvée(s)");
    s = await up(q => q.id === "mixp3" && !q.lock, "le 3e plan au hasard"); await wt(300); await look("mixp3"); regarde(s, "mixp3"); await tout("mixp3", { photo: true }); await lire(/TOUTES LES CIBLES SONT ALLUMÉES/, "mixp3-fin");
    s = await up(q => q.mode === "end", "la carte"); await wt(1600); await look("carte-reussie"); if (!s.show || !s.jcard || s.jcard.ok) pbs.push("fin : la carte PARALLÈLES doit être réussie, pas confirmée"); if (!(await txt(/CARTE RÉUSSIE/))) pbs.push("fin : l'écran ne dit pas CARTE RÉUSSIE");
    if (!(await txt(/CORRESPONDANTS/)) || !(await txt(/ALTERNES-INTERNES/))) pbs.push("fin : les vrais noms ne sont pas donnés"); if (!(await txt(/^PARALLÈLES$/))) pbs.push("fin : la carte ne porte pas son nom");
    s = await st(); if (s.pl.card.ok || s.pl.c !== 3 || !s.pl.pv) pbs.push("fin : la carte CROIX et le pouvoir ne doivent pas changer");
    await tap("again"); await ph("city"); await wt(200); await look("ville-apres-carte"); if (!(await txt(/5 SUR 6/))) pbs.push("ville : LES RAILS devrait dire 5 quartiers sur 6"); if (await txt(/LA SUITE : LES PARALL/)) pbs.push("ville : les parallèles sont encore annoncées après la carte");
    await tap("carnet"); await ph("carnet"); await wt(200); await look("mes-cartes-6"); if (!(await txt(/^PARALLÈLES$/))) pbs.push("mes cartes : la carte PARALLÈLES manque"); await tap("back"); await ph("city");
    /* ---------- LES RAILS : 6 quartiers ; rejouer les parallèles ---------- */
    await tap("m0"); await ph("rails"); await wt(120); await look("rails-6"); for (const id of ["q1", "q2", "q3", "q4", "q5", "q6", "back"]) if (!(await has(id))) pbs.push("LES RAILS : il manque " + id); if (!(await txt(/LES PARALLÈLES/))) pbs.push("LES RAILS : le 5e quartier n'a pas son nom");
    await tap("q6"); await p.waitForTimeout(90); s = await st(); if (s.ph !== "rails" || !/ENCORE DANS LE NOIR/.test(s.cmsg || "")) pbs.push("LES RAILS : le 6e quartier est dans le noir, il doit le dire sans rien lancer");
    await tap("q5"); s = await up(q => q.id === "jencore1" && !q.lock, "rejouer les parallèles"); if (s.run !== "jencore") pbs.push("rejouer : la partie devrait être « jencore »"); await tout("jencore1"); await lire(/TOUTES LES CIBLES/, "jencore1-fin"); await up(q => q.id === "jencore2" && !q.lock, "le 2e plan rejoué"); await tout("jencore2"); await lire(/TOUTES LES CIBLES/, "jencore2-fin");
    s = await up(q => q.mode === "end", "la fin rejouée"); await wt(1600); await look("rejouer-fin"); if (!(await txt(/LES PARALLÈLES/)) || !(await txt(/À CONFIRMER UN AUTRE JOUR/))) pbs.push("rejouer : la fin devrait dire LES PARALLÈLES et « à confirmer un autre jour »"); await tap("again"); await ph("city");
    /* ---------- le grand plan reçoit des rails parallèles ---------- */
    { let vu = false; for (let i = 0; i < 14 && !vu; i++) { await tap("piste"); await ph("piste"); await tap("gplan"); await up(q => q.mode === "menu", "le choix du grand plan"); await p.waitForTimeout(90); await tap("p:t1"); s = await up(q => q.mode === "play" && q.id === "libre1" && !q.lock, "le petit plan"); if (s.par === 2) { vu = true; await wt(300); await look("libre-paralleles"); await tout("libre-par"); await lire(/ALLUMÉ/, "libre-par-fin"); await up(q => q.mode === "end", "la fin"); await wt(1300); await look("libre-par-ecran"); await tap("again"); } else await tap("p:quit"); await ph("city"); } if (!vu) pbs.push("grand plan : après la carte, aucun plan avec des rails parallèles en 14 essais"); }
    /* ---------- des plans au hasard, regardés croisement par croisement ---------- */
    await tap("m0"); await ph("rails"); await tap("q5"); await up(q => q.id === "jencore1" && !q.lock, "un plan pour regarder");
    for (const t of [1, 2]) for (let i = 0; i < 8; i++) { const n = await p.evaluate(t => PLAN.essai(t, { par: true }), t); s = await ps(); if (s.par !== 2) pbs.push("hasard " + t + "-" + i + " : pas de rails parallèles"); for (let k = 0; k < n; k++) { await p.evaluate(k => PLAN.voir(k), k); await p.waitForTimeout(40); await look("hasard-" + t + "-" + i + "-" + k); } }
    /* ---------- un autre jour : la carte se confirme ---------- */
    await sauve({ pl: { ...PL, card: { day: "2000-1-1", ok: true }, jv: true, zv: true, jhello: true, jc: 3, jcard: { day: "2000-1-1", ok: false } } }, true); await p.reload(); await p.waitForTimeout(400); await ouvrir(); await wt(200); await look("demain-ville");
    if (!(await txt(/CONFIRME TA/)) || !(await txt(/^CONFIRMER$/))) pbs.push("un autre jour : la ville devrait proposer de confirmer la carte"); await tap("start"); await ph("plan"); await lire(/CONFIRME TA CARTE : LES CROISEMENTS SANS NOMBRE/, "demain-bonjour", true);
    s = await up(q => q.id === "jconf" && !q.lock, "le plan de la confirmation"); if (s.run !== "jconf") pbs.push("un autre jour : la partie devrait être « jconf »"); await wt(300); await look("demain-plan"); await tout("jconf"); await lire(/TOUTES LES CIBLES/, "demain-fin");
    s = await up(q => q.mode === "end", "la carte confirmée"); await wt(1600); await look("carte-confirmee"); if (!s.jcard || !s.jcard.ok) pbs.push("un autre jour : la carte devrait être confirmée"); if (!(await txt(/CARTE CONFIRMÉE/)) || !(await txt(/À TOI POUR DE BON/))) pbs.push("un autre jour : l'écran ne dit pas que la carte est confirmée"); await tap("again"); await ph("city");
    /* ---------- revenir après avoir vu la 1re règle seulement : on ne refait pas le calque ---------- */
    await sauve({ pl: { ...PL, jv: true, jc: 1 } }); await p.reload(); await p.waitForTimeout(400); await ouvrir(); await tap("start"); await ph("plan"); await lire(/CE PLAN EST TORDU/, "retour-bonjour"); s = await up(q => q.id === "jum2" && !q.lock && q.sel, "le retour : jum2 d'abord"); if (s.run !== "jfig" || s.jc !== 1) pbs.push("retour : la partie devrait être « jfig », 1 case gardée");
    await tap("p:quit"); await ph("city");
    /* ---------- ?paral : l'adulte entre sans les cartes d'avant ; le pari juste ; le calque au clavier ---------- */
    await p.evaluate(() => localStorage.removeItem("angles-180-debut")); await p.goto(URL0 + (vite ? "&" : "?") + "paral"); await p.waitForTimeout(400); await tap("start"); await lire(/LES 2 RAILS ROSES SONT PARALLÈLES/, "direct-bonjour"); await lire(/UN 3e RAIL LES COUPE/, "direct-bonjour-2");
    s = await st(); if (s.ph !== "plan" || s.card || s.card3 || s.plan.run !== "jtout") pbs.push("?paral : on doit entrer aux parallèles sans recevoir les cartes d'avant"); await up(q => q.id === "jum" && !q.lock && q.sel, "le 1er plan (direct)");
    await allume(0, 2, "direct-face"); await allume(0, 1, "direct-voisin"); await allume(0, 3, "direct-dernier"); s = await pari(70, "direct");
    await p.keyboard.press("ArrowRight"); await p.waitForTimeout(60); s = await ps(); if (!s.cq || Math.abs(s.cq.u - 0.34) > 0.02) pbs.push("clavier : une flèche devrait faire avancer le calque"); await p.keyboard.press("ArrowRight"); await p.keyboard.press("Enter"); s = await lire(/^PILE DESSUS\. TU AVAIS VU JUSTE : 70° À LA MÊME PLACE\.$/, "direct-vu-juste", true);
    s = await lire(/À LA MÊME PLACE, LES ANGLES SONT ÉGAUX/, "direct-regle"); if (!s.nodes[1].sec[0].lit || s.nodes[1].miss) pbs.push("direct : un pari juste allume l'angle, sans raté");
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "PARALLÈLES : À REVOIR\n- " + pbs.join("\n- ") : "PARALLÈLES : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
