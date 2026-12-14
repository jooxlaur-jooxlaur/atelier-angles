// Test du jeu « 180 » (v7, les aiguillages). Usage : node pour-tous/tests/jeu180.js <dossier> [414|320|896couche|1024]
// Il joue chaque ville par l'écran (le solveur dit quoi toucher), comme un joueur qui sait : route, stickers, nombres, puis il roule.
// Il vérifie aussi : le « tricheur » perd (viser à l'œil, recopier un tag), une chute puis la reprise, le cul-de-sac, CHANGER,
// les étiquettes qui ne se chevauchent pas, les textes de 16 px et les boutons de 44 px, aucune erreur de page.
const { chromium } = require("playwright");
const path = require("path"), fs = require("fs");
const out = process.argv[2] || "captures", size = process.argv[3] || "414";
const VP = { "414": [414, 860], "320": [320, 640], "896couche": [896, 414], "1024": [1024, 768] }[size];
fs.mkdirSync(out, { recursive: true });
const file = "file:///" + path.resolve(__dirname, "..", "jeu180.html").replace(/\\/g, "/") + "?vite";
const pb = []; const P = (m) => { pb.push(`[${size}] ${m}`); };
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME });
  const ctx = await b.newContext({ viewport: { width: VP[0], height: VP[1] }, hasTouch: false });
  const p = await ctx.newPage();
  p.on("pageerror", e => P("erreur de page : " + e.message + " " + (e.stack || "").split("\n").slice(1, 3).join(" ")));
  await p.goto(file);
  try {
  let shot = 0; const cap = async n => { await p.screenshot({ path: path.join(out, `${size}-${String(++shot).padStart(2, "0")}-${n}.png`) }); };
  const cards = async () => { for (let i = 0; i < 12; i++) { const d = await p.$("#dk"); if (!d) { await wait(120); if (!(await p.$("#dk"))) break; continue; } await d.click(); await wait(80); } };
  // ---- ce qui se voit : chevauchements, tailles ----
  const look = async (where) => {
    const r = await p.evaluate(() => {
      const res = { ov: [], small: [], btn: [] };
      const lbs = [...document.querySelectorAll("g.lb")].map(g => { const b = g.getBoundingClientRect(); return { k: g.dataset.lb, b }; });
      for (let i = 0; i < lbs.length; i++) for (let j = i + 1; j < lbs.length; j++) { const a = lbs[i].b, c = lbs[j].b; const w = Math.min(a.right, c.right) - Math.max(a.left, c.left), h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (w > 2 && h > 2) res.ov.push(lbs[i].k + " / " + lbs[j].k); }
      const rider = document.querySelector("#sv > g:last-child > g:last-child");
      const covered = !!document.querySelector(".over"); document.querySelectorAll("text").forEach(t => { if (t.closest("svg.mini") || t.closest(".orient")) return; if (covered && !t.closest(".over")) return; const b = t.getBoundingClientRect(); if (b.width === 0) return; const fs = parseFloat(getComputedStyle(t).fontSize), m = t.getScreenCTM(); const px = fs * (m ? Math.hypot(m.a, m.b) : 1); if (px < 15.5) res.small.push(t.textContent + " " + px.toFixed(1)); });
      document.querySelectorAll("svg.mini text").forEach(t => { const b = t.getBoundingClientRect(); if (b.width && b.height < 14) res.small.push("mini " + t.textContent + " " + b.height.toFixed(1)); });
      document.querySelectorAll("button").forEach(x => { const b = x.getBoundingClientRect(); if (b.width && (b.width < 43.5 || b.height < 43.5)) res.btn.push((x.textContent || x.getAttribute("aria-label")).trim().slice(0, 20) + " " + b.width.toFixed(0) + "x" + b.height.toFixed(0)); });
      document.querySelectorAll(".panel *, .over *, .screen *").forEach(x => { if (x.children.length || !x.textContent.trim()) return; const fs = parseFloat(getComputedStyle(x).fontSize); if (fs < 16) res.small.push(x.textContent.trim().slice(0, 20) + " " + fs); });
      return res;
    });
    r.ov.forEach(x => P(`${where} : étiquettes l'une sur l'autre (${x})`));
    r.small.forEach(x => P(`${where} : texte trop petit (${x})`));
    r.btn.forEach(x => P(`${where} : bouton trop petit (${x})`));
  };
  const clickLabel = async key => { const id = `[data-k="${key}"]`; let e = await p.$(id); if (!e) { await p.evaluate(k => __p.spawn(k), key); e = await p.$(id); } if (!e) { P("pas d'étiquette pour " + key); return false; } await p.evaluate(i => document.querySelector(i).dispatchEvent(new MouseEvent("click", { bubbles: true })), id); await wait(60); return true; };
  const typeN = async v => { for (const c of String(v)) await p.click(`.keys button[data-n="${c}"]`); await p.click('.keys button[data-n="ok"]'); await wait(60); };
  const solveStep = async st => { if (!(await clickLabel(st.key))) return; const s = await p.$(`.stk[data-s="${st.k}"]`); if (!s) { P(`sticker ${st.k} absent pour ${st.key}`); return; } await s.click(); await wait(60); if (!(await p.$(".keys"))) { P(`pas de clavier après ${st.k} sur ${st.key}`); return; } await typeN(st.v); };
  const rideToEnd = async () => { await p.click("#gb"); for (let i = 0; i < 200; i++) { await wait(60); const ph = await p.evaluate(() => __p.G().ph); if (ph !== "ride") break; } await wait(300); };

  // ---- 1. chaque ville, jouée par l'écran ----
  await p.evaluate(() => { __p.setAuto(true); __p.learn(["ligne", "coin", "croix", "part", "moitie", "f", "z", "tri"]); });
  const LVN = await p.evaluate(() => __p.LV.length);
  for (let i = 0; i < LVN; i++) {
    await p.evaluate(i => __p.play(i), i); await wait(200); await cards(); await wait(100);
    const plan = await p.evaluate(() => {
      const G = __p.G(), F = G.F, ok = __p.solvableRoutes(F);
      if (!ok.length) return null;
      const rt = ok.sort((a, b) => a.filter(x => x.gl).length - b.filter(x => x.gl).length || a.length - b.length)[0];
      const st = __p.truthStart(F), { steps } = __p.solveAll(F, st, true);
      const need = __p.neededSteps(steps, rt.filter(x => x.gl).map(x => x.sec)).map(s => ({ key: s.key, k: s.k, v: F.sec[s.key].m, ext: F.sec[s.key].r1.ext || F.sec[s.key].r2.ext }));
      return { sw: rt.map(x => ({ k: x.k, out: x.rout.key, gl: x.gl })), need, prol: need.some(s => s.ext) };
    });
    if (!plan) { P(`ville ${i} : aucune route juste`); continue; }
    await look(`ville ${i}, au départ`); await cap(`v${i}-depart`);
    // les aiguillages honnêtes : toucher jusqu'au bon rail
    for (const s of plan.sw.filter(x => !x.gl)) {
      for (let n = 0; n < 6; n++) {
        const cur = await p.evaluate(k => { const R = __p.planRoute(); const st = R.steps.find(x => x.k === k); return st ? st.rout && st.rout.key : "absent"; }, s.k);
        if (cur === s.out) break;
        if (cur === "absent") break;
        await p.evaluate(k => { const g = document.querySelector(`[data-sw="${k}"]`); if (g) g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, s.k); await wait(40);
      }
    }
    if (plan.prol) await p.click("#pr");
    // la route, dans l'ordre : à chaque aiguillage brouillé, toucher le ? du rail voulu, puis trouver ce qu'il faut
    const done = new Set();
    const honest = async () => { for (const s of plan.sw.filter(x => !x.gl)) for (let n = 0; n < 6; n++) {
      const cur = await p.evaluate(k => { const st = __p.planRoute().steps.find(x => x.k === k); return st ? st.rout && st.rout.key : "absent"; }, s.k);
      if (cur === s.out || cur === "absent") break;
      await p.evaluate(k => { const g = document.querySelector(`[data-sw="${k}"]`); if (g) g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, s.k); await wait(40); } };
    for (let n = 0; n < 12; n++) {
      await honest();
      const R = await p.evaluate(() => { const R = __p.planRoute(); return { end: R.end, pend: R.pend && R.pend.k }; });
      if (R.end !== "glitch") break;
      const want = plan.sw.find(x => x.k === R.pend);
      if (!want) { P(`ville ${i} : la route attend un aiguillage pas prévu (${R.pend} ; prévu : ${plan.sw.map(x => x.k + ">" + x.out).join(" ")} ; route : ${await p.evaluate(() => __p.planRoute().steps.map(x => x.k + ">" + (x.rout && x.rout.key)).join(" "))})`); break; }
      const sec = await p.evaluate(([k, out]) => { const R = __p.planRoute(), st = R.pend, r = st.outs.find(x => x.key === out); return __p.turnSec(st.rin, r).key; }, [want.k, want.out]);
      await clickLabel(sec);
      const todo = await p.evaluate(sec => { const G = __p.G(), F = G.F, st = __p.truthStart(F); Object.keys(G.sol).forEach(k => st.set(k, G.sol[k].v)); const { steps } = __p.solveAll(F, st, true); return __p.neededSteps(steps, [sec]).map(s => ({ key: s.key, k: s.k, v: F.sec[s.key].m })); }, sec);
      for (const st of todo) if (!done.has(st.key)) { done.add(st.key); await solveStep(st); }
    }
    await honest();
    const end = await p.evaluate(() => __p.planRoute().end);
    if (end !== "spot") { P(`ville ${i} : la route prévue finit en « ${end} »`); continue; }
    await p.evaluate(() => { __p.draw(); __p.idle(); });
    await look(`ville ${i}, réglée`); await cap(`v${i}-reglee`);
    if (!(await p.$("#gb"))) { P(`ville ${i} : pas de bouton C'EST PARTI alors que la route arrive au spot`); continue; }
    await rideToEnd(); await wait(200); await cards(); await wait(200);
    const ph = await p.evaluate(() => ({ ph: __p.G().ph, falls: Object.keys(__p.G().falls).length, red: !!document.querySelector("#red .cards"), end: !!document.querySelector("#end") }));
    if (ph.falls) P(`ville ${i} : chute alors que tout était juste`);
    if (ph.red) { await look(`ville ${i}, la preuve`); await cap(`v${i}-preuve`); for (const j of [0, 1, 2]) { await p.click(`#red button[data-j="${j}"]`); await wait(80); } await wait(400); }
    if (!(await p.$("#end"))) P(`ville ${i} : pas d'écran de fin`); else { await look(`ville ${i}, la fin`); await cap(`v${i}-fin`); await p.click("#mp2"); await wait(100); }
  }

  // ---- 2. le tricheur perd : viser à l'œil, ou recopier le tag le plus proche ----
  const cheat = await p.evaluate(() => {
    const res = [];
    __p.LV.forEach((L, i) => {
      const F = __p.build(L, 0), rts = __p.solvableRoutes(F); if (!rts.length || !rts[0].some(x => x.gl)) return;
      const tags = Object.keys(F.pink).map(k => F.sec[k].m);
      const eyeWins = rts.some(rt => rt.filter(x => x.gl).every(x => { const S = F.sec[x.sec]; return 5 * Math.round(S.sweep * 180 / Math.PI / 5) === S.m; }));
      const copyWins = !["croix", "f", "z"].includes(L.teach) && rts.some(rt => rt.filter(x => x.gl).every(x => tags.includes(F.sec[x.sec].m)));
      if (eyeWins) res.push(`ville ${i} : viser à l'œil suffit`); if (copyWins) res.push(`ville ${i} : recopier un tag suffit`);
    });
    return res;
  });
  cheat.forEach(P);

  // ---- 3. une chute, puis la reprise ; CHANGER ; le cul-de-sac ----
  await p.evaluate(() => __p.play(1)); await wait(150); await cards();
  const k1 = await p.evaluate(() => { const R = __p.planRoute(); const S = __p.turnSec(R.pend.rin, R.pend.outs.find(r => __p.turnSec(R.pend.rin, r))); return S.key; });
  await clickLabel(k1); await p.click('.stk[data-s="ligne"]'); await wait(60);
  await p.click("#chg"); await wait(60);
  if (!(await p.$(".stks"))) P("CHANGER ne ramène pas aux stickers");
  await p.click('.stk[data-s="ligne"]'); await wait(60); await typeN(await p.evaluate(k => __p.G().F.sec[k].m + 10, k1));
  await p.evaluate(() => { const b = document.querySelector("#gb"); if (b) b.click(); });
  for (let i = 0; i < 120; i++) { await wait(60); if ((await p.evaluate(() => __p.G().ph)) === "plan" && (await p.$(".stks"))) break; }
  const af = await p.evaluate(() => ({ falls: Object.keys(__p.G().falls).length, ask: !!document.querySelector(".stks"), help: (document.querySelector(".help") || {}).textContent }));
  if (!af.falls) P("une mauvaise mesure n'a pas fait tomber");
  if (!af.ask) P("après la chute, rien ne guide (pas de stickers)");
  await cap("chute"); await look("après une chute");
  await p.evaluate(() => __p.play(0)); await wait(150); await cards();
  await p.evaluate(() => { const G = __p.G(); const R = __p.planRoute(); const st = R.steps[0]; G.swc[st.k] = st.outs.find(r => r === st.rin.v.rays.find(x => x.line === st.rin.line && x.s === -st.rin.s)).key; __p.draw(); });
  const e0 = await p.evaluate(() => __p.planRoute().end);
  if (e0 === "dead") { await p.click("#gb"); for (let i = 0; i < 120; i++) { await wait(60); if ((await p.evaluate(() => __p.G().ph)) === "plan") break; } await cap("cul-de-sac"); if ((await p.evaluate(() => __p.G().ph)) !== "plan") P("le cul-de-sac ne ramène pas au plan"); }
  else P("le 1er aiguillage tout droit ne mène pas au cul-de-sac (" + e0 + ")");

  } catch (e) { P("le test s'est arrêté : " + e.message.split("\n")[0]); }
  await b.close();
  fs.writeFileSync(path.join(out, `problemes-${size}.txt`), pb.join("\n"));
  if (pb.length) { console.log(pb.slice(0, 60).join("\n")); console.log(`180 : ${pb.length} PROBLÈME(S)`); process.exit(1); }
  console.log("180 : TOUT VA BIEN");
})();
