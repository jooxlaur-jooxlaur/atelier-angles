/* Le robot de la v11 : il joue tout le jeu comme un joueur, depuis l'écran titre, par la carte de la ville.
   NODE_PATH=… node pour-tous/tests/v11.js <dossier> [414|320|896couche|360|1280] [vite]
   Il vérifie : aucune erreur, textes ≥ 16 px, aucun texte sur un autre, boutons ≥ 44 px et dans l'écran ;
   la carte : les étapes fermées le restent (et le disent), elle glisse au doigt, l'étape suivante s'ouvre après chaque étape ;
   chaque chapitre : la règle s'arrête après chaque phrase ; chaque erreur dit le bon pourquoi ; le piège nouveau se montre
   1 fois, en 2 étapes ; 3 réussites du premier coup = la carte (avec son vrai nom) ; le mur ; la feuille ; la fin ;
   l'entraînement libre ; l'accès adulte (appui long, mauvais mot, bon mot, aller à une étape). */
const { chromium } = require("playwright"); const path = require("path"), fs = require("fs");
const out = process.argv[2] || "captures-v11", size = process.argv[3] || "414", vite = process.argv.includes("vite");
const VP = { "414": [414, 896], "320": [320, 568], "896couche": [896, 414], "360": [360, 640], "1280": [1280, 720] }[size];
fs.mkdirSync(out, { recursive: true });
const file = path.resolve(__dirname, "..", "jeu180-v11.html");
const MOT = process.env.MOT_ADULTE || "";   // le mot de l'accès adulte n'est pas écrit ici (le dépôt est public) : le robot le reçoit à part
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] } });
  const errs = [], pbs = []; let n = 0;
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await p.goto("file:///" + file.replace(/\\/g, "/") + "?seed=7" + (vite ? "&vite" : "")); await p.waitForTimeout(400);
  // les noms : des milliers de figures nommées, chaque nom d'angle possible lu dans les 2 sens (liste propre au robot)
  const noms = await p.evaluate(() => {
    const MOTS = ["ZOB", "CUL", "PD", "FDP", "NTM", "VTF", "PUT", "BIT", "CON", "NIK", "NIQ", "KKK", "SS", "WC", "PET", "PUE", "NUL", "TG", "FN", "SEX", "NEG", "NAZ", "KC", "BTE", "MRD", "VTM", "SUC", "KON", "KUL", "ENC", "PDE", "BZ"];
    const mauvais = x => { const r = x.split("").reverse().join(""); return MOTS.find(w => x.includes(w) || r.includes(w)); };
    let figs = 0, vus = 0; const faux = [];
    for (const c of CH) for (let i = 0; i < 700; i++) for (const k of ["mur", "feuille"]) {
      const lv = genLevel(k, 0, c); if (!lv || !lv.names) continue; figs++;
      for (const N of [lv.names].concat(lv.names.more ? [lv.names.more] : [])) {   // le F : 2 sommets nommés
        const R = N.rays.map(r => r[1]), v = N.vname;
        for (const a of R) for (const d of R) if (a !== d) { vus++; const m = mauvais(a + v + d); if (m && faux.length < 5) faux.push(a + v + d + " (" + m + ")"); }
      }
    }
    return { figs, vus, faux };
  });
  console.log("noms : " + noms.figs + " figures, " + noms.vus + " noms lus, " + noms.faux.length + " interdit(s)");
  if (noms.figs < 2000) pbs.push("noms : trop peu de figures nommées (" + noms.figs + ")");
  noms.faux.forEach(f => pbs.push("nom interdit : " + f));
  // le créateur de figures : chaque sorte de niveau, chaque chapitre, tient dans l'écran ; le piège reste (presque toujours)
  // écran couché (414 de haut) : la figure de la Croix à piège (5 demi-droites) tient 1 fois sur 2 environ (mesuré le 15 décembre sur 200 tirages :
  // 56 %, déjà en 11.7 ; les causes : un trait dans le rapporteur, une demi-droite trop courte, un nombre sans place) ; sans place, le jeu donne la figure sans piège
  const st0 = await p.evaluate(() => {
    const o = {}; for (const c of CH) { o[c.id] = api.stress(12, null, c.id);
      let tr = 0, n = 0; for (let i = 0; i < 60; i++) c.spec.libre.forEach((sp, d) => { if (!sp.fam.trap) return; n++; const lv = genLevel("libre", d, c); if (lv && lv.c.trap !== undefined) tr++; }); o[c.id].trapKept = tr / n; }
    return o;
  });
  for (const c in st0) { for (const k in st0[c]) if (st0[c][k] && st0[c][k].bad) pbs.push(`créateur ${c}/${k} : ${st0[c][k].bad} figure(s) ratée(s) : ${st0[c][k].iss.join(" | ")}`);
    if (isNaN(st0[c].trapKept)) { console.log(`créateur ${c} : pas de piège dans ce chapitre`); continue; }
    console.log(`créateur ${c} : piège gardé ${Math.round(st0[c].trapKept * 100)} %`); if (st0[c].trapKept < (VP[0] < 400 && VP[1] < 700 ? 0.3 : VP[1] < 500 ? 0.4 : 0.5)) pbs.push(`créateur ${c} : le piège saute trop souvent (${Math.round(st0[c].trapKept * 100)} %)`); }
  await p.evaluate(() => api.reset()); await p.waitForTimeout(100);
  const st = () => p.evaluate(() => api.st());
  const wait = async (f, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await st(); if (f(s)) return s; await p.waitForTimeout(40); } const s = await st(); pbs.push("attente trop longue (" + s.ph + " " + s.ch + " " + s.kind + ")"); return s; };
  const shot = async nm => {
    await p.waitForTimeout(vite ? 60 : 250);
    const f = `${out}/${String(++n).padStart(3, "0")}-${nm}.png`; await p.screenshot({ path: f });
    const r = await p.evaluate(([W, H]) => {
      const T = api.txt(), o = [];
      T.forEach(t => { if (t.size < 15.5) o.push("texte trop petit : " + t.s); if (api.st().ph !== "map" && (t.x < -1 || t.y < -1 || t.x + t.w > W + 1 || t.y + t.h > H + 1)) o.push("texte hors écran : " + t.s); });
      for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], c = T[j]; if (a.x < c.x + c.w - 2 && a.x + a.w - 2 > c.x && a.y < c.y + c.h - 2 && a.y + a.h - 2 > c.y) o.push("2 textes l'un sur l'autre : « " + a.s + " » / « " + c.s + " »"); }
      const s = api.st(), onMap = s.ph === "map";   // la carte glisse : ce qui dépasse sur les bords est normal
      api.hits().forEach(h => { if (h.btn) T.forEach(t => { const inside = t.x >= h.x - 1 && t.y >= h.y - 1 && t.x + t.w <= h.x + h.w + 1 && t.y + t.h <= h.y + h.h + 1; if (!inside && t.x < h.x + h.w - 2 && t.x + t.w - 2 > h.x && t.y < h.y + h.h - 2 && t.y + t.h - 2 > h.y) o.push("texte sous le bouton " + h.id + " : « " + t.s + " »"); });   // 15 décembre : la preuve du F passait sous CONTINUER
        if (h.w < 43.5 || h.h < 43.5) o.push("bouton trop petit : " + h.id); if (!onMap && (h.x < -1 || h.y < -1 || h.x + h.w > W + 1 || h.y + h.h > H + 1)) o.push("bouton hors écran : " + h.id); });
      if (!s.layOk) o.push("figure mal placée : " + s.iss.join(", "));
      api.figCheck().forEach(x => o.push("figure : " + x));   // retour du 15 décembre : on doit voir à quel angle appartient chaque nombre
      return o;
    }, VP);
    r.forEach(x => pbs.push(nm + " : " + x));
  };
  const press = id => p.evaluate(id => api.press(id), id);
  const drag = async th => { const [x, y] = await p.evaluate(th => api.armXY(th), th); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 1, y + 1); await p.mouse.up(); await p.evaluate(th => api.set(th), th); };
  const inSet = s => s.ph === "set" || s.ph === "trap";
  // le piège nouveau : il se montre (2 étapes), puis la figure se joue
  const passTrap = async (nm, ch) => {
    let s = await st(); if (s.ph !== "trap") return s;
    if (trapsSeen.has(ch)) pbs.push(nm + " : le piège se présente une 2e fois");
    trapsSeen.add(ch);
    await shot(nm + "-piege-nouveau-1"); await press("trapnext"); await shot(nm + "-piege-nouveau-2");
    s = await st(); if (s.trapK !== 1) pbs.push(nm + " : le piège n'a pas sa 2e étape");
    await press("trapnext"); return await wait(s => s.ph === "set");
  };
  const trapsSeen = new Set();
  const setOf = async (nm, ch, f) => { const s = await wait(s => inSet(s) && f(s)); return s.ph === "trap" ? passTrap(nm, ch) : s; };
  const tryVal = async (th, expect) => {
    await drag(th); await press("go"); await wait(s => s.ph === "set" || s.ph === "answer" || s.ph === "unwarp" || s.ph === "ride" || s.ph === "win");
    const s = await st();
    if (expect && !(s.msg || "").includes(expect)) pbs.push(`${s.ch} ${s.kind} : pourquoi attendu « ${expect} », reçu « ${s.msg} » (essai ${th}, il fallait ${s.want})`);
    return s;
  };
  const EXP = {
    coin: { tout: "TOUT LE COIN", other: (s) => 180 - s.ps.reduce((a, b) => a + b, 0), otherWhy: "PAS 180", trap: "PAS DE CARRÉ", far: "PAS DANS LE COIN", vrai: "COMPLÉMENTAIRES" },
    // la Part : aide 1 = on colle (la cible est le grand angle) ; sinon on enlève
    part: { tout: "SEULE PART", toutVal: s => s.ps[0], other: s => s.want === s.total ? -1 : s.total + s.ps.reduce((a, b) => a + b, 0), otherWhy: "SE RECOUVRENT", otherAt: 0, trap: "SE RECOUVRENT", far: "PAS AU MÊME SOMMET", vrai: "ADJACENTS" },
    // la Croix : l'angle à trouver est en face d'une mesure donnée (recopier) ; se tromper = prendre son voisin (180 − la réponse)
    croix: { tout: "VOISIN", toutVal: s => 180 - s.want, ap: s => 180 - s.want, apWhy: "VOISIN", other: s => 180 - s.want, otherWhy: "VOISIN", otherAt: 0, trap: "PAS UNE DROITE", trapSmallOk: true, far: "PAS EN FACE", vrai: "OPPOSÉS PAR LE SOMMET" },
    // le F : l'angle à trouver est à la même place qu'une mesure donnée (recopier) ; se tromper = prendre son voisin
    f: { tout: "VOISIN", toutVal: s => 180 - s.want, ap: s => 180 - s.want, apWhy: "VOISIN", other: s => 180 - s.want, otherWhy: "VOISIN", otherAt: 0, trap: "PAS DE « // »", trapSmallOk: true, far: "PAS À LA MÊME PLACE", vrai: "CORRESPONDANTS" },   // petit écran : le mur du F n'a pas la place pour le piège en plus des noms (il reste dans « sans aide »)
    // le Z : l'angle à trouver est en Z (alterne-interne) avec une mesure donnée ; se tromper = prendre son voisin
    z: { tout: "VOISIN", toutVal: s => 180 - s.want, ap: s => 180 - s.want, apWhy: "VOISIN", other: s => 180 - s.want, otherWhy: "VOISIN", otherAt: 0, trap: "PAS DE « // »", trapSmallOk: true, far: "PAS EN Z", vrai: "ALTERNES-INTERNES" },
    ligne: { tout: "TOUTE LA LIGNE", other: (s) => 90 - s.ps.reduce((a, b) => a + b, 0), otherWhy: "PAS 90", trap: "PAS UNE DROITE", far: "PAS AU MÊME POINT", vrai: "SUPPLÉMENTAIRES" },
  };

  // l'écran titre, puis la carte
  await shot("titre"); await press("start");
  // le départ (11.9) : l'histoire, 4 routes où l'œil suffit (le geste du jeu), puis le Glitch : « TES YEUX MENTENT »
  let s = await wait(s => s.ph === "story"); await p.waitForTimeout(4200); await shot("depart-histoire");
  await press("storygo");
  for (let i = 0; i < 4; i++) {
    s = await wait(s => s.ph === "set" && s.kind === "intro" && s.intro === i); await p.waitForTimeout(400); await shot("depart-" + (i + 1));
    const D = await p.evaluate(() => ({ snaps: introSnaps(G.lv).map(q => q.th), calc: HITS.some(h => h.id === "calc") }));
    if (D.calc) pbs.push("départ " + (i + 1) + " : la calculette est là (aucun calcul au départ)");
    if (i < 3) {
      // l'œil suffit : le bras posé près du rail se colle pile dessus
      const [x, y] = await p.evaluate(t => api.armXY(t), s.want + 4); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.up();
      const th = (await st()).th; if (th !== s.want) pbs.push(`départ ${i + 1} : le bras posé près de la sortie (${s.want + 4}) ne se colle pas (${th})`);
      const bad = D.snaps.find(t => t !== s.want); await p.evaluate(t => api.set(t), bad); await press("go");
      s = await wait(s => s.ph === "set" && !!s.msg); if (!(s.msg || "").includes("PAS LA SORTIE")) pbs.push(`départ ${i + 1} : mauvaise route, reçu « ${s.msg} »`); await shot("depart-" + (i + 1) + "-chute");
    } else {
      if (Math.abs(s.eye - s.want) < 16) pbs.push(`départ 4 : la ville n'est pas assez tordue (œil ${s.eye}, nombre ${s.want})`);
      await p.evaluate(t => api.set(t), s.eye); await press("go");
      s = await wait(s => s.ph === "set" && !!s.msg); if (!(s.msg || "").includes("SUIS-LE")) pbs.push(`départ 4 : viser à l'œil, reçu « ${s.msg} »`);
      await p.waitForTimeout(500); await shot("depart-4-yeux-mentent");
    }
    await p.evaluate(t => api.set(t), s.want); await press("go"); await p.waitForTimeout(700); await shot("depart-" + (i + 1) + "-roule");
  }
  s = await wait(s => s.ph === "introfin"); await p.waitForTimeout(3400); await shot("depart-fin");
  await press("introgo");
  s = await wait(s => s.ph === "map"); await shot("carte-debut");
  if (!(await p.evaluate(() => SAVE.intro))) pbs.push("départ : pas retenu (il reviendrait à chaque partie)");
  // une étape fermée : on ne peut pas y entrer, et la carte dit par où commencer
  const nodes = await p.evaluate(() => api.nodes());
  if (await p.evaluate(() => api.open(3))) pbs.push("carte : l'étape 1-4 est ouverte dès le début");
  await press("node:3"); s = await st(); if (s.ph !== "map") pbs.push("carte : une étape fermée se lance"); await shot("carte-ferme");
  // elle glisse au doigt, de gauche à droite
  const x0 = s.mapX; await p.mouse.move(VP[0] * 0.8, VP[1] * 0.5); await p.mouse.down(); for (let i = 1; i <= 6; i++) await p.mouse.move(VP[0] * 0.8 - i * 40, VP[1] * 0.5); await p.mouse.up(); await p.waitForTimeout(300);
  s = await st(); if (s.mapX <= x0 + 50) pbs.push("carte : elle ne glisse pas au doigt (" + x0 + " → " + s.mapX + ")"); await shot("carte-glissee");
  if (s.ph !== "map") pbs.push("carte : glisser a lancé une étape");

  for (const ch of ["coin", "ligne", "part", "croix", "f", "z"]) {
    const E = EXP[ch];
    await press("play");
    // la règle : elle s'arrête après chaque phrase et attend
    s = await wait(s => s.ph === "voir"); if (s.ch !== ch) pbs.push("la carte lance " + s.ch + " au lieu de " + ch);
    const nStops = await p.evaluate(() => G.ch.voir.stops.length);
    for (let i = 0; i < nStops; i++) {
      s = await wait(s => s.voirWait, 20000); i = await p.evaluate(() => G.demo.k);   // après le calque glissé au doigt, un arrêt est sauté await shot(ch + "-voir-arret" + (i + 1));
      await p.waitForTimeout(400); const s2 = await st(); if (!s2.voirWait || Math.abs(s2.voirT - s.voirT) > 0.01) pbs.push(ch + " : l'animation repart sans qu'on touche (arrêt " + (i + 1) + ")");
      const dragStop = await p.evaluate(i => !!(G.ch.voir.drag && G.ch.voir.drag[i] !== undefined), i);
      if (dragStop) {   // le calque du F : un toucher ne le fait pas glisser ; on le glisse au doigt (le 1er), ou MONTRE-MOI (le 2e)
        await p.mouse.click(VP[0] / 2, VP[1] * 0.3); await p.waitForTimeout(150); const s3 = await st(); if (!s3.voirWait) pbs.push(ch + " : un simple toucher fait glisser le calque (arrêt " + (i + 1) + ")");
        await shot(ch + "-voir-calque" + (i + 1));
        if (i < 5) { const [A, B] = await p.evaluate(() => { const L = G.demo.L; return [L.VS[L.w], L.VS[L.v]]; }); await p.mouse.move(A[0], A[1]); await p.mouse.down(); for (let j = 1; j <= 10; j++) await p.mouse.move(A[0] + (B[0] - A[0]) * j / 10, A[1] + (B[1] - A[1]) * j / 10); await p.mouse.up(); }
        else await press("suite");
      }
      else if (i % 3 === 0) await press("suite"); else if (i % 3 === 1) await p.mouse.click(VP[0] / 2, VP[1] * 0.3); else await p.keyboard.press("Enter");
      s = await wait(s => !s.voirWait, 3000);
    }
    await wait(s => s.voirT > 0 && !s.voirWait && s.voirT >= (nStops ? 0 : 0), 3000);
    await p.waitForFunction(() => G.t / VT() > G.ch.voir.end, null, { timeout: 20000 }).catch(() => pbs.push(ch + " : l'animation ne finit pas"));
    await shot(ch + "-voir-fin"); await press("vu");
    // aide 1 : une erreur (le tout entier), puis juste
    s = await setOf(ch + "-aide1", ch, s => s.kind === "aide1"); await shot(ch + "-aide1-pose");
    await tryVal(E.toutVal ? E.toutVal(s) : s.total, E.tout); await shot(ch + "-aide1-pourquoi");
    await drag(s.want); await press("go"); await wait(s => s.ph === "win"); await shot(ch + "-aide1-gagne");
    // aide 2 : la vue tordue (le Glitch se présente au Coin seulement) ; viser à l'œil tombe ; 3 chutes = la réponse, puis la revanche
    if (ch === "coin") { s = await wait(s => s.ph === "glitch"); await shot(ch + "-glitch"); }
    s = await setOf(ch + "-aide2", ch, s => s.kind === "aide2"); await shot(ch + "-aide2-pose");
    if (Math.abs(s.eye - s.want) < 5) pbs.push(ch + " aide 2 : l'œil donne presque la réponse");
    await tryVal(s.eye, "LA VUE MENT"); await shot(ch + "-aide2-vue-ment");
    const ap = E.ap ? E.ap(s) : ch === "part" ? s.ps[0] : s.gs[0];
    await tryVal(ap, Math.abs(ap - s.eye) <= 2 ? "LA VUE MENT" : E.apWhy || "AUTRE PART"); await shot(ch + "-aide2-autre-part");   // si l'œil tombe sur ce nombre, « la vue ment » passe d'abord
    await drag(ap + 1 === s.want ? ap + 2 : ap + 1); await press("go");
    await wait(s => s.ph === "answer"); await shot(ch + "-aide2-reponse");
    s = await setOf(ch + "-aide2-rev", ch, s => s.kind === "aide2" && s.rev); await shot(ch + "-aide2-revanche");
    await drag(s.want); await press("go"); await wait(s => s.ph === "win");
    // sans aide : jusqu'à la carte (3 réussites du premier coup) et toutes les sortes de figures ; le piège nouveau se montre une fois
    let i = 0, card = false;
    while (i < 9) {
      s = await wait(s => inSet(s) || s.ph === "card" || s.ph === "mur");
      if (s.ph === "mur") break;
      if (s.ph === "card") {
        card = true; await shot(ch + "-carte");
        const t = (await p.evaluate(() => api.txt())).map(t => t.s).join(" | ");
        if (!t.includes(E.vrai)) pbs.push(ch + " : la carte ne donne pas le vrai nom (" + E.vrai + ")");
        await press("cardgo"); continue;
      }
      if (s.kind !== "libre") { pbs.push(ch + " : sans aide attendu, reçu " + s.kind); break; }
      s = await passTrap(ch + "-libre" + i, ch);
      await shot(ch + "-libre" + i + "-pose");
      if (Math.abs(s.kNow || 0) < 0.02) pbs.push(ch + " libre " + i + " : figure pas tordue");
      if (s.help) pbs.push(ch + " sans aide : une aide est déjà là");
      if (i === 0 && ch === "coin") {   // la calculette : au doigt, puis au clavier
        await press("calc"); let c = (await st()).calc; if (!c.open || !c.on) pbs.push("la calculette ne s'ouvre pas");
        for (const k of [...String(s.total).split(""), ...s.ps.flatMap(g => ["−", ...String(g).split("")]), "="]) await press("k:" + k);
        c = (await st()).calc; if (c.res !== s.want) pbs.push(`calculette : ${c.s}, attendu ${s.want}`);
        await shot(ch + "-libre0-calculette");
        await press("k:C"); await p.keyboard.type(s.total + "-" + s.ps.join("-")); await p.keyboard.press("Enter");
        c = (await st()).calc; if (c.res !== s.want) pbs.push(`calculette au clavier : ${c.s}`);
        await press("calcx");
      }
      if (i === (E.otherAt === undefined ? 1 : E.otherAt)) { const o = E.other(s); if (o > 0 && o <= 180 && o !== s.want && !s.ps.includes(o)) { await tryVal(o, E.otherWhy); await shot(ch + "-libre-pourquoi-autre-regle"); await drag(s.want); await press("go"); await wait(s => s.ph === "win"); i++; continue; } }
      await drag(s.want); await press("go"); await wait(s => s.ph === "win" || s.ph === "card"); await shot(ch + "-libre" + i + "-gagne");
      i++;
    }
    if (!card) pbs.push(ch + " : pas de carte gagnée");
    if (E.trap && !trapsSeen.has(ch)) pbs.push(ch + " : le piège nouveau ne s'est pas montré");
    // le mur
    s = await wait(s => s.ph === "mur"); await shot(ch + "-mur-debut");
    const pts = await p.evaluate(() => api.murPts());
    const tap = async q => { await p.mouse.click(q.x, q.y); await p.waitForTimeout(vite ? 200 : 1700); };
    const trap = pts.find(q => q.kind === "trap"), far = pts.find(q => q.kind === "giv" && !q.ok);
    if (trap) { await tap(trap); s = await st(); if (!(s.msg || "").includes(E.trap)) pbs.push(ch + " mur : le piège dit « " + s.msg + " »"); await shot(ch + "-mur-piege"); }
    else if (E.trap && !(E.trapSmallOk && VP[0] < 400)) pbs.push(ch + " mur : pas de piège dans la figure");
    if (!E.trap && trap) pbs.push(ch + " mur : un piège dans un chapitre qui n'en a pas");
    if (far) { await tap(far); s = await st(); if (!(s.msg || "").includes(E.far)) pbs.push(ch + " mur : la mesure d'ailleurs dit « " + s.msg + " »"); await shot(ch + "-mur-ailleurs"); }
    for (const q of pts.filter(q => q.ok)) { await tap(q); await shot(ch + "-mur-trouve-" + q.kind); }
    s = await wait(s => s.mur && s.mur.step === 1); await shot(ch + "-mur-cartes");
    const bad = s.mur.cards.findIndex(c => c !== ch), good = s.mur.cards.indexOf(ch);
    await p.evaluate(i => api.press("card:" + i), bad); await p.waitForTimeout(vite ? 150 : 400); await shot(ch + "-mur-carte-fausse");
    s = await st(); if (!(s.msg || "").includes("PAS")) pbs.push(ch + " mur : la carte fausse ne dit pas pourquoi");
    await p.waitForTimeout(vite ? 200 : 1300);
    await p.evaluate(i => api.press("card:" + i), good);
    await wait(s => s.mur && s.mur.done); await shot(ch + "-mur-preuve");
    await press("murgo");
    // la feuille
    s = await setOf(ch + "-feuille", ch, s => s.kind === "feuille"); await shot(ch + "-feuille-pose");
    const pres = [2, -2, 1, -1].map(d => s.want + d).find(v => v > 0 && v !== s.total && !s.ps.includes(v));
    await press("calc"); await tryVal(pres, "PRESQUE"); await shot(ch + "-feuille-presque"); await press("calcx");
    await drag(s.want); await press("go"); await wait(s => s.ph === "win"); await shot(ch + "-feuille-juste");
    await wait(s => s.ph === "fin"); await shot(ch + "-fin");
    const tf = (await p.evaluate(() => api.txt())).map(t => t.s).join(" | "); if (!tf.includes(E.vrai)) pbs.push(ch + " fin : pas de vrai nom");
    await press("tomap"); s = await wait(s => s.ph === "map"); await shot(ch + "-carte-apres");
    const done = await p.evaluate(ch => Object.keys(SAVE.done).filter(k => k.startsWith(ch)).length, ch);
    if (done !== 6) pbs.push(ch + " : " + done + " étapes notées faites au lieu de 6");
    if (!(await p.evaluate(k => api.open(k), nodes.findIndex(q => q.ch === ch && q.st === "train")))) pbs.push(ch + " : l'entraînement ne s'ouvre pas après la feuille");
  }
  // l'entraînement libre : des figures mélangées, sans fin ; on sort par la carte
  const tk = nodes.map((q, i) => q.st === "train" ? i : -1).filter(i => i >= 0).pop();   // le dernier entraînement : il mélange tous les chapitres
  await press("node:" + tk); const seen = new Set();
  for (let j = 0; j < 9; j++) { s = await setOf("train" + j, "x", s => s.kind === "train"); seen.add(s.ch + ":" + s.total); if (j < 2) await shot("train" + j); await drag(s.want); await press("go"); await wait(s => s.ph === "win"); }
  s = await wait(s => inSet(s) && s.kind === "train"); if (s.ph !== "set" && s.ph !== "trap") pbs.push("l'entraînement s'arrête tout seul");
  await press("map"); s = await wait(s => s.ph === "map");
  console.log("entraînement : " + [...seen].join(", "));
  // l'accès adulte : caché ; appui long 3 s sur le logo ; un mauvais mot ; le bon mot (reçu à part) ; aller à une étape
  if (await p.$("#dev")) pbs.push("l'accès adulte est ouvert sans qu'on le demande");
  await p.mouse.move(36, 32); await p.mouse.down(); await p.waitForTimeout(1200); await p.mouse.up(); await p.waitForTimeout(300);
  if (await p.$("#dev")) pbs.push("l'accès adulte s'ouvre avec un appui court");
  await p.mouse.down(); await p.waitForTimeout(3300); await p.mouse.up(); await p.waitForTimeout(200);
  if (!(await p.$("#dev input"))) pbs.push("l'appui long sur le logo n'ouvre pas l'accès adulte");
  else {
    await p.fill("#dev input", "bonjour"); await p.keyboard.press("Enter"); await p.waitForTimeout(100);
    await p.screenshot({ path: `${out}/${String(++n).padStart(3, "0")}-adulte-mauvais-mot.png` });
    if ((await st()).dev) pbs.push("un mauvais mot ouvre l'accès adulte");
    if (MOT) {
      await p.fill("#dev input", MOT); await p.keyboard.press("Enter"); await p.waitForTimeout(150);
      await p.screenshot({ path: `${out}/${String(++n).padStart(3, "0")}-adulte-panneau.png`, fullPage: true });
      if (!(await st()).dev) pbs.push("le bon mot n'ouvre pas l'accès adulte");
      await p.click('#dev [data-k="n10"]'); s = await wait(s => s.ph !== "map");
      if (s.node !== 10) pbs.push("adulte : aller à l'étape 10 donne l'étape " + s.node);
      await p.waitForTimeout(200); await shot("adulte-dans-niveau");
      await press("dev"); await p.click('#dev [data-k="next"]'); s = await wait(s => s.node === 11, 3000);
      // la bande adulte : la flèche de droite avance d'un moment (une phrase, un exercice, le piège, la carte…), celle de gauche recule
      let m0 = await p.evaluate(() => api.mom());
      for (let i = 0; i < 12; i++) {
        await p.mouse.click(VP[0] - 30, 64 + 23); await p.waitForTimeout(120);
        const m1 = await p.evaluate(() => api.mom());
        if (m1.i <= m0.i && m0.i < m0.n - 1) pbs.push(`adulte : la flèche de droite n'avance pas (${m0.lab} → ${m1.lab})`);
        if (i === 3 || i === 9) await shot("adulte-fleche-" + m1.lab.replace(/[^A-Z0-9]+/gi, "-").toLowerCase());
        m0 = m1;
      }
      await p.mouse.click(30, 64 + 23); await p.waitForTimeout(120);
      if ((await p.evaluate(() => api.mom())).i >= m0.i) pbs.push("adulte : la flèche de gauche ne recule pas");
      await press("dev"); await p.click('#dev [data-k="off"]'); if ((await st()).dev) pbs.push("adulte : on ne peut pas le quitter");
    } else console.log("(mot de l'accès adulte non donné au robot : MOT_ADULTE)");
  }
  console.log(errs.length || pbs.length ? "V11 : À REVOIR" : "V11 : TOUT VA BIEN", `(${n} captures, ${VP.join("x")})`);
  errs.forEach(e => console.log("ERREUR JS :", e)); [...new Set(pbs)].forEach(x => console.log("PROBLÈME :", x));
  await b.close();
})();
