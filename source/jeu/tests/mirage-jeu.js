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
  await clic("#jouer"); await p.waitForTimeout(700);
  // 2. le guide du début (retour de l'adulte : « dès le 1er écran, je ne savais pas quoi faire ») :
  // à chaque étape une seule chose à toucher, la phrase visible et pas sur la cible, l'angle expliqué depuis zéro
  const vus = [];
  let faux = false;
  for (let n = 0; n < 60; n++) {
    const e = await p.evaluate(() => { const P = window.__mirage.P; return { i: P.coach ? P.coach.i : -1, phase: P.phase, geste: !!P.geste, voile: document.querySelector("#voile").classList.contains("on") }; });
    if (e.i < 0) break;
    if (e.voile) { await clic("#n-ok"); await p.waitForTimeout(400); continue; }
    if (e.phase === "vague") { await finVague(); continue; }
    if (e.geste) { await demiTour(); continue; }
    await p.waitForTimeout(900);
    const c = await p.evaluate(() => window.__coach && window.__coach());
    if (!c) { await p.waitForTimeout(400); continue; }
    const g = await p.evaluate(() => {
      const b = document.querySelector("#coach"), r = b.getBoundingClientRect(), c = window.__coach(), M = window.__mirage;
      let t = null;
      if (c.el) { const q = document.querySelector(c.el).getBoundingClientRect(); t = [q.left, q.top, q.right, q.bottom]; }
      else if (c.terrain || c.spot) { const id = c.terrain || c.spot; const C = M.P.C; const pt = C.sectors[id] ? M.ecranDe(C.sectors[id] && (() => { const s = C.sectors[id], v = C.verts[s.v].p, u = [Math.cos(s.mid * Math.PI / 180), Math.sin(s.mid * Math.PI / 180)]; return [v[0] + 80 * u[0], v[1] + 80 * u[1]]; })()) : null; if (pt) t = [pt[0] - 20, pt[1] - 20, pt[0] + 20, pt[1] + 20]; }
      const inter = t && !(r.right <= t[0] || r.left >= t[2] || r.bottom <= t[1] || r.top >= t[3]);
      const actifs = [...document.querySelectorAll("#pan button:not(:disabled), #coach button")].filter(x => x.offsetParent && x.id !== "b-say" && x.id !== "c-say" && !x.dataset.os).length;
      return { vis: b.classList.contains("on") && r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1, inter, mots: b.querySelector("p").textContent.split(/\s+/).length, actifs, txt: b.querySelector("p").textContent };
    });
    vus.push(g.txt);
    ok(g.vis, `guide, étape ${e.i} : phrase pas entièrement visible`);
    ok(!g.inter, `guide, étape ${e.i} : la phrase cache ce qu'il faut toucher`);
    ok(g.mots <= 24, `guide, étape ${e.i} : ${g.mots} mots`);
    ok(c.el === ".calc" || g.actifs <= 1, `guide, étape ${e.i} : ${g.actifs} boutons actifs (un seul attendu)`);
    if (CAP && [0, 3, 5].includes(e.i)) await p.screenshot({ path: `${CAP}/mj-${w}-g${e.i}.png` });
    if (c.fin === "suivant") await clic("#c-ok");
    else if (c.terrain) {
      if (!faux) { // un toucher ailleurs ne fait rien : la phrase revient
        faux = true; const avant = await st(); const autre = c.terrain === "O2" ? "O0" : "O2"; await tap(autre);
        const apres = await st(); ok(apres.tours.length === avant.tours.length && apres.E === avant.E, "guide : un toucher ailleurs a fait quelque chose");
      }
      await tap(c.terrain);
    } else if (c.el === ".calc") { for (const k of ["1", "8", "0", "−", "6", "0"]) await clic(`[data-k="${k}"]`); await clic('[data-k="OK"]'); }
    else if (c.el) await clic(c.el);
    await p.waitForTimeout(500);
  }
  const tout = vus.join(" ");
  for (const m of ["cristal", "fantômes", "angle", "On part de A", "60 degrés", "ce qu'on sait", "éclairs", "opposés", "ligne droite", "180"]) ok(tout.includes(m), `guide : « ${m} » n'est jamais expliqué`);
  let s = await st();
  ok(s.tours.join() === "O2:borne,O0:opp,O3:line", "guide : tours " + s.tours.join());
  await finVague(); if (await p.$("#n-ok")) await clic("#n-ok");
  // 3. « On sait » : toucher un fait allume son angle
  await p.click('[data-os="O2"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !!window.__mirage.P.flash), "toucher « On sait » n'allume rien");
  // 4. après le guide, seul : une erreur (demi-tour sur un angle collé) → pourquoi, et 1 d'énergie
  const E0 = (await st()).E;
  await tap("O1"); await tap("O2"); await clic('[data-l="opp"]'); await p.waitForTimeout(500);
  s = await st(); ok(s.E === E0 - 1, `erreur : énergie ${E0} → ${s.E}`); ok(/pas face à face/.test(s.bulle), "erreur sans pourquoi : " + s.bulle);
  if (CAP) await p.screenshot({ path: `${CAP}/mj-${w}-2-faux.png` });
  await p.waitForTimeout(1500);
  // 5. le dernier angle : ligne droite (balayée, 2e fois), calculette
  if (!(await p.evaluate(() => window.__mirage.P.sel))) await tap("O1");
  await tap("O2"); await clic('[data-l="line"]'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !!(window.__mirage.P.geste && window.__mirage.P.geste.need)), "le balayage de la ligne droite n'est pas demandé");
  await demiTour(); await p.waitForTimeout(300);
  ok(await p.$("#c-ecr"), "pas de calculette"); await panneauEntier("calculette");
  for (const k of ["1", "8", "0", "−", "6", "0"]) await clic(`[data-k="${k}"]`);
  ok(/120/.test(await p.textContent("#c-ecr")), "la calculette ne montre pas 120");
  if (CAP) await p.screenshot({ path: `${CAP}/mj-${w}-3-calc.png` });
  await clic('[data-k="OK"]'); await p.waitForTimeout(600);
  ok((await st()).tours.includes("O1:line"), "pas de 2e Rempart");
  await clic("#a-go"); await finVague(); await p.waitForTimeout(1500);
  s = await st(); ok(s.phase === "fin" && s.vies >= 7, "pas de victoire : " + JSON.stringify(s));
  if (CAP) await p.screenshot({ path: `${CAP}/mj-${w}-4-fin.png` });
  // 8. la copie, comme au contrôle
  await clic("#v-copie");
  const copie = await p.textContent(".copie");
  ok(/On sait que/.test(copie) && /Donc/.test(copie) && /180° − 60° = 120°/.test(copie), "copie incomplète");
  const red = await p.evaluate(() => [...document.querySelectorAll(".copie .r")].map(e => e.textContent).join(" "));
  ok(!/\bOr\b|face à face/.test(red), "copie : « Or » ou « face à face » dans la rédaction");
  ok(await p.evaluate(() => window.__minE) >= 0, "énergie négative");
  ok(!errs.length, "erreurs JS : " + errs.join(" | "));
  await p.close();
}

// Les autres cartes du monde : un joueur appliqué, au doigt (tour la plus utile, preuve, calcul tapé).
async function monde(b, m, de, n) {
  const p = await b.newPage({ viewport: { width: 414, height: 896 }, hasTouch: true });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto(URL);
  await p.evaluate(() => { window.__minE = 99; setInterval(() => { const P = window.__mirage && window.__mirage.P; if (P) window.__minE = Math.min(window.__minE, P.E); }, 30); });
  const tapId = async id => { const pt = await p.evaluate(id => { const M = window.__mirage, C = M.P.C; const s = C.sectors[id], v = C.verts[s.v].p; const u = [Math.cos(s.mid * Math.PI / 180), Math.sin(s.mid * Math.PI / 180)]; return M.ecranDe([v[0] + 70 * u[0], v[1] + 70 * u[1]]); }, id); await p.touchscreen.tap(pt[0], pt[1]); await p.waitForTimeout(200); };
  const clic = async sel => { const e = await p.waitForSelector(sel, { timeout: 3000 }); await e.click(); await p.waitForTimeout(120); };
  for (let i = de; i < n; i++) {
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
    // la copie est exacte : chaque calcul écrit est juste, chaque « Donc » finit sur la vraie mesure
    const cp = await p.evaluate(() => { const P = window.__mirage.P; return P.copie.map(x => ({ d: x.red.d.join(" "), s: x.red.s, o: x.red.o, vrai: P.C.sectors[x.T].tv })); });
    for (const x of cp) {
      const fin = x.d.match(/= (\d+(?:,\d+)?)°\.?$/); ok(fin && +fin[1].replace(",", ".") === x.vrai, `copie : « ${x.d} » ne finit pas sur ${x.vrai}°`);
      for (const m of x.d.matchAll(/(\d+)° ([−+]) (\d+)°(?: ([−+]) (\d+)°)? = (\d+)°/g)) { let v = +m[1]; v = m[2] === "+" ? v + +m[3] : v - +m[3]; if (m[5]) v = m[4] === "+" ? v + +m[5] : v - +m[5]; ok(v === +m[6], "calcul faux dans la copie : " + m[0]); }
      ok(!/\bOr\b|face à face/.test(x.s + " " + (x.o || "") + " " + x.d), "copie : « Or » ou « face à face » : " + x.d);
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

// Le monde 2 s'ouvre après le monde 1 ; l'indice de Bolt ; tout reste après un rechargement.
async function progression(b) {
  const ctx = await b.newContext({ viewport: { width: 414, height: 896 }, hasTouch: true }), p = await ctx.newPage();
  await p.goto(URL);
  await p.evaluate(() => localStorage.setItem("mirage-v1", JSON.stringify({ etoiles: { "0-0": 3, "0-1": 2, "0-2": 1, "0-3": 1 }, usage: { opp: 4, line: 5 }, maitrise: { opp: { ok: 4, faux: 0 }, line: { ok: 2, faux: 1 } } })));
  await p.reload(); await p.click("#vers-mondes"); await p.waitForTimeout(300);
  const etat = () => p.evaluate(() => [...document.querySelectorAll(".cbtn")].map(b => b.textContent.trim() + (b.disabled ? ":fermé" : ":ouvert")));
  let e = await etat();
  ok(e.includes("1-1★★★:ouvert") && e.includes("2-1:ouvert") && e.includes("2-2:fermé"), "monde 2 pas ouvert après le monde 1 : " + e.slice(0, 8).join(" "));
  const chips = await p.textContent("#liste"); ok(/Miroir · sûr/.test(chips) && /Rempart · appris/.test(chips), "maîtrise pas montrée : " + chips.slice(0, 120));
  // l'indice : 1 = la source, 2 = le lien ; une tour aidée ne compte pas pour la maîtrise
  await p.evaluate(() => window.__mirage.lancer(1, 0)); await p.waitForTimeout(400);
  if (await p.$("#n-ok")) await p.click("#n-ok");
  const T = await p.evaluate(() => { const M = window.__mirage; for (const T of M.P.C.terrains) { const k = M.coups(T).find(c => c.link === "corner"); if (k) return T; } });
  await p.evaluate(T => window.__mirage.terrainSous && 0, T);
  const pt = await p.evaluate(id => { const M = window.__mirage, C = M.P.C; const s = C.sectors[id], v = C.verts[s.v].p; const u = [Math.cos(s.mid * Math.PI / 180), Math.sin(s.mid * Math.PI / 180)]; return M.ecranDe([v[0] + 70 * u[0], v[1] + 70 * u[1]]); }, T);
  await p.touchscreen.tap(pt[0], pt[1]); await p.waitForTimeout(200);
  await p.click("#a-ind"); await p.waitForTimeout(200);
  let q = await p.evaluate(() => { const P = window.__mirage.P; return { src: P.sel.src.length, b: P.bulleTxt, aide: P.sel.aide }; });
  ok(q.src > 0 && /Bolt/.test(q.b) && q.aide, "indice 1 : la source n'est pas allumée " + JSON.stringify(q));
  await p.click("#a-ind"); await p.waitForTimeout(200);
  q = await p.evaluate(() => ({ glow: document.querySelector(".lb.glow") && document.querySelector(".lb.glow").dataset.l, b: window.__mirage.P.bulleTxt }));
  ok(q.glow === "corner" && /90°/.test(q.b), "indice 2 : le lien n'est pas montré " + JSON.stringify(q));
  await p.click('[data-l="corner"]'); await p.waitForTimeout(300);
  ok(/Balaye le coin/.test(await p.evaluate(() => window.__mirage.P.bulleTxt)), "pas de balayage du coin droit");
  const o = await p.evaluate(() => { const M = window.__mirage; return M.ecranDe(M.P.geste.o); });
  await p.mouse.move(o[0] + 80, o[1]); await p.mouse.down(); for (let a = 10; a <= 130; a += 10) { await p.mouse.move(o[0] + 80 * Math.cos(a * Math.PI / 180), o[1] + 80 * Math.sin(a * Math.PI / 180)); await p.waitForTimeout(16); } await p.mouse.up(); await p.waitForTimeout(400);
  ok(await p.$("#c-ecr"), "pas de calculette après le coin");
  await p.click("#a-ind"); await p.waitForTimeout(200);
  const rep = (await p.evaluate(() => window.__mirage.P.bulleTxt)).match(/= (\d+)/);
  ok(rep, "indice 3 : pas de calcul donné");
  const okAvant = await p.evaluate(() => (window.__mirage.SV.maitrise.corner || { ok: 0 }).ok);
  for (const k of rep[1]) await p.click(`[data-k="${k}"]`); await p.click('[data-k="OK"]'); await p.waitForTimeout(400);
  const apres = await p.evaluate(() => ({ ok: (window.__mirage.SV.maitrise.corner || { ok: 0 }).ok, t: window.__mirage.P.tours.length, aide: window.__mirage.P.copie[0] && window.__mirage.P.copie[0].aide }));
  ok(apres.t === 1 && apres.aide && apres.ok === okAvant, "tour aidée comptée pour la maîtrise " + JSON.stringify(apres));
  // le monde 2 au doigt, puis rechargement : tout est gardé
  await p.close(); await monde(ctx, 1, 0, 4);
  const p2 = await ctx.newPage(); await p2.goto(URL); await p2.click("#vers-mondes"); await p2.waitForTimeout(300);
  e = await p2.evaluate(() => [...document.querySelectorAll(".cbtn")].map(b => b.textContent.trim() + (b.disabled ? ":fermé" : ":ouvert")));
  ok(e.filter(x => /^2-\d★+:ouvert/.test(x)).length === 4, "après rechargement, le monde 2 n'a pas ses étoiles : " + e.slice(4, 8).join(" "));
  ok(/Équerre · (appris|sûr|expert)/.test(await p2.textContent("#liste")), "l'Équerre n'a pas sa maîtrise après rechargement");
  await ctx.close();
}

(async () => {
  const b = await chromium.launch();
  if (!process.env.MONDE_SEUL) for (const [w, h] of [[414, 896], [320, 568], [896, 414]]) await partie(b, w, h);
  if (process.env.PARTIE_SEULE) { await b.close(); console.log(fails ? `${fails} ÉCHEC(S)` : "MIRAGE 1-1 : TOUT VA BIEN"); process.exit(fails ? 1 : 0); }
  console.log("== monde 1, cartes 2 à 4"); await monde(b, 0, 1, 4);
  console.log("== monde 2, sauvegarde, indice"); await progression(b);
  await b.close();
  console.log(fails ? `${fails} ÉCHEC(S)` : "MIRAGE 1-1 : TOUT VA BIEN");
  process.exit(fails ? 1 : 0);
})();
