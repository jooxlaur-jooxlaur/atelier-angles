// Test de l'essai « Angleshot » v4 (arene.html) : un débutant apprend en jouant (Bolt, l'aide qui s'adapte, la barre de 180).
// cd source/jeu && node arene/build.mjs && NODE_PATH=$(npm root -g) node tests/arene.js [dossier-captures]
// 1. les maths de chaque niveau, refaites à partir des droites (pas du code du jeu) ;
// 2. on ne peut pas réussir sans comprendre : recopier, toujours « 180 − », alterner → jamais un chapitre ;
// 3. chaque niveau se joue au doigt ; 4. bulles de 6 mots au plus ; rien ne se chevauche ; tout est à l'écran ;
// 7. l'aide suit l'élève (raison d'abord, geste montré, elle s'en va) ; 8. Bolt se trompe, l'élève le corrige ; 9. la preuve pose la pièce exactement.
const { chromium } = require("playwright");
const path = require("path");
const SHOT = process.argv[2];
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("ÉCHEC :", m); } };
const CODES = ["1a", "1b", "2a", "2x", "2g", "3a", "3x", "3g", "4a", "4b", "4x", "4g"];
const MOVE = { "1a": [0, 0], "1b": [0, 1], "2a": [1, 0], "3a": [2, 0], "4a": [3, 0], "4b": [3, 1] };
const AT = { ...MOVE, "2x": [1, 1], "2g": [1, 2], "3x": [2, 1], "3g": [2, 2], "4x": [3, 2], "4g": [3, 3] };
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const open = async (w, h) => {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.errs = []; p.on("pageerror", e => p.errs.push(e.message));
    await p.goto("file://" + path.resolve(__dirname, "../arene.html"));
    await p.waitForSelector('body[data-ready="1"]', { timeout: 60000 });
    await p.evaluate(() => { window.__fast = 1; window.__speed = .12; __a.reset();
      window.__bubs = new Set(); new MutationObserver(() => __bubs.add(document.querySelector("#bubT").textContent)).observe(document.querySelector("#bubT"), { childList: true, characterData: true, subtree: true }); });
    return p;
  };

  /* ---------- 1. les maths ---------- */
  {
    const p = await open(414, 896);
    const r = await p.evaluate(CODES => {
      const err = [], n360 = a => ((a % 360) + 360) % 360, same = (a, b) => Math.abs(((n360(a) - n360(b) + 540) % 360) - 180) < 1e-6;
      const kinds = { "3g": { copy: 0, supp: 0 }, "4g": { copy: 0, supp: 0 } }, rel = {}, bolt = { n: 0, wrong: 0 };
      const dirOf = a => ({ x: Math.cos(a * Math.PI / 180), z: -Math.sin(a * Math.PI / 180) });
      for (const code of CODES) for (let seed = 1; seed <= 200; seed++) {
        const L = __a.mkLevel(code, seed), F = L.F, h = L.hole, id = code + "/" + seed;
        if (JSON.stringify(__a.mkLevel(code, seed).hole) !== JSON.stringify(h)) err.push(id + " : la même graine ne redonne pas la même figure");
        // les rayons au croisement du « ? » : la droite (d) ou (d') et le tir
        const C = F.C[h.c], rail = F.lines[h.c];
        if (Math.hypot(rail.p.x - C.x, rail.p.z - C.z) > 1e-9) err.push(id + " : le croisement n'est pas sur sa droite");
        const d0 = { x: C.x - F.C[0].x, z: C.z - F.C[0].z };
        if (Math.abs(d0.x * F.u.z - d0.z * F.u.x) > 1e-6) err.push(id + " : le tir ne passe pas par le croisement");
        const sh = Math.atan2(-F.u.z, F.u.x) * 180 / Math.PI, rays = [rail.a, rail.a + 180, sh, sh + 180];
        const isRail = a => same(a, rail.a) || same(a, rail.a + 180), isShot = a => same(a, sh) || same(a, sh + 180);
        const e1 = h.a1, e2 = h.a1 + h.s;
        if (!rays.some(a => same(a, e1)) || !rays.some(a => same(a, e2))) err.push(id + " : un bord du « ? » n'est pas sur une droite");
        if (isRail(e1) === isRail(e2)) err.push(id + " : le « ? » n'est pas entre la droite et le tir");
        if (!(h.s > 0 && h.s < 180) || L.ans !== h.s || L.ans !== Math.round(L.ans)) err.push(id + " : réponse " + L.ans + " ≠ « ? » " + h.s);
        // la mesure du « ? » refaite avec les directions des 2 droites
        const da = Math.abs(((sh - rail.a) % 180 + 180) % 180), m = [da, 180 - da];
        if (!m.some(v => Math.abs(v - h.s) < 1e-6)) err.push(id + " : le « ? » ne mesure pas l'angle des droites");
        // la porte : tournée de la réponse, elle est dans la direction du tir
        const g = dirOf(L.gate.rest + L.gate.sign * L.ans);
        if (Math.abs(g.x * F.u.z - g.z * F.u.x) > 1e-6) err.push(id + " : la porte tournée de la réponse ne suit pas le tir");
        if (!isRail(L.gate.rest)) err.push(id + " : la porte n'est pas posée sur la droite");
        if (L.ch === 1) {
          const good = L.pieces.filter(q => q.s === L.ans);
          if (good.length !== 1) err.push(id + " : pas une seule bonne pièce");
          if (L.pieces.some(q => q.val !== q.s)) err.push(id + " : le nombre écrit n'est pas la taille de la pièce");
          if (code === "1b" && !L.pieces.some(q => q.r > good[0].r && q.s < good[0].s)) err.push(id + " : 1b sans le piège « plus long = plus grand »");
          continue;
        }
        // la pièce orange : un angle de la figure, à son croisement
        const K = L.pieces[0], kc = F.C.findIndex(c => Math.hypot(c.x - K.v.x, c.z - K.v.z) < 1e-9);
        if (kc < 0) err.push(id + " : la pièce n'est pas sur un croisement");
        if (K.val !== K.s) err.push(id + " : le nombre écrit n'est pas la taille de la pièce");
        const kr = F.lines[kc] || rail;
        if (![kr.a, kr.a + 180, sh, sh + 180].some(a => same(a, K.a1))) err.push(id + " : la pièce n'est pas sur la figure");
        if (F.C.length === 2 && !same(F.lines[0].a, F.lines[1].a)) err.push(id + " : rails pas parallèles");
        // la relation, d'après le cours : même place, face à face, ou côte à côte (même droite = angle plat)
        let r;
        if (same(K.a1, h.a1)) r = kc === h.c ? "même angle" : "correspondants";
        else if (same(K.a1, h.a1 + 180)) r = kc === h.c ? "opposés par le sommet" : "alternes";
        else if (same(K.a1 + K.s, h.a1) || same(h.a1 + h.s, K.a1)) r = kc === h.c ? "adjacents supplémentaires" : "côte à côte, autre croisement";
        else err.push(id + " : relation inconnue");
        rel[r] = (rel[r] || 0) + 1;
        const eq = ["correspondants", "opposés par le sommet", "alternes"].includes(r);
        if (r === "même angle") err.push(id + " : le « ? » est la pièce elle-même");
        if (eq && K.val !== L.ans) err.push(id + " : " + r + " mais " + K.val + " ≠ " + L.ans);
        if (!eq && K.val + L.ans !== 180) err.push(id + " : " + r + " mais " + K.val + " + " + L.ans + " ≠ 180");
        if (eq !== ["opp", "corr", "opp2"].includes(L.case)) err.push(id + " : le cas " + L.case + " ne va pas avec " + r);
        // la preuve montrée = ce qui est vrai
        const ks = L.proof.map(s => s.k);
        if (ks.includes("slide") !== (kc !== h.c)) err.push(id + " : glisser montré à tort");
        if (ks.includes("turn") !== same(K.a1, h.a1 + 180)) err.push(id + " : demi-tour montré à tort");
        if (ks.includes("fan") !== !eq) err.push(id + " : ligne droite montrée à tort");
        if (kinds[code]) kinds[code][eq ? "copy" : "supp"]++;
        if (L.kind !== "move" && (L.ans < 55 || L.ans > 125)) err.push(id + " : « ? » de " + L.ans + "° (55 à 125 voulu : on ne devine pas à l'œil)");
        if (L.kind === "bolt") { // Bolt : son calcul est vrai calculé, son erreur est une vraie erreur d'élève (recopier / 180 − à tort)
          const B = L.bolt; bolt.n++; if (B.wrong) bolt.wrong++;
          if (B.v !== __a.calc(B.e)) err.push(id + " : Bolt annonce " + B.v + " pour " + B.e);
          if (B.wrong !== (B.v !== L.ans)) err.push(id + " : Bolt « se trompe » mal noté");
          if (![K.val, 180 - K.val].includes(B.v)) err.push(id + " : l'erreur de Bolt n'est ni recopier ni 180 −");
        }
      }
      // la sorte ne dépend pas de ce qui s'est passé avant
      const a = __a.mkLevel("4g", 9).case; __a.ST.hist = ["copy", "copy", "copy"]; const b = __a.mkLevel("4g", 9).case; __a.ST.hist = [];
      if (a !== b) err.push("la sorte du niveau dépend de l'historique (on pourrait la deviner)");
      return { err, kinds, rel, bolt };
    }, CODES);
    r.err.slice(0, 12).forEach(e => ok(false, e)); ok(!r.err.length, r.err.length + " erreurs de maths");
    for (const [c, k] of Object.entries(r.kinds)) ok(k.copy > 70 && k.supp > 70, c + " : sortes mal réparties " + JSON.stringify(k));
    ok(["correspondants", "opposés par le sommet", "alternes", "adjacents supplémentaires", "côte à côte, autre croisement"].every(k => r.rel[k] > 20), "une relation du cours manque " + JSON.stringify(r.rel));
    ok(JSON.stringify(await p.evaluate(() => ["180−118", "(180-40)-90", "62"].map(__a.calc))) === "[62,50,62]", "calculette");
    ok(r.bolt.wrong > r.bolt.n * .55 && r.bolt.wrong < r.bolt.n * .8, "Bolt se trompe trop ou pas assez souvent " + JSON.stringify(r.bolt));
    console.log("1. maths :", JSON.stringify(r.rel), JSON.stringify(r.kinds), "Bolt", JSON.stringify(r.bolt));
    await p.close();
  }

  /* ---------- 2. sans comprendre, on ne finit pas un chapitre ---------- */
  {
    const p = await open(414, 896);
    const play = async (ch, strat, n) => {
      await p.evaluate(c => __a.start(c, c + 0, 3), ch);
      let best = 0, run = 0, fini = 0, i = 0;
      for (; i < n; i++) {
        await p.waitForFunction(() => __a.L && __a.L.kind === "guess" && !__a.busy && (__a.canType() || /m-why/.test(document.querySelector("#panel").className)), null, { timeout: 30000 });
        // l'aide demande la raison d'abord : chaque stratégie donne la sienne (sans regarder la figure)
        if (await p.evaluate(() => /m-why/.test(document.querySelector("#panel").className))) {
          await p.evaluate(s => __a.why(s === "copie" ? "copy" : s === "180" ? "supp" : s === "alterne" ? (__a.ST.g % 2 ? "copy" : "supp") : ({ opp: "copy", corr: "copy", opp2: "copy" })[__a.L.case] || "supp"), strat);
          await p.waitForFunction(() => __a.canType() && !__a.busy, null, { timeout: 30000 });
        }
        const v = await p.evaluate(s => { const L = __a.L, k = L.pieces[0].val; return s === "copie" ? k : s === "180" ? 180 - k : s === "alterne" ? (__a.ST.g % 2 ? k : 180 - k) : L.ans; }, strat);
        await p.evaluate(v => { __a.setExpr(String(v)); __a.fire(); }, v);
        await p.waitForSelector("#res.on", { timeout: 30000 });
        const won = /PARFAIT/.test(await p.textContent("#res h1")); run = won ? run + 1 : 0; best = Math.max(best, run);
        await p.click("#next"); await p.waitForTimeout(150);
        if (await p.evaluate(() => /FINI/.test(document.querySelector("#res.on h1")?.textContent || ""))) { fini = 1; break; }
      }
      return { best, fini, i: i + 1 };
    };
    for (const ch of [2, 3]) {
      for (const s of ["copie", "180", "alterne"]) { const r = await play(ch, s, 14); ok(!r.fini, `chapitre ${ch + 1} fini en jouant « ${s} » sans regarder`); console.log(`2. chapitre ${ch + 1}, « ${s} » : meilleure série ${r.best}, fini ${r.fini}`); }
      const r = await play(ch, "juste", 30); ok(r.fini, `chapitre ${ch + 1} pas fini en répondant juste (${r.i} tirs)`); console.log(`2. chapitre ${ch + 1}, juste : fini en ${r.i} tirs`);
    }
    ok(!p.errs.length, "erreurs JS : " + p.errs.join(" | "));
    await p.close();
  }

  /* ---------- 3 à 6. au doigt, sur 3 écrans ---------- */
  for (const [w, h] of [[414, 896], [320, 568], [896, 414]]) {
    const p = await open(w, h);
    const drag = async (a, c) => { await p.mouse.move(a.x, a.y); await p.mouse.down(); for (let i = 1; i <= 14; i++) await p.mouse.move(a.x + (c.x - a.x) * i / 14, a.y + (c.y - a.y) * i / 14); await p.mouse.up(); };
    const look = async (tag) => { // tout à l'écran, rien sous la bulle ni le clavier, étiquettes séparées
      const v = await p.evaluate(() => {
        const R = e => e && e.getBoundingClientRect(), vis = e => { const r = R(e); return r && r.width > 0 && getComputedStyle(e).opacity !== "0" && getComputedStyle(e).visibility !== "hidden" && !e.closest(".off"); };
        const pts = [...__a.L.pieces.map(q => __a.screenOf(__a.pieceCenter(q))), __a.holeCenter()];
        const bub = vis(document.querySelector("#bub")) ? R(document.querySelector("#bub")) : null;
        const pan = document.body.classList.contains("guess") ? R(document.querySelector("#panel")) : null;
        const lb = [...document.querySelectorAll(".lb")].filter(vis).map(R);
        const inR = (p, r) => r && p.x > r.left && p.x < r.right && p.y > r.top && p.y < r.bottom;
        let over = 0; for (let i = 0; i < lb.length; i++) for (let j = i + 1; j < lb.length; j++) { const a = lb[i], b = lb[j]; if (a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2) over++; }
        return { out: pts.filter(q => q.x < 0 || q.x > innerWidth || q.y < 50 || q.y > innerHeight || inR(q, bub) || inR(q, pan)).length, over, lbUnder: lb.filter(r => inR({ x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 }, bub) || inR({ x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 }, pan)).length };
      });
      const cut = await p.evaluate(() => { const t = document.querySelector("#bubT"); return t.scrollWidth > t.clientWidth + 1 || t.getBoundingClientRect().height > 50; });
      ok(!cut, `${w} ${tag} : bulle coupée ou de plus de 2 lignes`);
      ok(!v.out, `${w} ${tag} : une pièce ou le « ? » hors de vue`); ok(!v.over, `${w} ${tag} : ${v.over} étiquettes l'une sur l'autre`); ok(!v.lbUnder, `${w} ${tag} : un nombre sous la bulle ou le clavier`);
    };
    for (const code of CODES) for (const seed of [1, 2, 3]) {
      const [ch, li] = AT[code];
      await p.evaluate(([c, l, s]) => __a.start(c, l, s), [ch, li, seed]); await p.waitForTimeout(250);
      await look(code + "/" + seed);
      if (SHOT && seed === 1) await p.screenshot({ path: path.join(SHOT, `arene-${w}-${code}.png`) });
      if (!MOVE[code] || seed > 1) continue;
      // 3. le jouer au doigt
      const L = await p.evaluate(() => ({ n: __a.L.pieces.length, ans: __a.L.ans, s: __a.L.pieces.map(q => q.s), c: __a.L.hole.c }));
      const at = i => p.evaluate(i => __a.screenOf(__a.pieceCenter(__a.L.pieces[i])), i);
      const to = i => p.evaluate(i => { const q = __a.L.pieces[i], h = __a.L.hole; return __a.screenOf(__a.pieceCenter({ ...q, v: h.v, a1: q.fan ? q.a1 : h.a1 })); }, i);
      if (code === "1b") { const wrong = L.s.findIndex(s => s !== L.ans); await drag(await at(wrong), await to(wrong)); await p.waitForTimeout(600); ok(/ouverture/.test(await p.evaluate(() => __a.bubble())), w + " 1b : la longue pièce n'est pas refusée"); await p.waitForFunction(() => !__a.busy); }
      if (code === "3a") { const c = await at(0); await p.mouse.click(c.x, c.y); }
      else if (code === "4a" || code === "4b") { const c = await at(0); const d = await p.evaluate(() => __a.screenOf(__a.pieceCenter({ ...__a.L.pieces[0], v: __a.L.F.C[1] }))); await drag(c, d); }
      else { const i = code === "1b" ? L.s.indexOf(L.ans) : code === "2a" ? 1 : 0; await drag(await at(i), await to(i)); }
      if (code === "4b") {
        await p.waitForFunction(() => /Redresse/.test(__a.bubble()), null, { timeout: 8000 }).catch(() => ok(false, w + " 4b : rails pas parallèles non dits"));
        const hp = await p.evaluate(() => __a.handlePos()), goal = await p.evaluate(() => { const F = __a.L.F, c = F.C[1], d = { x: Math.cos(F.rho * Math.PI / 180), z: -Math.sin(F.rho * Math.PI / 180) }; const v = c.clone(); v.x += d.x * 5.5; v.z += d.z * 5.5; v.y += .5; return __a.screenOf(v); });
        await drag(hp, goal);
      }
      await p.waitForSelector("#res.on", { timeout: 20000 }).catch(() => {});
      ok(/PARFAIT/.test(await p.textContent("#res h1").catch(() => "")), `${w} ${code} : pas réussi au doigt`);
      if (code === "2a") { // pourquoi 180 − : la barre (180 = la pièce + le « ? »), puis on avance jusqu'à 180
        const t = await p.evaluate(() => ({ run: document.querySelector(".barm .run")?.textContent || "", q: document.querySelector(".barm .q.in")?.textContent || "", ch: [...document.querySelectorAll("#chips .chip")].map(c => c.textContent), k: __a.L.pieces[0].val, a: __a.L.ans }));
        const hops = t.run.split("→").map(x => +x.trim());
        ok(hops[0] === t.k && hops[hops.length - 1] === 180 && hops.every((x, i) => !i || x > hops[i - 1]), `${w} 2a : « on avance » faux : ${t.run}`);
        const sum = t.q.split("=")[0].split("+").reduce((a, x) => a + +x, 0);
        ok(sum === t.a && sum === 180 - t.k, `${w} 2a : les sauts ne font pas le « ? » : ${t.q} (${t.a})`);
        ok(t.ch.some(c => c.replace(/\s/g, "") === `180−${t.k}=${t.a}`), `${w} 2a : « 180 − ${t.k} = ${t.a} » pas écrit (${t.ch.join(" | ")})`);
      }
      if (code === "3a") { await p.click("#again"); await p.waitForSelector("#res.on", { timeout: 20000 }); ok(true, ""); }
    }
    // 4. bulles courtes
    const bubs = await p.evaluate(() => [...__bubs].filter(Boolean));
    for (const t of bubs) ok(t.replace(/[«»?!.]/g, " ").trim().split(/\s+/).length <= 6, `bulle de plus de 6 mots : « ${t} »`);
    // 6. le chapitre et les mots restent au rechargement
    await p.evaluate(() => { __a.ST.ch = 2; __a.ST.words = ["angle", "plat"]; localStorage.setItem("angleshot-v3", JSON.stringify(__a.ST)); });
    await p.reload(); await p.waitForSelector('body[data-ready="1"]', { timeout: 60000 });
    ok(await p.evaluate(() => __a.ST.ch === 2 && __a.ST.words.length === 2), w + " : rechargement perd le chapitre ou le carnet");
    ok(!p.errs.length, w + " : erreurs JS : " + p.errs.join(" | "));
    console.log(`3-6. ${w} × ${h} : joué au doigt, ${bubs.length} bulles relues`);
    await p.close();
  }
  /* ---------- 7. l'aide suit l'élève ; 8. Bolt ; 9. la preuve pose la pièce exactement ---------- */
  for (const [w, h] of [[414, 896], [320, 568]]) {
    const p = await open(w, h);
    const panel = () => p.evaluate(() => document.querySelector("#panel").className);
    const seedOf = (code, f) => p.evaluate(([code, f]) => { for (let s = 1; s < 300; s++) if (new Function("L", "return " + f)(__a.mkLevel(code, s))) return s; return 0; }, [code, f]);
    // un raté : l'aide monte d'un cran, la carte le dit, la série n'avance pas
    let s = await seedOf("3g", "L.case === 'vois'");
    await p.evaluate(s => __a.start(2, 2, s, 0), s); await p.waitForFunction(() => __a.canType());
    await p.evaluate(() => { __a.setExpr(String(__a.L.pieces[0].val)); __a.fire(); }); await p.waitForSelector("#res.on", { timeout: 30000 });
    ok(/coup de pouce/.test(await p.textContent("#resbox")), w + " : après un raté, la carte ne dit pas l'aide qui vient");
    ok(await p.evaluate(() => __a.ST.help === 1), w + " : l'aide ne monte pas après un raté");
    await p.click("#next"); await p.waitForTimeout(300);
    ok(/m-why/.test(await panel()), w + " : aide 1 sans la question « pourquoi »");
    // la bonne raison : elle s'écrit, la calculette commence « 180 − » si c'est la ligne droite
    const kind = await p.evaluate(() => ({ opp: "copy", corr: "copy", opp2: "copy" })[__a.L.case] || "supp");
    await p.evaluate(k => __a.why(k), kind); await p.waitForFunction(() => __a.canType() && !__a.busy);
    ok((await p.textContent("#expr")) === (kind === "supp" ? "180−" : ""), w + " : la calculette ne commence pas le calcul (" + await p.textContent("#expr") + ")");
    await p.evaluate(() => { __a.setExpr(__a.bubble() && (document.querySelector("#expr").textContent + __a.L.pieces[0].val)); __a.fire(); }); await p.waitForSelector("#res.on", { timeout: 30000 });
    const t1 = await p.textContent("#resbox");
    ok(/RÉUSSI/.test(t1) && /coup de pouce/.test(t1), w + " : réussi avec l'aide, mais pas dit : " + t1.slice(0, 60));
    ok(await p.evaluate(() => __a.ST.help === 0 && __a.ST.hist.length === 0), w + " : une réussite aidée compte dans la série, ou l'aide ne s'en va pas");
    // la mauvaise raison (ou 2 ratés) : le jeu montre le geste, puis l'élève tape ; un seul nombre par pièce
    s = await seedOf("3g", "L.case === 'vois'");
    await p.evaluate(s => __a.start(2, 2, s, 1), s); await p.waitForTimeout(300);
    await p.evaluate(() => __a.why("copy")); await p.waitForFunction(() => /geste/.test(__a.bubble()));
    await p.waitForFunction(() => __a.canType() && !__a.busy, null, { timeout: 30000 }); await p.waitForTimeout(200);
    const d = await p.evaluate(() => { const k = __a.L.pieces[0].val, vis = e => e.getBoundingClientRect().width > 0 && getComputedStyle(e).display !== "none";
      return { n: [...document.querySelectorAll(".lb")].filter(e => vis(e) && e.textContent === k + "°").length, ch: [...document.querySelectorAll("#chips > *")].map(e => e.textContent), e: document.querySelector("#expr").textContent, k }; });
    ok(d.n === 1, `${w} : après la démonstration, ${d.n} étiquettes « ${d.k}° » (une seule voulue)`);
    ok(d.e === "180−" && d.ch.length === 1 && /180−\s*\d+\s*=\s*\?/.test(d.ch[0].replace(/\s/g, "")), w + " : après la démonstration : " + JSON.stringify(d));
    if (SHOT) await p.screenshot({ path: path.join(SHOT, `arene-${w}-aide2.png`) });
    // 8. Bolt : il se trompe → l'élève le dit, Bolt tire (ricochet), l'élève corrige ; Bolt a raison → carte « Bien vu »
    s = await seedOf("3x", "L.bolt.wrong");
    await p.evaluate(s => __a.start(2, 1, s, 0), s); await p.waitForFunction(() => !__a.busy);
    ok(/m-judge/.test(await panel()) && (await p.textContent("#expr")) === await p.evaluate(() => __a.L.bolt.e), w + " : Bolt ne montre pas son calcul");
    if (SHOT) await p.screenshot({ path: path.join(SHOT, `arene-${w}-bolt.png`) });
    ok(!(await p.evaluate(() => __a.canType())), w + " : on peut taper avant d'avoir jugé Bolt");
    await p.evaluate(() => __a.judge(false)); await p.waitForFunction(() => __a.L.typing && !__a.busy, null, { timeout: 30000 });
    ok(/Bolt/.test(await p.evaluate(() => __a.bubble())) && await p.evaluate(() => [...document.querySelectorAll("#chips s")].some(e => e.textContent.replace(/\s/g, "") === __a.L.bolt.e)), w + " : la correction ne rappelle pas le calcul de Bolt");
    await p.evaluate(() => { __a.setExpr(String(__a.L.ans)); __a.fire(); }); await p.waitForSelector("#res.on", { timeout: 30000 });
    ok(/Bolt a compris/.test(await p.textContent("#resbox")) && await p.evaluate(() => __a.ST.li === 2), w + " : Bolt corrigé mais le niveau n'avance pas");
    s = await seedOf("2x", "!L.bolt.wrong");
    await p.evaluate(s => __a.start(1, 1, s, 0), s); await p.waitForFunction(() => !__a.busy);
    await p.evaluate(() => __a.judge(true)); await p.waitForSelector("#res.on", { timeout: 30000 });
    ok(/BIEN VU/.test(await p.textContent("#res h1")) && await p.evaluate(() => __a.ST.li === 2), w + " : Bolt avait raison, carte ou niveau faux");
    // 9. la preuve pose la copie exactement sur le « ? » (même sommet, même côté, à plat) ; aucune étiquette en double
    if (w === 414) for (const code of ["1a", "1b", "3a", "3g", "4a", "4g", "4x"]) for (const sd of [1, 2, 3, 4, 5, 6]) {
      const [ch, li] = AT[code];
      await p.evaluate(([c, l, s]) => __a.start(c, l, s, 0), [ch, li, sd]); await p.waitForFunction(() => !__a.busy);
      const r = await p.evaluate(() => __a.proofCheck());
      if (r.fan) continue;
      ok(r.d < .01 && r.a < .5 && Math.abs(r.s) < .5 && r.y < .06, `${code}/${sd} : la copie finit à côté du « ? » ${JSON.stringify(r)}`);
    }
    ok(!p.errs.length, w + " : erreurs JS : " + p.errs.join(" | "));
    console.log(`7-9. ${w} : aide, Bolt, pièces posées`);
    await p.close();
  }
  await b.close();
  console.log(bad ? `${bad} échec(s)` : "arene : tout est juste");
  process.exit(bad ? 1 : 0);
})();
