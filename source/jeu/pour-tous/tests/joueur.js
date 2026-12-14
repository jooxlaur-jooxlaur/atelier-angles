// Le robot joueur : il joue le quartier 1 comme un joueur (règle les aiguillages en regardant la route, se trompe exprès à « la ville ment », rejoue pour voir son fantôme) et photographie chaque moment. Usage : node pour-tous/tests/joueur.js pour-tous/jeu180.html <dossier>. Les captures se regardent une par une.
const { chromium } = require("playwright"); const path = require("path"), fs = require("fs");
const out = process.argv[3]; fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME }); const p = await (await b.newContext({ viewport: { width: 414, height: 860 } })).newPage();
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto("file:///" + path.resolve(process.argv[2]).replace(/\\/g, "/") + "?vite");
  const w = ms => new Promise(r => setTimeout(r, ms)); let n = 0;
  const cap = async k => { await w(350); await p.screenshot({ path: path.join(out, String(++n).padStart(2, "0") + "-" + k + ".png") }); };
  const cards = async () => { for (let i = 0; i < 8; i++) { if (await p.$("#dk")) { await cap("carte"); await p.click("#dk"); await w(150); } else break; } };
  const rideEnd = async () => { await p.click("#gb"); await w(250); await cap("roule"); let saidJ = false; for (let i = 0; i < 400; i++) { await w(50); const r = await p.evaluate(() => ({ ph: __p.G().ph, say: (document.querySelector("#say") || {}).textContent || "" })); if (r.ph !== "ride") break; if (!saidJ && /TROU/.test(r.say)) { saidJ = true; await cap("trou"); await p.mouse.click(200, 400); await p.evaluate(() => __p.setAuto(true)); } } await w(500); };
  const honest = async () => { // régler les aiguillages honnêtes comme sur une route juste (le joueur regarde la couleur de la route)
    for (let n = 0; n < 12; n++) {
      const nx = await p.evaluate(() => { const F = __p.G().F, R = __p.planRoute(), rts = __p.solvableRoutes(F);
        // la route juste la plus proche de ce que le joueur a déjà réglé, puis son 1er aiguillage honnête différent
        const miss = rt => R.steps.filter(st => !rt.some(x => x.k === st.k && x.rout.key === (st.rout && st.rout.key))).length;
        const rt = rts.sort((a, b) => miss(a) - miss(b))[0]; if (!rt) return null;
        const bad = R.steps.find(st => !st.gl && !rt.some(x => x.k === st.k && x.rout.key === (st.rout && st.rout.key))); return bad ? bad.k : null; });
      if (!nx) return; await p.evaluate(k => document.querySelector(`[data-sw="${k}"]`).dispatchEvent(new MouseEvent("click", { bubbles: true })), nx); await w(60);
    }
  };
  const solveAt = async (wrong) => {
    for (let g = 0; g < 6; g++) {
      await honest();
      const st = await p.evaluate(() => { const G = __p.G(), F = G.F, R = __p.planRoute(); if (R.end !== "glitch") return null; const rts = __p.solvableRoutes(F); const want = rts.map(rt => rt.find(x => x.k === R.pend.k)).find(Boolean); return { k: want.sec, m: F.sec[want.sec].m }; });
      if (!st) { await honest(); return; }
      await cap("brouille"); await p.evaluate(k => document.querySelector(`[data-k="${k}"]`).dispatchEvent(new MouseEvent("click", { bubbles: true })), st.k); await cap("stickers");
      await p.click('.stk[data-s="ligne"]'); await w(100);
      if (!(await p.$(".keys"))) { await cap("il-manque"); return; }
      await cap("clavier"); const v = wrong || st.m; for (const c of String(v)) await p.click(`.keys button[data-n="${c}"]`); await p.click('.keys button[data-n="ok"]'); await w(100); wrong = 0;
    }
  };
  try {
    await p.click("#go"); await w(300); await cards(); await cap("ville");
    for (let k = 0; k < 20; k++) { const end = await p.evaluate(() => __p.planRoute().end); if (end === "spot") break; const sw = await p.$$("[data-sw]"); await sw[k % sw.length].click(); await w(80); if (k === 0) await cap("bascule"); }
    await cap("route-verte");
    await rideEnd(); await cap("fin0");
    await p.click("#nx"); await w(300); await cards(); await solveAt(); await cap("pret"); await rideEnd(); await cap("fin1");
    await p.click("#nx"); await w(300); await cards(); await solveAt(); await cap("pret"); await rideEnd(); await cap("fin4");
    await p.click("#nx"); await w(300); await cards(); await solveAt(90); await rideEnd(); await cards(); await cap("apres-chute");
    await solveAt(); await rideEnd(); await cap("fin5");
    await p.click("#nx"); await w(300); await cards(); await solveAt(); await cap("pret"); await rideEnd(); await cards(); await cap("preuve");
    for (const j of [0, 1, 2]) { await p.click(`#red button[data-j="${j}"]`); await w(100); } await w(1000); await cap("fin6");
    await p.click("#mp2"); await w(300); await cap("carte");
    await p.click('.isl[data-q="0"]'); await w(300); await cap("quartier");
    await p.evaluate(() => __p.play(1)); await w(300); await solveAt(); await p.click("#gb"); await w(120); await cap("fantome");
    for (let i = 0; i < 300; i++) { await w(50); if ((await p.evaluate(() => __p.G().ph)) !== "ride") break; } await w(500); await cap("fin-fantome");
    await p.evaluate(() => __p.spot()); await w(300); await cap("spot");
  } catch (e) { console.log("arrêt : " + e.message.split("\n")[0]); await cap("arret"); }
  console.log("erreurs :", errs.length ? errs.join("\n") : "aucune"); await b.close();
})();
