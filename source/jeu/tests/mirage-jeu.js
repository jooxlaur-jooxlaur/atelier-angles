// MIRAGE TD : la carte 1-1 jouée au doigt, comme un débutant, à 414, 320 et 896 couché.
// Vérifie : rien à lire avant de jouer, le doigt dessiné et la bulle arrivent seuls quand on attend,
// le demi-tour au doigt, une erreur expliquée et payée 1, la calculette, l'énergie jamais négative,
// le panneau ne défile jamais (tout se voit), victoire, « Ta copie » comme au contrôle, aucune erreur JS.
// Lancer : cd source/jeu && NODE_PATH=$(npm root -g) node tests/mirage-jeu.js [dossier-captures]
const { chromium } = require("playwright");
const path = require("path");
const URL = "file://" + path.resolve(__dirname, "../mirage.html");
const CAP = process.argv[2];
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("  ÉCHEC :", m); } };

async function partie(b, w, h) {
  console.log(`== ${w}×${h}`);
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true });
  const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => m.type() === "error" && errs.push(m.text()));
  await p.goto(URL);
  const st = () => p.evaluate(() => { const P = window.__mirage.P; return { phase: P.phase, E: P.E, vies: P.vies, k: P.k, tours: P.tours.map(t => t.T + ":" + t.link), bulle: P.bulleTxt, erreurs: P.erreurs }; });
  // énergie surveillée en continu
  await p.evaluate(() => { window.__minE = 99; setInterval(() => { const P = window.__mirage && window.__mirage.P; if (P) window.__minE = Math.min(window.__minE, P.E); }, 30); });
  const pos = id => p.evaluate(id => { const M = window.__mirage, C = M.P.C; const s = C.sectors[id], v = C.verts[s.v].p; const u = [Math.cos(s.mid * Math.PI / 180), Math.sin(s.mid * Math.PI / 180)]; return M.ecranDe([v[0] + 95 * u[0], v[1] + 95 * u[1]]); }, id);
  const tap = async id => { const pt = await pos(id); await p.touchscreen.tap(pt[0], pt[1]); await p.waitForTimeout(250); };
  const clic = async sel => { const e = await p.$(sel); ok(e, "bouton absent : " + sel); if (!e) return; const bb = await e.boundingBox(); ok(bb && bb.y >= 0 && bb.y + bb.height <= h + 1 && bb.x + bb.width <= w + 1, `${sel} hors de l'écran (${bb && Math.round(bb.y + bb.height)} > ${h})`); await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(120); };
  const panneauEntier = async quoi => { const r = await p.evaluate(() => { const a = document.querySelector("#pan"); return [a.scrollHeight, a.clientHeight]; }); ok(r[0] <= r[1] + 1, `${quoi} : le panneau déborde (${r[0]} > ${r[1]})`); };
  const finVague = async () => { await p.evaluate(() => { window.__mirage.P.vitesse = 6; }); await p.waitForFunction(() => window.__mirage.P.phase !== "vague", null, { timeout: 90000 }); await p.waitForTimeout(400); };
  const demiTour = async () => {
    // un vrai doigt qui tourne autour du carrefour
    const c = await p.evaluate(() => { const M = window.__mirage; return M.ecranDe(M.P.geste.o); });
    const cdp = await p.context().newCDPSession(p), R = 80, pt = a => ({ x: c[0] + R * Math.cos(a * Math.PI / 180), y: c[1] + R * Math.sin(a * Math.PI / 180), id: 1 });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [pt(0)] });
    for (let a = 10; a <= 190; a += 10) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [pt(a)] }); await p.waitForTimeout(16); }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await p.waitForTimeout(1100);
  };

  // 1. arrivée : un seul gros bouton, pas de texte à lire
  const mots = await p.evaluate(() => document.querySelector("#accueil").innerText.split(/\s+/).filter(Boolean).length);
  ok(mots <= 20, `accueil : ${mots} mots`);
  await clic("#jouer"); await p.waitForTimeout(400);
  // 2. on attend sans rien faire : le doigt dessiné vient (1,5 s au tutoriel), puis la bulle le dit en mots
  await p.waitForTimeout(1900);
  ok(await p.evaluate(() => document.querySelector("#doigt").classList.contains("on")), "pas de doigt dessiné après 1,9 s");
  await p.waitForTimeout(2000);
  const b0 = (await st()).bulle; ok(/Touche/.test(b0), "la bulle ne dit pas quoi toucher : " + b0);
  if (CAP) await p.screenshot({ path: `${CAP}/mj-${w}-1-attente.png` });
  // 3. première tour : la Borne sur l'angle donné
  await tap("O2"); await panneauEntier("préparer");
  await clic("#a-go"); await finVague();
  ok((await st()).tours.length === 1, "la Borne n'est pas posée");
  if (await p.$("#n-ok")) await clic("#n-ok");
  // 4. le Miroir : cible, source, lien, demi-tour au doigt
  await tap("O0"); await tap("O2"); await panneauEntier("liens"); await clic('[data-l="opp"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !!window.__mirage.P.geste), "le demi-tour n'est pas demandé");
  await demiTour();
  let s = await st(); ok(s.tours.includes("O0:opp"), "pas de Miroir après le demi-tour : " + JSON.stringify(s));
  await clic("#a-go"); await finVague();
  if (await p.$("#n-ok")) await clic("#n-ok");
  // 5. une erreur : demi-tour sur un angle collé → pourquoi, et 1 d'énergie
  const E0 = (await st()).E;
  await tap("O3"); await tap("O2"); await clic('[data-l="opp"]'); await p.waitForTimeout(500);
  s = await st(); ok(s.E === E0 - 1, `erreur : énergie ${E0} → ${s.E}`); ok(/pas face à face/.test(s.bulle), "erreur sans pourquoi : " + s.bulle);
  if (CAP) await p.screenshot({ path: `${CAP}/mj-${w}-2-faux.png` });
  await p.waitForTimeout(900);
  // 6. ligne droite + calculette
  await tap("O2"); await clic('[data-l="line"]'); await p.waitForTimeout(400);
  ok(await p.$("#c-ecr"), "pas de calculette"); await panneauEntier("calculette");
  for (const k of ["1", "8", "0", "−", "6", "2"]) await clic(`[data-k="${k}"]`);
  ok(/118/.test(await p.textContent("#c-ecr")), "la calculette ne montre pas 118");
  if (CAP) await p.screenshot({ path: `${CAP}/mj-${w}-3-calc.png` });
  await clic('[data-k="OK"]'); await p.waitForTimeout(600);
  ok((await st()).tours.includes("O3:line"), "pas de Rempart");
  await clic("#a-go"); await finVague();
  if (await p.$("#n-ok")) await clic("#n-ok");
  // 7. le dernier angle, puis la vague 4
  if ((await st()).E >= 2) { await tap("O1"); await tap("O0"); await clic('[data-l="line"]'); await p.waitForTimeout(500); for (const k of ["1", "8", "0", "−", "6", "2"]) await clic(`[data-k="${k}"]`); await clic('[data-k="OK"]'); await p.waitForTimeout(500); }
  await clic("#a-go"); await finVague(); await p.waitForTimeout(1500);
  s = await st(); ok(s.phase === "fin" && s.vies >= 7, "pas de victoire : " + JSON.stringify(s));
  if (CAP) await p.screenshot({ path: `${CAP}/mj-${w}-4-fin.png` });
  // 8. la copie, comme au contrôle
  await clic("#v-copie");
  const copie = await p.textContent(".copie");
  ok(/On sait que/.test(copie) && /Donc/.test(copie) && /180° − 62° = 118°/.test(copie), "copie incomplète");
  const red = await p.evaluate(() => [...document.querySelectorAll(".copie .r")].map(e => e.textContent).join(" "));
  ok(!/\bOr\b|face à face/.test(red), "copie : « Or » ou « face à face » dans la rédaction");
  ok(await p.evaluate(() => window.__minE) >= 0, "énergie négative");
  ok(!errs.length, "erreurs JS : " + errs.join(" | "));
  await p.close();
}

// Les autres cartes du monde : un joueur appliqué, au doigt (tour la plus utile, preuve, calcul tapé).
async function monde(b, m, n) {
  const p = await b.newPage({ viewport: { width: 414, height: 896 }, hasTouch: true });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto(URL);
  await p.evaluate(() => { window.__minE = 99; setInterval(() => { const P = window.__mirage && window.__mirage.P; if (P) window.__minE = Math.min(window.__minE, P.E); }, 30); });
  const tapId = async id => { const pt = await p.evaluate(id => { const M = window.__mirage, C = M.P.C; const s = C.sectors[id], v = C.verts[s.v].p; const u = [Math.cos(s.mid * Math.PI / 180), Math.sin(s.mid * Math.PI / 180)]; return M.ecranDe([v[0] + 70 * u[0], v[1] + 70 * u[1]]); }, id); await p.touchscreen.tap(pt[0], pt[1]); await p.waitForTimeout(200); };
  const clic = async sel => { const e = await p.waitForSelector(sel, { timeout: 3000 }); await e.click(); await p.waitForTimeout(120); };
  for (let i = 1; i < n; i++) {
    await p.evaluate(([m, i]) => window.__mirage.lancer(m, i), [m, i]); await p.waitForTimeout(400);
    const nom = `${m + 1}-${i + 1}`;
    for (let tour = 0; tour < 40; tour++) {
      if (await p.$("#voile.on #n-ok")) await clic("#n-ok");
      const P = await p.evaluate(() => { const P = window.__mirage.P; return { phase: P.phase, E: P.E }; });
      if (P.phase === "fin") break;
      if (P.phase !== "prep") { await p.waitForTimeout(300); continue; }
      const mc = P.E >= 2 ? await p.evaluate(() => window.__mirage.meilleur()) : null, id = mc && mc.T;
      if (!id && process.env.DBG) console.log("   vague", JSON.stringify(await p.evaluate(() => { const P = window.__mirage.P; return { k: P.k, E: P.E, vies: P.vies, tours: P.tours.map(t => t.T + ":" + t.link), hpk: P.cj.hpk }; })));
      if (!id) { await clic("#a-go"); await p.evaluate(() => { window.__mirage.P.vitesse = 6; }); await p.waitForFunction(() => window.__mirage.P.phase !== "vague", null, { timeout: 90000 }); await p.waitForTimeout(300); continue; }
      const connu = await p.evaluate(id => window.__mirage.P.st.val[id] != null, id);
      if (connu) { await tapId(id); continue; }
      const c = mc;
      await tapId(id); for (const s of c.src) await tapId(s);
      await clic(`[data-l="${c.link}"]`); await p.waitForTimeout(300);
      if (await p.evaluate(() => !!window.__mirage.P.geste)) {
        const o = await p.evaluate(() => { const M = window.__mirage; return M.ecranDe(M.P.geste.o); });
        await p.mouse.move(o[0] + 80, o[1]); await p.mouse.down();
        for (let a = 10; a <= 190; a += 10) { await p.mouse.move(o[0] + 80 * Math.cos(a * Math.PI / 180), o[1] + 80 * Math.sin(a * Math.PI / 180)); await p.waitForTimeout(16); }
        await p.mouse.up();
      }
      await p.waitForTimeout(900);
      if (await p.$("#c-ecr")) { for (const k of String(c.value)) await clic(`[data-k="${k}"]`); await clic('[data-k="OK"]'); await p.waitForTimeout(500); }
    }
    const f = await p.evaluate(() => { const P = window.__mirage.P; return { phase: P.phase, vies: P.vies, tours: P.tours.length, copie: P.copie.length }; });
    ok(f.phase === "fin", `${nom} : pas finie ${JSON.stringify(f)}`);
    ok(f.copie >= 1, `${nom} : aucune preuve`);
    console.log(`  ${nom} : ${f.phase === "fin" ? "gagnée" : "PAS FINIE"}, Noyau ${f.vies}, ${f.tours} tours dont ${f.copie} prouvées`);
    if (await p.$("#voile.on")) await p.evaluate(() => { document.querySelector("#voile").classList.remove("on"); });
  }
  ok(await p.evaluate(() => window.__minE) >= 0, "énergie négative");
  ok(!errs.length, "erreurs JS : " + errs.join(" | "));
  await p.close();
}

(async () => {
  const b = await chromium.launch();
  if (!process.env.MONDE_SEUL) for (const [w, h] of [[414, 896], [320, 568], [896, 414]]) await partie(b, w, h);
  console.log("== monde 1, cartes 2 à 4"); await monde(b, 0, 4);
  await b.close();
  console.log(fails ? `${fails} ÉCHEC(S)` : "MIRAGE 1-1 : TOUT VA BIEN");
  process.exit(fails ? 1 : 0);
})();
