// Le robot joueur : il joue un quartier comme un joueur, par l'écran, et photographie chaque moment.
// Il passe par la carte et le quartier, règle les aiguillages en regardant la route, touche le ? du rail voulu,
// colle le sticker, et quand le jeu dit « il lui faut ce coin », il trouve d'abord ce coin-là. Dans la 3e ville (le piège),
// il se trompe exprès une fois. Il rejoue la 2e ville pour voir son fantôme.
// Usage : node pour-tous/tests/joueur.js pour-tous/jeu180.html <dossier> [quartier 0 à 6]. Les captures se regardent une par une.
const { chromium } = require("playwright"); const path = require("path"), fs = require("fs");
const out = process.argv[3], QI = +(process.argv[4] || 0); fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME }); const p = await (await b.newContext({ viewport: { width: 414, height: 860 } })).newPage();
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto("file:///" + path.resolve(process.argv[2]).replace(/\\/g, "/") + "?vite");
  const w = ms => new Promise(r => setTimeout(r, ms)); let n = 0;
  const cap = async k => { await w(350); await p.screenshot({ path: path.join(out, String(++n).padStart(2, "0") + "-" + k + ".png") }); };
  const cards = async () => { for (let i = 0; i < 8; i++) { if (await p.$("#dk")) { await cap("carte"); await p.click("#dk"); await w(150); } else break; } };
  const tapK = async k => { await p.evaluate(k => { if (!document.querySelector(`[data-k="${k}"]`)) __p.spawn(k); document.querySelector(`[data-k="${k}"]`).dispatchEvent(new MouseEvent("click", { bubbles: true })); }, k); await w(80); };
  const rideEnd = async () => {
    if (await p.$("#kp")) { await cap("garder"); await p.click("#kp"); await w(150); }
    await p.click("#gb"); await w(250); await cap("roule"); let saidJ = false;
    for (let i = 0; i < 400; i++) { await w(50); const r = await p.evaluate(() => ({ ph: __p.G().ph, say: (document.querySelector("#say") || {}).textContent || "" })); if (r.ph !== "ride") break; if (!saidJ && /TROU/.test(r.say)) { saidJ = true; await cap("trou"); await p.mouse.click(200, 400); await p.evaluate(() => __p.setAuto(true)); } }
    await w(500);
  };
  const honest = async () => {
    for (let n = 0; n < 12; n++) {
      const nx = await p.evaluate(() => { const F = __p.G().F, R = __p.planRoute(), rts = __p.solvableRoutes(F, __p.allowFor(__p.G().lv));
        const miss = rt => R.steps.filter(st => !rt.some(x => x.k === st.k && x.rout.key === (st.rout && st.rout.key))).length;
        const rt = rts.sort((a, b) => miss(a) - miss(b))[0]; if (!rt) return null;
        const bad = R.steps.find(st => !rt.some(x => x.k === st.k && x.rout.key === (st.rout && st.rout.key)) && (!st.gl || st.rout)); return bad ? bad.k : null; });
      if (!nx) return; await p.evaluate(k => document.querySelector(`[data-sw="${k}"]`).dispatchEvent(new MouseEvent("click", { bubbles: true })), nx); await w(60);
    }
  };
  const solveAt = async (wrong, fix) => {
    for (let g = 0; g < 8; g++) {
      await honest();
      const st = await p.evaluate(fix => { const G = __p.G(), F = G.F, R = __p.planRoute();
        const chainFor = k => { const kn = __p.truthStart(F); Object.keys(G.sol).forEach(x => { if (G.sol[x].v === F.sec[x].m) kn.set(x, G.sol[x].v); }); const { steps } = __p.solveAll(F, kn, true, __p.allowFor(G.lv)); return __p.neededSteps(steps, [k]).map(s => ({ key: s.key, k: s.k, v: F.sec[s.key].m })); };
        // le jeu demande un angle précis (démasquer un tag violet) : celui-là d'abord
        if (G.open && !(G.sol[G.open] && G.sol[G.open].v === F.sec[G.open].m) && chainFor(G.open).length) return { k: G.open, chain: chainFor(G.open) };
        // une mesure fausse posée plus tôt (au piège) : la refaire
        const bad = fix && Object.keys(G.sol).find(k => G.sol[k].v !== F.sec[k].m && chainFor(k).length); if (bad) return { k: bad, chain: chainFor(bad) };
        if (R.end !== "glitch") return null;
        const rts = __p.solvableRoutes(F, __p.allowFor(__p.G().lv)); const want = rts.map(rt => rt.find(x => x.k === R.pend.k)).find(Boolean); if (!want) return { err: "aucune route juste par cet aiguillage" };
        const kn = __p.truthStart(F); Object.keys(G.sol).forEach(k => { if (G.sol[k].v === F.sec[k].m) kn.set(k, G.sol[k].v); });
        const { steps } = __p.solveAll(F, kn, true, __p.allowFor(__p.G().lv)); return { k: want.sec, chain: __p.neededSteps(steps, [want.sec]).map(s => ({ key: s.key, k: s.k, v: F.sec[s.key].m })) }; }, !!fix);
      if (!st) { await honest(); return; }
      if (st.err) { console.log("PROBLÈME : " + st.err); return; }
      await cap("brouille"); await tapK(st.k); await cap("stickers");
      for (const c of st.chain) {
        if (c.key !== st.k || !(await p.$(".stks"))) await tapK(c.key);
        await p.click(`.stk[data-s="${c.k}"]`); await w(100);
        if (!(await p.$(".keys")) && await p.$("#pr:not(.on)")) { await cap("il-manque"); await p.click("#pr"); await w(150); await cap("prolonge"); await tapK(c.key); await p.click(`.stk[data-s="${c.k}"]`); await w(100); }
        if (!(await p.$(".keys"))) { await cap("il-manque"); console.log("PROBLÈME : pas de clavier pour " + c.k); return; }
        await cap("clavier-" + c.k); const v = c.key === st.k && wrong ? wrong : c.v; if (c.key === st.k) wrong = 0;
        for (const d of String(v)) await p.click(`.keys button[data-n="${d}"]`); await p.click('.keys button[data-n="ok"]'); await w(100);
      }
    }
  };
  try {
    // les quartiers d'avant : déjà joués (comme un code de sauvegarde)
    await p.evaluate(qi => { const c = __p.Q.map((q, i) => i < qi ? q.lv.length : 0); __p.applyCode(c); __p.worldMap(); }, QI); await w(300); await cap("carte");
    if (QI > 0) await p.evaluate(() => __p.setAuto(true));
    await p.click(`.isl[data-q="${QI}"]`); await w(300); await cap("quartier");
    await p.click(".stop"); await w(300);
    const L = await p.evaluate(qi => __p.Q[qi].lv.length, QI);
    const TR = await p.evaluate(qi => { const i = __p.Q[qi].lv.findIndex(id => /^le piège/.test(__p.LV[id].what)); return i < 0 ? 2 : i; }, QI);
    for (let j = 0; j < L; j++) {
      await cards(); await cap("ville-" + j);
      // au piège : s'il y a un tag violet, il le croit, comme un joueur pressé : toute sa chaîne de stickers part du nombre violet
      const fake = j === TR && await p.evaluate(() => { const G = __p.G(), F = G.F, vk = Object.keys(F.vio)[0]; if (!vk) return null; const R = __p.planRoute();
        const code = __p.solvableRoutes(F, __p.allowFor(G.lv)).map(rt => rt.find(x => x.gl)).filter(Boolean).map(x => x.sec)[0]; if (!code) return null;
        const pinks = Object.keys(F.pink);
        for (const drop of [null, ...pinks]) { const st = __p.truthStart(F); if (drop) st.delete(drop); st.set(vk, F.vio[vk]);
          const { steps } = __p.solveAll(F, st, true, __p.allowFor(G.lv)); const ch = __p.neededSteps(steps, [code]);
          if (!ch.length || !ch.some(c => c.src.includes(vk))) continue;
          const val = new Map([...st]); const out = [];
          for (const c of ch) { const r = __p.rulesFor(F, F.sec[c.key]).rules.find(r => r.k === c.k && r.src.map(x => x.key).join() === c.src.join()); const v = r.calc(c.src.map(k => val.get(k))); val.set(c.key, v); out.push({ key: c.key, k: c.k, v }); }
          return out; }
        return null; });
      if (fake) { await honest(); for (const c of fake) { await tapK(c.key); await cap("croit-le-violet"); await p.click(`.stk[data-s="${c.k}"]`); await w(120); await cap("clavier-violet");
          if (await p.$(".keys")) { for (const d of String(c.v)) await p.click(`.keys button[data-n="${d}"]`); await p.click('.keys button[data-n="ok"]'); await w(100); } else console.log("PROBLÈME : pas de clavier pour " + c.k + " sur le violet"); } }
      // au piège sans tag violet : s'il a le F, il l'essaie d'abord (les rails ont l'air //)
      if (j === TR && !fake) { await honest(); const k0 = await p.evaluate(() => { const R = __p.planRoute(); return R.end === "glitch" ? __p.solvableRoutes(__p.G().F, __p.allowFor(__p.G().lv)).map(rt => rt.find(x => x.k === R.pend.k)).filter(Boolean).map(x => x.sec)[0] : null; });
        if (k0) { await tapK(k0); if (await p.$('.stk[data-s="f"]')) { await p.click('.stk[data-s="f"]'); await w(400); await cap("essaie-le-f"); } } }
      await solveAt(j === TR && !fake ? 7 : 0); await honest(); await cap("pret-" + j); await rideEnd();
      if (j === TR) { await cap("apres-chute"); await cards(); await cap("apres-chute-2"); await solveAt(0, true); await honest(); await cap("pret-bis"); await rideEnd(); }
      await cards();
      if (await p.$("#red .cards")) { await cap("preuve"); for (const k of [0, 1, 2]) { await p.click(`#red button[data-j="${k}"]`); await w(100); } await w(1000); }
      await cap("fin-" + j);
      if (j < L - 1) { await p.click("#nx"); await w(300); }
    }
    await p.click("#mp2"); await w(300); await cap("carte-apres");
    await p.evaluate(qi => __p.play(__p.Q[qi].lv[1]), QI); await w(300); await cards(); await solveAt(); await honest(); await p.click("#gb"); await w(150); await cap("fantome");
    for (let i = 0; i < 300; i++) { await w(50); if ((await p.evaluate(() => __p.G().ph)) !== "ride") break; } await w(500); await cap("fin-fantome");
    await p.evaluate(() => __p.spot()); await w(300); await cap("spot");
  } catch (e) { console.log("arrêt : " + e.message.split("\n")[0]); await cap("arret"); }
  console.log("erreurs :", errs.length ? errs.join("\n") : "aucune"); await b.close();
})();
