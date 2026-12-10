// Test de l'essai 3D (arene.html) : les règles du cahier des charges qu'il montre.
// cd source/jeu && NODE_PATH=$(npm root -g) node tests/arene.js   (après node arene/build.mjs)
const { chromium } = require("playwright");
const path = require("path");
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("ÉCHEC :", m); } };
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  for (const [w, h] of [[414, 896], [320, 568], [896, 414]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true });
    const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto("file://" + path.resolve(__dirname, "../arene.html"));
    await p.waitForSelector('body[data-ready="1"]', { timeout: 60000 });
    // 1. les niveaux : angle vrai 48 à 75, le croquis ment d'au moins 11°, le même numéro = le même niveau
    const lv = await p.evaluate(() => { const r = []; for (let n = 1; n < 400; n++) r.push(__arene.mkLevel(n)); return r; });
    ok(lv.every(L => L.t >= 48 && L.t <= 75 && Math.abs(L.dz) >= 11 && [1, 2, 3].includes(L.v)), "niveaux hors des règles");
    ok(JSON.stringify(await p.evaluate(() => __arene.mkLevel(57))) === JSON.stringify(lv[56]), "même numéro, autre niveau");
    // 2. la calculette
    const c = await p.evaluate(() => [__arene.calc("180−118"), __arene.calc("(180-40)-90"), __arene.calc("62")]);
    ok(c.join() === "62,50,62", "calcul faux " + c);
    // 1 bis. LES MATHS, refaites à partir de la figure dessinée (pas du code du jeu)
    const maths = await p.evaluate(() => {
      const err = [], n360 = a => ((a % 360) + 360) % 360, cnt = { 1: 0, 2: 0, 3: 0 };
      for (let n = 1; n <= 300; n++) {
        __arene.setLevel(n); const L = __arene.L, P = __arene.P; cnt[L.v]++;
        const ang = Math.atan2(-P.u.z, P.u.x) * 180 / Math.PI; // direction du tir, mesurée sur la scène
        const size = r => r[1] - r[0], g = size(P.gs);
        if (Math.abs(ang - L.t) > 1e-9) err.push(n + " : le tir ne fait pas t avec (d')");
        if (size(P.ps) !== L.t || P.ps[0] !== 0) err.push(n + " : l'angle « ? » n'est pas celui de la porte");
        // l'orange dessiné : sa taille = le nombre écrit ; et la relation dite dans la rédaction est vraie
        const lab = [...document.querySelectorAll(".lb.o")].map(e => e.textContent)[0];
        if (lab !== g + "°") err.push(n + " : orange écrit " + lab + ", dessiné " + g);
        const rel = L.v === 1 ? P.gs[0] === P.ps[0] && P.gs[1] === P.ps[1]                 // même place aux 2 croisements
          : L.v === 2 ? P.gs[0] === P.ps[1] && P.gs[1] === 180                              // collé à [0,t] en C1, sur la droite (d)
          : n360(P.gs[0]) === n360(P.ps[0] + 180) && n360(P.gs[1]) === n360(P.ps[1] + 180); // [0,t] tourné d'un demi-tour
        if (!rel) err.push(n + " : la relation de la rédaction (v" + L.v + ") est fausse sur la figure");
        // correspondants selon le cours : du même côté de la sécante, l'un entre les droites, l'autre dehors
        // (l'angle en C1 utilisé : l'orange si v = 1, sinon ĉ = [0, t] en C1 ; la porte : [0, t] en C2)
        const mid = (C, r) => { const m = (r[0] + r[1]) / 2 * Math.PI / 180; return { x: C.x + Math.cos(m), z: C.z - Math.sin(m) }; };
        const side = q => Math.sign(P.u.x * (q.z - P.C1.z) - P.u.z * (q.x - P.C1.x));
        const inside = q => q.z > -3 && q.z < 3;
        const qa = mid(P.C1, L.v === 1 ? P.gs : [0, L.t]), qb = mid(P.C2, P.ps);
        if (side(qa) !== side(qb) || inside(qa) === inside(qb)) err.push(n + " : les « correspondants » ne le sont pas d'après le cours");
        // chaque calcul écrit est juste, et la dernière ligne donne la réponse
        const R = __arene.redaction(), txt = R.steps.flatMap(s => s.lines.flatMap(l => [l[1], l[2]])).join(" ") + " " + R.alt;
        for (const m of txt.matchAll(/(\d+)° − (\d+)° = (\d+)°/g)) if (+m[1] - +m[2] !== +m[3]) err.push(n + " : calcul faux " + m[0]);
        for (const m of txt.matchAll(/ = (\d+)°(?! −)/g)) if (+m[1] !== L.t && +m[1] !== g) err.push(n + " : nombre étranger " + m[0]);
        const last = R.steps.at(-1).lines.at(-1)[2];
        if (!new RegExp("^b̂ = .*" + L.t + "°\\.$").test(last)) err.push(n + " : la conclusion n'est pas b̂ = " + L.t + " : " + last);
        // la règle est dite (brique qui manquait) et les mots du cours sont là
        const words = { 1: ["correspondants"], 2: ["supplémentaires", "correspondants"], 3: ["opposés par le sommet", "correspondants"] }[L.v];
        for (const w of words) if (!R.steps.some(s => s.lines.some(l => l[1].includes(w) && l[2].includes(w)))) err.push(n + " : il manque « " + w + " »");
        if (!R.steps.every(s => s.h && s.lines.some(l => /même mesure|180°/.test(l[1])))) err.push(n + " : la règle n'est pas dite");
        if (L.v > 1 && R.steps[1].lines[0][2] !== `(d) // (d') et ĉ = ${L.t}°.`) err.push(n + " : On sait que de l'étape 2 : " + R.steps[1].lines[0][2]);
        if (/lignes/.test(txt)) err.push(n + " : « lignes » au lieu de « droites »");
        // le croquis de correction montre chaque lettre dont parle la rédaction
        const svg = __arene.sketchSVG(true), has = l => svg.includes(`data-ang="${l}"`);
        if (!has("a") || !has("b") || has("c") !== (L.v !== 1)) err.push(n + " : lettres du croquis de correction");
        // pourquoi ce n'est pas encore juste : d'après le nombre tapé
        const W = v => __arene.whyMiss(v);
        if (L.v === 2 && !/recopié l'orange/.test(W(g))) err.push(n + " : orange recopié pas reconnu");
        if (L.v !== 2 && !/collé à la porte/.test(W(180 - L.t))) err.push(n + " : angle collé pas reconnu");
        if (!/Presque : 2°/.test(W(L.t + 2))) err.push(n + " : presque pas reconnu");
        if (!/croquis à l'œil/.test(W(L.t + L.dz))) err.push(n + " : croquis mesuré pas reconnu");
      }
      if (Object.values(cnt).some(c => c < 60)) err.push("variantes mal réparties " + JSON.stringify(cnt));
      return err;
    });
    ok(!maths.length, "maths : " + maths.slice(0, 5).join(" | ") + (maths.length > 5 ? " … (" + maths.length + ")" : ""));
    // 1 ter. le croquis : aucun texte sur un autre, rien hors du cadre (300 niveaux)
    const sk = await p.evaluate(() => {
      const bad = [], box = document.createElement("div"); box.style.cssText = "position:fixed;left:0;top:0;width:400px"; document.body.appendChild(box);
      for (let n = 1; n <= 300; n++) for (const mk of [false, true]) {
        __arene.setLevel(n); box.innerHTML = __arene.sketchSVG(mk);
        // un nombre dans son cadre, une lettre et son chapeau = un seul objet
        const svg = box.querySelector("svg"), bb = [...svg.querySelectorAll("[data-num], [data-ang], [data-stamp], text")].filter(e => e.matches("[data-num], [data-ang], [data-stamp]") || !e.closest("[data-num], [data-ang], [data-stamp]")).map(e => e.getBBox());
        for (let i = 0; i < bb.length; i++) {
          const a = bb[i]; if (a.x < 0 || a.y < 0 || a.x + a.width > 200 || a.y + a.height > 126) bad.push(n + " hors cadre");
          for (let j = i + 1; j < bb.length; j++) { const b = bb[j]; if (a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height) bad.push(n + (mk ? " correction" : " tir") + " : textes collés"); }
        }
      }
      box.remove(); return bad;
    });
    ok(!sk.length, "croquis : " + [...new Set(sk)].slice(0, 6).join(" | ") + " (" + sk.length + ")");
    // 1 quater. les étiquettes de la 3D ne se chevauchent pas (60 niveaux)
    const lb = await p.evaluate(async () => {
      const bad = [];
      for (let n = 1; n <= 60; n++) {
        __arene.setLevel(n); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const r = [...document.querySelectorAll(".lb")].map(e => e.getBoundingClientRect());
        for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const a = r[i], b = r[j]; if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) bad.push(n); }
      }
      return [...new Set(bad)];
    });
    ok(!lb.length, w + " : étiquettes 3D collées aux niveaux " + lb.join(", "));
    await p.evaluate(() => { localStorage.clear(); __arene.setLevel(12); });
    await p.click("#play");
    // tirer tout de suite = « prends le temps de regarder » (rien ne part)
    await p.evaluate(() => { __arene.setExpr("62"); __arene.fire(); });
    ok(/temps de regarder/.test(await p.textContent("#msg")) && !(await p.evaluate(() => __arene.sim)), "tir trop rapide accepté");
    await p.evaluate(() => __arene.setExpr(""));
    // 3. taper ne fait pas tourner la porte (pas de réglage à l'œil)
    for (const k of ["1", "8", "0", "−"]) await p.click(`[data-k="${k}"]`);
    await p.click("#sketch [data-num]");
    ok(await p.textContent("#eq") === "= 62", "le résultat du calcul ne s'affiche pas");
    ok(Math.abs(await p.evaluate(() => __arene.gate)) < .01, "la porte a bougé avant le tir");
    await p.evaluate(() => window.__fast = 1);
    await p.click("#fire");
    await p.waitForSelector("#res.on", { timeout: 40000 });
    ok(/PARFAIT/.test(await p.textContent("#res h1")), "180 − 118 n'a pas réussi");
    ok(/est parallèle à/.test(await p.textContent("#res")), "la rédaction n'est pas en phrases");
    await p.click("#tg"); ok(/\/\/ veut dire/.test(await p.textContent("#res")), "le code // n'est pas expliqué");
    await p.click("#next");
    // 4 bis. recharger ne redonne pas le niveau dont on a vu la réponse
    const lvAvant = await p.evaluate(() => __arene.level);
    await p.reload(); await p.waitForSelector('body[data-ready="1"]', { timeout: 60000 });
    ok(await p.evaluate(() => __arene.level) === lvAvant && lvAvant !== 12, "rechargé : le niveau 12 revient (réponse connue)");
    await p.click("#play"); await p.evaluate(() => window.__fast = 1);
    // 5. une mesure à 1° près ne passe pas, et le tir suivant a d'autres nombres
    const L1 = await p.evaluate(() => __arene.L);
    await p.evaluate(t => __arene.setExpr(String(t + 1)), L1.t);
    await p.click("#fire");
    await p.waitForSelector("#res.on", { timeout: 40000 });
    ok(/RICOCHET/.test(await p.textContent("#res h1")), "1° d'écart a réussi");
    ok(/Presque : 1°/.test(await p.textContent("#res .sub")), "le ricochet ne dit pas pourquoi");
    ok(await p.$$eval("#res [data-ang]", e => e.length) >= 2, "pas de croquis avec les lettres dans la correction");
    await p.click("#next");
    const L2 = await p.evaluate(() => __arene.L);
    ok(L2.n !== L1.n, "même niveau après un raté");
    // 6. rien ne dépasse de l'écran
    const over = await p.evaluate(() => [...document.querySelectorAll("#panel *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.bottom > innerHeight + 1); }).length);
    ok(over === 0, w + " : " + over + " éléments du panneau dépassent");
    ok(!errs.length, "erreurs : " + errs.join(" | "));
    await p.close();
  }
  await b.close();
  console.log(bad ? bad + " échec(s)" : "Tout est bon.");
  process.exit(bad ? 1 : 0);
})();
