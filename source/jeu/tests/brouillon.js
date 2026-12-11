// Brouillon jouable v2 (porte 7) : vrais gestes au doigt (CDP), 414 / 320 / 896 couché.
// Vérifie la mécanique ET ce qui doit se voir (grille des 4 secondes, methode.md porte 7) :
// le trou se voit, les pièces à prendre sont marquées, le doigt montre tout de suite, un raté dépasse ou laisse un creux (jamais de pointillés),
// puis la chaîne du cours sur les opposés : le mot (carte), les lettres, les nombres, la preuve (On sait que / le lien / Donc).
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
let PAGE; const tap = async p => { await PAGE.touchscreen.tap(p.x, p.y); };
const center = (page, sel) => page.evaluate(s => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, sel);
const arc = async (page, a0, a1, r, n = 14) => { const pts = []; for (let i = 0; i <= n; i++) pts.push(await page.evaluate(([a, r]) => __b.pt(a, r), [a0 + (a1 - a0) * i / n, r])); return pts; };
const st = page => page.evaluate(() => ({ lv: __b.S.lv, etat: __b.LV.etat.slice(), sc: __b.sectors(), busy: __b.busy, mode: __b.mode, stt: { ...__b.S.st }, dirs: __b.LV.dirs.slice(), sure: __b.S.sure.slice(), named: __b.S.named, hint: __b.LV.hint, spec: __b.LV.spec, proof: __b.proofOn }));
const mid = s => s.a + s.w / 2;
const waitFree = async page => { for (let i = 0; i < 80; i++) { if (!(await page.evaluate(() => __b.busy))) return; await sleep(100); } };
let shot = 0;
const cap = async (page, tag, name) => { if (CAP) await page.screenshot({ path: path.join(CAP, `${tag}-${String(++shot).padStart(2, "0")}-${name}.png`) }); };

async function solveOpp(page, cdp, h) {
  const s = await st(page), m = s.sc.length, o = (h + m / 2) % m;
  await touchPath(cdp, await arc(page, mid(s.sc[o]), mid(s.sc[o]) + 180, .6));
  await sleep(350);
}
async function solveAll(page, cdp) {
  const lv0 = (await st(page)).lv;
  await waitFree(page);
  let s = await st(page);
  while (s.lv === lv0 && s.etat.includes("h")) { await solveOpp(page, cdp, s.etat.indexOf("h")); await sleep(150); s = await st(page); if (s.proof) break; }
}
async function checkLayout(page, tag) {
  const r = await page.evaluate(() => {
    const out = [], vw = innerWidth, vh = innerHeight;
    document.querySelectorAll("button,.ib").forEach(e => { const b = e.getBoundingClientRect(); if (!b.width) return; if (b.width < 44 || b.height < 44) out.push("petit " + (e.id || e.className)); if (b.left < -1 || b.top < -1 || b.right > vw + 1 || b.bottom > vh + 1) out.push("dehors " + (e.id || e.className)); });
    const st = document.getElementById("stage").getBoundingClientRect();
    const c = __b.pt(0, 0), R = __b.R, lt = __b.LV.spec && __b.LV.spec.letters ? 40 : 14;
    if (c.x - R - lt < st.left - 1 || c.x + R + lt > st.right + 1 || c.y - R - lt < st.top - 1 || c.y + R + lt > st.bottom + 1) out.push("figure (lettres comprises) hors de la scène");
    for (const id of ["go", "proof"]) { const e = document.getElementById(id), b = e.getBoundingClientRect(); if (!b.width || getComputedStyle(e).display === "none") continue; const cx = Math.max(b.left, Math.min(c.x, b.right)), cy = Math.max(b.top, Math.min(c.y, b.bottom)); if (Math.hypot(cx - c.x, cy - c.y) < R + 6) out.push(id + " sur la figure"); }
    // aucun texte de la figure l'un sur l'autre
    const tx = [...document.querySelectorAll("#sv text")].map(t => t.getBoundingClientRect());
    for (let i = 0; i < tx.length; i++) for (let j = i + 1; j < tx.length; j++) { const a = tx[i], b = tx[j]; if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) out.push("2 textes l'un sur l'autre"); }
    return out;
  });
  ok(!r.length, `${tag} : boutons de 44 px au moins, rien dehors, rien sur la figure ${r.join(", ")}`);
}
const noDash = page => page.evaluate(() => ![...document.querySelectorAll("#sv *")].some(e => e.getAttribute("stroke-dasharray")));

async function run(vp, tag) {
  console.log(`\n== ${tag} (${vp.width} × ${vp.height})`);
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: vp, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); PAGE = page; const errs = []; page.on("pageerror", e => errs.push(e.message));
  const cdp = await ctx.newCDPSession(page);
  await page.goto(URL); await sleep(300);
  // 0. Aucun mot à l'écran avant de toucher (P2, P3) ; le doigt dessiné montre le geste tout de suite
  const txt = await page.evaluate(() => [...document.body.querySelectorAll("*")].filter(e => e.offsetParent !== null && e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => e.textContent.trim()).join(" | "));
  ok(txt === "", `aucun mot avant le 1er toucher (« ${txt} »)`);
  await checkLayout(page, "jouet");
  await sleep(1300); ok(await page.evaluate(() => __b.ghost), "jouet : le doigt dessiné montre le geste tout de suite (moins de 1,5 s)");
  await cap(page, tag, "jouet-doigt-dessine");
  // 1. Jouet en X
  let s = await st(page);
  ok(s.mode === "toy", "on arrive sur le jouet en X");
  await touchPath(cdp, await arc(page, s.dirs[0], s.dirs[0] + 45, 0.85, 16));
  s = await st(page);
  ok(Math.abs(s.dirs[0] - 75) < 6, `la droite a tourné avec le doigt (${s.dirs[0].toFixed(0)}°)`);
  ok(s.sc.every((x, k) => Math.abs(x.w - s.sc[(k + 2) % 4].w) < .01), "les angles d'en face restent égaux");
  await touchPath(cdp, await arc(page, s.dirs[1], s.dirs[1] + 50, 0.85, 16));
  ok(await page.evaluate(() => getComputedStyle(document.getElementById("go")).display) !== "none", "▶ arrive après avoir joué");
  await checkLayout(page, "jouet ▶");
  await tap(await center(page, "#go")); await sleep(400);
  // 2. Niveau 1 : le trou se voit, les pièces sont marquées, le doigt montre
  s = await st(page);
  ok(s.lv === 1 && s.mode === "play", "niveau 1");
  const v1 = await page.evaluate(() => ({ tiles: document.querySelectorAll("#sv .tile").length, fog: document.querySelectorAll("#sv [data-fog]").length }));
  ok(v1.tiles === 3 && v1.fog === 0, `niveau 1 : le trou se voit (pas de brouillard), les 3 pièces à prendre sont en relief (${v1.tiles})`);
  await sleep(1000); ok(await page.evaluate(() => __b.ghost), "niveau 1 : le doigt montre le demi-tour tout de suite");
  await cap(page, tag, "niveau1-trou-visible");
  // toucher le trou (le réflexe de l'essai n° 1) : les pièces sautent, rien ne casse
  let h = s.etat.indexOf("h");
  await tap(await page.evaluate(a => __b.pt(a, .6), mid(s.sc[h]))); await sleep(80);
  ok(await page.evaluate(() => document.querySelectorAll("#sv .tile.jump").length === 3), "toucher le trou : les pièces à prendre sautent");
  await waitFree(page); await solveOpp(page, cdp, h);
  s = await st(page); ok(s.etat[h] === "ok", "niveau 1 : la pièce en face, demi-tour, claque dans le trou");
  await cap(page, tag, "niveau1-reussi");
  await sleep(1500); s = await st(page); ok(s.lv === 2, "on passe au niveau 2 tout seul");
  // 3. Niveau 2 : sans couleurs ; un raté montre pourquoi (dépasse ou creux), sans pointillés ; la pièce revient
  await cap(page, tag, "niveau2-sans-couleurs");
  h = s.etat.indexOf("h"); let m = s.sc.length, nb = (h + 1) % m;
  const bigger = s.sc[nb].w > s.sc[h].w;
  await touchPath(cdp, await arc(page, mid(s.sc[nb]), mid(s.sc[h]), .6)); await sleep(400);
  s = await st(page);
  const miss = await page.evaluate(() => document.querySelectorAll("#sv .pulse").length);
  ok(s.stt.rates === 1 && s.busy && miss === 1, `pièce d'à côté : ratée, ${bigger ? "elle dépasse" : "il reste un creux"} (entouré)`);
  ok(await noDash(page), "aucun pointillé dans le raté");
  ok(await page.evaluate(k => !document.querySelector(`#sv [data-k="${k}"]`), nb), "pendant le raté, la place d'origine de la pièce est vide (une seule pièce à l'écran)");
  await cap(page, tag, bigger ? "niveau2-rate-depasse" : "niveau2-rate-creux");
  await waitFree(page); s = await st(page);
  ok(s.etat[h] === "h" && !(await page.evaluate(() => document.querySelectorAll("#sv .pulse").length)), "la pièce est revenue, le trou attend toujours");
  await solveOpp(page, cdp, h);
  s = await st(page); ok(s.etat[h] === "ok" && s.stt.reessai === 1, "réessai réussi, compté comme réessai (M2)");
  await sleep(1500);
  // 4. Niveau 3 : le brouillard roule sur un trou qu'on a vu
  s = await st(page); ok(s.lv === 3 && s.spec.fog, "niveau 3 : brouillard");
  const f0 = await page.evaluate(() => document.querySelectorAll("#sv [data-fog]").length && +document.querySelector("#sv [data-fog]").parentNode.getAttribute("opacity"));
  ok(f0 === 0, "au début du niveau 3, le trou se voit encore (brouillard pas arrivé)");
  await cap(page, tag, "niveau3-avant-brouillard");
  await waitFree(page); await cap(page, tag, "niveau3-brouillard");
  // 2 ratés : la figure se remélange après chaque raté ; puis la bonne pièce brille (piste, ne compte pas)
  h = s.etat.indexOf("h");
  for (let i = 0; i < 2; i++) {
    s = await st(page); const d0 = s.dirs.slice(); m = s.sc.length; nb = (h + 1) % m;
    await touchPath(cdp, await arc(page, mid(s.sc[nb]), mid(s.sc[h]), .6)); await sleep(300);
    await waitFree(page); s = await st(page);
    ok(s.dirs.some((d, j) => Math.abs(d - d0[j]) > 20), `raté ${i + 1} dans le brouillard : la figure s'est remélangée`);
  }
  ok(s.hint === (h + m / 2) % m, "après 2 ratés, la bonne pièce brille (piste)");
  await cap(page, tag, "niveau3-piste");
  await solveOpp(page, cdp, h); await sleep(1500);
  s = await st(page); ok(s.stt.aides === 1 && !s.sure.includes("2/1"), "réussi avec la piste : ne compte pas comme sûr");
  // 5. Niveaux 4 et 5 sans aide
  ok(s.lv === 4 && s.sc.length === 6, "niveau 4 : 3 droites");
  await solveAll(page, cdp); await sleep(1500);
  s = await st(page); ok(s.lv === 5 && s.etat.filter(e => e === "h").length === 2, "niveau 5 : 2 trous");
  await cap(page, tag, "niveau5");
  await solveAll(page, cdp); await sleep(1600);
  // 6. Le mot du prof : la carte arrive (2 figures sûres), avec les ciseaux
  s = await st(page);
  const card = await page.evaluate(() => getComputedStyle(document.getElementById("card")).display !== "none");
  ok(s.named === 6 && card, `le mot du prof arrive après 2 figures sûres (${s.sure.join(", ")})`);
  await checkLayout(page, "carte");
  await cap(page, tag, "carte-mot-du-prof");
  await tap(await center(page, "#cgo")); await sleep(300);
  ok(await page.evaluate(() => document.getElementById("p-opp").classList.contains("on")), "le pouvoir reste en haut (le toucher rouvre la carte)");
  await solveAll(page, cdp); await sleep(1500);
  // 7. Les lettres
  s = await st(page); ok(s.lv === 7 && s.spec.letters && !s.spec.nums, "niveau d'après : les lettres arrivent seules");
  const lets = await page.evaluate(() => [...document.querySelectorAll("#sv text")].map(t => t.textContent).join(""));
  ok(lets.includes("A") && lets.includes("O"), `lettres sur la figure (${lets})`);
  await checkLayout(page, "lettres"); await cap(page, tag, "lettres");
  await solveAll(page, cdp); await sleep(1500);
  // 8. Les nombres : le trou dit « ? », la pièce garde sa mesure en entrant
  s = await st(page); ok(s.lv === 8 && s.spec.nums, "niveau d'après : les nombres");
  const nums = await page.evaluate(() => [...document.querySelectorAll("#sv text")].map(t => t.textContent));
  ok(nums.includes("?") && nums.some(t => /°$/.test(t)), "chaque angle porte sa mesure, le trou attend « ? »");
  const sumOk = s.sc.every((x, k) => Math.abs(x.w - s.sc[(k + s.sc.length / 2) % s.sc.length].w) < .01) && Math.abs(s.sc.reduce((a, x) => a + Math.round(x.w), 0) - 360) < .01;
  ok(sumOk, "mesures écrites refaites : en face égales, total 360°");
  await checkLayout(page, "nombres"); await cap(page, tag, "nombres");
  h = s.etat.indexOf("h"); const want = Math.round(s.sc[h].w) + "°";
  await solveOpp(page, cdp, h);
  const got = await page.evaluate(k => { const s = __b.sectors()[k], tx = [...document.querySelectorAll("#sv text")]; const c = __b.pt(s.a + s.w / 2, .64); return tx.filter(t => { const b = t.getBoundingClientRect(); return Math.hypot(b.left + b.width / 2 - c.x, b.top + b.height / 2 - c.y) < 20; }).map(t => t.textContent).join(""); }, h);
  ok(got === want, `la pièce entre avec sa mesure : le trou dit ${got} (attendu ${want})`);
  await solveAll(page, cdp); await sleep(1500);
  // 9. La preuve : le coup rejoué, 3 lignes, comme le prof
  s = await st(page); ok(s.lv === 9 && s.spec.proof, "niveau d'après : la preuve");
  h = s.etat.indexOf("h"); const o = (h + s.sc.length / 2) % s.sc.length;
  await solveOpp(page, cdp, h); await sleep(1200);
  ok(await page.evaluate(() => __b.proofOn), "après la réussite, le coup se rejoue");
  await sleep(6500);
  const pr = await page.evaluate(() => [...document.querySelectorAll("#proof .ln")].map(e => e.textContent.replace(/\s+/g, " ").trim()));
  const names = await page.evaluate(([a, b]) => [__b.angName(a), __b.angName(b)], [o, h]), v = Math.round(s.sc[h].w);
  ok(pr[0] === `On sait que ${names[0]} = ${v}°.` && pr[1] === `${names[0]} et ${names[1]} sont opposés par le sommet.` && pr[2] === `Donc ${names[1]} = ${v}°.`, `la preuve refaite : « ${pr.join(" / ")} »`);
  ok(Math.round(s.sc[o].w) === v, "la mesure de « On sait que » est bien celle de l'angle d'en face");
  await checkLayout(page, "preuve"); await cap(page, tag, "preuve");
  await tap(await center(page, "#pgo")); await sleep(500);
  s = await st(page); ok(s.lv === 10 && !s.proof, "▶ : on continue");
  // 10. Rechargement : on reprend où on en était
  await page.reload(); await sleep(500);
  s = await st(page); ok(s.lv === 10 && s.mode === "play" && s.named === 6, "rechargé : on reprend au niveau 10, le mot reste gagné");
  // 11. Le jouet du menu ne remet pas la progression à zéro
  await tap(await center(page, "#mbtn")); await sleep(150);
  await page.click('[data-m="adulte"]'); await sleep(100); await cap(page, tag, "menu-adulte");
  await page.click('[data-m="toy"]'); await sleep(200);
  s = await st(page); ok(s.mode === "toy" && s.lv === 10, "le jouet du menu garde la progression");
  ok(!errs.length, "aucune erreur JS " + errs.join(" ; "));
  await br.close();
}

let URL;
(async () => {
  await new Promise(r => srv.listen(0, r)); URL = `http://localhost:${srv.address().port}/brouillon.html`;
  if (CAP) fs.mkdirSync(CAP, { recursive: true });
  console.log("== géométrie (400 niveaux)");
  const br = await chromium.launch(); const page = await (await br.newContext()).newPage(); await page.goto(URL);
  const g = await page.evaluate(() => {
    const bad = [];
    for (let seed = 1; seed <= 40; seed++) for (let i = 1; i <= 10; i++) {
      __b.S.seed = seed; __b.S.named = 6; __b.S.lv = i; __b.start();
      const L = __b.LV, sc = __b.sectors(), m = sc.length, n = m / 2;
      const tot = sc.reduce((a, s) => a + s.w, 0);
      if (Math.abs(tot - 360) > .01) bad.push(`total ${tot}`);
      sc.forEach((s, k) => { if (Math.abs(s.w - sc[(k + n) % m].w) > .01) bad.push("en face pas égal"); if (s.w < 34.9) bad.push(`angle trop petit ${s.w}`); if (Math.abs(s.w - Math.round(s.w)) > .01) bad.push("mesure pas entière"); });
      if (n === 3) { const ws = sc.slice(0, 3).map(s => s.w); for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) if (Math.abs(ws[a] - ws[b]) < 22) bad.push("2 angles trop proches pour l'œil"); }
      if (n === 2 && sc.some(s => Math.abs(s.w - 90) < 20)) bad.push("angle presque droit (à côté = en face)");
      L.etat.forEach((e, k) => { if (e === "h" && L.etat[(k + n) % m] !== "v") bad.push("trou sans pièce en face"); });
      if (!L.etat.includes("h")) bad.push("pas de trou");
    }
    // une seule nouveauté à la fois
    __b.S.named = 6; const sp = [6, 7, 8, 9].map(i => __b.specOf(i));
    if (sp[0].letters || !sp[1].letters || sp[1].nums || !sp[2].nums || sp[2].proof || !sp[3].proof) bad.push("lettres, nombres, preuve : pas une seule nouveauté à la fois");
    return bad;
  });
  ok(!g.length, "chaque niveau : total 360°, en face égaux, mesures entières, angles assez grands et distincts, chaque trou a une solution, une nouveauté à la fois " + [...new Set(g)].join(", "));
  await br.close();
  await run({ width: 414, height: 896 }, "414");
  await run({ width: 320, height: 568 }, "320");
  await run({ width: 896, height: 414 }, "896-couche");
  srv.close();
  console.log(fails ? `\n${fails} ÉCHEC(S)` : "\nBROUILLON : TOUT VA BIEN");
  process.exit(fails ? 1 : 0);
})();
