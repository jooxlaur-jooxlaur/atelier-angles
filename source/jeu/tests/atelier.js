// L'atelier (essai n° 5 bis) : le cadre et l'étagère fabriqués de A à Z, comme un joueur (doigt et souris).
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

const G = (page, k) => page.evaluate(k => { const g = window.__a.G; return g && g[k]; }, k);
async function waitPh(page, ph, ms = 5000) {
  try { await page.waitForFunction(ph => { const g = window.__a.G; return g && g.ph === ph && !g.busy; }, ph, { timeout: ms }); return true; }
  catch (e) { console.log("    (phase attendue " + ph + ", vue " + await G(page, "ph") + ")"); return false; }
}
const idle = page => page.waitForFunction(() => { const g = window.__a.G; return !g || !g.busy; }, null, { timeout: 4000 });
async function box(page, sel) { return page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }); }
async function tap(page, sel) {
  await idle(page);
  const b = await box(page, sel); if (!b.w) throw new Error("invisible " + sel);
  await page.touchscreen.tap(b.x, b.y); await sleep(60);
}
const scr = (page, x, y) => page.evaluate(([x, y]) => { const p = window.__a.toScreen(x, y); return { x: p.x, y: p.y }; }, [x, y]);
// Glisser à la souris, d'un point du dessin à un autre (coordonnées du dessin).
async function drag(page, from, to) {
  await idle(page);
  const a = await scr(page, ...from), b = await scr(page, ...to);
  await page.mouse.move(a.x, a.y); await page.mouse.down();
  await page.mouse.move(a.x + (b.x - a.x) * .3, a.y + (b.y - a.y) * .3, { steps: 4 });
  await page.mouse.move(b.x, b.y, { steps: 8 }); await page.mouse.up(); await sleep(80);
}
const bub = page => page.$eval("#bub", e => e.classList.contains("on") ? e.textContent : "");
const lines = page => page.$$eval("#fiche li:not(.wait):not(.tip)", l => l.map(e => e.textContent));
const svgTexts = page => page.$$eval("#sv text", t => t.map(e => e.textContent));

// Aucun texte du dessin ne se pose sur un autre, aucun ne sort du cadre.
async function textsOk(page, where) {
  const r = await page.evaluate(() => {
    const sv = document.getElementById("sv"), vb = sv.getBoundingClientRect();
    const ts = [...sv.querySelectorAll("text")].map(t => ({ s: t.textContent, b: t.getBoundingClientRect() })).filter(t => t.b.width);
    const bad = [];
    ts.forEach((a, i) => {
      if (a.b.left < vb.left - 1 || a.b.right > vb.right + 1 || a.b.top < vb.top - 1 || a.b.bottom > vb.bottom + 1) bad.push("sort : " + a.s);
      ts.slice(i + 1).forEach(c => { const ox = Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left), oy = Math.min(a.b.bottom, c.b.bottom) - Math.max(a.b.top, c.b.top); if (ox > 1 && oy > 1) bad.push(a.s + " sur " + c.s); });
    });
    return bad;
  });
  check(!r.length, `${where} : textes ${r.join(" ; ")}`);
}
// Tout ce qui se touche fait 44 px au moins ; rien ne sort de l'écran ; la bulle reste dans le dessin.
async function sizesOk(page, where) {
  const r = await page.evaluate(() => [...document.querySelectorAll(".scr.on button, .scr.on [role=button]")].filter(e => { const b = e.getBoundingClientRect(); return b.width && (Math.max(b.width, b.height) < 43.5 || Math.min(b.width, b.height) < 20); }).map(e => e.id || e.getAttribute("aria-label")));
  check(!r.length, `${where} : trop petit à toucher ${r.join(",")}`);
  const o = await page.evaluate(() => { const H = innerHeight, W = innerWidth; return [...document.querySelectorAll(".scr.on button, .scr.on [role=button], #bub.on")].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.bottom > H + 1 || b.right > W + 1 || b.left < -1 || b.top < -1); }).map(e => e.id || e.getAttribute("aria-label")); });
  check(!o.length, `${where} : hors de l'écran ${o.join(",")}`);
  const bb = await page.evaluate(() => { const b = document.getElementById("bub"); if (!b.classList.contains("on")) return true; const r = b.getBoundingClientRect(), s = document.getElementById("stage").getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1; });
  check(bb, `${where} : la bulle sort du dessin`);
}
async function look(page, tag, name) { await textsOk(page, tag + " " + name); await sizesOk(page, tag + " " + name); await page.screenshot({ path: `${OUT}/${tag}-${name}.png` }); }

(async () => {
  const br = await chromium.launch();
  const runs = [[414, 896, true], [320, 568, true], [896, 414, true], [414, 896, false]];
  for (const [w, h, rm] of runs) {
    const tag = `${w}x${h}${rm ? "" : "-anim"}`; console.log("— " + tag);
    const ctx = await br.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 800, reducedMotion: rm ? "reduce" : "no-preference" });
    const page = await ctx.newPage();
    const js = []; page.on("pageerror", e => js.push(e.message));
    await page.goto(URL); await sleep(200);
    await page.evaluate(() => { window.__bubs = []; new MutationObserver(() => { const b = document.getElementById("bub"); if (b.classList.contains("on") && b.textContent) window.__bubs.push(b.textContent); }).observe(document.getElementById("bub"), { childList: true, characterData: true, subtree: true, attributes: true }); });
    check(await page.evaluate(() => document.fonts.check("16px Lexend")), "Lexend chargée");

    // 1. Le mur
    const cards = await page.$$eval(".card", c => c.map(e => e.className));
    check(cards.length === 6 && cards[0].includes("todo") && cards.filter(c => c.includes("lock")).length === 5, "mur : 1 à fabriquer, 5 à venir");
    if (rm) await page.screenshot({ path: `${OUT}/${tag}-1-mur.png` });
    await tap(page, '.card[data-id="etagere"]');
    check(/cadre/.test(await page.$eval("#wmsg", e => e.textContent)), "l'étagère fermée dit pourquoi");
    await tap(page, '.card[data-id="cadre"]');

    // 2. Prouver : tampons à poser dans les ronds
    check(await waitPh(page, "prove"), "cadre : on commence par prouver");
    check(/tampon/.test(await bub(page)), "la bulle dit quoi faire, à côté du rond");
    check((await lines(page)).length === 0, "aucune ligne avant les tampons");
    if (rm) await look(page, tag, "2-preuve");
    await tap(page, '[data-drag="tp:plat"]'); await sleep(rm ? 100 : 1500);
    check(/ligne droite/.test(await bub(page)), "mauvais tampon : il dit pourquoi");
    check(await G(page, "ph") === "prove" && (await lines(page)).length === 0, "mauvais tampon : rien ne s'ouvre");
    // le bon tampon glissé à la souris jusqu'à son rond
    const tpd = await page.evaluate(() => window.__a.trayPos("cadre", "droit")), sl = await page.evaluate(() => window.__a.SLOT.cadre.droit);
    await drag(page, tpd, sl); await sleep(rm ? 50 : 500);
    const l1 = await lines(page);
    check(l1.length === 1 && l1[0].startsWith("On sait que"), "1 tampon juste = 1 ligne « On sait que »");
    check(await page.$$eval("#fiche li.new", l => l.length) === 1, "la ligne nouvelle est surlignée");
    await tap(page, '[data-drag="tp:moitie"]');
    check(await waitPh(page, "proved"), "2 tampons justes : prouvé");
    const l2 = await lines(page);
    check(l2.length === 3 && l2[1].includes("bissectrice") && l2[2].startsWith("Donc") && l2[2].includes("90 ÷ 2") && l2[2].includes("…"), "rédaction : 3 lignes, le résultat pas encore");
    await tap(page, '[data-tap="go:saw"]');

    // 3. Poser la planche, tourner le bouton
    check(await waitPh(page, "place"), "la scie : poser une planche");
    check(/planche/.test(await bub(page)), "bulle : poser une planche");
    await drag(page, [44, 23], [150, 138]);
    check(await waitPh(page, "set"), "planche glissée sur la scie");
    check(/90 ÷ 2/.test(await bub(page)), "bulle : le calcul à côté du bouton");
    if (rm) await look(page, tag, "3-regler");
    await tap(page, '[data-drag="handle"]'); await sleep(rm ? 60 : 700);
    check(/tourne/.test(await bub(page)) && await G(page, "ph") === "set", "couper à 90 : il faut d'abord tourner");
    const k40 = await page.evaluate(() => window.__a.knobPos(40)), k90 = await page.evaluate(() => window.__a.knobPos(90));
    await drag(page, k90, k40);
    const a1 = await G(page, "a");
    check(Math.abs(a1 - 40) <= 2, "le bouton tourné à la souris : " + a1 + "°");
    for (let i = 0; i < 6 && (await G(page, "a")) !== 40; i++) await tap(page, (await G(page, "a")) > 40 ? "#minus" : "#plus");
    check(await G(page, "a") === 40, "réglé à 40 avec − / +");
    check((await svgTexts(page)).some(t => t === "40° · aigu"), "« 40° · aigu » collé à l'angle de la planche");
    check(/poignée/.test(await bub(page)), "bulle : tirer la poignée");
    if (rm) await look(page, tag, "4-40");

    // 4. Tirer la poignée : la coupe du bout, puis le coin obtus
    const hp0 = await page.evaluate(() => window.__a.handlePos(0)), hp1 = await page.evaluate(() => window.__a.handlePos(1.2));
    await drag(page, hp0, hp1);
    check(await waitPh(page, "learn"), "poignée tirée : la planche est coupée");
    const an = await page.evaluate(() => window.__a.polyAngles(window.__a.G.last.poly).sort((a, b) => a - b));
    check(an.join() === "40,90,90,140", "la chute : 40°, 90°, 90°, 140° (" + an + ")");
    await tap(page, '[data-tap="ang:aigu"]'); await sleep(60);
    check(/aigu/.test(await bub(page)) && await G(page, "learn") === 0, "le coin fermé : « aigu », on cherche encore");
    await tap(page, '[data-tap="ang:obtus"]'); await sleep(rm ? 60 : 600);
    const tx = await svgTexts(page);
    check(tx.includes("140° · obtus") && tx.includes("40°"), "140° · obtus et 40° de part et d'autre du trait");
    check(/180°.*droit/.test(await bub(page)), "bulle : ensemble 180°, bord droit");
    check(await page.$eval("#fiche li.tip", e => e.textContent.includes("180")), "l'astuce du bord droit s'écrit");
    if (rm) await look(page, tag, "5-obtus");
    await tap(page, '[data-tap="go:next"]');

    // 5. La scie tourne, pousser jusqu'à la butée, couper la 1re pièce
    check(await waitPh(page, "slide"), "la scie a tourné de l'autre côté");
    check(await G(page, "side") === -1 && await G(page, "a") === 40, "même angle, en miroir");
    check(!!(await page.$(".butee")), "la butée se voit");
    if (rm) await look(page, tag, "6-butee");
    const bd = await G(page, "bd"), D = await page.evaluate(() => window.__a.slideD(40)), xe = Math.max(bd.endT, bd.endB);
    await drag(page, [xe - 50, 138], [xe - 50 + D * .5, 138]);
    check(await G(page, "ph") === "slide", "lâchée avant la butée : on recommence");
    await drag(page, [xe - 50, 138], [xe - 50 + D + 20, 138]);
    check(await waitPh(page, "plunge"), "planche contre la butée");
    await tap(page, '[data-drag="handle"]');
    check(await waitPh(page, "test"), "1re pièce coupée : on l'essaie");
    check(await G(page, "testA") === 40, "la pièce a l'angle de la scie");
    await drag(page, [285, 75], [110, 55]);
    check(await waitPh(page, "testbad"), "40° : le coin ne ferme pas");
    check(!!(await page.$(".jour")) && !(await page.$(".chevauche")), "40° : un jour dans le coin");
    check(/40° \+ 40° = 80°/.test(await bub(page)), "bulle : 40 + 40 = 80, il faut 90");
    if (rm) await look(page, tag, "7-jour");
    check(await page.evaluate(() => window.__a.cornerGap(50).sum) === 100, "moteur : 50 + 50 = 100");
    await tap(page, '[data-tap="go:retrim"]');

    // 6. Régler de nouveau : 45
    check(await waitPh(page, "set"), "Régler la scie : retour à la scie");
    for (let i = 0; i < 5; i++) await tap(page, "#plus");
    check(await G(page, "a") === 45, "45 avec +");
    await tap(page, "#cut");
    check(await waitPh(page, "slide"), "bout recoupé à 45, la scie a tourné");
    await tap(page, '[data-drag="slide"]');
    check(await waitPh(page, "plunge"), "toucher la planche : elle va à la butée");
    await tap(page, '[data-drag="handle"]');
    check(await waitPh(page, "test"), "nouvelle pièce à essayer");
    await tap(page, '[data-drag="test"]');
    check(await waitPh(page, "tested"), "45° : le coin ferme");
    check(!(await page.$(".jour")) && !(await page.$(".chevauche")), "45° : ni jour ni chevauchement");
    check((await lines(page))[2].endsWith("45°."), "la rédaction se finit : 45°.");
    if (rm) await look(page, tag, "8-ferme");

    // 7. Couper les 3 autres, assembler, choisir la photo
    await tap(page, '[data-tap="go:rest"]');
    for (let i = 0; i < 3; i++) {
      check(await waitPh(page, "slide"), "côté " + (i + 2) + " : pousser");
      await tap(page, '[data-drag="slide"]');
      check(await waitPh(page, "plunge"), "côté " + (i + 2) + " : couper");
      const pa = await page.evaluate(() => { const g = window.__a.G; return window.__a.polyAngles(window.__a.sawSplit(g.bd, g.a, g.side).poly).sort((a, b) => a - b); });
      check(pa.join() === "45,45,135,135", "côté " + (i + 2) + " : 45, 45, 135, 135 (" + pa + ")");
      await tap(page, '[data-drag="handle"]');
    }
    check(await waitPh(page, "restdone"), "les 4 côtés sont coupés");
    check(await G(page, "cutPieces") === 3, "3 pièces sur la pile");
    if (rm) await look(page, tag, "9-pile");
    await tap(page, '[data-tap="go:asm"]');
    check(await waitPh(page, "assemble"), "assembler");
    await tap(page, '[data-drag="piece:0"]');
    await drag(page, [285, 125], [110, 145]);
    check((await G(page, "placed")).length === 3, "pièce glissée dans son emplacement");
    await tap(page, '[data-drag="piece:0"]');
    check(await waitPh(page, "photo"), "le cadre est assemblé");
    check((await G(page, "placed")).slice().sort().join() === "0,1,2,3", "les 4 emplacements remplis");
    if (rm) await look(page, tag, "10-photo");
    await tap(page, '[data-tap="photo:basket"]');
    check(await waitPh(page, "won"), "photo choisie : cadre fini");
    if (rm) await look(page, tag, "11-fini");
    await tap(page, '[data-tap="go:hang"]'); await sleep(500);
    const cards2 = await page.$$eval(".card", c => c.map(e => e.className));
    check(cards2[0].includes("done") && cards2[1].includes("todo"), "cadre au mur, étagère ouverte");
    check(await page.evaluate(() => window.__a.S.photo) === "basket", "la photo choisie est gardée");

    // 8. L'étagère
    await tap(page, '.card[data-id="etagere"]');
    check(await waitPh(page, "fix"), "étagère : la fixer");
    await drag(page, [180, 277], [176, 52]);
    check(await waitPh(page, "square"), "étagère glissée au mur");
    await tap(page, '[data-drag="equerre"]');
    check(await waitPh(page, "cale1"), "l'équerre dit : coin droit");
    check(((await lines(page))[0] || "").startsWith("On sait que le coin est droit"), "l'équerre écrit « On sait que »");
    await tap(page, '[data-drag="cale1"]');
    check(await waitPh(page, "measure"), "la 1re cale posée");
    await drag(page, [150, 250], [48, 58]);
    check(await waitPh(page, "link"), "le rapporteur mesure la cale");
    check(((await lines(page))[0] || "").includes("35°"), "« la 1re cale fait 35° » s'ajoute");
    if (rm) await look(page, tag, "12-lien");
    await tap(page, '[data-drag="tp:moitie"]'); await sleep(rm ? 100 : 1500);
    check(/différentes/.test(await bub(page)) && await G(page, "ph") === "link", "mauvais tampon : il dit pourquoi");
    await tap(page, '[data-drag="tp:deux"]');
    check(await waitPh(page, "proved"), "complémentaires : prouvé");
    check((await lines(page)).length === 3 && (await lines(page))[2].includes("90 − 35"), "la rédaction de l'étagère");
    await tap(page, '[data-tap="go:saw"]');
    check(await waitPh(page, "place"), "à la scie");
    await tap(page, '[data-drag="board"]');
    check(await waitPh(page, "set"), "planche posée");
    const b0 = await G(page, "boards");
    for (let i = 0; i < 30; i++) await tap(page, "#minus");
    check(await G(page, "a") === 60, "réglé à 60");
    const bd2 = await G(page, "bd"), cr = await page.evaluate(() => window.__a.cross(60, 1));
    check(Math.abs(bd2.endT - cr.xt) < .01, "le coin de la planche suit la lame");
    await tap(page, "#cut");
    check(await waitPh(page, "cutdone"), "la cale est coupée");
    const ca = await page.evaluate(() => window.__a.polyAngles(window.__a.G.last.poly).sort((a, b) => a - b));
    check(ca.join() === "30,60,90", "la cale : 60, 90, 30 (" + ca + ")");
    check(/60°/.test(await bub(page)), "bulle : la pointe de la cale");
    if (rm) await look(page, tag, "13-cale");
    await tap(page, '[data-tap="go:cale"]');
    check(await waitPh(page, "cale2"), "poser la cale");
    await tap(page, '[data-drag="cale2"]');
    check(await waitPh(page, "calebad"), "60 : la cale dépasse");
    check(!!(await page.$(".chevauche")), "le chevauchement se voit");
    check(/35° \+ 60° = 95°/.test(await bub(page)), "bulle : 35 + 60 = 95, il faut 90");
    if (rm) await look(page, tag, "14-depasse");
    await tap(page, '[data-tap="go:recut"]');
    check(await waitPh(page, "place"), "recouper");
    await tap(page, '[data-drag="board"]');
    check(await waitPh(page, "set"), "nouvelle planche");
    check(await G(page, "boards") === b0 - 1, "une planche de plus utilisée");
    for (let i = 0; i < 35; i++) await tap(page, "#minus");
    check(await G(page, "a") === 55, "réglé à 55");
    const h0 = await page.evaluate(() => window.__a.handlePos(0)), h1 = await page.evaluate(() => window.__a.handlePos(1.2));
    await drag(page, h0, h1);
    check(await waitPh(page, "cutdone"), "cale de 55 coupée");
    await tap(page, '[data-tap="go:cale"]');
    check(await waitPh(page, "cale2"), "la poser");
    const cc = await page.evaluate(() => { const P = window.__a.calePoly(35, 55); return [P.reduce((s, p) => s + p[0], 0) / 3 + 196, P.reduce((s, p) => s + p[1], 0) / 3 + 158]; });
    await drag(page, cc, [96, 92]);
    check(await waitPh(page, "objs"), "35 + 55 = 90 : le coin est plein");
    check(((await lines(page))[2] || "").endsWith("55°."), "la rédaction se finit : 55°.");
    check(!(await page.$(".jour")) && !(await page.$(".chevauche")), "ni jour ni chevauchement");
    if (rm) await look(page, tag, "15-plein");
    await tap(page, '[data-drag="obj:0"]');
    await drag(page, [222, 262], [236, 30]);
    check(await waitPh(page, "won"), "ballon et coupe posés");
    if (rm) await look(page, tag, "16-etagere");
    await tap(page, '[data-tap="go:hang"]'); await sleep(500);
    { const wm = await page.$eval("#wmsg", e => e.textContent); check(/2 objets/.test(wm), "fin de l'essai : 2 objets au mur (" + wm + ")"); }

    // 9. Rechargement, fiches, tout recommencer
    await page.reload(); await sleep(200);
    check((await page.$$eval(".card.done", c => c.length)) === 2, "rechargement : 2 objets gardés");
    await tap(page, "#fiches");
    const fc = await page.$$eval(".fc", f => f.map(e => ({ svg: e.querySelectorAll(".figs svg").length, li: e.querySelectorAll("li .ic svg").length, re: !!e.querySelector(".refaire") })));
    check(fc.length === 2 && fc.every(f => f.svg === 2 && f.li >= 3 && f.re), "mes fiches : un dessin, un schéma, chaque ligne avec son tampon, Refaire");
    if (rm) await page.screenshot({ path: `${OUT}/${tag}-17-fiches.png` });
    await page.$eval(".refaire", e => e.scrollIntoView()); await tap(page, ".refaire");
    check(await waitPh(page, "prove"), "Refaire : on refait le cadre");
    await tap(page, "#back"); await sleep(500);
    await tap(page, "#fiches"); await page.$eval("#raz", e => e.scrollIntoView()); await tap(page, "#raz");
    check((await page.$$eval(".card.done", c => c.length)) === 0, "tout recommencer : le mur est vide");

    // 10. Les mots, les bulles
    const bubs = [...new Set(await page.evaluate(() => window.__bubs))];
    const long = bubs.filter(b => b.split(/\s+/).filter(t => /\p{L}/u.test(t)).length > 6);
    check(!long.length, "bulles de 6 mots au plus : " + long.join(" | "));
    const all = (bubs.join(" ") + " " + await page.evaluate(() => document.body.innerText)).toLowerCase();
    check(!/(^|[^\p{L}])(faux|fausse|raté|nul|erreur|perdu|échec)([^\p{L}]|$)/u.test(all), "aucun mot qui juge");
    check(!js.length, "aucune erreur JS : " + js.join(" | "));
    await ctx.close();
  }
  await br.close();
  console.log(`${ok} vérifications justes, ${err.length} à revoir`);
  console.log(err.length ? "ATELIER : À REVOIR" : "ATELIER : TOUT VA BIEN");
  process.exit(err.length ? 1 : 0);
})();
