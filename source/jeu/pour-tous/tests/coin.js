/* Le robot du Coin (v10) : il joue tout le quartier comme un joueur, prend une capture à chaque écran et vérifie.
   NODE_PATH=… node pour-tous/tests/coin.js <dossier> [414|320|896couche|360|1280] [vite]
   Il vérifie : aucune erreur, textes ≥ 16 px, aucun texte sur un autre, boutons ≥ 44 px et dans l'écran ;
   la règle s'arrête après chaque phrase (SUITE, toucher, Entrée) ; chaque erreur dit le bon pourquoi (dont « PRESQUE ») ; la calculette (au doigt, au clavier) calcule juste ; viser à l'œil sur la vue tordue tombe (« LA VUE MENT ») ;
   3 chutes = la réponse avec son calcul, puis une revanche ; la carte vient après 3 réussites du premier coup ;
   le mur : le piège et la mesure d'ailleurs disent pourquoi, les cartes fausses aussi ; la feuille. */
const { chromium } = require("playwright"); const path = require("path"), fs = require("fs");
const out = process.argv[2] || "captures-coin", size = process.argv[3] || "414", vite = process.argv.includes("vite");
const VP = { "414": [414, 896], "320": [320, 568], "896couche": [896, 414], "360": [360, 640], "1280": [1280, 720] }[size];
fs.mkdirSync(out, { recursive: true });
const file = path.resolve(__dirname, "..", "jeu180-v10.html");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] } });
  const errs = [], pbs = []; let n = 0;
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await p.goto("file:///" + file.replace(/\\/g, "/") + "?seed=7" + (vite ? "&vite" : "")); await p.waitForTimeout(400);
  // les noms d'angle : des milliers de figures nommées, chaque nom possible (toutes les paires de demi-droites), lu dans les 2 sens.
  // Liste propre au robot, écrite à part de celle du jeu : si le jeu en oublie un, le robot le voit.
  const noms = await p.evaluate(() => {
    const MOTS = ["ZOB", "CUL", "PD", "FDP", "NTM", "VTF", "PUT", "BIT", "CON", "NIK", "NIQ", "KKK", "SS", "WC", "PET", "PUE", "NUL", "TG", "FN", "SEX", "NEG", "NAZ", "KC", "BTE", "MRD", "VTM", "SUC", "KON", "KUL", "ENC", "PDE", "BZ"];
    const mauvais = x => { const r = x.split("").reverse().join(""); return MOTS.find(w => x.includes(w) || r.includes(w)); };
    let figs = 0, vus = 0; const faux = [];
    for (let i = 0; i < 1500; i++) for (const k of ["mur", "feuille"]) {
      const lv = genLevel(k, 0); if (!lv || !lv.names) continue; figs++;
      const R = lv.names.rays.map(r => r[1]), v = lv.names.vname;
      for (const a of R) for (const c of R) if (a !== c) { vus++; const m = mauvais(a + v + c); if (m && faux.length < 5) faux.push(a + v + c + " (" + m + ")"); }
    }
    return { figs, vus, faux };
  });
  console.log("noms : " + noms.figs + " figures, " + noms.vus + " noms lus, " + noms.faux.length + " interdit(s)");
  if (noms.figs < 1000) pbs.push("noms : trop peu de figures nommées (" + noms.figs + ")");
  noms.faux.forEach(f => pbs.push("nom interdit : " + f));
  await p.evaluate(() => api.reset()); await p.waitForTimeout(100);
  const st = () => p.evaluate(() => api.st());
  const wait = async (f, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await st(); if (f(s)) return s; await p.waitForTimeout(40); } const s = await st(); pbs.push("attente trop longue (" + s.ph + ")"); return s; };
  const shot = async nm => {
    await p.waitForTimeout(vite ? 60 : 250);
    const f = `${out}/${String(++n).padStart(2, "0")}-${nm}.png`; await p.screenshot({ path: f });
    const r = await p.evaluate(([W, H]) => {
      const T = api.txt(), o = [];
      T.forEach(t => { if (t.size < 15.5) o.push("texte trop petit : " + t.s); if (t.x < -1 || t.y < -1 || t.x + t.w > W + 1 || t.y + t.h > H + 1) o.push("texte hors écran : " + t.s); });
      for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], c = T[j]; if (a.x < c.x + c.w - 2 && a.x + a.w - 2 > c.x && a.y < c.y + c.h - 2 && a.y + a.h - 2 > c.y) o.push("2 textes l'un sur l'autre : « " + a.s + " » / « " + c.s + " »"); }
      api.hits().forEach(h => { if (h.w < 43.5 || h.h < 43.5) o.push("bouton trop petit : " + h.id); if (h.x < -1 || h.y < -1 || h.x + h.w > W + 1 || h.y + h.h > H + 1) o.push("bouton hors écran : " + h.id); });
      const s = api.st(); if (!s.layOk) o.push("figure mal placée : " + s.iss.join(", "));
      return o;
    }, VP);
    r.forEach(x => pbs.push(nm + " : " + x));
  };
  const press = id => p.evaluate(id => api.press(id), id);
  const drag = async th => { const [x, y] = await p.evaluate(th => api.armXY(th), th); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 1, y + 1); await p.mouse.up(); await p.evaluate(th => api.set(th), th); };
  const tryVal = async (th, expect) => {
    await drag(th); await press("go"); await wait(s => s.ph === "set" || s.ph === "answer" || s.ph === "unwarp" || s.ph === "ride" || s.ph === "win");
    const s = await st();
    if (expect && !(s.msg || "").includes(expect)) pbs.push(`pourquoi attendu « ${expect} », reçu « ${s.msg} » (essai ${th}, il fallait ${s.want})`);
    return s;
  };
  const playRight = async nm => { const s0 = await wait(s => s.ph === "set"); await shot(nm + "-pose"); await drag(s0.want); await shot(nm + "-regle"); await press("go"); await wait(s => s.ph === "win" || s.ph === "card"); await shot(nm + "-gagne"); };

  // l'écran titre
  await shot("titre");
  await press("start");
  // la règle en animation
  await wait(s => s.ph === "voir");
  // elle s'arrête après chaque phrase et attend : le bouton SUITE, un toucher n'importe où, la touche Entrée
  for (let i = 0; i < 4; i++) {
    let s = await wait(s => s.voirWait, 20000); await shot("voir-arret" + (i + 1));
    await p.waitForTimeout(500); const s2 = await st(); if (!s2.voirWait || Math.abs(s2.voirT - s.voirT) > 0.01) pbs.push("l'animation repart sans qu'on touche (arrêt " + (i + 1) + ")");
    if (i < 2) await press("suite"); else if (i === 2) await p.mouse.click(VP[0] / 2, VP[1] * 0.3); else await p.keyboard.press("Enter");
    s = await wait(s => !s.voirWait, 3000);
  }
  await wait(s => s.voirT > 9.3, 20000); await shot("voir-fin"); await press("vu");
  // aide 1 : une erreur (le coin entier), puis juste
  let s = await wait(s => s.ph === "set" && s.kind === "aide1"); await shot("aide1-pose");
  await tryVal(90, "TOUT LE COIN"); await shot("aide1-pourquoi");
  await drag(s.want); await press("go"); await wait(s => s.ph === "win"); await shot("aide1-gagne");
  // aide 2 : le Glitch tord la vue ; viser à l'œil tombe
  s = await wait(s => s.ph === "glitch"); await shot("glitch-debut");
  await wait(s => s.ph === "set" && s.kind === "aide2"); await shot("aide2-pose");
  s = await st(); if (Math.abs(s.eye - s.want) < 5) pbs.push("aide 2 : l'œil donne presque la réponse");
  await tryVal(s.eye, "LA VUE MENT"); await shot("aide2-vue-ment");
  // puis 2 autres erreurs : la réponse avec son calcul, puis la revanche
  await tryVal(s.gs[0], "AUTRE PART"); await shot("aide2-autre-part");
  await drag(s.gs[0] + 1 === s.want ? s.gs[0] + 2 : s.gs[0] + 1); await press("go");
  await wait(s => s.ph === "answer"); await shot("aide2-reponse");
  await wait(s => s.ph === "win"); await shot("aide2-apres-reponse");
  s = await wait(s => s.ph === "set" && s.kind === "aide2"); if (!s.rev) pbs.push("pas de revanche après la réponse donnée"); await shot("aide2-revanche");
  await drag(s.want); await press("go"); await wait(s => s.ph === "win");
  // sans aide : 3 réussites du premier coup = la carte (une erreur au milieu ne coûte rien)
  for (let i = 0; i < 3; i++) {
    s = await wait(s => s.ph === "set" && s.kind === "libre"); await shot("libre" + i + "-pose"); if (Math.abs(s.kNow || 0) < 0.02) pbs.push("libre " + i + " : figure pas tordue, l'œil peut lire l'angle (k=" + s.k + ", kNow=" + s.kNow + ")");
    if (s.help) pbs.push("sans aide : une aide est déjà là");
    if (i === 0) {   // la calculette : au doigt, puis au clavier ; elle calcule juste ; elle se ferme
      await press("calc"); let c = (await st()).calc; if (!c.open || !c.on) pbs.push("la calculette ne s'ouvre pas");
      await shot("libre0-calculette-vide");
      for (const k of ["9", "0", "−", ...String(s.gs[0]).split(""), ...s.gs.slice(1).flatMap(g => ["−", ...String(g).split("")]), "="]) await press("k:" + k);
      c = (await st()).calc; if (c.res !== s.want) pbs.push(`calculette : ${c.s}, attendu ${s.want}`);
      await shot("libre0-calculette");
      await press("k:C"); await p.keyboard.type("90-" + s.gs.join("-")); await p.keyboard.press("Enter");
      c = (await st()).calc; if (c.res !== s.want || (await st()).ph !== "set") pbs.push(`calculette au clavier : ${c.s} (${(await st()).ph})`);
      await press("calcx"); c = (await st()).calc; if (c.open) pbs.push("la calculette ne se ferme pas");
    }
    if (i === 1) { await tryVal(180 - s.gs.reduce((a, b) => a + b, 0), "PAS 180"); await shot("libre-pourquoi-180"); await drag(s.want); await press("go"); await wait(s => s.ph === "win"); s = await wait(s => s.ph === "set" && s.kind === "libre"); await shot("libre" + i + "b-pose"); }
    await drag(s.want); await press("go"); await wait(s => s.ph === "win" || s.ph === "card"); await shot("libre" + i + "-gagne");
  }
  s = await wait(s => s.ph === "card"); if (!s.card || s.slots !== 3) pbs.push("la carte n'est pas gagnée après 3 réussites"); await shot("carte");
  await press("cardgo");
  // le mur : le piège, la mesure d'ailleurs, puis les preuves ; une carte fausse, puis la bonne
  s = await wait(s => s.ph === "mur"); await shot("mur-debut");
  const pts = await p.evaluate(() => api.murPts());
  const tap = async q => { await p.mouse.click(q.x, q.y); await p.waitForTimeout(vite ? 200 : 1700); };
  const trap = pts.find(q => q.kind === "trap"), far = pts.find(q => q.kind === "giv" && !q.ok);
  if (trap) { await tap(trap); s = await st(); if (!(s.msg || "").includes("PAS DE CARRÉ")) pbs.push("mur : le piège ne dit pas « pas de carré »"); await shot("mur-piege"); }
  else pbs.push("mur : pas de piège dans la figure");
  if (far) { await tap(far); s = await st(); if (!(s.msg || "").includes("PAS DANS LE COIN")) pbs.push("mur : la mesure d'ailleurs ne dit pas pourquoi"); await shot("mur-ailleurs"); }
  for (const q of pts.filter(q => q.ok)) { await tap(q); await shot("mur-trouve-" + q.kind); }
  s = await wait(s => s.mur && s.mur.step === 1); await shot("mur-cartes");
  const bad = s.mur.cards.findIndex(c => c !== "coin"), good = s.mur.cards.indexOf("coin");
  await p.evaluate(i => { const h = api.hits().find(h => h.id === "card:" + i); h && api.press(h.id); }, bad); await p.waitForTimeout(vite ? 150 : 400); await shot("mur-carte-fausse");
  s = await st(); if (!(s.msg || "").includes("ICI, PAS DE")) pbs.push("mur : la carte fausse ne dit pas pourquoi");
  await p.waitForTimeout(vite ? 200 : 1300);
  await p.evaluate(i => api.press("card:" + i), good);
  await wait(s => s.mur && s.mur.done); await shot("mur-preuve");
  await press("murgo");
  // la feuille
  s = await wait(s => s.ph === "set" && s.kind === "feuille"); await shot("feuille-pose");
  // un faux pas de calcul dit « PRESQUE », la flèche pas tournée dit « TOURNE »
  const pres = [2, -2, 1, -1].map(d => s.want + d).find(v => v > 0 && v !== 90 && !s.gs.includes(v));
  await press("calc");   // calculette ouverte : le pourquoi se lit dans son écran
  await tryVal(pres, "PRESQUE"); await shot("feuille-presque");
  if (s.want > 15 && !s.gs.includes(3)) { await tryVal(3, "TOURNE"); await shot("feuille-tourne"); }
  await press("calcx");
  await drag(s.want); await shot("feuille-regle"); await press("go"); await wait(s => s.ph === "win"); await shot("feuille-juste");
  await wait(s => s.ph === "fin"); await shot("fin");
  // revoir la règle depuis la fin, puis la carte reste
  console.log(errs.length || pbs.length ? "COIN : À REVOIR" : "COIN : TOUT VA BIEN", `(${n} captures, ${VP.join("x")})`);
  errs.forEach(e => console.log("ERREUR JS :", e)); pbs.forEach(x => console.log("PROBLÈME :", x));
  await b.close();
})();
