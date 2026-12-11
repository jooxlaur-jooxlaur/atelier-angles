// Le chantier, version 2 (11 décembre, après l'essai n° 3). Vrais touchers, 414 / 320 / 896 couché.
// 1. Les figures : chaque angle refait depuis les planches (ses 2 côtés sont des planches qui partent du sommet), chaque relation refaite.
// 2. La pièce n'entre qu'au degré près ; une pièce fausse montre le trou ou ce qui dépasse, change la figure ; 2 = nombres qui brillent ; 3 = calcul écrit.
// 3. Chaque chapitre joué au doigt : démonstration (▶), nombres, Couper, carnet du chef (touche ce qu'on sait, le lien, le « ? »).
// 4. Bolt, carte du chantier, rechargement. 5. Rien ne déborde, boutons de 44 px, textes de la figure séparés et dans la figure.
// Usage (depuis source/jeu) : NODE_PATH=$(npm root -g) node tests/chantier2.js [dossier-captures]
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const CAP = process.argv[2];
const file = path.join(__dirname, "..", "chantier2.html");
const srv = http.createServer((q, r) => { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); r.end(fs.readFileSync(file)); });
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("  ÉCHEC : " + m); } else console.log("  ok : " + m); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let shot = 0;
const cap = async (page, tag, name) => { if (CAP) await page.screenshot({ path: path.join(CAP, `${tag}-${String(++shot).padStart(2, "0")}-${name}.png`) }); };
const box = (page, sel) => page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; });
const tapSel = async (page, sel) => { const b = await box(page, sel); if (!b.w) throw new Error("invisible " + sel); await page.touchscreen.tap(b.x, b.y); await sleep(70); };
const waitFor = async (page, fn, ms = 9000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await page.evaluate(fn)) return true; await sleep(80); } return false; };

async function layout(page, tag) {
  const r = await page.evaluate(() => {
    const out = [], vw = innerWidth, vh = innerHeight;
    document.querySelectorAll("button").forEach(e => { const b = e.getBoundingClientRect(); if (!b.width || e.closest(".ov:not(.on)")) return; if (b.width < 44 || b.height < 44) out.push("petit " + (e.id || e.textContent)); if (e.scrollWidth > e.clientWidth + 1) out.push("texte qui dépasse " + e.textContent); if (!e.closest(".ov") && (b.left < -1 || b.top < -1 || b.right > vw + 1 || b.bottom > vh + 1)) out.push("dehors " + (e.id || e.textContent)); });
    if (document.querySelector(".ov.on")) return out;
    const st = document.getElementById("stage").getBoundingClientRect(), pan = document.getElementById("pan").getBoundingClientRect();
    if (innerWidth <= innerHeight * 1.15 && st.bottom > pan.top + 1) out.push("figure sous le panneau");
    const hx = document.getElementById("htxt"); if (hx.scrollHeight > hx.clientHeight + 2) out.push("consigne coupée");
    const tt = [...document.querySelectorAll("#sv text")], tx = tt.map(t => t.getBoundingClientRect());
    tx.forEach((a, i) => { if (a.left < st.left - 1 || a.right > st.right + 1 || a.top < st.top - 1 || a.bottom > st.bottom + 1) out.push("texte hors de la figure : " + tt[i].textContent); });
    const cn = document.getElementById("carnet");
    if (cn.classList.contains("on")) { const c = cn.getBoundingClientRect(); tx.forEach((a, i) => { if (a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom) out.push("texte sous le carnet : " + tt[i].textContent); }); }
    for (let i = 0; i < tx.length; i++) for (let j = i + 1; j < tx.length; j++) { const a = tx[i], b = tx[j]; if (a.left + 1 < b.right && b.left + 1 < a.right && a.top + 1 < b.bottom && b.top + 1 < a.bottom) out.push("2 textes l'un sur l'autre : " + tt[i].textContent + " / " + tt[j].textContent); }
    return out;
  });
  ok(!r.length, `${tag} : 44 px, rien dehors, textes séparés ${r.slice(0, 4).join(" ; ")}`);
  return r.length;
}
async function demoThrough(page) { // avance la démonstration au doigt
  for (let k = 0; k < 8; k++) {
    if (await page.evaluate(() => __c.mode === "play" && !__c.busy)) return true;
    await waitFor(page, () => !document.getElementById("go").hidden, 6000);
    if (await page.evaluate(() => __c.mode !== "demo")) continue;
    await tapSel(page, "#go"); await sleep(150);
  }
  return page.evaluate(() => __c.mode === "play");
}
async function playX(page, xs) {
  for (const t of xs) { if (t.op) await tapSel(page, `#tiles [data-o="${t.op}"]`); else await tapSel(page, `#tiles [data-n="${t.n}"]`); }
}
async function tapHit(page, id) { // touche un endroit où l'objet se voit vraiment (rien posé dessus)
  const b = await page.evaluate(id => {
    const sv = document.getElementById("sv").getBoundingClientRect(), pts = [];
    for (const e of [...document.querySelectorAll(`#sv g.lab[data-hit="${id}"]`), ...document.querySelectorAll(`#sv [data-hit="${id}"]`)]) { // les étiquettes d'abord (un centre de secteur peut tomber sur une limite)
      if (e.tagName === "line") { const g = k => +e.getAttribute(k); for (const t of [.85, .7, .5, .3, .15]) pts.push({ x: sv.left + g("x1") + (g("x2") - g("x1")) * t, y: sv.top + g("y1") + (g("y2") - g("y1")) * t }); }
      else { const r = e.getBoundingClientRect(); pts.push({ x: r.left + r.width / 2, y: r.top + r.height / 2 }); }
    }
    return pts.find(p => __c.hitAt(p.x - sv.left, p.y - sv.top) === id) || null;
  }, id);
  if (!b) throw new Error("rien à toucher : " + id);
  await page.touchscreen.tap(b.x, b.y); await sleep(90);
}
// fait le carnet : ce qu'on sait, (un mauvais lien d'abord si demandé), le lien, le « ? »
async function carnet(page, wrongFirst, tag) {
  ok(await waitFor(page, () => __c.mode === "carnet"), `${tag} : le carnet du chef s'ouvre après la bonne pièce`);
  const facts = await page.evaluate(() => __c.CN.R.facts.map(f => f[0]));
  for (const f of facts) await tapHit(page, f === "pl0" ? "pl0" : f);
  const step = await page.evaluate(() => __c.CN.step);
  ok(step === "o" || step === "d", `${tag} : tout ce qu'on sait touché → « On sait que » écrit (${step})`);
  if (step === "o") {
    const r = await page.evaluate(() => __c.F.rel === "cale" ? "corr" : __c.F.rel);
    const opts = await page.$$eval("#tiles [data-l]", b => b.map(x => x.dataset.l));
    ok(opts.length === 3 && opts.includes(r), `${tag} : 3 liens proposés, le bon dedans (${opts.join(", ")})`);
    if (wrongFirst) {
      const w = opts.find(x => x !== r);
      await tapSel(page, `#tiles [data-l="${w}"]`);
      await waitFor(page, () => /Essaie un autre lien/.test(document.getElementById("htxt").textContent), 6000);
      const t = await page.evaluate(() => document.getElementById("htxt").textContent);
      ok(/ne tombe pas/.test(t) && await page.evaluate(() => __c.CN.step === "o"), `${tag} : mauvais lien = on voit où il tombe, puis « ${t} »`);
      await cap(page, tag, "mauvais-lien");
    }
    await tapSel(page, `#tiles [data-l="${r}"]`);
  }
  await tapHit(page, "T");
  const fin = await page.evaluate(() => ({ s: __c.CN.step, t: document.getElementById("carnet").innerText, go: !document.getElementById("go").hidden }));
  ok(fin.s === "end" && /Donc/.test(fin.t) && fin.go, `${tag} : conclusion écrite, Suivant visible`);
  return fin.t;
}

(async () => {
  await new Promise(r => srv.listen(0, r));
  const URL = "http://localhost:" + srv.address().port + "/";
  const br = await chromium.launch();
  const errs = [];

  // ---------- 1. les figures ----------
  console.log("1. Figures refaites depuis les planches");
  {
    const page = await br.newPage({ viewport: { width: 414, height: 896 } });
    page.on("pageerror", e => errs.push(e.message));
    await page.goto(URL); await sleep(300);
    const r = await page.evaluate(() => {
      const bad = [], N = a => ((a % 360) + 360) % 360, rad = d => d * Math.PI / 180;
      const same = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180) < 1e-6;
      const onPlank = (F, V, d) => { // un côté de l'angle = une planche (ou le joint) qui part du sommet dans cette direction
        const segs = F.planks.map(p => [p.p, p.q]); if (F.joint) segs.push(F.joint);
        return segs.some(([p, q]) => { const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy); const cr = (V.x - p.x) * dy - (V.y - p.y) * dx; if (Math.abs(cr / L) > 1e-6) return false; const sin = Math.abs(Math.sin(rad(d) - Math.atan2(dy, dx))); if (sin > 1e-6) return false; const t = ((V.x - p.x) * dx + (V.y - p.y) * dy) / L / L, t2 = t + (Math.cos(rad(d)) * dx + Math.sin(rad(d)) * dy) / L / L * .3; return t > -1e-6 && t < 1 + 1e-6 && t2 > -1e-6 && t2 < 1 + 1e-6; });
      };
      const real = (F, S) => onPlank(F, S.V, S.a) && onPlank(F, S.V, S.a + S.s) && Math.abs(Math.abs(S.s) - S.val) < 1e-9;
      const rels = ["coins", "supp", "comp", "opp", "tour", "corr", "alt", "cale", "tri", "bis"]; let n = 0;
      for (const rel of rels) for (let i = 0; i < 300; i++) {
        __c.seed(1 + i * 7919);
        const o = rel === "coins" ? { ty: ["aigu", "droit", "obtus", "plat"][i % 4] } : rel === "cale" ? { dl: [0, 1, 2, 3, -1, -2, -3][i % 7] } : {};
        const F = __c.gen(rel, o), K = F.known, T = F.T; n++;
        const e = m => bad.push(rel + " " + i + " : " + m);
        [...K, T].forEach((S, j) => { if (!S.cale && !(rel === "cale" && j === 1) && !real(F, S)) e("angle " + j + " pas fait de planches"); if (!S.cale && (!Number.isInteger(S.val) || S.val <= 0)) e("mesure pas entière"); });
        if (rel === "coins") { const v = T.val, ty = F.ty; if (!(ty === "aigu" ? v < 80 : ty === "droit" ? v === 90 : ty === "obtus" ? v > 100 && v < 180 : v === 180)) e("type " + ty + " " + v); }
        if (rel === "supp") { if (K[0].val + T.val !== 180) e("somme " + (K[0].val + T.val)); if (!same(T.a, K[0].a + K[0].s) && !same(K[0].a, T.a + T.s)) e("pas collés"); }
        if (rel === "comp") { if (K[0].val + T.val !== 90) e("somme 90"); }
        if (rel === "opp") { if (T.val !== K[0].val || !same(T.a, K[0].a + 180)) e("pas face à face"); }
        if (rel === "tour") { if (K[0].val + K[1].val + T.val !== 360) e("tour"); }
        if (rel === "corr" || rel === "alt" || rel === "cale") { const d = p => Math.atan2(p.q.y - p.p.y, p.q.x - p.p.x); if (Math.abs(Math.sin(d(F.planks[0]) - d(F.planks[1]))) > 1e-9) e("le croquis n'est pas dessiné parallèle"); }
        if (rel === "corr") { if (T.val !== K[0].val || !same(T.a, K[0].a) || same(T.V.y, K[0].V.y) && T.V.y === K[0].V.y) e("pas correspondants"); }
        if (rel === "alt") { if (T.val !== K[0].val || !same(T.a, K[0].a + 180) || T.V.y === K[0].V.y) e("pas alternes"); const mid = (K[0].V.y + T.V.y) / 2; const inside = S => { const y = Math.sin(rad(S.a + S.s / 2)); return S.V.y < mid ? y > 0 : y < 0; }; if (!inside(K[0]) || !inside(T)) e("pas entre les parallèles"); }
        if (rel === "cale") { if (Math.abs(K[0].val - K[1].val) !== T.val || T.val !== Math.abs(F.dl)) e("cale"); }
        if (rel === "tri") { const [A, B] = K; if (A.val + B.val + T.val !== 180) e("180"); const C = T.V, ang = (P, Q) => N(Math.atan2(Q.y - P.y, Q.x - P.x) * 180 / Math.PI); const a1 = ang(C, A.V), a2 = ang(C, B.V); let m = Math.abs(a1 - a2); m = Math.min(m, 360 - m); if (Math.abs(m - T.val) > 1e-6) e("angle en C lu " + m + " ≠ " + T.val); }
        if (rel === "bis") { if (T.val * 2 !== K[0].val || F.other.val !== T.val) e("moitié"); }
        // la mesure exacte, et seulement elle
        const ax = (() => { const k = K.map(x => x.val), nn = v => ({ n: v }), m = { op: "−" }; return { supp: [nn(180), m, nn(k[0])], comp: [nn(90), m, nn(k[0])], opp: [nn(k[0])], tour: [nn(360), m, nn(k[0]), m, nn(k[1])], corr: [nn(k[0])], alt: [nn(k[0])], cale: F.dl === 0 ? [nn(0)] : [nn(Math.max(k[0], k[1])), m, nn(Math.min(k[0], k[1]))], tri: [nn(180), m, nn(k[0]), m, nn(k[1])], bis: [nn(k[0]), { op: "÷ 2" }], coins: [nn(T.val)] }[rel]; })();
        if (__c.val(ax) !== T.val) e("calcul " + __c.val(ax) + " ≠ " + T.val);
      }
      return { n, bad: bad.slice(0, 8), nb: bad.length };
    });
    ok(r.nb === 0, `${r.n} figures : angles faits de planches, mesures refaites ${r.bad.join(" | ")}`);
    await page.close();
  }

  // ---------- 2. jouer chaque chapitre au doigt ----------
  for (const [w, h, tag, chs] of [[414, 896, "414", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]], [320, 568, "320", [1, 5, 7, 8, 9]], [896, 414, "896", [2, 4, 6, 10]]]) {
    console.log(`2. Chapitres joués à ${tag}`);
    const ctx = await br.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 800, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    page.on("pageerror", e => errs.push(tag + " " + e.message));
    await page.goto(URL); await sleep(300);
    // 1er lancement : la carte du chantier
    const m0 = await page.evaluate(() => ({ on: document.getElementById("map").classList.contains("on"), n: document.querySelectorAll("#cards .card").length }));
    ok(m0.on && m0.n === 11, `${tag} : 1er lancement = la carte du chantier, 11 chapitres ouverts`);
    await cap(page, tag, "carte"); await layout(page, tag + " carte");
    await tapSel(page, "#cont"); await sleep(200);
    for (const c of chs) {
      const name = await page.evaluate(c => { __c.go(c, 0, c === 10); return __c.S && document.getElementById("tname").textContent; }, c);
      await sleep(150);
      const isDemo = await page.evaluate(() => __c.mode === "demo");
      if (c < 10) { ok(isDemo, `${tag} ${name} : la démonstration animée commence`); await cap(page, tag, `ch${c}-demo`); await layout(page, `${tag} ${name} démo`); }
      ok(await demoThrough(page), `${tag} ${name} : démonstration finie au doigt (▶)`);
      await cap(page, tag, `ch${c}-niveau`); await layout(page, `${tag} ${name} niveau`);
      // une pièce fausse d'abord (sauf aux coins : un mauvais type)
      const wrong = await page.evaluate(() => { const T = __c.F.T, t = __c.tiles(); if (__c.F.rel === "coins") { const x = t.find(x => x.ty !== __c.F.ty); return [{ n: x.n }]; } const k = t.find(x => x.n !== T.val && x.n !== 0 && x.n <= 180 && (__c.F.rel !== "cale" || x.n < 90)); return k ? [{ n: k.n }] : null; });
      if (wrong) {
        const before = await page.evaluate(() => JSON.stringify(__c.F.T));
        await playX(page, wrong);
        const cb = await box(page, "#cut"); await page.touchscreen.tap(cb.x, cb.y);
        let sh = ""; for (let k = 0; k < 30 && !/manque|trop|penche/.test(sh); k++) { sh = await page.evaluate(() => [...document.querySelectorAll("#sv text")].map(t => t.textContent).join(" | ")); if (!/manque|trop|penche/.test(sh)) await sleep(15); }
        ok(/manque|trop|penche/.test(sh) || await page.evaluate(() => __c.F.rel === "cale"), `${tag} ${name} : pièce fausse = on voit le trou ou ce qui dépasse (${sh.slice(0, 80)})`);
        await cap(page, tag, `ch${c}-faux`);
        await waitFor(page, () => !__c.busy, 9000);
        const after = await page.evaluate(() => ({ m: __c.miss, T: JSON.stringify(__c.F.T), mode: __c.mode, h: document.getElementById("htxt").textContent }));
        ok(after.m === 1 && after.mode === "play", `${tag} ${name} : on reste au niveau, on peut recouper (« ${after.h} »)`);
        ok(after.h.split(/\s+/).length <= 8, `${tag} ${name} : après l'erreur, 8 mots au plus (${after.h})`);
      }
      // la bonne pièce, fabriquée au doigt
      const ax = await page.evaluate(() => __c.answerX());
      await playX(page, ax);
      const e = await page.evaluate(() => ({ v: __c.F.rel === "coins" ? (__c.X[0].ty === __c.F.ty ? __c.F.T.val : -1) : __c.val(__c.X), t: __c.F.T.val, dis: document.getElementById("cut").disabled }));
      ok(e.v === e.t && !e.dis, `${tag} ${name} : mesure fabriquée ${e.v} = ${e.t}, Couper actif`);
      await tapSel(page, "#cut");
      const txt = await carnet(page, c === 5 || c === 1, `${tag} ${name}`);
      ok(/On sait que|Donc/.test(txt), `${tag} ${name} : carnet « ${txt.replace(/\n/g, " / ").slice(0, 120)} »`);
      await cap(page, tag, `ch${c}-carnet`); await layout(page, `${tag} ${name} carnet`);
      const lv0 = await page.evaluate(() => __c.S.lv);
      await tapSel(page, "#go"); await sleep(200);
      ok(await page.evaluate(lv0 => __c.S.lv === lv0 + 1 && (__c.S.done[__c.S.ch] || []).includes(lv0), lv0), `${tag} ${name} : niveau suivant, point gagné`);
    }
    if (tag === "414") {
      // 3 pièces fausses : les nombres brillent, puis le calcul est écrit
      await page.evaluate(() => __c.go(1, 1, true)); await sleep(200);
      for (let k = 0; k < 3; k++) {
        const wr = await page.evaluate(() => __c.tiles().find(x => x.n !== __c.F.T.val && x.n < 180).n);
        await playX(page, [{ n: wr }]); await tapSel(page, "#cut"); await waitFor(page, () => !__c.busy, 9000); await sleep(100);
        if (k === 1) { ok(await page.evaluate(() => document.querySelectorAll("#tiles .glow").length === 2), "414 : 2 pièces fausses → les 2 nombres utiles brillent"); await cap(page, "414", "brille"); }
      }
      const pre = await page.evaluate(() => ({ v: __c.val(__c.X), t: __c.F.T.val }));
      ok(pre.v === pre.t, `414 : 3 pièces fausses → le calcul est écrit (${pre.v})`);
      // jamais bloqué : un nombre après un nombre le remplace ; signe moins mal placé dit pourquoi
      await tapSel(page, "#back"); await tapSel(page, "#back"); await tapSel(page, "#back");
      const k0 = await page.evaluate(() => __c.F.known[0].val);
      await playX(page, [{ n: 180 }, { n: k0 }]);
      ok(await page.evaluate(k0 => __c.X.length === 1 && __c.X[0].n === k0, k0), "414 : un nombre après un nombre le remplace");
      await playX(page, [{ op: "−" }, { n: 180 }]);
      ok(/plus grand/.test(await page.evaluate(() => document.getElementById("htxt").textContent)), "414 : résultat négatif → « Commence par le plus grand nombre »");
      // Bolt
      await page.evaluate(() => __c.go(5, 2, true)); await sleep(300);
      const b = await page.evaluate(() => ({ b: __c.bolt, h: document.getElementById("htxt").textContent, t: __c.F.T.val }));
      ok(b.b && b.b.v !== b.t && /Bolt/.test(b.h), `414 : Bolt a coupé une pièce fausse, on la voit (« ${b.h} »)`);
      await cap(page, "414", "bolt"); await layout(page, "414 Bolt");
      await playX(page, await page.evaluate(() => __c.answerX())); await tapSel(page, "#cut");
      ok(await waitFor(page, () => __c.mode === "carnet"), "414 : pièce de Bolt recoupée juste");
      // la cale : parallèles (pas de cale) et pas parallèles
      await page.evaluate(() => __c.go(7, 1, true)); await sleep(300);
      await cap(page, "414", "cale");
      const cl = await page.evaluate(() => ({ dl: __c.F.dl, k: __c.F.known.map(x => x.val) }));
      await playX(page, await page.evaluate(() => __c.answerX())); await tapSel(page, "#cut");
      await sleep(300); await cap(page, "414", "cale-coupee");
      const ct = await carnet(page, false, "414 cale");
      ok(cl.dl === 0 ? /pas de cale/.test(ct) : /≠/.test(ct) && /pas parallèles/.test(ct), `414 cale (${cl.k.join(" et ")}) : ${ct.replace(/\n/g, " / ").slice(0, 140)}`);
      // la carte et le rechargement
      await tapSel(page, "#mbtn"); await sleep(200);
      await cap(page, "414", "carte-apres"); await layout(page, "414 carte après");
      await tapSel(page, '#cards [data-c="6"]'); await sleep(200);
      ok(await page.evaluate(() => __c.S.ch === 6), "414 : la carte mène au chapitre touché");
      await page.reload(); await sleep(400);
      ok(await page.evaluate(() => __c.S.ch === 6 && !document.getElementById("map").classList.contains("on") && !!__c.F), "414 : rechargement = on reprend au même chapitre");
    }
    await ctx.close();
  }
  ok(!errs.length, "aucune erreur JavaScript " + errs.slice(0, 3).join(" | "));
  await br.close(); srv.close();
  console.log(fails ? `CHANTIER 2 : ${fails} ÉCHEC(S)` : "CHANTIER 2 : TOUT VA BIEN");
  process.exit(fails ? 1 : 0);
})();
