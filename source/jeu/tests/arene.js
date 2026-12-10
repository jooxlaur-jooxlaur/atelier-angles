// Test de l'essai 3D (arene.html) : les règles du cahier des charges qu'il montre.
// cd source/jeu && NODE_PATH=$(npm root -g) node tests/arene.js   (après node arene/build.mjs)
const { chromium } = require("playwright");
const path = require("path");
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("ÉCHEC :", m); } };
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  for (const [w, h] of [[414, 896], [320, 568], [896, 414]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true });
    const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto("file://" + path.resolve(__dirname, "../arene.html"));
    await p.waitForSelector('body[data-ready="1"]', { timeout: 60000 });
    // 1. les niveaux : angle vrai 48 à 75, le croquis ment d'au moins 11°, le même numéro = le même niveau
    const lv = await p.evaluate(() => { const r = []; for (let n = 1; n < 400; n++) r.push(__arene.mkLevel(n)); return r; });
    ok(lv.every(L => L.t >= 48 && L.t <= 75 && Math.abs(L.dz) >= 11 && [1, 2, 3].includes(L.v)), "niveaux hors des règles");
    ok(JSON.stringify(await p.evaluate(() => __arene.mkLevel(57))) === JSON.stringify(lv[56]), "même numéro, autre niveau");
    // 2. la calculette
    const c = await p.evaluate(() => [__arene.calc("180−118"), __arene.calc("(180-40)-90"), __arene.calc("62")]);
    ok(c.join() === "62,50,62", "calcul faux " + c);
    await p.click("#play");
    // tirer tout de suite = « prends le temps de regarder » (rien ne part)
    await p.evaluate(() => { __arene.setExpr("62"); __arene.fire(); });
    ok(/temps de regarder/.test(await p.textContent("#msg")) && !(await p.evaluate(() => __arene.sim)), "tir trop rapide accepté");
    await p.evaluate(() => __arene.setExpr(""));
    // 3. taper ne fait pas tourner la porte (pas de réglage à l'œil)
    for (const k of ["1", "8", "0", "−"]) await p.click(`[data-k="${k}"]`);
    await p.click("#sketch [data-num]");
    ok(await p.textContent("#eq") === "= 62", "le résultat du calcul ne s'affiche pas");
    ok(Math.abs(await p.evaluate(() => __arene.gate)) < .01, "la porte a bougé avant le tir");
    await p.evaluate(() => window.__fast = 1);
    await p.click("#fire");
    await p.waitForSelector("#res.on", { timeout: 40000 });
    ok(/PARFAIT/.test(await p.textContent("#res h1")), "180 − 118 n'a pas réussi");
    ok(/est parallèle à/.test(await p.textContent("#res")), "la rédaction n'est pas en phrases");
    await p.click("#tg"); ok(/\/\/ veut dire/.test(await p.textContent("#res")), "le code // n'est pas expliqué");
    await p.click("#next");
    // 5. une mesure à 1° près ne passe pas, et le tir suivant a d'autres nombres
    const L1 = await p.evaluate(() => __arene.L);
    await p.evaluate(t => __arene.setExpr(String(t + 1)), L1.t);
    await p.click("#fire");
    await p.waitForSelector("#res.on", { timeout: 40000 });
    ok(/RICOCHET/.test(await p.textContent("#res h1")), "1° d'écart a réussi");
    await p.click("#next");
    const L2 = await p.evaluate(() => __arene.L);
    ok(L2.n !== L1.n, "même niveau après un raté");
    // 6. rien ne dépasse de l'écran
    const over = await p.evaluate(() => [...document.querySelectorAll("#panel *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.bottom > innerHeight + 1); }).length);
    ok(over === 0, w + " : " + over + " éléments du panneau dépassent");
    ok(!errs.length, "erreurs : " + errs.join(" | "));
    await p.close();
  }
  await b.close();
  console.log(bad ? bad + " échec(s)" : "Tout est bon.");
  process.exit(bad ? 1 : 0);
})();
