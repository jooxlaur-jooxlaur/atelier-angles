/* La maquette tient ses promesses : node tests/budget.js
   - 5 choses à toucher au plus par écran (sans compter « Retour »), une seule surlignée, 44 px, rien ne déborde, Andika ;
   - les figures s'adaptent au contenant : entières à l'écran, au-dessus des outils, lettres de 15 px au moins à l'écran,
     sur 6 tailles (téléphone, téléphone couché, tablettes) ;
   - le verdict dit tout de suite si c'est juste ou pas ; l'aide montre sur la figure ce dont elle parle ;
   - pas à pas : une idée par étape (20 mots au plus), la figure suit ; pas de numéro ni de page d'exercice. */
const { chromium } = require("playwright");
const path = require("path");
const URL = "file://" + path.resolve(__dirname, "../../../maquette/index.html");
let bad = 0; const ok = (c, m) => { console.log((c ? "  ✓ " : "  ✗ ") + m); if (!c) bad++; };
const audit = p => p.evaluate(() => {
  const vw = innerWidth, app = document.querySelector("#app");
  const vis = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; if (e.closest("[inert]")) return false; const cs = getComputedStyle(e); return cs.visibility !== "hidden" && cs.display !== "none"; };
  const touch = [...app.querySelectorAll("button,a[href],input,[role=button],[data-fig]")].filter(vis);
  const counted = touch.filter(e => !e.matches("[data-nav],[data-fig],[data-sq]"));
  const small = counted.filter(e => { const r = e.getBoundingClientRect(); return r.height < 44 || r.width < 44; }).map(e => e.textContent.trim().slice(0, 20) || e.getAttribute("aria-label"));
  const hl = [...app.querySelectorAll(".hl,.hlu,.hlt,.hlmark")].filter(vis).length;
  const txt = app.innerText;
  return { n: counted.length, names: counted.map(e => (e.getAttribute("aria-label") || e.textContent).trim().replace(/\s+/g, " ").slice(0, 22)), small, hl, over: document.documentElement.scrollWidth > vw + 1, font: document.fonts.check("700 18px Andika"), num: /Exercice\s*\d|page\s*\d|\b24\b/i.test(txt) };
});
/* la figure entière à l'écran, au-dessus des outils, et ses lettres lisibles */
const fit = p => p.evaluate(() => {
  const svg = document.querySelector(".stage svg[data-adapt], .fig svg[data-adapt]"); if (!svg) return { ok: true, why: "pas de figure" };
  const vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect(), s = Math.min(r.width / vb.width, r.height / vb.height);
  const cw = vb.width * s, ch = vb.height * s, left = r.left + (r.width - cw) / 2, top = r.top + (r.height - ch) / 2;
  const tools = document.querySelector(".tools"), tb = tools ? tools.getBoundingClientRect() : null;
  const bottomLim = tb && tb.left < left + cw / 2 && tb.right > left + cw / 2 && tb.top > top ? tb.top : innerHeight;
  const rightLim = tb && tb.top < top + ch / 2 && tb.left > left ? tb.left : innerWidth;
  const t = svg.querySelector("text.pt"); const th = t ? t.getBoundingClientRect().height : 99;
  const inside = left >= -1 && top >= -1 && left + cw <= rightLim + 1 && top + ch <= bottomLim + 1;
  return { ok: inside && th >= 15 && cw > 120, why: `figure ${Math.round(cw)}×${Math.round(ch)} px, lettres ${th.toFixed(1)} px${inside ? "" : " — DÉBORDE"}` };
});
(async () => {
  const b = await chromium.launch();
  for (const [W, H] of [[414, 896], [320, 568], [896, 414], [768, 1024], [1024, 768], [667, 375]]) {
    console.log(`— ${W} × ${H}`);
    const p = await b.newPage({ viewport: { width: W, height: H } }); const errs = []; p.on("pageerror", e => errs.push(e.message));
    const check = async name => { const a = await audit(p); ok(a.n <= 5 && a.hl === 1 && !a.small.length && !a.over && a.font && !a.num, `${name} : ${a.n} à toucher (${a.names.join(" | ")}), surligné ${a.hl}${a.small.length ? ", trop petit : " + a.small : ""}${a.over ? ", DÉBORDE" : ""}${a.font ? "" : ", police absente"}${a.num ? ", NUMÉRO D'EXERCICE" : ""}`); };
    const fits = async name => { const f = await fit(p); ok(f.ok, `${name} : ${f.why}`); };
    for (const app of ["angles", "fr"]) for (const scr of ["home", "board", "q"]) { await p.goto(`${URL}#${app}/${scr}`); await p.reload(); await p.waitForTimeout(250); await check(`${app}/${scr}`); if (scr !== "home") await fits(`${app}/${scr} adapté`); }
    await p.goto(`${URL}#angles/home`); await p.reload(); await p.click("[data-drawer]"); await p.waitForTimeout(500);
    ok(await p.evaluate(() => [...document.querySelectorAll("#drawer button")].filter(e => !e.closest("[inert]")).length) === 6, "tiroir ouvert : 5 + fermer");
    // angles : x, ↶, rapporteur aimanté
    await p.goto(`${URL}#angles/board`); await p.reload(); await p.waitForTimeout(250);
    const xb = await p.locator("[data-fig=x]").boundingBox(); await p.mouse.click(xb.x + xb.width * .7, xb.y + xb.height * .55); await p.waitForTimeout(300);
    ok(await p.locator("text=On le calcule").count() === 1, "x touché → « On le calcule »"); await check("angles/board x");
    await p.click("[data-undo]"); ok(await p.locator("text=Touche l'angle").count() === 1, "↶ remet la consigne");
    await p.click("[data-tool=pr]"); await p.waitForTimeout(900); await fits("rapporteur posé : la figure ne bouge pas");
    const c = await p.locator("[data-pr] .ctr").boundingBox(); const o = await p.evaluate(() => { const m = document.querySelector(".stage svg").getScreenCTM(); return [m.a * 212 + m.e, m.d * 188 + m.f]; });
    await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await p.mouse.down(); await p.mouse.move(o[0], o[1], { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(1400);
    const pr = await p.evaluate(() => { const m = new DOMMatrix(getComputedStyle(document.querySelector("[data-pr]")).transform); return [m.e, m.f, Math.atan2(m.b, m.a) * 180 / Math.PI, window.__maq.B.pr.snap]; });
    ok(Math.abs(pr[0] - 200) < .5 && Math.abs(pr[1] - 200) < .5 && Math.abs(pr[2]) < .5 && pr[3], `rapporteur aimanté sur O : (${pr[0].toFixed(1)}, ${pr[1].toFixed(1)}), ${pr[2].toFixed(1)}°`);
    await check("angles/board rapporteur");
    // question angles : 145 → « Pas encore juste » + le petit carré entouré ; puis calcul juste
    await p.goto(`${URL}#angles/q`); await p.reload(); await p.waitForTimeout(250);
    await p.fill("#v", "145"); await check("angles/q tapé"); await p.click("[data-check]"); await p.waitForTimeout(300);
    const n1 = await p.locator(".note").innerText();
    ok(await p.locator(".verdict.no").count() === 1 && /Pas encore juste/.test(n1), "145 : le verdict dit « Pas encore juste »");
    ok(/petit carré/.test(n1) && await p.locator(".mk ellipse.ring").count() === 1, "145 : pourquoi + le petit carré entouré (même encre que « le petit carré »)");
    ok(!/faux|nul|erreur|raté/i.test(n1), "aucun mot dur"); await check("angles/q après 145");
    await p.fill("#v", "180-35-90"); await p.click("[data-check]"); await p.waitForTimeout(300);
    const n2 = await p.locator(".note").innerText(); ok(await p.locator(".verdict.ok").count() === 1 && /marche aussi/.test(n2) && /coup de pouce/.test(n2), "calcul juste : « C'est juste ! », « marche aussi », « coup de pouce »"); await check("angles/q juste");
    // pas à pas angles : 6 étapes, la figure montre chaque fois quelque chose, une idée (20 mots au plus)
    await p.goto(`${URL}#angles/q`); await p.reload(); await p.click("[data-ps]");
    let steps = 0, marks = 0, words = 0;
    for (;;) { steps++; marks += (await p.locator(".fig .mk > *").count()) > 0 ? 1 : 0; words = Math.max(words, (await p.locator(".ps .txt").innerText()).split(/\s+/).length); await check(`angles pas à pas ${steps}`); if (await p.locator("[data-psnext]").count()) await p.click("[data-psnext]"); else break; }
    ok(steps === 6 && marks === 6 && words <= 20, `pas à pas angles : ${steps} étapes, figure qui montre à chaque étape (${marks}), ${words} mots au plus`);
    await p.click("[data-psend]"); ok(await p.evaluate(() => document.activeElement.id) === "v", "fin du pas à pas : la case est prête");
    // fractions : tablette, carrés qui sortent, virgule, 1/7
    await p.goto(`${URL}#fr/board`); await p.reload(); for (const i of [0, 1, 2]) await p.click(`[data-sq="${i}"]`); await p.waitForTimeout(700);
    ok(await p.locator(".fr.big .n").innerText() === "3", "3 carrés pris → 3/4"); await check("fr/board 3 pris"); await fits("fr/board 3 pris adapté");
    const lifted = await p.evaluate(() => [...document.querySelectorAll("[data-sq]")].map(g => new DOMMatrix(getComputedStyle(g).transform).f));
    ok(lifted[0] < -30 && lifted[3] === 0, `les carrés pris sortent de la tablette (${lifted.map(Math.round).join(", ")})`);
    await p.click("[data-dec]"); ok(await p.locator("text=0,75").count() >= 1, "virgule : 0,75"); await check("fr/board virgule");
    for (const d of [1, 1, 1]) await p.click(`[data-d='${d}']`); await p.click(`[data-sq="0"]`); await p.click("[data-dec]"); ok(await p.locator("text=Ne tombe pas juste").count() === 1, "1/7 : « ne tombe pas juste »");
    await p.goto(`${URL}#fr/q`); await p.reload(); await p.fill("#v", "3"); await p.click("[data-check]"); await p.waitForTimeout(400);
    ok(await p.locator(".verdict.no").count() === 1 && /gardé 3/.test(await p.locator(".note").innerText()), "3 : « Pas encore juste » + « Tu as gardé 3 en haut »");
    ok(await p.locator(".arrows text", { hasText: "× 25" }).count() === 1, "3 : la flèche × 25 se dessine sous la fraction"); await check("fr/q après 3");
    await p.fill("#v", "3x25"); await p.click("[data-check]"); ok(await p.locator(".verdict.ok").count() === 1 && /marche aussi/.test(await p.locator(".note").innerText()), "3x25 : juste, « marche aussi »"); await check("fr/q juste");
    await p.goto(`${URL}#fr/q`); await p.reload(); await p.click("[data-ps]"); let fs = 0, fw = 0;
    for (;;) { fs++; fw = Math.max(fw, (await p.locator(".ps .txt").innerText()).split(/\s+/).length); if (await p.locator("[data-psnext]").count()) await p.click("[data-psnext]"); else break; }
    ok(fs === 5 && fw <= 20 && await p.locator(".arrows text").count() === 2, `pas à pas fractions : ${fs} étapes, ${fw} mots au plus, les 2 flèches à la fin`);
    await p.goto(`${URL}#angles/q`); await p.reload(); await p.click("[data-notyet]"); ok(/Rien n'est compté/.test(await p.locator(".note").innerText()) && await p.locator(".verdict.skip").count() === 1, "« pas encore appris » : rien n'est compté");
    ok(!errs.length, "aucune erreur JS " + errs.join(" | "));
    await p.close();
  }
  await b.close(); console.log(bad ? `${bad} ÉCHEC(S)` : "TOUT EST BON"); process.exit(bad ? 1 : 0);
})();
