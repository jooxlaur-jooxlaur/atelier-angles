/* Captures de la maquette (à regarder) : node tests/shots.js dossier */
const { chromium } = require("playwright");
const path = require("path");
const OUT = process.argv[2] || "/tmp", URL = "file://" + path.resolve(__dirname, "../../../maquette/index.html");
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [W, H] of [[414, 896], [320, 568], [1024, 768], [896, 414]]) {
    const p = await b.newPage({ viewport: { width: W, height: H } }); const shot = n => p.screenshot({ path: `${OUT}/${W}-${n}.png` });
    p.on("pageerror", e => errs.push(W + " " + e.message));
    const open = async h => { await p.goto(`${URL}#${h}`); await p.reload(); await p.waitForTimeout(400); };
    for (const h of ["angles/home", "angles/board", "angles/q", "fr/home", "fr/board", "fr/q"]) { await open(h); await shot(h.replace("/", "-")); }
    await open("angles/board"); await p.click("[data-tool=pr]"); await p.waitForTimeout(900); await shot("angles-board-pr");
    const c = await p.locator("[data-pr] .ctr").boundingBox(); const o = await p.evaluate(() => { const m = document.querySelector(".stage svg").getScreenCTM(); return [m.a * 212 + m.e, m.d * 188 + m.f]; });
    await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await p.mouse.down(); await p.mouse.move(o[0], o[1], { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(1300); await shot("angles-board-snap");
    await open("angles/q"); await p.fill("#v", "145"); await p.click("[data-check]"); await p.waitForTimeout(900); await shot("angles-q-145");
    await p.fill("#v", "180-35-90"); await p.click("[data-check]"); await p.waitForTimeout(900); await shot("angles-q-ok");
    await open("angles/q"); await p.click("[data-ps]"); await p.click("[data-psnext]"); await p.waitForTimeout(800); await shot("angles-q-ps2"); await p.click("[data-psnext]"); await p.waitForTimeout(800); await shot("angles-q-ps3");
    await open("fr/board"); for (const i of [0, 1, 2]) { await p.click(`[data-sq="${i}"]`); await p.waitForTimeout(120); } await p.waitForTimeout(700); await shot("fr-board-3");
    await p.click("[data-dec]"); await p.waitForTimeout(400); await shot("fr-board-dec");
    await open("fr/q"); await p.fill("#v", "3"); await p.click("[data-check]"); await p.waitForTimeout(900); await shot("fr-q-3");
    await p.fill("#v", "75"); await p.click("[data-check]"); await p.waitForTimeout(900); await shot("fr-q-ok");
    await open("fr/q"); await p.click("[data-ps]"); for (let i = 0; i < 3; i++) await p.click("[data-psnext]"); await p.waitForTimeout(800); await shot("fr-q-ps4");
    await p.close();
  }
  console.log(errs.length ? "ERREURS:\n" + errs.join("\n") : "0 erreur"); await b.close();
})();
