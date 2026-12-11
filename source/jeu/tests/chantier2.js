// Le chantier, version 2 (11 décembre, après l'essai n° 3). Vrais touchers, 414 / 320 / 896 couché.
// 1. Les figures : chaque angle refait depuis les planches (ses 2 côtés sont des planches qui partent du sommet), chaque relation refaite.
// 2. La pièce n'entre qu'au degré près ; une pièce fausse montre le trou ou ce qui dépasse, change la figure ; 2 = nombres qui brillent ; 3 = calcul écrit.
// 3. Chaque chapitre joué au doigt : démonstration (▶), nombres, Couper, carnet du chef (touche ce qu'on sait, le lien, le « ? »).
// 4. Bolt, la cale, les outils de la cabane pour s'entraîner. 5. Rien ne déborde, boutons de 44 px, textes de la figure séparés et dans la figure.
// 6. La boucle longue (lot 1) : mesures imposées refaites, plans des 20 commandes (la coupe d'avant donne la suivante), règles de variété,
//    une commande jouée au doigt de la cabane à la cabane, l'épreuve qui trouve la pièce fausse, recouper sans rien perdre, planches, outils, rechargement.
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
const tapSel = async (page, sel) => { await page.$eval(sel, e => e.scrollIntoView({ block: "nearest" })); const b = await box(page, sel); if (!b.w) throw new Error("invisible " + sel); await page.touchscreen.tap(b.x, b.y); await sleep(70); };
const waitFor = async (page, fn, ms = 9000, arg) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await page.evaluate(fn, arg)) return true; await sleep(80); } return false; };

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

  // ---------- 1. les figures ---------- (SEUL6=1 : seulement la boucle longue)
  if (!process.env.SEUL6) { console.log("1. Figures refaites depuis les planches");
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
    const m0 = await page.evaluate(() => ({ on: document.getElementById("cab").classList.contains("on"), n: document.querySelectorAll("#cmds [data-cmd]").length, t: document.querySelectorAll("#tools .tool:not(.off)").length }));
    ok(m0.on && m0.n === 2 && m0.t === 1, `${tag} : 1er lancement = ma cabane, 2 commandes au choix, 1 outil (${m0.n}, ${m0.t})`);
    await cap(page, tag, "cabane"); await layout(page, tag + " cabane");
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
      // un outil de la cabane = s'entraîner sur sa notion ; rechargement
      await tapSel(page, "#mbtn"); await sleep(200);
      await page.evaluate(() => { __c.S.tools = __c.ORDER.slice(0, 7); __c.home(); });
      await cap(page, "414", "cabane-outils"); await layout(page, "414 cabane outils");
      await tapSel(page, '#tools [data-tool="alt"]'); await sleep(150);
      await tapSel(page, "#train"); await sleep(250);
      ok(await page.evaluate(() => __c.S.ch === 6 && __c.S.scr === "ch" && !document.getElementById("cab").classList.contains("on")), "414 : l'outil touché → s'entraîner sur sa notion (le renfort en Z)");
      await page.reload(); await sleep(400);
      ok(await page.evaluate(() => __c.S.ch === 6 && !document.getElementById("cab").classList.contains("on") && !!__c.F), "414 : rechargement = on reprend au même entraînement");
    }
    await ctx.close();
  }
  }
  // ---------- 6. la boucle longue ----------
  if (!process.env.SEUL7) { console.log("6. La boucle longue : commandes, épreuve, cabane");
  {
    const page = await br.newPage({ viewport: { width: 414, height: 896 } });
    page.on("pageerror", e => errs.push("6 " + e.message));
    await page.goto(URL); await sleep(300);
    const r = await page.evaluate(() => {
      const bad = [], R = __c.ORDER.slice(1);
      // a. une mesure imposée (la coupe d'avant) : la figure la garde, le reste est refait comme avant
      let n = 0;
      for (const rel of R) for (let i = 0; i < 200; i++) {
        __c.seed(3 + i * 104729);
        let v; for (let t = 0; t < 400; t++) { v = 20 + Math.floor(Math.random() * 150); if (__c.FIT[rel](v)) break; }
        if (!__c.FIT[rel](v)) continue;
        const o = { k0: v }; if (rel === "cale") o.dl = [0, 2, -3][i % 3];
        const F = __c.gen(rel, o), k = F.known.map(x => x.val), T = F.T.val; n++;
        const want = { supp: 180 - v, comp: 90 - v, opp: v, tour: 360 - v - k[1], corr: v, alt: v, cale: Math.abs(o.dl || 0), tri: 180 - v - k[1], bis: v / 2 }[rel];
        if (k[0] !== v) bad.push(rel + " : mesure imposée " + v + " → " + k[0]);
        if (T !== want) bad.push(rel + " : " + T + " ≠ " + want);
      }
      // b. les plans des 20 commandes : la coupe d'avant donne la suivante, chaque mesure refaite
      let np = 0;
      for (const O of __c.OBJ) for (let i = 0; i < 150; i++) {
        __c.seed(11 + i * 7919 + O.id.length * 31);
        const plan = __c.planCmd(O.r); np++;
        if (!plan) { bad.push(O.id + " : pas de plan"); continue; }
        plan.forEach((p, k) => {
          const F = __c.gen(p.rel, __c.cutSpec(p));
          if (p.rel === "coins" ? F.ty !== p.ty : F.T.val !== p.t) bad.push(`${O.id} coupe ${k + 1} : ${F.T.val} ≠ ${p.t}`);
          if (p.rel !== "coins" && !Number.isInteger(p.t)) bad.push(O.id + " : pas entier");
          const prev = plan[k - 1];
          if (prev && prev.rel !== "coins" && prev.rel !== "cale" && p.rel !== "coins" && (!p.ch || p.k0 !== prev.t)) bad.push(`${O.id} coupe ${k + 1} : ne part pas de la coupe d'avant (${p.k0} / ${prev.t})`);
        });
      }
      // c. règles de variété (CLAUDE.md du jeu)
      const V = [];
      if (__c.OBJ.some(o => o.r.length > 3)) V.push("une commande de plus de 3 coupes (3 fois le même geste de suite au plus)");
      const seenRel = new Set(["coins"]);
      __c.ORDER.forEach((r, i) => { if (i && seenRel.has(r)) V.push("l'outil " + r + " n'apporte rien de nouveau"); seenRel.add(r); });
      __c.ORDER.slice(2).forEach(r => { if (!__c.OBJ.some(o => o.r.includes(r) && new Set(o.r).size >= 2)) V.push(r + " : aucune commande qui enchaîne 2 relations"); });
      __c.ORDER.forEach(r => { if (__c.OBJ.filter(o => o.r.includes(r) && o.r.every(x => __c.ORDER.indexOf(x) <= __c.ORDER.indexOf(r))).length < 2) V.push(r + " : moins de 2 commandes au choix quand son outil s'ouvre"); });
      return { n, np, bad: bad.slice(0, 6), nb: bad.length, V };
    });
    ok(r.nb === 0, `${r.n} figures à mesure imposée, ${r.np} plans de commande refaits ${r.bad.join(" | ")}`);
    ok(!r.V.length, `règles de variété : 3 coupes au plus par commande, chaque outil = une notion nouvelle, enchaînements, 2 commandes au choix ${r.V.join(" | ")}`);
    await page.close();
  }
  for (const [w, h, tag] of [[414, 896, "414"], [320, 568, "320"], [896, 414, "896"]]) {
    console.log(`6. Une commande jouée au doigt à ${tag}`);
    const ctx = await br.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 800, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    page.on("pageerror", e => errs.push(tag + " 6 " + e.message));
    await page.goto(URL); await sleep(300);
    const T = `${tag} boucle`;
    // joue toutes les coupes de la commande en cours ; wrong = indices des coupes à couper faux (sans jugement)
    async function playCmd(wrong = [], tagc = T) {
      for (let guard = 0; guard < 12; guard++) {
        if (await page.evaluate(() => document.getElementById("ep").classList.contains("on"))) return true;
        await demoThrough(page);
        const st = await page.evaluate(() => ({ k: __c.S.cmd.k, late: __c.S.cmd.cuts[__c.S.cmd.k].late, rel: __c.F.rel }));
        let xs = await page.evaluate(() => __c.answerX());
        if (wrong.includes(st.k)) xs = await page.evaluate(() => { const t = __c.tiles(), T = __c.F.T; if (__c.F.rel === "coins") { const x = t.find(x => x.ty !== __c.F.ty); return [{ n: x.n }]; } const k = t.find(x => x.n !== T.val && x.n > 0 && x.n < 180); return [{ n: k.n }]; });
        await playX(page, xs); await tapSel(page, "#cut");
        if (st.late) {
          await waitFor(page, () => !__c.busy, 6000);
          continue;
        }
        await waitFor(page, k => __c.mode === "carnet" || document.getElementById("ep").classList.contains("on") || (!__c.busy && __c.S.cmd.k !== k && __c.mode !== "test"), 6000, st.k);
        if (await page.evaluate(() => __c.mode === "carnet")) { await carnet(page, false, tagc); await tapSel(page, "#go"); await sleep(150); }
      }
      return page.evaluate(() => document.getElementById("ep").classList.contains("on"));
    }
    const epEnd = () => waitFor(page, () => !__c.epBusy() && !document.getElementById("epbtn").hidden, 8000);
    // --- 1re commande : le banc (démonstration, chaque coupe jugée tout de suite, carnet) ---
    await tapSel(page, '#cmds [data-cmd="banc"]'); await sleep(200);
    ok(await page.evaluate(() => __c.S.cmd && __c.S.cmd.id === "banc" && __c.mode === "demo" && /banc/.test(document.getElementById("tname").textContent)), `${T} : la commande « Le banc » commence par la démonstration des coins`);
    ok(await page.evaluate(() => document.getElementById("pile").hidden), `${T} : 1re commande = pas de planches comptées`);
    ok(await playCmd(), `${T} : les 2 coupes du banc faites → l'épreuve`);
    await epEnd();
    const e1 = await page.evaluate(() => ({ t: document.getElementById("eptxt").textContent, b: document.getElementById("epbtn").textContent }));
    ok(/tient/.test(e1.t) && /Poser/.test(e1.b), `${T} : épreuve du banc réussie (« ${e1.t} », « ${e1.b} »)`);
    await cap(page, tag, "epreuve-ok"); await layout(page, T + " épreuve");
    await tapSel(page, "#epbtn"); await sleep(200);
    const pl = await page.evaluate(() => ({ on: document.getElementById("cab").classList.contains("on"), free: document.querySelectorAll("#csv .spot.free").length, b: document.getElementById("banner").textContent }));
    ok(pl.on && pl.free === 4 && /Où poser/.test(pl.b), `${T} : de retour à la cabane, 4 places libres à toucher (« ${pl.b} »)`);
    await cap(page, tag, "poser"); await layout(page, T + " poser");
    const sp = await box(page, '#csv [data-spot="2"] rect'); ok(sp.w >= 40 && sp.h >= 36, `${T} : une place se touche du doigt (${Math.round(sp.w)} × ${Math.round(sp.h)} px)`);
    await tapSel(page, '#csv [data-spot="2"]'); await sleep(200);
    const c1 = await page.evaluate(() => ({ it: __c.S.cab.items, n: __c.S.nCmd, tools: __c.S.tools, b: document.getElementById("banner").textContent, offer: [...document.querySelectorAll("#cmds [data-cmd]")].map(b => b.dataset.cmd) }));
    ok(c1.it.length === 1 && c1.it[0].o === "banc" && c1.it[0].s === 2 && c1.n === 1, `${T} : le banc est dans la cabane, à la place choisie`);
    ok(c1.tools.includes("supp") && /Nouvel outil/.test(c1.b), `${T} : les coins réussis seuls 2 fois → nouvel outil, la règle (« ${c1.b} »)`);
    ok(c1.offer.length >= 2 && c1.offer.length <= 3 && c1.offer.some(id => ["rampe", "pupitre"].includes(id)), `${T} : 2 ou 3 commandes, dont une avec la nouvelle notion (${c1.offer.join(", ")})`);
    await cap(page, tag, "cabane-1"); await layout(page, T + " cabane 1");
    // déplacer un objet : le toucher, puis une autre place
    await tapSel(page, '#csv [data-spot="2"]'); await sleep(100); await tapSel(page, '#csv [data-spot="0"]'); await sleep(150);
    ok(await page.evaluate(() => __c.S.cab.items[0].s === 0), `${T} : le banc se déplace (toucher, puis une autre place)`);
    await page.reload(); await sleep(400);
    ok(await page.evaluate(() => __c.S.cab.items[0].s === 0 && document.querySelectorAll('#csv [data-spot="0"] path').length > 2 && document.getElementById("cab").classList.contains("on")), `${T} : rechargement = la cabane, le banc à sa place`);
    // --- 2e commande : la rampe ; la 2e coupe part de la mesure de la 1re ---
    const nc0 = await page.evaluate(() => __c.nc);
    await tapSel(page, '#cmds [data-cmd="rampe"]'); await sleep(200);
    await demoThrough(page);
    const p0 = await page.evaluate(() => __c.F.T.val);
    await playX(page, await page.evaluate(() => __c.answerX())); await tapSel(page, "#cut");
    ok(await waitFor(page, () => __c.S.cmd.k === 1 && __c.mode === "play" && !__c.busy, 6000), `${T} : coupe 1 juste → coupe 2 (le carnet viendra sur une seule pièce)`);
    const ch = await page.evaluate(() => ({ k0: __c.F.known[0].val, h: document.getElementById("htxt").textContent, k: __c.S.cmd.k }));
    ok(ch.k === 1 && ch.k0 === p0 && /coupe 1/.test(ch.h), `${T} : coupe 2 : â = ${ch.k0}°, la mesure trouvée à la coupe 1 (${p0}°) — « ${ch.h} »`);
    await cap(page, tag, "enchaine"); await layout(page, T + " enchaîne");
    // rechargement au milieu de la commande : on reprend à la même coupe
    await page.reload(); await sleep(400);
    ok(await page.evaluate(p0 => __c.S.cmd.k === 1 && __c.F.known[0].val === p0 && __c.mode === "play", p0), `${T} : rechargement = même coupe, même mesure`);
    ok(await playCmd(), `${T} : rampe finie → l'épreuve`); await epEnd();
    ok(await page.evaluate(nc0 => __c.nc === nc0 + 1, nc0), `${T} : un seul carnet du chef pour tout l'objet`);
    await tapSel(page, "#epbtn"); await sleep(150); await tapSel(page, '#csv [data-spot="3"]'); await sleep(150);
    // --- 3e commande : notion sue → coupes jugées à l'épreuve, planches comptées ---
    await page.evaluate(() => { __c.S.solo.supp = 2; if (!__c.S.tools.includes("comp")) __c.S.tools.push("comp"); __c.S.stock = 0; });
    await page.evaluate(() => __c.newCmd("rampe")); await sleep(200);
    const s3 = await page.evaluate(() => ({ late: __c.S.cmd.cuts.map(c => c.late), pile: __c.S.cmd.pile, vis: !document.getElementById("pile").hidden }));
    ok(s3.late.every(Boolean) && s3.vis && s3.pile === 4, `${T} : 3e commande, notion sue : coupes jugées à l'épreuve, 4 planches (${JSON.stringify(s3)})`);
    const before = await page.evaluate(() => __c.F.T.val);
    ok(await playCmd([0]), `${T} : coupe 1 faite fausse, coupe 2 juste, sans rien dire → l'épreuve`);
    await cap(page, tag, "epreuve-anim");
    await epEnd();
    const e2 = await page.evaluate(() => ({ t: document.getElementById("eptxt").textContent, b: document.getElementById("epbtn").textContent, bad: document.querySelectorAll("#epsv .badp").length, c: __c.S.cmd.cuts.map(c => [c.ok, c.v]), pile: __c.S.cmd.pile }));
    ok(/pièce 1/.test(e2.t) && /Recouper la pièce 1/.test(e2.b) && e2.bad === 1, `${T} : l'épreuve trouve la pièce fausse (« ${e2.t} »)`);
    ok(!/faux|raté|nul|erreur/i.test(e2.t), `${T} : aucun mot qui juge`);
    ok(e2.pile === 2, `${T} : 2 coupes = 2 planches utilisées (reste ${e2.pile})`);
    await cap(page, tag, "epreuve-faux"); await layout(page, T + " épreuve fausse");
    const keep = e2.c[1];
    await tapSel(page, "#epbtn"); await sleep(200);
    const rc = await page.evaluate(() => ({ k: __c.S.cmd.k, late: __c.S.cmd.cuts[0].late, t: __c.F.T.val }));
    ok(rc.k === 0 && !rc.late && rc.t === before, `${T} : on recoupe la pièce 1 (même mesure à trouver : ${rc.t}°), jugée tout de suite`);
    await playX(page, await page.evaluate(() => __c.answerX())); await tapSel(page, "#cut");
    ok(await waitFor(page, () => document.getElementById("ep").classList.contains("on"), 6000), `${T} : pièce recoupée → l'épreuve recommence`);
    await epEnd();
    const e3 = await page.evaluate(() => ({ t: document.getElementById("eptxt").textContent, b: document.getElementById("epbtn").textContent, c: __c.S.cmd.cuts.map(c => [c.ok, c.v]), solo: __c.S.solo.supp }));
    ok(/tient/.test(e3.t) && JSON.stringify(e3.c[1]) === JSON.stringify(keep), `${T} : ça tient ; la pièce 2 n'a pas bougé (rien d'autre perdu)`);
    ok(/carnet/.test(e3.b), `${T} : après l'épreuve, le carnet du chef (« ${e3.b} »)`);
    await tapSel(page, "#epbtn"); await sleep(200);
    await carnet(page, false, T + " carnet après épreuve");
    await tapSel(page, "#go"); await sleep(200);
    ok(await page.evaluate(() => document.getElementById("cab").classList.contains("on") && __c.S.cmd.ph === "place"), `${T} : carnet écrit → poser l'objet`);
    const st0 = await page.evaluate(() => __c.S.stock);
    await tapSel(page, '#csv [data-spot="1"]'); await sleep(150);
    const fin = await page.evaluate(() => ({ stock: __c.S.stock, n: __c.S.nCmd, items: __c.S.cab.items.length, b: document.getElementById("banner").textContent }));
    ok(fin.stock === st0 + 1 && fin.items === 3, `${T} : la planche qui reste va dans la réserve (${fin.stock}) ; 3 objets dans la cabane`);
    await cap(page, tag, "cabane-3"); await layout(page, T + " cabane 3");
    // jamais bloqué : plus de planche nulle part → on coupe quand même
    await page.evaluate(() => { __c.S.stock = 0; __c.newCmd("rampe"); __c.S.cmd.pile = 0; }); await sleep(200);
    await playX(page, await page.evaluate(() => __c.answerX())); await tapSel(page, "#cut"); await waitFor(page, () => !__c.busy, 4000);
    ok(await page.evaluate(() => __c.S.cmd.cuts[0].done === 1 && __c.S.stock === 0), `${T} : plus de planche : la coupe se fait quand même`);
    // la cabane s'agrandit avec 6 planches ; pleine, le chef agrandit
    await page.evaluate(() => { __c.S.cmd = null; __c.S.stock = 7; __c.home(); }); await sleep(100);
    await tapSel(page, "#grow"); await sleep(150);
    ok(await page.evaluate(() => __c.S.cab.rooms === 2 && __c.S.stock === 1 && document.querySelectorAll("#csv rect[width='100']").length === 2), `${T} : 6 planches → la cabane s'agrandit (2 pièces)`);
    await cap(page, tag, "agrandie"); await layout(page, T + " agrandie");
    if (tag === "414") {
      // la commande en cours se reprend depuis la cabane
      await page.evaluate(() => __c.newCmd("treteau")); await sleep(200); await demoThrough(page);
      await tapSel(page, "#mbtn"); await sleep(150);
      ok(await page.evaluate(() => /Reprendre/.test(document.getElementById("cmds").textContent)), "414 : la cabane propose « Reprendre » la commande en cours");
      await tapSel(page, '#cmds [data-resume]'); await sleep(200);
      ok(await page.evaluate(() => __c.mode === "play" && __c.S.cmd.id === "treteau"), "414 : Reprendre = retour à la coupe");
      // « Tout ouvrir » pour l'adulte
      await tapSel(page, "#mbtn"); await sleep(100); await tapSel(page, "#adbtn"); await tapSel(page, "#all"); await sleep(100);
      ok(await page.evaluate(() => __c.S.tools.length === 10 && document.querySelectorAll("#tools .tool:not(.off)").length === 10), "414 : « Tout ouvrir » ouvre les 10 outils");
      await cap(page, tag, "tout-ouvert"); await layout(page, "414 tout ouvert");
      // chaque objet se dessine dans la cabane et à l'épreuve (pièces numérotées = coupes)
      const sh = await page.evaluate(() => __c.OBJ.filter(o => !__c.SH[o.id] || __c.SH[o.id].j.length !== o.r.length).map(o => o.id));
      ok(!sh.length, "chaque objet a son dessin, une pièce par coupe " + sh.join(", "));
    }
    await ctx.close();
  }
  }
  // ---------- 7. une partie entière au doigt : de la cabane vide aux 10 outils ----------
  {
    console.log("7. Une partie entière au doigt (414)");
    const ctx = await br.newContext({ viewport: { width: 414, height: 896 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    page.on("pageerror", e => errs.push("7 " + e.message));
    await page.goto(URL); await sleep(300);
    ok(await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check("700 16px Lexend") && !!document.getElementById("lexend"); }), "Lexend est dans le fichier et chargée (hors ligne)");
    const log = [], t0 = Date.now(); let wrongs = 0, offers = [], badSteps = [];
    for (let c = 0; c < 40; c++) {
      const st = await page.evaluate(() => ({ tools: __c.S.tools.length, offer: [...document.querySelectorAll("#cmds [data-cmd]")].map(b => b.dataset.cmd) }));
      if (st.tools === 10 && c >= 22) break;
      offers.push(st.offer.length);
      const id = st.offer[c % st.offer.length]; // on ne prend pas toujours la 1re : un joueur choisit
      await tapSel(page, `#cmds [data-cmd="${id}"]`); await sleep(120);
      for (let g = 0; g < 30; g++) {
        if (await page.evaluate(() => document.getElementById("ep").classList.contains("on"))) {
          await waitFor(page, () => !__c.epBusy() && !document.getElementById("epbtn").hidden, 8000);
          const b = await page.evaluate(() => document.getElementById("epbtn").textContent);
          await tapSel(page, "#epbtn"); await sleep(150);
          if (/Poser/.test(b)) break;
          continue;
        }
        if (await page.evaluate(() => __c.mode === "carnet")) { await carnet(page, false, "7 " + id); await tapSel(page, "#go"); await sleep(120); if (await page.evaluate(() => __c.S.cmd && __c.S.cmd.ph === "place")) break; continue; }
        await demoThrough(page);
        const s = await page.evaluate(() => ({ k: __c.S.cmd.k, late: __c.S.cmd.cuts[__c.S.cmd.k].late, h: document.getElementById("htxt").textContent }));
        if (s.h.split(/\s+/).length > 9) badSteps.push(s.h);
        const mk = (c * 7 + s.k * 3) % 5 === 0; // une coupe sur 5 environ : faite fausse
        if (mk) {
          const w = await page.evaluate(() => { const t = __c.tiles(), T = __c.F.T; if (__c.F.rel === "coins") { const x = t.find(x => x.ty !== __c.F.ty); return [{ n: x.n }]; } if (__c.F.rel === "cale") return __c.F.dl ? [{ n: 0 }] : null; const k = t.find(x => x.n !== T.val && x.n > 0 && x.n < 180); return k ? [{ n: k.n }] : null; });
          if (w) { wrongs++; await playX(page, w); await tapSel(page, "#cut"); await waitFor(page, () => !__c.busy, 8000); await sleep(60); if (s.late) continue; }
        }
        await playX(page, await page.evaluate(() => __c.answerX())); await tapSel(page, "#cut");
        await waitFor(page, () => !__c.busy || __c.mode === "carnet" || document.getElementById("ep").classList.contains("on"), 8000); await sleep(80);
      }
      const pl = await page.evaluate(() => __c.S.cmd && __c.S.cmd.ph === "place");
      if (!pl) { ok(false, `7 : la commande ${id} n'arrive pas à « Poser »`); break; }
      const free = await page.evaluate(() => [...document.querySelectorAll("#csv .spot.free")].map(g => +g.dataset.spot));
      await tapSel(page, `#csv [data-spot="${free[free.length - 1]}"]`); await sleep(120);
      if (await page.evaluate(() => !!__c.S.cmd)) { ok(false, `7 : ${id} pas posé (places libres ${free.join(",")})`); await cap(page, "414", "pas-pose"); break; }
      log.push(id + (await page.evaluate(() => __c.S.fresh ? "→" + __c.S.fresh : "")));
      if (await page.evaluate(() => __c.S.stock >= 6 && __c.S.cab.rooms < 9)) { ok(await waitFor(page, () => !document.getElementById("grow").hidden, 2000), `7 : réserve ≥ 6 → « Agrandir » se voit`); await tapSel(page, "#grow"); await sleep(100); }
    }
    const fin = await page.evaluate(() => ({ tools: __c.S.tools, n: __c.S.nCmd, items: __c.S.cab.items.length, rooms: __c.S.cab.rooms, stock: __c.S.stock, built: Object.keys(__c.S.built).length }));
    console.log(`  partie : ${log.join(" · ")}`);
    console.log(`  ${fin.n} commandes, ${wrongs} coupes faites fausses exprès, ${fin.items} objets, ${fin.rooms} pièces, réserve ${fin.stock}, ${Math.round((Date.now() - t0) / 1000)} s`);
    ok(fin.tools.length === 10 && fin.items === fin.n, `7 : partie entière : les 10 outils ouverts en ${fin.n} commandes, chaque objet posé`);
    ok(fin.built >= 15, `7 : ${fin.built} objets différents construits (sur 20)`);
    ok(offers.every(n => n >= 2 && n <= 3), `7 : à chaque fois, 2 ou 3 commandes au choix (${offers.join(" ")})`);
    ok(!badSteps.length, "7 : consignes de 9 mots au plus " + badSteps.slice(0, 3).join(" | "));
    await cap(page, "414", "partie-finie"); await layout(page, "414 partie finie");
    await page.reload(); await sleep(400);
    ok(await page.evaluate(n => __c.S.cab.items.length === n && document.querySelectorAll("#csv .spot:not(.free)").length === n, fin.items), "7 : rechargement : toute la cabane revient");
    await ctx.close();
  }
  ok(!errs.length, "aucune erreur JavaScript " + errs.slice(0, 3).join(" | "));
  await br.close(); srv.close();
  console.log(fails ? `CHANTIER 2 : ${fails} ÉCHEC(S)` : "CHANTIER 2 : TOUT VA BIEN");
  process.exit(fails ? 1 : 0);
})();
