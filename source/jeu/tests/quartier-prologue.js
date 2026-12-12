// « L'atelier du quartier », étape 3 : le prologue et la rampe d'Inès joués comme un joueur, au doigt et à la souris,
// à 414 (iPhone XR), 320, 896 couché et 1024. Usage (depuis source/jeu/) :
//   (cd quartier && node build.mjs) && NODE_PATH=$(npm root -g) node tests/quartier-prologue.js [dossier des captures]
// Doit finir par « PROLOGUE : TOUT VA BIEN ». Puis regarder les captures.
// À 414, on ne saute aucune bulle : le temps jusqu'à la 1re grande victoire (la voiture saute) est mesuré.
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");
const { pathToFileURL } = require("url");
const OUT = process.argv[2] || "/tmp/quartier-prologue";
fs.mkdirSync(OUT, { recursive: true });
const URL = "file://" + path.join(__dirname, "..", "..", "..", "jeu", "quartier.html");
const SRC = p => pathToFileURL(path.join(__dirname, "..", "quartier", "src", p)).href;
const K = require("./quartier-kit.js")(OUT);
const { sleep, check, finger, mouse, scr, pscr, center, tapSel, tapPt, dragS, dragW, dragP, until, NB, bub, stepIs, panelIs, btnIs, has, waitSel, waitBub, msg, shot, pro, screen, carnetPage } = K;
let W, SC, R; // les mots, les scènes, la rampe (modules du jeu)

async function run(size) {
  const { n, w, h, touch, skip } = size; K.think(0);
  console.log(`— ${n} (${touch ? "doigt" : "souris"}${skip ? ", bulles passées" : ", toutes les bulles lues"})`);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); const errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" || m.type() === "warning") errs.push(m.text()); });
  const said = []; // les bulles dites, gardées par le test (même après un rechargement)
  await page.exposeBinding("__said", (_, t) => { if (said[said.length - 1] !== t) said.push(t); });
  await page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => { const b = document.getElementById("bub"); new MutationObserver(() => { const t = b.classList.contains("on") ? b.textContent : ""; if (t) window.__said(t); }).observe(b, { childList: true, characterData: true, subtree: true, attributes: true }); });
  });
  const cdp = await ctx.newCDPSession(page);
  await page.goto(URL); await page.evaluate(() => localStorage.clear()); said.length = 0; await page.reload(); await sleep(400);
  // passer les bulles (sauf à 414) : la même chose qu'un toucher sur la scène
  let skipper = null;
  if (skip) skipper = setInterval(() => page.evaluate(() => window.__q.wake()).catch(() => {}), 400);
  // 0. l'accueil : le teaser, puis la dernière image
  await sleep(2600); await shot(page, `${n}-0-teaser`);
  const tz = await page.evaluate(() => { const r = []; for (const t of [0, 2, 5, 8, 11, 13]) { window.__q.teaser.render(t); r.push(document.querySelector("#tz-bub").textContent); } return r; });
  check(tz[5] === "Bip… ?" && !tz[0], `${n} : le teaser finit sur « Bip… ? » (sans autre mot)`);
  await shot(page, `${n}-0-accueil`); await screen(page, `${n} accueil`);
  for (const id of ["tz", "h-go", "h-set"]) check(await page.$eval("#" + id, e => { const r = e.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1; }), `${n} : accueil, #${id} se voit en entier sans défiler`);
  const t0 = Date.now(); K.think(size.think || 0);
  await tapSel(page, cdp, touch, "#h-go");
  // 1. le look
  check(await panelIs(page, "Qui entre"), `${n} : le look`);
  const ps0 = await page.$eval("#lk-p", e => e.value);
  await tapSel(page, cdp, touch, '.swatch[data-k="tenue"][data-i="2"]');
  await tapSel(page, cdp, touch, '#lk-new');
  const ps1 = await page.$eval("#lk-p", e => e.value);
  check(ps1 && ps1 !== "" && /^[\p{L}\d' -]+$/u.test(ps1), `${n} : un pseudo inventé (${ps0} → ${ps1})`);
  const sweat = await page.evaluate(() => document.querySelector("#pnl .p-fig svg").innerHTML.includes("#B5452F"));
  check(sweat, `${n} : le sweat choisi se voit sur le dessin`);
  await shot(page, `${n}-1-look`); await screen(page, `${n} look`);
  await tapSel(page, cdp, touch, '#pnl [data-b="ok"]');
  const pseudo = await page.evaluate(() => window.__q.S().pseudo);
  check(pseudo === ps1, `${n} : le pseudo est gardé (${pseudo})`);
  // 2. la lettre : tirer le rabat
  check(await panelIs(page, "Une enveloppe"), `${n} : l'enveloppe`);
  await sleep(300); await shot(page, `${n}-2-enveloppe`); await screen(page, `${n} enveloppe`);
  const tip = await page.$eval('#pnl [data-drag="rabat"]', e => [+e.getAttribute("cx"), +e.getAttribute("cy")]);
  await dragP(page, cdp, touch, [tip, [204, 60], [240, 72]]);
  check(await panelIs(page, "La lettre d'Odette", 4000), `${n} : le rabat ouvert, la lettre sort`);
  const l1 = await page.$eval("#pnl .p-txt", e => e.textContent);
  check(l1.includes("Toi qui regardais par ma vitrine") && l1.includes("au bord de la mer"), `${n} : la lettre, page 1`);
  await shot(page, `${n}-2-lettre`); await screen(page, `${n} lettre`);
  await tapSel(page, cdp, touch, '#pnl [data-b="p2"]');
  const l2 = await page.$eval("#pnl .p-txt", e => e.textContent);
  check(l2.includes("apprends-lui à calculer") && l2.includes("Odette"), `${n} : la lettre, page 2`);
  await tapSel(page, cdp, touch, '#pnl [data-b="fin"]');
  // 3. le réveil
  check(await waitSel(page, '[data-tap="go:choix"]'), `${n} : le choix « Je suis ${pseudo} »`);
  const cl = await page.$eval('[data-tap="go:choix"]', e => e.getAttribute("aria-label"));
  check(cl === `Je suis ${pseudo}`, `${n} : le bouton dit « ${cl} »`);
  await shot(page, `${n}-3-reveil`); await screen(page, `${n} réveil`, '[data-tap="go:choix"]');
  await tapSel(page, cdp, touch, '[data-tap="go:choix"]');
  check(await waitBub(page, `${pseudo} ! Joli nom !`), `${n} : Bolt dit le pseudo`);
  // 4. le coffre
  check(await waitBub(page, "Touche le coffre", 25000), `${n} : « Touche le coffre. »`);
  await sleep(200); await shot(page, `${n}-4-coffre`); await screen(page, `${n} coffre`, '[data-tap="go:coffre"]');
  check(await page.evaluate(() => !!document.querySelector("#L-fx .gh")), `${n} : le doigt dessiné montre le coffre (1re fois)`);
  await tapSel(page, cdp, touch, '[data-tap="go:coffre"]');
  check(await waitSel(page, '[data-obj="mot"]'), `${n} : le mot d'Odette dans le coffre`);
  await sleep(500); await shot(page, `${n}-4-mot`);
  check(/Pour plus tard\./.test(await page.$eval('[data-obj="mot"]', e => e.textContent)), `${n} : « Pour plus tard. Mes amis ont les nombres. »`);
  // 5. les équerres
  check(await waitBub(page, "Pose la petite sur la grande", 25000), `${n} : « Pose la petite sur la grande. »`);
  await sleep(200); await shot(page, `${n}-5-equerres`); await screen(page, `${n} équerres`, '[data-drag="eq"]');
  await dragW(page, cdp, touch, [[258, 138], [200, 130], [148, 140]]);
  check(await waitBub(page, "Tu sais des trucs", 9000), `${n} : « Oh ! Tu sais des trucs, toi ! »`);
  await sleep(150); await shot(page, `${n}-5-meme-coin`); await screen(page, `${n} même coin`);
  // 6. la page « l'angle »
  check(await stepIs(page, "angle", 15000), `${n} : la page de l'angle`);
  await carnetPage(page, cdp, touch, n, "angle", "L'angle");
  // 7. Inès et Tom, le choix
  check(await waitSel(page, '[data-tap="go:choix"]', 30000), `${n} : le choix « Je m'en occupe »`);
  await shot(page, `${n}-6-ines`); await screen(page, `${n} Inès`, '[data-tap="go:choix"]');
  await tapSel(page, cdp, touch, '[data-tap="go:choix"]');
  // 8. le plan : toucher la pente (explication), puis le coin
  check(await panelIs(page, "Le plan de la rampe", 15000), `${n} : le plan`);
  await shot(page, `${n}-7-plan`); await screen(page, `${n} plan`);
  await tapSel(page, cdp, touch, '#pnl [data-tap="t:pente"]');
  check(/c'est la pente/.test(await msg(page)), `${n} : toucher la pente l'explique`);
  await tapSel(page, cdp, touch, '#pnl [data-tap="t:coin"]');
  check(await btnIs(page, "ok"), `${n} : le coin touché, « Compris »`);
  await tapSel(page, cdp, touch, '#pnl [data-b="ok"]');
  // 9. Bolt coupe à l'œil
  check(await waitBub(page, "Ça bascule", 25000), `${n} : « Oups. Ça bascule ! »`);
  await shot(page, `${n}-8-oeil`); await screen(page, `${n} à l'œil`);
  // 10. les pages « le degré » et « le demi-tour »
  check(await stepIs(page, "degre", 20000), `${n} : la page du degré`);
  await carnetPage(page, cdp, touch, n, "degre", "Le degré");
  check(await stepIs(page, "demitour", 5000), `${n} : la page du demi-tour`);
  await carnetPage(page, cdp, touch, n, "demitour", "Le demi-tour");
  // 11. le calcul : façon 1, des réponses pas encore justes (3 paliers), la calculette, les façons 2 et 3, la bonne réponse
  check(await panelIs(page, "Le carnet d'Odette", 5000) && (await page.$eval("#pnl .p-sub", e => e.textContent)).includes("La soustraction"), `${n} : le calcul`);
  await shot(page, `${n}-9-calcul`); await screen(page, `${n} calcul`);
  check(!(await has(page, '#pnl [data-b="ok"]')), `${n} : « Vérifier » attend qu'on ait posé le morceau`);
  await dragP(page, cdp, touch, [[86, 50], [60, 80], [52, 108]]);
  await sleep(200);
  await tapSel(page, cdp, touch, '#pnl [data-drag="morceau"]');
  check(await btnIs(page, "ok", 3000), `${n} : le morceau posé puis enlevé : le clavier arrive`);
  const type = async v => { for (let i = 0; i < 4; i++) if (await has(page, '#pnl [data-d="x"]')) await tapSel(page, cdp, touch, '#pnl [data-d="x"]'); for (const d of String(v)) await tapSel(page, cdp, touch, `#pnl [data-d="${d}"]`); };
  const wrongs = n === "414" || n === "1024" ? [215, 35, 100] : [150];
  for (let i = 0; i < wrongs.length; i++) {
    await type(wrongs[i]); await tapSel(page, cdp, touch, '#pnl [data-b="ok"]');
    const m = await msg(page), exp = R.palier(i + 1, wrongs[i]);
    check(m === exp, `${n} : ${wrongs[i]} → « ${m} » (attendu « ${exp} »)`);
    check(W.wordCount(m) <= 40 && !W.judges(m), `${n} : message de ${W.wordCount(m)} mots, sans mot qui juge`);
    if (i === 0) { await shot(page, `${n}-9-palier1`); await screen(page, `${n} palier 1`); }
  }
  if (wrongs.length === 3) {
    check((await msg(page)).includes("Ce n'est pas grave") && (await msg(page)).includes("145"), `${n} : 3e palier : la réponse à recopier`);
    check(await btnIs(page, "calc", 1000), `${n} : la calculette arrive après les aides (réglage « Après les aides »)`);
    await tapSel(page, cdp, touch, '#pnl [data-b="calc"]'); await tapSel(page, cdp, touch, '#pnl [data-op="-"]');
    check((await page.$eval("#pnl .kp-r", e => e.textContent)) === "= 145", `${n} : la calculette fait 180 − 35 = 145`);
    await shot(page, `${n}-9-palier3`); await screen(page, `${n} palier 3`);
  }
  await tapSel(page, cdp, touch, '#pnl [data-b="autre"]');
  check((await page.$eval("#pnl .p-sub", e => e.textContent)).includes("façon 2"), `${n} : calcul, façon 2`);
  for (let i = 0; i < 3; i++) await tapSel(page, cdp, touch, '#pnl [data-tap="b:saut"]');
  const f2 = NB(await page.$eval("#pnl .p-fig svg", e => e.textContent));
  check(f2.includes("+5") && f2.includes("+60") && f2.includes("+80") && f2.includes("5 + 60 + 80 = ?") && 5 + 60 + 80 === 145, `${n} : les 3 sauts 35 → 40 → 100 → 180 (${f2})`);
  await shot(page, `${n}-9-facon2`); await screen(page, `${n} calcul façon 2`);
  await tapSel(page, cdp, touch, '#pnl [data-b="autre"]');
  check((await page.$eval("#pnl .p-sub", e => e.textContent)).includes("façon 3"), `${n} : calcul, façon 3`);
  await type(150); const f3a = NB(await page.$eval("#pnl .p-fig svg", e => e.textContent));
  check(f3a.includes("35 + 150 = 185 : ça dépasse"), `${n} : recoller 150 : ça dépasse`);
  await type(145); const f3 = NB(await page.$eval("#pnl .p-fig svg", e => e.textContent));
  check(f3.includes("35 + 145 = 180 : toute la planche"), `${n} : recoller 145 : toute la planche`);
  await shot(page, `${n}-9-facon3`);
  await tapSel(page, cdp, touch, '#pnl [data-b="ok"]');
  check((await msg(page)).startsWith("✓ Juste : 180° − 35° = 145°"), `${n} : « ✓ Juste » (forme + mot)`);
  check(await btnIs(page, "scie"), `${n} : « Couper la planche »`);
  await shot(page, `${n}-9-juste`); await screen(page, `${n} juste`);
  if (n === "320") { // recharger ici : on reprend au calcul, déjà trouvé, puis la scie
    await page.reload(); await sleep(600);
    if (await has(page, "#h-go")) await tapSel(page, cdp, touch, "#h-go");
    check(await stepIs(page, "scie", 8000), `${n} : rechargé après la bonne réponse : on reprend à la scie`);
  } else await tapSel(page, cdp, touch, '#pnl [data-b="scie"]');
  // 12. la scie
  const P0 = await page.evaluate(() => window.__q.pro().geo.SP), knob = a => [P0[0] + 112 * Math.cos(a * Math.PI / 180), P0[1] - 112 * Math.sin(a * Math.PI / 180)], hdl = (a, pl = 0) => [P0[0] + (74 - 56 * pl) * Math.cos(a * Math.PI / 180), P0[1] - (74 - 56 * pl) * Math.sin(a * Math.PI / 180)];
  check(await waitBub(page, "Tourne la scie à 145°", 9000), `${n} : « Tourne la scie à 145°. »`);
  await sleep(300); await shot(page, `${n}-10-scie`);
  await screen(page, `${n} scie`, '[data-drag="knob"],[data-drag="poignee"],[data-tap="go:moins"],[data-tap="go:plus"]');
  const sawA = () => page.evaluate(() => window.__q.pro().saw().a);
  if (n === "414" || n === "1024") { // un toucher sur la poignée à 90° ne coupe pas (il redit la consigne) ; tirer à 150° coupe : la rampe bascule
    await tapPt(page, cdp, touch, await scr(page, hdl(90)));
    check(!(await page.evaluate(() => window.__q.pro().saw().cut)), `${n} : toucher la poignée à 90° ne coupe pas`);
    await dragW(page, cdp, touch, [knob(90), knob(120), knob(150)]);
    for (let k = 0; k < 12 && (await sawA()) !== 150; k++) await tapSel(page, cdp, touch, (await sawA()) < 150 ? '[data-tap="go:plus"]' : '[data-tap="go:moins"]');
    check((await sawA()) === 150, `${n} : la scie à 150°`);
    await dragW(page, cdp, touch, [hdl(150), hdl(150, .5), hdl(150, .95)]);
    check(await waitBub(page, "Ça bascule : 150 + 35 = 185", 9000), `${n} : couper à 150° : « Ça bascule : 150 + 35 = 185. » (150 + 35 = ${150 + 35})`);
    await shot(page, `${n}-11-bascule`); await screen(page, `${n} bascule`);
    check(await waitSel(page, '[data-tap="go:recoupe"]', 9000), `${n} : « Recouper »`);
    await tapSel(page, cdp, touch, '[data-tap="go:recoupe"]');
    check(await waitBub(page, "Tourne la scie à 145°", 9000), `${n} : recouper : retour à la scie`);
  }
  await dragW(page, cdp, touch, [knob(90), knob(120), knob(140), knob(145)]);
  for (let k = 0; k < 12 && (await sawA()) !== 145; k++) await tapSel(page, cdp, touch, (await sawA()) < 145 ? '[data-tap="go:plus"]' : '[data-tap="go:moins"]');
  check((await sawA()) === 145, `${n} : la scie à 145° (${await sawA()})`);
  check(await waitBub(page, "Tire la poignée", 6000), `${n} : « Tire la poignée vers le bas. »`);
  await shot(page, `${n}-10-poignee`); await screen(page, `${n} poignée`, '[data-drag="poignee"]');
  await dragW(page, cdp, touch, [hdl(145), hdl(145, .5), hdl(145, .95)]);
  check(await until(page, () => window.__q.pro().saw().cut === 145, null, 4000, "la coupe"), `${n} : coupé à 145°`);
  await sleep(500); await shot(page, `${n}-10-coupe`);
  // 13. l'essai : elle pose à plat ; la voiture
  check(await waitBub(page, "Elle pose à plat", 9000), `${n} : « Clac ! Elle pose à plat ! »`);
  await shot(page, `${n}-12-pose`);
  check(await waitSel(page, '[data-tap="go:choix"]', 20000), `${n} : « Lâcher la voiture »`);
  await screen(page, `${n} voiture`, '[data-tap="go:choix"]');
  await tapSel(page, cdp, touch, '[data-tap="go:choix"]');
  await sleep(1500); await shot(page, `${n}-12-saut`);
  check(await waitBub(page, "Trop fort", 9000), `${n} : « Trop fort ! »`);
  const win = (await pro(page)).win;
  check(win > 0, `${n} : la 1re grande victoire est notée`);
  console.log(`    1re grande victoire : ${(win / 60000).toFixed(1)} min de jeu (${skip ? "bulles passées" : "toutes les bulles lues"}, gestes du test)`);
  if (!skip) check(win < 5 * 60000, `${n} : victoire avant la 5e minute (${Math.round(win / 1000)} s)`);
  const lit = await page.evaluate(() => document.querySelectorAll("[data-k=projecteur].lit").length);
  check(lit === 1, `${n} : 1 projecteur rallumé sur 4 (${lit})`);
  check(await waitSel(page, '[data-tap="go:suite"]', 12000), `${n} : « Encore » / « Suite »`);
  await shot(page, `${n}-12-victoire`); await screen(page, `${n} victoire`, '[data-tap="go:suite"],[data-tap="go:encore"]');
  if (n === "414") { await tapSel(page, cdp, touch, '[data-tap="go:encore"]'); check(await waitSel(page, '[data-tap="go:suite"]', 9000), `${n} : « Encore » rejoue le saut`); }
  await tapSel(page, cdp, touch, '[data-tap="go:suite"]');
  // 14. la fiche pour Bolt : un tampon pas encore à sa place, puis les 3
  check(await panelIs(page, "La fiche pour Bolt", 15000), `${n} : la fiche`);
  await shot(page, `${n}-13-fiche`); await screen(page, `${n} fiche`);
  await tapSel(page, cdp, touch, '#pnl .tampon[data-t="2"]');
  const fm = await msg(page);
  check(fm.includes("« Donc » écrit le calcul") && fm.includes("ce que le plan montre"), `${n} : « Donc » sur la 1re ligne : pourquoi (${fm})`);
  for (const k of [0, 1]) await tapSel(page, cdp, touch, `#pnl .tampon[data-t="${k}"]`);
  await tapSel(page, cdp, touch, '#pnl .mot');
  check((await msg(page)).includes("demi-tour"), `${n} : « supplémentaires » touché : ce que le mot veut dire`);
  await shot(page, `${n}-13-supplementaires`); await screen(page, `${n} supplémentaires`);
  await tapSel(page, cdp, touch, '#pnl .tampon[data-t="2"]');
  const rows = (await page.$$eval("#pnl .fl", r => r.map(e => e.textContent))).map(NB);
  check(rows.length === 3 && rows[0].startsWith("Sur le plan") && rows[1].startsWith("Toujours vrai") && rows[2].startsWith("Donc") && rows[2].includes("180° − 35° = 145°"), `${n} : la fiche, 3 tampons dans l'ordre (${rows.join(" | ")})`);
  await shot(page, `${n}-13-fiche-prete`); await screen(page, `${n} fiche prête`);
  await tapSel(page, cdp, touch, '#pnl [data-b="ok"]');
  check(await waitBub(page, "mon rangement", 25000), `${n} : « C'est… mon rangement. »`);
  // 15. la carte, le carnet
  check(await panelIs(page, "Le quartier", 15000), `${n} : la carte`);
  await tapSel(page, cdp, touch, '#pnl [data-tap="p:skatepark"]');
  check((await msg(page)).includes("1 projecteur allumé sur 4"), `${n} : la carte dit 1 projecteur sur 4`);
  await tapSel(page, cdp, touch, '#pnl [data-tap="p:stade"]');
  check((await msg(page)).includes("éteint pour l'instant"), `${n} : un lieu éteint le dit`);
  await shot(page, `${n}-14-carte`); await screen(page, `${n} carte`);
  check(await has(page, "#carnet"), `${n} : le carnet en haut`);
  await tapSel(page, cdp, touch, '#pnl [data-b="carnet"]');
  const pages = await page.$$eval("#car-list [data-p]", b => b.map(e => e.dataset.p));
  check(pages.join() === "angle,degre,demitour,soustraction", `${n} : le carnet garde 4 pages (${pages})`);
  await tapSel(page, cdp, touch, '#car-list [data-p="demitour"]');
  check(await has(page, '#car-page [data-b="ok"]'), `${n} : une page revue se ferme tout de suite`);
  check(!(await has(page, "#car-list")), `${n} : la liste des pages se cache quand une page est ouverte`);
  check(await page.$eval("#car-page .p-t", e => e.textContent.trim()) === "Le demi-tour", `${n} : une page revue porte son nom (pas 2 fois « Le carnet d'Odette »)`);
  await shot(page, `${n}-14-carnet`);
  await tapSel(page, cdp, touch, '#car-page [data-b="ok"]'); await tapSel(page, cdp, touch, '#car-x');
  check(await page.evaluate(() => !!document.querySelector('#pnl [data-tap="p:atelier"] .halo')), `${n} : sur la carte, l'atelier brille (le lieu qui attend)`);
  await tapSel(page, cdp, touch, '#pnl [data-tap="p:atelier"]');
  check(await stepIs(page, "tri", 8000), `${n} : toucher l'atelier sur la carte ouvre l'atelier`);
  // les répliques de l'histoire : toutes dites, dans l'ordre, chacune une fois au moins
  const need = ["pr.reveil", "pr.coffre", "pr.sais", "ra.ines", "ra.oeil", "ra.voiture", "ra.pourquoi"].flatMap(id => SC.find(s => s.id === id).beats.filter(b => b.who && b.t && (b.k || "bulle") === "bulle").map(b => b.t.replace(/\{pseudo\}/g, pseudo)));
  let j = 0; for (const t of said) if (j < need.length && t.replace(/ /g, " ") === need[j]) j++;
  check(j === need.length, `${n} : les ${need.length} répliques de l'histoire dites dans l'ordre (${j} ; manque « ${need[j]} » ; dites : ${said.slice(0, 4).join(" | ")}…)`);
  for (const t of said) { check(W.wordCount(t) <= W.BUB_LONG, `${n} : bulle « ${t} »`); check(!W.judges(t), `${n} : mot qui juge dans « ${t} »`); }
  // ce qui est noté pour l'adulte (jamais montré au joueur)
  const sk = await page.evaluate(() => window.__q.S().skills);
  check(["soustraction", "justifier", "plat"].every(k => sk[k] && sk[k].ok.length >= 1) && sk.angle && sk.angle.seen && sk.degre && sk.degre.seen, `${n} : compétences notées (${Object.keys(sk)})`);
  check((await page.evaluate(() => window.__q.S().story.moment)) === "atelier", `${n} : l'histoire passe au moment « atelier »`);
  if (skipper) clearInterval(skipper); K.think(0);
  console.log(`    partie jouée par le test : ${Math.round((Date.now() - t0) / 1000)} s`);
  check(!errs.length, `${n} : erreurs de la page : ${errs.join(" | ")}`);
  await browser.close();
}

(async () => {
  W = await import(SRC("words.js")); K.setW(W); SC = (await import(SRC("scenes.js"))).SCENES; R = await import(SRC("engine/rampe.js"));
  const only = process.argv[3];
  for (const s of [{ n: "414", w: 414, h: 896, touch: 1, think: 1200 }, { n: "320", w: 320, h: 568, touch: 1, skip: 1 }, { n: "896couche", w: 896, h: 414, touch: 1, skip: 1 }, { n: "1024", w: 1024, h: 768, skip: 1 }])
    if (!only || only === s.n) await run(s);
  const { ok, err } = K.res();
  console.log(err.length ? `PROLOGUE : ${err.length} PROBLÈME(S) sur ${ok + err.length}` : `PROLOGUE : TOUT VA BIEN (${ok} vérifications)`);
  process.exit(err.length ? 1 : 0);
})();
