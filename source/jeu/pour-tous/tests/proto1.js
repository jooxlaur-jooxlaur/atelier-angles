// Test du prototype 1 du vitrail (jeu.md B14-B15). Joue tout, avec des erreurs exprès.
// NODE_PATH=$(npm root -g) node tests/proto1.js [dossier-captures] [414|320|896couche|1024]
const { chromium } = require("playwright");
const path = require("path"), fs = require("fs");
// servi en http (en file://, Chromium perd parfois le stockage au rechargement)
const http = require("http");
const HTML = () => fs.readFileSync(path.resolve(__dirname, "../proto1.html"));
let FILE = "";
const OUT = process.argv[2] || "/tmp/captures";
const ONLY = process.argv[3];
fs.mkdirSync(OUT, { recursive: true });
const VPS = [
  { n: "414", w: 414, h: 896, touch: true },
  { n: "320", w: 320, h: 568, touch: true },
  { n: "896couche", w: 896, h: 414, touch: true },
  { n: "1024", w: 1024, h: 768, touch: false },
];
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("  ÉCHEC : " + m); } };
const JUGE = /\b(nul|faux(?! exprès)|raté|mauvais|erreur|perdu|échec|bravo)\b/i;

async function checkScreen(page, tag) {
  const r = await page.evaluate(() => {
    const W = innerWidth, H = innerHeight, out = [];
    document.querySelectorAll("button").forEach(b => { const q = b.getBoundingClientRect(); if (!q.width) return;
      if (q.height < 44 || q.width < 44) out.push("petit bouton " + b.textContent.trim() + " " + Math.round(q.width) + "x" + Math.round(q.height));
      if (q.right > W + 1 || q.left < -1) out.push("bouton hors écran " + b.textContent.trim()); });
    const p = document.querySelector("#panel"); if (p.scrollWidth > p.clientWidth + 1) out.push("le panneau déborde en largeur");
    const bub = document.querySelector("#bub"); if (bub.classList.contains("on")) { const words = bub.textContent.trim().split(/\s+/).length; if (words > 7) out.push("bulle de " + words + " mots"); }
    const msg = document.querySelector("#msg").textContent; const w = msg.trim().split(/\s+/).filter(Boolean).length; if (w > 32) out.push("message de " + w + " mots : " + msg);
    const red = [...document.querySelectorAll("*")].some(e => /rgb\(2[0-5]\d, [0-4]?\d, [0-4]?\d\)/.test(getComputedStyle(e).color));
    if (red) out.push("du rouge");
    return { out, txt: document.body.innerText };
  });
  r.out.forEach(m => ok(false, tag + " : " + m));
  ok(!JUGE.test(r.txt), tag + " : mot qui juge dans « " + (r.txt.match(JUGE) || [""])[0] + " »");
}
async function tapSel(page, sel) { const b = await page.locator(sel).first().boundingBox({ timeout: 4000 }).catch(() => null); if (!b) throw new Error("pas trouvé " + sel + " ; message : " + (await page.locator("#msg").innerText()).replace(/\n/g, " / ")); await tapXY(page, b.x + b.width / 2, b.y + b.height / 2); }
let TOUCH = true;
async function tapXY(page, x, y) { if (TOUCH) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); await page.waitForTimeout(120); }
async function tapText(page, t) { await tapSel(page, `button:has-text("${t}")`); }
async function svgToScreen(page, x, y) { return page.evaluate(([x, y]) => { const sc = document.querySelector("#sc"); const p = sc.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(sc.getScreenCTM()); return [q.x, q.y]; }, [x, y]); }
async function drag(page, from, to) {
  // glisser au doigt (événements pointeur par CDP pour le tactile), ou à la souris
  if (TOUCH) {
    const cdp = await page.context().newCDPSession(page);
    const pt = (x, y) => [{ x, y, id: 1 }];
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pt(...from) });
    for (let i = 1; i <= 12; i++) { const x = from[0] + (to[0] - from[0]) * i / 12, y = from[1] + (to[1] - from[1]) * i / 12; await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: pt(x, y) }); await page.waitForTimeout(16); }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  } else { await page.mouse.move(...from); await page.mouse.down(); for (let i = 1; i <= 12; i++) await page.mouse.move(from[0] + (to[0] - from[0]) * i / 12, from[1] + (to[1] - from[1]) * i / 12); await page.mouse.up(); }
  await page.waitForTimeout(150);
}
const msg = page => page.locator("#msg").innerText();

async function run(vp) {
  console.log("— " + vp.n);
  TOUCH = vp.touch;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, hasTouch: vp.touch, isMobile: vp.touch, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const errs = []; page.on("pageerror", e => errs.push(e.message));
  await page.goto(FILE); await page.waitForTimeout(300);
  const shot = async n => { await checkScreen(page, n); await page.screenshot({ path: `${OUT}/proto1-${vp.n}-${n}.png` }); };
  await shot("01-depart");
  // Fenêtre 0 : le verre aux côtés longs (35°) glissé dans le coin carré = pas assez ouvert, avec la raison
  const vC = async id => { const c = await page.evaluate(id => { const v = { v90: [40, 285, 8, 90, 52], v120: [190, 282, 30, 120, 34], v35: [285, 286, 6, 35, 105] }[id]; const a = (v[2] + v[3] / 2) * Math.PI / 180; return [v[0] + v[4] * .5 * Math.cos(a), v[1] - v[4] * .5 * Math.sin(a)]; }, id); return svgToScreen(page, ...c); };
  const cC = async id => { const c = { c120: [83, 125, 30, 120, 55], c35: [192, 130, 62, 35, 58], c90: [282, 130, 0, 90, 55] }[id]; const a = (c[2] + c[3] / 2) * Math.PI / 180; return svgToScreen(page, c[0] + c[4] * .5 * Math.cos(a), c[1] - c[4] * .5 * Math.sin(a)); };
  await drag(page, await vC("v35"), await cC("c90"));
  let m = await msg(page);
  ok(/Pas assez ouvert/.test(m) && /côtés sont longs/.test(m), "35° dans le coin carré : " + m);
  await shot("02-pas-assez");
  await page.waitForTimeout(700);
  await drag(page, await vC("v35"), await cC("c35"));
  ok(/Juste/.test(await msg(page)), "35° dans son coin");
  // toucher puis toucher (sans glisser)
  const a = await vC("v120"); await tapXY(page, ...a); await tapXY(page, ...(await cC("c120")));
  ok(/Juste/.test(await msg(page)), "120° par 2 touchers");
  await drag(page, await vC("v90"), await cC("c90"));
  ok(/3 coins sont pleins/.test(await msg(page)), "3 coins pleins");
  await shot("03-coins");
  await tapText(page, "Suivant");
  // le ruban : un toucher sur le bout = il avance jusqu'au bout
  await shot("04-ruban90");
  await tapSel(page, '[data-drag="h"]'); await page.waitForTimeout(200);
  ok(/90 petits pas/.test(await msg(page)) && /degré/.test(await msg(page)), "90 petits pas");
  await tapText(page, "Suivant");
  // 180 : glisser le bout le long du ruban
  const V = [210, 240], r = 145;
  let p0 = await svgToScreen(page, V[0] + r, V[1]);
  if (TOUCH) {
    const cdp = await ctx.newCDPSession(page); await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: p0[0], y: p0[1], id: 1 }] });
    for (let g = 2; g <= 182; g += 6) { const q = await svgToScreen(page, V[0] + r * Math.cos(g * Math.PI / 180), V[1] - r * Math.sin(Math.min(g, 180) * Math.PI / 180)); await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: q[0], y: q[1], id: 1 }] }); }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  } else { await page.mouse.move(...p0); await page.mouse.down(); for (let g = 2; g <= 182; g += 6) { const q = await svgToScreen(page, V[0] + r * Math.cos(g * Math.PI / 180), V[1] - r * Math.sin(Math.min(g, 180) * Math.PI / 180)); await page.mouse.move(...q); } await page.mouse.up(); }
  await page.waitForTimeout(200);
  ok(/180 petits pas/.test(await msg(page)), "180 au glissé : " + await msg(page));
  await shot("05-fenetre0");
  // rechargement : on reprend
  await page.reload(); await page.waitForTimeout(300);
  ok(/s'allume/.test(await page.locator("#sc").textContent()), "rechargé : fenêtre 0 allumée");
  await tapText(page, "Fenêtre 1"); await page.waitForTimeout(600);
  await shot("06-croquis");
  // Trou A : geste raté (demi-tour), puis à côté ; bonds ; coupe fausse (150), fente, puis juste
  const hole = async id => { const b = await page.locator(`[data-tap="trou:${id}"]`).last().boundingBox({ timeout: 4000 }).catch(() => null); if (!b) throw new Error("trou " + id + " pas trouvé ; message : " + await msg(page)); await tapXY(page, b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(500); };
  await hole("A");
  await shot("07-geste");
  await tapText(page, "Demi-tour"); await page.waitForTimeout(500);
  ok(/sort de la fenêtre/.test(await msg(page)), "demi-tour hors fenêtre");
  await shot("08-demi-sort");
  await tapText(page, "Choisir un autre geste"); await page.waitForTimeout(350);
  await tapText(page, "À côté"); await page.waitForTimeout(500);
  ok(/petit carré/.test(await msg(page)), "ruban 90 annoncé par le petit carré");
  const rub = async v => { const b = await page.locator("#rub").boundingBox(); const tot = await page.evaluate(() => window.__proto.T.jumps !== undefined && (document.querySelector("#rub text:last-of-type"), 0)); return b; };
  const tapRub = async (v, tot) => { const b = await page.locator("#rub").boundingBox(); await tapXY(page, b.x + (14 + v / tot * 332) / 360 * b.width, b.y + 0.75 * b.height); };
  await tapRub(70, 90); await tapRub(90, 90);
  let jumps = await page.evaluate(() => window.__proto.T.jumps);
  ok(JSON.stringify(jumps) === "[[60,70],[70,90]]", "bonds 60→70→90 : " + JSON.stringify(jumps));
  const rubTxt = await page.locator("#rub").textContent();
  ok(!/\b30\b/.test(rubTxt), "le ruban ne dit pas le résultat (30)");
  await shot("09-ruban");
  await tapText(page, "À l'établi"); await page.waitForTimeout(250);
  await shot("10-etabli");
  for (const k of "150") await tapSel(page, `.pave button:text-is("${k}")`);
  ok(/150/.test(await page.locator(".num output").innerText()), "pavé 150");
  await tapText(page, "Couper"); await page.waitForTimeout(300);
  await tapText(page, "Poser"); await page.waitForTimeout(300);
  m = await msg(page);
  ok(/120° de trop/.test(m) && /plus que tout le coin/.test(m) && /Piste/.test(m), "débord 150 : " + m);
  await shot("11-deborde");
  await tapText(page, "Recouper"); await page.waitForTimeout(250);
  for (const k of "29") await tapSel(page, `.pave button:text-is("${k}")`);
  await tapText(page, "Couper"); await page.waitForTimeout(250); await tapText(page, "Poser"); await page.waitForTimeout(300);
  m = await msg(page); ok(/il manque 1°/.test(m) && /Presque/.test(m) && /Coup de pouce/.test(m), "fente 29 : " + m);
  await shot("12-fente");
  await tapText(page, "Recouper"); await page.waitForTimeout(250);
  await tapSel(page, '.num button[aria-label="plus 1"]'); // 0 → 1 : le nombre de départ est vide
  await tapSel(page, '.pave button[aria-label="effacer un chiffre"]');
  for (const k of "30") await tapSel(page, `.pave button:text-is("${k}")`);
  await tapText(page, "Couper"); await page.waitForTimeout(250); await tapText(page, "Poser"); await page.waitForTimeout(300);
  ok(/tombe juste/.test(await msg(page)), "30 juste");
  await shot("13-juste");
  await tapText(page, "Sertir"); await page.waitForTimeout(250);
  await shot("14-sertir");
  await tapText(page, "Sur le dessin"); ok(/faux exprès/.test(await msg(page)), "piège du dessin expliqué");
  ok(await page.locator(".cards button.tried").count() === 1, "carte essayée marquée");
  await tapText(page, "90° − 60° = 30°"); ok(/pas encore/.test(await msg(page)), "bonne carte trop tôt");
  await tapText(page, "Le verre bleu fait 60°"); await tapText(page, "Petit carré"); await tapText(page, "90° − 60° = 30°");
  ok(/complémentaires/.test(await page.locator(".copy").innerText()), "phrase de la copie");
  await shot("15-copie");
  await tapText(page, "Retour à la fenêtre"); await page.waitForTimeout(600);
  // Trou B : du premier coup
  await hole("B"); await tapText(page, "À côté"); await page.waitForTimeout(400);
  ok(/180°/.test(await msg(page)), "B : 180");
  await tapRub(140, 180); await tapRub(180, 180);
  await tapText(page, "À l'établi"); for (const k of "50") await tapSel(page, `.pave button:text-is("${k}")`);
  await tapText(page, "Couper"); await page.waitForTimeout(250); await tapText(page, "Poser"); await page.waitForTimeout(300);
  ok(/tombe juste/.test(await msg(page)), "B juste");
  await tapText(page, "Sertir"); await tapText(page, "Le verre jaune"); await tapText(page, "Baguette droite"); await tapText(page, "180° − 130° = 50°");
  ok(/supplémentaires/.test(await page.locator(".copy").innerText()), "B supplémentaires");
  await tapText(page, "Retour à la fenêtre"); await page.waitForTimeout(600);
  // Trou C : 2 chemins (le 2e « à côté » à 414, le demi-tour ailleurs)
  await hole("C");
  if (vp.n === "414") {
    await tapText(page, "À côté"); await page.waitForTimeout(400);
    await shot("16-C-gris");
    await tapRub(100, 180); await tapRub(180, 180);
    await tapText(page, "Écrire sa mesure"); for (const k of "50") await tapSel(page, `.pave button:text-is("${k}")`); await tapText(page, "Écrire");
    ok(/c'est le rose/.test(await msg(page)), "gris 50 expliqué");
    await tapText(page, "Écrire à nouveau"); for (const k of "130") await tapSel(page, `.pave button:text-is("${k}")`); await tapText(page, "Écrire");
    ok(/gris fait 130/.test(await msg(page)), "gris connu");
    await tapText(page, "Choisir un geste"); await page.waitForTimeout(350);
    ok(/gris fait 130/.test(await msg(page)), "le calque part du gris");
    await tapText(page, "À côté"); await page.waitForTimeout(400);
    await tapRub(180, 180);
    await tapText(page, "À l'établi"); for (const k of "50") await tapSel(page, `.pave button:text-is("${k}")`);
    await tapText(page, "Couper"); await page.waitForTimeout(250); await tapText(page, "Poser"); await page.waitForTimeout(300);
    await tapText(page, "Sertir"); await tapText(page, "Le verre gris"); await tapText(page, "Baguette droite"); await tapText(page, "180° − 130° = 50°");
    ok(/supplémentaires/.test(await page.locator(".copy").innerText()), "C par le gris");
  } else {
    await tapText(page, "Demi-tour"); await page.waitForTimeout(500);
    ok(/en face/.test(await msg(page)), "demi-tour en face");
    await shot("16-C-demi");
    await tapText(page, "À l'établi"); for (const k of "50") await tapSel(page, `.pave button:text-is("${k}")`);
    await tapText(page, "Couper"); await page.waitForTimeout(250); await tapText(page, "Poser"); await page.waitForTimeout(300);
    await tapText(page, "Sertir"); await tapText(page, "Le verre rose"); await tapText(page, "En face"); await tapText(page, "Même mesure");
    ok(/opposés par le sommet/.test(await page.locator(".copy").innerText()), "C opposés");
  }
  await shot("17-copie-C");
  await tapText(page, "Retour à la fenêtre"); await page.waitForTimeout(700);
  const bil = await page.locator(".bilan").innerText();
  ok(/Du premier coup : 2 · Avec de l'aide : 1/.test(bil) || (vp.n === "414" && /Du premier coup : 1 · Avec de l'aide : 2/.test(bil)), "bilan : " + bil);
  await shot("18-fin");
  await page.reload(); await page.waitForTimeout(400);
  ok(await page.locator(".bilan").count() === 1, "rechargé : fin gardée");
  // Recommencer : 2 touchers (le 1er demande, et se voit même sur petit écran)
  await tapSel(page, "#raz"); ok(await page.locator("#raz span").isVisible(), "Recommencer : la demande se voit");
  ok(await page.locator(".bilan").count() === 1, "un seul toucher n'efface rien");
  await tapSel(page, "#raz"); await page.waitForTimeout(300);
  ok(/Chaque verre a son coin/.test(await msg(page)), "Recommencer : retour à la fenêtre 0");
  ok(!errs.length, "erreurs JS : " + errs.join(" | "));
  await browser.close();
}
(async () => {
  const srv = http.createServer((q, r) => { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); r.end(HTML()); });
  await new Promise(ok => srv.listen(0, "127.0.0.1", ok)); FILE = "http://127.0.0.1:" + srv.address().port + "/proto1.html";
  for (const vp of VPS) { if (ONLY && vp.n !== ONLY) continue; try { await run(vp); } catch (e) { fails++; console.log("  ÉCHEC (exception) " + vp.n + " : " + e.message.split("\n")[0]); } }
  srv.close();
  console.log(fails ? `PROTO 1 : ${fails} échec(s)` : "PROTO 1 : TOUT VA BIEN");
  process.exit(fails ? 1 : 0);
})();
