// Le morceau de 2 minutes (8.0, jeu180-roue.html) : un robot le joue en entier, se trompe exprès là où l'erreur doit dire
// pourquoi, et photographie chaque moment. Il vérifie : aucune erreur JS, textes de 16 px au moins et dans l'écran,
// l'étirement ne change pas le virage, la peinture sèche (Ligne 2 et 3), la somme ne se fait plus seule (Ligne 3),
// le pourquoi des erreurs (tag recopié, vue qui ment, trop court), le tricheur (viser à l'œil) tombe au Glitch et à la Ligne 2.
// Usage : node pour-tous/tests/roue.js <dossier> [414|320|896couche] [vite]   → « ROUE : TOUT VA BIEN »
const { chromium } = require("playwright");
const path = require("path"), fs = require("fs");
const [out, size = "414", vite] = process.argv.slice(2);
const VP = { "414": [414, 896], "320": [320, 568], "896couche": [896, 414] }[size];
fs.mkdirSync(out, { recursive: true });
const PB = [];
const pb = s => { PB.push(s); console.log("PROBLÈME : " + s); };
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] }, deviceScaleFactor: 2 });
  p.on("pageerror", e => pb("erreur JS : " + e.message));
  const url = "file:///" + path.resolve(__dirname, "..", "jeu180-roue.html").replace(/\\/g, "/") + (vite ? "?vite" : "");
  await p.goto(url, { waitUntil: "domcontentloaded" });
  await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForTimeout(600);
  let n = 0;
  const shot = async (nm) => {
    n++; const f = `${String(n).padStart(2, "0")}-${nm}.png`; await p.screenshot({ path: path.join(out, f) });
    const T = await p.evaluate(() => __g.api.texts());
    for (const t of T) {
      if (t.size < 15.5) pb(`${f} : « ${t.s} » fait ${t.size.toFixed(1)} px`);
      if (t.x < -1 || t.y < -1 || t.x + t.w > VP[0] + 1 || t.y + t.h > VP[1] + 1) pb(`${f} : « ${t.s} » sort de l'écran`);
    }
    for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], c = T[j]; if (a.x < c.x + c.w - 2 && a.x + a.w - 2 > c.x && a.y < c.y + c.h - 2 && a.y + a.h - 2 > c.y) pb(`${f} : « ${a.s} » et « ${c.s} » l'un sur l'autre`); }
  };
  const g = (f, a) => p.evaluate(f, a);
  const waitPh = async (phs, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const ph = await g(() => __g.ph); if (phs.includes(ph)) return ph; await p.waitForTimeout(60); } throw new Error("attente " + phs + " : bloqué en " + await g(() => __g.ph) + " au niveau " + await g(() => __g.lv)); };
  const W = vite ? 0.3 : 1;
  await shot("titre");
  await p.mouse.click(VP[0] / 2, VP[1] / 2);
  // tourner (et tirer) la flèche : depuis la poignée jusqu'au virage voulu, à la distance voulue
  // la caméra se pose (elle glisse un instant à chaque arrêt) : on vise ensuite, comme un joueur qui attend que ça ne bouge plus
  const settle = async () => { for (let i = 0; i < 60; i++) { const d = await g(() => Math.hypot(__g.pan[0] - __g.panT[0], __g.pan[1] - __g.panT[1])); if (d < 0.5) return; await p.waitForTimeout(50); } };
  const drag = async (th, r, mid) => {
    await settle();
    const k = await g(() => __g.api.knob()), c = await g(() => __g.api.dialC());
    const tgt = await g(([th, r]) => { const c = __g.dialC; const pt = __g.api.dialPoint(th); const v = [pt[0] - c[0], pt[1] - c[1]], l = Math.hypot(...v); const rr = r || l; return [c[0] + v[0] / l * rr, c[1] + v[1] / l * rr]; }, [th, r]);
    await p.mouse.move(k[0], k[1]); await p.mouse.down();
    const N = 14; for (let i = 1; i <= N; i++) { await p.mouse.move(k[0] + (tgt[0] - k[0]) * i / N, k[1] + (tgt[1] - k[1]) * i / N); await p.waitForTimeout(25); }
    if (mid) await shot(mid);
    await p.mouse.up();
  };
  const tagRead = async () => { const i = await g(() => { const t = __g.L.tags.findIndex(t => __g.node && Math.hypot(t.n[0] - __g.node[0], t.n[1] - __g.node[1]) < 1); return t >= 0 && !__g.paint.includes(__g.L.tags[t]) ? t : -1; }); if (i < 0) return false; const q = await g(i => __g.api.tagPoint(i), i); await p.mouse.click(q[0], q[1]); return true; };
  let lvSeen = -1, stopNo = 0;
  for (let guard = 0; guard < 60; guard++) {
    const ph = await waitPh(["stop", "map"], 40000);
    if (ph === "map") { await p.waitForTimeout(900); await shot("fin-carte"); break; }
    const lv = await g(() => __g.lv), nm = await g(() => __g.L.name.replace(/ /g, "")), q = await g(() => __g.L.q);
    if (lv !== lvSeen) { lvSeen = lv; stopNo = 0; } stopNo++;
    const tag = `n${lv + 1}-${nm}-c${stopNo}`;
    await p.waitForTimeout(300 * W); await shot(tag + "-arrivee");
    const want = await g(() => __g.api.want());
    const gap = await g(() => __g.api.gapNeed());
    const read = await tagRead();
    if (read) {
      await p.waitForTimeout(700 * W); await shot(tag + "-peinture-mouvement");
      await p.waitForTimeout(900 * W); await shot(tag + "-regle");
      const dry = await g(() => !!__g.L.dry);
      if (dry) { await p.waitForTimeout(2600 * W); await shot(tag + "-seche"); }
    }
    // les erreurs exprès (une par niveau qui doit dire pourquoi)
    const errs = await g(() => __g.errs[Object.keys(__g.errs)[0]] || 0);
    if (gap > 0 && errs === 0) {                                   // le Toit qui s'étire : la bonne direction, trop court
      await drag(want, null, tag + "-tourne"); await waitPh(["stop"]); await p.waitForTimeout(500 * W); await shot(tag + "-trop-court");
      const th = await g(() => __g.th); if (th !== want) pb(`${tag} : après « trop court », la flèche devait garder ${want}, elle dit ${th}`);
      await p.waitForTimeout(1600 * W); await shot(tag + "-main-tire");
      await drag(want, gap + 14, tag + "-tire");
      const thAfter = await g(() => __g.anim ? __g.anim.th : null); if (thAfter !== want) pb(`${tag} : en tirant, le virage a changé (${thAfter})`);
      await p.waitForTimeout(1100 * W); await shot(tag + "-toujours");
      continue;
    }
    if (lv === 6 && errs === 0) {                                  // Ligne 1 : il recopie le tag (le raccourci qui ment)
      const v = await g(() => __g.paint[0].v); await drag(want > 0 ? v : -v, null);
      await waitPh(["stop"]); await p.waitForTimeout(400 * W); await shot(tag + "-recopie-ecart");
      await p.waitForTimeout(1700 * W); await shot(tag + "-recopie-pourquoi");
      const why = await g(() => __g.miss && __g.miss.why); if (!why || !/DERRIÈRE/.test(why)) pb(`${tag} : le pourquoi du tag recopié manque (${why})`);
      await p.waitForTimeout(2600 * W); await shot(tag + "-recopie-aide");
      await drag(want, null, tag + "-glisse"); continue;
    }
    if ((lv === 5 || lv === 7) && errs === 0 && stopNo === 1) {   // le Glitch et la Ligne 2 : le tricheur vise à l'œil
      const eye = await g(() => __g.api.eye()); if (eye === want) pb(`${tag} : l'œil donne la réponse (${eye})`);
      await drag(eye, null); await waitPh(["stop"]); await p.waitForTimeout(400 * W); await shot(tag + "-oeil-ecart");
      await p.waitForTimeout(1700 * W); await shot(tag + "-oeil-pourquoi");
      const why = await g(() => __g.miss && __g.miss.why); if (!why || !/VUE MENT/.test(why)) pb(`${tag} : le pourquoi de la vue manque (${why})`);
      await drag(want, null); continue;
    }
    if (lv === 8 && stopNo === 1) {                                // Ligne 3 : la somme ne se fait plus seule, la flèche ne devient pas verte
      await p.mouse.move(0, 0);
      const k = await g(() => __g.api.knob()), tgt = await g(w => __g.api.dialPoint(w), want);
      await p.mouse.move(k[0], k[1]); await p.mouse.down(); for (let i = 1; i <= 14; i++) { await p.mouse.move(k[0] + (tgt[0] - k[0]) * i / 14, k[1] + (tgt[1] - k[1]) * i / 14); await p.waitForTimeout(25); }
      await shot(tag + "-sans-aide");
      const help = await g(() => __g.helpTxt + " | " + __g.helpOk); if (!/\?/.test(help) || /true/.test(help)) pb(`${tag} : la somme se fait encore seule (${help})`);
      await p.mouse.up(); continue;
    }
    if (q === 0 && stopNo === 1 && lv <= 2) await drag(want, null, tag + "-glisse");
    else await drag(want, null);
  }
  await b.close();
  console.log(PB.length ? `ROUE : ${PB.length} PROBLÈME(S)` : "ROUE : TOUT VA BIEN");
  process.exit(PB.length ? 1 : 0);
})().catch(e => { console.log("ARRÊT : " + e.message); process.exit(2); });
