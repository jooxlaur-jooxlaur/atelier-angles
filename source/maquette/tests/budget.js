/* La maquette tient ses promesses : node tests/budget.js
   - 5 choses à toucher au plus par écran (sans compter « Retour »), une seule surlignée ;
   - chaque chose à toucher fait 44 px au moins ; rien ne déborde à droite ; la police Andika est là ;
   - les gestes : x touché, rapporteur aimanté sur O, question ratée puis juste (calcul accepté), tablette. */
const { chromium } = require("playwright");
const path = require("path");
const URL = "file://" + path.resolve(__dirname, "../../../maquette/index.html");
let bad = 0; const ok = (c, m) => { console.log((c ? "  ✓ " : "  ✗ ") + m); if (!c) bad++; };
const audit = p => p.evaluate(() => {
  const vw = innerWidth, app = document.querySelector("#app");
  const vis = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; if (e.closest("[inert]")) return false; const cs = getComputedStyle(e); return cs.visibility !== "hidden" && cs.display !== "none"; };
  const touch = [...app.querySelectorAll("button,a[href],input,[role=button],[data-fig],[data-sq]")].filter(vis);
  const counted = touch.filter(e => !e.matches("[data-nav],[data-fig],[data-sq]"));
  const small = counted.filter(e => { const r = e.getBoundingClientRect(); return r.height < 44 || r.width < 44; }).map(e => e.textContent.trim().slice(0, 20) || e.getAttribute("aria-label"));
  const hl = [...app.querySelectorAll(".hl,.hlmark")].filter(vis).length;
  return { n: counted.length, names: counted.map(e => (e.getAttribute("aria-label") || e.textContent).trim().replace(/\s+/g, " ").slice(0, 22)), small, hl, over: document.documentElement.scrollWidth > vw + 1, font: document.fonts.check("700 18px Andika") };
});
(async () => {
  const b = await chromium.launch();
  for (const [W, H] of [[414, 896], [320, 568], [1024, 768]]) {
    console.log(`— ${W} × ${H}`);
    const p = await b.newPage({ viewport: { width: W, height: H } }); const errs = []; p.on("pageerror", e => errs.push(e.message));
    const check = async name => { const a = await audit(p); ok(a.n <= 5 && a.hl === 1 && !a.small.length && !a.over && a.font, `${name} : ${a.n} à toucher (${a.names.join(" | ")}), surligné ${a.hl}${a.small.length ? ", trop petit : " + a.small : ""}${a.over ? ", DÉBORDE" : ""}${a.font ? "" : ", police absente"}`); };
    for (const app of ["angles", "fr"]) for (const scr of ["home", "board", "q"]) { await p.goto(`${URL}#${app}/${scr}`); await p.reload(); await p.waitForTimeout(250); await check(`${app}/${scr}`); }
    // tiroir ouvert : il compte à part (5 + fermer), l'accueil derrière est inerte
    await p.goto(`${URL}#angles/home`); await p.reload(); await p.click("[data-drawer]"); await p.waitForTimeout(500);
    const dr = await p.evaluate(() => [...document.querySelectorAll("#drawer button")].filter(e => !e.closest("[inert]")).length);
    ok(dr === 6, `tiroir ouvert : ${dr} boutons (5 + fermer)`);
    await p.keyboard.press("Tab"); // le focus reste utile
    // angles : toucher x
    await p.goto(`${URL}#angles/board`); await p.reload(); await p.waitForTimeout(250);
    const xb = await p.locator("[data-fig=x]").boundingBox(); await p.mouse.click(xb.x + xb.width * .7, xb.y + xb.height * .55); await p.waitForTimeout(300);
    ok(await p.locator("text=On le calcule").count() === 1, "x touché → « On le calcule » surligné"); await check("angles/board x");
    await p.click("[data-undo]"); ok(await p.locator("text=Touche l'angle").count() === 1, "↶ remet la consigne de départ");
    // rapporteur : posé, glissé près de O → centre exactement sur O, 0 sur [OB)
    await p.click("[data-tool=pr]"); await p.waitForTimeout(900);
    const c = await p.locator("[data-pr] .ctr").boundingBox(); const o = await p.evaluate(() => { const m = document.querySelector(".stage svg").getScreenCTM(); return [m.a * 215 + m.e, m.d * 185 + m.f]; });
    await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await p.mouse.down(); await p.mouse.move(o[0], o[1], { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(1400);
    const pr = await p.evaluate(() => { const g = document.querySelector("[data-pr]"), m = new DOMMatrix(getComputedStyle(g).transform); return [m.e, m.f, Math.atan2(m.b, m.a) * 180 / Math.PI, window.__maq.B.pr.snap]; });
    ok(Math.abs(pr[0] - 200) < .5 && Math.abs(pr[1] - 200) < .5 && Math.abs(pr[2]) < .5 && pr[3], `rapporteur aimanté : centre (${pr[0].toFixed(1)}, ${pr[1].toFixed(1)}), ${pr[2].toFixed(1)}°`);
    ok(await p.locator("text=Lis la graduation").count() === 1, "consigne : lis la graduation sous [OC)"); await check("angles/board rapporteur");
    // question angles : 145 (le petit carré entouré), puis un calcul juste
    await p.goto(`${URL}#angles/q`); await p.reload(); await p.waitForTimeout(250);
    await p.fill("#v", "145"); await check("angles/q tapé"); await p.click("[data-check]"); await p.waitForTimeout(300);
    ok(await p.locator(".note >> text=petit carré").count() === 1 && await p.locator("ellipse.ring").count() === 1, "145 : pourquoi (angle droit oublié) + le petit carré entouré en vert");
    ok(!(await p.locator(".note").innerText()).match(/faux|nul|erreur/i), "aucun mot dur"); await check("angles/q après 145");
    await p.fill("#v", "180-35-90"); await p.click("[data-check]"); await p.waitForTimeout(300);
    const t = await p.locator(".note").innerText(); ok(/ça marche aussi/.test(t) && /coup de pouce/.test(t) && /55/.test(t), "calcul 180−35−90 accepté, « ça marche aussi », « avec un coup de pouce »"); await check("angles/q juste");
    // « pas encore appris » : rien de compté, où on l'apprend
    await p.goto(`${URL}#angles/q`); await p.reload(); await p.click("[data-notyet]"); ok(/rien n'est compté/.test(await p.locator(".note").innerText()), "« pas encore appris » : rien n'est compté, l'atelier est dit");
    // fractions : 3 carrés, virgule, question
    await p.goto(`${URL}#fr/board`); await p.reload(); for (const i of [0, 1, 2]) await p.click(`[data-sq="${i}"]`);
    ok(await p.locator(".fr.big .n").innerText() === "3", "3 carrés pris → 3/4"); await check("fr/board 3 pris");
    await p.click("[data-dec]"); ok(await p.locator("text=0,75").count() >= 1, "virgule : 0,75"); await check("fr/board virgule");
    await p.click("[data-d='1']"); await p.click("[data-d='-1']"); await p.click("[data-d='1']"); await p.click("[data-d='1']"); await p.click("[data-d='1']");
    for (const i of [0]) await p.click(`[data-sq="${i}"]`); await p.click("[data-dec]"); ok(await p.locator("text=Ne tombe pas juste").count() === 1, "1/7 : « ne tombe pas juste »");
    await p.goto(`${URL}#fr/q`); await p.reload(); await p.fill("#v", "3"); await p.click("[data-check]");
    ok(/gardé 3/.test(await p.locator(".note").innerText()), "3 : « Tu as gardé 3 en haut » + × 25"); await check("fr/q après 3");
    await p.fill("#v", "3x25"); await p.click("[data-check]"); ok(/ça marche aussi/.test(await p.locator(".note").innerText()), "3x25 accepté"); await check("fr/q juste");
    ok(!errs.length, "aucune erreur JS " + errs.join(" | "));
    await p.close();
  }
  await b.close(); console.log(bad ? `${bad} ÉCHEC(S)` : "TOUT EST BON"); process.exit(bad ? 1 : 0);
})();
