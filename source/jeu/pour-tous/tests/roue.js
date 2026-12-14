// Le jeu de la roue (9.0, jeu180-roue.html) : un robot le joue en entier (8 quartiers, les murs), se trompe exprès là où
// l'erreur doit dire pourquoi, et photographie chaque moment. Il vérifie : aucune erreur JS, textes de 16 px au moins, dans
// l'écran et jamais l'un sur l'autre ; l'étirement ne change pas le virage ; la somme ne se fait plus seule (Ligne 3) ;
// le pourquoi de chaque règle prise pour une autre ; l'œil ne donne jamais la réponse quand la vue ment ;
// la réponse donnée (4e essai) amène la revanche ; chaque mur se joue (un faux morceau dit pourquoi).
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
    n++; const f = `${String(n).padStart(3, "0")}-${nm}.png`; await p.screenshot({ path: path.join(out, f) });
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
  const settle = async () => { for (let i = 0; i < 60; i++) { const d = await g(() => Math.hypot(__g.pan[0] - __g.panT[0], __g.pan[1] - __g.panT[1])); if (d < 0.5) return; await p.waitForTimeout(50); } };
  // tourner (et tirer) la flèche : depuis la poignée jusqu'au virage voulu, à la distance voulue
  const drag = async (th, r, mid) => {
    await settle();
    const k = await g(() => __g.api.knob());
    const tgt = await g(([th, r]) => { const c = __g.dialC; const pt = __g.api.dialPoint(th); const v = [pt[0] - c[0], pt[1] - c[1]], l = Math.hypot(...v); const rr = r || l; return [c[0] + v[0] / l * rr, c[1] + v[1] / l * rr]; }, [th, r]);
    await p.mouse.move(k[0], k[1]); await p.mouse.down();
    const N = 14; for (let i = 1; i <= N; i++) { await p.mouse.move(k[0] + (tgt[0] - k[0]) * i / N, k[1] + (tgt[1] - k[1]) * i / N); await p.waitForTimeout(25); }
    if (mid) await shot(mid);
    await p.mouse.up();
  };
  // retourner un arc : sa poignée, un demi-tour autour du sommet
  const turn = async (idx, mid) => {
    const kn = (await g(() => __g.api.knobs())).find(k => k[2] === idx); if (!kn) { pb("pas de poignée pour l'arc " + idx); return; }
    const c = await g(() => __g.dialC), a0 = Math.atan2(kn[1] - c[1], kn[0] - c[0]), r = Math.hypot(kn[0] - c[0], kn[1] - c[1]);
    await p.mouse.move(kn[0], kn[1]); await p.mouse.down();
    for (let s = 1; s <= 14; s++) { await p.mouse.move(c[0] + Math.cos(a0 + Math.PI * s / 14) * r, c[1] + Math.sin(a0 + Math.PI * s / 14) * r); await p.waitForTimeout(25); if (s === 8 && mid) await shot(mid); }
    await p.mouse.up(); await p.waitForTimeout(500 * W);
  };
  const readTags = async () => { let k = 0; for (let t = 0; t < 4; t++) { const u = await g(() => __g.api.unread()); if (!u.length) break; const q = await g(i => __g.api.tagPoint(i), u[0]); await p.mouse.click(q[0], q[1]); await p.waitForTimeout(350 * W); k++; } return k; };
  const waitSlides = async () => { for (let i = 0; i < 80; i++) { if (!(await g(() => __g.api.pieces().some(p => p.sl)))) return; await p.waitForTimeout(60); } };
  const whyIs = async (re, tag, label) => { await waitPh(["stop"]); await p.waitForTimeout(400 * W); await shot(tag + "-" + label + "-ecart"); await p.waitForTimeout(1700 * W); await shot(tag + "-" + label + "-pourquoi"); const why = await g(() => __g.miss && __g.miss.why); if (!why || !re.test(why)) pb(`${tag} : le pourquoi (${label}) manque ou est faux (${why})`); await p.waitForTimeout(2800 * W); };
  const hitPt = async id => { const h = (await g(() => __g.api.hits())).find(h => h.id === id); return h && [h.x + h.w / 2, h.y + h.h / 2]; };
  let lvSeen = -1, stopNo = 0, revSeen = false, revWanted = false, walls = 0;
  for (let guard = 0; guard < 140; guard++) {
    const ph = await waitPh(["stop", "map", "wall"], 40000);
    if (ph === "map") { await p.waitForTimeout(900); await shot("fin-carte"); break; }
    if (ph === "wall") {   // le mur : un faux morceau d'abord (il doit dire pourquoi), puis les 3 bons
      walls++; const q = await g(() => __g.wall.q); await p.waitForTimeout(300 * W); await shot(`mur${q}-debut`);
      for (let st = 0; st < 3; st++) {
        const w = await g(() => __g.api.wall());
        if (st === 0) { const bad = [0, 1, 2].find(i => i !== w.right); const pt = await hitPt("wall:" + bad); await p.mouse.click(pt[0], pt[1]); await p.waitForTimeout(250); await shot(`mur${q}-faux`); if (await hitPt("wall:" + bad)) pb(`mur ${q} : le faux morceau ne s'est pas grisé`); }
        const pt = await hitPt("wall:" + w.right); await p.mouse.click(pt[0], pt[1]); await p.waitForTimeout(250);
        if (st === 1) await shot(`mur${q}-milieu`);
      }
      if (!(await g(() => __g.api.wall().done))) pb(`mur ${q} : pas fini après 3 bons morceaux`);
      await shot(`mur${q}-fin`);
      const go = await hitPt("wall:go"); await p.mouse.click(go[0], go[1]); for (let i = 0; i < 100 && (await g(() => __g.ph)) === "wall"; i++) await p.waitForTimeout(60);
      continue;
    }
    const lv = await g(() => __g.lv), id = await g(() => __g.L.id + (__g.L.rev ? "-rev" : "")), k = await g(() => __g.L.k);
    if (await g(() => !!__g.L.rev)) { revSeen = true; }
    if (lv + id !== lvSeen) { lvSeen = lv + id; stopNo = 0; } stopNo++;
    const tag = `n${String(lv + 1).padStart(2, "0")}-${id}-c${stopNo}`;
    await p.waitForTimeout(300 * W); await shot(tag + "-arrivee");
    const read = await readTags();
    if (read) {
      await waitSlides(); await p.waitForTimeout(700 * W); await shot(tag + "-peinture");
      if (await g(() => !!__g.L.dry)) { await p.waitForTimeout(2600 * W); await shot(tag + "-seche"); }
    }
    const tp = await g(() => __g.api.turnPick());
    if (tp >= 0) { await p.waitForTimeout(1200 * W); await shot(tag + "-a-retourner"); await turn(tp, tag + "-tourne"); await shot(tag + "-retourne"); if (await g(() => __g.api.turnPick()) >= 0) pb(`${tag} : l'arc retourné ne colle pas`); }
    const want = await g(() => __g.api.want()), gap = await g(() => __g.api.gapNeed());
    if (k && stopNo === 1) { const eye = await g(() => __g.api.eye()); if (eye === want) pb(`${tag} : l'œil donne la réponse (${eye})`); }
    const errs = await g(() => __g.errs[Object.keys(__g.errs)[0]] || 0);
    const v0 = await g(() => { const t = __g.L.tags.find(t => __g.node && Math.hypot(t.at[0] - __g.node[0], t.at[1] - __g.node[1]) < 1); return t ? t.v : 0; });
    const sg = Math.sign(want) || 1;
    if (gap > 0 && errs === 0) {                                   // le Toit qui s'étire : la bonne direction, trop court
      await drag(want, null, tag + "-tourne-fleche"); await waitPh(["stop"]); await p.waitForTimeout(500 * W); await shot(tag + "-trop-court");
      const th = await g(() => __g.th); if (th !== want) pb(`${tag} : après « trop court », la flèche devait garder ${want}, elle dit ${th}`);
      await p.waitForTimeout(1600 * W); await shot(tag + "-main-tire");
      await drag(want, gap + 14, tag + "-tire");
      const thAfter = await g(() => __g.anim ? __g.anim.th : null); if (thAfter !== want) pb(`${tag} : en tirant, le virage a changé (${thAfter})`);
      await p.waitForTimeout(1100 * W); await shot(tag + "-toujours");
      continue;
    }
    if (errs === 0 && stopNo === 1 && !id.endsWith("-rev")) {
      const wrong = { ligne1: [sg * v0, /DERRIÈRE/, "recopie"], coin1: [sg * v0, /DÉJÀ DANS LE COIN/, "recopie"], croix1: [sg * (180 - v0), /EN FACE/, "voisin"],
        part1: [sg * 40, /COLLE-LES/, "une-part"], jum1: [sg * (180 - v0), /MÊME PLACE/, "f"], tri1: [sg * 70, /COIN DU TRIANGLE/, "dedans"] }[id];
      if (wrong) { await drag(wrong[0], null); await whyIs(wrong[1], tag, wrong[2]); await drag(want, null, tag + "-juste"); continue; }
      if (id === "glitch" || id === "ligne2") { const eye = await g(() => __g.api.eye()); await drag(eye, null); await whyIs(/VUE MENT/, tag, "oeil"); await drag(want, null); continue; }
      if (id === "part2") {                                          // 4 chutes : la réponse est donnée, puis la revanche
        for (let i = 0; i < 4; i++) { await drag(sg * v0, null); await waitPh(["stop"]); await p.waitForTimeout(2200 * W); if (await g(() => __g.preset)) break; }
        await p.waitForTimeout(600 * W); await shot(tag + "-reponse-donnee");
        if (!(await g(() => __g.preset))) pb(`${tag} : la réponse n'est pas donnée après 4 chutes`);
        const kk = await g(() => __g.api.knob()); await p.mouse.click(kk[0], kk[1]); revWanted = true; continue;
      }
      if (id === "ligne3") {                                         // la somme ne se fait plus seule
        const kk = await g(() => __g.api.knob()), tgt = await g(w => __g.api.dialPoint(w), want);
        await p.mouse.move(kk[0], kk[1]); await p.mouse.down(); for (let i = 1; i <= 14; i++) { await p.mouse.move(kk[0] + (tgt[0] - kk[0]) * i / 14, kk[1] + (tgt[1] - kk[1]) * i / 14); await p.waitForTimeout(25); }
        await shot(tag + "-sans-aide");
        const help = await g(() => __g.helpTxt + " | " + __g.helpOk); if (!/\?/.test(help) || /true/.test(help)) pb(`${tag} : la somme se fait encore seule (${help})`);
        await p.mouse.up(); continue;
      }
    }
    await drag(want, null, stopNo === 1 ? tag + "-vise" : null);
  }
  if (revWanted && !revSeen) pb("la revanche n'est pas venue après la réponse donnée");
  if (walls !== 6) pb(`murs joués : ${walls} (il en faut 6)`);
  await b.close();
  console.log(PB.length ? `ROUE : ${PB.length} PROBLÈME(S)` : "ROUE : TOUT VA BIEN");
  process.exit(PB.length ? 1 : 0);
})().catch(e => { console.log("ARRÊT : " + e.message); process.exit(2); });
