/* Le robot de « la course » 0.2 (les règles sont des clés) : il joue la 1re partie comme un débutant, puis une partie tirée au hasard.
   NODE_PATH=… node pour-tous/tests/course.js <dossier> [414|320|896couche|360|1280|568couche] [vite]
   Il vérifie : aucune erreur ; textes ≥ 16 px, dans l'écran, aucun sur un autre ni à moitié sous un bouton ; boutons ≥ 44 px ;
   le début : le rider attend, un cul-de-sac = chute et on repart ;
   « le tricheur » : à CHAQUE carrefour tordu, l'œil se trompe d'au moins 17° ; viser la sortie à l'œil fait tomber ;
   une règle = une clé : chute devant le passage, la découverte faite au doigt (le tout, puis la part), la clé gagnée ;
   chaque chute dit le bon pourquoi (la part taguée, l'autre règle, le nombre qui ne compte pas, le petit carré oublié) ;
   2e chute = la peinture et le calcul ; 3e = la réponse (jamais bloqué) et la règle revient ; la calculette ; − et + ;
   le journal de partie (?journal) ; répondre tôt = BOOST ; la fin : les cartes ; puis une nouvelle ville, différente, où les 2 règles reviennent mélangées. */
const { chromium } = require("playwright"); const path = require("path"), fs = require("fs");
const out = process.argv[2] || "captures-course", size = process.argv[3] || "414", vite = process.argv.includes("vite");
const VP = { "414": [414, 896], "320": [320, 568], "896couche": [896, 414], "360": [360, 640], "1280": [1280, 720], "568couche": [568, 320] }[size];
fs.mkdirSync(out, { recursive: true });
const file = process.env.FICHIER ? path.resolve(process.env.FICHIER) : path.resolve(__dirname, "..", "course-180.html");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] } });
  const errs = [], pbs = []; let n = 0;
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const URL0 = "file:///" + file.replace(/\\/g, "/") + "?seed=7" + (vite ? "&vite" : ""); await p.goto(URL0); await p.waitForTimeout(400);
  const st = () => p.evaluate(() => api.st());
  const look = async nm => {   // une photo, et ce qui se lit sur l'écran
    n++; await p.evaluate(() => { api.hold = true; }); await p.waitForTimeout(40); await p.screenshot({ path: `${out}/${String(n).padStart(2, "0")}-${nm}.png` });   // le jeu est figé le temps de la photo
    const r = await p.evaluate(([W, H]) => {
      const T = api.txt(), B = api.hits().filter(h => h.btn), o = { t: [], b: [], x: [] };
      T.forEach(t => { if (t.x < -1 || t.x + t.w > W + 1 || t.y < -1 || t.y + t.h > H + 1 || t.size < 15.9) o.t.push(t.s + " (" + Math.round(t.size) + " px)"); });
      api.hits().forEach(h => { if (h.w < 44 || h.h < 44 || h.x < -1 || h.y < -1 || h.x + h.w > W + 1 || h.y + h.h > H + 1) o.b.push(h.id + " " + Math.round(h.w) + "×" + Math.round(h.h)); });
      const cut = (a, c) => Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x) > 4 && Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y) > 4;
      for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) if (cut(T[i], T[j])) o.x.push(T[i].s + " / " + T[j].s);
      T.forEach(t => B.forEach(h => { const inside = t.x >= h.x - 1 && t.x + t.w <= h.x + h.w + 1 && t.y >= h.y - 1 && t.y + t.h <= h.y + h.h + 1; if (!inside && cut(t, h)) o.x.push(t.s + " / bouton " + h.id); }));
      api.hold = false; return o; }, VP);
    r.t.forEach(s => pbs.push(nm + " : texte hors écran ou trop petit : " + s)); r.b.forEach(s => pbs.push(nm + " : bouton trop petit ou hors écran : " + s)); r.x.forEach(s => pbs.push(nm + " : l'un sur l'autre : " + s));
  };
  const until = async (f, why, ms = 60000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await st(); if (f(s)) return s; await p.waitForTimeout(30); } throw new Error("bloqué : " + why + " " + JSON.stringify(await st()).slice(0, 500)); };
  const wt = ms => p.waitForTimeout(vite ? ms / 3 : ms);
  const drag = async (a, sd) => {   // amener le bras vers un rail, à l'œil, comme un joueur : il glisse en suivant l'écran qui bouge
    let [x, y] = await p.evaluate(([a, sd]) => api.rayXY(a, sd), [a, sd]); await p.mouse.move(x, y); await p.mouse.down();
    for (let k = 0; k < 4; k++) { await p.waitForTimeout(40); [x, y] = await p.evaluate(([a, sd]) => api.rayXY(a, sd), [a, sd]); await p.mouse.move(x, y); }
    await p.mouse.up();
  };
  const tap = async id => { const h = (await p.evaluate(() => api.hits())).find(h => h.id === id); if (!h) throw new Error("pas de bouton " + id); await p.mouse.click(h.x + h.w / 2, h.y + h.h / 2); };
  const type = async v => { await p.waitForTimeout(80); await p.keyboard.type(String(v), { delay: 30 }); };
  const waitBack = async why => { await until(s => s.mode === "wait" && !s.lock && s.seg === "leg", why); await wt(250); };
  const fall = async (v, re, nm) => {   // une mauvaise réponse : il tombe, et le jeu dit le bon pourquoi
    await waitBack("avant " + nm); const f0 = (await st()).jn.falls; await type(v); await p.keyboard.press("Enter");
    const s = await until(s => s.mode === "crash" || s.jn.falls > f0, "chute " + nm); if (s.mode === "crash") { await wt(300); await look(nm); }
    if (!re.test(s.why)) pbs.push(nm + " : le pourquoi attendu n'est pas dit (" + s.why + ")");
  };
  const PH = ["", "look1", "look2", "sweep", "whole", "tag", "find", "sum"];   // les étapes de la découverte, dans l'ordre (certaines passent toutes seules)
  const tricheur = jn => { if (Math.abs(jn.eye - jn.want) < 17) pbs.push("LE TRICHEUR : à l'œil " + jn.eye + "° pour " + jn.want + "° (" + jn.rule + ") : trop près"); };
  const key = async (jn, how) => {   // un passage qui demande une règle qu'on n'a pas : on tombe, puis on la découvre en la faisant
    await waitBack("avant la clé " + jn.key);
    if (how === "oeil") { await drag(jn.want, jn.rays.find(r => r.role === "exit").sd); const s = await st(); if (!s.choice || s.choice.th === jn.want) pbs.push("clé " + jn.key + " : à l'œil, le bras tombe juste (" + JSON.stringify(s.choice) + ")"); await look("cle-" + jn.key + "-a-l-oeil"); await tap("go"); }
    else { await type(how); await p.keyboard.press("Enter"); }
    let s = await until(s => s.mode === "crash" || PH.indexOf(s.jn.ph) >= 1, "chute devant la clé " + jn.key); if (s.mode === "crash") { await wt(300); await look("cle-" + jn.key + "-chute"); }
    if (!s.banWas) pbs.push("clé " + jn.key + " : pas de « TES YEUX MENTENT »");
    if (how !== "oeil" && !/PAS DE PETIT CARRÉ/.test(s.why)) pbs.push("clé " + jn.key + " : répondre comme au Coin ne dit pas « pas de petit carré » (" + s.why + ")");
    s = await until(s => PH.indexOf(s.jn.ph) >= PH.indexOf("look1"), "la découverte commence"); if (Math.abs(s.k) > 0.05) await until(s => Math.abs(s.k) < 0.02, "la ville se redresse");
    await wt(700); await look("cle-" + jn.key + "-regarde-1"); await until(s => PH.indexOf(s.jn.ph) >= PH.indexOf("look2"), "regarde 2"); await wt(700); await look("cle-" + jn.key + "-regarde-2");
    await until(s => PH.indexOf(s.jn.ph) >= PH.indexOf("sweep"), "balayer le tout"); await wt(900); await look("cle-" + jn.key + "-balaie");
    if ((await p.evaluate(() => api.hits())).some(h => h.id === "go")) pbs.push("clé " + jn.key + " : ROULE est là pendant la découverte");
    const sd = jn.rays[0].sd; await drag(jn.tot, sd); s = await until(s => PH.indexOf(s.jn.ph) >= PH.indexOf("whole"), "le tout"); await wt(500); await look("cle-" + jn.key + "-le-tout");
    await until(s => PH.indexOf(s.jn.ph) >= PH.indexOf("tag"), "le tag"); await wt(600); await look("cle-" + jn.key + "-le-tag");
    await until(s => PH.indexOf(s.jn.ph) >= PH.indexOf("find"), "l'autre part"); await wt(500); await drag(jn.want, sd); await until(s => PH.indexOf(s.jn.ph) >= PH.indexOf("sum"), "la somme"); await wt(500); await look("cle-" + jn.key + "-la-somme");
    await tap("go"); s = await until(s => s.leg > jn.leg, "la clé ouvre le passage"); await wt(300); await look("cle-" + jn.key + "-gagnee");
    if (!s.r.find(r => r.id === jn.key).key) pbs.push("clé " + jn.key + " : pas gagnée");
  };
  try {
    await look("titre"); await p.mouse.click(VP[0] / 2, VP[1] * 0.45); await wt(1100); await look("histoire");
    let boosts = 0, figN = 0, s;
    for (;;) {   // ---------- la 1re partie (écrite) ----------
      s = await until(s => s.ph === "end" || s.act === s.leg, "le carrefour suivant"); if (s.ph === "end") break;
      const jn = { ...s.jn, leg: s.leg }, ex = jn.rays.find(r => r.role === "exit"), dead = jn.rays.find(r => r.role === "dead"), jlen = (await p.evaluate(() => api.JL())).length;
      if (jn.kind === "eye") {
        if (s.leg === 0) { await until(s => s.mode === "wait", "le rider attend"); await wt(600); await look("debut-attend"); await drag(dead.a, dead.sd); await tap("go"); s = await until(s => s.mode === "crash" || s.jn.falls > 0, "cul-de-sac"); if (s.mode === "crash") { await wt(200); await look("debut-chute"); }
          if (!/CUL-DE-SAC/.test(s.why)) pbs.push("début : la chute ne dit pas « CUL-DE-SAC » (" + s.why + ")"); await waitBack("retour au carrefour"); await drag(ex.a, ex.sd); await look("debut-bras-pose"); await tap("go"); }
        else { await wt(150); await drag(ex.a, ex.sd); await tap("go"); }
      } else {
        figN++; tricheur(jn);
        if (jn.key) await key(jn, jn.key === "coin" ? "oeil" : 90 - jn.g[0]);
        else if (figN === 2) {   // (le Coin tordu, avec le calcul montré) : la part taguée, puis 2 autres chutes : la peinture, puis la réponse
          await waitBack("avant"); await look("coin-aide-calcul"); await fall(jn.g[0], /DÉJÀ TAGUÉE/, "chute-part-taguee");
          await fall(jn.want + 22, /./, "chute-2"); await waitBack("2e chute"); await look("aide-peinture"); if ((await st()).jn.aide !== 3) pbs.push("2e chute : pas de peinture");
          await fall(jn.want - 2, /PRESQUE/, "chute-presque"); await waitBack("3e chute"); await look("pas-grave"); s = await st();
          if (!s.jn.given || !/PAS GRAVE/.test(s.msg || "") || s.choice.th !== jn.want) pbs.push("3e chute : la réponse n'est pas donnée (" + s.msg + ")"); await tap("go");
        } else if (figN === 3) {   // la calculette
          await waitBack("avant la calculette"); await look("regle-affichee"); await tap("calc"); await wt(200); for (const k of [...String(jn.tot), "−", ...String(jn.g[0])]) await tap("k" + k); await look("calculette"); await tap("k="); await wt(150); await look("calculette-egal");
          await until(s => s.calc === null, "la calculette se ferme"); s = await st(); if (!s.choice || s.choice.th !== jn.want) pbs.push("calculette : le bras n'est pas réglé (" + JSON.stringify(s.choice) + ")"); await tap("go");
        } else if (figN === 5) {   // au doigt puis − et + (un nombre au degré près)
          await waitBack("avant − et +"); await drag(jn.want + 3, ex.sd); let g = 0; while (g++ < 200) { s = await st(); if (s.choice.th === jn.want) break; await tap(s.choice.th < jn.want ? "plus" : "minus"); } await look("moins-plus"); await tap("go");
        } else {
          if (jn.rule === "mix") { await fall(180 - jn.g[0], /N'OUBLIE PAS LE PETIT CARRÉ/, "chute-carre-oublie"); await waitBack("après"); }
          else if (jn.dis) { await wt(300); await look("nombre-qui-ne-sert-pas"); await fall(jn.tot - jn.g[0] - jn.dis, /NE COMPTE PAS/, "chute-nombre-inutile"); await waitBack("après"); }
          else if (jn.rule === "coin" && !jn.aide) { await fall(180 - jn.g[0], /C'EST UN COIN/, "chute-autre-regle"); await waitBack("après"); }
          if ((await st()).mode !== "wait") await wt(200);
          await type(jn.want); await look("f" + figN + "-" + jn.rule); await p.keyboard.press("Enter");   // tôt : BOOST
        }
      }
      s = await until(s => s.leg > jn.leg || s.ph === "end", "le carrefour " + (jn.leg + 1) + " passe"); await wt(250);
      const pas = (await p.evaluate(() => api.JL())).slice(jlen).find(e => e.what === "carrefour" && e.ok); if (pas && pas.boost) { boosts++; if (boosts === 1) await look("boost"); }
    }
    await wt(5200); await look("fin-1"); s = await st();
    const r1 = Object.fromEntries(s.r.map(r => [r.id, r]));
    if (!r1.coin.key || !r1.ligne.key) pbs.push("fin : les 2 clés ne sont pas gagnées");
    if (r1.coin.m < 1 || r1.ligne.m < 2) pbs.push("fin : la maîtrise n'a pas monté (" + r1.coin.m + ", " + r1.ligne.m + ")");
    if (!r1.coin.redo) pbs.push("fin : le Coin, raté 3 fois, ne revient pas plus vite");
    const t1 = await p.evaluate(() => api.track());
    await tap("again"); await wt(400); s = await st(); const t2 = await p.evaluate(() => api.track());
    if (s.first || s.ph !== "run") pbs.push("REJOUER ne lance pas une nouvelle ville");
    if (t1 === t2) pbs.push("la nouvelle ville est la même que la 1re");
    if (s.crew < 2) pbs.push("nouvelle partie : la bande n'est pas là (" + s.crew + ")");
    let seen = {}, tri = 0;
    for (;;) {   // ---------- une partie tirée au hasard : les règles reviennent, mélangées ----------
      s = await until(s => s.ph === "end" || s.act === s.leg, "le carrefour suivant (ville 2)"); if (s.ph === "end") break;
      const jn = { ...s.jn, leg: s.leg }, ex = jn.rays.find(r => r.role === "exit");
      if (jn.kind === "eye") { await wt(150); await drag(ex.a, ex.sd); await tap("go"); }
      else {
        tricheur(jn); seen[jn.rule] = (seen[jn.rule] || 0) + 1; if (jn.key) pbs.push("ville 2 : une clé à regagner");
        if (tri < 2) { tri++; await waitBack("le tricheur"); await drag(jn.want, ex.sd); const c = (await st()).choice; await tap("go"); s = await until(s => s.mode === "crash" || s.leg > jn.leg || (s.leg === jn.leg && s.jn.falls > 0), "le tricheur roule");   // viser la sortie à l'œil
          if (s.leg > jn.leg) { pbs.push("LE TRICHEUR PASSE : à l'œil, bras à " + c.th + "° pour " + jn.want + "° (" + jn.rule + ")"); continue; } if (s.mode === "crash") { await wt(300); await look("ville2-tricheur-" + tri); } await waitBack("après le tricheur"); }
        await type(jn.want); if (seen[jn.rule] === 1 || jn.dis || jn.g.length > 1) await look("ville2-" + jn.rule + (jn.g.length > 1 ? "-3parts" : "") + (jn.dis ? "-intrus" : "")); await p.keyboard.press("Enter");
      }
      await until(s => s.leg > jn.leg || s.ph === "end", "le carrefour passe (ville 2)");
    }
    if (!seen.coin || !seen.ligne) pbs.push("ville 2 : les 2 règles ne reviennent pas toutes (" + JSON.stringify(seen) + ")");
    boosts = (await p.evaluate(() => api.JL())).filter(e => e.boost).length; if (boosts < 3) pbs.push("répondre tôt ne donne pas le BOOST (" + boosts + ")");
    s = await st(); if (s.pips.some(v => v >= 3)) pbs.push("après 2 villes, une règle est déjà marquée « tenue » (3 points) : " + s.pips);
    if (!s.goal) pbs.push("fin : pas de but pour la partie suivante");
    await wt(5200); await look("fin-2"); await p.reload(); await p.waitForTimeout(500); await look("titre-apres");
    s = await st(); if (s.first) pbs.push("après rechargement, la 1re partie recommence (rien n'est gardé)");
    await tap("wipe"); await wt(200); await look("titre-effacer"); await tap("wipe"); await wt(300); s = await st(); if (!s.first || s.r.some(r => r.key)) pbs.push("REPARTIR DE ZÉRO n'efface pas");
    // le journal de partie, pour l'adulte : rien sans ?journal ; avec, un bouton carnet, le texte de ce qui a été joué, Copier / Fermer / Vider
    if (await p.evaluate(() => api.hits().some(h => h.id === "journal"))) pbs.push("le bouton du journal est là sans ?journal");
    await p.goto(URL0 + "&journal"); await p.waitForTimeout(500); await look("journal-titre"); await p.mouse.click(VP[0] / 2, VP[1] * 0.45);
    s = await until(s => s.act === 0 && s.mode === "wait", "journal : le 1er carrefour"); { const ex = s.jn.rays.find(r => r.role === "exit"); await drag(ex.a, ex.sd); await look("journal-bouton"); await tap("go"); }
    await until(s => s.leg > 0, "journal : le carrefour passe"); await tap("journal"); await p.waitForTimeout(200);
    const jt = await p.evaluate(() => { const t = document.querySelector("#journal textarea"); return t ? t.value : ""; });
    if (!/DÉPART/.test(jt) || !/carrefour · n : 1 .*reponse : \d+ · par : doigt/.test(jt)) pbs.push("journal : le texte ne dit pas le carrefour joué (" + jt.slice(0, 400) + ")");
    n++; await p.screenshot({ path: `${out}/${String(n).padStart(2, "0")}-journal-ouvert.png` });
    const bh = await p.$$eval("#journal button", l => l.map(b => Math.round(b.getBoundingClientRect().height))); if (bh.length !== 3 || bh.some(h => h < 44)) pbs.push("journal : boutons manquants ou trop petits (" + bh + ")");
    const fz = await p.$eval("#journal textarea", t => parseFloat(getComputedStyle(t).fontSize)); if (fz < 16) pbs.push("journal : texte de " + fz + " px");
    await p.click('#journal button[data-k="f"]'); if (await p.$("#journal")) pbs.push("journal : Fermer ne ferme pas");
  } catch (e) { pbs.push(String(e.message || e).slice(0, 600)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  console.log(n + " captures dans " + out);
  console.log(pbs.length ? "COURSE : À REVOIR\n- " + pbs.join("\n- ") : "COURSE : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
