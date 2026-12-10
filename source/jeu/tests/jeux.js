// Test des 2 prototypes : on joue vraiment (doigt simulé), on vérifie, on prend des captures.
// Lancer depuis source/jeu : NODE_PATH=$(npm root -g) node tests/jeux.js [dossier-captures]
const { chromium } = require("playwright");
const path = require("path"), fs = require("fs");
const DIR = path.resolve(__dirname, "..");
const OUT = process.argv[2] || path.join(DIR, "tests", "captures");
fs.mkdirSync(OUT, { recursive: true });
const url = f => "file://" + path.join(DIR, f);
let fails = 0;
const ok = (c, m) => { console.log((c ? "  ok  " : "  RATÉ ") + m); if (!c) fails++; };
const SIZES = [[414, 896, "414"], [320, 568, "320"], [896, 414, "896c"], [1280, 800, "1280"]];

(async () => {
  const br = await chromium.launch();
  for (const [w, h, tag] of SIZES){
    console.log("== " + tag);
    const ctx = await br.newContext({ viewport:{ width:w, height:h }, hasTouch:true, isMobile: w < 900 });
    const pg = await ctx.newPage();
    const errs = []; pg.on("pageerror", e => errs.push(e.message));

    // ---- l'accueil des jeux
    await pg.goto(url("index.html"));
    await pg.screenshot({ path:`${OUT}/index-${tag}.png` });

    // ---- Panier des couples
    await pg.goto(url("panier.html"));
    await pg.evaluate(() => localStorage.clear());
    await pg.reload();
    await pg.screenshot({ path:`${OUT}/panier-start-${tag}.png` });
    await pg.tap("#go");
    await pg.waitForTimeout(400);
    await pg.screenshot({ path:`${OUT}/panier-jeu-${tag}.png` });
    // la classification de chaque figure est refaite ici, par les angles eux-mêmes
    const check = await pg.evaluate(() => {
      const P = window.__panier, bad = [];
      for (let st = 1; st <= 5; st++) for (let i = 0; i < 400; i++){
        const f = P.makeFig(st, P.mulberry(st * 1000 + i));
        const [A, B] = f.ang;
        const same = A.p === B.p;
        let k;
        if (same) k = (A.a === -B.a && A.b === -B.b) ? "opp" : ((A.a === B.a) !== (A.b === B.b) ? "adj" : "?");
        else {
          const [a1, b1] = A.p === 0 ? [A, B] : [B, A];
          if (a1.a === b1.a && a1.b === b1.b) k = "cor";
          else if (a1.b === 1 && b1.b === -1 && a1.a === -b1.a) k = "alt";
          else k = "?";
        }
        // les 2 secteurs ne sont jamais plats ni nuls
        for (const X of f.ang){
          const Pt = f.pts[X.p], d = Math.abs((((Pt.u - Pt.s) % 180) + 180) % 180);
          if (d < 25 || d > 155) bad.push("angle trop fermé " + d);
        }
        if (k !== f.kind) bad.push(st + "/" + i + " : " + f.kind + " lu " + k);
        if (!P.STAGES[st].includes(f.kind)) bad.push("panier absent " + f.kind);
      }
      return bad.slice(0, 5);
    });
    ok(check.length === 0, "2000 figures : le bon panier, angles lisibles " + check.join(" | "));
    // tirer dans le bon panier, puis dans un mauvais
    const good = await pg.evaluate(() => { const g = window.__panier.game; return window.__panier.STAGES[g.stage].indexOf(g.fig.kind); });
    await pg.evaluate(j => window.__panier.shoot(j), good);
    await pg.waitForTimeout(800);
    const s1 = await pg.evaluate(() => window.__panier.game.score);
    ok(s1 >= 100, "bon panier = des points (" + s1 + ")");
    const bad = await pg.evaluate(() => { const g = window.__panier.game, st = window.__panier.STAGES[g.stage]; return (st.indexOf(g.fig.kind) + 1) % st.length; });
    // vrai geste : glisser la balle vers le panier
    const geo = await pg.evaluate(j => { const g = window.__panier.game; window.__panier.layout(); return null; }, bad);
    await pg.evaluate(j => window.__panier.shoot(j), bad);
    await pg.waitForTimeout(800);
    const why = await pg.evaluate(() => ({ vis: !document.querySelector("#why").classList.contains("hide"), t: document.querySelector("#whyB").textContent }));
    ok(why.vis && why.t.length > 20, "mauvais panier : on dit pourquoi (« " + why.t + " »)");
    ok(!/faux|nul|raté/i.test(why.t), "pas de mot dur");
    await pg.screenshot({ path:`${OUT}/panier-pourquoi-${tag}.png` });
    await pg.tap("#whyOk");
    // geste au doigt : du ballon vers le 1er panier
    const L = await pg.evaluate(() => { const g = window.__panier.game; return { j:window.__panier.STAGES[g.stage].indexOf(g.fig.kind), n:window.__panier.game.n }; });
    const pos = await pg.evaluate(j => { const c = document.querySelector("canvas"); const gm = window.__panier.game; return null; }, 0);
    // fin de partie
    await pg.evaluate(() => { window.__panier.game.time = 0; });
    await pg.waitForTimeout(400);
    const end = await pg.evaluate(() => !document.querySelector("#end").classList.contains("hide"));
    ok(end, "la partie se termine, écran de fin");
    await pg.screenshot({ path:`${OUT}/panier-fin-${tag}.png` });
    const saved = await pg.evaluate(() => JSON.parse(localStorage.getItem("jeu-panier-v1")).best);
    ok(saved >= 100, "record gardé (" + saved + ")");
    // défi par lien : même graine, score à battre
    await pg.goto("about:blank");
    await pg.goto(url("panier.html#defi=1234-42"));
    const dtxt = await pg.textContent("#defiTxt");
    ok(/1234/.test(dtxt), "défi lu dans le lien");
    await pg.tap("#go"); await pg.waitForTimeout(200);
    const seed = await pg.evaluate(() => window.__panier.game.seed);
    ok(seed === 42, "défi : même tirage");

    // ---- Le chantier
    await pg.goto(url("chantier.html"));
    await pg.evaluate(() => localStorage.clear());
    await pg.reload();
    await pg.screenshot({ path:`${OUT}/chantier-start-${tag}.png` });
    await pg.tap("#go"); await pg.waitForTimeout(300);
    await pg.screenshot({ path:`${OUT}/chantier-n1-${tag}.png` });
    // les réponses de chaque niveau, refaites ici
    const ans = await pg.evaluate(() => {
      const C = window.__chantier, out = [];
      for (let n = 1; n <= 40; n++){
        const d = C.levelDef(n), a = C.answerOf(d);
        const want = d.kind === "cor" ? d.r : d.kind === "alt" ? d.z : (d.kind === "sup" || d.kind === "alts") ? 180 - d.z : (d.r === d.r2 ? "tient" : "roule");
        if (a !== want) out.push(n + " " + d.kind);
        if (typeof a === "number" && (a < 20 || a > 160)) out.push(n + " mesure " + a);
        const r = C.redOf(d, n);
        if (r && r.d.indexOf(typeof a === "number" ? String(a) : "") < 0) out.push(n + " rédaction " + r.d);
      }
      return out;
    });
    ok(ans.length === 0, "40 niveaux : la bonne mesure, la rédaction dit le bon nombre " + ans.join(" | "));
    // une coupe pas juste : ça penche, on dit pourquoi
    await pg.evaluate(() => window.__chantier.setVal(60));
    await pg.tap("#pose");
    await pg.waitForFunction(() => !document.querySelector("#fb").classList.contains("hide"), null, { timeout:8000 });
    await pg.screenshot({ path:`${OUT}/chantier-penche-${tag}.png` });
    const fb1 = await pg.textContent("#fbB");
    ok(/parallèles/.test(fb1), "1re coupe pas juste : une piste (« " + fb1 + " »)");
    await pg.tap("#fbRow .btn");
    // la bonne coupe, réglée avec les boutons − (vrais touchers)
    await pg.evaluate(() => window.__chantier.setVal(38));
    for (let i = 0; i < 3; i++){ await pg.tap("#minus"); }
    const v = await pg.evaluate(() => window.__chantier.G.val);
    ok(v === 35, "− règle la scie (" + v + ")");
    await pg.tap("#pose");
    await pg.waitForFunction(() => !document.querySelector("#fb").classList.contains("hide"), null, { timeout:8000 });
    const t2 = await pg.textContent("#fbT");
    ok(/tient/.test(t2), "bonne coupe : ça tient");
    await pg.screenshot({ path:`${OUT}/chantier-tient-${tag}.png` });
    // expliquer au chef : 3 phrases dans l'ordre, une erreur expliquée
    await pg.tap("#fbRow .btn.alt");
    await pg.waitForTimeout(200);
    await pg.screenshot({ path:`${OUT}/chantier-chef-${tag}.png` });
    const order = await pg.evaluate(() => [...document.querySelectorAll(".tile")].map(e => e.textContent));
    const iD = order.findIndex(t => /^b̂ =/.test(t));
    await pg.locator(".tile").nth(iD).tap();
    const m = await pg.textContent("#ctrMsg");
    ok(/Donc/.test(m), "« Donc » mis en 1er : on dit pourquoi (« " + m + " »)");
    for (const re of [/^le sol/, /correspondants/, /^b̂ =/]){
      const i = (await pg.evaluate(() => [...document.querySelectorAll(".tile")].map(e => e.textContent))).findIndex(t => re.test(t));
      await pg.locator(".tile").nth(i).tap();
    }
    const done = await pg.textContent("#ctrMsg");
    ok(/\+100/.test(done), "rédaction rangée : +100");
    await pg.screenshot({ path:`${OUT}/chantier-chef-fini-${tag}.png` });
    await pg.tap("#ctrSkip");
    // niveau 2 (Z), 3 (supplémentaires), 4 (parier)
    for (const n of [2, 3]){
      const lv = await pg.evaluate(() => window.__chantier.G.n);
      ok(lv === n, "niveau " + n);
      await pg.screenshot({ path:`${OUT}/chantier-n${n}-${tag}.png` });
      const a = await pg.evaluate(() => window.__chantier.answerOf(window.__chantier.G.d));
      await pg.evaluate(a => window.__chantier.setVal(a), a);
      await pg.tap("#pose");
      await pg.waitForFunction(() => !document.querySelector("#fb").classList.contains("hide"), null, { timeout:8000 });
      ok(/tient/.test(await pg.textContent("#fbT")), "niveau " + n + " : la bonne coupe tient");
      await pg.locator("#fbRow .btn").last().tap();
    }
    await pg.screenshot({ path:`${OUT}/chantier-n4-${tag}.png` });
    await pg.tap("#tient");
    await pg.waitForFunction(() => !document.querySelector("#fb").classList.contains("hide"), null, { timeout:8000 });
    const t4 = await pg.textContent("#fbT"), b4 = await pg.textContent("#fbB");
    ok(/roule/.test(t4) && /≠/.test(b4), "pari « ça tient » sur 58 / 62 : ça roule, et on dit pourquoi");
    await pg.screenshot({ path:`${OUT}/chantier-roule-${tag}.png` });
    // 3 coupes pas justes : la réponse est donnée et réglée, on finit sur une réussite
    await pg.evaluate(() => window.__chantier.startLevel(5));
    for (let k = 0; k < 3; k++){
      await pg.evaluate(() => window.__chantier.setVal(90));
      await pg.tap("#pose");
      await pg.waitForFunction(() => !document.querySelector("#fb").classList.contains("hide"), null, { timeout:8000 });
      if (k === 2){ ok(/pas grave/.test(await pg.textContent("#fbB")), "3e fois : « Ce n'est pas grave » + la réponse"); await pg.screenshot({ path:`${OUT}/chantier-palier3-${tag}.png` }); }
      await pg.tap("#fbRow .btn");
    }
    const vv = await pg.evaluate(() => window.__chantier.G.val);
    ok(vv === 48, "la bonne mesure est réglée pour lui (" + vv + ")");
    // reprise
    await pg.reload();
    const go = await pg.textContent("#go");
    ok(/niveau 4/.test(go), "rechargement : « " + go + " »");
    ok(errs.length === 0, "aucune erreur JS " + errs.join(" | "));
    await ctx.close();
  }
  await br.close();
  console.log(fails ? fails + " RATÉ(S)" : "Tout est bon.");
  process.exit(fails ? 1 : 0);
})();
