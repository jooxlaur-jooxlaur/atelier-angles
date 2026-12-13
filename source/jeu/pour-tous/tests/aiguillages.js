// Test du prototype « Les aiguillages » : il joue les 9 quartiers par l'écran (toucher le ?, le sticker, les touches, C'EST PARTI),
// se trompe exprès (mauvais sticker, mauvais nombre, le faux tag des Faussaires) pour vérifier que l'aide arrive,
// vérifie les codes de sauvegarde, puis relit chaque écran : textes de 16 px au moins, rien hors de l'écran.
// Commande (depuis source/jeu) : NODE_PATH=$(npm root -g) node pour-tous/tests/aiguillages.js /tmp/aig [414|320|896couche|1024]
// Sur le PC Windows : CHROME=chemin\chrome-headless-shell.exe (voir squelette.md section 0).
const { chromium } = require("playwright");
const path = require("path"), fs = require("fs");
const OUT = process.argv[2] || "/tmp/aig", SIZE = process.argv[3] || "414";
const VP = { "414": { w: 414, h: 800 }, "320": { w: 320, h: 568 }, "896couche": { w: 896, h: 414 }, "1024": { w: 1024, h: 768 } }[SIZE];
const URL = "file:///" + path.resolve(__dirname, "../../../../jeu/angles-180-aiguillages.html").replace(/\\/g, "/") + "?vite";
fs.mkdirSync(OUT, { recursive: true });
const probs = []; const bad = m => { probs.push(m); console.log("  ✗ " + m); };
(async () => {
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const pg = await (await browser.newContext({ viewport: { width: VP.w, height: VP.h }, hasTouch: true, deviceScaleFactor: 1 })).newPage();
  const errs = []; pg.on("pageerror", e => errs.push(e.message));
  let n = 0;
  const snap = async name => {
    const f = `${SIZE}-${String(++n).padStart(2, "0")}-${name}.png`; await pg.screenshot({ path: path.join(OUT, f) });
    const r = await pg.evaluate(() => {
      const out = [], W = innerWidth, H = innerHeight;
      document.querySelectorAll("body *").forEach(e => {
        if (e.closest("svg.mini") || e.closest("[aria-hidden]")) return;
        const cs = getComputedStyle(e); if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) return;
        if (e.closest(".say.hide")) return;
        const own = [...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim());
        if (!own) return;
        const b = e.getBoundingClientRect(); if (b.width === 0) return;
        let px = parseFloat(cs.fontSize);
        if (e instanceof SVGElement) { const m = e.getScreenCTM(); px = parseFloat(e.getAttribute("font-size") || cs.fontSize) * (m ? m.a : 1); }
        const t = e.textContent.trim().slice(0, 30);
        if (px < 15.9) out.push(`« ${t} » en ${px.toFixed(1)} px`);
        if (!e.closest(".screen") && !e.closest(".over") && (b.right > W + 1 || b.bottom > H + 1 || b.left < -1 || b.top < -1)) out.push(`« ${t} » hors de l'écran`);
      });
      document.querySelectorAll("button").forEach(b => { const r = b.getBoundingClientRect(); if (r.width && (r.width < 43.5 || r.height < 43.5)) out.push(`bouton « ${b.textContent.trim().slice(0, 12)} » ${r.width.toFixed(0)}×${r.height.toFixed(0)}`); });
      return out;
    });
    r.forEach(m => bad(`${f} : ${m}`));
  };
  const closeDemo = async () => { for (let k = 0; k < 3; k++) { await pg.waitForTimeout(400); if (await pg.$("#dk")) { await pg.click("#dk"); } } };
  const sayIs = async (re, what) => { try { await pg.waitForFunction(r => new RegExp(r).test(document.querySelector("#say").textContent), re.source, { timeout: 4000 }); } catch (e) { bad(`${what} : la bulle attendue « ${re.source} » n'est pas venue (elle dit « ${await pg.textContent("#say")} »)`); } };
  // régler un ? par l'écran
  const setQ = async (id, k, val) => {
    await pg.dispatchEvent(`#q-${id}`, "click");
    await pg.waitForSelector(`.stk[data-k="${k}"]`, { timeout: 3000 });
    await pg.click(`.stk[data-k="${k}"]`);
    if (val === null) return;
    await pg.waitForSelector(".keys", { timeout: 4000 });
    for (const ch of String(val)) await pg.click(`.keys button[data-n="${ch}"]`);
    await pg.click('.keys button[data-n="ok"]');
  };
  const solveAll = async (shots) => {
    for (let guard = 0; guard < 10; guard++) {
      const nx = await pg.evaluate(() => { const G = __p.G(), L = G.L; const kn = id => L.S[id].val !== undefined ? L.S[id].val : G.vals[id];
        for (const s of L.s) { if (s.val !== undefined || G.vals[s.id] !== undefined) continue; const k = Object.keys(s.why).find(k => s.why[k].via.every(v => kn(v) !== undefined)); if (k) return [s.id, k, s.ans]; } return null; });
      if (!nx) return;
      await setQ(nx[0], nx[1], null);
      await pg.waitForSelector(".keys", { timeout: 4000 });
      if (shots) { await snap(`L${shots}-calcul`); shots = 0; }
      for (const ch of String(nx[2])) await pg.click(`.keys button[data-n="${ch}"]`);
      await pg.click('.keys button[data-n="ok"]');
    }
  };
  const rideTo = async (sel) => { await pg.click("#gb"); await pg.waitForSelector(sel, { timeout: 15000 }); };

  // 1. les codes
  const cod = await pg.goto(URL).then(() => pg.evaluate(() => {
    const out = []; for (let l = 0; l <= 9; l++) for (let k = 0; k < 200; k++) { const c = __p.encode(l); if (__p.decode(c) !== l) out.push(`code ${c} pour ${l}`); }
    let ok = 0; const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; for (let k = 0; k < 20000; k++) { let c = ""; for (let j = 0; j < 4; j++) c += A[Math.floor(Math.random() * 31)]; if (__p.decode(c) !== null) ok++; }
    const diff = new Set(Array.from({ length: 20 }, () => __p.encode(4))).size;
    return { out, rate: ok / 20000, diff, bad: [__p.decode("O0I1"), __p.decode("ABC"), __p.decode("")] };
  }));
  // 0. les maths des villes : chaque « ? » refait par chacun de ses stickers (sinon le jeu dirait faux à un élève qui a juste)
  const F = { ligne: a => 180 - a[0], coin: a => 90 - a[0], croix: a => a[0], f: a => a[0], z: a => a[0], part: a => a[0] + a[1], moitie: a => a[0] / 2, tri: a => 180 - a[0] - a[1] };
  (await pg.evaluate(() => __p.LV.map(L => ({ q: L.q, s: L.s.map(x => ({ id: x.id, val: x.val, ans: x.ans, why: x.why && Object.fromEntries(Object.entries(x.why).map(([k, w]) => [k, w.via])) })) })))).forEach(L => {
    const v = id => { const x = L.s.find(y => y.id === id); return x.val !== undefined ? x.val : x.ans; };
    L.s.forEach(x => { if (x.why) for (const k in x.why) { const r = F[k](x.why[k].map(v)); if (r !== x.ans) bad(`${L.q} : le ? « ${x.id} » vaut ${x.ans}, mais le sticker ${k} donne ${r}`); } });
  });
  cod.out.slice(0, 3).forEach(bad);
  if (cod.rate > 0.01) bad(`un code tapé au hasard marche trop souvent (${(cod.rate * 100).toFixed(2)} %)`);
  if (cod.diff < 10) bad(`le code ne change pas assez d'une fois à l'autre (${cod.diff} codes différents sur 20)`);
  if (cod.bad.some(x => x !== null)) bad("un code mal formé est accepté");
  await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(300);
  await snap("titre");

  // 2. les 9 quartiers, joués par l'écran
  await pg.click("#go"); await pg.waitForSelector(".stop"); await snap("carte");
  for (let i = 0; i < 9; i++) {
    await pg.evaluate(i => __p.play(i), i); await pg.waitForTimeout(300);
    if (await pg.$("#demo")) await snap(`L${i + 1}-sticker-nouveau`);
    await closeDemo(); await snap(`L${i + 1}-ville`);
    if (i === 0) {          // se tromper : un mauvais nombre, 2 fois (aide graduée : « Presque », puis « Pas grave » et la réponse)
      await setQ("a", "ligne", 60); await setQ("b", "ligne", 110);
      await rideTo(".help"); await snap("L1-chute1-aide");
      if (!/Presque|Le bon sticker/.test(await pg.textContent("#pn") + await pg.textContent("#say"))) bad("après une chute : pas de « Presque »");
      await setQ("a", "ligne", 70); await pg.click("#gb");
      await sayIs(/Pas grave/, "2e chute"); await pg.waitForTimeout(600); await snap("L1-chute2-pas-grave");
      const v = await pg.evaluate(() => __p.G().vals.a); if (v !== 50) bad(`après la 2e chute, la réponse n'est pas donnée (${v})`);
    } else if (i === 5) {   // un mauvais sticker, puis un sticker dont le coin de départ n'est pas encore trouvé
      await setQ("a", "f", null); await sayIs(/F entre rails/, "mauvais sticker"); await snap("L6-mauvais-sticker");
      await pg.waitForTimeout(700);
      await pg.click('.stk[data-k="ligne"]'); await sayIs(/D'abord/, "maillon manquant");
      await solveAll(0);
    } else if (i === 6) {   // les Faussaires : le Z refusé (rails pas //), puis croire leur faux tag : chambré une fois, et l'aide arrive
      await setQ("a", "z", null); await sayIs(/Pas de \/\//, "Z sur des rails pas //"); await pg.waitForTimeout(500); await snap("L7-pas-de-Z");
      await pg.waitForTimeout(900);
      await pg.click('.stk[data-k="ligne"]'); await pg.waitForSelector(".keys"); for (const ch of "72") await pg.click(`.keys button[data-n="${ch}"]`); await pg.click('.keys button[data-n="ok"]');
      await setQ("b", "ligne", 108);
      await pg.click("#gb"); await sayIs(/Belle gamelle/, "chambrage"); await snap("L7-chambre");
      await pg.waitForSelector(".help", { timeout: 8000 }); await snap("L7-aide");
    }
    await solveAll(i === 0 || i === 4 || i === 8 ? i + 1 : 0);
    if (!(await pg.$("#gb"))) { bad(`L${i + 1} : « C'EST PARTI » n'apparaît pas une fois tout réglé`); continue; }
    await snap(`L${i + 1}-pret`);
    await rideTo(i === 8 ? "#red" : "#end");
    if (i === 8) {
      await snap("L9-redaction");
      await pg.click('#red button[data-j="1"]'); if (!/commence/.test(await pg.textContent("#rm"))) bad("rédaction dans le désordre : pas d'aide");
      for (const j of [0, 1, 2]) { await pg.click(`#red button[data-j="${j}"]`); await pg.waitForTimeout(150); }
      await pg.waitForSelector("#end", { timeout: 5000 });
    }
    await snap(`L${i + 1}-fin`);
    if (i === 0 && !(await pg.$("#rv"))) bad("L1 : réponse donnée, mais pas de revanche proposée");
    if (await pg.$("#rv")) {   // la revanche : la même règle, d'autres nombres ; réussie, le rider se relève
      if (await pg.evaluate(() => __p.G().freed)) bad("rider ramené alors que la réponse a été donnée");
      await pg.click("#rv"); await pg.waitForSelector("#rvo"); await snap(`L${i + 1}-revanche`);
      const ans = await pg.evaluate(() => __p.G().rv.ans);
      for (const ch of String(ans)) await pg.click(`#rvo .keys button[data-n="${ch}"]`); await pg.click('#rvo .keys button[data-n="ok"]');
      await pg.waitForSelector("#end"); await snap(`L${i + 1}-revanche-gagnee`);
    }
    const code = await pg.textContent("#cd"), l = await pg.evaluate(c => __p.decode(c), code);
    if (l !== i + 1) bad(`L${i + 1} : le code ${code} ramène au niveau ${l}, pas ${i + 1}`);
    const fz = await pg.evaluate(() => __p.G().freed); if (!fz) bad(`L${i + 1} : le rider figé n'a pas été ramené`);
    await pg.evaluate(() => document.querySelectorAll(".over").forEach(o => o.remove()));
  }
  // 3. le carnet de stickers, et revenir avec un code sur un autre appareil (stockage vidé)
  await pg.evaluate(() => __p.map()); await pg.click("#bk"); await pg.waitForSelector(".book"); await snap("stickers");
  const named = await pg.$$eval(".card span", s => s.filter(x => /Au collège/.test(x.textContent)).length); if (named < 1) bad("aucun sticker n'a gagné son nom du collège");
  const code9 = await pg.evaluate(() => __p.encode(9));
  await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(300);
  await pg.click("#code"); await pg.fill("#ci", "zz9z"); await pg.click("#ok");
  if (!/ne marche pas/.test(await pg.textContent("#cm"))) bad("un faux code n'est pas refusé gentiment");
  await snap("code-faux");
  await pg.fill("#ci", code9.toLowerCase()); await pg.click("#ok"); await pg.waitForSelector(".stop");
  const open = await pg.$$eval(".stop", s => s.filter(b => !b.classList.contains("lock")).length);
  if (open !== 9) bad(`avec le code de fin, ${open} quartiers ouverts sur 9`);
  await snap("carte-par-code");
  errs.forEach(e => bad("erreur de la page : " + e));
  await browser.close();
  console.log("— " + SIZE); console.log(probs.length ? `AIGUILLAGES : ${probs.length} PROBLÈME(S)` : "AIGUILLAGES : TOUT VA BIEN");
  process.exit(probs.length ? 1 : 0);
})().catch(e => { console.log("✗ le test a planté : " + e.message); console.log("AIGUILLAGES : 1 PROBLÈME(S)"); process.exit(1); });
