// L'atelier (essai n° 5) : le morceau de 2 minutes joué au doigt, comme un joueur.
// Usage (depuis source/jeu/) : NODE_PATH=$(npm root -g) node tests/atelier.js [dossier des captures]
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");
const OUT = process.argv[2] || "/tmp/atelier";
fs.mkdirSync(OUT, { recursive: true });
const URL = "file://" + path.join(__dirname, "..", "atelier.html");
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ok = 0; const err = [];
const check = (c, m) => { if (c) ok++; else { err.push(m); console.log("  ✗ " + m); } };

async function box(page, sel) { return page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, b: r.bottom, t: r.top }; }); }
async function tap(page, sel) { await page.$eval(sel, e => e.scrollIntoView({ block: "nearest" })); const b = await box(page, sel); if (!b.w) throw new Error("invisible " + sel); await page.touchscreen.tap(b.x, b.y); await sleep(90); }
const hint = page => page.$eval("#hint", e => e.textContent);
const G = (page, k) => page.evaluate(k => { const g = window.__a.G; return g && g[k]; }, k);

// Aucun texte du dessin ne se pose sur un autre, aucun ne sort du cadre.
async function textsOk(page, where) {
  const r = await page.evaluate(() => {
    const sv = document.getElementById("sv"), vb = sv.getBoundingClientRect();
    const ts = [...sv.querySelectorAll("text")].map(t => ({ s: t.textContent, b: t.getBoundingClientRect() }));
    const bad = [];
    ts.forEach((a, i) => {
      if (a.b.left < vb.left - 1 || a.b.right > vb.right + 1 || a.b.top < vb.top - 1 || a.b.bottom > vb.bottom + 1) bad.push("sort : " + a.s);
      ts.slice(i + 1).forEach(c => { const ox = Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left), oy = Math.min(a.b.bottom, c.b.bottom) - Math.max(a.b.top, c.b.top); if (ox > 1 && oy > 1) bad.push(a.s + " sur " + c.s); });
    });
    return bad;
  });
  check(!r.length, `${where} : textes ${r.join(" ; ")}`);
}
// Tout ce qui se touche fait 44 px au moins.
async function sizesOk(page, where) {
  const r = await page.evaluate(() => [...document.querySelectorAll("button,[role=button]")].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.width < 43.5 || b.height < 43.5); }).map(e => e.id || e.dataset.tp || e.dataset.v || e.className));
  check(!r.length, `${where} : boutons trop petits ${r.join(",")}`);
}
async function fitsScreen(page, where) {
  const r = await page.evaluate(() => { const H = innerHeight, W = innerWidth; return [...document.querySelectorAll(".scr.on button, .scr.on .hint")].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.bottom > H + 1 || b.right > W + 1); }).map(e => e.id || e.className); });
  check(!r.length, `${where} : hors de l'écran ${r.join(",")}`);
}

(async () => {
  const br = await chromium.launch();
  for (const [w, h] of [[414, 896], [320, 568], [896, 414]]) {
    const tag = `${w}x${h}`; console.log("— " + tag);
    const ctx = await br.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 800, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    const js = []; page.on("pageerror", e => js.push(e.message));
    await page.goto(URL); await sleep(200);
    check(await page.evaluate(() => document.fonts.check("16px Lexend")), "Lexend chargée");
    // 1. Le mur : le cadre à fabriquer, le reste se voit (le « spoil »)
    const cards = await page.$$eval(".card", c => c.map(e => e.className));
    check(cards.length === 6 && cards[0].includes("todo") && cards.filter(c => c.includes("lock")).length === 5, "mur : 1 à fabriquer, 5 à venir");
    await page.screenshot({ path: `${OUT}/${tag}-1-mur.png` });
    await tap(page, '.card[data-id="etagere"]');
    check(/cadre/.test(await page.$eval("#wmsg", e => e.textContent)), "l'étagère fermée dit pourquoi");
    await tap(page, '.card[data-id="cadre"]');
    // 2. Prouver d'abord : la scie est fermée
    check(await G(page, "phase") === "prove" && !(await page.$("#cut")), "scie fermée avant la preuve");
    await textsOk(page, tag + " plan"); await sizesOk(page, tag + " tampons"); await fitsScreen(page, tag + " tampons");
    await page.screenshot({ path: `${OUT}/${tag}-2-preuve.png` });
    await tap(page, '[data-tp="plat"]'); await sleep(150);
    check((await hint(page)).includes("ligne droite"), "mauvais tampon : la raison");
    check(await G(page, "phase") === "prove", "mauvais tampon : rien ne s'ouvre");
    await tap(page, '[data-tp="droit"]'); await sleep(120);
    check((await page.$$eval(".fiche li.on", l => l.length)) === 1, "1 tampon juste = 1 ligne");
    await tap(page, '[data-tp="moitie"]'); await sleep(150);
    check(await G(page, "phase") === "cut", "2 tampons justes : la scie s'ouvre");
    const fl = await page.$$eval(".fiche li", l => l.map(e => e.textContent));
    check(fl[0].startsWith("On sait que") && fl[1].includes("bissectrice") && fl[2].startsWith("Donc") && fl[2].endsWith("…"), "rédaction : 3 lignes, le résultat pas encore");
    check((await hint(page)).includes("90 ÷ 2"), "le calcul arrive avec la scie");
    // 3. La molette : − et +, le mot suit
    await tap(page, "#minus"); await tap(page, "#minus");
    check(await G(page, "a") === 88, "molette − ");
    check(await page.$$eval("#sv text", t => t.some(e => /88° · aigu/.test(e.textContent))), "le mot « aigu » suit la lame");
    await page.evaluate(() => { const m = document.getElementById("mol"); m.value = 40; m.dispatchEvent(new Event("input")); });
    await textsOk(page, tag + " molette"); await fitsScreen(page, tag + " molette");
    await page.screenshot({ path: `${OUT}/${tag}-3-scie.png` });
    // 4. Couper à 40 : la pièce et la chute, 140 + 40 = 180 sur le bord
    await tap(page, "#cut"); await sleep(150);
    check(await G(page, "phase") === "cutdone", "coupé");
    const txt = await page.$$eval("#sv text", t => t.map(e => e.textContent).join("|"));
    check(txt.includes("40° · aigu") && txt.includes("140° · obtus") && txt.includes("140° + 40° = 180°"), "pièce : 40 aigu et 140 obtus, 180 sur le bord");
    await textsOk(page, tag + " coupe");
    await page.screenshot({ path: `${OUT}/${tag}-4-coupe.png` });
    await tap(page, "#pose"); await sleep(120);
    check((await hint(page)).includes("40° + 40° = 80°") && await G(page, "phase") === "fit", "40 : le coin bâille, le calcul le dit");
    check(await page.$('#sv polygon[fill="#FFF3B0"]'), "on voit le jour");
    await textsOk(page, tag + " jour");
    await page.screenshot({ path: `${OUT}/${tag}-5-jour.png` });
    // 50 : ça se chevauche
    await tap(page, "#recut");
    await page.evaluate(() => { const m = document.getElementById("mol"); m.value = 50; m.dispatchEvent(new Event("input")); });
    await tap(page, "#cut"); await tap(page, "#pose");
    check((await hint(page)).includes("50° + 50° = 100°") && await page.$('#sv polygon[fill="url(#hh)"]'), "50 : chevauchement hachuré");
    await page.screenshot({ path: `${OUT}/${tag}-6-dessus.png` });
    // jamais bloqué : 4e planche = la réserve
    await tap(page, "#recut");
    await page.evaluate(() => { const m = document.getElementById("mol"); m.value = 30; m.dispatchEvent(new Event("input")); });
    await tap(page, "#cut"); await tap(page, "#pose"); await tap(page, "#recut");
    check(await G(page, "boards") === 0, "3 planches utilisées");
    await page.evaluate(() => { const m = document.getElementById("mol"); m.value = 45; m.dispatchEvent(new Event("input")); });
    await tap(page, "#cut");
    check(await G(page, "boards") === 2, "la réserve en redonne");
    await tap(page, "#pose");
    check(await G(page, "phase") === "won" && (await page.$$eval(".fiche li", l => l[2].textContent)).endsWith("45°."), "45 : le coin ferme, la rédaction finit");
    await page.screenshot({ path: `${OUT}/${tag}-7-cadre.png` });
    await tap(page, "#hang");
    const c2 = await page.$$eval(".card", c => c.map(e => e.className));
    check(c2[0].includes("done") && c2[1].includes("todo"), "le cadre au mur, l'étagère s'ouvre");
    await page.screenshot({ path: `${OUT}/${tag}-8-mur.png` });
    // 5. L'étagère : bois déjà coupé, choisi par son nombre
    await tap(page, '.card[data-id="etagere"]');
    await textsOk(page, tag + " étagère"); await fitsScreen(page, tag + " étagère");
    check(!(await page.$("#seek")), "bac fermé avant la preuve");
    await tap(page, '[data-tp="moitie"]'); await sleep(120);
    check((await hint(page)).includes("pareils"), "étagère : mauvais tampon expliqué");
    await tap(page, '[data-tp="droit"]'); await tap(page, '[data-tp="deux"]'); await sleep(120);
    check(await G(page, "phase") === "pick" && (await hint(page)).includes("90 − 35"), "bac ouvert, calcul");
    check((await page.$$eval(".fiche li", l => l[1].textContent)).includes("complémentaires"), "le mot complémentaires, expliqué dessous");
    check(!(await page.$$eval("#sv text", t => t.some(e => /^(35|55|145|45)°$/.test(e.textContent) && e.getAttribute("y") > 150))), "les cales du bac ne se lisent pas avant d'être demandées");
    await fitsScreen(page, tag + " bac");
    await page.screenshot({ path: `${OUT}/${tag}-9-bac.png` });
    const ask = async v => { await page.evaluate(v => { const m = document.getElementById("mol"); m.value = v; m.dispatchEvent(new Event("input")); }, v); await tap(page, "#seek"); };
    await ask(35);
    check((await hint(page)).includes("35° + 35° = 70°"), "35 : bâille");
    await ask(145);
    check((await hint(page)).includes("35° + 145° = 180°"), "145 : dépasse");
    await textsOk(page, tag + " 145");
    await page.screenshot({ path: `${OUT}/${tag}-10-dépasse.png` });
    const b0 = await G(page, "boards");
    await ask(60);
    check(await G(page, "boards") === b0 - 1 && (await hint(page)).includes("95°"), "60 : pas dans le bac, coupée dans une planche");
    await tap(page, "#plus"); await tap(page, "#minus");
    await ask(55);
    check(await G(page, "phase") === "won", "55 : plein");
    await page.screenshot({ path: `${OUT}/${tag}-11-etagere.png` });
    await tap(page, "#hang");
    check((await page.$eval("#wmsg", e => e.textContent)).includes("Fin de l'essai"), "fin de l'essai au mur");
    // 6. Recharger : le mur est gardé
    await page.reload(); await sleep(200);
    const c3 = await page.$$eval(".card", c => c.map(e => e.className));
    check(c3[0].includes("done") && c3[1].includes("done"), "rechargé : les 2 objets restent");
    await tap(page, "#fiches");
    check((await page.$$eval("#ovb h3", h => h.length)) === 2, "Mes fiches : 2 fiches");
    await page.screenshot({ path: `${OUT}/${tag}-12-fiches.png` });
    await tap(page, "#raz");
    check((await page.$$eval(".card.done", c => c.length)) === 0, "tout recommencer");
    // 7. Les mots qui jugent
    const all = await page.evaluate(() => document.body.innerText + [...document.scripts].map(s => s.textContent).join(""));
    check(!/\b(faux|raté|nul|trop grand|trop petit|Bravo)\b/i.test(all.replace(/data:font[^)]*\)/g, "")), "aucun mot qui juge");
    check(!js.length, "erreurs JS : " + js.join(" | "));
    await ctx.close();
  }
  await br.close();
  console.log(`${ok} ok, ${err.length} problème(s)`);
  console.log(err.length ? "ATELIER : À CORRIGER" : "ATELIER : TOUT VA BIEN");
  process.exit(err.length ? 1 : 0);
})();
