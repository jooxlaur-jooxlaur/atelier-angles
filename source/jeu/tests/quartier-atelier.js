// « L'atelier du quartier », étape 4a : le lieu 0, l'atelier, joué comme un joueur depuis une sauvegarde arrêtée à la carte,
// au doigt à 414 (toutes les bulles lues), 320 et 896 couché, à la souris à 1024. Usage (depuis source/jeu/) :
//   (cd quartier && node build.mjs) && NODE_PATH=$(npm root -g) node tests/quartier-atelier.js [dossier des captures] [414|320|896couche|1024]
// Doit finir par « ATELIER 0 : TOUT VA BIEN ». Puis regarder les captures.
// Ce qui est vérifié : la carte passage ; la page « estimer » (3 façons) ; le tri des 7 chutes (glisser et toucher, le piège de 84° et l'équerre,
// les 3 paliers, « Revoir la page », rechargement) ; Ginette ; nommer (3 lettres, pièces tournées, 3 paliers) ; la démonstration de Bolt ;
// la page du rapporteur ; mesurer 2 pièces (estimer, la croix sur le coin, tourner, suivre la rangée, lire, l'autre rangée, 3 paliers,
// rechargement) ; l'enseigne, le cahier des plans, la carte ; les compétences notées ; les maths refaites par le test.
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");
const { pathToFileURL } = require("url");
const OUT = process.argv[2] || "/tmp/quartier-atelier";
fs.mkdirSync(OUT, { recursive: true });
const URL = "file://" + path.join(__dirname, "..", "..", "..", "jeu", "quartier.html");
const SRC = p => pathToFileURL(path.join(__dirname, "..", "quartier", "src", p)).href;
const K = require("./quartier-kit.js")(OUT);
const { sleep, check, protNums, pscr, tapSel, dragS, dragP, until, NB, bub, stepIs, panelIs, btnIs, has, waitBub, msg, shot, screen, carnetPage } = K;
let W, SC, AT; // les mots, les scènes, le moteur de l'atelier

/* La sauvegarde d'un joueur qui vient de finir la rampe d'Inès (arrêté sur la carte). Aucune donnée réelle : un pseudo inventé. */
const SAVE = { v: 1, pseudo: "Copeau Turbo", look: { peau: 1, tenue: 2, casque: 1 }, set: { sons: 1, bips: 1, voix: 0, effets: 1, noms: "3", calc: "apres" },
  story: { moment: "atelier", seen: {} }, coffre: [null, null, null, null, null], skills: { soustraction: { seen: 1, ok: [{ a: 0, s: "rampe", d: "2026-12-12", f: 0 }] }, angle: { seen: 1, ok: [] }, degre: { seen: 1, ok: [] } },
  places: {}, made: [], gh: {}, essai: null, pro: { at: "carte", t0: Date.now() - 300000, v: 145, a: 145, win: 230000, proj: 1 }, carnet: ["angle", "degre", "demitour", "soustraction"], days: [] };
/* Le bac de chaque chute, refait ici sans le moteur du jeu : moins de 90 = aigu, 90 = droit, entre 90 et 180 = obtus, 180 = plat. */
const bacOf = a => (a < 90 ? "aigu" : a === 90 ? "droit" : a < 180 ? "obtus" : "plat");
const BINX = { aigu: 41, droit: 120, obtus: 199, plat: 278 };
const prot = page => page.evaluate(() => { const g = document.querySelector("#pnl .p-fig .prot"); if (!g) return null; const t = g.parentNode.getAttribute("transform"), m = t.match(/translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)/); return { x: +m[1], y: +m[2], th: ((-+m[3]) % 360 + 360) % 360 }; });
const rad = d => d * Math.PI / 180;
const at = (V, r, a) => [V[0] + r * Math.cos(rad(a)), V[1] - r * Math.sin(rad(a))];

async function run(size) {
  const { n, w, h, touch, skip } = size; K.think(0);
  console.log(`— ${n} (${touch ? "doigt" : "souris"}${skip ? ", bulles passées" : ", toutes les bulles lues"})`);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); const errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" || m.type() === "warning") errs.push(m.text()); });
  const said = [];
  await page.exposeBinding("__said", (_, t) => { if (said[said.length - 1] !== t) said.push(t); });
  await page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => { const b = document.getElementById("bub"); new MutationObserver(() => { const t = b.classList.contains("on") ? b.textContent : ""; if (t) window.__said(t); }).observe(b, { childList: true, characterData: true, subtree: true, attributes: true }); });
  });
  const cdp = await ctx.newCDPSession(page);
  await page.goto(URL); await page.evaluate(s => { localStorage.clear(); localStorage.setItem("quartier-v1", JSON.stringify(s)); }, SAVE); await page.reload(); await sleep(400);
  let skipper = null;
  if (skip) skipper = setInterval(() => page.evaluate(() => window.__q.wake()).catch(() => {}), 400);
  const reload = async () => { await page.reload(); await sleep(500); if (await has(page, "#h-go")) await tapSel(page, cdp, touch, "#h-go"); };
  // une bulle dite (gardée par le test : à 320, 896 et 1024, les bulles passent vite)
  const saidHas = (t, ms = 15000) => until(page, () => true, null, 10).then(async () => { const t1 = Date.now(); while (Date.now() - t1 < ms) { if (said.some(x => NB(x).includes(t))) return true; await sleep(100); } console.log("    (attendu : la bulle « " + t + " »)"); return false; });
  const t0 = Date.now(); K.think(size.think || 0);
  await tapSel(page, cdp, touch, "#h-go");

  // 1. la carte : un passage, l'atelier brille
  check(await panelIs(page, "Le quartier", 8000), `${n} : la carte au retour`);
  check(await page.evaluate(() => !!document.querySelector('#pnl [data-tap="p:atelier"] .halo')), `${n} : l'atelier brille sur la carte`);
  await tapSel(page, cdp, touch, '#pnl [data-tap="p:basket"]');
  check((await msg(page)).includes("éteint pour l'instant"), `${n} : le basket est éteint`);
  await shot(page, `${n}-a0-carte`); await screen(page, `${n} carte`);
  await tapSel(page, cdp, touch, '#pnl [data-tap="p:atelier"]');
  check(await stepIs(page, "tri", 8000), `${n} : l'atelier s'ouvre`);
  check((await page.$eval("#gt", e => e.textContent)) === "L'atelier", `${n} : le titre dit « L'atelier »`);

  // 2. le tri : Bolt a trié à l'œil, puis la page « estimer »
  check(await saidHas("À l'œil", 15000), `${n} : « J'ai tout trié. À l'œil ! »`);
  await shot(page, `${n}-a1-tri-bolt`); await screen(page, `${n} Bolt a trié`);
  await carnetPage(page, cdp, touch, n, "estimer", "Estimer un angle");
  check(await panelIs(page, "Les morceaux de Bolt", 10000), `${n} : le panneau du tri`);
  const CH = AT.CHUTES;
  for (let i = 0; i < CH.length; i++) {
    const c = CH[i], good = bacOf(c.a), sub = await page.$eval("#pnl .p-sub", e => e.textContent);
    check(sub === `Morceau ${i + 1} sur ${CH.length}`, `${n} : « ${sub} »`);
    const drop = async b => { const p0 = await pscr(page, [160, 100]), p1 = await pscr(page, [BINX[b], 222]); await dragS(page, cdp, touch, [p0, { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2 }, p1]); await sleep(150); };
    if (i === 0) {
      await shot(page, `${n}-a2-tri`); await screen(page, `${n} tri, 1re chute`);
      await drop("obtus"); const m = await msg(page);
      check(m.includes("plus fermé") && await page.$eval("#pnl .p-msg", e => e.classList.contains("warn")), `${n} : 30° dans « Obtus » : le pourquoi (« ${m} »)`);
      await drop(good);
    } else if (i === 1) {
      for (const b of ["aigu", "droit", "plat"]) await tapSel(page, cdp, touch, `#pnl [data-tap="bac:${b}"]`);
      const m = await msg(page);
      check(m.startsWith("Ce n'est pas grave") && m.includes("Obtus"), `${n} : 3e palier, la réponse (« ${m} »)`);
      check(await page.evaluate(() => !!document.querySelector('#pnl [data-tap="bac:obtus"] .halo')), `${n} : le bon bac brille`);
      await shot(page, `${n}-a2-tri-palier3`); await screen(page, `${n} tri, 3e palier`);
      await tapSel(page, cdp, touch, '#pnl [data-tap="bac:obtus"]');
    } else if (c.trap) {
      const fig = await page.$eval("#pnl .p-fig svg", e => e.textContent);
      check(fig.includes("Ça se voit"), `${n} : la chute de 84° : Bolt dit « Droit ! Ça se voit ! »`);
      await drop("droit"); let m = await msg(page);
      check(m.includes("équerre"), `${n} : 84° dans « Droit » : pose l'équerre (« ${m} »)`);
      await tapSel(page, cdp, touch, '#pnl [data-b="eq"]'); m = await msg(page);
      check(m.includes("passe sous l'équerre"), `${n} : l'équerre montre que le coin est plus fermé (« ${m} »)`);
      await shot(page, `${n}-a2-tri-equerre`); await screen(page, `${n} tri, l'équerre`);
      await drop(good);
    } else if (i === 3) {
      await tapSel(page, cdp, touch, '#pnl [data-b="page"]');
      check(await panelIs(page, "Estimer un angle", 5000), `${n} : « Revoir la page » ouvre la page`);
      await tapSel(page, cdp, touch, '#pnl [data-b="ok"]');
      check(await panelIs(page, "Les morceaux de Bolt", 5000), `${n} : retour au tri`);
      check((await page.$eval("#pnl .p-sub", e => e.textContent)) === `Morceau 4 sur ${CH.length}`, `${n} : le tri reprend à la chute 4`);
      await tapSel(page, cdp, touch, `#pnl [data-tap="bac:${good}"]`);
    } else if (i === 5) {
      await reload();
      check(await panelIs(page, "Les morceaux de Bolt", 10000), `${n} : rechargé, le tri revient tout de suite`);
      check((await page.$eval("#pnl .p-sub", e => e.textContent)) === `Morceau 6 sur ${CH.length}`, `${n} : rechargé, à la chute 6`);
      await drop(good);
    } else if (i % 2) await tapSel(page, cdp, touch, `#pnl [data-tap="bac:${good}"]`);
    else await drop(good);
    const m = await msg(page);
    check(m.startsWith("✓") && m.toLowerCase().includes(good), `${n} : chute ${c.a}° rangée dans « ${good} » (« ${m} »)`);
    await until(page, i => { const e = document.querySelector("#pnl .p-sub"); return e && e.textContent !== `Morceau ${i + 1} sur 7`; }, i, 3000, "la chute suivante");
    await sleep(touch ? 300 : 150);
  }
  check(await btnIs(page, "fin", 4000), `${n} : « Fini » après la 7e chute`);
  await shot(page, `${n}-a2-tri-fini`); await screen(page, `${n} tri fini`);
  await tapSel(page, cdp, touch, '#pnl [data-b="fin"]');
  check(await saidHas("Tout est rangé", 8000), `${n} : « Tout est rangé ! Merci… »`);

  // 3. Ginette
  check(await saidHas("Ginette", 15000), `${n} : « Je te présente Ginette. »`);
  await shot(page, `${n}-a3-ginette`); await screen(page, `${n} Ginette`);
  check(await page.evaluate(() => !!document.querySelector('[data-obj="ginette"]')), `${n} : Ginette sur l'établi`);

  // 4. nommer
  check(await saidHas("Passe-moi la pièce ABC", 15000), `${n} : « Passe-moi la pièce ABC ! »`);
  await carnetPage(page, cdp, touch, n, "nommer", "Nommer un angle");
  check(await panelIs(page, "Passe-moi la pièce", 10000), `${n} : le panneau des pièces`);
  for (let q = 0; q < AT.NOM_ASKS.length; q++) {
    const ask = AT.NOM_ASKS[q], v = ask[1], good = AT.NOM_PIECES.find(p => p.corner === v), bad = AT.NOM_PIECES.find(p => p.corner !== v);
    const t = NB(await page.$eval("#pnl .p-txt", e => e.textContent));
    check(t.includes(`la pièce ${ask}`), `${n} : Bolt demande ${ask} (« ${t} »)`);
    check(await page.evaluate(a => !!document.querySelector("#pnl .p-txt .ang") && document.querySelector("#pnl .p-txt .ang").textContent === a, ask), `${n} : ${ask} écrit avec son chapeau`);
    // les lettres dessinées : la lettre du coin est la plus près du sommet de chaque pièce (relu sur le dessin)
    if (q === 2) check((await page.$eval("#pnl .p-hint", e => e.textContent)).includes("ont tourné"), `${n} : 3e demande, les pièces ont tourné`);
    if (q === 0) {
      await tapSel(page, cdp, touch, `#pnl [data-tap="pc:${bad.id}"]`); const m = NB(await msg(page));
      check(m.includes(`le coin est ${bad.corner}`) && m.includes(`le coin est la lettre du milieu : ${v}`), `${n} : mauvaise pièce, le pourquoi (« ${m} »)`);
      await shot(page, `${n}-a4-nom-pourquoi`); await screen(page, `${n} nommer, pourquoi`);
    }
    if (q === 1) {
      for (let e = 0; e < 3; e++) await tapSel(page, cdp, touch, `#pnl [data-tap="pc:${bad.id}"]`);
      const m = NB(await msg(page)); check(m.startsWith("Ce n'est pas grave") && m.includes(`coin est ${v}`), `${n} : nommer, 3e palier (« ${m} »)`);
      check(await page.evaluate(id => !!document.querySelector(`#pnl [data-tap="pc:${id}"] .halo`), good.id), `${n} : la bonne pièce brille`);
    }
    await tapSel(page, cdp, touch, `#pnl [data-tap="pc:${good.id}"]`);
    const m = NB(await msg(page)); check(m.startsWith("✓") && m.includes(`${v} est au milieu`), `${n} : ${ask} = la pièce au coin ${v} (« ${m} »)`);
    if (q === 2) await shot(page, `${n}-a4-nom-tourne`);
    await sleep(1100);
  }
  check(await btnIs(page, "fin", 4000), `${n} : « Fini » après les 3 pièces`);
  await screen(page, `${n} nommer fini`);
  await tapSel(page, cdp, touch, '#pnl [data-b="fin"]');

  // 5. la démonstration de Bolt : à côté du coin (105), puis l'autre rangée (120 ou 60)
  check(await saidHas("Ça fait 105", 15000), `${n} : « Hmm. Ça fait 105 ? »`);
  await shot(page, `${n}-a5-demo-105`); await screen(page, `${n} démo 105`);
  check(await saidHas("120 ! Ou 60", 15000), `${n} : « 120 ! Ou 60 ? »`);
  await shot(page, `${n}-a5-demo-60`); await screen(page, `${n} démo 60`); await protNums(page, `${n} démo`, "#sv");
  await carnetPage(page, cdp, touch, n, "rapporteur", "Le rapporteur", async wy => {
    if (wy !== 1) return; // façon 2 : suivre la rangée du dedans, de 0 à 120, au doigt
    const pts = []; for (let a = 2; a <= 122; a += 15) pts.push(at([160, 160], 132 - 41 * 132 / 140, Math.min(a, 120)));
    await dragP(page, cdp, touch, pts);
  });

  // 6. mesurer 2 pièces
  check(await panelIs(page, "Mesurer au rapporteur", 15000), `${n} : le panneau de mesure`);
  const MV = { r1: [160, 178], r2: [160, 178] };
  for (let pi = 0; pi < AT.RAP_PIECES.length; pi++) {
    const P = AT.RAP_PIECES[pi], V = MV[P.id], diff = Math.min(Math.abs(P.s2 - P.s1), 360 - Math.abs(P.s2 - P.s1));
    check(diff === P.a, `${n} : pièce ${pi + 1}, ${P.a}° = l'écart de ses côtés (refait : ${diff})`);
    // estimer d'abord
    const wrong = P.a > 90 ? "ferme" : "ouvert", right = P.a > 90 ? "ouvert" : "ferme";
    if (pi === 0) { await tapSel(page, cdp, touch, `#pnl [data-b="${wrong}"]`); const m = await msg(page); check(m.includes("équerre") && m.includes("plus ouvert"), `${n} : estimer, l'équerre montre pourquoi (« ${m} »)`); await shot(page, `${n}-a6-estime`); }
    await tapSel(page, cdp, touch, `#pnl [data-b="${right}"]`);
    check((await page.$eval("#pnl .p-hint", e => e.textContent)).startsWith("1."), `${n} : étape 1, la croix sur le coin`);
    if (pi === 0) { await shot(page, `${n}-a6-pose`); await screen(page, `${n} mesure, pose`); }
    // glisser le rapporteur : sa croix sur le coin (le doigt prend le plastique, pas la croix)
    let pr = await prot(page); const grabL = [0, -60], c = Math.cos(rad(pr.th)), s = Math.sin(rad(pr.th));
    const g0 = [pr.x + grabL[0] * c + grabL[1] * s, pr.y - grabL[0] * s + grabL[1] * c], g1 = [g0[0] + V[0] - pr.x + 6, g0[1] + V[1] - pr.y - 5];
    await dragP(page, cdp, touch, [g0, [(g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2], g1]);
    pr = await prot(page); check(Math.hypot(pr.x - V[0], pr.y - V[1]) < .6, `${n} : l'aimant met la croix sur le coin (${pr.x}, ${pr.y})`);
    check((await page.$eval("#pnl .p-hint", e => e.textContent)).startsWith("2."), `${n} : étape 2, tourner`);
    // tourner avec le rond : la ligne de foi sur le côté du dessus
    const knob = await page.$eval('#pnl [data-drag="tourne"] circle', e => [+e.getAttribute("cx"), +e.getAttribute("cy")]);
    const target = at(V, 150, 90 + 3); // th voulu : 0 (le rond tout en haut), lâché 3° à côté : l'aimant finit
    await dragP(page, cdp, touch, [knob, at(V, 150, 90 + (pr.th > 180 ? pr.th - 360 : pr.th) / 2), target]);
    pr = await prot(page);
    check(Math.abs(((pr.th + 540) % 360) - 180) < .6, `${n} : pièce ${pi + 1}, le 0 posé sur un côté (th = ${pr.th})`);
    check((await page.$eval("#pnl .p-hint", e => e.textContent)).startsWith("3."), `${n} : étape 3, suivre la rangée`);
    const row = P.s1 === 0 ? "in" : "out", rr = row === "in" ? 99 : 115;
    // la rangée qui part de 0 : relue sur le dessin (son 0 est du côté posé, son nombre au 2e côté = la mesure)
    const rowAt = await page.evaluate(([row, a]) => { const t = document.querySelector(`#pnl .prot text[data-row="${row}"][data-n="${a}"]`); return t ? t.getAttribute("fill") : null; }, [row, P.a - P.a % 10]);
    check(!!rowAt, `${n} : la rangée « ${row} » est dessinée`);
    if (pi === 0) { await shot(page, `${n}-a6-suit`); await screen(page, `${n} mesure, suivre`); await protNums(page, `${n} mesure`); }
    const pts = []; const a0 = row === "in" ? 0 : 180, a1 = row === "in" ? P.a : 180 - P.a;
    for (let k = 0; k <= 8; k++) pts.push(at(V, rr, a0 + (a1 - a0) * k / 8 + (row === "in" ? 2 : -2) * (k === 8)));
    pts[0] = at(V, rr, a0);
    await dragP(page, cdp, touch, pts);
    check((await page.$eval("#pnl .p-hint", e => e.textContent)).startsWith("4."), `${n} : étape 4, lire`);
    const type = async v => { for (let i = 0; i < 3; i++) await tapSel(page, cdp, touch, '#pnl [data-d="x"]'); for (const d of String(v)) await tapSel(page, cdp, touch, `#pnl [data-d="${d}"]`); await tapSel(page, cdp, touch, '#pnl [data-b="ok"]'); };
    if (pi === 0) {
      await type(180 - P.a); const m = await msg(page);
      check(m.includes("autre rangée"), `${n} : ${180 - P.a}, c'est l'autre rangée (« ${m} »)`);
      await shot(page, `${n}-a6-autre-rangee`); await screen(page, `${n} mesure, l'autre rangée`);
    } else {
      for (const v of [180 - P.a, P.a + 5, P.a + 30]) await type(v);
      const m = await msg(page); check(m.startsWith("Ce n'est pas grave") && m.includes(`on lit ${P.a}`), `${n} : mesure, 3e palier (« ${m} »)`);
      check(await page.evaluate(a => { const g = document.querySelector('#pnl .prot [data-k="hi"]'); return !!g && (!!document.querySelector('#pnl .prot [data-k="hi-n"]') || g.textContent.trim() === String(a)); }, P.a), `${n} : le nombre à lire est montré en rose (trait + nombre)`);
      await shot(page, `${n}-a6-palier3`); await screen(page, `${n} mesure, 3e palier`);
    }
    await type(P.a);
    const m = await msg(page);
    check(m.startsWith("✓") && m.includes(`${P.a}°`) && m.includes(P.a > 90 ? "plus que 90" : "moins que 90"), `${n} : ${P.a}° lu et comparé (« ${m} »)`);
    await shot(page, `${n}-a6-lu-${P.a}`); await screen(page, `${n} mesure, lu ${P.a}`);
    if (pi === 0) {
      await reload();
      check(await panelIs(page, "Mesurer au rapporteur", 12000), `${n} : rechargé, la mesure revient`);
      check((await page.$eval("#pnl .p-sub", e => e.textContent)).startsWith("Pièce 2"), `${n} : rechargé, à la pièce 2`);
    } else await tapSel(page, cdp, touch, '#pnl [data-b="next"]');
  }
  check(await saidHas("Je note tout", 10000), `${n} : « 120 et 55 ! Je note tout ! »`);

  // 7. l'enseigne, le cahier des plans, la carte
  check(await saidHas("Bip bip bip", 15000), `${n} : l'enseigne, Bolt danse`);
  await shot(page, `${n}-a7-enseigne`); await screen(page, `${n} enseigne`);
  check(await page.evaluate(() => (document.querySelector('[data-obj="neon"]') || { textContent: "" }).textContent.includes("depuis 45 ans")), `${n} : l'enseigne « depuis 45 ans »`);
  check(await panelIs(page, "Le grand cahier des plans", 15000), `${n} : le grand cahier des plans`);
  await shot(page, `${n}-a7-cahier`); await screen(page, `${n} cahier`);
  check((await page.$eval("#pnl .p-txt", e => e.textContent)).includes("toit"), `${n} : la dernière page montre un toit`);
  await tapSel(page, cdp, touch, '#pnl [data-b="ok"]');
  check(await panelIs(page, "Le quartier", 10000), `${n} : la carte après l'atelier`);
  check(await page.evaluate(() => !!document.querySelector('#pnl [data-tap="p:skatepark"] .halo')), `${n} : le skatepark brille`);
  await tapSel(page, cdp, touch, '#pnl [data-tap="p:atelier"]');
  check((await msg(page)).includes("rangé"), `${n} : l'atelier est rangé`);
  await tapSel(page, cdp, touch, '#pnl [data-tap="p:skatepark"]');
  check((await msg(page)).includes("1 projecteur"), `${n} : le skatepark dit ses projecteurs`);
  await shot(page, `${n}-a8-carte`); await screen(page, `${n} carte après l'atelier`);
  check((await page.$eval("#gt", e => e.textContent)) === "Le quartier", `${n} : le titre dit « Le quartier »`);

  // ce qui est noté pour l'adulte, et ce qui reste
  const S = await page.evaluate(() => window.__q.S());
  const nOk = id => (S.skills[id] && S.skills[id].ok.length) || 0;
  check(nOk("estimer") === 7 && nOk("nommer") === 3 && nOk("rapporteur") === 2 && nOk("equerre") === 1, `${n} : compétences notées (estimer ${nOk("estimer")}, nommer ${nOk("nommer")}, rapporteur ${nOk("rapporteur")}, équerre ${nOk("equerre")})`);
  check(S.skills.estimer.ok.filter(o => !o.a).length === 4, `${n} : 4 chutes rangées sans aide sur 7 (${S.skills.estimer.ok.map(o => o.a)})`);
  check(["estimer", "nommer", "rapporteur"].every(p => S.carnet.includes(p)), `${n} : le carnet garde les 3 pages (${S.carnet})`);
  check(S.pro.atelier === 1 && S.pro.at === "quartier" && S.story.moment === "atelier", `${n} : l'atelier est fait (${S.pro.at}, ${S.story.moment})`);
  // les répliques de l'histoire : dites dans l'ordre
  const need = ["at.tri", "at.ginette", "at.nommer", "at.rapporteur", "at.enseigne"].flatMap(id => SC.find(s => s.id === id).beats.filter(b => b.who && b.t && (b.k || "bulle") === "bulle").map(b => b.t));
  let j = 0; for (const t of said) if (j < need.length && NB(t) === need[j]) j++;
  check(j === need.length, `${n} : les ${need.length} répliques de l'atelier dites dans l'ordre (${j} ; manque « ${need[j]} »)`);
  for (const t of said) { check(W.wordCount(t) <= W.BUB_LONG, `${n} : bulle « ${t} »`); check(!W.judges(t), `${n} : mot qui juge dans « ${t} »`); }
  if (skipper) clearInterval(skipper); K.think(0);
  console.log(`    atelier joué par le test : ${Math.round((Date.now() - t0) / 1000)} s`);
  check(!errs.length, `${n} : erreurs de la page : ${errs.join(" | ")}`);
  await browser.close();
}

(async () => {
  W = await import(SRC("words.js")); K.setW(W); SC = (await import(SRC("scenes.js"))).SCENES; AT = await import(SRC("engine/atelier.js"));
  const only = process.argv[3];
  for (const s of [{ n: "414", w: 414, h: 896, touch: 1, think: 900 }, { n: "320", w: 320, h: 568, touch: 1, skip: 1 }, { n: "896couche", w: 896, h: 414, touch: 1, skip: 1 }, { n: "1024", w: 1024, h: 768, skip: 1 }])
    if (!only || only === s.n) await run(s);
  const { ok, err } = K.res();
  console.log(err.length ? `ATELIER 0 : ${err.length} PROBLÈME(S) sur ${ok + err.length}` : `ATELIER 0 : TOUT VA BIEN (${ok} vérifications)`);
  process.exit(err.length ? 1 : 0);
})();
