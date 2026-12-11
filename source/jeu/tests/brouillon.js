// Brouillon jouable (porte 7) : vrais gestes au doigt (CDP), 414 / 320 / 896 couché.
// Usage (depuis source/jeu) : NODE_PATH=$(npm root -g) node tests/brouillon.js [dossier-captures]
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const CAP = process.argv[2];
const file = path.join(__dirname, "..", "brouillon.html");
const srv = http.createServer((q, r) => { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); r.end(fs.readFileSync(file)); });
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("  ÉCHEC : " + m); } else console.log("  ok : " + m); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function touchPath(cdp, pts, hold = 30) {
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: pts[0].x, y: pts[0].y, id: 1 }] });
  for (const p of pts.slice(1)) { await sleep(hold); await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: p.x, y: p.y, id: 1 }] }); }
  await sleep(hold);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
}
let PAGE; const tap = async (cdp, p) => { await PAGE.touchscreen.tap(p.x, p.y); };
const arc = async (page, a0, a1, r, n = 14) => { const pts = []; for (let i = 0; i <= n; i++) pts.push(await page.evaluate(([a, r]) => __b.pt(a, r), [a0 + (a1 - a0) * i / n, r])); return pts; };
const st = page => page.evaluate(() => ({ lv: __b.S.lv, etat: __b.LV.etat.slice(), sc: __b.sectors(), busy: __b.busy, mode: __b.mode, stt: { ...__b.S.st }, dirs: __b.LV.dirs.slice() }));
const mid = s => s.a + s.w / 2;
let shot = 0;
const cap = async (page, tag, name) => { if (CAP) await page.screenshot({ path: path.join(CAP, `${tag}-${String(++shot).padStart(2, "0")}-${name}.png`) }); };

async function solveOpp(page, cdp, h) {
  const s = await st(page), m = s.sc.length, o = (h + m / 2) % m;
  await touchPath(cdp, await arc(page, mid(s.sc[o]), mid(s.sc[o]) + 180, .6));
}
async function checkLayout(page, tag) {
  const r = await page.evaluate(() => {
    const out = [], vw = innerWidth, vh = innerHeight;
    document.querySelectorAll("button,.ib,#lune").forEach(e => { const b = e.getBoundingClientRect(); if (!b.width) return; if (b.width < 44 || b.height < 44) out.push("petit " + (e.id || e.className)); if (b.left < -1 || b.top < -1 || b.right > vw + 1 || b.bottom > vh + 1) out.push("dehors " + (e.id || e.className)); });
    // le cercle de la figure tient dans la scène, sans passer sous la barre du haut
    const st = document.getElementById("stage").getBoundingClientRect();
    const c = __b.pt(0, 0), R = __b.R;
    if (c.x - R < st.left - 1 || c.x + R > st.right + 1 || c.y - R < st.top - 1 || c.y + R > st.bottom + 1) out.push("figure hors de la scène");
    // le bouton ▶ et la demi-lune ne couvrent pas la figure
    for (const id of ["go", "tray"]) { const e = document.getElementById(id), b = e.getBoundingClientRect(); if (!b.width || getComputedStyle(e).display === "none") continue; const cx = Math.max(b.left, Math.min(c.x, b.right)), cy = Math.max(b.top, Math.min(c.y, b.bottom)); if (Math.hypot(cx - c.x, cy - c.y) < R) out.push(id + " sur la figure"); }
    return out;
  });
  ok(!r.length, `${tag} : boutons de 44 px au moins, rien dehors, rien sur la figure ${r.join(", ")}`);
}

async function run(vp, tag) {
  console.log(`\n== ${tag} (${vp.width} × ${vp.height})`);
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: vp, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); PAGE = page; const errs = []; page.on("pageerror", e => errs.push(e.message));
  const cdp = await ctx.newCDPSession(page);
  await page.goto(URL); await sleep(300);
  // 0. Aucun mot à l'écran avant de toucher (P2, P3)
  const txt = await page.evaluate(() => [...document.body.querySelectorAll("*")].filter(e => e.offsetParent !== null && e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => e.textContent.trim()).join(" | "));
  ok(txt === "", `aucun mot avant le 1er toucher (« ${txt} »)`);
  await checkLayout(page, "jouet");
  await sleep(3600); await cap(page, tag, "jouet-doigt-dessine");
  // 1. Jouet en X : tourner une droite ; les angles d'en face restent égaux ; ▶ arrive
  let s = await st(page);
  ok(s.mode === "toy", "on arrive sur le jouet en X");
  await touchPath(cdp, await arc(page, s.dirs[0], s.dirs[0] + 45, 0.8, 16));
  s = await st(page);
  const eq = s.sc.every((x, k) => Math.abs(x.w - s.sc[(k + 2) % 4].w) < .01);
  ok(Math.abs(s.dirs[0] - 75) < 6, `la droite a tourné avec le doigt (${s.dirs[0].toFixed(0)}°)`);
  ok(eq, "les angles d'en face restent égaux");
  await touchPath(cdp, await arc(page, s.dirs[1], s.dirs[1] + 50, 0.8, 16));
  const go = await page.evaluate(() => getComputedStyle(document.getElementById("go")).display);
  ok(go !== "none", "▶ arrive après avoir joué");
  await cap(page, tag, "jouet-tourne");
  await checkLayout(page, "jouet ▶");
  const gb = await page.evaluate(() => { const b = document.getElementById("go").getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  await tap(cdp, gb); await sleep(300);
  // 2. Niveau 1 : couleurs, demi-tour
  s = await st(page);
  ok(s.lv === 1 && s.mode === "play", "niveau 1");
  await cap(page, tag, "niveau1");
  let h = s.etat.indexOf("h");
  await solveOpp(page, cdp, h); await sleep(150);
  s = await st(page); ok(s.etat[h] === "ok", "niveau 1 : la pièce en face, demi-tour, claque dans le trou");
  await cap(page, tag, "niveau1-reussi");
  await sleep(1400); s = await st(page); ok(s.lv === 2, "on passe au niveau 2 tout seul");
  await cap(page, tag, "niveau2-sans-couleurs");
  // 3. Niveau 2 : un raté (pièce d'à côté), angle fantôme, la figure tourne ; puis réussite
  h = s.etat.indexOf("h"); const m = s.sc.length, nb = (h + 1) % m, d0 = s.dirs.slice();
  await touchPath(cdp, await arc(page, mid(s.sc[nb]), mid(s.sc[h]), .6)); await sleep(250);
  s = await st(page);
  ok(s.stt.rates === 1 && s.busy, "pièce d'à côté : ratée, le brouillard s'ouvre");
  await cap(page, tag, "niveau2-angle-fantome");
  await sleep(2700); s = await st(page);
  ok(!s.busy && s.dirs.some((d, i) => Math.abs(d - d0[i]) > 5), "la figure a tourné avant le coup suivant (pas d'ajustement à l'œil)");
  ok(s.etat[h] === "h", "le trou est toujours là, rien n'est perdu");
  await solveOpp(page, cdp, h); await sleep(150);
  s = await st(page); ok(s.etat[h] === "ok" && s.stt.reessai === 1, "réessai réussi, compté comme réessai (M2)");
  await sleep(1400);
  // 4. Niveau 3 : 3 droites
  s = await st(page); ok(s.lv === 3 && s.sc.length === 6, "niveau 3 : 3 droites");
  await cap(page, tag, "niveau3");
  h = s.etat.indexOf("h"); await solveOpp(page, cdp, h); await sleep(1500);
  // 5. Niveau 4 : 2 trous
  s = await st(page); ok(s.lv === 4 && s.etat.filter(e => e === "h").length === 2, "niveau 4 : 2 trous");
  for (const hh of s.etat.map((e, k) => e === "h" ? k : -1).filter(k => k >= 0)) { await solveOpp(page, cdp, hh); await sleep(800); }
  await sleep(900);
  // 6. Niveau 5 : la demi-lune
  s = await st(page); ok(s.lv === 5, "niveau 5 : la demi-lune");
  ok(await page.evaluate(() => document.getElementById("pow").querySelector("#p-opp").classList.contains("on")), "le pouvoir demi-tour s'allume (2 figures réussies sans aide)");
  await checkLayout(page, "demi-lune");
  await cap(page, tag, "niveau5-demi-lune");
  h = s.etat.indexOf("h");
  const lb = await page.evaluate(() => { const b = document.getElementById("lune").getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  const to = await page.evaluate(a => __b.pt(a, .5), mid(s.sc[h]));
  const pts = []; for (let i = 0; i <= 14; i++) pts.push({ x: lb.x + (to.x - lb.x) * i / 14, y: lb.y + (to.y - lb.y) * i / 14 });
  await touchPath(cdp, pts); await sleep(200);
  const cut = await page.evaluate(() => __b.LV.cut && __b.LV.cut.vis.slice());
  ok(cut && cut.length === 1, "la demi-lune se pose sur la droite, du côté du trou");
  await cap(page, tag, "niveau5-demi-lune-posee");
  if (cut) { await tap(cdp, await page.evaluate(a => __b.pt(a, .6), mid(s.sc[cut[0]]))); await sleep(200); }
  s = await st(page); ok(s.etat[h] === "ok", "on enlève l'angle qui est déjà là : le reste tombe dans le trou");
  await sleep(1400);
  // 7. Rechargement : on reprend où on en était
  const lv = (await st(page)).lv; await page.reload(); await sleep(400);
  s = await st(page); ok(s.lv === lv && s.mode === "play", `rechargé : on reprend au niveau ${lv}`);
  // 8. Le jouet du menu ne remet pas la progression à zéro
  const mb = await page.evaluate(() => { const b = document.getElementById("mbtn").getBoundingClientRect(); return { x: b.left + 20, y: b.top + 20 }; });
  await tap(cdp, mb); await sleep(150);
  await page.click('[data-m="adulte"]'); await sleep(100); await cap(page, tag, "menu-adulte");
  await page.click('[data-m="toy"]'); await sleep(200);
  s = await st(page); ok(s.mode === "toy" && s.lv === lv, "le jouet du menu garde la progression");
  ok(!errs.length, "aucune erreur JS " + errs.join(" ; "));
  await br.close();
}

let URL;
(async () => {
  await new Promise(r => srv.listen(0, r)); URL = `http://localhost:${srv.address().port}/brouillon.html`;
  if (CAP) fs.mkdirSync(CAP, { recursive: true });
  // Géométrie refaite sur 400 niveaux tirés
  console.log("== géométrie (400 niveaux)");
  const br = await chromium.launch(); const page = await (await br.newContext()).newPage(); await page.goto(URL);
  const g = await page.evaluate(() => {
    const bad = [];
    for (let seed = 1; seed <= 40; seed++) for (let i = 1; i <= 10; i++) {
      __b.S.seed = seed; __b.S.lv = i; __b.start();
      const L = __b.LV, sc = __b.sectors(), m = sc.length, n = m / 2;
      const tot = sc.reduce((a, s) => a + s.w, 0);
      if (Math.abs(tot - 360) > .01) bad.push(`total ${tot}`);
      sc.forEach((s, k) => { if (Math.abs(s.w - sc[(k + n) % m].w) > .01) bad.push("en face pas égal"); if (s.w < 34.9) bad.push(`angle trop petit ${s.w}`); });
      if (n === 3) { const ws = sc.slice(0, 3).map(s => s.w); for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) if (Math.abs(ws[a] - ws[b]) < 22) bad.push("2 angles trop proches pour l'œil"); }
      if (n === 2 && sc.some(s => Math.abs(s.w - 90) < 20)) bad.push("angle presque droit (à côté = en face)");
      L.etat.forEach((e, k) => {
        if (e !== "h") return; const o = (k + n) % m;
        if (L.spec.t === "opp" && L.etat[o] !== "v") bad.push("trou sans pièce en face");
        if (L.spec.t !== "opp" && L.etat[o] === "f") { const nb = [(k + 1) % m, (k + m - 1) % m]; if (!nb.some(j => L.etat[j] === "v")) bad.push("demi-lune impossible"); }
      });
      if (!L.etat.includes("h")) bad.push("pas de trou");
    }
    return bad;
  });
  ok(!g.length, "chaque niveau : total 360°, en face égaux, angles assez grands et distincts, chaque trou a une solution " + [...new Set(g)].join(", "));
  await br.close();
  await run({ width: 414, height: 896 }, "414");
  await run({ width: 320, height: 568 }, "320");
  await run({ width: 896, height: 414 }, "896-couche");
  srv.close();
  console.log(fails ? `\n${fails} ÉCHEC(S)` : "\nBROUILLON : TOUT VA BIEN");
  process.exit(fails ? 1 : 0);
})();
