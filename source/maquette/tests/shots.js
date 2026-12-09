/* Captures de la maquette (à regarder) : node tests/shots.js dossier */
const { chromium } = require("playwright");
const path = require("path");
const OUT = process.argv[2] || "/tmp", URL = "file://" + path.resolve(__dirname, "../../../maquette/index.html");
(async () => {
  const b = await chromium.launch(); const errs = [];
  const shot = async (p, n) => p.screenshot({ path: `${OUT}/${n}.png` });
  for (const W of [320, 414, 1024]) {
    const H = W === 1024 ? 768 : W === 320 ? 568 : 896;
    const p = await b.newPage({ viewport: { width: W, height: H } });
    p.on("pageerror", e => errs.push(W + " " + e.message)); p.on("console", m => m.type() === "error" && errs.push(W + " " + m.text()));
    for (const app of ["angles", "fr"]) {
      for (const scr of ["home", "board", "q"]) { await p.goto(`${URL}#${app}/${scr}`); await p.reload(); await p.waitForTimeout(500); await shot(p, `${W}-${app}-${scr}`); }
    }
    // angles : x touché, rapporteur posé, puis glissé sur O
    await p.goto(`${URL}#angles/board`); await p.reload(); await p.waitForTimeout(300);
    await p.locator("[data-fig=x]").click({ position: { x: 60, y: 30 }, force: true }).catch(e => errs.push("x " + e.message)); await p.waitForTimeout(500); await shot(p, `${W}-angles-board-x`);
    await p.click("[data-undo]"); await p.click("[data-tool=pr]"); await p.waitForTimeout(900); await shot(p, `${W}-angles-board-pr`);
    const pr = await p.locator("[data-pr] .ctr").boundingBox(); const o = await p.evaluate(() => { const s = document.querySelector(".stage svg"), m = s.getScreenCTM(); return [m.a * 205 + m.e, m.d * 190 + m.f]; });
    await p.mouse.move(pr.x + pr.width / 2, pr.y + pr.height / 2); await p.mouse.down(); await p.mouse.move(o[0], o[1], { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(1200); await shot(p, `${W}-angles-board-snap`);
    // angles question : 145, puis 180-35-90
    await p.goto(`${URL}#angles/q`); await p.reload(); await p.waitForTimeout(300);
    await p.fill("#v", "145"); await p.click("[data-check]"); await p.waitForTimeout(900); await shot(p, `${W}-angles-q-145`);
    await p.fill("#v", "180-35-90"); await p.click("[data-check]"); await p.waitForTimeout(900); await shot(p, `${W}-angles-q-ok`);
    // fractions : 3 carrés, virgule
    await p.goto(`${URL}#fr/board`); await p.reload(); await p.waitForTimeout(300);
    for (const i of [0, 1, 2]) { await p.click(`[data-sq="${i}"]`); await p.waitForTimeout(150); }
    await p.waitForTimeout(500); await shot(p, `${W}-fr-board-3`);
    await p.click("[data-dec]"); await p.waitForTimeout(500); await shot(p, `${W}-fr-board-dec`);
    await p.goto(`${URL}#fr/q`); await p.reload(); await p.waitForTimeout(300);
    await p.fill("#v", "3"); await p.click("[data-check]"); await p.waitForTimeout(700); await shot(p, `${W}-fr-q-3`);
    await p.fill("#v", "75"); await p.click("[data-check]"); await p.waitForTimeout(900); await shot(p, `${W}-fr-q-ok`);
    // tiroir
    await p.goto(`${URL}#angles/home`); await p.reload(); await p.waitForTimeout(300); await p.click("[data-drawer]"); await p.waitForTimeout(600); await shot(p, `${W}-angles-tiroir`);
    await p.close();
  }
  console.log(errs.length ? "ERREURS:\n" + errs.join("\n") : "0 erreur");
  await b.close();
})();
