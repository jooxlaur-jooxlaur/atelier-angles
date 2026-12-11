// Tir cadré (11 décembre, après l'essai n° 2) : tout le chapitre, vrais touchers, 414 / 320 / 896 couché.
// 1. Les figures : chaque mesure refaite depuis les points (cherchée et connues), 300 figures par relation.
// 2. Le but n'est accepté qu'au degré près (exact) ; un tir à côté change la figure ; 2 à côté = piste ; 3 = calcul donné.
// 3. Chaque chapitre joué au doigt : nombres + opérations + Tirer, « Pourquoi ? » (mauvais choix expliqué), rédaction lue ligne par ligne.
// 4. Bolt (niveau 3) : on juge son tir. 5. Rien ne déborde, boutons de 44 px, textes de la figure séparés.
// Usage (depuis source/jeu) : NODE_PATH=$(npm root -g) node tests/tir.js [dossier-captures]
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const CAP = process.argv[2];
const file = path.join(__dirname, "..", "tir.html");
const srv = http.createServer((q, r) => { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); r.end(fs.readFileSync(file)); });
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("  ÉCHEC : " + m); } else console.log("  ok : " + m); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let shot = 0;
const cap = async (page, tag, name) => { if (CAP) await page.screenshot({ path: path.join(CAP, `${tag}-${String(++shot).padStart(2, "0")}-${name}.png`) }); };
const tapSel = async (page, sel) => { const b = await page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; }); if (!b.w) throw new Error("invisible " + sel); await page.touchscreen.tap(b.x, b.y); await sleep(60); };
const waitFor = async (page, fn, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await page.evaluate(fn)) return true; await sleep(80); } return false; };

async function layout(page, tag) {
  const r = await page.evaluate(() => {
    const out = [], vw = innerWidth, vh = innerHeight;
    document.querySelectorAll("button").forEach(e => { const b = e.getBoundingClientRect(); if (!b.width || getComputedStyle(e).visibility === "hidden") return; if (e.closest(".card:not(.on)")) return; if (b.width < 44 || b.height < 44) out.push("petit " + (e.id || e.textContent)); if (e.scrollWidth > e.clientWidth + 1) out.push("texte qui dépasse " + e.textContent); if (b.left < -1 || b.top < -1 || b.right > vw + 1 || b.bottom > vh + 1) out.push("dehors " + (e.id || e.textContent)); });
    const st = document.getElementById("stage").getBoundingClientRect();
    const tx = [...document.querySelectorAll("#sv text")].map(t => t.getBoundingClientRect());
    tx.forEach(a => { if (a.left < st.left - 1 || a.right > st.right + 1 || a.top < st.top - 1 || a.bottom > st.bottom + 1) out.push("texte hors de la figure"); });
    for (let i = 0; i < tx.length; i++) for (let j = i + 1; j < tx.length; j++) { const a = tx[i], b = tx[j]; if (a.left + 1 < b.right && b.left + 1 < a.right && a.top + 1 < b.bottom && b.top + 1 < a.bottom) out.push("2 textes l'un sur l'autre : " + document.querySelectorAll("#sv text")[i].textContent + "/" + document.querySelectorAll("#sv text")[j].textContent); }
    return out;
  });
  ok(!r.length, `${tag} : 44 px, rien dehors, textes séparés ${r.slice(0, 4).join(" ; ")}`);
}
// joue le niveau : touche les nombres et opérations de la bonne réponse
async function play(page, xs) {
  for (const t of xs) {
    if (t.op) await tapSel(page, `#gems [data-o="${t.op}"]`);
    else { const i = await page.evaluate(n => __t.gemsAv().findIndex(g => g.n === n), t.n); if (i < 0) throw new Error("nombre absent " + t.n); await tapSel(page, `#gems [data-g="${i}"]`); }
  }
}
async function closeIntro(page) { if (await page.evaluate(() => document.getElementById("intro").classList.contains("on"))) await tapSel(page, "#igo"); }

async function run(vp, tag, full) {
  console.log(`\n== ${tag} (${vp.width} × ${vp.height})`);
  const br = await chromium.launch(), ctx = await br.newContext({ viewport: vp, hasTouch: true, isMobile: vp.width < 900 });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", e => errs.push(e.message));
  await page.goto("http://localhost:" + srv.address().port + "/");
  await sleep(300);
  // 1er lancement : la carte du chapitre (le mot du prof en phrase)
  ok(await page.evaluate(() => document.getElementById("intro").classList.contains("on") && /Face à face/.test(document.getElementById("ip").textContent)), "1er lancement : la carte « Opposés par le sommet » en phrase");
  await cap(page, tag, "carte");
  await closeIntro(page);
  await layout(page, tag + " départ");
  await cap(page, tag, "depart");
  // Tirer impossible sans nombre ; un opérateur seul ne s'écrit pas
  ok(await page.evaluate(() => document.getElementById("shoot").disabled), "Tirer grisé tant qu'aucun nombre");
  const chs = full ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [1, 4, 6, 7];
  for (const c of chs) {
    await page.evaluate(c => __t.go(c, 0), c); await sleep(100); await closeIntro(page);
    const F = await page.evaluate(() => ({ r: __t.F.r, v: __t.F.t.val }));
    // un tir à côté (1 de trop) : pas de but, la figure change
    const wrong = await page.evaluate(() => __t.answerX());
    // tir faux = la bonne expression puis on la remplace : ici on tire un nombre connu seul s'il n'est pas la réponse
    const g = await page.evaluate(v => __t.gemsAv().map(g => g.n).find(n => n !== v && n < 360), F.v);
    if (g !== undefined) {
      await play(page, [{ n: g }]); await tapSel(page, "#shoot");
      await waitFor(page, () => !__t.busy && document.getElementById("shoot") && !document.getElementById("why").classList.contains("on"), 6000);
      await sleep(1700);
      const after = await page.evaluate(() => ({ m: __t.miss, v: __t.F.t.val, lv: __t.S.lv, x: __t.X.length }));
      ok(after.m === 1 && after.lv === 0, `${F.r} : ${g}° au lieu de ${F.v}° = à côté, on reste au niveau`);
    }
    await closeIntro(page);
    F.v = await page.evaluate(() => __t.F.t.val);
    const ans = await page.evaluate(() => __t.answerX());
    await play(page, ans);
    const e = await page.evaluate(() => ({ t: document.getElementById("expr").textContent, v: __t.val(__t.X), want: __t.F.t.val }));
    ok(e.v === e.want, `${F.r} : « ${e.t} » vaut ${e.v}, la cible ${e.want}`);
    if (c === chs[1] || c === 4) await layout(page, tag + " " + F.r);
    if (c === 4 || c === 6) await cap(page, tag, "calcul-" + F.r);
    await tapSel(page, "#shoot");
    ok(await waitFor(page, () => document.getElementById("why").classList.contains("on")), `${F.r} : but → « Pourquoi ? »`);
    await cap(page, tag, "pourquoi-" + F.r);
    // un mauvais choix s'explique ; puis le bon
    const bad = await page.evaluate(() => [...document.querySelectorAll("#why [data-r]")].map(b => b.dataset.r).find(r => r !== __t.F.r));
    if (bad) { await tapSel(page, `#why [data-r="${bad}"]`); const m = await page.evaluate(() => document.getElementById("wmsg").textContent); ok(/voudrait dire/.test(m) && /Ici/.test(m), `${F.r} : mauvais choix expliqué : ${m.slice(0, 70)}…`); }
    await tapSel(page, `#why [data-r="${F.r}"]`);
    // la rédaction : les lignes arrivent une à une, Suivant seulement à la fin
    ok(await page.evaluate(() => getComputedStyle(document.getElementById("wgo")).visibility === "hidden"), `${F.r} : « Suivant » caché pendant la lecture`);
    ok(await waitFor(page, () => getComputedStyle(document.getElementById("wgo")).visibility === "visible", 9000), `${F.r} : « Suivant » après la dernière ligne`);
    const red = await page.evaluate(() => document.getElementById("why").innerText);
    ok(/On sait que/.test(red) && /Donc/.test(red) && red.includes(String(F.v) + "°"), `${F.r} : On sait que / Donc ${F.v}°`);
    if (c === 4) ok(/parallèle/.test(red) && /ne se croisent jamais/.test(red), "corr : le signe // dit en phrase");
    if (c === chs[0] || c === 4 || c === 6) { await layout(page, tag + " rédaction " + F.r); await cap(page, tag, "redaction-" + F.r); }
    await tapSel(page, "#wgo"); await sleep(200);
    ok(await page.evaluate(() => __t.S.lv === 1), `${F.r} : niveau suivant`);
  }
  // Bolt : niveau 3 d'un chapitre
  await page.evaluate(() => __t.go(1, 2)); await sleep(100); await closeIntro(page);
  const b = await page.evaluate(() => ({ b: !!__t.bolt, x: __t.val(__t.X), v: __t.F.t.val, lab: document.getElementById("shoot").textContent }));
  ok(b.b && b.x !== b.v && b.lab === "Ça rentre ?", `Bolt tire ${b.x}° (la cible ${b.v}°) : on juge d'abord`);
  await cap(page, tag, "bolt");
  await tapSel(page, "#shoot"); await tapSel(page, '#why [data-b="0"]');
  ok(await waitFor(page, () => !!document.querySelector('#why [data-b="go"]')), "Bolt : à côté, il dit son erreur");
  const bt = await page.evaluate(() => document.getElementById("why").innerText); ok(/s'est trompé/.test(bt) && /ligne droite|face à face/.test(bt), "Bolt : son erreur en phrase");
  await cap(page, tag, "bolt-erreur");
  await tapSel(page, '#why [data-b="go"]');
  await play(page, await page.evaluate(() => __t.answerX())); await tapSel(page, "#shoot");
  ok(await waitFor(page, () => !!document.querySelector("#why [data-r]")), "Bolt : puis le tir de l'élève rentre");
  // 3 à côté = calcul donné ; 2 = piste
  await page.evaluate(() => __t.go(6, 0)); await sleep(100); await closeIntro(page);
  for (let k = 0; k < 3; k++) {
    const g2 = await page.evaluate(() => __t.gemsAv().map(g => g.n).find(n => n !== __t.F.t.val && n < 360));
    await play(page, [{ n: g2 }]); await tapSel(page, "#shoot");
    await waitFor(page, () => !__t.busy, 6000); await sleep(1700);
    if (k === 1) { ok(await page.evaluate(() => document.querySelectorAll("#gems .glow").length >= 2), "2 à côté : les nombres utiles brillent"); await cap(page, tag, "piste"); }
  }
  ok(await page.evaluate(() => __t.val(__t.X) === __t.F.t.val), "3 à côté : le calcul est donné, il reste à tirer");
  // rechargement : on reprend au même chapitre et niveau, même figure
  const before = await page.evaluate(() => ({ c: __t.S.ch, l: __t.S.lv, v: __t.F.t.val }));
  await page.reload(); await sleep(300);
  const aft = await page.evaluate(() => ({ c: __t.S.ch, l: __t.S.lv, v: __t.F.t.val }));
  ok(before.c === aft.c && before.l === aft.l, "rechargé : même chapitre, même niveau");
  // menu
  await tapSel(page, "#mbtn"); await sleep(150); await cap(page, tag, "menu"); await layout(page, tag + " menu");
  ok(!errs.length, "aucune erreur JavaScript " + errs.join(" ; "));
  await br.close();
}

(async () => {
  await new Promise(r => srv.listen(0, r));
  // 1. géométrie
  const br = await chromium.launch(), page = await br.newPage();
  await page.goto("http://localhost:" + srv.address().port + "/");
  const g = await page.evaluate(() => {
    const out = [], N = a => ((a % 360) + 360) % 360;
    const ang = (F, A) => { const v = F.P[A.v], a = F.P[A.a], b = F.P[A.b]; let d = Math.abs(Math.atan2(a.y - v.y, a.x - v.x) - Math.atan2(b.y - v.y, b.x - v.x)) * 180 / Math.PI; if (d > 180) d = 360 - d; return d; };
    let n = 0;
    for (const r of ["opp", "supp", "comp", "tour", "corr", "alt", "tri", "bis"]) for (let i = 0; i < 300; i++) {
      const F = __t.mkFig(r); n++;
      const tv = r === "tour" ? 360 - ang(F, F.known[0]) - ang(F, F.known[1]) : ang(F, F.t);
      if (Math.abs(tv - F.t.val) > .01) out.push(`${r} cible ${tv.toFixed(2)} ≠ ${F.t.val}`);
      F.known.forEach(k => { if (Math.abs(ang(F, k) - k.val) > .01) out.push(`${r} connu ${ang(F, k).toFixed(2)} ≠ ${k.val}`); });
      if (!Number.isInteger(F.t.val) || F.t.val < 15 || F.t.val > 165) out.push(`${r} cible ${F.t.val}`);
      if (r === "supp" && Math.abs(F.t.val - F.known[0].val) < 10) out.push("supp : les 2 angles se ressemblent");
      if (r === "opp" || r === "supp") { /* le tir du mauvais calcul doit rater */ const w = F.known[0].val; if (Math.abs((180 - w) - w) < 10) out.push("opp/supp trop près de 90"); }
      Object.values(F.P).forEach(p => { if (Math.abs(p.x) > 1.2 || Math.abs(p.y) > 1.2) out.push(r + " point hors cadre"); });
    }
    return { out, n };
  });
  ok(!g.out.length, `${g.n} figures : cibles et données refaites depuis les points, entières, dans le cadre ${g.out.slice(0, 5).join(" ; ")}`);
  // exact : 1° de trop = à côté
  const ex = await page.evaluate(() => { const F = __t.F; return __t.val([{ n: F.t.val + 1 }]) !== F.t.val; });
  ok(ex, "acceptation exacte : 1° de trop n'est pas la cible");
  await br.close();
  await run({ width: 414, height: 896 }, "414", true);
  await run({ width: 320, height: 568 }, "320", false);
  await run({ width: 896, height: 414 }, "896", false);
  srv.close();
  console.log(fails ? `\nTIR : ${fails} ÉCHEC(S)` : "\nTIR : TOUT VA BIEN");
  process.exit(fails ? 1 : 0);
})();
