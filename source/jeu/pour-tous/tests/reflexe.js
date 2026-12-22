/* Le robot du RÉFLEXE (0.14, 20 décembre 2026 : « ça doit devenir un réflexe qu'il puisse justifier les raisons de ses choix »).
   Il part d'une sauvegarde où le pouvoir de la preuve et la carte PARALLÈLES sont gagnés.
   Ce qu'il vérifie en plus des contrôles communs (textes, boutons, garde-fou) :
   - la piste libre a un bouton LA PREUVE ; son choix n'a que les 3 tailles ;
   - dans ce mode, on ne calcule pas : pas de pavé ; l'angle à prouver est déjà allumé ; au 1er pas, aucun bouton à lire : on TOUCHE l'angle qui l'a dit ;
   - chaque angle refusé dit son pourquoi (lui-même, un angle sans nombre, un autre croisement) ; après un refus : MONTRE-MOI ; au 2e : l'aide se voit ; au 3e : le jeu le montre, sans juger ;
   - la règle ensuite (3 boutons mêlés) ; une règle refusée est retenue pour cette règle-là (elle reviendra plus souvent) ;
   - au clavier : les flèches passent d'un nombre à l'autre, Entrée le montre, 1 2 3 pour la règle ;
   - seule une preuve du premier coup allume une lumière ; ENCORE redonne un plan, sans redire les phrases du début ;
   - dans le grand plan, réglage d'office « de temps en temps » : la preuve vient, jamais 2 angles de suite.
   0.15, la rédaction du cahier : la phrase finale a 3 lignes (ON SAIT … / le couple / DONC …, le calcul en soustraction, juste) ; la règle se choisit parmi 3 couples tirés de 4 ;
   les vrais noms arrivent peu à peu : à la 2e preuve du premier coup d'une règle, une phrase présente le nom et attend ; ensuite le bouton dit les 2 ; à partir de 5, le vrai nom seul.
   NODE_PATH=… node pour-tous/tests/reflexe.js <dossier> [414|320|896couche|360|1280|568couche|393] [vite] */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-reflexe", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
const file = process.env.FICHIER ? path.resolve(process.env.FICHIER) : path.resolve(__dirname, "..", "debut-180.html");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] } });
  const errs = [], pbs = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const T = commun({ p, out, VP, pbs, vite }), { st, wt, look, until, tap, has, reste } = T;
  const URL0 = "file:///" + file.replace(/\\/g, "/") + (vite ? "?vite" : "");
  const ps = async () => (await st()).plan, up = async (f, why) => { const s = await until(q => q.plan && f(q.plan), why); await p.waitForTimeout(70); return s.plan; };
  const jour = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  const sauve = async (plus = {}) => { const t = jour(), c = { day: t, ok: false }; await p.evaluate(v => localStorage.setItem("angles-180-debut", JSON.stringify(v)), { cmd: true, card: c, card2: c, card3: c, cases: 3, c2: 3, c3: 3, b1: 9, b2: 8, b3: 13, m4: { vu: true, hello: true, c: 3, card: c, b: 4 }, ...plus }); };
  const ph = async nm => { const r = await until(q => q.ph === nm, "arriver à l'écran « " + nm + " »"); await p.waitForTimeout(90); return r; };
  const ouvrir = async () => { await tap("city"); await until(s => s.ph === "city", "la ville"); await p.waitForTimeout(90); };
  const lire = async (re, nm, garde) => { const s = await up(q => q.wait && re.test(q.wait), "la phrase " + nm + " (" + re + ")"); await wt(500); await look(nm); if (garde) await reste("planWait", 8, nm); await tap("p:go"); return s; };
  const glisse = async (dx, dy) => { const s = await ps(), cx = s.view[0] + s.view[2] / 2, cy = s.view[1] + s.view[3] / 2; await p.mouse.move(cx, cy); await p.mouse.down(); for (let i = 1; i <= 6; i++) await p.mouse.move(cx + dx * i / 6, cy + dy * i / 6); await p.mouse.up(); await p.waitForTimeout(60); };
  const voir = async (n, k) => {
    for (let i = 0; i < 12; i++) {
      const s = await ps(), q = s.nodes[n].sec[k], v = s.view, inn = (x, y) => x > v[0] + 34 && x < v[0] + v[2] - 34 && y > v[1] + 24 && y < v[1] + v[3] - 24 && !(s.pan && x < v[0] + 70 && y > v[1] + v[3] - 116);
      if (inn(q.x, q.y) && inn(q.lx, q.ly)) return true;
      const mx = (q.x + q.lx) / 2, my = (q.y + q.ly) / 2, c = (a, m) => Math.max(-m, Math.min(m, a)), dx = c(v[0] + v[2] / 2 - mx, v[2] / 2 - 24), dy = c(v[1] + v[3] / 2 - my, v[3] / 2 - 24); if (Math.hypot(dx, dy) < 12) return true;
      await glisse(dx, dy);
    }
    { const s = await ps(), q = s.nodes[n].sec[k]; pbs.push("se promener : l'angle " + n + "/" + k + " n'arrive jamais à l'écran (" + JSON.stringify({ q: [q.x, q.y, q.lx, q.ly].map(Math.round), view: s.view.map(Math.round), z: s.z, zt: s.zt, pan: s.pan, id: s.id, wait: s.wait, msg: s.msg, pv: s.pv && { step: s.pv.step, rw: s.pv.rw }, nodes: s.nodes.map(N => [Math.round(N.x), Math.round(N.y)]) }) + ")"); } return false;
  };
  const touche = async (n, k, brut) => { await T.calme(ps); await voir(n, k); const s = await ps(), q = s.nodes[n].sec[k]; await p.mouse.click(q.x, q.y); await p.waitForTimeout(60); return brut ? ps() : T.rails(ps); };   /* 0.26 : si la preuve passe d'un croisement à l'autre, le robot dit aussi les rails parallèles */
  const ecris = async v => { for (const d of String(v)) await tap("p:d" + d); await p.waitForTimeout(30); };
  const txt = re => p.evaluate(r => api.txt().some(t => new RegExp(r).test(t.s)), re.source);
  const RN = { line: ["LIGNE DROITE : 180° ENSEMBLE", "LIGNE DROITE = SUPPLÉMENTAIRES", "SUPPLÉMENTAIRES : 180° ENSEMBLE"], face: ["EN FACE : ÉGAUX", "EN FACE = OPPOSÉS PAR LE SOMMET", "OPPOSÉS PAR LE SOMMET : ÉGAUX"], corr: ["MÊME PLACE : ÉGAUX", "MÊME PLACE = CORRESPONDANTS", "CORRESPONDANTS : ÉGAUX"], zed: ["LE Z : ÉGAUX", "LE Z = ALTERNES-INTERNES", "ALTERNES-INTERNES : ÉGAUX"], sq: ["PETIT CARRÉ : 90° ENSEMBLE", "PETIT CARRÉ = COMPLÉMENTAIRES", "COMPLÉMENTAIRES : 90° ENSEMBLE"] };
  const nom = (s, o) => { const c = s.nm[o === "sq" ? "line" : o] || 0, m = s.nodes[s.pv.n].m; return o === "line" && m !== 4 ? RN.line[0] : RN[o][c < 2 ? 0 : c < 5 ? 1 : 2]; }; let noms = 0, niv = {};
  const question = async nm => {   // le 1er pas d'une preuve qui se montre du doigt : rien à lire en bas, pas de pavé
    const s = await up(q => q.pv && q.pv.point && q.pv.step === 1 && !q.wait, nm + " : la question"); const t = s.nodes[s.pv.n].sec[s.pv.k];
    if (!/^TON \d+° : COMMENT TU LE SAIS \? TOUCHE L'ANGLE QUI TE L'A DIT\.$/.test(s.cap || "")) pbs.push(nm + " : la question attendue n'est pas posée (« " + s.cap + " »)");
    for (const id of ["p:o0", "p:o1", "p:o2", "p:d1", "p:go"]) if (await has(id)) pbs.push(nm + " : au 1er pas, le bouton " + id + " ne doit pas être là");
    if (!s.pv.src.length) pbs.push(nm + " : aucun angle ne peut dire ce nombre");
    return s;
  };
  const refus = async (n, k, re, nm) => { const a = await ps(), s = await touche(n, k); await look(nm); if (!s.pv || s.pv.step !== 1 && s.pv.bad < 3) pbs.push(nm + " : un angle refusé ne doit pas faire avancer la preuve"); if (!re.test(s.msg || "")) pbs.push(nm + " : le pourquoi attendu n'est pas dit (« " + s.msg + " »)"); if (s.pv && s.pv.bad !== a.pv.bad + 1) pbs.push(nm + " : le refus n'est pas compté"); return s; };
  const regle = async (nm, o = {}) => {   // le 2e pas : les 3 règles ; o.rate : une mauvaise d'abord ; o.clavier : au clavier
    let s = await ps(); if (!s.pv || s.pv.step !== 2) { pbs.push(nm + " : on devrait en être à la règle"); return s; } for (const i of [0, 1, 2]) if (!(await has("p:o" + i))) pbs.push(nm + " : il manque une des 3 règles");
    if (!/RÈGLE (LES RELIE )?\?/.test((s.msg || "") + " " + (s.cap || ""))) pbs.push(nm + " : la question de la règle n'est pas posée (« " + s.cap + " »)"); if (/LIGNE DROITE|EN FACE|MÊME PLACE|LE Z/.test(s.cap || "")) pbs.push(nm + " : la question souffle la règle (« " + s.cap + " »)");
    const i = s.pv.keys.indexOf(s.pv.path); if (i < 0 || s.pv.keys.length !== 3 || new Set(s.pv.keys).size !== 3) { pbs.push(nm + " : il faut 3 couples différents, dont le bon (" + s.pv.keys.join(" | ") + ") pour " + s.pv.path); return s; }
    s.pv.keys.forEach((o, j) => { if (s.pv.labs[j] !== nom(s, o)) pbs.push(nm + " : le bouton « " + s.pv.labs[j] + " » devrait dire « " + nom(s, o) + " »"); niv[s.pv.labs[j].includes(" = ") ? 1 : /SUPPLÉMENTAIRES|OPPOSÉS|CORRESPONDANTS|ALTERNES|COMPLÉMENTAIRES/.test(s.pv.labs[j]) ? 2 : 0] = true; });
    if (s.pv.at[0] && s.pv.at[0][0] !== s.pv.n) { await p.waitForTimeout(700); s = await ps(); const v = s.view, A = s.nodes[s.pv.n], B = s.nodes[s.pv.at[0][0]].sec[s.pv.at[0][1]], mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2; if (s.pan && (Math.abs(mx - (v[0] + v[2] / 2)) > v[2] / 2 - 20 || Math.abs(my - (v[1] + v[3] / 2)) > v[3] / 2 - 20)) pbs.push(nm + " : l'angle montré à l'autre croisement et l'angle à prouver ne sont pas ensemble à l'écran"); }
    if (o.photo || (s.pv.at[0] && s.pv.at[0][0] !== s.pv.n)) await look(nm + "-regle" + (s.pv.at[0][0] !== s.pv.n ? "-2-croisements" : "")); if (!s.pv.nu || !s.pv.at.length) pbs.push(nm + " : avant la règle, seuls les 2 angles doivent être entourés (pas le trait qui dit la règle)");
    if (o.rate) { const j = (i + 1) % 3, w0 = s.pw[s.pv.path] || 0; await tap("p:o" + j); await p.waitForTimeout(70); s = await ps(); await look(nm + "-regle-refusee"); if (!s.msg) pbs.push(nm + " : une règle refusée sans pourquoi"); if (!s.pv || s.pv.step !== 2) pbs.push(nm + " : une règle refusée ne doit pas finir la preuve"); if (s.pv && s.pv.nu) pbs.push(nm + " : après une règle refusée, le dessin devrait montrer ce qui relie les 2 angles"); if ((s.pw[s.pv.path] || 0) !== Math.min(3, w0 + 1)) pbs.push(nm + " : la règle ratée n'est pas retenue (" + JSON.stringify(s.pw) + ")"); }
    if (o.clavier) await p.keyboard.press(String(i + 1)); else await tap("p:o" + i); await p.waitForTimeout(80); s = await ps();
    if (s.pv && s.pv.step === 2) pbs.push(nm + " : la bonne règle ne finit pas la preuve"); return s;
  };
  const donc = async nm => { let s = await ps(); if (s.wait && /DONC/.test(s.wait)) {
      const t = s.wait, g = t.match(/^ON SAIT : (\d+)°(?: ET (\d+)°)?(, ET LES RAILS ROSES SONT PARALLÈLES)?\. ¶ ([^¶]+)\. ¶ DONC (?:180° − (\d+)°(?: − (\d+)°)? = (\d+)°|(\d+)° AUSSI)\.$/);
      if (!g) pbs.push(nm + " : la phrase finale n'a pas ses 3 lignes (« " + t + " »)"); else if (g[5] !== undefined && (180 - g[5] - (g[6] || 0) !== +g[7] || g[5] !== g[1] || (g[6] || "") !== (g[2] || ""))) pbs.push(nm + " : le calcul écrit est faux (« " + t + " »)"); else if (g[8] !== undefined && g[8] !== g[1]) pbs.push(nm + " : « aussi » ne reprend pas le nombre connu (« " + t + " »)");
      await wt(450); await look(nm + "-donc"); await reste("planWait", 6, nm + "-donc"); await tap("p:go"); await p.waitForTimeout(110); s = await ps();
      while (s.wait && /ON ÉCRIT :|S'APPELLE LE SOMMET|^ALTERNES :|^INTERNES :|^UN DEMI-TOUR AUTOUR|REMPLISSENT UN DEMI-TOUR|^L'ANGLE GLISSE|^LE Z SE VOIT DANS/.test(s.wait)) { noms++; if (s.wait.length > 72) pbs.push(nm + " : la phrase du vrai nom est trop longue pour un petit écran (« " + s.wait + " »)"); await wt(450); await look(nm + "-vrai-nom-" + noms); await reste("planWait", 6, nm + "-vrai-nom"); await tap("p:go"); await p.waitForTimeout(110); s = await ps(); } } else if (!/PROUVÉ\./.test(s.msg || "")) pbs.push(nm + " : la preuve finie ne dit rien (« " + s.msg + " » / « " + s.wait + " »)"); return s; };
  const PL = { vu: true, hello: true, c: 3, card: { day: jour(), ok: false }, b: 5, pvu: true, pc: 3, pv: true, pvOn: false, jv: true, zv: true, jhello: true, jc: 3, jcard: { day: jour(), ok: false }, nm: { line: 1, face: 1, corr: 1, zed: 1 } };   // (une preuve du premier coup déjà faite par règle : la suivante présente le vrai nom)
  try {
    await p.goto(URL0); await sauve({ pl: PL }); await p.reload(); await p.waitForTimeout(400); await ouvrir();
    /* ---------- la piste libre : le bouton, le choix ---------- */
    await tap("piste"); await ph("piste"); await wt(200); await look("piste-la-preuve"); if (!(await has("gpreuve"))) pbs.push("piste libre : pas de bouton LA PREUVE alors que le pouvoir est gagné");
    await tap("gpreuve"); let s = await up(q => q.mode === "menu" && q.pm, "le choix de LA PREUVE"); await p.waitForTimeout(90); await look("preuve-choix");
    for (const id of ["p:v1", "p:v2", "p:v3", "piste"]) if (!(await has(id))) pbs.push("choix : il manque le bouton " + id); for (const id of ["p:jeu", "p:pvt", "p:t1"]) if (await has(id)) pbs.push("choix : le bouton " + id + " n'a rien à faire ici");
    if (!(await txt(/PROUVES/))) pbs.push("choix : l'écran ne dit pas qu'on ne calcule pas");
    /* ---------- le petit plan : les phrases du début (une seule fois), puis des preuves, chacune d'une façon ---------- */
    const lum0 = (await st()).lum; let nettes = 0, faites = 0, plans = 0; const todo = ["donne", "regle", "aide", "clavier", "net", "net"], chemins = {};
    await tap("p:v1"); await lire(/LES NOMBRES SONT DÉJÀ LÀ/, "bonjour-1", true); await lire(/TOUCHE L'ANGLE QUI TE L'A DIT, PUIS CHOISIS LA RÈGLE/, "bonjour-2");
    while (todo.length && plans < 8) {
      plans++; s = await up(q => q.mode === "play" && /^prouve1$/.test(q.id) && q.pv && !q.wait, "un plan à prouver"); if (s.run !== "prouve") pbs.push("la partie devrait être « prouve »"); if (s.left) pbs.push("LA PREUVE : il ne doit rester aucun angle à allumer (" + s.left + ")");
      if (plans === 1) { await wt(250); await look("plan-a-prouver"); if (!(await st()).pl.prh) pbs.push("les phrases du début devraient être notées lues"); }
      let ici = 0, net0 = 0;
      for (let tour = 0; tour < 12; tour++) {
        s = await ps(); if (!s || s.mode !== "play" || (s.wait && /TOUT EST PROUVÉ/.test(s.wait))) break; const mode = todo.shift() || "net", nm = "preuve-" + (faites + 1) + "-" + mode;
        s = await question(nm); const n = s.pv.n, k = s.pv.k; let net = true; if (!s.nodes[n].sec[k].lit) pbs.push(nm + " : l'angle à prouver devrait être déjà allumé"); await voir(n, k); if (faites === 0) await look(nm + "-question");
        if (mode === "donne") {   // 3 refus : le jeu le montre, sans juger
          net = false; await refus(n, k, /C'EST LUI QU'ON PROUVE/, nm + "-lui"); if (!(await has("p:aide"))) pbs.push(nm + " : après un refus, MONTRE-MOI devrait être proposé");
          const vide = s.nodes[n].sec.findIndex(q => !q.g && !q.lit && !q.sq); if (vide >= 0) await refus(n, vide, /N'A PAS ENCORE SON NOMBRE/, nm + "-sans-nombre"); else await refus(n, k, /C'EST LUI/, nm + "-lui-2");
          s = await ps(); if (!s.pv.help) pbs.push(nm + " : après 2 refus, l'aide devrait se voir"); await wt(300); await look(nm + "-aide-visible"); if (await has("p:aide")) pbs.push(nm + " : MONTRE-MOI reste alors que l'aide est déjà là");
          await touche(n, k, true); s = await ps(); await look(nm + "-montre"); if (!s.pv || s.pv.step !== 2) pbs.push(nm + " : au 3e refus, le jeu devrait montrer l'angle et passer à la règle"); if (!/PAS GRAVE\. LE NOMBRE VIENT DE CET ANGLE/.test(s.msg || "")) pbs.push(nm + " : le 3e refus ne dit pas « pas grave » (« " + s.msg + " »)");
          if (s.pv && s.pv.rw && !/QU'EST-CE QUI LES REND ÉGAUX \? TOUCHE-LE\.$/.test(s.msg || "")) pbs.push(nm + " : l'angle donné est à l'autre croisement : le jeu doit demander ce qui rend les 2 angles égaux (« " + s.msg + " »)"); s = await T.rails(ps);   /* 0.26 : puis les rails parallèles, s'il le faut */
        } else if (mode === "aide") {   // un refus, puis MONTRE-MOI
          net = false; await refus(n, k, /C'EST LUI QU'ON PROUVE/, nm + "-lui"); await tap("p:aide"); await p.waitForTimeout(250); s = await ps(); await look(nm + "-montre-moi"); if (!s.pv.help) pbs.push(nm + " : MONTRE-MOI ne montre rien");
          const a = s.pv.src[0]; await touche(a[0], a[1]); s = await ps(); if (!s.pv || s.pv.step !== 2 || s.pv.path !== a[2]) pbs.push(nm + " : l'angle montré par l'aide n'est pas accepté");
        } else if (mode === "clavier") {
          let ok = false; for (let i = 0; i < 14 && !ok; i++) { await p.keyboard.press(i % 5 === 4 ? "ArrowLeft" : "Tab"); await p.waitForTimeout(40); s = await ps(); ok = !!(s.pv.cur && s.pv.src.some(a => a[0] === s.pv.cur[0] && a[1] === s.pv.cur[1])); }
          if (!ok) pbs.push(nm + " : au clavier, on n'arrive pas sur un angle qui convient"); await look(nm + "-curseur"); await p.keyboard.press("Enter"); await p.waitForTimeout(80); s = await ps(); if (!s.pv || s.pv.step !== 2) pbs.push(nm + " : Entrée ne montre pas l'angle"); if (s.pv && s.pv.rw) { T.RL.plan.unshift("clavier"); s = await T.rails(ps); }   /* 0.26 : les rails parallèles aussi au clavier */
        } else {
          const a = s.pv.src[0]; await touche(a[0], a[1]); s = await ps(); if (!s.pv || s.pv.step !== 2 || s.pv.path !== a[2]) pbs.push(nm + " : le bon angle touché ne mène pas à la règle (" + JSON.stringify(a) + ")"); if (s.msg && !/^OUI : .* ET LA RÈGLE \?$/.test(s.msg)) pbs.push(nm + " : après le bon angle, rien d'autre que la question (« " + s.msg + " »)");
        }
        if (s.pv && s.pv.step === 2) { chemins[s.pv.path] = (chemins[s.pv.path] || 0) + 1; if (mode === "regle") net = false; await regle(nm, { rate: mode === "regle", clavier: mode === "clavier", photo: faites < 2 }); s = await ps(); if (!s.wait || !/DONC/.test(s.wait)) pbs.push(nm + " : la preuve finie devrait écrire son DONC (« " + s.wait + " »)"); await donc(nm); }
        faites++; ici++; if (net) { nettes++; net0++; }
      }
      s = await lire(/TOUT EST PROUVÉ/, "plan-" + plans + "-fin"); s = await up(q => q.mode === "end", "la fin du plan " + plans); await wt(1300); if (plans === 1) await look("fin");
      if (s.gain !== net0) pbs.push("fin : " + net0 + " lumière(s) attendue(s) (les preuves du premier coup), " + s.gain + " trouvée(s)"); if (s.pvn !== ici) pbs.push("fin : " + ici + " preuves faites, " + s.pvn + " comptées");
      if (!(await txt(/^LA PREUVE$/)) || !(await txt(new RegExp("^" + ici + " PREUVES?$")))) pbs.push("fin : l'écran ne dit pas le mode ni le nombre de preuves"); if (await txt(/CROISEMENTS? ALLUMÉ/)) pbs.push("fin : rien n'a été allumé ici, l'écran ne doit pas le dire");
      if (!(await has("p:encore"))) { pbs.push("fin : pas de bouton ENCORE"); break; } if (todo.length) { await tap("p:encore"); s = await up(q => q.mode === "play", "encore"); if (s.wait && /NOMBRES SONT DÉJÀ LÀ/.test(s.wait)) pbs.push("encore : les phrases du début sont redites"); }
    }
    if (todo.length) pbs.push("LA PREUVE : en 8 plans, toutes les façons n'ont pas pu être jouées (reste " + todo.join(", ") + ")");
    if ((await st()).lum !== lum0 + nettes) pbs.push("lumières : " + nettes + " attendues en tout, " + ((await st()).lum - lum0) + " gagnées");
    console.log("preuves montrées du doigt : " + faites + " en " + plans + " plans, chemins " + JSON.stringify(chemins));
    await p.keyboard.press("Enter"); s = await up(q => q.mode === "play" && q.id === "prouve1", "Entrée = ENCORE"); await tap("p:quit"); await ph("city");
    /* ---------- le plan moyen : on s'y promène ; un angle d'un autre croisement est refusé ---------- */
    await tap("piste"); await ph("piste"); await tap("gpreuve"); await up(q => q.mode === "menu" && q.pm, "le choix"); await p.waitForTimeout(90); await tap("p:v2"); s = await up(q => q.mode === "play" && q.id === "prouve2" && q.pv && !q.wait, "le plan moyen"); await wt(250); await look("moyen");
    { let autre = false, np = 0;
      for (let tour = 0; tour < 12; tour++) {
        s = await ps(); if (!s || s.mode !== "play" || (s.wait && /TOUT EST PROUVÉ/.test(s.wait))) break; s = await question("moyen-" + (np + 1)); const n = s.pv.n, k = s.pv.k; await voir(n, k);
        if (!autre) { const o = s.nodes.findIndex((nd, i) => i !== n && i !== s.nodes[n].tw && nd.sec.some(q => q.g || q.lit)); if (o >= 0) { autre = true; await refus(o, s.nodes[o].sec.findIndex(q => q.g || q.lit), /AUCUNE RÈGLE NE RELIE CES 2 CROISEMENTS/, "moyen-autre-croisement"); } }
        s = await ps(); const a = s.pv.src[0]; await touche(a[0], a[1]); s = await ps(); if (!s.pv || s.pv.step !== 2) { pbs.push("moyen : le bon angle touché ne mène pas à la règle"); break; } chemins[s.pv.path] = (chemins[s.pv.path] || 0) + 1; if (np === 0) await look("moyen-regle"); await regle("moyen-" + (np + 1)); await donc("moyen-" + (np + 1)); np++;
      }
      if (np !== s.nodes.length && np < 4) pbs.push("moyen : une preuve par croisement attendue (" + np + ")"); await lire(/TOUT EST PROUVÉ/, "moyen-fin"); await up(q => q.mode === "end", "la fin du moyen"); await wt(1300); await look("moyen-ecran"); console.log("plan moyen : " + np + " preuves ; chemins en tout " + JSON.stringify(chemins)); await tap("again"); await ph("city");
    }
    /* ---------- le grand plan, réglage d'office : de temps en temps, jamais 2 de suite ---------- */
    await tap("piste"); await ph("piste"); await tap("gplan"); s = await up(q => q.mode === "menu" && !q.pm, "le choix du grand plan"); await p.waitForTimeout(90); await look("grand-plan-reglage"); if (!(await has("p:pvt"))) pbs.push("grand plan : pas de réglage de la preuve"); if ((await st()).pl.pvOn) pbs.push("grand plan : « preuve partout » ne doit pas être mis d'office"); if (!(await txt(/^PREUVE PARTOUT$/))) pbs.push("grand plan : la case ne dit pas PREUVE PARTOUT");
    await tap("p:t1"); s = await up(q => q.mode === "play" && q.id === "libre1" && !q.lock, "le petit plan"); await p.evaluate(() => { PLAN.pvNext = 1; PLAN.pvE = 0; });
    { let np = 0, tot = 0, avant = false, suite = false; const id = s.id;
      for (let n = 0; n < s.nodes.length; n++) for (let k = 0; k < s.nodes[n].m; k++) {
        s = await ps(); if (!s || s.mode !== "play" || s.id !== id || s.wait) break; const q = s.nodes[n].sec[k]; if (q.g || q.sq || q.lit || (s.cib && !q.tg)) continue;
        await touche(n, k); await ecris(q.val); await tap("p:go"); await p.waitForTimeout(70); s = await ps(); tot++;
        if (s && s.pv) { np++; if (avant) suite = true; avant = true; if (!s.pv.point) pbs.push("grand plan : la preuve devrait se montrer du doigt"); if (np === 1) { await wt(200); await look("surprise-question"); }
          s = await question("surprise-" + np); const a = s.pv.src[0]; await touche(a[0], a[1]); await regle("surprise-" + np); s = await ps(); if (s.wait && /DONC/.test(s.wait)) await donc("surprise-" + np); else if (!/PROUVÉ\./.test(s.msg || "")) pbs.push("surprise : la preuve finie ne dit rien (« " + s.msg + " »)"); if (np === 1) await look("surprise-prouve"); }
        else avant = false;
      }
      if (suite) pbs.push("grand plan : 2 angles de suite ont demandé une preuve (réglage « de temps en temps »)"); if (np < 1 || np > Math.ceil(tot / 2)) pbs.push("grand plan : " + np + " preuves pour " + tot + " angles allumés (attendu : au moins 1, au plus 1 sur 2)"); console.log("grand plan, de temps en temps : " + np + " preuves pour " + tot + " angles");
      await lire(/TOUT LE PLAN EST ALLUMÉ/, "surprise-fin"); await up(q => q.mode === "end", "la fin du grand plan"); await wt(1300); await look("surprise-ecran"); await tap("again"); await ph("city");
    }
    await tap("piste"); await ph("piste"); await tap("gplan"); await up(q => q.mode === "menu", "le choix"); await p.waitForTimeout(90); await tap("p:pvt"); await p.waitForTimeout(90); await look("grand-plan-preuve-partout"); if (!(await st()).pl.pvOn) pbs.push("grand plan : la case PREUVE PARTOUT ne se coche pas"); await tap("p:pvt"); await p.waitForTimeout(60); if ((await st()).pl.pvOn) pbs.push("grand plan : la case PREUVE PARTOUT ne se décoche pas");
    if (!noms) pbs.push("aucun vrai nom n'a été présenté (« ON ÉCRIT … ») alors qu'il était dû à la 2e preuve du premier coup"); console.log("vrais noms présentés : " + noms);
    /* ---------- plus tard (5 preuves du premier coup par règle) : les vrais noms seuls ---------- */
    await sauve({ pl: { ...PL, prh: true, ptv: true, nm: { line: 5, face: 5, corr: 5, zed: 5 } } }); await p.reload(); await p.waitForTimeout(400); await ouvrir(); await tap("piste"); await ph("piste"); await tap("gpreuve"); await up(q => q.mode === "menu" && q.pm, "le choix"); await p.waitForTimeout(90); await tap("p:v1");
    { niv = {}; let s = await question("vrais-noms"), a = s.pv.src[0]; await touche(a[0], a[1]); await p.waitForTimeout(300); await look("vrais-noms-regle"); await regle("vrais-noms"); await donc("vrais-noms"); if (!niv[2] && !niv[0]) pbs.push("vrais noms : aucun bouton lu"); if (niv[1]) pbs.push("vrais noms : à 5 preuves, le bouton ne doit plus dire les 2 mots"); await tap("p:quit"); await ph("city"); }
    /* ---------- sans le pouvoir : pas de bouton ---------- */
    await sauve({ pl: { vu: true, hello: true, c: 3, card: { day: jour(), ok: false }, b: 5 } }); await p.reload(); await p.waitForTimeout(400); await ouvrir(); await tap("piste"); await ph("piste"); await wt(150); await look("piste-sans-pouvoir"); if (await has("gpreuve")) pbs.push("piste libre : LA PREUVE est là sans le pouvoir");
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "RÉFLEXE : À REVOIR\n- " + pbs.join("\n- ") : "RÉFLEXE : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
