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
  let shot = 0; const cap = async n => { await wait(300); await p.screenshot({ path: path.join(out, `${size}-${String(++shot).padStart(2, "0")}-${n}.png`) }); };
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
      document.querySelectorAll("button").forEach(x => { if (x.scrollWidth > x.clientWidth + 2 && x.clientWidth) res.btn.push((x.textContent || "").trim().slice(0, 20) + " : le texte déborde"); });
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

  // ---- 0. la coque : titre, carte, quartier, spot, carnet, réglages, code ----
  await look("titre"); await cap("titre");
  await p.click("#go"); await wait(250);
  if ((await p.evaluate(() => __p.G().lv)) !== 0) P("JOUER (1re fois) ne lance pas la 1re ville");
  await cards(); await cap("premiere-ville");
  await p.evaluate(() => __p.worldMap()); await wait(150); await look("carte"); await cap("carte");
  const lockIsl = await p.$('.isl.lock'); if (!lockIsl) P("aucun quartier verrouillé au début"); else { await lockIsl.click(); await wait(100); const t = await lockIsl.textContent(); if (!/crew|construit/.test(t)) P("toucher un quartier verrouillé ne dit pas pourquoi"); }
  await p.click('.isl[data-q="0"]'); await wait(150); await look("quartier"); await cap("quartier");
  const nStops = await p.$$eval(".stop", x => x.length); if (!nStops) P("le quartier n'a pas de villes");
  const bossLock = await p.$(".stop.boss.lock"); if (!bossLock) P("le mini-boss est ouvert avant les villes");
  await p.click("#hb"); await wait(120); await p.click("#sp"); await wait(120);
  await p.fill("#ps", "Zo<b>é9"); await wait(60);
  const ps = await p.evaluate(() => __p.SAVE().pseudo + "|" + document.querySelector("#ps").value); if (ps !== "Zobé9|Zobé9") P("le tag garde des signes interdits : " + ps);
  await look("spot"); await cap("spot");
  await p.click("#hb"); await wait(120); await p.click("#bk"); await wait(120); await look("carnet"); await cap("carnet"); await p.click("#cbx");
  await p.evaluate(() => __p.title()); await wait(120); await p.click("#rg"); await wait(80); await look("réglages"); await cap("reglages");
  await p.click("#s3"); await wait(60); if (!(await p.evaluate(() => document.body.classList.contains("calme")))) P("« Moins d'effets » ne s'allume pas");
  await p.click("#s3"); await wait(60); await p.click("#sx"); await wait(60);
  const codes = await p.evaluate(() => {
    const out = [], Q = __p.Q, keep = JSON.stringify(__p.SAVE());
    for (let k = 0; k < 40; k++) { const S = __p.SAVE(); S.done = []; Q.forEach(q => { const c = Math.floor(Math.random() * (q.lv.length + 1)); S.done.push(...q.lv.slice(0, c)); }); const c = __p.encode(), d = __p.decode(c); const want = Q.map(q => q.lv.filter(id => S.done.includes(id)).length); if (!d || d.join() !== want.join()) out.push("code " + c + " ne redonne pas la partie"); }
    if (__p.decode("AAAAAA") && __p.decode("222223")) out.push("des codes faux sont acceptés");
    Object.assign(__p.SAVE(), JSON.parse(keep)); return out;
  });
  codes.forEach(P);
  await p.click("#cd"); await wait(80); await p.fill("#ci", "ZZZZZZ"); await p.click("#cok"); await wait(60);
  if (!(await p.$("#codo")) || !(await p.textContent("#cm"))) P("un code faux ne dit rien");
  await look("code"); await cap("code"); await p.click("#cx");
  for (let k = 0; k < 5; k++) await p.click("#logo"); await wait(80);
  if (!(await p.$("#profo"))) P("5 touches sur 180 n'ouvrent pas le mode adulte");
  else { await p.fill("#pi", "pas-le-code"); await p.click("#pok"); await wait(60); if (await p.evaluate(() => __p.SAVE().prof)) P("un mauvais code ouvre le mode adulte"); await p.click("#px"); }
  // le code de l'adulte ne doit jamais être écrit en clair : on cherche son empreinte parmi tous les mots du fichier
  const clair = await p.evaluate(() => { const src = document.documentElement.outerHTML.toLowerCase().match(/[a-zà-ÿ]{3,}/g) || []; return [...new Set(src)].some(w => __p.fnv(w) === 448630920); });
  if (clair) P("le code de l'adulte est en clair dans la page");

  // ---- 1. chaque ville, jouée par l'écran ----
  await p.evaluate(() => { __p.setAuto(true); __p.learn(["ligne", "coin", "croix", "part", "moitie", "f", "z", "tri"]); });
  const LVN = await p.evaluate(() => __p.LV.length);
  for (let i = 0; i < LVN; i++) {
    await p.evaluate(i => __p.play(i), i); await wait(200); await cards(); await wait(100);
    const plan = await p.evaluate(() => {
      const G = __p.G(), F = G.F, ok = __p.solvableRoutes(F, __p.allowFor(__p.G().lv));
      if (!ok.length) return null;
      const rt = ok.sort((a, b) => a.filter(x => x.gl).length - b.filter(x => x.gl).length || a.length - b.length)[0];
      const st = __p.truthStart(F), { steps } = __p.solveAll(F, st, true, __p.allowFor(__p.G().lv));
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
      const todo = await p.evaluate(sec => { const G = __p.G(), F = G.F, st = __p.truthStart(F); Object.keys(G.sol).forEach(k => st.set(k, G.sol[k].v)); const { steps } = __p.solveAll(F, st, true, __p.allowFor(__p.G().lv)); return __p.neededSteps(steps, [sec]).map(s => ({ key: s.key, k: s.k, v: F.sec[s.key].m })); }, sec);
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
      const F = __p.build(L, 0), rts = __p.solvableRoutes(F, __p.allowFor(i)); if (!rts.length || !rts[0].some(x => x.gl)) return;
      const tags = Object.keys(F.pink).map(k => F.sec[k].m);
      const eyeWins = !L.honest && rts.some(rt => rt.filter(x => x.gl).every(x => { const S = F.sec[x.sec]; return 5 * Math.round(S.sweep * 180 / Math.PI / 5) === S.m; }));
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

  // ---- 4. jamais coincé devant un trou : sans sauter, après 2 chutes, le jeu redit de sauter ----
  await p.evaluate(() => { __p.setAuto(false); __p.SAVE().seen.push("jump"); __p.play(0); document.querySelectorAll(".over").forEach(o => o.remove()); });
  await wait(400); await p.evaluate(() => document.querySelectorAll(".over").forEach(o => o.remove()));
  await p.evaluate(() => __p.ride()); let redit = false;
  for (let i = 0; i < 200 && !redit; i++) { await wait(50); redit = await p.evaluate(() => /SAUTE/.test((document.querySelector("#say") || {}).textContent || "") && __p.G().tripN >= 2); }
  if (!redit) P("sans sauter, le rider retombe dans le même trou sans qu'on lui redise de sauter");
  await p.evaluate(() => __p.title());
  } catch (e) { P("le test s'est arrêté : " + e.message.split("\n")[0]); }
  await b.close();
  fs.writeFileSync(path.join(out, `problemes-${size}.txt`), pb.join("\n"));
  if (pb.length) { console.log(pb.slice(0, 60).join("\n")); console.log(`180 : ${pb.length} PROBLÈME(S)`); process.exit(1); }
  console.log("180 : TOUT VA BIEN");
})();
