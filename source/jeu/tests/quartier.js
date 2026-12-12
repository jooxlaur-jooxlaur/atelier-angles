// « L'atelier du quartier », étape 1 (les briques) : la scène d'essai jouée comme un joueur, au doigt et à la souris,
// à 414 (iPhone XR), 320, 896 couché et 1024. Usage (depuis source/jeu/) :
//   (cd quartier && node build.mjs) && NODE_PATH=$(npm root -g) node tests/quartier.js [dossier des captures]
// Doit finir par « QUARTIER : TOUT VA BIEN ». Puis regarder les captures.
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");
const OUT = process.argv[2] || "/tmp/quartier";
fs.mkdirSync(OUT, { recursive: true });
const URL = "file://" + path.join(__dirname, "..", "..", "..", "jeu", "quartier.html");
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ok = 0; const err = [];
const check = (c, m) => { if (c) ok++; else { err.push(m); console.log("  ✗ " + m); } };
let W; // les mots (module du jeu)

const st = page => page.evaluate(() => window.__q.essai() && window.__q.essai().state());
async function waitStep(page, step, ms = 9000) {
  try { await page.waitForFunction(s => { const e = window.__q.essai(); return e && e.state().step === s && !e.state().busy; }, step, { timeout: ms }); return true; }
  catch (e) { console.log("    (étape attendue " + step + ", vue " + JSON.stringify(await st(page)) + ")"); return false; }
}
async function waitBub(page, txt, ms = 9000) {
  try { await page.waitForFunction(t => { const b = document.getElementById("bub"); return b.classList.contains("on") && b.textContent.includes(t); }, txt, { timeout: ms }); return true; }
  catch (e) { console.log("    (bulle attendue « " + txt + " », vue « " + await bub(page) + " »)"); return false; }
}
const bub = page => page.$eval("#bub", e => (e.classList.contains("on") ? e.textContent : ""));
const scr = (page, p) => page.evaluate(([x, y]) => { const q = window.__q.cam.toScreen(x, y); return { x: q.x, y: q.y }; }, p);
const G = page => page.evaluate(() => window.__q.geo);
// Le doigt : appuyer, glisser par petits pas, lever (événements tactiles du navigateur).
async function finger(page, cdp, pts, steps = 10) {
  const T = (type, p) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [{ x: p.x, y: p.y, id: 1 }] : [] });
  await T("touchStart", pts[0]); await sleep(30);
  for (let i = 1; i < pts.length; i++) for (let k = 1; k <= steps; k++) { await T("touchMove", { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * k / steps, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * k / steps }); await sleep(12); }
  await T("touchEnd"); await sleep(80);
}
async function mouse(page, pts) {
  await page.mouse.move(pts[0].x, pts[0].y); await page.mouse.down();
  for (let i = 1; i < pts.length; i++) await page.mouse.move(pts[i].x, pts[i].y, { steps: 10 });
  await page.mouse.up(); await sleep(80);
}
const drag = async (page, cdp, touch, worldPts) => { const pts = []; for (const p of worldPts) pts.push(await scr(page, p)); return touch ? finger(page, cdp, pts) : mouse(page, pts); };
async function tapAt(page, cdp, touch, p) { const s = await scr(page, p); if (touch) { await finger(page, cdp, [s], 1); } else { await page.mouse.click(s.x, s.y); await sleep(80); } }
async function tapSel(page, cdp, touch, sel) {
  const b = await page.$eval(sel, e => { if (!e.closest("svg")) e.scrollIntoView({ block: "center" }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; });
  if (!b.w) throw new Error("invisible " + sel);
  if (touch) await finger(page, cdp, [b], 1); else { await page.mouse.click(b.x, b.y); await sleep(80); }
}
// Garder le doigt (ou le bouton de la souris) appuyé sur un bouton de la scène jusqu'à ce que cond(état) soit vrai.
async function holdSel(page, cdp, touch, sel, cond, maxMs = 9000) {
  const b = await page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  if (touch) await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: b.x, y: b.y, id: 1 }] });
  else { await page.mouse.move(b.x, b.y); await page.mouse.down(); }
  const t0 = Date.now(); let s;
  while (Date.now() - t0 < maxMs) { s = await st(page); if (cond(s)) break; await sleep(20); }
  if (touch) await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); else await page.mouse.up();
  await sleep(120); return Date.now() - t0;
}
const knob = (g, a) => [g.BX + 220 - Math.cos(a * Math.PI / 180) * 46, 138 + Math.sin(a * Math.PI / 180) * 46];
const handle = (g, a, pl = 0) => [g.BX + 220 + Math.cos(a * Math.PI / 180) * (92 - 46 * pl), 138 - Math.sin(a * Math.PI / 180) * (92 - 46 * pl)];
function polyAngles(P) { return P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; const u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]]; return Math.round(Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180 / Math.PI); }); }

// Ce qu'on regarde sur chaque écran : la bulle (6 mots, dans la scène, pas sur la zone active), 44 px, textes qui ne se chevauchent pas, mots.
async function screen(page, where, activeSel) {
  const t = await bub(page);
  if (t) check(W.wordCount(t) <= W.BUB_LONG && (W.wordCount(t) <= W.BUB_MAX || /bâille|dépasse/.test(t)), `${where} : bulle de ${W.wordCount(t)} mots « ${t} »`);
  const r = await page.evaluate(sel => {
    const st = document.getElementById("stage").getBoundingClientRect(), b = document.getElementById("bub"), out = { bad: [], small: [], over: [] };
    if (b.classList.contains("on")) {
      const q = b.getBoundingClientRect();
      if (q.left < st.left - 1 || q.right > st.right + 1 || q.top < st.top - 1 || q.bottom > st.bottom + 1) out.bad.push("la bulle sort de la scène");
      if (sel) for (const el of document.querySelectorAll(sel)) { const a = el.getBoundingClientRect(); const w = Math.min(a.right, q.right) - Math.max(a.left, q.left), h = Math.min(a.bottom, q.bottom) - Math.max(a.top, q.top); if (w > 2 && h > 2) out.bad.push("la bulle couvre " + sel); }
    }
    // tout ce qui se touche, visible dans la scène : 44 px au moins
    for (const el of document.querySelectorAll(".scr.on button, #sv [data-tap], #sv [data-drag]")) {
      const a = el.getBoundingClientRect(); if (!a.width || a.right < st.left || a.left > st.right || a.bottom < st.top || a.top > st.bottom) continue;
      if (getComputedStyle(el).visibility === "hidden" || el.closest("[opacity='0']")) continue;
      if (Math.min(a.width, a.height) < 43.5) out.small.push((el.getAttribute("aria-label") || el.id || el.textContent).slice(0, 30) + " " + Math.round(a.width) + "×" + Math.round(a.height));
    }
    // les textes de la scène ne se chevauchent pas
    const ts = [...document.querySelectorAll("#sv text")].map(e => ({ s: e.textContent, b: e.getBoundingClientRect(), o: +getComputedStyle(e).opacity })).filter(x => x.b.width && x.b.right > st.left && x.b.left < st.right && x.b.bottom > st.top && x.b.top < st.bottom && !x.b0);
    ts.forEach((a, i) => ts.slice(i + 1).forEach(c => { const w = Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left), h = Math.min(a.b.bottom, c.b.bottom) - Math.max(a.b.top, c.b.top); if (w > 1 && h > 1) out.over.push(a.s + " / " + c.s); }));
    // ni sur une pièce de bois (un mot posé sur le bois se lit mal)
    const wd = [...document.querySelectorAll("#sv [data-poly]")].map(e => e.getBoundingClientRect());
    ts.forEach(a => wd.forEach(q => { const w = Math.min(a.b.right, q.right) - Math.max(a.b.left, q.left), h = Math.min(a.b.bottom, q.bottom) - Math.max(a.b.top, q.top); if (w > 1 && h > 1) out.over.push(a.s + " / une pièce de bois"); }));
    out.text = document.body.innerText + " " + [...document.querySelectorAll("#sv text")].map(e => e.textContent).join(" ");
    return out;
  }, activeSel || null);
  check(!r.bad.length, `${where} : ${r.bad.join(" ; ")}`);
  check(!r.small.length, `${where} : trop petit à toucher : ${r.small.join(" ; ")}`);
  check(!r.over.length, `${where} : textes l'un sur l'autre : ${r.over.join(" ; ")}`);
  const j = W.judges(r.text); check(!j, `${where} : mot qui juge « ${j} »`);
}
const shot = (page, n) => page.screenshot({ path: path.join(OUT, n + ".png") });
const hasGhost = page => page.evaluate(() => !!document.querySelector("#L-fx .gh"));

async function run(size) {
  const { n, w, h, touch } = size;
  console.log(`— ${n} (${touch ? "doigt" : "souris"})`);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); const errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" || m.type() === "warning") errs.push(m.text()); });
  const cdp = await ctx.newCDPSession(page);
  await page.goto(URL);
  await shot(page, `${n}-0-accueil`);
  await screen(page, `${n} accueil`);
  await page.evaluate(() => { location.hash = "essai"; }); // l'essai des briques n'a plus de bouton à l'accueil (étape 3) : seulement son adresse
  await sleep(200);
  const g = await G(page);
  // 1. la planche
  check(await waitBub(page, "Pose la planche"), `${n} : la consigne de la planche`);
  check(await hasGhost(page), `${n} : le doigt dessiné montre le geste (1re fois)`);
  await sleep(300); await shot(page, `${n}-1-planche`);
  await screen(page, `${n} planche`, '[data-obj="plank"]');
  await drag(page, cdp, touch, [[322, 160], [270, 160], [226, 158]]);
  check(await waitStep(page, "tourner"), `${n} : la planche glissée sur l'établi`);
  // 2. la scie : tourner le bouton jusqu'à 45°
  check(await waitBub(page, "Tourne la scie"), `${n} : la consigne de la scie`);
  await sleep(250); await shot(page, `${n}-2-scie`);
  await screen(page, `${n} scie`, '[data-drag="knob"],[data-drag="handle"],[data-tap="go:moins"],[data-tap="go:plus"]');
  await drag(page, cdp, touch, [knob(g, 90), knob(g, 70), knob(g, 52), knob(g, 45)]);
  let s = await st(page); check(s.a === 45, `${n} : le bouton tourné à 45° (${s.a})`);
  check(await waitBub(page, "Tire la poignée"), `${n} : la bulle passe à la poignée`);
  await screen(page, `${n} poignée`, '[data-drag="handle"]');
  await shot(page, `${n}-3-poignee`);
  await drag(page, cdp, touch, [handle(g, 45), handle(g, 45, .5), handle(g, 45, .95)]);
  check(await waitStep(page, "assembler"), `${n} : la coupe faite`);
  // la pièce coupée : sa pointe fait exactement 45° (moteur refait par le test)
  const p1 = await page.$eval('[data-poly="p1"]', e => e.getAttribute("points").split(" ").map(q => q.split(",").map(Number)));
  const pa = polyAngles(p1); check(pa.includes(45) && pa.includes(135) && pa.reduce((a, b) => a + b, 0) === 360, `${n} : la pièce a sa pointe à 45° (${pa})`);
  // 3. assembler
  check(await waitBub(page, "Glisse ta pièce"), `${n} : la consigne d'assemblage`);
  await sleep(200); await shot(page, `${n}-4-assembler`);
  await screen(page, `${n} assembler`, '[data-obj="slot"],[data-drag="piece2"]');
  await drag(page, cdp, touch, [[g.WAIT[0] - g.L / 2, g.WAIT[1] - g.W / 2], [g.O[0] - 60, g.O[1] + 120], [g.O[0] - g.W / 2, g.O[1] + g.L / 2]]);
  check(await waitStep(page, "fin"), `${n} : la pièce posée`);
  check(await waitBub(page, "45 + 45 = 90"), `${n} : « Clac ! 45 + 45 = 90. » (45 + 45 = ${45 + 45})`);
  const txt = await page.$$eval("#sv text", t => t.map(e => e.textContent).join("|"));
  check(/Ça ferme/.test(txt) && /90°/.test(txt), `${n} : ✓ + le mot « Ça ferme » (jamais la couleur seule)`);
  await sleep(300); await shot(page, `${n}-5-ferme`);
  await screen(page, `${n} fin`);
  // rechargement : on reprend au même endroit
  await page.reload(); await sleep(600);
  if (!(await page.evaluate(() => document.getElementById("game").classList.contains("on")))) await page.evaluate(() => { location.hash = "essai"; });
  check(await waitStep(page, "fin"), `${n} : rechargé, on reprend à la fin`);
  check(/Ça ferme/.test(await page.$$eval("#sv text", t => t.map(e => e.textContent).join("|"))), `${n} : rechargé, le coin est toujours fermé`);
  // rejouer : le doigt dessiné ne revient pas
  await tapSel(page, cdp, touch, '[data-tap="go:rejouer"]');
  check(await waitBub(page, "Pose la planche"), `${n} : rejouer`);
  check(!(await hasGhost(page)), `${n} : le doigt dessiné seulement la 1re fois`);

  if (n === "414" || n === "1024") {
    // le chemin des touchers : toucher la planche, − pour régler, couper à 85° (ça dépasse), recommencer, − tenu puis touché jusqu'à 30° (ça bâille)
    await tapAt(page, cdp, touch, [322, 160]);
    check(await waitStep(page, "tourner"), `${n} : toucher la planche suffit`);
    await waitBub(page, "Tourne la scie");
    for (let i = 0; i < 5; i++) await tapSel(page, cdp, touch, '[data-tap="go:moins"]');
    s = await st(page); check(s.a === 85 && s.step === "tourner", `${n} : − 5 fois → 85° (${s.a})`);
    await tapAt(page, cdp, touch, handle(g, 85));
    check(await waitStep(page, "assembler"), `${n} : couper à 85° est permis`);
    await waitBub(page, "Glisse ta pièce");
    await tapAt(page, cdp, touch, [g.WAIT[0] - g.L / 2, g.WAIT[1] - g.W / 2]);
    check(await waitBub(page, "85° + 85° = 170°"), `${n} : « Ça dépasse : 85° + 85° = 170°. » (85 + 85 = ${85 + 85} > 90)`);
    check(await page.$$eval("#sv .pasjuste", e => e.length === 1 && /\d/.test(e[0].getAttribute("stroke-dasharray"))), `${n} : le chevauchement en pointillés orange`);
    await shot(page, `${n}-6-depasse`);
    await screen(page, `${n} dépasse`, '[data-tap="go:encore"],.pasjuste');
    await tapSel(page, cdp, touch, '[data-tap="go:encore"]');
    check(await waitStep(page, "tourner") && (await st(page)).a === 90, `${n} : recommencer avec une planche neuve`);
    await waitBub(page, "Tourne la scie");
    // garder le doigt sur « − » : ça défile ; lâché, ça s'arrête ; puis des touchers jusqu'à 30
    let ms = await holdSel(page, cdp, touch, '[data-tap="go:moins"]', q => q.a <= 36);
    s = await st(page); check(s.a <= 36 && s.a >= 30 && ms > 380, `${n} : garder le doigt sur − fait défiler (${s.a}° en ${ms} ms)`);
    const a0 = s.a; await sleep(400); s = await st(page); check(s.a === a0, `${n} : lâché, ça ne défile plus (${a0} → ${s.a})`);
    for (let i = 0; i < 8 && (await st(page)).a > 30; i++) await tapSel(page, cdp, touch, '[data-tap="go:moins"]');
    s = await st(page); check(s.a === 30 && s.step === "tourner", `${n} : − jusqu'à 30° (${s.a})`);
    await tapAt(page, cdp, touch, handle(g, 30));
    check(await waitStep(page, "assembler"), `${n} : coupé à 30°`);
    await waitBub(page, "Glisse ta pièce");
    await tapAt(page, cdp, touch, [g.WAIT[0] - g.L / 2, g.WAIT[1] - g.W / 2]);
    check(await waitBub(page, "30° + 30° = 60°"), `${n} : « Ça bâille : 30° + 30° = 60°. » (30 + 30 = ${30 + 30} < 90)`);
    await shot(page, `${n}-7-baille`);
    await screen(page, `${n} bâille`, '[data-tap="go:encore"],.pasjuste');
    await tapSel(page, cdp, touch, '[data-tap="go:encore"]');
    await waitBub(page, "Tourne la scie");
    await holdSel(page, cdp, touch, '[data-tap="go:moins"]', q => q.a <= 52);
    s = await st(page); check(s.step === "tourner" && s.a > 45, `${n} : lâché avant 45, on règle encore (${s.a})`);
    for (let i = 0; i < 10 && (await st(page)).a > 45; i++) await tapSel(page, cdp, touch, '[data-tap="go:moins"]');
    check(await waitBub(page, "Tire la poignée"), `${n} : 45° atteint avec − → la poignée`);
    await shot(page, `${n}-8-poignee`);
    await screen(page, `${n} poignée`, '[data-drag="handle"]');
  }
  if (n === "414") {
    // les réglages : pseudo, moins d'effets
    await tapSel(page, cdp, touch, "#g-set");
    await page.fill("#pseudo", "Test <Un> !"); await page.press("#pseudo", "Tab");
    check((await page.evaluate(() => window.__q.S().pseudo)) === "Test Un", `${n} : pseudo nettoyé et gardé`);
    await tapSel(page, cdp, touch, '[data-set="calme"]');
    check(await page.evaluate(() => document.documentElement.classList.contains("calme") && window.__q.S().set.effets === 0), `${n} : moins d'effets`);
    await shot(page, `${n}-8-reglages`);
    await screen(page, `${n} réglages`);
    // « Pour l'adulte » : un toucher court ne l'ouvre pas, un appui long oui
    await tapSel(page, cdp, touch, "#adulte");
    await sleep(300); check(!(await page.evaluate(() => document.getElementById("ov-ad").classList.contains("on"))), `${n} : un toucher court n'ouvre pas « Pour l'adulte »`);
    const b = await page.$eval("#adulte", e => { e.scrollIntoView({ block: "center" }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: b.x, y: b.y, id: 1 }] }); await sleep(1700);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await sleep(200);
    check(await page.evaluate(() => document.getElementById("ov-ad").classList.contains("on")), `${n} : l'appui long ouvre « Pour l'adulte »`);
    const rows = await page.$$eval("#sk tr", r => r.map(e => e.lastElementChild.textContent));
    check(rows.length === 19 && rows.every(x => ["Pas encore vu", "Découvert", "Avec aide", "Seul", "Maîtrisé"].includes(x)), `${n} : les compétences en mots (${rows.length})`);
    check(await page.$$eval("#sk td", t => t.every(e => !e.getAttribute("style"))), `${n} : aucune couleur qui juge`);
    await shot(page, `${n}-9-adulte`);
    await screen(page, `${n} adulte`);
    await tapSel(page, cdp, touch, '[data-seg="noms"] [data-v="1"]');
    check((await page.evaluate(() => window.__q.S().set.noms)) === "1", `${n} : réglage 1 lettre`);
    await tapSel(page, cdp, touch, "#raz"); await tapSel(page, cdp, touch, "#raz-non");
    check(await page.$("#raz") !== null, `${n} : « Non » n'efface rien`);
    await tapSel(page, cdp, touch, "#raz"); await tapSel(page, cdp, touch, "#raz-oui");
    await page.waitForLoadState("load"); await sleep(500);
    const S = await page.evaluate(() => window.__q.S());
    check(S.essai === null && S.pseudo && S.pseudo !== "Test Un" && S.set.noms === "3", `${n} : tout effacé (nouveau pseudo inventé)`);
  }
  check(!errs.length, `${n} : erreurs dans la page : ${errs.join(" | ")}`);
  await browser.close();
}

(async () => {
  W = await import(path.join(__dirname, "..", "quartier", "src", "words.js"));
  for (const s of [{ n: "414", w: 414, h: 896, touch: 1 }, { n: "320", w: 320, h: 568, touch: 1 }, { n: "896couche", w: 896, h: 414, touch: 1 }, { n: "1024", w: 1024, h: 768, touch: 0 }]) await run(s);
  console.log(err.length ? `QUARTIER : ${err.length} problème(s), ${ok} vérifications justes` : `QUARTIER : TOUT VA BIEN (${ok} vérifications)`);
  process.exit(err.length ? 1 : 0);
})();
