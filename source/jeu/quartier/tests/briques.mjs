/* Les tests des briques, sans navigateur : node tests/briques.mjs (depuis source/jeu/quartier). Doit finir par « BRIQUES : TOUT VA BIEN ».
   Chaque calcul est refait par le test (les maths refaites), chaque texte passe la liste des mots qui jugent. */
import { bench, cross, sawSplit, polyAngles, corner, angleAt, AMIN, R } from "../src/engine/geo.js";
import { REL, solve, redac, angName, sharedVertices } from "../src/engine/angles.js";
import { calcParse } from "../src/engine/calc.js";
import { createStore, defaults, KEY } from "../src/save.js";
import { SKILLS, record, discover, level, due, MATERIAL, WORDS } from "../src/skills.js";
import { pseudoIdea, cleanPseudo, pickVoice, PSEUDO_WORDS, sayText } from "../src/settings.js";
import { createDirector, readMs } from "../src/director.js";
import { LINES, MOMENTS, WHO, line } from "../src/dialogs.js";
import { RECIPES, checkRecipe, GESTURES, FAMILIES } from "../src/recipes.js";
import { placeBubble } from "../src/bubble.js";
import { fitView } from "../src/camera.js";
import { wordCount, judges, badStyle, BUB_MAX, BUB_LONG } from "../src/words.js";
import { pose, pasjuste, sbtn, GRAMMAR } from "../src/draw.js";
import { VOICES, syllables } from "../src/sound.js";
import { KINDS, kindOf, CHUTES, squareSays, triWhy, NOM_PIECES, NOM_ASKS, vertexOf, namesOf, askName, nomWhy, rows, poses, snapPose, RAP_PIECES, rapWhy, rapCheck, rapAid, norm360 } from "../src/engine/atelier.js";
import { RAMPE, SAW, cutAt, keptPiece, chutePiece, rampePlan, flapAngle, jumps, calc, whySub, palier, FICHE_RAMPE } from "../src/engine/rampe.js";

let fails = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) { fails++; console.log("  ÉCHEC :", msg); } };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg} : ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`);
const sec = t => console.log("— " + t);

sec("1. Le moteur de la scie (repris de atelier.html)");
const B = bench();
for (let a = AMIN; a < 90; a++) {
  const cut = sawSplit(B, { endT: 270, endB: 270 }, a, 1), c = cross(B, a, 1);
  const piece = [[0, B.y0], [c.xt, B.y0], [c.xb, B.y1], [0, B.y1]];
  const pa = polyAngles(piece), ca = polyAngles(cut.poly);
  ok(pa[1] === a && pa[2] === 180 - a, `la pièce coupée à ${a}° a sa pointe à ${a}° (${pa})`);
  ok(ca.includes(180 - a) && ca.includes(a) || a === 90, `la chute à ${a}° (${ca})`);
  ok(Math.round(pa.reduce((s, v) => s + v, 0)) === 360, `les 4 angles de la pièce font 360 (${a}°)`);
}
eq(polyAngles(sawSplit(B, { endT: 270, endB: 270 }, 45, 1).poly), [135, 90, 90, 45], "la chute à 45°");
for (let a = AMIN; a < 90; a++) { const g = corner([0, 0], 30, a); ok(g.closes === (a === 45) && g.sum === 2 * a && g.gap === 90 - 2 * a, `le coin à ${a}° : ${g.sum}`); }
ok(Math.abs(angleAt([0, 0], [1, 0], [0, 1]) - 90) < 1e-9, "angleAt 90");

sec("2. Les maths du chapitre et la fiche de chantier (chaque « Donc » refait par la calculette)");
const A3 = (v, a, b, val) => ({ v, a, b, val });
const cases = [
  { rel: "plat", sait: "A, B et D sont alignés", angles: { x: A3("B", "A", "C", 35), y: A3("B", "C", "D") }, known: ["x"], target: "y", v: 145,
    want: ["On sait que A, B et D sont alignés et ^ABC^ = 35°.", "^ABC^ et ^CBD^ sont supplémentaires.", "Donc ^CBD^ = 180° − 35° = 145°."] },
  { rel: "droit", sait: "le coin est droit", angles: { x: A3("O", "A", "M", 25), y: A3("O", "M", "B") }, known: ["x"], target: "y", v: 65 },
  { rel: "triangle", sait: "", angles: { a: A3("A", "B", "C", 60), b: A3("B", "A", "C", 50), c: A3("C", "A", "B") }, known: ["a", "b"], target: "c", v: 70,
    want: ["On sait que ^BAC^ = 60° et ^ABC^ = 50°.", "^BAC^ + ^ABC^ + ^ACB^ = 180°.", "Donc ^ACB^ = 180° − 60° − 50° = 70°."] },
  { rel: "opposes", sait: "(AB) et (CD) se coupent en O", angles: { x: A3("O", "A", "C", 40), y: A3("O", "B", "D") }, known: ["x"], target: "y", v: 40 },
  { rel: "corresp", sait: "(d) // (d')", angles: { x: A3("E", "A", "F", 75), y: A3("G", "E", "H") }, known: ["x"], target: "y", v: 75 },
  { rel: "alternes", sait: "(d) // (d')", angles: { x: A3("E", "A", "F", 62), y: A3("G", "B", "H") }, known: ["x"], target: "y", v: 62 },
  { rel: "tour", sait: "", angles: { a: A3("O", "A", "B", 100), b: A3("O", "B", "C", 120), c: A3("O", "C", "A") }, known: ["a", "b"], target: "c", v: 140 },
  { rel: "colles", sait: "^AOB^ et ^BOC^ sont adjacents", angles: { a: A3("O", "A", "B", 30), b: A3("O", "B", "C", 45), c: A3("O", "A", "C") }, known: ["a", "b"], target: "c", v: 75 },
  { rel: "bissectrice", how: "moitie", sait: "(OM) est la bissectrice de ^AOB^", angles: { w: A3("O", "A", "B", 90), h: A3("O", "A", "M") }, known: ["w"], target: "h", v: 45 },
  { rel: "bissectrice", how: "double", sait: "(OM) est la bissectrice de ^AOB^", angles: { h: A3("O", "A", "M", 35), w: A3("O", "A", "B") }, known: ["h"], target: "w", v: 70 }
];
for (const f of cases) {
  const r = redac(f);
  ok(r.v === f.v, `${f.rel} : ${r.v} attendu ${f.v}`);
  if (f.want) eq([r.s, r.o, r.d], f.want, `${f.rel} : les 3 lignes`);
  const m = /= ([^=]+) = (\d+)°\.$/.exec(r.d) || /= (\d+)°\.$/.exec(r.d);
  if (/[−+÷×]/.test(r.d)) { const calc = /= ([^=]*[−+÷×][^=]*) = (\d+)°\.$/.exec(r.d); ok(calc && calcParse(calc[1]).v === +calc[2] && +calc[2] === f.v, `${f.rel} : calcul refait « ${r.d} »`); }
  else ok(m && +m[m.length - 1] === f.v, `${f.rel} : égalité « ${r.d} »`);
  ok(r.s.startsWith("On sait que") && r.d.startsWith("Donc "), `${f.rel} : On sait que / Donc`);
  f.known.forEach(k => ok(r.s.includes(f.angles[k].val + "°"), `${f.rel} : la mesure connue ${f.angles[k].val}° est dans « Sur le plan »`));
  [r.s, r.o, r.d, r.h].forEach(t => t && ok(!judges(t), `${f.rel} : mot qui juge dans « ${t} »`));
  if (REL[f.rel].mot && REL[f.rel].mot !== "adjacents") ok(r.o && r.o.includes(REL[f.rel].mot), `${f.rel} : le nom de la relation`);
  ok(REL[f.rel].par ? r.s.includes("//") : true, `${f.rel} : les parallèles dans « Sur le plan »`);
}
eq(solve("plat", [180]), null, "pas d'angle nul");
// Le réglage « 1 lettre » : un sommet qui porte plusieurs angles garde ses 3 lettres
const sh = sharedVertices({ x: A3("B", "A", "C"), y: A3("B", "C", "D"), z: A3("E", "D", "F") });
eq([angName(A3("B", "A", "C"), "1", sh), angName(A3("E", "D", "F"), "1", sh), angName(A3("E", "D", "F"), "3", sh)], ["ABC", "E", "DEF"], "noms en 1 lettre / 3 lettres");
eq(redac(cases[2], "1").d, "Donc ^C^ = 180° − 60° − 50° = 70°.", "triangle en 1 lettre (3 sommets différents)");
eq(redac(cases[0], "1").o, "^ABC^ et ^CBD^ sont supplémentaires.", "même sommet B : 3 lettres gardées en mode 1 lettre");

sec("3. La calculette");
eq(calcParse("180 − 35").v, 145, "180 − 35"); eq(calcParse("90 : 2").v, 45, "90 : 2"); eq(calcParse("180-(60+50)").v, 70, "parenthèses");
eq(calcParse("2 × 35°").v, 70, "× et °"); eq(calcParse("3,5+1,5").v, 5, "virgule"); eq(calcParse("-35+180").v, 145, "moins devant");
ok(calcParse("180 −").err && calcParse("abc").err && calcParse("(1+2").err && calcParse("4/0").err && calcParse("").err, "les erreurs ont une phrase");
[calcParse("180 −").err, calcParse("abc").err, calcParse("(1+2").err].forEach(t => ok(!judges(t), "phrase de la calculette sans mot qui juge"));

sec("4. La sauvegarde (quartier-v1)");
const mem = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m }; };
let st0 = mem(), sto = createStore(st0); sto.load();
eq(sto.S, defaults(), "sans sauvegarde : les valeurs par défaut");
sto.S.pseudo = "Copeau Turbo"; sto.S.set.noms = "1"; sto.save();
let sto2 = createStore(st0); sto2.load(); ok(sto2.S.pseudo === "Copeau Turbo" && sto2.S.set.noms === "1", "relue après rechargement");
st0.setItem(KEY, JSON.stringify({ v: 1, pseudo: "Rabot", set: { sons: 0 } }));
sto2.load(); ok(sto2.S.pseudo === "Rabot" && sto2.S.set.sons === 0 && sto2.S.set.bips === 1 && Array.isArray(sto2.S.coffre), "un champ ajouté plus tard prend sa valeur par défaut");
st0.setItem(KEY, "{abîmé");
sto2.load(); ok(sto2.damaged && st0.getItem(KEY + "-abime") === "{abîmé" && sto2.S.pseudo === "", "une sauvegarde abîmée est mise de côté, jamais effacée");
const full = { getItem: () => null, setItem: () => { throw new Error("plein"); } };
const sto3 = createStore(full); sto3.load(); ok(sto3.save() === false && sto3.memOnly, "stockage plein : on garde en mémoire");
sto.markDay("2026-12-12"); sto.markDay("2026-12-12"); eq(sto.S.days, ["2026-12-12"], "un jour compté une fois");

sec("5. Le suivi des compétences (caché au joueur)");
const P = defaults();
eq(level(P, "plat"), "vu0", "pas encore vu"); discover(P, "plat"); eq(level(P, "plat"), "decouvert", "découvert");
record(P, "plat", { aid: 2, sit: "rampe", day: "2026-12-12" }); eq(level(P, "plat"), "aide", "avec aide");
record(P, "plat", { aid: 0, sit: "rampe", day: "2026-12-12" }); eq(level(P, "plat"), "seul", "seul");
record(P, "plat", { aid: 0, sit: "banc", day: "2026-12-12" }); record(P, "plat", { aid: 0, sit: "etagere", day: "2026-12-12" });
eq(level(P, "plat"), "seul", "3 situations mais 1 seul jour : pas encore maîtrisé");
record(P, "plat", { aid: 0, sit: "banc", day: "2026-12-14" }); eq(level(P, "plat"), "seul", "2 jours mais pas encore expliqué");
record(P, "plat", { aid: 0, sit: "banc", day: "2026-12-14", fiche: true }); eq(level(P, "plat"), "maitrise", "maîtrisé");
record(P, "plat", { aid: 3, sit: "x", day: "2026-12-15" }); eq(level(P, "plat"), "maitrise", "une aide plus tard ne fait jamais reculer");
["a", "b", "c"].forEach((s, i) => record(P, "rapporteur", { aid: 0, sit: s, day: "2026-12-1" + (i % 2) }));
eq(level(P, "rapporteur"), "maitrise", "une compétence sans fiche : maîtrisée sans « expliqué »");
eq(Object.values(MATERIAL).filter(Boolean), ["carton", "carton", "bois", "metal"], "les gabarits grandissent : carton, bois, métal");
record(P, "droit", { aid: 1, sit: "a", day: "2026-12-10" });
ok(due(P, "droit", "2026-12-14") && !due(P, "droit", "2026-12-11") && !due(P, "plat", "2026-12-30"), "à revoir après 3 jours (jamais une compétence maîtrisée)");
ok(SKILLS.length === new Set(SKILLS.map(s => s.id)).size && Object.values(WORDS).every(w => !judges(w)), "compétences uniques, mots sans jugement");
ok(judges("L'angle nul fait 0°.") === null && judges("Les angles nuls et plats.") === null, "« angle nul » est un nom de maths : il ne juge personne");
ok(judges("C'est nul.") === "nul" && judges("Un coin nul, ce coin.") === "nul", "« nul » qui ne nomme pas un angle reste attrapé");
let threw = false; try { record(P, "inconnue", {}); } catch (e) { threw = true; } ok(threw, "une compétence inconnue est refusée");

sec("6. Réglages : pseudo, voix");
let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
for (let i = 0; i < 200; i++) { const p = pseudoIdea(rnd); ok(cleanPseudo(p) === p && !judges(p) && p.length <= 16, `pseudo « ${p} »`); }
PSEUDO_WORDS.forEach(w => ok(!judges(w), "mot du pseudo " + w));
eq([cleanPseudo("  Léa  <b>42</b> !! "), cleanPseudo("Un pseudo vraiment très long"), cleanPseudo("<>")], ["Léa b42b", "Un pseudo vraime", ""], "pseudo nettoyé");
eq(pickVoice([{ name: "eSpeak French", lang: "fr" }, { name: "Microsoft Hortense", lang: "fr-FR" }]), null, "pas de bonne voix : pas de lecture");
eq(pickVoice([{ name: "Amélie", lang: "fr-CA" }, { name: "Thomas", lang: "fr-FR" }, { name: "Google UK", lang: "en-GB" }]).name, "Thomas", "la voix française de France d'abord");
eq(pickVoice([{ name: "Google français", lang: "fr-FR" }, { name: "Audrey (améliorée)", lang: "fr-FR" }]).name, "Audrey (améliorée)", "une voix améliorée d'abord");
eq(sayText("Donc ^CBD^ = 180° − 35° = 145°."), "Donc l'angle C B D  égale  180 degrés  moins  35 degrés  égale  145 degrés.", "la voix lit les angles et les signes");

sec("7. Le metteur en scène : une chose à la fois");
{
  let vt = 0; const shown = [];
  const D = createDirector({ say: b => shown.push(b.say), clear: () => shown.push("—"), sleep: ms => new Promise(r => setTimeout(r, 1)) });
  await D.play([{ say: "Un" }, { wait: 300 }, { say: "Deux" }, { do: async () => { shown.push("fait"); } }]);
  eq(shown, ["Un", "Deux", "fait"], "dans l'ordre");
  const L = D.log; let over = false; for (let i = 1; i < L.length; i++) if (L[i].start < L[i - 1].end) over = true;
  ok(!over, "aucune chose ne commence avant la fin de la précédente");
  shown.length = 0;
  const p1 = D.play([{ say: "A" }, { say: "B" }, { say: "C" }]);
  await new Promise(r => setTimeout(r, 0)); D.cut();
  const r1 = await p1; ok(r1 === false && !shown.includes("C"), "le joueur agit : la suite est coupée (" + shown + ")");
  shown.length = 0;
  const q1 = D.play([{ say: "X" }, { say: "Y" }]); const q2 = D.play([{ say: "Z" }]);
  const [a1, a2] = await Promise.all([q1, q2]); ok(a1 === false && a2 === true && !shown.includes("Y"), "une nouvelle suite remplace l'ancienne");
  ok(readMs("Pose la planche sur l'établi.") >= 2500 && readMs("Pose la planche sur l'établi.") <= 4800, "le temps de lire dépend du nombre de mots");
}

sec("8. Les répliques : 6 mots, aucun mot qui juge, un moment chacune");
const ids = new Set();
for (const l of LINES) {
  ok(!ids.has(l.id), "réplique en double " + l.id); ids.add(l.id);
  ok(MOMENTS.includes(l.m) || l.m === "essai", `${l.id} : moment ${l.m}`);
  ok(WHO.includes(l.who) && VOICES[l.who], `${l.id} : qui parle ${l.who}`);
  const t = line(l.id, { pseudo: "Copeau Turbo", a: "40°", s: "80°", n: "ABC" });
  ok(wordCount(t) <= (l.long ? BUB_LONG : BUB_MAX), `${l.id} : ${wordCount(t)} mots « ${t} »`);
  ok(!judges(t) && !badStyle(t), `${l.id} : mot qui juge « ${t} »`);
  ok(!/\{\w+\}/.test(t), `${l.id} : un trou pas rempli`);
}
ok(syllables("Bip ! Salut Copeau Turbo !") >= 2, "des syllabes chantées");

sec("9. Les recettes");
for (const [id, r] of Object.entries(RECIPES)) eq(checkRecipe(r), [], "recette " + id);
const broken = JSON.parse(JSON.stringify(RECIPES["coin-essai"])); broken.pieces[1].a = 40; broken.steps[1].a = 20; broken.steps.push({ g: "voler" });
ok(checkRecipe(broken).length === 3, "une recette abîmée est attrapée (" + checkRecipe(broken).join(" ; ") + ")");
ok(GESTURES.length === 8 && FAMILIES.length === 8, "8 gestes, 8 familles");

sec("10. La bulle et la caméra");
for (let i = 0; i < 300; i++) {
  const sw = 300 + rnd() * 700, sh = 300 + rnd() * 600, bw = 120 + rnd() * 120, bh = 40 + rnd() * 40;
  const a = { x: 30 + rnd() * (sw - 60), y: 30 + rnd() * (sh - 60) }, av = { x: a.x - 25, y: a.y - 25, w: 50, h: 50 };
  const r = placeBubble(a, bw, bh, sw, sh, av);
  ok(r.x >= 5.9 && r.y >= 5.9 && r.x + bw <= sw - 5.9 && r.y + bh <= sh - 5.9, "bulle dans la scène");
  const w = Math.min(r.x + bw, av.x + av.w) - Math.max(r.x, av.x), h = Math.min(r.y + bh, av.y + av.h) - Math.max(r.y, av.y);
  ok(!(w > 0 && h > 0), `bulle sur la zone active (${a.x.toFixed(0)},${a.y.toFixed(0)} dans ${sw.toFixed(0)}×${sh.toFixed(0)})`);
}
// plusieurs zones actives (la scie : le cadran, la poignée, les boutons) : la bulle n'en couvre aucune, et reste près du point visé
let near = 0;
for (let i = 0; i < 300; i++) {
  const sw = 300 + rnd() * 700, sh = 380 + rnd() * 500, bw = 150 + rnd() * 80, bh = 40 + rnd() * 30;
  const zs = [0, 1, 2].map(() => ({ x: rnd() * (sw - 90), y: rnd() * (sh - 90), w: 30 + rnd() * 60, h: 30 + rnd() * 60 }));
  const z = zs[0], a = { x: z.x + z.w / 2, y: z.y + z.h / 2 };
  const free = (() => { for (let y = 6; y + bh <= sh - 6; y += 8) for (let x = 6; x + bw <= sw - 6; x += 8) if (zs.every(r => Math.min(x + bw, r.x + r.w) <= Math.max(x, r.x) || Math.min(y + bh, r.y + r.h) <= Math.max(y, r.y))) return true; return false; })();
  if (!free) continue;
  const r = placeBubble(a, bw, bh, sw, sh, zs);
  const cov = zs.some(q => Math.min(r.x + bw, q.x + q.w) - Math.max(r.x, q.x) > .5 && Math.min(r.y + bh, q.y + q.h) - Math.max(r.y, q.y) > .5);
  if (!cov) near++;
}
ok(near >= 270, `plusieurs zones : la bulle n'en couvre aucune presque toujours (${near}/300)`);
ok(placeBubble({ x: 100, y: 100 }, 120, 40, 400, 400, null).y < 100, "sans zone : la bulle va au-dessus du point visé");
for (const asp of [.5, .75, 1, 1.4, 2.4]) {
  const f = { x: 420, y: 18, w: 345, h: 268 }, v = fitView(f, asp, { x: -200, y: -320, w: 1600, h: 960 });
  ok(Math.abs(v.w / v.h - asp) < 1e-9 && v.x <= f.x + 1e-9 && v.y <= f.y + 1e-9 && v.x + v.w >= f.x + f.w - 1e-9 && v.y + v.h >= f.y + f.h - 1e-9, `la caméra montre tout le cadre (forme ${asp})`);
}

sec("11. La grammaire visuelle");
ok(!/dasharray/.test(pose([[0, 0], [1, 0], [1, 1]])), "« pose ici » n'a jamais de pointillés");
ok(/dasharray/.test(pasjuste([[0, 0], [1, 0], [1, 1]])) && /#D9661A/i.test(pasjuste([[0, 0], [1, 0], [1, 1]])), "« pas encore juste » = pointillés orange");
ok(!/#D9661A|#E07A1F/i.test(sbtn("x", "Suivant", 0, 0)), "un bouton de la suite n'est pas orange (l'orange dit « donné »)");
ok(GRAMMAR.length >= 8, "le dictionnaire des signes");

sec("12. L'étape 3 : la scie de l'atelier, la rampe, la soustraction (maths refaites)");
for (let a = SAW.min; a <= SAW.max; a++) {
  const k = polyAngles(keptPiece(0, 120, 0, 30, a)), c = polyAngles(chutePiece(260, 120, 0, 30, a));
  ok(Math.abs(k[1] - a) < 1e-6 && Math.abs(k[2] - (180 - a)) < 1e-6, `scie à ${a} : la pièce gardée a un coin de ${a}° en haut et ${180 - a}° en bas (${k.map(v => v.toFixed(1))})`);
  ok(Math.abs(k[1] + c[0] - 180) < 1e-6, `scie à ${a} : sur le bord du haut, la pièce et la chute font un demi-tour`);
}
ok(Math.abs(cutAt(0, 0, 30, 90).bot[0]) < 1e-9, "scie à 90 : la coupe est droite");
{ const P = rampePlan(), ang = (u, v, w) => angleAt(v, u, w);
  ok(Math.abs(ang(P.A, P.B, P.C) - 35) < 1e-6, `le plan : la pente fait 35° (${ang(P.A, P.B, P.C)})`);
  ok(Math.abs(ang(P.C, P.B, P.D) - 145) < 1e-6, `le plan : le coin fait 145° (${ang(P.C, P.B, P.D)})`);
  ok(RAMPE.tout - RAMPE.pente === RAMPE.coin && ang(P.A, P.B, P.D) > 179.99, "A, B, D sur le sol : un demi-tour, 35 + 145 = 180"); }
{ const H = [0, 0], e1 = [.8, .35], e2 = [0, -1];
  ok(flapAngle([80, 35], H, e1, e2) < 1, "le rabat fermé : 0");
  ok(Math.abs(flapAngle([0, -50], H, e1, e2) - 90) < 1, "le rabat debout : 90");
  ok(flapAngle([-80, -35], H, e1, e2) > 179, "le rabat ouvert à plat : 180");
  let last = -1, mono = true; for (let t = 0; t <= 180; t += 5) { const v = flapAngle([Math.cos(R(t)) * e1[0] * 60 + Math.sin(R(t)) * e2[0] * 60, Math.cos(R(t)) * e1[1] * 60 + Math.sin(R(t)) * e2[1] * 60], H, e1, e2); if (v < last - 1e-6) mono = false; last = v; }
  ok(mono, "le rabat : plus on l'ouvre, plus l'ouverture grandit"); }
eq(jumps(35, 180), [[35, 40, 5], [40, 100, 60], [100, 180, 80]], "compter ce qui manque : 35 → 40 → 100 → 180");
ok(jumps(35, 180).reduce((s, j) => s + j[2], 0) === 145, "5 + 60 + 80 = 145");
for (let a = 1; a < 180; a++) ok(jumps(a, 180).reduce((s, j) => s + j[2], 0) === 180 - a, `les sauts de ${a} à 180 font ${180 - a}`);
ok(calc(180, "-", 35) === 145 && calc(180, "+", 35) === 215, "la calculette : 180 − 35 = 145 ; 180 + 35 = 215");
ok(whySub(145).k === "ok", "145 : juste");
for (let v = 0; v <= 400; v++) {
  if (v === 145) continue;
  const w = whySub(v);
  ok(w.k !== "ok", `${v} n'est pas pris pour juste`);
  for (const n of [1, 2, 3]) {
    const t = palier(n, v);
    ok(!judges(t) && !badStyle(t), `palier ${n} pour ${v} : mot qui juge (${t})`);
    ok(wordCount(t) <= 40, `palier ${n} pour ${v} : ${wordCount(t)} mots (40 au plus)`);
    // chaque nombre écrit après « Recolle : » est refait
    const m = /Recolle : (\d+) \+ (\d+) = (\d+)/.exec(t); if (m) ok(+m[1] + +m[2] === +m[3], `palier ${n} pour ${v} : ${m[0]}`);
  }
  ok(/145/.test(palier(3, v)), `palier 3 pour ${v} : la réponse à recopier`);
}
ok(/ajouté/.test(whySub(215).t) && /morceau/.test(whySub(35).t) && /toute la planche/.test(whySub(180).t) && whySub(155).k === "presque", "les pièges reconnus : 215 (ajouté), 35, 180, 155 (presque)");
eq(FICHE_RAMPE.map(f => f.n), ["Sur le plan", "Toujours vrai", "Donc"], "la fiche : les 3 tampons, dans l'ordre");
ok(/180° − 35° = 145°/.test(FICHE_RAMPE[2].l) && 180 - 35 === 145, "la fiche : le calcul refait");
ok(FICHE_RAMPE.every(f => !/\^/.test(f.l)), "la fiche de la rampe : pas de nom en 3 lettres (appris juste après, dans l'atelier)");

sec("13. Le lieu 0 : l'atelier (tri, noms, rapporteur)");
// le tri : chaque chute a son bac, refait à la main ; les 4 bacs servent ; le piège de 84° a l'air droit
eq([30, 89, 90, 91, 179, 180].map(kindOf), ["aigu", "aigu", "droit", "obtus", "obtus", "plat"], "aigu < 90 = droit < obtus < 180 = plat");
ok(new Set(CHUTES.map(c => kindOf(c.a))).size === 4, "le tas de chutes a des pièces pour les 4 bacs");
ok(CHUTES.filter(c => c.trap).length === 1 && CHUTES.find(c => c.trap).a === 84 && kindOf(84) === "aigu", "le piège : 84°, aigu, il a l'air droit");
eq([84, 90, 120].map(squareSays), ["dedans", "colle", "jour"], "l'équerre : le bois passe dessous, colle, ou laisse du jour");
for (const c of CHUTES) for (const b of KINDS.map(k => k.k)) {
  const w = triWhy(c.a, b);
  if (b === kindOf(c.a)) ok(w === null, `tri ${c.a}° dans ${b} : juste`);
  else { ok(typeof w === "string" && w.length > 10 && !judges(w), `tri ${c.a}° dans ${b} : un pourquoi sans mot qui juge (« ${w} »)`); ok(wordCount(w) <= 20, `tri : message court (${w})`); }
}
ok(/équerre/.test(triWhy(84, "droit")) && /aigu/i.test(triWhy(84, "droit", true)), "84° rangé « droit » : poser l'équerre, puis elle dit aigu");
// nommer : une seule pièce a la bonne lettre au coin, pour chaque demande ; tourner ne change pas le nom
for (const q of NOM_ASKS) {
  const good = NOM_PIECES.filter(p => p.corner === vertexOf(q));
  ok(good.length === 1, `nommer ${q} : une seule pièce a ${vertexOf(q)} au coin`);
  ok(namesOf(good[0]).includes(q), `nommer ${q} : c'est bien un de ses 2 noms (${namesOf(good[0])})`);
  NOM_PIECES.filter(p => p !== good[0]).forEach(p => { const w = nomWhy(q, p); ok(w && w.includes(vertexOf(q)) && !judges(w), `nommer ${q} sur ${p.corner} : « ${w} »`); });
}
eq([askName("ABC", "3"), askName("ABC", "1"), askName("BCA", "1")], ["ABC", "B", "C"], "le réglage 3 lettres / 1 lettre");
// le rapporteur : chaque pose refaite à la main (la rangée qui part de 0 lit l'écart des 2 côtés, l'autre lit 180 moins)
for (const P of RAP_PIECES) {
  const ps = poses(P.s1, P.s2), diff = Math.min(Math.abs(P.s2 - P.s1), 360 - Math.abs(P.s2 - P.s1));
  ok(diff === P.a, `pièce ${P.id} : ${P.a}° = l'écart des 2 côtés (${P.s1}° et ${P.s2}°)`);
  ok(ps.length === 2, `pièce ${P.id} : 2 poses justes (la ligne de foi sur l'un ou l'autre côté)`);
  ps.forEach(q => { ok(q.read === P.a && q.other === 180 - P.a, `pièce ${P.id}, pose ${q.th}° : on lit ${q.read} sur la rangée ${q.row}, l'autre dit ${q.other}`); const r = rows(q.th, q.on); ok(r && Math.round(q.row === "in" ? r.in : r.out) === 0, `pièce ${P.id} : la rangée ${q.row} part de 0 sur le côté posé`); });
  ok(![50, 65, 40, 75, 70].includes(P.a) && ![50, 65, 40, 75, 70].includes(180 - P.a), `pièce ${P.id} : ni ${P.a} ni ${180 - P.a} ne sont des nombres du coffre`);
  const sn = snapPose(norm360(ps[0].th + 9), P.s1, P.s2); ok(sn && sn.th === ps[0].th, `pièce ${P.id} : l'aimant ramène à 9° près`);
  ok(snapPose(norm360(ps[0].th + 30), P.s1, P.s2, 12) === null || Math.abs(((snapPose(norm360(ps[0].th + 30), P.s1, P.s2, 12).th - ps[0].th + 540) % 360) - 180) > 12, `pièce ${P.id} : pas d'aimant à 30°`);
  ok(rapWhy(P.a, P.a, 180 - P.a) === null, `pièce ${P.id} : ${P.a} est juste`);
  ok(/autre rangée/.test(rapWhy(180 - P.a, P.a, 180 - P.a)), `pièce ${P.id} : ${180 - P.a}, c'est l'autre rangée`);
  [P.a + 2, 200, P.a < 90 ? 100 : 80, P.a + 20].forEach(v => { const w = rapWhy(v, P.a, 180 - P.a); ok(w && !judges(w) && wordCount(w) <= 20, `pièce ${P.id}, lu ${v} : « ${w} »`); });
  ok(new RegExp(String(P.a)).test(rapCheck(P.a)) && (P.a > 90 ? /plus que 90/ : /moins que 90/).test(rapCheck(P.a)), `pièce ${P.id} : comparer avec ce qu'on voit`);
}
ok(new Set(poses(RAP_PIECES[0].s1, RAP_PIECES[0].s2).map(q => q.row)).size === 2 && poses(RAP_PIECES[1].s1, RAP_PIECES[1].s2).some(q => q.row === "out"), "les 2 rangées servent (une pièce vers la droite, une vers la gauche)");
eq([0, 1, 2, 3, 4, 9].map(rapAid), [0, 0, 1, 1, 2, 2], "l'aide du rapporteur s'efface en 3 temps");

console.log(fails ? `BRIQUES : ${fails} échec(s) sur ${n}` : `BRIQUES : TOUT VA BIEN (${n} vérifications)`);
process.exit(fails ? 1 : 0);
