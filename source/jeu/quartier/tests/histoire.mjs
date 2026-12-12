/* Le test de cohérence de l'histoire (étape 1 bis ; histoire.md, section 7). Usage (depuis source/jeu/quartier) :
     node tests/histoire.mjs                 → doit finir par « HISTOIRE : TOUT VA BIEN »
     node tests/histoire.mjs --scenario f.md → écrit aussi le scénario dans l'ordre (pour le relire à froid)
   Il vérifie : aucun personnage ne parle avant d'être dans l'histoire ; aucun mot qui révèle avant son moment ;
   jamais plus de 2 histoires ouvertes ; chaque indice du coffre a une seule réponse (dessin refait, calcul refait) ;
   les âges et les durées vont ensemble ; l'évolution de Bolt ; les mots (bulles de 6, pas de mot qui juge, pas de mot à 2 sens). */
import fs from "fs";
import { MOMENTS, MI, at, CAST, FACTS, CHRONO, MYSTERIES, REVEALS, TAGS, LEARNED, CLUES, PLACES, RELWORDS } from "../src/story.js";
import { SCENES } from "../src/scenes.js";
import { LINES } from "../src/dialogs.js";
import { solve, REL } from "../src/engine/angles.js";
import { wordCount, judges, badStyle, BUB_MAX, BUB_LONG } from "../src/words.js";
import { VOICES } from "../src/sound.js";
import { CHARS } from "../src/art/people.js";
import { TOOLS } from "../src/art/tools.js";

let fails = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) { fails++; console.log("  ÉCHEC :", msg); } };
const sec = t => console.log("— " + t);
const norm = t => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, " ");
const PSEUDO = "Copeau Turbo";
const fill = t => String(t).replace(/\{pseudo\}/g, PSEUDO);

/* Tous les textes, dans l'ordre de l'histoire : { s (scène), m, i (moment), b (le temps), t (texte), spoken } */
const TX = [];
for (const s of SCENES) s.beats.forEach((b, j) => { if (b.t) TX.push({ s, m: s.m, i: MI[s.m], b, j, t: fill(b.t), spoken: !!b.who }); if (b.do) TX.push({ s, m: s.m, i: MI[s.m], b, j, t: b.do, spoken: false }); });

sec("1. Les moments et les scènes");
ok(new Set(MOMENTS.map(m => m.id)).size === MOMENTS.length, "moments en double");
const ROWS = ["prologue", "lieu1", "lieux23", "lieu4", "lieu5", "diplome", "fete"];
for (const m of MOMENTS) ok(ROWS.includes(m.row), `${m.id} : ligne du tableau « ${m.row} »`);
ok(ROWS.every(r => MOMENTS.some(m => m.row === r)), "chaque ligne du tableau « Qui sait quoi » (histoire.md, section 5) a ses moments");
const sids = new Set();
let last = -1;
for (const s of SCENES) {
  ok(!sids.has(s.id), "scène en double " + s.id); sids.add(s.id);
  ok(s.m in MI, `${s.id} : moment inconnu ${s.m}`);
  ok(PLACES.includes(s.place), `${s.id} : lieu inconnu ${s.place}`);
  ok(Array.isArray(s.beats) && s.beats.length > 0, `${s.id} : scène vide`);
  ok(MI[s.m] >= last, `${s.id} : les scènes sont rangées dans l'ordre de l'histoire`); last = MI[s.m];
  for (const b of s.beats) ok(!!(b.do || (b.who && b.t) || b.clue), `${s.id} : un temps sans rien`);
}
ok(MOMENTS.every(m => SCENES.some(s => s.m === m.id)), "chaque moment a au moins une scène");

sec("2. Qui parle, et quand (personne avant d'être dans l'histoire)");
for (const x of TX.filter(x => x.spoken)) {
  const w = x.b.who, C = CAST[w], k = x.b.k || "bulle";
  ok(!!C && !!VOICES[w], `${x.s.id} : personnage inconnu ${w}`);
  if (!C) continue;
  const written = ["lettre", "mot", "carnet"].includes(k);
  ok(["bulle", "lettre", "mot", "carnet", "choix", "cri"].includes(k), `${x.s.id} : sorte de texte inconnue ${k}`);
  if (written) ok(w === "odette" && x.i >= at(C.writes || C.from), `${x.s.id} : « ${x.t} » écrit par ${w}`);
  else ok(x.i >= at(C.from), `${x.s.id} : ${C.n} parle avant d'être dans l'histoire (${x.m} < ${C.from}) : « ${x.t} »`);
  if (!written) ok(x.s.with.includes(w), `${x.s.id} : ${C.n} parle sans être dans la scène`);
  if (k === "choix") ok(w === "toi", `${x.s.id} : un choix est un bouton du joueur`);
}
for (const s of SCENES) for (const w of s.with) {
  ok(!!CAST[w], `${s.id} : ${w} inconnu`);
  if (CAST[w]) ok(MI[s.m] >= at(CAST[w].from), `${s.id} : ${CAST[w].n} est là avant d'être dans l'histoire`);
}
// Mme Niveau n'apparaît pas avant le lieu 4 ; Odette n'est là qu'à la fête (avant : ses mots écrits)
ok(SCENES.filter(s => s.with.includes("niveau")).every(s => MI[s.m] >= at("lieu4")), "Mme Niveau n'apparaît pas avant le lieu 4");
ok(SCENES.filter(s => s.with.includes("odette")).every(s => MI[s.m] >= at("fete")), "Odette n'apparaît qu'à la fête");

sec("3. Aucun mot qui révèle avant son moment");
for (const r of REVEALS) {
  ok(r.at in MI, `${r.id} : moment ${r.at}`);
  let seen = false;
  for (const x of TX) {
    if (r.who && x.b.who !== r.who) continue;
    if (!r.re.test(norm(x.t))) continue;
    seen = true;
    ok(x.i >= MI[r.at], `« ${r.t} » trop tôt (${x.m}, scène ${x.s.id}) : « ${x.t} »`);
  }
  if (!r.who) ok(seen, `« ${r.t} » n'est jamais dit ni montré`);
}

sec("4. Les histoires ouvertes : jamais plus de 2");
for (const y of MYSTERIES) {
  ok(MI[y.open] < MI[y.close], `${y.id} : s'ouvre avant de se fermer`);
  ok(y.gives && y.gives.length > 10, `${y.id} : sa fin change quelque chose dans le jeu`);
  ok(TX.some(x => x.m === y.open && y.ask.test(norm(x.t))), `${y.id} : une scène la pose au moment ${y.open}`);
  ok(TX.some(x => x.m === y.close && y.end.test(norm(x.t))), `${y.id} : une scène la ferme au moment ${y.close}`);
  ok(!TX.some(x => x.i < MI[y.close] && y.end.test(norm(x.t))), `${y.id} : rien ne la ferme trop tôt`);
}
for (const m of MOMENTS) {
  const open = MYSTERIES.filter(y => y.count !== false && MI[y.open] <= MI[m.id] && MI[m.id] < MI[y.close]).map(y => y.id);
  ok(open.length <= 2, `${m.id} : ${open.length} histoires ouvertes (${open.join(", ")})`);
}
// le tableau de la bible : 1 au prologue, 2 aux lieux 2 et 3, 2 au lieu 4 après la photo, 1 au lieu 5 après le coffre (+ la page pliée)
const openAt = id => MYSTERIES.filter(y => y.count !== false && MI[y.open] <= MI[id] && MI[id] < MI[y.close]).length;
ok(openAt("prologue") === 1 && openAt("lieu2") === 2 && openAt("lieu4-fin") === 1 && openAt("lieu4-photo") === 2 && openAt("diplome") === 1 && openAt("apres") === 0, "le compte suit le tableau « Qui sait quoi » de la bible");

sec("5. Les âges et les durées");
const NUMW = { un: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, seize: 16, vingt: 20, trente: 30, quarante: 40, cent: 100 };
for (const x of TX) {
  for (const mm of norm(x.t).matchAll(/(\d+|un|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|seize|vingt|trente|quarante|cent) ans\b/g)) {
    const v = /\d/.test(mm[1]) ? +mm[1] : NUMW[mm[1]];
    const f = (x.b.f || []).map(id => FACTS[id]);
    ok(f.length && f.every(Boolean) && f.some(q => q.n === v), `${x.s.id} : « ${x.t} » dit ${v} ans sans citer le fait (story.js, FACTS)`);
  }
  for (const id of x.b.f || []) ok(!!FACTS[id], `${x.s.id} : fait inconnu ${id}`);
}
for (const [t, fn] of CHRONO) ok(fn(FACTS), "chronologie : " + t);
for (const [w, C] of Object.entries(CAST)) if (C.age && FACTS[w + ".age"]) ok(FACTS[w + ".age"].n === C.age, `l'âge de ${C.n} est le même partout`);

sec("6. L'évolution de Bolt");
for (const x of TX.filter(x => x.b.tag)) {
  const T = TAGS[x.b.tag]; ok(!!T, `${x.s.id} : tag inconnu ${x.b.tag}`); if (!T) continue;
  ok(x.i >= MI[T.from] && (!T.to || x.i <= MI[T.to]), `${x.s.id} : « ${T.t} » au mauvais moment (${x.m}) : « ${x.t} »`);
}
for (const [k, T] of Object.entries(TAGS)) ok(TX.some(x => x.b.tag === k), `Bolt : « ${T.t} » se voit au moins une fois`);
// dans l'ordre : il coupe à l'œil, puis il demande à mesurer, se trompe d'opération, calcule juste, explique
const first = k => Math.min(...TX.filter(x => x.b.tag === k).map(x => x.i));
ok(first("bolt-oeil") < first("bolt-mesure") && first("bolt-mesure") < first("bolt-calcul-faux") && first("bolt-calcul-faux") < first("bolt-calcul") && first("bolt-calcul") < first("bolt-explique"), "Bolt progresse dans l'ordre");

sec("7. Les indices du coffre : une seule réponse, refaite");
const D = a => ((a % 360) + 360) % 360;
const vs = CLUES.map(c => c.v);
ok(new Set(vs).size === 5 && CLUES.map(c => c.n).join() === "1,2,3,4,5", "5 molettes, 5 nombres tous différents");
for (const c of CLUES) {
  ok(c.v > 10 && c.v < 170, `molette ${c.n} : ${c.v} entre 10 et 170`);
  ok(solve(c.rel, c.known) === c.v, `molette ${c.n} : le calcul (${REL[c.rel].mot || c.rel}) donne ${solve(c.rel, c.known)}, pas ${c.v}`);
  ok(MI[LEARNED[c.rel]] <= MI[c.m], `molette ${c.n} : la relation ${c.rel} est apprise avant l'indice (${LEARNED[c.rel]})`);
  ok(CAST[c.who] && MI[c.m] >= at(CAST[c.who].from), `molette ${c.n} : ${c.who} est dans l'histoire`);
  const F = c.fig;
  if (F.tri) { // le triangle : construit avec les 2 angles donnés, le 3e mesuré
    const [A, B] = F.tri, [a, b] = F.angles, ta = a * Math.PI / 180, tb = (180 - b) * Math.PI / 180;
    const tt = (B[0] - A[0]) * Math.sin(tb) / Math.sin(tb - ta), C = [A[0] + tt * Math.cos(ta), A[1] + tt * Math.sin(ta)];
    const ang = (P, Q, R) => { const u = [Q[0] - P[0], Q[1] - P[1]], v = [R[0] - P[0], R[1] - P[1]]; return Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180 / Math.PI; };
    const m = [ang(A, B, C), ang(B, A, C), ang(C, A, B)];
    ok(Math.abs(m[0] - c.known[0]) < 1e-6 && Math.abs(m[1] - c.known[1]) < 1e-6, `molette ${c.n} : le dessin a bien ${c.known.join("° et ")}°`);
    ok(Math.abs(m[F.ask] - c.v) < 1e-6, `molette ${c.n} : le « ? » du dessin mesure ${m[F.ask].toFixed(1)}°, pas ${c.v}°`);
    ok(Math.abs(m[0] + m[1] + m[2] - 180) < 1e-6, `molette ${c.n} : un vrai triangle`);
  } else {
    // les secteurs du dessin : entre 2 demi-droites voisines d'un même sommet
    const sectors = [];
    for (const [V, rs] of Object.entries(F.rays)) { const r = [...rs].map(D).sort((p, q) => p - q); r.forEach((d, i) => { const e = r[(i + 1) % r.length]; sectors.push([V, d, e, D(e - d) || 360]); }); }
    const meas = ([V, d, e]) => { const s = sectors.find(q => q[0] === V && q[1] === D(d) && q[2] === D(e)); return s ? s[3] : null; };
    ok(meas(F.given) === c.known[0], `molette ${c.n} : l'angle écrit sur le dessin mesure ${meas(F.given)}°, pas ${c.known[0]}°`);
    ok(meas(F.ask) === c.v, `molette ${c.n} : le « ? » est un vrai angle du dessin, de ${meas(F.ask)}° (attendu ${c.v}°)`);
    ok(JSON.stringify(F.given) !== JSON.stringify(F.ask), `molette ${c.n} : le « ? » n'est pas l'angle écrit`);
    if (F.right) ok(meas(F.right) === null && D(F.right[2] - F.right[1]) === 90, `molette ${c.n} : le petit carré code bien 90°`);
    if (c.rel === "opposes") ok(F.ask[0] === F.given[0] && D(F.ask[1] - F.given[1]) === 180 && D(F.ask[2] - F.given[2]) === 180, `molette ${c.n} : le « ? » est bien en face (pas à côté : 140° aussi est sur la croix)`);
    if (c.rel === "corresp") {
      const [[P1, d1], [P2, d2]] = F.par, A = F.P[F.given[0]], B = F.P[F.ask[0]];
      const sd = D(Math.round(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI));
      ok(D(d1) === D(d2) && P1 !== P2, `molette ${c.n} : les 2 droites sont parallèles`);
      ok(F.rays[F.given[0]].includes(sd) && F.rays[F.ask[0]].includes(sd), `molette ${c.n} : la sécante passe par les 2 croisements (direction ${sd}°)`);
      ok(F.given[1] === F.ask[1] && F.given[2] === F.ask[2] && F.given[0] !== F.ask[0], `molette ${c.n} : même position aux 2 croisements (en F)`);
    }
    if (c.rel === "plat") ok(F.rays.O.includes(0) && F.rays.O.includes(180), `molette ${c.n} : la ligne droite (0° et 180°)`);
  }
  // donné une fois, au bon moment, par le bon personnage, et le nombre de la molette n'arrive pas avant
  const gv = SCENES.flatMap(s => s.beats.filter(b => b.clue === c.id).map(() => s));
  ok(gv.length === 1, `molette ${c.n} : l'indice est donné une seule fois (${gv.length})`);
  if (gv[0]) {
    ok(gv[0].m === c.m && gv[0].with.includes(c.who), `molette ${c.n} : donné à ${c.m} par ${c.who} (scène ${gv[0].id}, ${gv[0].m})`);
    const txt = norm(gv[0].beats.map(b => b.do || b.t || "").join(" "));
    ok(c.known.every(k => txt.includes(k + "°")), `molette ${c.n} : le dessin de la scène dit ${c.known.join(", ")}°`);
    ok(new RegExp(`molette ${c.n}\\b.*\\b${c.v}\\b`).test(txt), `molette ${c.n} : la scène règle la molette sur ${c.v}`);
  }
  for (const x of TX) {
    const t = norm(x.t);
    if (x.i < MI[c.m]) ok(!new RegExp(`\\b${c.v} ?°`).test(t), `molette ${c.n} : l'angle de ${c.v}° se montre avant son indice (${x.s.id}) : « ${x.t} »`);
    // même sans « ° » : un nombre lu sur un rapporteur ou dans un calcul est un angle (« 130 ! Ou 50 ? » donnait la molette 1) ; un âge (« 40 ans ») n'en est pas un
    if (x.i < MI[c.m]) ok(!new RegExp(`\\b${c.v}\\b(?! ?ans)`).test(t), `molette ${c.n} : le nombre ${c.v} se montre avant son indice (${x.s.id}) : « ${x.t} »`);
    if (!/molette|coffre|cadenas/.test(t)) continue;
    if (x.i < MI[c.m]) ok(!new RegExp(`molette ${c.n}\\b`).test(t) && !new RegExp(`\\b${c.v}\\b`).test(t), `molette ${c.n} : son nombre ou sa molette trop tôt (${x.s.id}) : « ${x.t} »`);
  }
}
ok(CLUES.find(c => c.id === "ferreira").finder === "bolt" && /sac a croissants/.test(norm(SCENES.find(s => s.beats.some(b => b.clue === "ferreira")).beats.map(b => b.do || "").join(" "))), "le papier de Mme Ferreira : perdu, retrouvé par Bolt dans un sac à croissants");

sec("8. Les mots");
const BANNED = [[/\bla regle\b/, "« la règle » (un outil d'atelier : 2 sens)"], [/\ble lien\b/, "« le lien »"], [/bord droit/, "« bord droit » (remplacé par le demi-tour)"], [/inspect/, "l'inspection (remplacée par le diplôme de Bolt)"], [/examen|controle\b|interro/, "un examen"], [/\bscore\b|\bpoints?\b/, "un score"], [/appli|atelier des angles/, "un renvoi vers l'appli"]];
const adults = ["malik", "diallo", "ferreira", "niveau", "odette"];
const pages = {};
for (const x of TX) {
  const t = norm(x.t);
  for (const [re, why] of BANNED) ok(!re.test(t), `${x.s.id} : ${why} : « ${x.t} »`);
  ok(!judges(x.t), `${x.s.id} : mot qui juge « ${judges(x.t)} » : « ${x.t} »`);
  ok(!badStyle(x.t), `${x.s.id} : « c'est pas » à l'écrit`);
  ok(!/compagnon(ne)?\b(?! menuisi)/.test(t), `${x.s.id} : « compagnon » seul (dans un jeu, c'est aussi l'acolyte) : « ${x.t} »`);
  ok(!/\{\w+\}/.test(x.t), `${x.s.id} : un trou pas rempli`);
  if (!x.spoken) continue;
  const k = x.b.k || "bulle", w = wordCount(x.t);
  if (k === "bulle" || k === "cri") {
    ok(w <= (x.b.long ? BUB_LONG : BUB_MAX), `${x.s.id} : bulle de ${w} mots « ${x.t} »`);
    if (x.b.long) ok(w > BUB_MAX, `${x.s.id} : « long » pas utile (${w} mots)`);
  }
  if (k === "choix") ok(w <= 4, `${x.s.id} : bouton de ${w} mots « ${x.t} »`);
  if (["lettre", "mot", "carnet"].includes(k)) {
    for (const ph of x.t.split(/(?<=[.!?])\s+/)) ok(wordCount(ph) <= 20, `${x.s.id} : phrase écrite de ${wordCount(ph)} mots`);
    const key = x.s.id + "/" + (x.b.page || 1); pages[key] = (pages[key] || []).concat(x.t);
  }
  if (adults.includes(x.b.who)) ok(!/tu dois|il faut que tu|tu aurais d|tu devrais/.test(t), `${x.s.id} : un adulte fait la leçon : « ${x.t} »`);
  for (const [re, rel] of RELWORDS) if (re.test(t)) ok(x.i >= MI[LEARNED[rel]], `${x.s.id} : « ${x.t} » parle de ${rel} avant qu'il soit appris (${LEARNED[rel]})`);
  // les tampons s'appellent toujours pareil
  for (const q of x.t.matchAll(/«\s*([^»]+?)\s*»/g)) if (/plan|vrai|donc/i.test(q[1])) ok(["Sur le plan", "Toujours vrai", "Donc"].includes(q[1]), `${x.s.id} : tampon mal nommé « ${q[1]} »`);
}
for (const [key, ls] of Object.entries(pages)) {
  const w = ls.reduce((s, t) => s + wordCount(t), 0), ph = ls.join(" ").split(/(?<=[.!?,])\s+/).filter(Boolean).length;
  ok(w <= 32, `${key} : une page écrite de ${w} mots (32 au plus)`);
}
// les tampons de la fiche (do) : les 3 noms décidés le 12 décembre
for (const x of TX.filter(x => !x.spoken)) for (const q of x.t.matchAll(/«\s*([^»]+?)\s*»/g)) if (/^(sur le plan|toujours vrai|donc|la regle|le lien|on sait que)$/i.test(norm(q[1]))) ok(["Sur le plan", "Toujours vrai", "Donc"].includes(q[1]), `${x.s.id} : tampon mal nommé « ${q[1]} »`);
// un mot difficile s'explique la 1re fois qu'on le dit
const EXPLAIN = [[/chef-d'(œ|oe)uvre/, /prouve/, "chef-d'œuvre"]];
for (const [re, ex, w] of EXPLAIN) {
  const firstS = TX.find(x => x.spoken && re.test(norm(x.t)) || x.spoken && re.test(x.t));
  ok(!!firstS && firstS.s.beats.some(b => b.t && ex.test(norm(b.t))), `« ${w} » est expliqué la 1re fois qu'on le dit (${firstS && firstS.s.id})`);
}
// les scènes presque sans mots : une bulle de 3 mots au plus
for (const s of SCENES.filter(s => s.mute)) {
  const bl = s.beats.filter(b => b.who && (b.k || "bulle") === "bulle");
  ok(bl.length <= 1 && bl.every(b => wordCount(fill(b.t)) <= 3), `${s.id} : scène sans mots, mais ${bl.length} bulle(s)`);
}
// la scène d'essai garde ses répliques à part
ok(LINES.every(l => l.m === "essai" || l.m in MI), "chaque réplique a son moment (essai, ou un moment de l'histoire)");
for (const l of LINES.filter(l => l.m !== "essai")) {
  const t = fill(l.t).replace(/\{(\w+)\}/g, "145°"), C = CAST[l.who];
  ok(!!C && MI[l.m] >= at(C.from), `réplique ${l.id} : ${l.who} parle avant d'être dans l'histoire`);
  ok(wordCount(t) <= (l.long ? BUB_LONG : BUB_MAX), `réplique ${l.id} : bulle de ${wordCount(t)} mots`);
  ok(!judges(t) && !badStyle(t), `réplique ${l.id} : mot qui juge dans « ${t} »`);
  for (const [re, rel] of RELWORDS) if (re.test(norm(t))) ok(MI[l.m] >= MI[LEARNED[rel]], `réplique ${l.id} : « ${t} » parle de ${rel} trop tôt`);
}

sec("9. Le guide de style dit la même chose que l'histoire");
for (const c of CHARS) {
  ok(!!CAST[c.id], `guide de style : ${c.n} est dans l'histoire`);
  if (!CAST[c.id]) continue;
  ok((CAST[c.id].age || null) === (c.age || null), `guide de style : l'âge de ${c.n} (${c.age}) est celui de l'histoire (${CAST[c.id].age})`);
  ok(SCENES.some(sc => sc.beats.some(b => b.who === c.id && b.t === c.catch)), `guide de style : « ${c.catch} » est une vraie réplique de ${c.n}`);
  ok(wordCount(c.catch) <= 5, `guide de style : la phrase fétiche de ${c.n} fait 5 mots au plus`);
}
for (const t of [...CHARS.flatMap(c => [c.forme, c.trait]), ...TOOLS.flatMap(t => [t.n, t.real])]) {
  ok(!judges(t), `guide de style : mot qui juge « ${judges(t)} » dans « ${t} »`);
  ok(!/\bla regle\b|\ble lien\b|fausse/.test(norm(t)), `guide de style : mot à 2 sens dans « ${t} »`);
}

if (process.argv.includes("--scenario")) {
  const f = process.argv[process.argv.indexOf("--scenario") + 1];
  let out = "# Le scénario, dans l'ordre (généré par tests/histoire.mjs)\n";
  for (const m of MOMENTS) {
    out += `\n## ${m.id} — ${m.t}\n`;
    for (const s of SCENES.filter(s => s.m === m.id)) {
      out += `\n**${s.id}** (${s.place}${s.mute ? ", sans mots" : ""})\n`;
      for (const b of s.beats) out += b.do ? `- *${b.do}*\n` : b.clue ? `- [indice du coffre : ${b.clue}]\n` : `- ${CAST[b.who].n}${b.k && b.k !== "bulle" ? " (" + b.k + ")" : ""} : « ${fill(b.t)} »\n`;
    }
  }
  fs.writeFileSync(f, out);
  console.log("Scénario écrit : " + f);
}
console.log(fails ? `HISTOIRE : ${fails} problème(s) sur ${n}` : `HISTOIRE : TOUT VA BIEN (${n} vérifications)`);
process.exit(fails ? 1 : 0);
