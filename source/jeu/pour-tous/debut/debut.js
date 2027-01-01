/* ================= LE DÉBUT : LES PLATEAUX =================
   Un plateau = un rond où le rider s'arrête. Le joueur le fait tourner (le phare suit le doigt), puis ROULE.
   Le virage se compte depuis « tout droit » (le pointillé) : à droite = dans le sens des aiguilles d'une montre.
   Une seule chose nouvelle par moment (le robot le vérifie avec le garde-fou).
   1. LES COMMANDES (6 plateaux) :
     geste, choix, figures (le compteur ; demi-tour = 180, tour complet = 360, quart de tour = 90), bulle, brouillard1, brouillard2
   2. L'ANGLE DROIT, à la façon de la 10.1 (voir en étapes qui attendent un toucher, puis avec aide, puis sans aide) :
     dessin  : le joueur refait un quart de tour ; son virage RESTE dessiné au sol (un angle), puis le petit carré, « 90° », « angle droit »,
               et les traits qui s'allongent sans changer le nombre (l'erreur connue : « traits plus longs = angle plus grand »)
     carre   : dans le brouillard, la bulle montre le petit carré : il faut se souvenir que c'est 90
     parts   : un trait rose coupe l'angle droit ; le joueur tourne jusqu'au trait (son compteur donne la 1re part), puis jusqu'au bout
               (la 2e part) : « 55° + 35° = 90° » est fait de SES 2 virages
     aide1   : une part peinte et son nombre, l'autre « ? » ; le dessin est vrai (l'œil vérifie) et le calcul à trous est affiché
     aide2   : le dessin est tordu (« seuls les nombres sont vrais ») ; le calcul à trous reste
     aide3   : tordu, le calcul à trous seulement après une chute
     sans1…  : tordu, sans aide ; 3 réussites du premier coup = la carte ANGLE DROIT (3 plateaux au moins, 6 au plus ; les cases sont gardées)
   3. LA CARTE EN 2 TEMPS : réussie le jour même, à confirmer un autre jour (2 figures sans aide par carte, mélangées ; ?demain dans l'adresse pour l'essayer tout de suite).
   4. LE 2e QUARTIER, LA LIGNE DROITE (0.4), sur la même recette, en plus court (le joueur connaît la marche) :
     demi    : le joueur refait un demi-tour ; son virage RESTE dessiné : une ligne droite ; « 180°, un angle plat »
     parts2  : un trait rose coupe le demi-tour ; 2 virages : « 130° + 50° = 180° » ; puis la règle en mots ; le rail part du trait rose
     laide1  : dessin vrai + calcul à trous ;  laide2 : dessin tordu, le calcul à trous seulement après une chute
     mix1…   : SANS AIDE, ET MÉLANGÉ : angle droit (petit carré) ou ligne droite, au joueur de voir quel calcul faire.
               3 lignes droites réussies du premier coup = la carte ANGLE PLAT (8 plateaux au plus).
   5. LE 3e QUARTIER, LES ANGLES VOISINS (0.7) : le petit arc près du centre = TOUT l'angle.
     colle   : 2 virages, « 50° + 70° = 120° » ; le petit arc du tout naît là, avec le nombre du compteur
     vaide1  : 2 angles collés, dessin vrai, « 35° + 70° = ? » ;  vaide2 : le tout est écrit (140°), une part manque : « ? + 60° = 140° »
     vaide3  : 2 angles collés, dessin tordu, le calcul à trous après une chute
     vmix1…  : SANS AIDE, 4 SORTES MÉLANGÉES (angle droit, ligne droite, coller, enlever) ; 3 figures de voisins du premier coup = la carte VOISINS.
   Une partie (« run ») = tout (commandes + angle droit), coin (angle droit seul), ligne (2e quartier), voisins (3e quartier), conf (confirmer ses cartes), train (la piste libre).
   Les scènes (un autre style de jeu, un fichier chacune, collé avant celui-ci) : BANDE (les Miroirs, `miroirs/bande.js`, G.ph « bande », boutons b:…), RADIO (les noms des angles, `radio/radio.js`, G.ph « radio », boutons r:…)
   et PLAN (la croix, 4e quartier des Rails, et le grand plan de la piste libre : `plan/plan.js`, G.ph « plan », boutons p:…). `SC()` rend la scène qui a la main. */
const R0 = 120, LEG = 560, PAS = 5, GAD = 2, DEMAIN = /[?&]demain/.test(location.search), VOISINS0 = /[?&]voisins/.test(location.search), PVR0 = /[?&]virage/.test(location.search), VIO = "#b9a4ff";   // ?voisins : l'adulte entre droit au 3e quartier des Rails, sans avoir les cartes d'avant
const LOOKS = [{ body: "#ff9a3c", cap: "#3ee8ff" }, { body: "#7dff9a", cap: "#ffd23f" }, { body: "#ff4fa3", cap: "#f4f1ff" }, { body: "#3ee8ff", cap: "#ff9a3c" }, { body: "#ffd23f", cap: "#6a4cff" }, { body: "#c08bff", cap: "#7dff9a" }];
const MONDES = ["LES RAILS", "LES TOITS", "L'ATELIER", "LES MIROIRS", "LE LARGE", "LES HAUTEURS", "LE CERCLE"];   // la ville entière (jeu-entier.md) : un style de jeu par monde ; seul le 1er est ouvert pour l'instant
const litQ = () => RC.filter(n => SAVE[CK(n)]).length + PLAN.etat().lit;   // les quartiers des Rails déjà allumés (une carte réussie = un quartier)
const CMD = [
  { id: "geste", exit: 60, cap: "TOURNE VERS LE RAIL, PUIS ROULE", hand: true },
  { id: "choix", exit: -110, dead: [40] },
  { id: "figures", tricks: true },
  { id: "bulle", exit: 40, dead: [100], hideBar: true, say: 40, rider: true, cap: "IL CONNAÎT LE CHEMIN" },
  { id: "brouillard1", exit: -70, say: -70, fog: true, rider: true, cap: "LE BROUILLARD CACHE LES RAILS" },
  { id: "brouillard2", exit: 130, say: 130, fog: true, rider: true },
];
const COIN0 = [
  { id: "dessin", draw: true },
  { id: "carre", exit: -90, say: "sq", fog: true, rider: true },
  { id: "parts", mes: true, s: 1, cut: 55 },
];
const LENS = [[1.15, 0.8, 1], [0.8, 1.15, 0.95], [1.1, 1.1, 0.78], [0.78, 0.95, 1.12]];   // des traits longs ou courts : la longueur ne change pas l'angle
const LIGNE0 = [
  { id: "demi", draw: true, tot: 180, exit: 65 },
  { id: "parts2", mes: true, s: -1, cut: 130, tot: 180 },
];
const MIXES = ["CLLCLCLL", "CLCLLCLL", "CLLCLLCL"];   // C : un angle droit, L : une ligne droite ; jamais 3 pareils de suite, et on commence par un angle droit (la règle d'avant revient)
const MIX3 = ["CAELAEEA", "LEACEAAE", "CEALAEAE"];   // 3e quartier : A, 2 angles collés (on ajoute) ; E, le tout est écrit et une part manque (on enlève) ; les 2 règles d'avant reviennent dedans
const TOT = pl => pl.tot || (pl.fig && pl.fig.tot) || 90;   // le tout de la figure : 90 (angle droit) ou 180 (ligne droite)
const figP = (id, s, g, dr, o = {}) => { const t = o.tot || 90; return { id, exit: s * (t - g), fig: { g, dr, L: LENS[(g / 5) % 4], tot: t }, rider: true, ...o }; };   // g : la part donnée ; dr : où le trait est dessiné (null = au vrai endroit)
const LAIDE = () => [figP("laide1", 1, 70, null, { tot: 180, eqHelp: true }), figP("laide2", -1, 130, 75, { tot: 180, eqAfter: 1 })];
const AIDE = () => [figP("aide1", -1, 40, null, { eqHelp: true, hello: "g" }), figP("aide2", 1, 25, 45, { eqHelp: true, hello: "tw" }), figP("aide3", -1, 60, 50, { eqAfter: 1 })];
/* LES ANGLES VOISINS (0.7). Un petit arc près du centre = TOUT l'angle. 2 sortes de figures :
   A (« coller ») : 2 angles collés, leurs 2 nombres sont donnés, on cherche le tout : p + g = ?  (le rail est au bout du 2e angle)
   E (« enlever ») : le tout est écrit sur le petit arc, une part est donnée, on cherche l'autre : ? + g = tout  (ni petit carré, ni ligne droite) */
const figV = (id, s, kind, p, g, dr, o = {}) => kind === "A"
  ? { id, exit: s * (p + g), fig: { sum: true, p, g, dr, L: LENS[(g / 5) % 4], tot: p + g }, rider: true, ...o }
  : { id, exit: s * p, fig: { w: true, g, dr, L: LENS[(g / 5) % 4], tot: p + g }, rider: true, ...o };
const VOIS0 = [{ id: "colle", mes: true, s: 1, cut: 50, tot: 120 }];
const VAIDE = () => [figV("vaide1", -1, "A", 35, 70, null, { eqHelp: true, hello: "sum" }), figV("vaide2", 1, "E", 80, 60, null, { eqHelp: true, hello: "w" }), figV("vaide3", -1, "A", 45, 80, 160, { eqAfter: 1 })];
function rndV(kind, used) {   // une figure de voisins au hasard, toujours tordue ; pour A, dr = où le dernier trait est dessiné ; pour E, dr = où le trait du milieu est dessiné
  let p, g, dr, guard = 0; const sgn = () => Math.random() < 0.5 ? -1 : 1, r5 = (a, b) => a + 5 * Math.floor(Math.random() * ((b - a) / 5 + 1));
  if (kind === "A") do { p = r5(30, 90); g = r5(30, 90); dr = p + g + sgn() * r5(20, 35); } while ((p === g || p + g > 165 || (p + g > 80 && p + g < 100) || used.includes(p + g) || dr < 60 || dr > 170 || (dr > 80 && dr < 100) || p * dr / (p + g) < 30 || g * dr / (p + g) < 30) && ++guard < 600);
  else do { const tot = r5(110, 170); p = r5(30, tot - 30); g = tot - p; dr = p + sgn() * r5(15, 30); } while ((p === g || used.includes(p) || dr < 30 || dr > p + g - 30 || dr === g || dr === 90) && ++guard < 600);
  used.push(kind === "A" ? p + g : p); return [p, g, dr];
}
function rndFig(tot, used) {   // une figure au hasard, toujours tordue (l'œil ne peut pas viser le trait) ; jamais 2 fois la même part
  let g, dr, guard = 0; const sgn = () => Math.random() < 0.5 ? -1 : 1;
  if (tot === 90) do { g = 5 * (2 + Math.floor(Math.random() * 15)); dr = 90 - g + sgn() * (15 + 5 * Math.floor(Math.random() * 3)); } while ((g === 45 || used.includes(g) || dr < 15 || dr > 75 || dr === g) && ++guard < 400);
  else do { g = 5 * (8 + Math.floor(Math.random() * 25)); dr = 180 - g + sgn() * (20 + 5 * Math.floor(Math.random() * 4)); } while ((g === 90 || used.includes(g) || dr < 25 || dr > 155 || (dr > 75 && dr < 105) || dr === g) && ++guard < 400);   // jamais un trait qui a l'air d'un angle droit
  used.push(g); return [g, dr];
}
function freeP(pat, pre, o) {   // des plateaux sans aide, d'après un motif (« CLAE… » : C angle droit, L ligne droite, A voisins à coller, E voisins à enlever)
  const used = { 90: [40, 25, 60], 180: [70, 130], A: [105, 125], E: [80] };
  return [...pat].map((ch, i) => {
    const s = Math.random() < 0.5 ? -1 : 1;
    if (ch === "A" || ch === "E") { const [p, g, dr] = rndV(ch, used[ch]); return figV(pre + (i + 1), s, ch, p, g, dr, { eqAfter: 2, ...o(ch) }); }
    const tot = ch === "C" ? 90 : 180, [g, dr] = rndFig(tot, used[tot]); return figP(pre + (i + 1), s, g, dr, { tot, eqAfter: 2, ...o(ch) });
  });
}
let PL = [], SERIE = 0;   // (SERIE : les réussites du premier coup d'affilée, au niveau SANS FILET de la piste libre)
const today = () => { const d = new Date(Date.now() + (DEMAIN ? 864e5 : 0)); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
const RC = [1, 2, 3], NMC = { 1: "angle droit", 2: "angle plat", 3: "angles voisins" }, NMK = { 1: "ANGLE DROIT", 2: "ANGLE PLAT", 3: "VOISINS" }, BQ = { tout: "b1", coin: "b1", ligne: "b2", voisins: "b3" };   // les cartes des Rails, leurs noms, et la bande de chaque quartier
const CK = n => n === 1 ? "card" : "card" + n, SK = n => n === 1 ? "cases" : "c" + n, CS = n => SAVE[SK(n)] || 0;   // la carte n (1 : angle droit, 2 : angle plat) et ses 3 cases
const confList = () => RC.filter(n => SAVE[CK(n)] && !SAVE[CK(n)].ok && SAVE[CK(n)].day !== today());   // une carte se confirme un autre jour que celui où elle a été réussie
const canConf = () => confList().length > 0;
const defRun = () => canConf() ? "conf" : !SAVE.cmd ? "tout" : !SAVE.card ? "coin" : !SAVE.card2 ? "ligne" : "voisins";
const band = () => ["b1", "b2", "b3"].reduce((a, q) => a + (BQ[G.run] === q ? Math.max(SAVE[q] || 0, G.crew.length) : SAVE[q] || 0), 0) + ((SAVE.m4 && SAVE.m4.b) || 0) + ((SAVE.pl && SAVE.pl.b) || 0);   // toute ta bande, tous quartiers réunis
const nextRun = () => SAVE.card && !SAVE.card2 ? "ligne" : null;   // le quartier suivant, s'il est ouvert
const D = n => n + (KNOWN.has("degre") ? "°" : "");   // le signe ° ne s'écrit qu'après avoir été présenté
function build(run) {
  G.run = run; G.cardN = run === "ligne" ? 2 : run === "voisins" ? 3 : 1; G.confL = run === "conf" ? confList() : []; G.confOk = { 1: 0, 2: 0, 3: 0 };
  const coin = () => COIN0.concat(AIDE(), freeP("C".repeat(SAVE.card ? 3 : 6), "sans", () => ({ sans: true, card: 1 })));
  const ligne = () => { const m = freeP(SAVE.card2 ? "CLCL" : MIXES[Math.floor(Math.random() * MIXES.length)], "mix", ch => ({ sans: true, card: ch === "L" ? 2 : 0 })); m[0].hello = "mix"; return LIGNE0.concat(LAIDE(), m); };
  const voisins = () => { const m = freeP(SAVE.card3 ? "CAEL" : MIX3[Math.floor(Math.random() * MIX3.length)], "vmix", ch => ({ sans: true, card: ch === "A" || ch === "E" ? 3 : 0 })); m[0].hello = "mix3"; return VOIS0.concat(VAIDE(), m); };
  const train = () => {   // LA PISTE LIBRE : 8 figures au hasard, parmi les règles déjà gagnées ; 3 niveaux (1 : dessin vrai et calcul affiché ; 2 : tordu, le calcul à trous après 2 chutes ; 3 : tordu, aucune aide)
    const pool = "C" + (SAVE.card2 ? "L" : "") + (SAVE.card3 ? "AE" : ""); let pat = ""; while (pat.length < 8) { const ch = pool[Math.floor(Math.random() * pool.length)]; if (pool.length > 1 && pat.slice(-2) === ch + ch) continue; pat += ch; }
    const T = freeP(pat, "piste", () => ({ tr: G.lv, eqAfter: G.lv === 3 ? 99 : 2, eqHelp: G.lv === 1 })).map(q => { if (G.lv === 1) q.fig.dr = null; return q; });
    if (SAVE.pfv) { const i = Math.floor(Math.random() * 8); let j = Math.floor(Math.random() * 7); if (j >= i) j++; T[i].pf = T[j].pf = true; }   /* 0.43 : une fois « PROUVE TON VIRAGE » vu, 2 figures sur 8 demandent leur preuve (la règle revient, mélangée) */
    return T;
  };
  const pvr = () => {   /* 0.43 : PROUVE TON VIRAGE. 8 plateaux : les 4 sortes de figures une fois chacune, dessin vrai (la 1re fois), puis les 4 mélangées et tordues ; chacun demande sa preuve (pf) */
    const mix = () => { const a = ["C", "L", "A", "E"]; for (let i = 3; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.join(""); };
    const A = SAVE.pfv ? freeP(mix(), "pva", () => ({})) : [figP("pv1", -1, 40, null, { hello: "pf1" }), figP("pv2", 1, 130, null, { tot: 180 }), figV("pv3", 1, "A", 45, 70, null), figV("pv4", -1, "E", 85, 55, null)];
    const B = freeP(mix(), "pvb", () => ({})); if (!SAVE.pfv) B[0].hello = "pfmix";
    return A.concat(B).map(q => ({ ...q, pf: true, eqAfter: 2 }));
  };
  const conf = () => { const two = { 1: "CC", 2: "LL", 3: "AE" }; let pat = ""; [0, 1].forEach(i => G.confL.forEach(n => { pat += two[n][i]; })); return freeP(pat, "conf", ch => ({ conf: ch === "C" ? 1 : ch === "L" ? 2 : 3 })); };   // 2 figures par carte à confirmer, mélangées
  PL = (run === "pvr" ? pvr() : run === "conf" ? conf() : run === "train" ? train() : run === "ligne" ? ligne() : run === "voisins" ? voisins() : (run === "tout" ? CMD : []).concat(coin())).map(q => ({ ...q, exitNow: q.exit, seenBar: false }));
  if (run !== "tout") { ["trace", "barriere", "compteur", "bulle", "brouillard"].forEach(x => KNOWN.add(x)); G.gad = true; }   // déjà appris dans une partie d'avant
  if (run === "conf" || run === "ligne" || run === "train" || run === "voisins" || run === "pvr") ["angle", "carre", "degre", "calcul", "question", "tordu", "cases"].forEach(x => KNOWN.add(x));
  if ((run === "conf" && G.confL.includes(2)) || (run === "train" && SAVE.card2) || run === "voisins" || run === "pvr") KNOWN.add("plat");
  if ((run === "conf" && G.confL.includes(3)) || (run === "train" && SAVE.card3) || run === "pvr") KNOWN.add("arc");
}
const TRICK = { demi: ["FAIS DEMI-TOUR", "DEMI-TOUR : 180", "tour"], tour: ["FAIS UN TOUR COMPLET", "TOUR COMPLET : 360", "quart"], quart: ["FAIS UN QUART DE TOUR", "QUART DE TOUR : 90", "exit"] };
const G = { ph: "title" }, CAM = { x: 0, y: 0, z: 1 }, R = { x: 0, y: 0, a: 0 };
let VW = { cx: 0, cy: 0, w: 1, h: 1 };
const sg = v => v < 0 ? -1 : 1, same = (a, b) => ((a - b) % 360 + 360) % 360 === 0;
const at = () => G.ph === "play" && G.mode !== "ride" && G.k >= 0 && G.k < PL.length ? PL[G.k] : null;
const cen = k => G.path[k + 1];
const S2 = p => [VW.cx + (p[0] - CAM.x) * CAM.z, VW.cy + (p[1] - CAM.y) * CAM.z];
const pol = (c, r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];

function ui() {
  const land = W > H * 1.2 && H < 600, m = 12, pl = at(), big = !!(pl && (pl.fig || pl.mes)), f = G.pf || null, e = ease(G.pfa || 0);   // big : une ligne de plus pour le calcul
  /* 0.43 : pendant une preuve (G.pf), le haut ne garde que 2 lignes et le bas porte 3 boutons : le dessin glisse (G.pfa) sans changer de taille (zh : la hauteur qui règle le zoom reste celle d'avant) */
  if (land) {
    const w1 = clamp(W - 2 * m - H, 204, 260), w = f ? w1 : 204, x = W - w - m;
    const U = { land, V: { x: 0, y: 0, w: W - lerp(204, w1, e) - 2 * m, h: H }, go: [x, H - m - 56, w, 56], cap: [x + w / 2, 118, w, H - m - 56 - (big ? 58 : 8)], eqY: H - m - 56 - 28, colx: x - m };
    if (f) { U.rb = i => [x, H - m - 144 + i * 50, w, 44]; U.cap = [x + w / 2, G.msg && !G.wait ? 118 : 62, w, f.st === 2 ? H - m - 150 : H - m - 64]; U.pt = [x + w / 2, 62, w, 88]; U.pz = [x + w / 2, 92, w, H - m - 64]; }
    return U;
  }
  const top = big ? 170 : 132, U = { land, V: { x: 0, y: top, w: W, h: H - top - 80 }, go: [m, H - m - 56, W - 2 * m, 56], cap: [W / 2, 66, W - 24, big ? 126 : 128], eqY: 148, top };
  if (e > 0) { U.zh = U.V.h; U.V = { x: 0, y: lerp(top, 112, e), w: W, h: H - lerp(top + 80, 272, e) }; }
  if (f) { const bw = Math.min(W - 2 * m, 420), bx = (W - bw) / 2; U.top = 112; U.rb = i => [bx, H - m - 144 + i * 50, bw, 44]; U.cap = [W / 2, 62, W - 24, 108]; U.pt = U.cap; U.pz = [W / 2, H - 158, W - 24, H - m - 62]; }
  return U;
}
function music() {
  if (!AC || SAVE.mute || G.ph === "title" || G.ph === "city" || G.ph === "carnet" || G.ph === "piste") return;
  const fog = at() && at().fog, bass = fog ? [46.25, 43.65, 41.2, 38.89] : [55, 49, 41.2, 61.74], spb = 60 / 112 / 4, fast = G.mode === "ride";
  while (nextBeat < AC.currentTime + 0.25) {
    const t = nextBeat, s = step % 16, bar = Math.floor(step / 16) % 4;
    if (s === 0 || s === 7 || s === 10) { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18); g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25); o.connect(g); g.connect(musicG); o.start(t); o.stop(t + 0.3); }
    if (s === 4 || s === 12) SND.hiss(t, 0.16, 1500, 0.35, musicG);
    if (s % 2 === 0 || (fast && s % 2 === 1)) SND.hiss(t, 0.04, 7000, 0.12, musicG);
    if (s === 0 || s === 6 || s === 8 || s === 14) { const o = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = fast ? 900 : 380; o.type = "sawtooth"; o.frequency.value = bass[bar] * (s === 14 ? 1.5 : 1); g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + spb * 2.5); o.connect(f); f.connect(g); g.connect(musicG); o.start(t); o.stop(t + spb * 3); }
    nextBeat += spb; step++;
  }
}
function burst(p, cols, n = 16, sp = 170) { if (calm()) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.4 + Math.random()); G.parts.push({ x: p[0], y: p[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.5 + Math.random() * 0.4, col: cols[i % cols.length] }); } }
function how(m) { G.how = G.how || []; if (!G.how.includes(m)) G.how.push(m); }

/* ================= LE DÉROULEMENT ================= */
function reset() {
  KNOWN.clear(); INTROS.length = 0; PL = [];
  Object.assign(G, { ph: "title", run: null, k: 0, mode: "ride", u: 0, s: 0, t: 0, parts: [], msg: null, wait: null, crew: [], path: [[0, LEG], [0, 0]], hd: [-Math.PI / 2], raw: 0, turn: 0, falls: 0, given: false, grad: false, step: null, still: 0, idle: 0, go: null, shake: 0, gad: false, gapB: 0, paint: 1, fa: null, how: [], et: 0, build: 0, ever: false, dz: 0, cs: 1, m1: false, eqOn: false, un: 0, unGo: false, tw: 1, lock: false, hello: null, m2: false, confOk: { 1: 0, 2: 0, 3: 0 }, confL: [], cardN: 1, casesOn: false, show: [], cmsg: null, gain: 0, pop: null, pf: null, pfa: 0 });
  R.x = 0; R.y = LEG; R.a = -Math.PI / 2; CAM.x = 0; CAM.y = LEG;
}
function start(run) { audioOn(); run = run || defRun(); build(run); G.ph = "play"; G.mode = "ride"; G.u = 0; jlog("DÉPART", { partie: run, ecran: W + "×" + H, heure: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) }); }
function posAt(s) { const n = G.path.length - 1; s = clamp(s, 0, n * LEG); const i = Math.min(n - 1, Math.floor(s / LEG)), f = s / LEG - i, A = G.path[i], B = G.path[i + 1]; return [lerp(A[0], B[0], f), lerp(A[1], B[1], f), Math.atan2(B[1] - A[1], B[0] - A[0])]; }
function arrive() {
  const pl = PL[G.k]; Object.assign(G, { mode: "turn", raw: 0, turn: 0, falls: 0, given: false, grad: false, msg: null, still: 0, idle: 0, how: [], tries: [], first: null, fa: null, t0: performance.now(), st0: performance.now(), step: pl.tricks ? "demi" : pl.draw ? (TOT(pl) === 180 ? "d" : "q") : pl.mes ? "trait" : null, build: 0, dz: 0, m1: false, eqOn: false, un: 0, unGo: false, tw: 1, lock: false, hello: null, paint: 1, m2: false });
  SND.land(); burst(S2(cen(G.k)), [C.rail, C.wht], 10, 120);
  if (pl.id === "dessin" && G.run === "tout" && !SAVE.cmd) { SAVE.cmd = true; save(); }   // les commandes sont apprises : la prochaine fois, on peut reprendre ici
  if (pl.dead && !pl.hideBar) intro("barriere", pl.id);
  if (pl.tricks) intro("compteur", pl.id + "-demi");
  if (pl.say !== undefined) intro("bulle", "bulle");
  if (pl.fog) intro("brouillard", "brouillard1");
  if (pl.fig) {
    G.paint = 0; intro("question", pl.id);
    const first = pl.sans && !KNOWN.has("cases"), c1 = pl.conf && G.k === 0; if (pl.sans || G.run === "pvr") G.casesOn = true;
    if (pl.hello || first || c1) { G.lock = true; G.hello = { kind: pl.hello || (first ? "cases" : "conf"), t: 0 }; if (pl.hello === "tw") G.tw = 0; }   // une phrase d'abord (elle attend un toucher), le plateau ensuite
  }
  jlog("plateau", { n: G.k + 1, nom: pl.id, attendu: pl.exit === undefined ? "" : pl.exit, figure: pl.fig ? (pl.fig.sum ? "2 angles collés (" + pl.fig.p + " + " + pl.fig.g + ")" : pl.fig.w ? "une part d'un angle de " + pl.fig.tot : pl.fig.tot === 180 ? "ligne droite" : "angle droit") : "", part_donnee: pl.fig ? pl.fig.g : "", dessin: pl.fig ? (pl.fig.dr === null ? "vrai" : "tordu (trait à " + pl.fig.dr + ")") : "" });
}
function chain(list, then) { let i = 0; const nx = () => { if (i >= list.length) return then(); const [s, f] = list[i++]; if (f) f(); G.wait = { s, col: C.wht, t: 0, then: nx }; }; nx(); }   // des phrases l'une après l'autre : chacune attend un toucher
function fixExit(a) { const pl = PL[G.k]; G.step = "exit"; pl.exitNow = a; G.build = 0; G.t0 = performance.now(); G.idle = 0; G.how = []; }   // un rail se construit à un endroit choisi par le jeu (il se voit : l'œil vérifie)
function freeExit() { const pl = PL[G.k]; G.step = "exit"; pl.exitNow = G.turn; G.build = 0; G.t0 = performance.now(); G.idle = 0; G.how = []; }   // un rail se construit là où le phare regarde
function drawn() {   // le quart de tour est fait : il reste dessiné, et on le regarde étape par étape
  const pl = PL[G.k]; G.cs = sg(G.turn); SND.clack(); SND.win(); burst(S2(cen(G.k)), [C.yel, C.grn, C.wht], 26, 230); G.shake = 0.25;
  jlog("figure", { quoi: (TOT(pl) === 180 ? "le demi-tour" : "le quart de tour") + ", qui reste dessiné", secondes: secSince(G.st0), par: G.how });
  if (TOT(pl) === 180) return chain([
    ["TON DEMI-TOUR LAISSE UN DESSIN : UNE LIGNE DROITE", () => { G.dz = 1; intro("plat", "demi-ligne"); }],
    ["UN ANGLE DE 180°, C'EST UN ANGLE PLAT", () => { G.dz = 2; SND.tick(); }],
  ], () => { G.dz = 6; fixExit(G.cs * pl.exit); });
  chain([
    ["TON VIRAGE LAISSE UN DESSIN : UN ANGLE", () => { G.dz = 1; intro("angle", "dessin-angle"); }],
    ["LE PETIT CARRÉ : LA MARQUE DU QUART DE TOUR", () => { G.dz = 2; intro("carre", "dessin-carre"); SND.clack(); }],
    ["90 DEGRÉS. ON ÉCRIT : 90°", () => { G.dz = 3; intro("degre", "dessin-degre"); SND.tick(); }],
    ["UN ANGLE DE 90°, C'EST UN ANGLE DROIT", () => { G.dz = 4; }],
    ["TRAITS LONGS OU COURTS : TOUJOURS 90°", () => { G.dz = 5; }],
  ], () => { G.dz = 6; freeExit(); });
}
function measured() {   // les 2 parts sont mesurées par les 2 virages du joueur : le calcul est fait de ses nombres
  const pl = PL[G.k], tt = TOT(pl), V = tt !== 90 && tt !== 180; SND.win(); burst(S2(cen(G.k)), [C.yel, C.pink, C.wht], 24, 210); intro("calcul", "parts-calcul"); jlog("mesure", { part: 2, nombre: tt - pl.cut, secondes: secSince(G.st0), par: G.how });
  if (V) { G.m2 = true; intro("arc", "colle-arc"); }   // 2 angles collés : le petit arc du tout naît ici, avec le nombre de son compteur
  G.wait = { eq: [pl.cut, tt - pl.cut], tot: tt, t: 0, then() { G.wait = { s: V ? "2 ANGLES COLLÉS : LEURS NOMBRES S'AJOUTENT" : tt === 180 ? "SUR UNE LIGNE DROITE, LES PARTS FONT 180° ENSEMBLE" : "LES PARTS D'UN ANGLE DROIT FONT 90° ENSEMBLE", col: C.wht, t: 0, then: tt === 180 ? () => fixExit(pl.s * pl.cut) : freeExit }; } };
}
function setT() {
  const pl = at(); if (Math.abs(G.raw - G.turn) < PAS * 0.7) return;   // le nombre ne saute pas pour un doigt qui tremble : il faut vraiment bouger pour passer au cran suivant
  const t = PAS * Math.round(G.raw / PAS); if (t === G.turn) return;
  if (!KNOWN.has("trace")) intro("trace", pl.id); G.ever = true;
  G.turn = t; G.still = 0; if (t % 10 === 0) SND.tick();   // (aucun son ni aucune marque à 90 : dans le brouillard, ce serait la réponse trouvée « par essais et erreurs »)
}
function addTurn(d) {
  const pl = at(); if (!pl || G.mode !== "turn" || G.wait || G.given || G.lock) return;
  G.raw += d; G.idle = 0;
  if (Math.abs(G.raw) >= 360) {
    if (G.step === "tour") { G.raw = 360 * sg(G.raw); setT(); return trick("tour"); }
    G.raw -= 360 * sg(G.raw); burst(S2(cen(G.k)), [C.yel, C.pink, C.rail], 22, 220); SND.win(); jlog("tour complet pour le plaisir", { n: G.k + 1 });
  }
  setT();
}
function trick(w) {
  const T = TRICK[w]; SND.clack(); SND.win(); burst(S2(cen(G.k)), [C.yel, C.grn, C.wht], 26, 230); G.shake = 0.25;
  jlog("figure", { quoi: T[1], secondes: secSince(G.st0), par: G.how });
  G.wait = { s: T[1], col: C.grn, t: 0, then() { if (w === "tour") G.raw = G.turn = 0; G.step = T[2]; G.st0 = performance.now(); G.idle = 0; G.how = []; if (T[2] === "exit") freeExit(); } };
}
function why(pl, t, kind) {   // le pourquoi d'une chute, lié à ce que le joueur a répondu
  const n = Math.abs(t), e = pl.exitNow, m = Math.abs(e);
  if (pl.fig) {
    const g = pl.fig.g, L = pl.fig.tot === 180, F = pl.fig, tordu = F.dr !== null && n === F.dr ? "LE DESSIN EST TORDU : LA VUE MENT. CALCULE." : null;
    if (F.sum) {   // 2 angles collés : on ajoute
      if (t !== 0 && sg(t) !== sg(e)) return "LES 2 ANGLES SONT DE L'AUTRE CÔTÉ.";
      if (n === F.p || n === g) return n + "°, C'EST UN SEUL DES 2 ANGLES.";
      if (n === Math.abs(F.p - g)) return "ILS SONT COLLÉS : AJOUTE-LES, N'ENLÈVE PAS.";
      if (n > 0 && [90 - F.p, 90 - g, 180 - F.p, 180 - g].includes(n)) return "NI PETIT CARRÉ, NI LIGNE DROITE : AJOUTE LES 2 NOMBRES.";
      if (tordu) return tordu;
      if (Math.abs(n - m) <= 5) return "PRESQUE. REFAIS LE CALCUL.";
      return F.p + "° + " + g + "°, ÇA NE FAIT PAS " + n + "°.";
    }
    if (F.w) {   // le tout est écrit sur le petit arc : on enlève la part donnée
      if (t !== 0 && sg(t) !== sg(e)) return "L'ANGLE EST DE L'AUTRE CÔTÉ.";
      if (n === g) return g + "°, C'EST L'AUTRE PART.";
      if (n === F.tot) return F.tot + "°, C'EST TOUT L'ANGLE.";
      if (n === F.tot + g) return "ENLÈVE-LE, NE L'AJOUTE PAS.";
      if (n > 0 && n === 180 - g) return "PAS DE LIGNE DROITE ICI. TOUT L'ANGLE FAIT " + F.tot + "°.";
      if (n > 0 && n === 90 - g) return "PAS DE PETIT CARRÉ ICI. TOUT L'ANGLE FAIT " + F.tot + "°.";
      if (tordu) return tordu;
      if (Math.abs(n - m) <= 5) return "PRESQUE. REFAIS LE CALCUL.";
      return n + "° + " + g + "° = " + (n + g) + "°. TOUT L'ANGLE FAIT " + F.tot + "°.";
    }
    if (L && n === 180) return "180°, C'EST TOUTE LA LIGNE DROITE.";
    if (t !== 0 && sg(t) !== sg(e)) return L ? "LE TRAIT EST DE L'AUTRE CÔTÉ." : "L'ANGLE DROIT EST DE L'AUTRE CÔTÉ.";
    if (n === g) return g + "°, C'EST L'AUTRE PART.";
    if (L && n === 90 - g) return "PAS DE PETIT CARRÉ ICI. LA LIGNE DROITE FAIT 180°.";
    if (!L && n === 90) return "90°, C'EST TOUT L'ANGLE DROIT.";
    if (!L && n === 180 - g) return KNOWN.has("plat") ? "LE PETIT CARRÉ : ICI C'EST 90°, PAS 180°." : "L'ANGLE DROIT FAIT 90°, PAS 180°.";
    if (!L && n === 90 + g) return "ENLÈVE-LE, NE L'AJOUTE PAS.";
    if (pl.fig.dr !== null && n === pl.fig.dr) return "LE DESSIN EST TORDU : LA VUE MENT. CALCULE.";
    if (Math.abs(n - m) <= 5) return "PRESQUE. REFAIS LE CALCUL.";
    return n + "° + " + g + "° = " + (n + g) + "°. " + (L ? "LA LIGNE DROITE FAIT 180°." : "L'ANGLE DROIT FAIT 90°.");
  }
  if (kind === "back") return "TU VIENS DE LÀ";
  if (pl.say !== undefined) {
    if (n === m) return D(n) + ", OUI. MAIS DANS L'AUTRE SENS.";
    if (pl.say === "sq") return "LE PETIT CARRÉ, C'EST LE QUART DE TOUR : 90°.";
    return (Math.abs(n - m) <= 5 ? "PRESQUE. " : "") + "IL A DIT " + m + ". TON COMPTEUR DISAIT " + n + ".";
  }
  return kind === "dead" ? "CUL-DE-SAC" : "PAS DE RAIL PAR LÀ";
}
function jPlate(ok, dit) { const pl = PL[G.k]; jlog(ok ? "passé" : "chute", { n: G.k + 1, nom: pl.id, attendu: pl.exitNow, reponse: G.turn, arrets_avant: G.tries.filter(v => v !== G.turn), attente_avant_1er_geste: G.first === null ? "" : G.first, par: G.how, secondes: secSince(G.t0), chutes_avant: G.falls, aide: G.given ? "réponse donnée" : pl.fig ? (pl.eqHelp ? (pl.fig.dr === null ? "dessin vrai + calcul à trous" : "calcul à trous") : G.eqOn ? "calcul à trous (après chute)" : "aucune") : G.grad ? "les nombres sur le bord" : "aucune", le_jeu_dit: dit || "" }); }
function go() {
  const pl = at(); if (!pl || G.mode !== "turn" || G.wait || G.lock || G.pf || (G.given && G.raw !== pl.exitNow)) return; if ((pl.tricks || pl.draw || pl.mes) && G.step !== "exit") return;
  const t = G.turn, e = pl.exitNow, a = G.hd[G.k] + rad(t), dead = pl.dead || [];
  if (same(t, e)) {
    jPlate(true);
    if (pl.fig) {
      SND.win(); burst(S2(cen(G.k)), [C.yel, C.pink, C.wht], 24, 210); G.msg = null; G.unGo = true;
      if (pl.card && G.falls === 0 && CS(pl.card) < 3) { SAVE[SK(pl.card)] = CS(pl.card) + 1; save(); SND.card(); jlog("case gagnée", { carte: NMC[pl.card], cases: CS(pl.card) }); }   // une case = une réussite du premier coup, sans aide ; elle est gardée
      if (pl.conf && G.falls === 0) G.confOk[pl.conf]++;
      if (pl.tr && G.falls === 0) { G.gain += pl.tr; G.pop = { at: performance.now(), n: pl.tr }; SAVE.lum = (SAVE.lum || 0) + pl.tr; if (pl.tr === 3 && ++SERIE > (SAVE.rec || 0)) SAVE.rec = SERIE; save(); jlog("lumières gagnées", { plus: pl.tr, en_tout: SAVE.lum, serie: pl.tr === 3 ? SERIE : "" }); }   // piste libre : une réussite du premier coup allume des fenêtres (1, 2 ou 3 selon le niveau) ; elles restent
      if (pl.pf) pfStart(pl);   /* 0.43 : sur ce plateau, le nombre trouvé se prouve (la preuve remplace le calcul affiché, et finit par lui : « DONC … ») */
      else G.wait = { eq: [pl.fig.sum ? pl.fig.p : Math.abs(e), pl.fig.g], sum: !!pl.fig.sum, tot: pl.fig.tot, t: 0, then: leave };
    } else leave();
    return;
  }
  G.mode = "go"; G.go = { t: 0, a, kind: dead.some(d => same(t, d)) ? "dead" : same(t, 180) && !pl.fig ? "back" : "void" }; G.msg = null;
}
function leave() {
  const pl = PL[G.k], a = G.hd[G.k] + rad(G.turn), c = cen(G.k);
  G.path.push(pol(c, LEG, a)); G.hd.push(a);
  if (pl.rider) { G.crew.push(LOOKS[G.crew.length % LOOKS.length]); SND.card(); burst(S2(fallen(G.k)), [C.grn, C.wht], 14, 150); } else SND.win();
  G.k++; G.mode = "ride"; G.u = 0; G.msg = null; G.step = null; G.pf = null;
  if (pl.card && CS(pl.card) >= 3 && !SAVE[CK(pl.card)]) PL.length = G.k;   // les 3 cases sont pleines : la carte attend au bout du rail
}
function fail(kind) {
  const pl = PL[G.k], s = why(pl, G.turn, kind); G.mode = "turn"; G.go = null; jPlate(false, s); G.falls++; G.msg = { s, col: C.ora }; G.idle = 0; G.still = 0;
  if (kind === "dead") pl.seenBar = true;
  if (pl.tr === 3) SERIE = 0;   // la série repart (le record, lui, reste)
  if (pl.fig) { if (G.falls >= (pl.eqAfter || 2)) G.eqOn = true; }   // l'aide graduée : le calcul à trous
  else if (G.falls === 2 && pl.fog) G.grad = true;   // ou les nombres sur le bord
  if (G.falls >= 3) { G.given = true; const m = Math.abs(pl.exitNow); G.msg = { s: pl.fig ? "PAS GRAVE. " + (pl.fig.sum ? pl.fig.p : m) + "° + " + pl.fig.g + "° = " + pl.fig.tot + "°." : pl.say !== undefined ? "PAS GRAVE. " + D(m) + ", C'EST ICI." : "PAS GRAVE. LE RAIL EST ICI.", col: C.yel }; jlog("réponse donnée (3e chute)", { n: G.k + 1 }); }
  G.t0 = performance.now(); G.how = []; G.tries = []; G.first = null;
}
function finish() {
  if (G.run === "train") { G.et = 0; SND.card(); G.ph = "tend"; jlog("FIN", { partie: "piste libre", niveau: G.lv, lumieres_gagnees: G.gain, lumieres_en_tout: SAVE.lum || 0 }); return; }
  G.et = 0; SND.card(); G.ph = "end"; G.show = [];
  if (G.run === "pvr") { SAVE.pfv = true; save(); jlog("FIN", { partie: "prouve ton virage", cases: SAVE.pfc || 0 }); return; }   /* 0.43 */
  if (G.run !== "conf") { const q = BQ[G.run]; if (q && G.crew.length > (SAVE[q] || 0)) { SAVE[q] = G.crew.length; save(); } }   // la bande : les riders relevés dans chaque quartier, gardés
  if (G.run === "conf") { G.confL.forEach(n => { if (G.confOk[n] >= 2) { SAVE[CK(n)].ok = true; G.show.push(n); } }); jlog(G.show.length ? "carte confirmée" : "carte pas encore confirmée", { cartes: G.confL, reussies_du_premier_coup: G.confOk }); }
  else RC.forEach(n => { if (CS(n) >= 3 && !SAVE[CK(n)]) { SAVE[CK(n)] = { day: today(), ok: false }; G.show.push(n); jlog("carte réussie (à confirmer un autre jour)", { carte: NMC[n] }); } });
  if (G.show.length) { save(); G.ph = "card"; }
  const cst = n => SAVE[CK(n)] ? (SAVE[CK(n)].ok ? "confirmée" : "réussie") : "pas encore (" + CS(n) + " cases)";
  jlog("FIN", { partie: G.run, riders: G.crew.length, carte_angle_droit: cst(1), carte_angle_plat: cst(2), carte_angles_voisins: cst(3) });
}
/* ================= 0.43 : LA PREUVE SUR UN PLATEAU (C3 bis) =================
   Le virage est juste : avant de repartir, on le prouve, en 3 temps, comme dans le cahier (« on sait / le nom du couple / donc »).
   1. « 50° : COMMENT TU LE SAIS ? » : on touche, sur le dessin, les 2 choses qui l'ont dit (need). Le petit carré et la ligne droite sont des données, comme un nombre.
      C (angle droit) : la part écrite (g) et le petit carré (sq) ; L (ligne droite) : g et la ligne (ln) ; A (2 angles collés) : les 2 nombres (p, g) ; E (une part d'un tout) : le tout (t) et g.
      Toucher sa propre réponse (q) n'est pas compté : « ça, c'est ton nombre ». Retoucher ce qu'on a choisi le retire. Rien n'est jamais faux à ce temps-là.
   2. « CES 2 ANGLES SONT… » : 3 mots, mélangés. Un mot refusé reste en pointillés, avec son pourquoi (orange : compté ; « adjacents » sur un angle droit est vrai mais ne dit pas le total : blanc, pas compté).
   3. Les 3 lignes s'écrivent ; SUITE, et on repart. Une preuve sans refus ni MONTRE-MOI : une case (dans l'histoire), ou 1 lumière de plus (piste libre).
   Les phrases portent « | » : une coupe qui ne sert que si la ligne ne tient pas dans sa zone (pfBrk). G.msg.raw et G.wait.raw gardent ces marques ; .s est la phrase sans elles (menu, journal, robots). */
const PFR = ["COMPLÉMENTAIRES", "SUPPLÉMENTAIRES", "ADJACENTS"], PFOK = { C: 0, L: 1, A: 2, E: 2 }, PFNEED = { C: ["g", "sq"], L: ["g", "ln"], A: ["p", "g"], E: ["t", "g"] };
const pfM = (raw, col) => ({ s: raw.replace(/ \| /g, " "), col, raw });
function pfStart(pl) {
  const F = pl.fig, kind = F.sum ? "A" : F.w ? "E" : F.tot === 180 ? "L" : "C", ord = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ord[i], ord[j]] = [ord[j], ord[i]]; }
  G.pf = { st: 1, kind, need: PFNEED[kind], got: [], miss: 0, aid: false, stray: 0, t: 0, nx: 0, help: false, ord, no: [], kc: -1, els: [], ans: Math.abs(pl.exitNow), g: F.g, p: F.p || 0, tot: F.tot };
  G.msg = null; G.cv = null; jlog("preuve demandée", { n: G.k + 1, figure: kind });
}
function pfCap() {   // la consigne du moment (elle change quand on a touché une des 2 données : elle demande l'autre)
  const f = G.pf, t = f.kind === "C" ? 90 : 180;
  if (f.st >= 2) return "CES 2 ANGLES SONT…";
  if (f.got.length >= f.need.length) return "OUI.";
  if (!f.got.length) return f.ans + "° : COMMENT | TU LE SAIS ? ¶ TOUCHE CE QUI | TE L'A DIT.";
  if (f.kind === "C" || f.kind === "L") return f.got[0] === "g" ? "OUI. ET LE " + t + "°, | D'OÙ VIENT-IL ?" : "OUI : " + t + "°. | ET QUOI D'AUTRE ?";
  return "OUI. | ET QUOI D'AUTRE ?";
}
function pfLines() {   // la preuve écrite : on sait / le nom du couple / donc
  const f = G.pf, k = f.kind, g = f.g + "°";
  const l1 = k === "C" ? "ON SAIT : " + g + " | ET LE PETIT CARRÉ." : k === "L" ? "ON SAIT : " + g + " | ET LA LIGNE DROITE." : k === "A" ? "ON SAIT : " + f.p + "° ET " + g + "." : "ON SAIT : " + f.tot + "° EN TOUT, | ET " + g + ".";
  return l1 + " ¶ ILS SONT | " + PFR[PFOK[k]] + ". ¶ " + (k === "A" ? "DONC " + f.p + "° + " + g + " = " + f.ans + "°." : "DONC " + f.tot + "° − " + g + " = " + f.ans + "°.");
}
function pfPick(id) {   // 1er temps : ce qu'on vient de toucher sur le dessin (null : rien)
  const f = G.pf; f.t = 0;
  if (id === "q") { SND.tick(); G.cv = null; G.msg = pfM("ÇA, C'EST TON NOMBRE. ¶ QUI TE L'A DIT ?", C.wht); return jlog("preuve : sa réponse touchée (pas compté)", { n: G.k + 1 }); }
  if (!id || !f.need.includes(id)) { if (++f.stray >= 2) f.help = true; return; }   /* (à côté : rien n'est dit ; au 2e toucher perdu, MONTRE-MOI est proposé) */
  G.msg = null; G.cv = null;
  if (f.got.includes(id)) { f.got = f.got.filter(x => x !== id); SND.tick(); return jlog("preuve : donnée retirée", { quoi: id }); }   /* (retoucher ce qu'on a choisi le retire) */
  f.got.push(id); SND.clack(); jlog("preuve : donnée touchée", { quoi: id, deja: f.got.length });
  if (f.got.length >= f.need.length) f.nx = 0.5;
}
function pfTouch(p) {   // un toucher sur le plateau pendant la preuve : la chose la plus proche du doigt (à 30 px au plus)
  const f = G.pf; if (!f || f.st !== 1 || f.nx > 0 || G.wait) return;
  const dS = (a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], u = clamp(((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy || 1), 0, 1); return Math.hypot(p[0] - a[0] - u * vx, p[1] - a[1] - u * vy); };
  let best = null, bd = 30; f.els.forEach(el => { const d = el.seg ? Math.min(...el.seg.map(s => dS(s[0], s[1]))) - 8 : Math.hypot(Math.max(0, Math.abs(p[0] - el.x) - el.hw), Math.max(0, Math.abs(p[1] - el.y) - el.hh)); if (d < bd) { bd = d; best = el; } });
  pfPick(best ? best.id : null);
}
function pfTick(dt) {
  const f = G.pf; f.t += dt; if (f.st === 1 && f.t > 8) f.help = true;   /* (on cherche depuis longtemps : MONTRE-MOI est proposé ; la consigne, elle, ne bouge pas) */
  if (f.nx > 0) { f.nx -= dt; if (f.nx <= 0) { f.nx = 0; f.st = 2; f.t = 0; f.kc = -1; G.msg = null; G.cv = null; SND.tick(); } }
}
function pfShow() {   // MONTRE-MOI : les 2 données s'allument ; cette preuve-là ne remplit pas de case
  const f = G.pf; if (!f || f.st !== 1 || f.nx > 0) return; f.aid = true; f.got = f.need.slice(); f.nx = 1.2; G.msg = null; G.cv = null; SND.tick(); jlog("preuve : MONTRE-MOI", { n: G.k + 1 });
}
function pfRule(i) {   // 2e temps : le mot choisi (le bouton i)
  const f = G.pf; if (!f || f.st !== 2 || G.wait) return; const r = f.ord[i]; if (f.no.includes(r)) return; f.t = 0; G.cv = null;
  if (r === PFOK[f.kind]) { SND.win(); G.msg = null; f.st = 3; jlog("preuve : le mot juste", { mot: PFR[r], refus: f.miss }); const raw = pfLines(); G.wait = { s: raw.replace(/ \| /g, " "), raw, pf: true, col: C.wht, t: 0, then: pfEnd }; return; }
  f.no.push(r);
  if (r === 2) { SND.tick(); G.msg = pfM("ADJACENTS, OUI. | ET LE TOTAL ?", C.wht); return jlog("preuve : « adjacents » (vrai, mais ne dit pas le total)", { n: G.k + 1 }); }
  f.miss++; SND.no(); G.msg = pfM(f.kind === "C" ? "LE PETIT CARRÉ | DIT 90°, PAS 180°." : f.kind === "L" ? "LA LIGNE DROITE | DIT 180°, PAS 90°." : "ENSEMBLE, ILS FONT | " + f.tot + "°, PAS " + (r === 0 ? 90 : 180) + "°.", C.ora); jlog("preuve : mot refusé", { mot: PFR[r], figure: f.kind });
}
function pfEnd() {   // la preuve est lue : ce qu'elle rapporte, puis on repart
  const f = G.pf, pl = PL[G.k], net = !!f && !f.miss && !f.aid && !G.given;
  if (net && G.run === "pvr" && (SAVE.pfc || 0) < 3) { SAVE.pfc = (SAVE.pfc || 0) + 1; save(); SND.card(); jlog("case gagnée", { carte: "prouve ton virage", cases: SAVE.pfc }); }
  if (net && pl.tr) { G.gain += 1; G.pop = { at: performance.now(), n: 1 }; SAVE.lum = (SAVE.lum || 0) + 1; save(); jlog("lumière gagnée (preuve)", { en_tout: SAVE.lum }); }
  jlog("preuve finie", { n: G.k + 1, refus: f ? f.miss : 0, montre_moi: f && f.aid ? "oui" : "non" }); G.pf = null; leave();
}
function pfKey(k) {   // au clavier : Tab ou les flèches passent d'une chose à l'autre, Entrée la touche
  const f = G.pf, av = ["Tab", "ArrowRight", "ArrowDown"].includes(k) ? 1 : ["ArrowLeft", "ArrowUp"].includes(k) ? -1 : 0, ok = k === "Enter" || k === " ";
  if (f.st === 1) { const L = f.els.filter(el => el.id !== "q"); if (!L.length || f.nx > 0) return; if (ok) { if (f.kc >= 0) pfPick(L[f.kc % L.length].id); else if (f.help) pfShow(); return; } if (av) f.kc = f.kc < 0 ? (av > 0 ? 0 : L.length - 1) : (f.kc + av + L.length) % L.length; return; }
  if (f.st === 2) { const L = [0, 1, 2].filter(i => !f.no.includes(f.ord[i])); if (ok) { if (L.includes(f.kc)) pfRule(f.kc); return; } if (!av) return; const i = L.indexOf(f.kc); f.kc = L[i < 0 ? (av > 0 ? 0 : L.length - 1) : (i + av + L.length) % L.length]; }
}
function fallen(k) { const pl = PL[k], e = pl.exit || 60; return pol(cen(k), R0 * 0.74, G.hd[k] + Math.PI + sg(e) * 0.7); }   // où attend le rider tombé (derrière, du côté opposé au virage)

function update(dt) {
  G.t += dt; music();
  G.parts = G.parts.filter(q => (q.t += dt) < q.life); G.parts.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; });
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 3);
  if (G.ph === "bande") return BANDE.update(dt);
  if (G.ph === "radio") return RADIO.update(dt);
  if (G.ph === "plan") return PLAN.update(dt);   // le grand plan : une autre scène encore   // une autre scène (un autre style de jeu) : elle se met à jour elle-même
  if (G.ph === "end" || G.ph === "card" || G.ph === "tend") { G.et += dt; return; }
  if (G.ph !== "play") return;
  if (G.wait) G.wait.t += dt;
  G.pfa = clamp((G.pfa || 0) + (G.pf ? dt : -dt) * 3.5, 0, 1); if (G.pf && !G.wait) pfTick(dt);   /* 0.43 */
  if (G.paint < 1 && G.mode !== "ride") { const a = Math.floor(G.paint * 7); G.paint = Math.min(1, G.paint + dt / 1.4); if (Math.floor(G.paint * 7) !== a) SND.tick(); if (G.paint >= 1) SND.spray(); }
  const U = ui(), zP = clamp((Math.min(U.V.w, U.zh || U.V.h) / 2 - 52) / R0, 0.5, 1.5);
  let tx, ty, tz = zP;
  if (G.mode === "ride") {
    G.u = Math.min(1, G.u + dt / 1.3); G.s = G.k * LEG + LEG * ease(G.u);
    const p = posAt(G.s); R.x = p[0]; R.y = p[1]; R.a = p[2];
    if (!G.gad && G.k === GAD && G.u > 0.5) { G.gad = true; SND.card(); burst(S2([R.x, R.y]), [C.yel, C.wht], 14); }
    if (!calm() && Math.random() < 0.5) G.parts.push({ x: S2([R.x, R.y])[0], y: S2([R.x, R.y])[1], vx: (Math.random() - 0.5) * 60, vy: -40, t: 0, life: 0.3, col: C.rail });
    const f = Math.sin(Math.PI * G.u); tx = R.x + Math.cos(R.a) * 70 * f; ty = R.y + Math.sin(R.a) * 70 * f; tz = zP * (1 - 0.12 * f);
    if (G.u >= 1) { if (G.k >= PL.length) finish(); else arrive(); }
  } else {
    const c = cen(G.k), pl = PL[G.k]; tx = c[0]; ty = c[1]; R.x = c[0]; R.y = c[1];
    if (G.given && G.raw !== pl.exitNow) { const d = pl.exitNow - G.raw, stp = 240 * dt; G.raw = Math.abs(d) <= stp ? pl.exitNow : G.raw + sg(d) * stp; const t = PAS * Math.round(G.raw / PAS); if (t !== G.turn) { G.turn = t; SND.tick(); } if (G.raw === pl.exitNow) G.turn = pl.exitNow; }
    R.a = G.hd[G.k] + rad(G.turn);
    if ((G.unGo || G.given) && G.un < 1) G.un = Math.min(1, G.un + dt * 2);   // le dessin tordu se remet droit : le trait vient sous le phare
    if (G.mode === "turn" && G.hello && G.paint >= 1 && !G.wait) {   // la phrase d'arrivée (et, à « aide2 », le dessin qui se tord sous les yeux)
      const h = G.hello; h.t += dt;
      if (h.kind === "tw" && h.t > 0.5) { if (!h.snd) { h.snd = 1; SND.no(); G.shake = 0.4; intro("tordu", pl.id); } G.tw = Math.min(1, (h.t - 0.5) / 0.7); }
      if (h.t >= (h.kind === "tw" ? 1.3 : 0.3)) {
        if (h.kind === "cases") intro("cases", pl.id);
        G.hello = null; G.wait = { s: { g: "UNE PART MESURE " + (pl.fig ? pl.fig.g : "") + "°. L'AUTRE : ?", tw: "CE DESSIN EST TORDU. SEULS LES NOMBRES SONT VRAIS.", cases: "SANS AIDE. 3 RÉUSSITES DU PREMIER COUP : TA CARTE.", mix: "SANS AIDE. ANGLE DROIT OU LIGNE DROITE ? À TOI DE VOIR.", sum: pl.fig && pl.fig.sum ? "2 ANGLES COLLÉS : " + pl.fig.p + "° ET " + pl.fig.g + "°. LES DEUX ENSEMBLE : ?" : "", w: pl.fig ? "TOUT L'ANGLE MESURE " + pl.fig.tot + "°. UNE PART : " + pl.fig.g + "°. L'AUTRE : ?" : "", mix3: "SANS AIDE, ET TOUT EST MÉLANGÉ. REGARDE BIEN CHAQUE FIGURE.", pf1: "TROUVE L'ANGLE. ¶ APRÈS, PROUVE-LE.", pfmix: "TOUT EST MÉLANGÉ, ¶ ET LES DESSINS SONT TORDUS.", conf: G.confL.length > 1 ? "CONFIRME TES " + G.confL.length + " CARTES : " + 2 * G.confL.length + " FIGURES SANS AIDE." : "CONFIRME TA CARTE : 2 FIGURES SANS AIDE." }[h.kind], col: C.wht, t: 0, then() { G.lock = false; G.t0 = performance.now(); G.idle = 0; G.still = 0; } };
      }
    }
    if (G.mode === "turn" && !G.wait && !G.lock) {
      G.still += dt; G.idle += dt; const n = Math.abs(G.turn);
      if (G.still > 0.8 && G.turn !== 0 && G.tries[G.tries.length - 1] !== G.turn) G.tries.push(G.turn);
      if (G.step === "demi" && n === 180 && G.still > 0.35) trick("demi");
      if (G.step === "quart" && n === 90 && G.still > 0.35) trick("quart");
      if (((G.step === "q" && n === 90) || (G.step === "d" && n === 180)) && G.still > 0.35) drawn();
      if (G.step === "trait" && G.turn === pl.s * pl.cut && G.still > 0.35) { G.m1 = true; G.step = "bout"; G.idle = 0; SND.clack(); burst(S2(cen(G.k)), [C.yel, C.wht], 14, 160); jlog("mesure", { part: 1, nombre: pl.cut, secondes: secSince(G.st0), par: G.how }); }
      else if (G.step === "bout" && G.turn === pl.s * TOT(pl) && G.still > 0.35) measured();
      if (G.step === "exit" && G.build < 1) G.build = Math.min(1, G.build + dt * 2);
    }
    if (G.mode === "go") {
      const g = G.go, d = [Math.cos(g.a), Math.sin(g.a)]; g.t += dt; R.a = g.a;
      if (g.kind === "void") { const f = (R0 + 80) * easeOut(Math.min(1, g.t / 0.4)); R.x = c[0] + d[0] * f; R.y = c[1] + d[1] * f; g.fall = clamp((g.t - 0.4) / 0.6, 0, 1); if (g.t >= 0.4 && !g.snd) { g.snd = 1; SND.bail(); } if (g.t >= 1.15) fail("void"); }
      else { const D = g.kind === "dead" ? R0 + 14 : 96, T = 0.45, f = g.t < T ? easeOut(g.t / T) : 1 - ease(Math.min(1, (g.t - T) / T)); R.x = c[0] + d[0] * D * f; R.y = c[1] + d[1] * D * f; if (g.t >= T && !g.snd) { g.snd = 1; SND.no(); G.shake = 0.5; if (g.kind === "dead") pl.seenBar = true; } if (g.t >= 2 * T) fail(g.kind); }
    }
  }
  G.gapB = lerp(G.gapB, G.mode === "ride" ? 0 : R0 * 0.9, 1 - Math.exp(-dt * 4));
  const kf = 1 - Math.exp(-dt * 5); CAM.x = lerp(CAM.x, tx, kf); CAM.y = lerp(CAM.y, ty, kf); CAM.z = lerp(CAM.z, tz, kf);
}

/* ================= LE DESSIN ================= */
function bg(now) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#090b18"); g.addColorStop(1, "#1a1640"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (G.ph !== "play") return;
  const gs = 190, x0 = Math.floor((CAM.x - VW.cx / CAM.z) / gs) - 1, x1 = Math.ceil((CAM.x + (W - VW.cx) / CAM.z) / gs) + 1, y0 = Math.floor((CAM.y - VW.cy / CAM.z) / gs) - 1, y1 = Math.ceil((CAM.y + (H - VW.cy) / CAM.z) / gs) + 1;
  for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) {   // les toits de la ville, vus d'en haut : on sent qu'on file
    const h = Math.abs((i * 73856093) ^ (j * 19349663)) % 97, p = S2([i * gs + 30, j * gs + 30]), w = (gs - 60) * CAM.z;
    ctx.fillStyle = "rgba(30,34,74," + (0.35 + (h % 5) * 0.05) + ")"; rr(p[0], p[1], w, w, 8 * CAM.z); ctx.fill();
    ctx.fillStyle = "rgba(255,210,63,.16)"; for (let q = 0; q < 3; q++) { const u = ((h * (q + 3)) % 7) / 7, v = ((h * (q + 5)) % 5) / 5; ctx.fillRect(p[0] + w * (0.12 + 0.7 * u), p[1] + w * (0.12 + 0.7 * v), 5 * CAM.z, 7 * CAM.z); }
  }
}
function rail(A, B, col = C.rail, al = 1) { const a = S2(A), b = S2(B); ctx.save(); ctx.globalAlpha = al; ctx.lineCap = "round"; ctx.strokeStyle = "rgba(62,232,255,.16)"; ctx.lineWidth = 15 * CAM.z; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 4.5 * CAM.z; ctx.stroke(); ctx.restore(); }
function barrier(c, a, r) { const p = S2(pol(c, r, a)), n = [-Math.sin(a), Math.cos(a)], w = 20 * CAM.z; use("barriere"); ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = C.ora; ctx.lineWidth = 7 * CAM.z; ctx.beginPath(); ctx.moveTo(p[0] - n[0] * w, p[1] - n[1] * w); ctx.lineTo(p[0] + n[0] * w, p[1] + n[1] * w); ctx.stroke(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2 * CAM.z; ctx.setLineDash([5 * CAM.z, 6 * CAM.z]); ctx.stroke(); ctx.restore(); }
function ring(c, al) { const p = S2(c), r = R0 * CAM.z; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fillStyle = "rgba(16,19,42," + 0.86 * al + ")"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = "rgba(244,241,255," + 0.4 * al + ")"; ctx.stroke(); }
function squareAt(p, a, s, q, col = C.wht) { const u = [Math.cos(a), Math.sin(a)], v = [Math.cos(a + s * Math.PI / 2), Math.sin(a + s * Math.PI / 2)]; use("carre"); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineJoin = "miter"; ctx.beginPath(); ctx.moveTo(p[0] + u[0] * q, p[1] + u[1] * q); ctx.lineTo(p[0] + (u[0] + v[0]) * q, p[1] + (u[1] + v[1]) * q); ctx.lineTo(p[0] + v[0] * q, p[1] + v[1] * q); ctx.stroke(); ctx.restore(); }
function wedge(p, r, a0, a1, fill) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.arc(p[0], p[1], r, Math.min(a0, a1), Math.max(a0, a1)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
function gauge(p, r) { ctx.save(); ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.yel; ctx.stroke(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ctx.beginPath(); ctx.moveTo(p[0] + Math.cos(a) * r * 0.62, p[1] + Math.sin(a) * r * 0.62); ctx.lineTo(p[0] + Math.cos(a) * r * 0.9, p[1] + Math.sin(a) * r * 0.9); ctx.lineWidth = 2; ctx.stroke(); } ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + r * 0.55, p[1] - r * 0.45); ctx.lineWidth = 3; ctx.strokeStyle = C.wht; ctx.stroke(); ctx.restore(); }

function drawWorld(now) {
  const k = G.k, n = G.path.length - 1, pl = at(), z = CAM.z;
  for (let i = Math.max(0, n - 3); i < n; i++) {   // les rails déjà pris (le dernier s'allume sous le rider quand on sort du brouillard)
    const fogLeg = G.mode === "ride" && i === n - 1 && i >= 1 && PL[i - 1] && PL[i - 1].fog;
    rail(G.path[i], fogLeg ? [R.x, R.y] : G.path[i + 1], C.rail, i < n - 2 ? 0.35 : 1);
  }
  if (!G.gad && n > GAD) { const A = G.path[GAD], B = G.path[GAD + 1]; gauge(S2([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]), 15 * z); }
  for (let j = Math.max(0, n - 3); j < n; j++) if (!(pl && j === k)) ring(G.path[j + 1], j < k ? 0.5 : 0.85);
  if (pl) drawPlate(now, pl);
  // la bande, puis le rider
  const lead = G.mode === "ride" ? G.s : (k + 1) * LEG, sc = clamp(z * 1.15, 0.75, 1.5);
  G.crew.forEach((lk, i) => { const q = posAt(lead - G.gapB - 50 * (i + 1)), s = S2(q); rider(s[0], s[1], q[2], sc * 0.88, lk); });
  const f = G.go && G.go.fall ? G.go.fall : 0, s = S2([R.x, R.y]); rider(s[0], s[1], R.a + f * 9, sc * (1 - 0.85 * f));
}
function seg(a, b, col, lw, dash) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.restore(); }
function chip(s, p, col, bg, size = 17) { return anchor(text(s, p[0], p[1], { size, wt: 900, col, bg, pad: 4 }), p[0], p[1], 6); }   // un nombre posé DANS sa part (le robot mesure la distance)
function drawPlate(now, pl) {
  const k = G.k, cw = cen(k), c = S2(cw), z = CAM.z, Rp = R0 * z, h0 = G.hd[k], t = G.turn, e = pl.exitNow, ha = h0 + rad(t), free = pl.tricks || pl.draw || pl.mes, late = [];
  const ground = (pl.draw && G.dz >= 1) || pl.mes || pl.fig;   // un dessin est-il posé au sol ?
  if (G.pf) G.pf.els = [];   /* 0.43 : ce qui se touche pendant la preuve est relevé à chaque image */
  // les rails qui partent du plateau
  if (!pl.fog && !free && !pl.fig) { const far = pol(cw, LEG, h0 + rad(e)); rail(pol(cw, R0, h0 + rad(e)), far); ring(far, 0.5); }
  if (free && G.step === "exit") rail(pol(cw, R0, h0 + rad(e)), pol(cw, R0 + (LEG - R0) * easeOut(G.build), h0 + rad(e)));
  (pl.dead || []).forEach(d => { const a = h0 + rad(d); const open = pl.hideBar && !pl.seenBar; rail(pol(cw, R0, a), pol(cw, R0 + (open ? 260 : 46), a), C.rail, open ? 1 : 0.75); if (!open) barrier(cw, a, R0 + 34); });
  if (pl.fog && !calm()) for (let i = 0; i < 12; i++) { const a = i * 2.4 + now / 9000 * (i % 2 ? 1 : -1), r = Rp * (1.35 + 0.25 * (i % 4)), q = pol(c, r, a), gr = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], Rp * 0.7); gr.addColorStop(0, "rgba(170,180,215,.2)"); gr.addColorStop(1, "rgba(170,180,215,0)"); ctx.fillStyle = gr; ctx.fillRect(q[0] - Rp * 0.7, q[1] - Rp * 0.7, Rp * 1.4, Rp * 1.4); }
  if (pl.fog) { use("brouillard"); const gr = ctx.createRadialGradient(c[0], c[1], Rp, c[0], c[1], Rp * 2.6); gr.addColorStop(0, "rgba(120,130,170,0)"); gr.addColorStop(0.25, "rgba(120,130,170,.34)"); gr.addColorStop(1, "rgba(120,130,170,.2)"); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(c[0], c[1], Rp * 2.6, 0, TAU); ctx.fill(); }
  ring(cw, 1);
  // le dessin au sol : l'angle laissé par le quart de tour (dessin), l'angle droit coupé en 2 parts (parts), la figure où une part manque (fig)
  if (ground) {
    const tt = TOT(pl), s = pl.draw ? G.cs : pl.mes ? pl.s : sg(e); let a1 = h0 + rad(tt * s), L = pl.fig ? pl.fig.L : [1.12, 1.12, 1.05], dashEnd = null;
    if (pl.draw && tt === 180) L = [2.4, 2.4];   // une ligne droite : elle dépasse largement le plateau, des 2 côtés
    if (tt === 180) use("plat");
    if (pl.draw && G.dz === 5) { const u = calm() ? 0.7 : Math.sin(now / 420); L = [1 + 0.36 * u, 1 - 0.36 * u]; }   // les traits s'allongent et raccourcissent : le nombre ne bouge pas
    if (pl.mes) {
      const ac = h0 + rad(pl.s * pl.cut);
      if (G.m1) {
        wedge(c, Rp * 0.94, h0, ac, "rgba(255,210,63,.34)"); const lp = pol(c, Rp * 0.64, (h0 + ac) / 2); late.push(() => chip(D(pl.cut), lp, C.ink, "rgba(255,210,63,.96)"));
        const ex = Math.min(tt, pl.s * t) - pl.cut;
        if (ex > 0) { const ae = h0 + rad(pl.s * (pl.cut + ex)); wedge(c, Rp * 0.94, ac, ae, "rgba(255,79,163,.42)"); if (ex >= 15) { const lq = pol(c, Rp * 0.68, (ac + ae) / 2); late.push(() => chip(D(ex), lq, C.wht, "rgba(180,40,110,.94)")); } }
      }
      ctx.save(); ctx.globalAlpha = G.m1 || calm() ? 1 : 0.55 + 0.45 * Math.abs(Math.sin(now / 320)); seg(c, pol(c, Rp * 1.05, ac), C.pink, G.m1 ? 4 : 6); ctx.restore();
      if (G.m2) arcTot(c, Rp, h0, a1, D(tt), false, pl, late);
    }
    if (pl.fig) {
      const F = pl.fig, ans = Math.abs(e), bent = F.dr !== null && G.tw > 0 && G.un < 1, la = F.dr === null ? ans : lerp(lerp(ans, F.dr, ease(G.tw)), ans, ease(G.un));   // la : où est dessiné le trait qu'on cherche (au vrai endroit, ou ailleurs si le dessin est tordu)
      const jit = bent && !calm() && (now % 2300) < 90 ? 3 : 0, po = easeOut(G.paint), nb = v => G.paint >= 1 ? v : PAS * Math.round(v * po / PAS);
      use("question"); if (bent) use("tordu");
      if (F.sum) {   // 2 angles collés : le trait cherché est celui du bout ; un dessin tordu étire ou serre les 2 angles ensemble
        a1 = h0 + rad(s * la); if (bent) dashEnd = [9, 7]; const ac = h0 + rad(s * la * F.p / tt);
        wedge(c, Rp * 0.94, h0, h0 + (ac - h0) * po, "rgba(150,120,255,.42)"); wedge(c, Rp * 0.94, ac, ac + (a1 - ac) * po, "rgba(255,79,163,.42)");
        seg([c[0] + jit, c[1]], pol([c[0] + jit, c[1]], Rp * L[2], ac), C.wht, 3);
        const l1 = pol(c, Rp * 0.78, (h0 + ac) / 2), l2 = pol(c, Rp * 0.78, (ac + a1) / 2);
        late.push(() => { pfEl("p", l1, chip(D(nb(F.p)), l1, C.wht, "rgba(96,70,200,.95)")); pfEl("g", l2, chip(D(nb(F.g)), l2, C.wht, "rgba(180,40,110,.94)")); });
        if (G.paint >= 1) arcTot(c, Rp, h0, a1, D(tt), !G.unGo && !G.given, pl, late);
      } else {
        const al = h0 + rad(s * la), ap = h0 + rad(s * (tt - (tt - la) * po)), rq = F.w ? 0.78 : 0.6, rg = F.w ? 0.78 : 0.7;
        wedge(c, Rp * 0.94, ap, a1, "rgba(255,79,163,.42)");
        seg([c[0] + jit, c[1]], pol([c[0] + jit, c[1]], Rp * L[2], al), C.wht, 3, bent ? [9, 7] : null);   // le trait qui coupe (en pointillés tant que le dessin est tordu)
        const gv = nb(F.g), lg = pol(c, Rp * (F.w ? awayR(c, Rp, rg, (al + a1) / 2, pol(c, Rp * 0.4, (h0 + a1) / 2), D(F.g), D(tt)) : rg), (al + a1) / 2);
        late.push(() => pfEl("g", lg, chip(D(gv), lg, C.wht, "rgba(180,40,110,.94)")));
        if (!G.unGo && !G.given && G.paint >= 1) { const lq = pol(c, Rp * rq, (h0 + al) / 2); late.push(() => { const b = chip("?", lq, C.ink, "rgba(255,210,63,.96)", 20); if (b) nudge(pl, b.x, b.y, b.w, b.h, 8); }); }
        if (F.w && G.paint >= 1) arcTot(c, Rp, h0, a1, D(tt), false, pl, late);
      }
    }
    use("angle"); seg(c, pol(c, Rp * L[0], h0), C.wht, 5); seg(c, pol(c, Rp * L[1], a1), C.wht, 5, dashEnd);
    if (tt === 90 && (!pl.draw || G.dz >= 2)) squareAt(c, h0, s, Rp * 0.3);
    if (G.pf && pl.fig) pfMarks(c, Rp, h0, a1, s, L);
  }
  // la trace du virage : du pointillé « tout droit » jusqu'au phare (elle naît du geste)
  if (t !== 0) {
    use("trace"); const a0 = h0, a1 = ha;
    if (!(pl.mes && G.m1)) { ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.arc(c[0], c[1], Rp, a0, a1, t < 0); ctx.closePath(); ctx.fillStyle = "rgba(255,210,63,.2)"; ctx.fill(); }
    ctx.beginPath(); ctx.arc(c[0], c[1], Rp, a0, a1, t < 0); ctx.strokeStyle = C.yel; ctx.lineWidth = 5; ctx.stroke();
    if (!ground) seg(c, pol(c, Rp + 12, h0), "rgba(244,241,255,.75)", 2.5, [7, 7]);
    if (KNOWN.has("compteur")) { ctx.strokeStyle = "rgba(244,241,255,.9)"; ctx.lineWidth = 2; for (let d = 10; d <= Math.abs(t); d += 10) { const a = h0 + rad(sg(t) * d), len = d % 90 === 0 ? 16 : d % 30 === 0 ? 11 : 6, p0 = pol(c, Rp - len, a), p1 = pol(c, Rp, a); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); } }
  }
  // l'aide de la 2e chute dans le brouillard : les nombres sur le bord, du côté du virage demandé
  if (G.grad) { use("compteur"); const s = sg(e); for (let d = 30; d <= 150; d += 30) { const a = h0 + rad(s * d), p0 = pol(c, Rp - 12, a), p1 = pol(c, Rp, a), lp = pol(c, Rp - 28, a); ctx.strokeStyle = C.wht; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); anchor(text(String(d), lp[0], lp[1], { size: 16, wt: 700, col: C.wht }), p0[0], p0[1], 24); } }
  // les repères des figures, si on cherche depuis longtemps
  if (((pl.tricks && (G.step === "demi" || G.step === "quart")) || (pl.draw && (G.step === "q" || G.step === "d") && G.dz < 1)) && secSince(G.st0) > 7 * (VITE ? 0.3 : 1)) (G.step === "demi" || G.step === "d" ? [180] : [90, -90]).forEach(d => { const p = pol(c, Rp, h0 + rad(d)); ctx.beginPath(); ctx.arc(p[0], p[1], 7, 0, TAU); ctx.fillStyle = C.wht; ctx.globalAlpha = calm() ? 1 : 0.55 + 0.45 * Math.abs(Math.sin(now / 300)); ctx.fill(); ctx.globalAlpha = 1; });
  // le rider tombé qui connaît le chemin
  if (pl.rider) { const f = S2(fallen(k)); rider(f[0], f[1], h0 + 2.2, clamp(z, 0.7, 1.3) * 0.85, LOOKS[G.crew.length % LOOKS.length]); }
  // le phare et sa poignée
  if (G.mode === "turn" && !(pl.draw && G.dz >= 1 && G.dz <= 5)) { const tip = pol(c, Rp, ha); ctx.strokeStyle = C.yel; ctx.lineWidth = 3.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke(); ctx.beginPath(); ctx.arc(tip[0], tip[1], 9, 0, TAU); ctx.fillStyle = C.yel; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.ink; ctx.stroke(); }
  late.forEach(f => f());   // les nombres passent par-dessus le phare : jamais barrés
  if (pl.rider && pl.say !== undefined) bubble(c, Rp, pl, h0);
  // le compteur : le nombre du virage, posé au milieu de son arc
  if (KNOWN.has("compteur") && (G.mode === "turn" || G.mode === "go")) { use("compteur"); const cz = G.casesOn && KNOWN.has("cases") && G.run !== "conf" ? 226 : 132 /* (0.43 : ni derrière les 3 cases, à droite du MENU : vu couché, « 50° » caché sous elles, alors que la preuve parle de lui) */, coin = q => q[1] < 64 || (q[1] < 78 && (q[0] < cz || q[0] > W - 96));   /* (0.46 : ni dans le bandeau du haut : vu couché, « 115° » entre MENU et les lumières) */ let am = h0 + rad(t / 2); for (let i = 1; i < 12 && coin(pol(c, Rp + 24, am)); i++) { const q = [am + i * 0.14, am - i * 0.14].find(v => !coin(pol(c, Rp + 24, v))); if (q !== undefined) am = q; } const lp = pol(c, Rp + 24, am), rim = pol(c, Rp, am);   /* (0.16 : le compteur ne se pose jamais contre le bouton du coin : il glisse le long de la roue ; vu en couché, « 180° » contre FIN) */
    const cb = anchor(text(D(Math.abs(t)), lp[0], lp[1], { size: 22, wt: 900, col: C.yel, bg: "rgba(16,19,42,.92)", pad: 5 }), rim[0], rim[1], 34); if (G.pf && cb) G.pf.els.push({ id: "q", x: lp[0], y: lp[1], hw: cb.w / 2 + 4, hh: cb.h / 2 + 4 }); }
  // la main qui montre le geste (au 1er plateau, puis seulement si on ne fait rien depuis longtemps ; jamais là où elle donnerait la réponse ou montrerait un côté)
  const idleMax = pl.hand && !G.ever ? 0.6 : 8;
  if (G.mode === "turn" && !G.wait && !G.given && !G.lock && !pl.fog && !pl.fig && !((pl.draw || pl.mes) && G.step === "exit" && same(t, e)) && G.idle > idleMax) {
    const dest = pl.tricks ? { demi: 180, tour: 350, quart: 90 }[G.step] || 60 : G.step === "exit" ? e : pl.draw ? TOT(pl) * sg(t) : pl.mes ? pl.s * (G.step === "trait" ? pl.cut : TOT(pl)) : e;
    const u = (now / 2200) % 1, a = ha + rad((dest - (pl.tricks ? 0 : t)) * ease(Math.min(1, u * 1.4))), p = pol(c, Rp * 0.8, a); handShape(p[0] + 6, p[1] + 22, u < 0.9 ? 0.95 : 0.3, true); G.handOn = true;
  }
}
function pfEl(id, p, b) {   /* 0.43 : un nombre de la figure, pendant la preuve : il se touche ; choisi, il est cerclé de jaune */
  const f = G.pf; if (!f || !b) return b; f.els.push({ id, x: p[0], y: p[1], hw: b.w / 2 + 4, hh: b.h / 2 + 4 });
  if (f.got.includes(id)) { ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 3.5; rr(b.x - 7, b.y - 7, b.w + 14, b.h + 14, 10); ctx.stroke(); ctx.restore(); }
  return b;
}
function pfMarks(c, Rp, h0, a1, s, L) {   /* 0.43 : le petit carré (angle droit) et la ligne droite se touchent aussi : ce sont des données ; choisis, ils passent au jaune */
  const f = G.pf;
  if (f.kind === "C") { const q = Rp * 0.3, m = pol(pol(c, q / 2, h0), q / 2, h0 + s * Math.PI / 2); f.els.push({ id: "sq", x: m[0], y: m[1], hw: Math.max(22, q / 2 + 6), hh: Math.max(22, q / 2 + 6) });
    if (f.got.includes("sq")) { const A = pol(c, q, h0), B = pol(A, q, h0 + s * Math.PI / 2), Cc = pol(c, q, h0 + s * Math.PI / 2); ctx.save(); ctx.fillStyle = "rgba(255,210,63,.38)"; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(Cc[0], Cc[1]); ctx.closePath(); ctx.fill(); ctx.restore(); squareAt(c, h0, s, q, C.yel); } }
  if (f.kind === "L") { const e0 = pol(c, Rp * L[0], h0), e1 = pol(c, Rp * L[1], a1), m = pol(c, Rp * L[1] * 0.9, a1); f.els.push({ id: "ln", x: m[0], y: m[1], hw: 14, hh: 14, seg: [[pol(c, Rp * 0.34, h0), e0], [pol(c, Rp * 0.34, a1), e1]] });
    if (f.got.includes("ln")) { seg(c, e0, C.yel, 6); seg(c, e1, C.yel, 6); } }
}
function pfBrk(s, w, z) { return s.split(" ¶ ").map(l => { const j = l.replace(/ \| /g, " "); return tw(j, z, 900) <= w ? j : l.replace(/ \| /g, " ¶ "); }).join(" ¶ "); }   /* « | » : une coupe qui ne sert que si la ligne ne tient pas */
function pfPara(s, cx, y0, w, y1, col) {   /* un texte de la preuve dans sa zone : la plus grande taille (19 à 16) où chaque ligne tient, coupes choisies comprises */
  let z = 19, t; for (;;) { t = pfBrk(s, w, z); const L = t.split(" ¶ "); if ((L.every(l => tw(l, z, 900) <= w) && L.length * z * 1.3 <= y1 - y0) || z <= 16) break; z--; }
  return para(t, cx, y0, w, y1, col, z);
}
function pfHud(U) {   /* les boutons de la preuve : MONTRE-MOI (1er temps, si on cherche), puis les 3 mots (2e temps) ; le curseur du clavier */
  const f = G.pf;
  if (f.st === 1) {
    if (f.help && f.nx <= 0) btn("pf:aide", "MONTRE-MOI", ...U.go, { size: 18, fill: C.bg2, col: C.wht, bd: C.dim });
    const L = f.els.filter(el => el.id !== "q"), el = f.kc >= 0 && L.length ? L[f.kc % L.length] : null;
    if (el) { ctx.save(); ctx.strokeStyle = C.wht; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]); rr(el.x - el.hw - 8, el.y - el.hh - 8, 2 * el.hw + 16, 2 * el.hh + 16, 11); ctx.stroke(); ctx.restore(); }
    return;
  }
  if (f.st !== 2) return;
  for (let i = 0; i < 3; i++) {
    const r = f.ord[i], [x, y, w, h] = U.rb(i), no = f.no.includes(r);
    if (no) { ctx.save(); ctx.globalAlpha = 0.6; rr(x, y, w, h, 14); ctx.fillStyle = C.bg2; ctx.fill(); ctx.setLineDash([7, 6]); ctx.lineWidth = 2.5; ctx.strokeStyle = C.dim; ctx.stroke(); ctx.restore(); text(PFR[r], x + w / 2, y + h / 2, { size: 16, wt: 900, col: C.dim }); }
    else btn("pf:r" + i, PFR[r], x, y, w, h, { size: 18, fill: C.bg2, col: C.wht, bd: C.wht });
    if (f.kc === i && !no) { ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 3; rr(x - 3, y - 3, w + 6, h + 6, 16); ctx.stroke(); ctx.restore(); }
  }
}
function awayR(c, Rp, r, a, q, s1, s2) {   // un nombre s'écarte vers le bord tant que son étiquette toucherait celle du petit arc (vu le 20 décembre avec la vraie police, petit écran couché)
  const hw = (tw(s1, 17, 900) + tw(s2, 20, 900)) / 2 + 12; for (; r < 0.9; r += 0.02) { const p = pol(c, Rp * r, a); if (Math.abs(p[0] - q[0]) >= hw || Math.abs(p[1] - q[1]) >= 31) break; } return r;
}
function arcTot(c, Rp, a0, a1, s, ask, pl, late) {   // le petit arc près du centre : TOUT l'angle, d'un côté à l'autre, et son nombre (ou « ? » quand c'est lui qu'on cherche)
  use("arc"); const r = Rp * 0.4, p = pol(c, r, (a0 + a1) / 2); ctx.save(); ctx.strokeStyle = ask ? C.yel : C.wht; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(c[0], c[1], r, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke(); ctx.restore();
  late.push(() => { if (!ask) return pfEl(pl && pl.fig && pl.fig.sum ? "q" : "t", p, chip(s, p, C.wht, "rgba(16,19,42,.95)")); const b = chip("?", p, C.ink, "rgba(255,210,63,.96)", 20); if (b) nudge(pl, b.x, b.y, b.w, b.h, 8); });
}
function arrowIcon(x, y, s, col) { ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3.5; ctx.lineCap = "round"; const a0 = -Math.PI * 0.5 - s * 2.1, a1 = -Math.PI * 0.5 + s * 2.1; ctx.beginPath(); ctx.arc(x, y, 12, a0, a1, s < 0); ctx.stroke(); const p = [x + 12 * Math.cos(a1), y + 12 * Math.sin(a1)], d = a1 + s * Math.PI / 2; ctx.beginPath(); ctx.moveTo(p[0] + 9 * Math.cos(d), p[1] + 9 * Math.sin(d)); ctx.lineTo(p[0] + 7 * Math.cos(d + 2.4), p[1] + 7 * Math.sin(d + 2.4)); ctx.lineTo(p[0] + 7 * Math.cos(d - 2.4), p[1] + 7 * Math.sin(d - 2.4)); ctx.closePath(); ctx.fill(); ctx.restore(); }
function nudge(pl, x, y, w, h, r) {   // dans le brouillard, si on ne fait rien depuis longtemps : ce qu'il faut lire bat doucement (jamais une main : elle montrerait un côté)
  if (!(pl.fog || pl.fig) || G.mode !== "turn" || G.wait || G.given || G.lock || G.idle <= 8) return; const u = calm() ? 0.4 : (performance.now() / 1100) % 1;
  ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 3; ctx.globalAlpha = 1 - u * 0.8; rr(x - 4 - u * 8, y - 4 - u * 8, w + 8 + u * 16, h + 8 + u * 16, r + 2 + u * 6); ctx.stroke(); ctx.restore(); G.nudge = true;
}
function bubble(c, Rp, pl, h0) {   // ce que dit le rider tombé : le sens du virage, et son nombre (ou le petit carré). Posée près de lui, dans le plateau.
  use("bulle"); const sd = sg(pl.exitNow), bc = pol(c, Rp * 0.6, h0 + Math.PI + sd * 1.66), w = 84, h = 42, x = bc[0] - w / 2, y = bc[1] - h / 2, f = S2(fallen(G.k)), d = Math.atan2(f[1] - bc[1], f[0] - bc[0]), L = Math.hypot(f[0] - bc[0], f[1] - bc[1]) * 0.72;
  ctx.fillStyle = C.wht; ctx.beginPath(); ctx.moveTo(bc[0] + Math.cos(d + 1.57) * 9, bc[1] + Math.sin(d + 1.57) * 9); ctx.lineTo(bc[0] + Math.cos(d) * L, bc[1] + Math.sin(d) * L); ctx.lineTo(bc[0] + Math.cos(d - 1.57) * 9, bc[1] + Math.sin(d - 1.57) * 9); ctx.closePath(); ctx.fill();
  rr(x, y, w, h, 13); ctx.fill(); arrowIcon(x + 23, y + 22, sd, C.ink);
  if (pl.say === "sq") { use("carre"); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.strokeRect(x + 46, y + 11, 20, 20); }
  else text(String(Math.abs(pl.say)), x + 58, y + 21, { size: 20, wt: 900, col: C.ink });
  nudge(pl, x, y, w, h, 13);
}
function eqLine(parts, cx, y, maxw, tot = 90) {   // un calcul sur une ligne, chaque nombre dans la couleur de sa part ; le petit dessin au bout rappelle d'où vient le 90 (le petit carré) ou le 180 (la ligne droite)
  const gap = 9; let z = 27, ws, tot0; do { z--; ws = parts.map(q => tw(q[0], z, 900)); tot0 = ws.reduce((a, w) => a + w, 0) + gap * (parts.length - 1) + (tot === 180 ? 34 : tot === 90 ? 24 : 0); } while (tot0 > maxw && z > 17);
  let x = cx - tot0 / 2; use("calcul"); parts.forEach((q, i) => { text(q[0], x, y, { size: z, wt: 900, col: q[1], al: "left" }); x += ws[i] + gap; }); ctx.strokeStyle = C.wht; ctx.lineWidth = 2.5; ctx.lineCap = "round";
  if (tot === 180) { use("plat"); ctx.beginPath(); ctx.moveTo(x + 2, y + 7); ctx.lineTo(x + 30, y + 7); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 16, y + 7, 9, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 16, y + 7, 2.5, 0, TAU); ctx.fillStyle = C.wht; ctx.fill(); }
  else if (tot === 90) { use("carre"); ctx.strokeRect(x + 2, y - 9, 18, 18); }
}
function lines(s, cx, y, w, z, col, a = 1) { const L = wrapT(s, w, z); L.forEach((l, i) => text(l, cx, y + i * z * 1.3, { size: z, wt: 900, col, a })); return y + L.length * z * 1.3; }
function cardDraw(x, y, w, h, ok, n = 1) {   // la carte ANGLE DROIT (l'angle, son petit carré, ses 2 parts) ou ANGLE PLAT (la ligne droite, ses 2 parts)
  rr(x, y, w, h, 14); ctx.fillStyle = C.wht; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.yel; ctx.stroke();
  if (n === 3) {   // VOISINS : 2 angles collés et le petit arc du tout
    const q = Math.min(w * 0.48, (h - 50) * 0.85), O = [x + w / 2 - q * 0.29, y + (h - 34) / 2 + q * 0.475 + 4], a2 = -rad(50), a3 = -rad(118);
    wedge(O, q * 0.94, a2, 0, "rgba(150,120,255,.6)"); wedge(O, q * 0.94, a3, a2, "rgba(255,79,163,.5)");
    seg(O, pol(O, q * 1.08, 0), C.ink, 3.5); seg(O, pol(O, q * 1.08, a3), C.ink, 3.5); seg(O, pol(O, q, a2), C.ink, 2.5);
    ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(O[0], O[1], q * 0.38, a3, 0); ctx.stroke(); ctx.restore();
  } else if (n === 2) {
    const q = Math.min(w * 0.4, (h - 50) * 0.62), O = [x + w / 2, y + (h - 34) / 2 + q / 2 + 4], ac = -rad(50);
    wedge(O, q * 0.94, -Math.PI, ac, "rgba(255,190,30,.6)"); wedge(O, q * 0.94, ac, 0, "rgba(255,79,163,.5)");
    seg([O[0] - q * 1.1, O[1]], [O[0] + q * 1.1, O[1]], C.ink, 3.5); seg(O, pol(O, q, ac), C.ink, 2.5); ctx.beginPath(); ctx.arc(O[0], O[1], 3.5, 0, TAU); ctx.fillStyle = C.ink; ctx.fill();
  } else {
    const q = Math.min(w * 0.5, (h - 50) * 0.8), O = [x + w / 2 - q / 2, y + (h - 34) / 2 + q / 2 + 4], up = -Math.PI / 2, ac = up + rad(55);
    wedge(O, q * 0.94, up, ac, "rgba(255,190,30,.6)"); wedge(O, q * 0.94, ac, 0, "rgba(255,79,163,.5)");
    seg(O, pol(O, q * 1.08, up), C.ink, 3.5); seg(O, pol(O, q * 1.08, 0), C.ink, 3.5); seg(O, pol(O, q, ac), C.ink, 2.5); squareAt(O, up, 1, Math.max(8, q * 0.2), C.ink);
  }
  text(NMK[n], x + w / 2, y + h - 19, { size: 16, wt: 900, col: C.ink });
  if (ok) { const b = [x + w - 8, y + 8]; ctx.beginPath(); ctx.arc(b[0], b[1], 16, 0, TAU); ctx.fillStyle = C.grn; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(b[0] - 7, b[1]); ctx.lineTo(b[0] - 2, b[1] + 6); ctx.lineTo(b[0] + 8, b[1] - 6); ctx.stroke(); }
}
function qIcon(i, x, y, q) {   // un dessin par quartier des Rails (le chemin seulement) : angle droit, ligne droite, voisins, croix, tour complet
  if (i === 0) { ctx.moveTo(x - q, y - q); ctx.lineTo(x - q, y + q); ctx.lineTo(x + q, y + q); ctx.moveTo(x - q, y + 2); ctx.lineTo(x - 2, y + 2); ctx.lineTo(x - 2, y + q); }
  if (i === 1) { ctx.moveTo(x - q - 1, y + 4); ctx.lineTo(x + q + 1, y + 4); ctx.moveTo(x, y + 4); ctx.lineTo(x + 5, y - q); }
  if (i === 2) { ctx.moveTo(x + q, y + q - 1); ctx.lineTo(x - q, y + q - 1); ctx.lineTo(x + q * 0.7, y - q * 0.5); ctx.moveTo(x - q, y + q - 1); ctx.lineTo(x - q * 0.2, y - q); }
  if (i === 3) { ctx.moveTo(x - q, y - q + 2); ctx.lineTo(x + q, y + q - 2); ctx.moveTo(x - q, y + q - 2); ctx.lineTo(x + q, y - q + 2); }
  if (i === 4) { ctx.moveTo(x - q * 0.85, y - q * 0.9); ctx.lineTo(x - q * 0.15, y + q * 0.9); ctx.moveTo(x + q * 0.15, y - q * 0.9); ctx.lineTo(x + q * 0.85, y + q * 0.9); ctx.moveTo(x - q, y + q * 0.1); ctx.lineTo(x + q, y - q * 0.1); }   // les parallèles : 2 rails penchés, un 3e qui les coupe (surtout pas le signe « différent »)
  if (i === 5) { ctx.moveTo(x + q * 0.9, y); ctx.arc(x, y, q * 0.9, 0, TAU); ctx.moveTo(x, y); ctx.lineTo(x, y - q * 0.9); }
}
function mapStrip(cx, y, w, lit = 1) {   // les 5 quartiers des Rails : ceux qui sont allumés, puis ceux encore dans le noir (une forme par quartier : angle droit, ligne droite, voisins, croix, tour complet)
  const n = 6, gap = w / (n - 1), x0 = cx - w / 2, r0 = Math.min(24, gap * 0.42), q = r0 * 0.45; ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
  seg([x0, y], [x0 + w, y], "rgba(138,144,189,.55)", 3, [4, 8]); if (lit > 1) seg([x0, y], [x0 + gap * (lit - 1), y], C.rail, 3.5);
  for (let i = 0; i < n; i++) {
    const x = x0 + gap * i; ctx.beginPath(); const on = i < lit; ctx.beginPath(); ctx.arc(x, y, on ? r0 : r0 * 0.86, 0, TAU); ctx.fillStyle = on ? C.ink : "rgba(22,26,54,.96)"; ctx.fill(); ctx.lineWidth = on ? 3.5 : 2; ctx.strokeStyle = on ? C.rail : C.dim; ctx.stroke();
    ctx.strokeStyle = on ? C.yel : C.dim; ctx.lineWidth = 2.5; ctx.beginPath();
    qIcon(i, x, y, q);
    ctx.stroke();
  }
  ctx.restore();
}
function capNow() {
  const pl = at(); if (!pl) return null;
  if (G.wait) return G.wait.eq ? null : [G.wait.s, G.wait.col, G.wait.raw];
  if (G.msg && !seeCons(G.msg)) return [G.msg.s, G.msg.col, G.msg.raw];   /* 0.23 : le message reste tant qu'on veut ; le bouton CONSIGNE montre la consigne à sa place */
  return capBase();
}
function capBase() {   // la consigne du moment, sans le message qui la cache
  const pl = at(); if (!pl) return null;
  if (G.lock) return null;
  if (G.pf) { const r = pfCap(); return [r.replace(/ \| /g, " "), C.wht, r]; }   /* 0.43 : la consigne de la preuve */
  if (pl.tricks) return TRICK[G.step] ? [TRICK[G.step][0], C.wht] : null;
  if (pl.draw) return G.step === "q" ? ["REFAIS UN QUART DE TOUR", C.wht] : G.step === "d" ? ["REFAIS UN DEMI-TOUR", C.wht] : null;
  if (pl.mes) return G.step === "trait" ? ["TOURNE JUSQU'AU TRAIT ROSE", C.wht] : G.step === "bout" ? [TOT(pl) === 180 ? "CONTINUE JUSQU'AU BOUT DE LA LIGNE" : "CONTINUE JUSQU'AU DERNIER TRAIT", C.wht] : null;
  if (pl.fig) return [pl.fig.sum ? "TROUVE L'ANGLE ENTIER" : "TROUVE LA PART QUI MANQUE", C.wht];
  return pl.cap ? [pl.cap, C.wht] : null;
}
function hud(U, now) {
  const pl = at();
  // derrière les textes et les boutons : un fond sombre, pour que rien de la ville ne passe dessous
  if (U.land) { const g = ctx.createLinearGradient(U.colx - 30, 0, U.colx + 10, 0); g.addColorStop(0, "rgba(9,11,24,0)"); g.addColorStop(1, "rgba(9,11,24,.94)"); ctx.fillStyle = g; ctx.fillRect(U.colx - 30, 0, W, H); }
  else { const gt = G.pf ? 4 : 22, gb = G.pf ? 162 : 106, gh = G.pf ? 12 : 28;   /* (pendant une preuve, le bas porte 3 boutons : le fond sombre monte avec eux, et son bord est court pour ne pas voiler le nombre du virage) */
    let g = ctx.createLinearGradient(0, U.top - 6, 0, U.top + gt); g.addColorStop(0, "rgba(9,11,24,.94)"); g.addColorStop(1, "rgba(9,11,24,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, U.top + gt); g = ctx.createLinearGradient(0, H - gb, 0, H - gb + gh); g.addColorStop(0, "rgba(9,11,24,0)"); g.addColorStop(1, "rgba(9,11,24,.94)"); ctx.fillStyle = g; ctx.fillRect(0, H - gb, W, gb); }
  // les 3 cases de la carte (une case = une réussite du premier coup, sans aide)
  const cb = consBtn(pl && G.msg && G.msg.col !== C.grn && !G.wait && capBase() ? G.msg : null, U.land ? U.go[0] : 96, U.land ? 64 : 8) && !U.land, cx0 = casesX(cb);   /* (couché : le bouton CONSIGNE va dans la colonne du texte, au-dessus de lui ; en haut à gauche, il passait sur les nombres du cadran : vu par le robot à 568 × 320) */
  if (G.casesOn && KNOWN.has("cases") && G.run !== "conf" && cx0 >= 0) { use("cases"); for (let i = 0; i < 3; i++) { const x = cx0 + i * 27, y = 15; rr(x, y, 21, 29, 5); if (i < (G.run === "pvr" ? SAVE.pfc || 0 : CS(G.cardN))) { ctx.fillStyle = C.grn; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 5, y + 15); ctx.lineTo(x + 9, y + 20); ctx.lineTo(x + 16, y + 9); ctx.stroke(); } else { ctx.fillStyle = "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke(); if (G.cardN === 2) { ctx.lineWidth = 2; ctx.strokeStyle = C.dim; ctx.beginPath(); ctx.moveTo(x + 4, y + 18); ctx.lineTo(x + 17, y + 18); ctx.moveTo(x + 10, y + 18); ctx.lineTo(x + 14, y + 9); ctx.stroke(); } if (G.cardN === 3) { ctx.lineWidth = 2; ctx.strokeStyle = C.dim; ctx.beginPath(); ctx.moveTo(x + 17, y + 21); ctx.lineTo(x + 4, y + 21); ctx.lineTo(x + 15, y + 12); ctx.moveTo(x + 4, y + 21); ctx.lineTo(x + 8, y + 7); ctx.stroke(); } } } }   // (2e carte : une petite ligne droite dans la case vide, pour dire quelles figures la remplissent)
  if (G.run === "train") {   // la piste libre : on sort quand on veut ; ce qu'on y gagne se voit
    const sl = G.lv === 3 ? "SÉRIE " + SERIE : String(SAVE.lum || 0), wl = tw(sl, 17, 900), pop = G.pop && now - G.pop.at < 1600;
    if (U.land) {   // téléphone couché : à droite du plateau (à gauche, le nombre du curseur passait dessous quand la flèche pointe vers le haut : vu par le robot à 568 × 320)
      const rx = U.go[0] - 16; text(sl, rx - wl, 30, { size: 17, wt: 900, col: C.yel, al: "left" }); if (G.lv !== 3) lamp(rx - wl - 14, 30, 7);
      if (pop) text("+" + G.pop.n, U.go[0] + 2, 30, { size: 17, wt: 900, col: C.grn, al: "left" });   /* (0.34 : à droite du compte, dans la colonne du texte ; à gauche, il se posait contre le compteur du cadran quand la flèche pointe vers le haut : vu par le robot à 568 × 320) */
    } else {
      const lx = (cb ? 114 : 0) + (G.lv === 3 ? 100 : 124); const okN = !cb || W >= 352 || lx + wl <= W - 56;   /* (0.46 : à 320, avec CONSIGNE, le nombre s'écrit s'il tient avant le bouton du son ; sinon ni pastille ni nombre) */ if (G.lv !== 3 && okN) lamp(lx - 14, 30, 7); if (okN) text(sl, lx, 30, { size: 17, wt: 900, col: C.yel, al: "left" });   /* (0.23 : à droite du MENU ; « FIN » est dans le menu) */
      if (pop && (!cb || W >= 352)) text("+" + G.pop.n, lx + wl + 10, 30, { size: 17, wt: 900, col: C.grn, al: "left" });   // ce qui vient de s'allumer (un instant)
    }
  }
  if (!pl) return;
  const cp = capNow();
  if (cp && G.wait && G.wait.pf && U.pz) { text("C'EST PROUVÉ.", U.pt[0], (U.pt[1] + U.pt[3]) / 2, { size: 19, wt: 900, col: C.grn }); pfPara(cp[2], U.pz[0], U.pz[1], U.pz[2], U.pz[3], cp[1]); }   /* 0.43 : les 3 lignes de la preuve, à leur place (en bas, au-dessus de SUITE) */
  else if (cp && G.pf) pfPara(cp[2] || cp[0], U.cap[0], U.cap[1], U.cap[2], U.cap[3], cp[1]);
  else if (cp) para(cp[0], U.cap[0], U.cap[1], U.cap[2], U.cap[3], cp[1]);
  if (G.pf && !G.wait) pfHud(U);
  if (G.wait && G.wait.eq) eqLine([[G.wait.eq[0] + "°", G.wait.sum ? VIO : C.yel], ["+", C.wht], [G.wait.eq[1] + "°", C.pink], ["= " + (G.wait.tot || 90) + "°", G.wait.sum ? C.yel : C.wht]], U.cap[0], U.eqY, U.cap[2], G.wait.tot || 90);   // le calcul fait
  else if (pl.fig && (pl.eqHelp || G.eqOn) && !G.lock && !G.unGo && !G.wait) eqLine(pl.fig.sum ? [[pl.fig.p + "°", VIO], ["+", C.wht], [pl.fig.g + "°", C.pink], ["= ?", C.yel]] : [["?", C.yel], ["+", C.wht], [pl.fig.g + "°", C.pink], ["= " + pl.fig.tot + "°", C.wht]], U.cap[0], U.eqY, U.cap[2], pl.fig.tot);   // le calcul à trous (l'aide)
  if (G.mode === "turn") {
    if (G.wait) { if (G.wait.t > 0.4) btn("go", "SUITE", ...U.go, { size: 22, fill: C.grn }); hit("go", U.go[0] - 10, U.go[1] - 10, U.go[2] + 20, U.go[3] + 20); }
    else if (!((pl.tricks || pl.draw || pl.mes) && G.step !== "exit") && !G.lock && !G.pf) { const on = G.given || (same(G.turn, pl.exitNow) && !pl.fog && !pl.fig); ctx.save(); ctx.globalAlpha = on && !calm() ? 0.82 + 0.18 * Math.abs(Math.sin(now / 260)) : 1; btn("go", "ROULE", ...U.go, { size: 22 }); ctx.restore(); hit("go", U.go[0] - 10, U.go[1] - 10, U.go[2] + 20, U.go[3] + 20); }   // le bouton se touche aussi sur son bord ; il ne bat jamais là où ce serait donner la réponse
  }
}
function titleScreen(now) {
  hit("ver", 0, H - 44, 110, 44);   // (posé en premier : si un vrai bouton passe dessus, c'est lui qui gagne)
  const short = H < 420, big = clamp(Math.min(W * 0.3, H * 0.26), 70, 170), cy = short ? H * 0.24 : H * 0.3, ys = cy + big * 0.66 + 30;
  ctx.save(); ctx.translate(W / 2, cy); ctx.rotate(-0.05); text("180", 0, 0, { size: big, wt: 900, col: C.rail, glow: C.rail }); ctx.restore();
  { const sl = "LES RIDERS TOMBENT. PAS TOI."; text(sl, W / 2, ys, { size: fitSize(sl, W - 24, clamp(W * 0.06, 18, 26), 16, 900), wt: 900, col: C.yel }); }
  if (!SAVE.cmd) { text("TOUCHE POUR JOUER", W / 2, H * 0.68, { size: 20, wt: 900, col: C.wht, a: calm() ? 1 : 0.55 + 0.45 * Math.abs(Math.sin(now / 500)) }); hit("start", 0, TOP, W, H * 0.68 + 30 - TOP); }
  else {   // on a déjà appris les commandes : reprendre à l'angle droit (ou confirmer sa carte, un autre jour), ou tout rejouer
    const l1 = canConf() ? (confList().length === 2 ? "CONFIRMER MES CARTES" : "CONFIRMER MA CARTE") : "CONTINUER", l2 = "LA VILLE", o2 = { size: 18, fill: C.bg2, col: C.wht, bd: C.dim };
    if (short) { const bw = (Math.min(W, 620) - 52) / 2, x = W / 2 - bw - 6, y = ys + 26; btn("start", l1, x, y, bw, 48, { size: 18 }); btn("city", l2, x + bw + 12, y, bw, 48, o2); }
    else { const bw = Math.min(W - 40, 320), x = W / 2 - bw / 2, y = Math.max(H * 0.54, ys + 36); btn("start", l1, x, y, bw, 56, { size: 20 }); btn("city", l2, x, y + 68, bw, 56, o2); }
  }
  const lb = "MOINS D'EFFETS", lw = tw(lb, 16, 700), bx = W / 2 - (lw + 34) / 2, by = H - 44;
  rr(bx, by - 11, 22, 22, 5); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke();
  if (calm()) { ctx.strokeStyle = C.grn; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(bx + 5, by); ctx.lineTo(bx + 10, by + 6); ctx.lineTo(bx + 18, by - 6); ctx.stroke(); }
  text(lb, bx + 34, by, { size: 16, wt: 700, col: C.wht, al: "left" }); hit("calm", bx - 12, by - 24, lw + 58, 48);
  text("essai " + VERSION + (JOURNAL0 ? " · journal" : "") + (DEMAIN ? " · demain" : "") + (SAVE.dev ? " · adulte" : ""), 8, H - 14, { size: 16, wt: 400, col: C.dim, al: "left", noTxt: true });
}
function cardScreen() {   // la carte : réussie aujourd'hui, à confirmer un autre jour (se tester de mémoire, plus tard : c'est là qu'on sait si on sait)
  const A = t => calm() ? 1 : clamp((G.et - t) / 0.4, 0, 1), short = H < 420, L = G.show, k = L.length, ok = !!SAVE[CK(L[0])].ok, z = clamp(W * 0.06, 20, 28), y0 = short ? 34 : Math.max(76, H * 0.13), s1 = ok ? (k > 1 ? "CARTES CONFIRMÉES" : "CARTE CONFIRMÉE") : "CARTE RÉUSSIE";
  text(s1, W / 2, y0, { size: fitSize(s1, W - 230, z, 18, 900), wt: 900, col: C.yel, a: A(0.1) });
  const per = k > 2 && (W - 36) / k - 12 < 120 ? 2 : k, rows = Math.ceil(k / per), ch = clamp((H - y0 - 210 - (rows - 1) * 12) / rows, 112, 230), cw = Math.min(Math.max(150, ch * 0.74), (W - 36) / per - 12), cy = y0 + z * 0.6 + 12;
  ctx.save(); ctx.globalAlpha = A(0.5); L.forEach((n, i) => { const r = Math.floor(i / per), inRow = Math.min(per, k - r * per), x0 = W / 2 - (inRow * cw + (inRow - 1) * 14) / 2; cardDraw(x0 + (i % per) * (cw + 14), cy + r * (ch + 12), cw, ch, ok, n); }); ctx.restore();
  let ly = cy + rows * (ch + 12) + 10;
  if (!ok && L.includes(3) && A(0.9) > 0) ly = lines("LEUR VRAI NOM : ANGLES ADJACENTS", W / 2, ly, W - 28, 16, C.yel, A(0.9)) + 1;   // le vrai nom vient après, une fois la règle gagnée
  if (A(1.1) > 0) lines(ok ? (k > 1 ? "ELLES SONT À TOI POUR DE BON" : "ELLE EST À TOI POUR DE BON") : "À CONFIRMER UN AUTRE JOUR", W / 2, ly, W - 28, 16, C.wht, A(1.1));
  if (G.et > 1.5 || calm()) { const gw = Math.min(W - 40, 300); btn("next", "SUITE", W / 2 - gw / 2, H - 56 - 28, gw, 56, { size: 20, fill: C.grn }); }
}
function caseRow(cx, y, n, a = 1) {   /* 0.43 : les 3 cases, sur un écran de fin */
  ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 3; i++) { const x = cx - 43 + i * 31; rr(x, y, 24, 32, 6); if (i < n) { ctx.fillStyle = C.grn; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 6, y + 17); ctx.lineTo(x + 10, y + 22); ctx.lineTo(x + 18, y + 10); ctx.stroke(); } else { ctx.fillStyle = "rgba(16,19,42,.85)"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke(); } } ctx.restore();
}
function pvrEnd() {   /* 0.43 : la fin de « PROUVE TON VIRAGE » : ce qu'on sait faire, les 3 cases, et où ça revient */
  const A = t => calm() ? 1 : clamp((G.et - t) / 0.4, 0, 1), short = H < 420, z = clamp(W * 0.06, 20, 28), w = Math.min(W - 28, 520), n = SAVE.pfc || 0, s1 = "PROUVE TON VIRAGE", gw = Math.min(W - 40, 300), o2 = { size: 16, fill: C.bg2, col: C.wht, bd: C.dim };
  let y = short ? 34 : Math.max(76, H * 0.11); text(s1, W / 2, y, { size: fitSize(s1, W - 230, z, 18, 900), wt: 900, col: C.yel, a: A(0.1) }); y += z * 0.6 + (short ? 22 : 40);
  y = lines("TU TROUVES L'ANGLE, ¶ ET TU LE PROUVES.", W / 2, y, w, short ? 16 : 19, C.wht, A(0.5)) + (short ? 2 : 14);
  caseRow(W / 2, y - 8, n, A(0.9)); y += short ? 44 : 56;
  y = lines(n >= 3 ? "3 CASES : C'EST À TOI." : n ? n + " CASE" + (n > 1 ? "S" : "") + " SUR 3, GARDÉE" + (n > 1 ? "S" : "") + "." : "UNE CASE = UNE PREUVE ¶ DU PREMIER COUP.", W / 2, y, w, 16, C.grn, A(0.9)) + (short ? 4 : 14);
  const by = short ? H - 8 - 48 : H - 28 - 48 - 66; if (y + 34 < by - 8) lines("DANS LA PISTE LIBRE, ¶ 2 VIRAGES SUR 8 SE PROUVENT.", W / 2, y, w, 16, C.wht, A(1.3));
  if (G.et > 1.7 || calm()) {
    if (short) { const bw = (Math.min(W, 620) - 52) / 2, x = W / 2 - bw - 6; btn("pvagain", "ENCORE", x, by, bw, 48, { size: 18, fill: C.grn }); btn("again", retL(), x + bw + 12, by, bw, 48, o2); }
    else { btn("pvagain", "ENCORE", W / 2 - gw / 2, by, gw, 56, { size: 20, fill: C.grn }); btn("again", retL(), W / 2 - gw / 2, by + 66, gw, 48, o2); }
  }
}
function endScreen() {   // une fin qui ouvre : la ville continue, ce qui est gagné est gardé, et le quartier suivant s'ouvre
  if (G.run === "pvr") return pvrEnd();
  const A = t => calm() ? 1 : clamp((G.et - t) / 0.4, 0, 1), short = H < 420, z = clamp(W * 0.06, 20, 28), n = band(), w = Math.min(W - 28, 520), s1 = "LA VILLE CONTINUE", lit = litQ(), nx = nextRun();
  let y = short ? 34 : Math.max(76, H * 0.11); text(s1, W / 2, y, { size: fitSize(s1, W - 230, z, 18, 900), wt: 900, col: C.yel, a: A(0.1) });
  y += z * 0.6 + (short ? 34 : 56); ctx.save(); ctx.globalAlpha = A(0.5); mapStrip(W / 2, y, Math.min(W - 64, 420), lit); ctx.restore();
  y += short ? 44 : 58; if (A(0.9) > 0) y = lines((6 - lit) + (6 - lit > 1 ? " QUARTIERS" : " QUARTIER") + " ENCORE DANS LE NOIR", W / 2, y, w, 16, C.wht, A(0.9)); else y += 21;
  const stt = k => { const c = SAVE[CK(k)]; return !c ? "" : c.ok ? "CONFIRMÉE" : G.run === "conf" && G.confL.includes(k) ? "PAS ENCORE CONFIRMÉE" : "À CONFIRMER UN AUTRE JOUR"; }, cas = k => CS(k) ? CS(k) + " CASE" + (CS(k) > 1 ? "S" : "") + " SUR 3, GARDÉE" + (CS(k) > 1 ? "S" : "") : "";
  const own = RC.filter(k => SAVE[CK(k)]), a = own.map(stt), nc = RC.find(k => !SAVE[CK(k)]);
  const sts = own.length > 1 && a.every(v => v === a[0]) ? ["TES " + own.length + " CARTES : " + (a[0] === "CONFIRMÉE" ? "CONFIRMÉES" : a[0])] : own.map((k, i) => NMK[k] + " : " + a[i]);
  if (nc && cas(nc) && (nc === 1 || SAVE[CK(nc - 1)] || G.cardN === nc)) sts.push(cas(nc));   // la carte en route : ses cases sont gardées
  sts.forEach((st, i) => { if (A(1.2 + i * 0.2) > 0) y = lines(st, W / 2, y + 5, w, 16, C.grn, A(1.2 + i * 0.2)); else y += 26; });
  if (n && (!short || y + 26 <= H - 84 - 6)) {   // (sur un petit écran couché, avec 3 lignes de cartes, la bande n'a plus sa place : elle est dans « mes cartes »)
    if (A(1.6) > 0) y = lines("TA BANDE : " + n + " RIDER" + (n > 1 ? "S" : ""), W / 2, y + 5, w, 16, C.wht, A(1.6)); else y += 26;
    if (!short && H - 84 - y > 96) crowd(n, y, A(1.6));
  }
  if (G.et > 1.9 || calm()) { const gw = Math.min(W - 40, 300); if (nx) btn("suite", "QUARTIER SUIVANT", W / 2 - gw / 2, H - 56 - 28, gw, 56, { size: 20, fill: C.grn }); else btn("again", retL(), W / 2 - gw / 2, H - 56 - 28, gw, 56, { size: 20 }); }
}
function crowd(n, ty, a = 1) {   // ta bande, dessinée : toi devant, les riders en rangs derrière (jamais serrés au point de ne plus se voir ; au-delà de 3 rangs, le nombre écrit suffit)
  const per = Math.max(4, Math.floor((W - 40) / 30)), all = n + 1, rows = Math.min(3, Math.ceil(all / per)), ry = Math.min(ty + 78, H - 84 - 30);
  ctx.save(); ctx.beginPath(); ctx.rect(0, ty - 4, W, H); ctx.clip(); ctx.globalAlpha = a;
  for (let r = rows - 1; r >= 0; r--) { const k0 = r * per, k1 = Math.min(all, k0 + per), m = k1 - k0, gap = Math.min(46, (W - 40) / (m + 1)); for (let i = k0; i < k1; i++) { const x = W / 2 - gap * (m - 1) / 2 + gap * (i - k0), y = ry - r * 22; if (i === 0) rider(x, y, -Math.PI / 2, 1.1); else rider(x, y, -Math.PI / 2, 0.95 - r * 0.08, LOOKS[(i - 1) % LOOKS.length]); } }
  ctx.restore();
}
function mIcon(i, x, y, q) {   // un dessin par monde (le chemin seulement : celui qui appelle trace le trait)
  if (i === 0) { ctx.moveTo(x - q * 0.45, y - q); ctx.lineTo(x - q * 0.45, y + q); ctx.moveTo(x + q * 0.45, y - q); ctx.lineTo(x + q * 0.45, y + q); [-0.6, 0, 0.6].forEach(f => { ctx.moveTo(x - q * 0.8, y + q * f); ctx.lineTo(x + q * 0.8, y + q * f); }); }
  if (i === 1) { ctx.moveTo(x - q, y + q * 0.2); ctx.lineTo(x, y - q * 0.9); ctx.lineTo(x + q, y + q * 0.2); ctx.moveTo(x - q * 0.7, y + q * 0.2); ctx.lineTo(x - q * 0.7, y + q * 0.9); ctx.lineTo(x + q * 0.7, y + q * 0.9); ctx.lineTo(x + q * 0.7, y + q * 0.2); }
  if (i === 2) { ctx.moveTo(x - q * 0.8, y - q); ctx.lineTo(x - q * 0.8, y + q * 0.8); ctx.lineTo(x + q, y + q * 0.8); ctx.closePath(); ctx.moveTo(x - q * 0.8, y + q * 0.3); ctx.lineTo(x - q * 0.3, y + q * 0.3); ctx.lineTo(x - q * 0.3, y + q * 0.8); }
  if (i === 3) { ctx.moveTo(x - q, y + q * 0.7); ctx.lineTo(x + q, y + q * 0.7); ctx.moveTo(x - q * 0.9, y - q * 0.8); ctx.lineTo(x, y + q * 0.7); ctx.lineTo(x + q * 0.9, y - q * 0.8); }
  if (i === 4) { ctx.moveTo(x + q, y); ctx.arc(x, y, q, 0, TAU); ctx.moveTo(x - q * 0.45, y + q * 0.45); ctx.lineTo(x + q * 0.45, y - q * 0.45); ctx.moveTo(x, y - q * 0.45); ctx.lineTo(x + q * 0.45, y - q * 0.45); ctx.lineTo(x + q * 0.45, y); }
  if (i === 5) { ctx.moveTo(x - q, y + q * 0.7); ctx.lineTo(x + q, y + q * 0.7); ctx.lineTo(x + q, y - q * 0.7); ctx.closePath(); }
  if (i === 6) { ctx.moveTo(x + q, y); ctx.arc(x, y, q, 0, TAU); ctx.moveTo(x + q, y); ctx.lineTo(x, y); ctx.lineTo(x + q * 0.5, y - q * 0.87); }
}
/* ---------- l'accès adulte (0.12, 20 décembre : demandé par l'adulte, comme dans la v11) : pour celui qui essaie le jeu, pas pour le joueur.
   Entrée : 5 touchers sur « essai 0.x » de l'écran titre, ou ?adulte dans l'adresse ; un mot à écrire (seule son empreinte est ici, jamais le mot).
   Ce qu'il donne : tout est ouvert ; aller droit à un moment ; dans les plans, 2 flèches (le moment d'avant, le moment d'après) ; recevoir les cartes ; passer à demain. */
const DEVH = "ltlhtjt932", ADULTE0 = /[?&]adulte/.test(location.search);
function h53(str, seed = 180) { let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed; for (let i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507); h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507); h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36); }
const DVS = `position:fixed;inset:0;z-index:8;touch-action:auto;background:rgba(11,13,26,.97);color:#f4f1ff;font:16px ${FONT};overflow-y:auto;padding:16px;box-sizing:border-box`, DBT = (bg, fg) => `min-height:48px;min-width:48px;padding:0 14px;margin:4px 6px 4px 0;border:0;border-radius:12px;font:800 16px ${FONT};background:${bg};color:${fg};cursor:pointer`;
function devClose() { const d = document.getElementById("dev"); if (d) d.remove(); cv.focus(); }
function devAsk() {
  if (SAVE.dev) return devPanel();
  devClose(); const d = document.createElement("div"); d.id = "dev"; d.style.cssText = DVS;
  d.innerHTML = `<div style="max-width:420px;margin:8vh auto 0"><div style="font-weight:900;font-size:22px;margin-bottom:12px">Accès adulte</div>
    <input type="password" autocomplete="off" style="width:100%;box-sizing:border-box;min-height:48px;font:18px ${FONT};padding:0 12px;border-radius:12px;border:2px solid #5b6290;background:#161a36;color:#f4f1ff" aria-label="Mot de passe">
    <div data-m style="min-height:26px;margin:8px 0;color:#ff9a3c"></div>
    <button data-k="ok" style="${DBT("#ffd23f", "#10132a")}">Entrer</button><button data-k="no" style="${DBT("#2a2f5a", "#f4f1ff")}">Fermer</button></div>`;
  const inp = d.querySelector("input"), ok = () => {
    if (h53("180:" + inp.value.trim().toLowerCase()) === DEVH) { SAVE.dev = true; save(); jlog("accès adulte ouvert"); devPanel(); }
    else { d.querySelector("[data-m]").textContent = "Ce n'est pas ce mot-là."; inp.value = ""; inp.focus(); }
  };
  d.addEventListener("click", e => { const k = e.target.dataset && e.target.dataset.k; if (k === "ok") ok(); if (k === "no") devClose(); });
  inp.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") ok(); if (e.key === "Escape") devClose(); });
  document.body.appendChild(d); setTimeout(() => inp.focus(), 30);
}
const DEVN = { touche: "le 1er croisement", predis: "prédire", trois: "3 rails", mix1: "au hasard", jum: "le calque", jum2: "tordu", zed: "le Z", zed2: "le Z tordu", jpv: "la preuve", pasp: "pas parallèles", mixp1: "au hasard", pv1: "la 1re preuve", pv2: "tordu", tordu: "tordu", pv3: "3 rails", pvm1: "au hasard", inv1: "le même nombre", inv2: "tordu", inv3: "dans le Z", inv4: "celui qui ne l'est pas", inv5: "au hasard", cot1: "le pari", cot2: "tordu", cot3: "même côté, puis le Z", cot4: "pas parallèles", cot5: "au hasard", dn1: "180°, donc parallèles", dn2: "tordu", dn3: "179°", dn4: "le piège du 180°", dn5: "le piège des égaux", dn6: "au hasard", al1: "180°, donc alignés", al2: "tordu", al3: "179°", al4: "angles égaux", al5: "3 angles voisins", al6: "au hasard", tr1: "tout mélangé, au hasard", to1: "un croisement : la somme des 4", to2: "3 rails d'un point : encore 360", to3: "un angle manque", to4: "tordu", to5: "4 rails", to6: "le petit carré", to7: "200°", to8: "au hasard, les cases", ag1: "le grand carré, les 2 mots", ag2: "5 rails", ag3: "l'angle droit penché", ag4: "rails longs, rails courts", ag5: "à l'œil", ag6: "un croisement : les nombres", ag7: "tordu : le nombre décide", ag8: "au hasard, les cases", rp1: "le rapporteur se pose", rp2: "compter les traits", rp3: "le piège du 0, la 2e rangée", rp4: "2 rangées", rp5: "les petits traits, 90", rp6: "une mesure, 3 calculs", rp7: "plus grand que 180", rp8: "au hasard, les cases", cs1: "60, la 1re fois", cs2: "130, compter les traits", cs3: "2 rangées, le 0 à gauche", cs4: "75, le petit trait", cs5: "90, le petit carré", cs6: "180, la ligne droite", cs7: "rapporteur retourné", cs8: "au hasard, les cases", mo1: "côté, adjacents", mo2: "pas le même sommet", mo3: "l'un dans l'autre", mo4: "complémentaires", mo5: "sans se toucher", mo6: "sécante", mo7: "même mesure", mo8: "pas parallèles", mo9: "au hasard, les cases", tg1: "le pari", tg2: "le rail rose", tg3: "pointe en bas, la règle", tg4: "sans rail rose", tg5: "pas à la pointe", tg6: "tordu", tg7: "le petit carré", tg8: "un nombre dehors", tg9: "au hasard, les cases", is1: "le triangle rectangle", is2: "90° pour les 2 autres", is3: "le petit trait, le pari", is4: "le pli : isocèle", is5: "le nombre entre les 2 traits", is6: "isocèle tordu", is7: "2 angles de même mesure, donc isocèle", is8: "équilatéral", is9: "isocèle, un côté continue", is10: "au hasard, les cases", pt1: "la 1re preuve, la somme", pt2: "pointe en bas", pt3: "le petit carré se montre", pt4: "isocèle : le petit trait se dit", pt5: "le nombre entre les 2 traits", pt6: "équilatéral : aucun nombre", pt7: "plusieurs preuves justes", pt8: "un côté continue", pt9: "au hasard, les cases", ab1: "les lettres, le nom d'un angle", ab2: "le nom d'un côté", ab3: "isocèle en R", ab4: "la phrase seule, la figure nue", ab5: "rectangle en F", ab6: "poser, calculer, prouver", ab7: "au hasard, les cases", ga1: "voie 1", ga2: "voie 2", ga3: "voie 3", ga4: "voie 4", ga5: "voie 5", vi1: "la pizza", vi2: "la porte", vi3: "le carrefour", vi4: "au hasard" };
function devPanel() {
  devClose(); const d = document.createElement("div"); d.id = "dev"; d.style.cssText = DVS;
  const F = PLAN.fams(), b = (k, t, bg, fg) => `<button data-k="${k}" style="${DBT(bg || "#2a2f5a", fg || "#f4f1ff")}">${t}</button>`, h3 = t => `<div style="font-weight:800;margin:14px 0 4px;color:#ffd23f">${t}</div>`;
  const fam = (f, ids) => ids.filter(id => !/^(mixp?[23]|pvm2|inv6|cot[678]|dn7|al7|tr[2-6]|to(9|10|11)|ag(9|10|11)|rp(9|10|11)|cs(9|10|11)|mo(10|11|12)|tg(10|11|12)|is(11|12|13)|pt(10|11|12)|ab(8|9|10)|vi[56])$/.test(id)).map(id => b("f:" + f + ":" + ids.indexOf(id), (ids.indexOf(id) + 1) + (DEVN[id] ? " · " + DEVN[id] : ""))).join("");
  d.innerHTML = `<div style="max-width:760px;margin:0 auto"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><div style="font-weight:900;font-size:22px;flex:1">Accès adulte</div>${b("x", "Fermer", "#ffd23f", "#10132a")}</div>
    <div style="margin:6px 0 2px">Tout est ouvert dans la ville. Dans un plan, les 2 flèches jaunes en haut passent au moment d'avant ou d'après.</div>
    ${h3("Les Rails : un quartier depuis son début")}${b("q:1", "1 · L'angle droit")}${b("q:2", "2 · La ligne droite")}${b("q:3", "3 · Les angles voisins")}
    ${h3("La croix : un moment")}${fam("croix", F.croix)}
    ${h3("La preuve : un moment")}${fam("preuve", F.preuve)}
    ${h3("Les parallèles : un moment")}${fam("paral", F.paral)}
    ${h3("Parallèles ou pas ? : un moment")}${fam("inv", F.inv)}
    ${h3("Du même côté : un moment")}${fam("cote", F.cote)}
    ${h3("Donc parallèles ? : un moment")}${fam("donc", F.donc)}
    ${h3("Tout droit ? : un moment")}${fam("ali", F.ali)}
    ${h3("Le tri : un moment")}${fam("tri", F.tri)}
    ${h3("Le tour complet : 8 moments")}${fam("tour", F.tour)}
    ${h3("Aigu ou obtus : 8 moments")}${fam("aigu", F.aigu)}
    ${h3("Mesurer un angle : 8 moments")}${fam("rap", F.rap)}
    ${h3("Tracer un angle : 8 moments")}${fam("cons", F.cons)}
    ${h3("Les mots du cahier : 9 moments")}${fam("mots", F.mots)}
    ${h3("Le triangle : 9 moments")}${fam("trg", F.trg)}
    ${h3("3 triangles, 3 noms : 10 moments")}${fam("iso", F.iso)}
    ${h3("La preuve du triangle : 9 moments")}${fam("prt", F.prt)}
    ${h3("Le triangle ABC : 7 moments")}${fam("abc", F.abc)}
    ${h3("Dans ta vie : un moment")}${fam("vie", F.vie)}
    ${h3("La radio (les noms des angles) : un moment")}${RADIO.ids().map((id, i) => b("r:" + i, (i + 1) + " · " + id)).join("")}
    ${h3("Ailleurs")}${b("m3", "Les Miroirs")}${b("piste", "La piste libre")}${b("pvr", "Prouve ton virage")}${b("gar", "La gare de triage")}${b("vie", "Dans ta vie")}${b("pag", "La page blanche")}
    ${h3("Installer le jeu (pour jouer sans internet)")}<div data-hl style="margin:2px 0 6px">${(matchMedia("(display-mode: standalone)").matches || navigator.standalone ? "Tu joues depuis l'icône de l'écran d'accueil : le jeu est installé. " : "") + (HL ? "Le jeu est gardé sur cet appareil : il s'ouvre sans internet." : "Le jeu n'est pas encore gardé sur cet appareil : laisse-le ouvert quelques secondes avec internet, puis rouvre ce panneau.")}</div>${INST ? b("inst", "Installer sur cet appareil") : ""}
    <div style="margin:6px 0 2px">Téléphone Android (Chrome) : les 3 points en haut à droite, puis « Ajouter à l'écran d'accueil ». iPhone ou iPad (Safari) : le bouton Partager (un carré avec une flèche vers le haut), puis « Sur l'écran d'accueil ». Sur iPhone, l'icône garde sa propre partie, à part de celle de Safari.</div>
    ${h3("Ma partie")}${b("cartes", "Recevoir toutes les cartes")}${b("demain", "Passer à demain (confirmer les cartes)")}${b("efface", "Tout effacer", "#2a2f5a", "#ff9a3c")}${b("sortir", "Quitter l'accès adulte")}
    <div data-m style="min-height:26px;margin:10px 0;color:#7dff9b"></div></div>`;
  const say = t => { d.querySelector("[data-m]").textContent = t; };
  d.addEventListener("click", e => { const t = e.target, k = t.dataset && t.dataset.k; if (!k) return;
    if (k === "x") return devClose();
    if (/^q:\d$/.test(k)) { devClose(); return press("q" + k[2]); }
    if (k[0] === "f") { const [, f, i] = k.split(":"); devClose(); reset(); G.ph = "plan"; jlog("adulte : aller à", { histoire: f, moment: +i + 1 }); return PLAN.enter("adulte", { fam: f, k: +i }); }
    if (/^r:\d+$/.test(k)) { devClose(); reset(); G.ph = "radio"; jlog("adulte : aller à", { histoire: "radio", moment: +k.slice(2) + 1 }); return RADIO.enter({ k: +k.slice(2) }); }
    if (k === "pvr") { devClose(); return press("tpvr"); }
    if (k === "gar") { devClose(); return press("tgar"); } if (k === "vie") { devClose(); return press("tvie"); } if (k === "pag") { devClose(); return press("tpag"); }
    if (k === "m3" || k === "piste") { devClose(); return press(k); }
    if (k === "cartes") { const c = () => ({ day: today(), ok: false }), pl = SAVE.pl || (SAVE.pl = {}), m4 = SAVE.m4 || (SAVE.m4 = {});
      Object.assign(SAVE, { cmd: true, card: SAVE.card || c(), card2: SAVE.card2 || c(), card3: SAVE.card3 || c(), cases: 3, c2: 3, c3: 3 }); Object.assign(m4, { vu: true, hello: true, c: 3, card: m4.card || c() });
      Object.assign(pl, { vu: true, hello: true, c: 3, card: pl.card || c(), pvu: true, pc: 3, pv: true, jv: true, zv: true, jhello: true, jc: 3, jcard: pl.jcard || c() }); { const rd = SAVE.rd || (SAVE.rd = {}); Object.assign(rd, { vu: true, hello: true, c: 3, card: rd.card || c() }); } save(); jlog("adulte : toutes les cartes"); return say("C'est fait : toutes les cartes sont à toi (à confirmer un autre jour)."); }
    if (k === "demain") { const old = c => { if (c && !c.ok) c.day = "2000-1-1"; }; [SAVE.card, SAVE.card2, SAVE.card3, SAVE.m4 && SAVE.m4.card, SAVE.pl && SAVE.pl.card, SAVE.pl && SAVE.pl.jcard, SAVE.rd && SAVE.rd.card].forEach(old); save(); jlog("adulte : demain"); return say("C'est fait : les cartes réussies peuvent se confirmer maintenant."); }
    if (k === "efface") { if (!t.dataset.sure) { t.dataset.sure = "1"; t.textContent = "Sûr ? Tout effacer"; return; } Object.keys(SAVE).forEach(x => { if (!["dev", "mute", "calm"].includes(x)) delete SAVE[x]; }); save(); return location.reload(); }
    if (k === "inst") { if (INST) { INST.prompt(); INST = null; } t.remove(); return; }   /* 0.25 : l'offre d'installation du navigateur, demandée par l'adulte */
    if (k === "sortir") { SAVE.dev = false; save(); jlog("accès adulte fermé"); return devClose(); }
  });
  document.body.appendChild(d);
}
if (ADULTE0) setTimeout(devAsk, 400);
function cityScreen() {   // la ville : les 7 mondes (un seul ouvert), un seul gros bouton (la suite), et ce qui est à toi
  /* (0.23 : le bouton ADULTE de la ville est parti : l'accès adulte est en bas du MENU, sur tous les écrans) */
  const land = W > H * 1.2 && H < 600, m = 12, lit = litQ(), cw = Math.min(W, 560), done = !!(SAVE.card && SAVE.card2), conf = canConf();
  const E7 = RADIO.etat(), E4 = BANDE.etat(), next4 = done && !conf && !E4.card, conf4 = !conf && E4.conf, next3 = done && !conf && !conf4 && !next4 && !SAVE.card3, E5 = PLAN.etat(), conf5 = !conf && !conf4 && E5.conf, next5 = done && !conf && !conf4 && !next4 && !!SAVE.card3 && !E5.card, conf6 = !conf && !conf4 && !conf5 && E5.confJ, next6 = done && !conf && !conf4 && !conf5 && !conf6 && !next4 && !!SAVE.card3 && !!E5.card && !E5.pv, next7 = done && !conf && !conf4 && !conf5 && !conf6 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !E5.jcard, wait1 = RC.some(n => SAVE[CK(n)] && !SAVE[CK(n)].ok) || (E4.card && !E4.card.ok) || (E5.card && !E5.card.ok) || (E5.jcard && !E5.jcard.ok) || (E7.card && !E7.card.ok), conf8 = !conf && !conf4 && !conf5 && !conf6 && E7.conf, next8 = done && !conf && !conf4 && !conf5 && !conf6 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !E7.card, next9 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && !E7.dv, next10 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && !E7.fb, next11 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && !E7.rl, next12 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && E7.rl && !E5.iv, next13 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && E7.rl && E5.iv && !E5.cv, next14 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && E7.rl && E5.iv && E5.cv && !E5.kv, next15 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && E7.rl && E5.iv && E5.cv && E5.kv && !E5.av, next16 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && E7.rl && E5.iv && E5.cv && E5.kv && E5.av && !E5.tv, next17 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && E7.rl && E5.iv && E5.cv && E5.kv && E5.av && E5.tv && !E5.ov, next18 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && E7.rl && E5.iv && E5.cv && E5.kv && E5.av && E5.tv && E5.ov && !E5.gv, next19 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && E7.rl && E5.iv && E5.cv && E5.kv && E5.av && E5.tv && E5.ov && E5.gv && !E5.mv, next20 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && E7.rl && E5.iv && E5.cv && E5.kv && E5.av && E5.tv && E5.ov && E5.gv && E5.mv && !E5.bv, next21 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && E7.rl && E5.iv && E5.cv && E5.kv && E5.av && E5.tv && E5.ov && E5.gv && E5.mv && E5.bv && !E5.wv, next22 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && E7.rl && E5.iv && E5.cv && E5.kv && E5.av && E5.tv && E5.ov && E5.gv && E5.mv && E5.bv && E5.wv && !E7.sg, next23 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && E7.rl && E5.iv && E5.cv && E5.kv && E5.av && E5.tv && E5.ov && E5.gv && E5.mv && E5.bv && E5.wv && E7.sg && !E5.rv, next24 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && E7.rl && E5.iv && E5.cv && E5.kv && E5.av && E5.tv && E5.ov && E5.gv && E5.mv && E5.bv && E5.wv && E7.sg && E5.rv && !E5.yv, next25 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && E7.rl && E5.iv && E5.cv && E5.kv && E5.av && E5.tv && E5.ov && E5.gv && E5.mv && E5.bv && E5.wv && E7.sg && E5.rv && E5.yv && !E5.qv, next26 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && E7.rl && E5.iv && E5.cv && E5.kv && E5.av && E5.tv && E5.ov && E5.gv && E5.mv && E5.bv && E5.wv && E7.sg && E5.rv && E5.yv && E5.qv && !E5.lv, next27 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && E7.rl && E5.iv && E5.cv && E5.kv && E5.av && E5.tv && E5.ov && E5.gv && E5.mv && E5.bv && E5.wv && E7.sg && E5.rv && E5.yv && E5.qv && E5.lv && !SAVE.pfv, next28 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && E7.rl && E5.iv && E5.cv && E5.kv && E5.av && E5.tv && E5.ov && E5.gv && E5.mv && E5.bv && E5.wv && E7.sg && E5.rv && E5.yv && E5.qv && E5.lv && !!SAVE.pfv && !E5.xv, next29 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && E7.rl && E5.iv && E5.cv && E5.kv && E5.av && E5.tv && E5.ov && E5.gv && E5.mv && E5.bv && E5.wv && E7.sg && E5.rv && E5.yv && E5.qv && E5.lv && !!SAVE.pfv && E5.xv && !E5.vv, next30 = done && !conf && !conf4 && !conf5 && !conf6 && !conf8 && !next4 && !!SAVE.card3 && !!E5.card && E5.pv && !!E5.jcard && !!E7.card && E7.dv && E7.fb && E7.rl && E5.iv && E5.cv && E5.kv && E5.av && E5.tv && E5.ov && E5.gv && E5.mv && E5.bv && E5.wv && E7.sg && E5.rv && E5.yv && E5.qv && E5.lv && !!SAVE.pfv && E5.xv && E5.vv && !E7.pg;   /* 0.47 : puis la page blanche */   /* 0.45 : puis les choses de la vie */   /* 0.44 : puis le boss */   /* 0.43 : puis « prouve ton virage » */   /* 0.41 : puis la preuve du triangle */   /* 0.40 : puis les triangles qui ont un nom */   /* 0.39 : puis le triangle */   /* 0.38 : puis les signes du cahier (à la radio) */   /* 0.36 : puis tracer un angle */   /* 0.35 : puis mesurer un angle */   /* 0.34 : puis aigu ou obtus */   /* 0.33 : puis le tour complet */   /* 0.32 : puis « le tri » */   /* 0.31 : puis « tout droit ? » */   /* 0.30 : puis « donc parallèles ? » */   /* 0.29 : puis « du même côté : 180° à eux 2 » */   /* 0.27 : puis « parallèles ou pas ? » (l'autre sens de la règle) */   /* 0.21 : puis la preuve en 2 pas */   /* 0.19 : puis la preuve à fabriquer */   /* 0.18 : après la carte LE NOM, la radio continue (le nom des droites, le signe //) */
  const l1 = conf || conf4 || conf5 || conf6 || conf8 ? "CONFIRMER" : done && !next4 && !next3 && !next5 && !next6 && !next7 && !next8 && !next9 && !next10 && !next11 && !next12 && !next13 && !next14 && !next15 && !next16 && !next17 && !next18 && !next19 && !next20 && !next21 && !next22 && !next23 && !next24 && !next25 && !next26 && !next27 && !next28 && !next29 && !next30 ? "REJOUER" : "CONTINUER";   // (des mots courts : la ligne du dessus dit quoi)
  const info = G.cmsg || (conf ? (confList().length > 1 ? "AUJOURD'HUI : CONFIRME TES " + confList().length + " CARTES" : "AUJOURD'HUI : CONFIRME TA CARTE") : conf4 || conf5 || conf6 || conf8 ? "AUJOURD'HUI : CONFIRME TA CARTE" : next4 ? "LA SUITE : LES MIROIRS" : next3 ? "LA SUITE : LES ANGLES VOISINS" : next5 ? "LA SUITE : LA CROIX" : next6 ? "LA SUITE : COMMENT TU LE SAIS ?" : next7 ? "LA SUITE : LES PARALLÈLES" : next8 ? "LA SUITE : LA RADIO" : next9 ? "LA SUITE : LE NOM DES RAILS" : next10 ? "LA SUITE : ÉCRIS LA PREUVE" : next11 ? "LA SUITE : LA PREUVE EN 2 PAS" : next12 ? "LA SUITE : PARALLÈLES OU PAS ?" : next13 ? "LA SUITE : DU MÊME CÔTÉ" : next14 ? "LA SUITE : DONC PARALLÈLES ?" : next15 ? "LA SUITE : TOUT DROIT ?" : next16 ? "LA SUITE : LE TRI" : next17 ? "LA SUITE : LE TOUR COMPLET" : next18 ? "LA SUITE : POINTU OU LARGE ?" : next19 ? "LA SUITE : MESURER UN ANGLE" : next20 ? "LA SUITE : TRACER UN ANGLE" : next21 ? "LA SUITE : LES MOTS DU CAHIER" : next22 ? "LA SUITE : LES SIGNES DU CAHIER" : next23 ? "LA SUITE : LE TRIANGLE" : next24 ? "LA SUITE : 3 TRIANGLES, 3 NOMS" : next25 ? "LA SUITE : LA PREUVE DU TRIANGLE" : next26 ? "LA SUITE : LE TRIANGLE ABC" : next27 ? "LA SUITE : PROUVE TON VIRAGE" : next28 ? "LA SUITE : LA GARE DE TRIAGE" : next29 ? "LA SUITE : DANS TA VIE" : next30 ? "LA SUITE : LA PAGE BLANCHE" : done ? (wait1 ? "TES CARTES SE CONFIRMENT UN AUTRE JOUR" : "LA SUITE ARRIVE BIENTÔT") : !SAVE.card ? "LA SUITE : L'ANGLE DROIT" : "LA SUITE : LA LIGNE DROITE");
  const o2 = { size: 16, fill: C.bg2, col: C.wht, bd: C.dim }; let ax, ay, aw, ah;   // (ax… : la zone de la carte)
  if (land) {   // couché : la carte sur 2 colonnes, puis une ligne, puis les 3 boutons côte à côte
    const w = W - 2 * m, b1 = 200, b2 = (w - b1 - 20) / 2, yb = H - 8 - 48; ax = m; ay = 54; aw = w; ah = yb - 32 - ay; text("LA VILLE", 100, 32, { size: 22, wt: 900, col: C.yel, al: "left" });   /* (0.23 : le titre de l'écran, à droite du MENU) */
    btn("carnet", "MES CARTES", m, yb, b2, 48, o2); btn("piste", "PISTE LIBRE", m + b2 + 10, yb, b2, 48, o2); btn("start", l1, m + 2 * b2 + 20, yb, b1, 48, { size: 18 });
    if (info) para(info, W / 2, yb - 28, w, yb - 6, C.wht, 16);
  } else {
    const x = (W - cw) / 2 + m, w = cw - 2 * m, bw = (w - 10) / 2, yb = H - m - 48, ym = yb - 66; text("LA VILLE", Math.max(x + 2, 100), 32, { size: 22, wt: 900, col: C.yel, al: "left" });
    btn("start", l1, x, ym, w, 56, { size: 20 }); btn("carnet", "MES CARTES", x, yb, bw, 48, o2); btn("piste", "PISTE LIBRE", x + bw + 10, yb, bw, 48, o2);
    if (info) para(info, W / 2, ym - 50, w, ym - 6, C.wht, 17);
    ax = x; ay = 60; aw = w; ah = ym - 56 - ay;
  }
  const cols = land ? 2 : 1, rows = Math.ceil(7 / cols), rh = clamp(ah / rows, 44, 76), colw = aw / cols, y0 = ay + (ah - rh * rows) / 2 + rh / 2, r = Math.min(22, rh * 0.42);
  const P = i => { const c = Math.floor(i / rows), k = i % rows; return [ax + c * colw + r + 4 + (k % 2 ? 12 : 0), y0 + k * rh]; };
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (let i = 0; i < 6; i++) if (Math.floor(i / rows) === Math.floor((i + 1) / rows)) seg(P(i), P(i + 1), "rgba(138,144,189,.55)", 3, [4, 8]);   // le chemin d'un monde au suivant
  for (let i = 0; i < 7; i++) {
    const [x, y] = P(i), open = i === 0 || (i === 3 && (E4.open || !!SAVE.dev)), nl = i === 0 ? tabFait() : E4.lit, nq = i === 0 ? ETAPES().length : 1, lx = ax + Math.floor(i / rows) * colw + 2 * r + 28, lw = colw - (2 * r + 28) - 4 - (open ? 26 : 0), nm = MONDES[i];
    if (open) { const bx = ax + Math.floor(i / rows) * colw, bh = Math.min(rh - 4, 68); rr(bx, y - bh / 2, colw - (cols > 1 ? 8 : 0), bh, 14); ctx.fillStyle = "rgba(124,196,255,.07)"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.dim; ctx.stroke(); const fx = bx + colw - (cols > 1 ? 8 : 0) - 16; ctx.strokeStyle = C.wht; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx - 6, y - 8); ctx.lineTo(fx + 2, y); ctx.lineTo(fx - 6, y + 8); ctx.stroke(); }   /* 0.28 : un monde ouvert se touche : il a le cadre d'un bouton et un chevron (avant, rien ne disait que LES RAILS s'ouvrait) */
    if (open) { ctx.save(); ctx.globalAlpha = 0.2; ctx.fillStyle = C.rail; ctx.beginPath(); ctx.arc(x, y, r + 7, 0, TAU); ctx.fill(); ctx.restore(); }   // le monde ouvert brille
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = open ? C.ink : "rgba(22,26,54,.96)"; ctx.fill(); ctx.lineWidth = open ? 3.5 : 2; ctx.strokeStyle = open ? C.rail : C.dim; ctx.stroke();
    if (open && nl) { ctx.strokeStyle = C.grn; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * nl / nq); ctx.stroke(); }   // la part du tour déjà allumée (2 quartiers sur 5 = 2 cinquièmes du tour)
    ctx.strokeStyle = open ? C.yel : C.dim; ctx.lineWidth = 2.5; ctx.beginPath(); mIcon(i, x, y, r * 0.48); ctx.stroke();
    text(nm, lx, open ? y - 11 : y, { size: fitSize(nm, lw, 18, 16, 900), wt: 900, col: open ? C.wht : C.dim, al: "left" });
    if (open) text("ÉTAPES : " + nl + " SUR " + nq, lx, y + 11, { size: 16, wt: 700, col: nl ? C.grn : C.wht, al: "left" });
    hit("m" + i, ax + Math.floor(i / rows) * colw, y - rh / 2, colw, rh);
  }
  ctx.restore();
}
const QN = ["L'ANGLE DROIT", "LA LIGNE DROITE", "LES ANGLES VOISINS", "LA CROIX", "LES PARALLÈLES", "LE TOUR COMPLET"];   // (6 quartiers depuis la 0.10 : les parallèles sont venues avant le tour complet)
const qOpen = n => n === 1 || !!SAVE.dev || (n <= 3 && (!!SAVE[CK(n - 1)] || (n === 3 && VOISINS0))) || (n === 4 && PLAN.etat().open) || (n === 5 && PLAN.etat().jopen);   // un quartier s'ouvre quand la carte d'avant est réussie
/* 0.28 : LE TABLEAU DES ÉTAPES (la question de l'adulte du 23 décembre : « un tableau de niveaux bien structuré qui permettra au joueur de naviguer vers différents endroits »).
   Tout endroit déjà vu s'y retrouve, dans l'ordre où il a été découvert : les 6 quartiers, la preuve, les 4 histoires de la radio, « parallèles ou pas ? ».
   RÈGLE : aucune histoire n'est livrée sans sa ligne ici. Une étape encore dans le noir ne dit pas son nom (jamais un mot avant de l'avoir présenté). */
const TAB = { from: false, pg: 0, per: 6 };   /* (from : l'étape jouée a été choisie dans le tableau : sa fin y ramène) */
function ETAPES() {
  const E5 = PLAN.etat(), E7 = RADIO.etat(), dv = !!SAVE.dev;
  const Q = n => { const card = (n <= 3 ? SAVE[CK(n)] : n === 4 ? E5.card : E5.jcard) || null; return { id: "q" + n, nm: QN[n - 1], open: qOpen(n), card, vu: !!card, cases: n <= 3 ? CS(n) : n === 4 ? E5.c : E5.jc }; };
  return [Q(1), Q(2), Q(3), Q(4),
    { id: "tpv", nm: "COMMENT TU LE SAIS ?", open: !!E5.card || dv, vu: E5.pv, fait: "POUVOIR GAGNÉ", cases: E5.pc, part: E5.pvu ? "COMMENCÉE" : "" },   /* (le mot « pouvoir » n'est dit qu'une fois gagné) */
    Q(5),
    { id: "tnom", nm: "LA RADIO", open: E7.open || dv, card: E7.card, vu: !!E7.card, cases: E7.c },
    { id: "tdr", nm: "LE NOM DES RAILS", open: !!E7.card || dv, vu: E7.dv, fait: "VU : LE SIGNE //" },
    { id: "tfab", nm: "ÉCRIS LA PREUVE", open: E7.dv || dv, vu: E7.fb, fait: "VU : ON SAIT, DONC" },
    { id: "trel", nm: "LA PREUVE EN 2 PAS", open: E7.fb || dv, vu: E7.rl, fait: "VU : L'ANGLE RELAIS" },
    { id: "tinv", nm: "PARALLÈLES OU PAS ?", open: E7.rl || dv, vu: E5.iv, fait: "VU : LES 2 SENS" },
    { id: "tcot", nm: "DU MÊME CÔTÉ", open: E5.iv || dv, vu: E5.cv, fait: "VU : 180° À EUX 2" },
    { id: "tdon", nm: "DONC PARALLÈLES ?", open: E5.cv || dv, vu: E5.kv, fait: "VU : DONC PARALLÈLES" },
    { id: "tali", nm: "TOUT DROIT ?", open: E5.kv || dv, vu: E5.av, fait: "VU : DONC ALIGNÉS" },
    { id: "ttri", nm: "LE TRI", open: E5.av || dv, vu: E5.tv, fait: E5.tc >= 3 ? "3 CASES : LE TRI EST À TOI" : "VU : TOUT MÉLANGÉ" },   /* 0.32 */
    { id: "q6", nm: QN[5], open: E5.tv || dv, vu: E5.ov, fait: E5.oc >= 3 ? "3 CASES : LE TOUR, 360°" : "VU : 360° AU TOTAL" },   /* 0.33 : le tour complet */
    { id: "tagu", nm: E5.gr >= 2 ? "AIGU OU OBTUS" : "POINTU OU LARGE ?", open: E5.ov || dv, vu: E5.gv, fait: E5.gc >= 3 ? "3 CASES : AIGU, OBTUS" : "VU : AIGU, OBTUS" },
    { id: "tmes", nm: "MESURER UN ANGLE", open: E5.gv || dv, vu: E5.mv, fait: E5.mc >= 3 ? "3 CASES : LE RAPPORTEUR" : "VU : LE RAPPORTEUR" },
    { id: "tcon", nm: "TRACER UN ANGLE", open: E5.mv || dv, vu: E5.bv, fait: E5.bc >= 3 ? "3 CASES : ANGLE TRACÉ" : "VU : ANGLE TRACÉ" },
    { id: "tmot", nm: "LES MOTS DU CAHIER", open: E5.bv || dv, vu: E5.wv, fait: E5.wc >= 3 ? "3 CASES : LES MOTS" : "VU : LES MOTS" },
    { id: "tsig", nm: "LES SIGNES DU CAHIER", open: E5.wv || dv, vu: E7.sg, fait: "VU : ∈, ∉ ET ≠" },
    { id: "ttrg", nm: "LE TRIANGLE", open: E7.sg || dv, vu: E5.rv, fait: E5.rc >= 3 ? "3 CASES : LE TRIANGLE" : "VU : 180° À EUX 3" },
    { id: "tiso", nm: "3 TRIANGLES, 3 NOMS", open: E5.rv || dv, vu: E5.yv, fait: E5.yc >= 3 ? "3 CASES : LES 3 NOMS" : "VU : LES 3 NOMS" },
    { id: "tprt", nm: "LA PREUVE DU TRIANGLE", open: E5.yv || dv, vu: E5.qv, fait: E5.qc >= 3 ? "3 CASES : LA PREUVE" : "VU : LA PREUVE" },
    { id: "tabc", nm: "LE TRIANGLE ABC", open: E5.qv || dv, vu: E5.lv, fait: E5.lc >= 3 ? "3 CASES : LES LETTRES" : "VU : LES LETTRES" },
    { id: "tpvr", nm: "PROUVE TON VIRAGE", open: E5.lv || dv, vu: !!SAVE.pfv, fait: (SAVE.pfc || 0) >= 3 ? "3 CASES : VIRAGE PROUVÉ" : "VU : VIRAGE PROUVÉ" },
    { id: "tgar", nm: "LA GARE DE TRIAGE", open: !!SAVE.pfv || dv, vu: E5.xv, fait: E5.xc >= 3 ? "3 CASES : GARE RALLUMÉE" : "VU : GARE RALLUMÉE" },
    { id: "tvie", nm: "DANS TA VIE", open: E5.xv || dv, vu: E5.vv, fait: "VU : 3 PAGES AU CARNET" },
    { id: "tpag", nm: "LA PAGE BLANCHE", open: E5.vv || dv, vu: E7.pg, fait: "VU : PREUVE ENTIÈRE" }];   /* 0.47 : la preuve écrite du premier mot au dernier */   /* 0.45 : 3 choses de la vie, le carnet */   /* 0.44 : le boss : tout le niveau, mélangé, sans aide */   /* 0.43 : la preuve sur les plateaux au curseur */   /* 0.42 */   /* 0.41 */   /* 0.40 */   /* 0.39 */   /* 0.38 */   /* 0.37 */   /* 0.36 */   /* 0.35 */   /* 0.34 : aigu ou obtus (la ligne prend son vrai nom une fois les 2 mots présentés) */
}
function retL() { return TAB.from ? "LES RAILS" : "LA VILLE"; }   /* le bouton de fin d'une étape dit où il ramène : au tableau si elle y a été choisie, sinon à la ville */
const tabSuite = L => L.findIndex(e => !e.vu && !e.futur);   /* la prochaine étape à découvrir (-1 : tout est vu) */
const tabFait = () => ETAPES().filter(e => e.vu).length;
function tabOpen() { const si = tabSuite(ETAPES()); TAB.pg = si >= 0 ? Math.floor(si / TAB.per) : 0; G.ph = "rails"; G.cmsg = null; }
function railsScreen() {   // LES RAILS : toutes ses étapes, 6 par page ; celles qui sont ouvertes se jouent et se rejouent, les autres attendent dans le noir
  const land = W > H * 1.2 && H < 600, m = 12, cw = Math.min(W, 560), x0 = land ? m : (W - cw) / 2 + m, w0 = land ? W - 2 * m : cw - 2 * m, yb = H - (land ? 8 : m) - 48, L = ETAPES(), per = TAB.per, np = Math.ceil(L.length / per), si = tabSuite(L), o2 = { size: 16, fill: C.bg2, col: C.wht, bd: C.dim };
  TAB.pg = clamp(TAB.pg, 0, np - 1); const pg = TAB.pg, sp = si >= 0 ? Math.floor(si / per) : -1;
  const info = G.cmsg || (si < 0 ? "REJOUE CE QUE TU VEUX." : "LA SUITE : L'ÉTAPE " + (si + 1) + "." + (sp !== pg ? " ¶ ELLE EST PAGE " + (sp + 1) + "." : ""))   /* (des phrases courtes : une ligne à 320 de large, 2 au plus ; « ¶ » coupe là où ça se lit) */;
  text("LES RAILS", Math.max(x0 + 2, 100), 32, { size: 22, wt: 900, col: C.yel, al: "left" });
  if (land) { btn("back", "RETOUR", x0, yb, 130, 48, o2); btn("tpage", "PAGE " + (pg + 1) + " SUR " + np, x0 + 138, yb, 148, 48, o2); para(info, x0 + 296 + (w0 - 296) / 2, yb + 4, w0 - 304, yb + 44, C.wht, 16); }
  else { const bw = (w0 - 10) / 2; btn("back", "RETOUR", x0, yb, bw, 48, o2); btn("tpage", "PAGE " + (pg + 1) + " SUR " + np, x0 + bw + 10, yb, bw, 48, o2); para(info, W / 2, yb - 50, w0, yb - 8, C.wht, 17); }
  const ay = 56, ah = (land ? yb - 8 : yb - 58) - ay, cols = land ? 2 : 1, rows = Math.ceil(per / cols), rh = clamp(ah / rows, 48, 84), colw = w0 / cols, y0 = ay + (ah - rh * rows) / 2 + rh / 2, r = Math.min(22, rh * 0.4);
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
  { const V = L.slice(pg * per, pg * per + per), PT = j => [x0 + Math.floor(j / rows) * colw + r + 4, y0 + (j % rows) * rh]; for (let j = 1; j < V.length; j++) if (Math.floor(j / rows) === Math.floor((j - 1) / rows)) { const a = PT(j - 1), b = PT(j), ok = V[j - 1].vu && V[j].vu; if (b[1] - a[1] - 2 * r > 9) seg([a[0], a[1] + r + 4], [b[0], b[1] - r - 4], ok ? C.grn : "rgba(138,144,189,.55)", 3, ok ? null : [3, 7]); } }   /* le chemin d'une étape à la suivante : plein et vert entre 2 étapes vues */
  L.slice(pg * per, pg * per + per).forEach((e, j) => {
    const i = pg * per + j, c = Math.floor(j / rows), x = x0 + c * colw + r + 4, y = y0 + (j % rows) * rh, open = e.open, ici = i === si, lx = x + r + 14, lw = colw - (2 * r + 22), nm = open ? e.nm : "ÉTAPE " + (i + 1);
    const stt = !open ? "DANS LE NOIR" : e.card ? (e.card.ok ? "CARTE CONFIRMÉE" : "CARTE RÉUSSIE") : e.vu ? e.fait : e.cases ? e.cases + " CASE" + (e.cases > 1 ? "S" : "") + " SUR 3" : e.part || "À DÉCOUVRIR";
    if (open) { ctx.save(); ctx.globalAlpha = ici ? (calm() ? 0.34 : 0.26 + 0.12 * Math.sin(performance.now() / 380)) : 0.2; ctx.fillStyle = ici ? C.yel : C.rail; ctx.beginPath(); ctx.arc(x, y, r + (ici ? 8 : 6), 0, TAU); ctx.fill(); ctx.restore(); }   /* (la suite : un halo jaune qui respire) */
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = open ? C.ink : "rgba(22,26,54,.96)"; ctx.fill(); ctx.lineWidth = open ? 3.5 : 2; ctx.strokeStyle = e.vu ? C.grn : ici ? C.yel : open ? C.rail : C.dim; ctx.stroke();
    text(String(i + 1), x, y + 1, { size: 18, wt: 900, col: open ? C.yel : C.dim });
    text(nm, lx, y - 11, { size: fitSize(nm, lw, 18, 16, 900), wt: 900, col: open ? C.wht : C.dim, al: "left" });
    text(tw(stt, 16, 700) > lw && /^3 CASES : /.test(stt) ? stt.slice(10) : stt, lx, y + 11, { size: 16, wt: 700, col: e.vu ? C.grn : ici ? C.yel : open ? C.wht : C.dim, al: "left" });   /* 0.47 : téléphone couché, « 3 CASES : VIRAGE PROUVÉ » passait sous le rond de la colonne d'à côté : s'il ne tient pas, il reste « VIRAGE PROUVÉ » (en vert : c'est fait) */
    hit(e.id, x0 + c * colw, y - rh / 2, colw, rh);
  });
  ctx.restore();
}
function carnetScreen() {   // ce qui est à toi : tes cartes (gagnées en 2 temps) et ta bande ; les pages « dans ta vie » viendront s'y ajouter
  const short = H < 420, E4 = BANDE.etat(), E5 = PLAN.etat(), cof = c => c === "N" ? RADIO.etat().card : c === "R" ? E4.card : c === "X" ? E5.card : c === "J" ? E5.jcard : SAVE[CK(c)], LA = [1, 2, 3, "X", "J", "N", "R"].filter(cof), KA = LA.length, np = Math.max(1, Math.ceil(KA / 6)), pg = (G.cp || 0) % np, L = LA.slice(pg * 6, pg * 6 + 6), k = L.length, z = clamp(W * 0.06, 20, 28), n = band(), s1 = "CE QUI EST À TOI", gw = Math.min(W - 40, 300), NM = { ...NMK, X: "CROIX", J: "PARALLÈLES", N: "LE NOM", R: "REBOND" };
  if (np > 1) btn("cpage", "PAGE " + (pg + 1) + " SUR " + np, 96, 8, 136, 44, { size: 16, fill: C.bg2, col: C.wht, bd: C.dim });   /* (0.16 : plus de 6 cartes : elles se rangent par pages) */
  let y = short ? 34 : Math.max(76, H * 0.11); { const cote = short && np > 1; text(s1, cote ? (240 + W - (JOURNAL0 ? 112 : 60)) / 2 : W / 2, y, { size: fitSize(s1, cote ? W - (JOURNAL0 ? 112 : 60) - 256 : W - 230, z, 18, 900), wt: 900, col: C.yel }); } y += z * 0.6 + 12;   /* (0.23 : couché, avec 2 pages, le titre se range entre le bouton des pages et le son) */
  const two = short && k >= 4 && (W - 176 - 36) / k - 12 < 104, cardsW = short ? (two ? Math.min(W - (k > 4 ? 150 : 176), k > 4 ? 418 : 300) : k >= 3 ? W - 176 : W * 0.48) : W, tx = short && k ? cardsW + (W - cardsW) / 2 - 6 : W / 2, w = short && k ? W - cardsW - 20 : Math.min(W - 28, 520); let ty = y + 10;
  if (k) {
    const per = short ? (two ? Math.ceil(k / 2) : k) : (k >= 3 && W < 480 ? 2 : k), rows = Math.ceil(k / per), ch = short ? clamp((H - y - 32 - (rows - 1) * 12) / rows, rows > 1 ? 96 : 112, 230) : clamp((H - y - (rows > 2 ? (E5.pv ? 198 : 170) : 270) - (rows - 1) * 12) / rows, rows > 2 ? 92 : 112, rows > 2 ? 150 : 230), cw = Math.min(Math.max(short ? (rows > 1 ? 118 : 84) : 150, ch * 0.74), (cardsW - 36) / per - 12);   // 4 cartes : 2 rangées sur un écran étroit
    L.forEach((c, i) => { const r = Math.floor(i / per), inRow = Math.min(per, k - r * per), x0 = cardsW / 2 - (inRow * cw + (inRow - 1) * 14) / 2, x = x0 + (i % per) * (cw + 14), yy = y + r * (ch + 12), ok = !!cof(c).ok; if (c === "N") RADIO.card(x, yy, cw, ch, ok); else if (c === "R") BANDE.card(x, yy, cw, ch, ok); else if (c === "X") PLAN.card(x, yy, cw, ch, ok); else if (c === "J") PLAN.cardJ(x, yy, cw, ch, ok); else cardDraw(x, yy, cw, ch, ok, c); });
    if (!short) ty = y + rows * (ch + 12) + (rows > 2 ? 6 : 12);
    const a = LA.map(c => cof(c).ok ? "CONFIRMÉE" : "À CONFIRMER UN AUTRE JOUR");
    (KA > 1 && a.every(v => v === a[0]) ? ["TES " + KA + " CARTES : " + (a[0] === "CONFIRMÉE" ? "CONFIRMÉES" : a[0])] : KA > 3 ? ["CONFIRMÉES : " + a.filter(v => v === "CONFIRMÉE").length + " SUR " + KA, "LES AUTRES : UN AUTRE JOUR"] : L.map((c, i) => NM[c] + " : " + a[i])).forEach(st => { ty = lines(st, tx, ty, w, 16, C.grn) + 6; });
    if (!SAVE.card2 && CS(2)) ty = lines("ANGLE PLAT : " + CS(2) + " CASE" + (CS(2) > 1 ? "S" : "") + " SUR 3", tx, ty, w, 16, C.wht) + 6;   // une carte en route : ses cases sont gardées
    if (SAVE.card2 && !SAVE.card3 && CS(3)) ty = lines("VOISINS : " + CS(3) + " CASE" + (CS(3) > 1 ? "S" : "") + " SUR 3", tx, ty, w, 16, C.wht) + 6;
    if (E5.open && !E5.card && E5.c && k < 4) ty = lines("CROIX : " + E5.c + " CASE" + (E5.c > 1 ? "S" : "") + " SUR 3", tx, ty, w, 16, C.wht) + 6;
    if (E4.open && !E4.card && E4.c && k < 4) ty = lines("REBOND : " + E4.c + " CASE" + (E4.c > 1 ? "S" : "") + " SUR 3", tx, ty, w, 16, C.wht) + 6;
  } else { ty = lines("TA PREMIÈRE CARTE SE GAGNE AUX RAILS", tx, ty + 14, w, 16, C.wht) + 6; if (CS(1)) ty = lines("ANGLE DROIT : " + CS(1) + " CASE" + (CS(1) > 1 ? "S" : "") + " SUR 3", tx, ty, w, 16, C.grn) + 6; }
  if (E5.pv && ty + 12 < H - 90) (tw("TON POUVOIR : LA PREUVE", 16, 900) <= w ? ["TON POUVOIR : LA PREUVE"] : ["TON POUVOIR", "LA PREUVE"]).forEach((l, i) => { ty = lines(l, tx, ty, w, 16, C.yel) + (i ? 6 : 0); });   // (un pouvoir n'est pas une carte : il s'écrit sous les cartes)
  if (n && ty + 22 < H - 96) {
    ty = lines("TA BANDE : " + n + " RIDER" + (n > 1 ? "S" : ""), tx, ty, w, 16, C.wht);
    if (!short && H - 84 - ty > 96) crowd(n, ty);
  }
  btn("back", "RETOUR", (short && k ? tx : W / 2) - Math.min(gw, w) / 2, H - 56 - 28, Math.min(gw, w), 56, { size: 20 });
}
function lamp(x, y, r) { ctx.save(); ctx.fillStyle = C.yel; ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(x, y, r * 1.8, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); }
function skyline(x, y, w, h, n) {   // les immeubles de la ville : chaque lumière gagnée sur la piste libre allume une fenêtre (elles restent)
  const cell = 9, bw = 4 * cell + 6, nb = Math.max(3, Math.floor((w + 6) / (bw + 6))), x0 = x + (w - nb * (bw + 6) + 6) / 2, cells = [];
  for (let b = 0; b < nb; b++) {
    const rows = Math.max(2, Math.floor(h * (0.5 + 0.125 * ((b * 7 + 3) % 5)) / (cell + 2)) - 1), bh = rows * (cell + 2) + 8, bx = x0 + b * (bw + 6), by = y + h - bh;
    ctx.fillStyle = "rgba(22,26,54,.96)"; ctx.fillRect(bx, by, bw, bh); ctx.strokeStyle = C.dim; ctx.lineWidth = 1.5; ctx.strokeRect(bx, by, bw, bh);
    for (let r = 0; r < rows; r++) for (let c = 0; c < 4; c++) cells.push([bx + 5 + c * cell, by + bh - 4 - (r + 1) * (cell + 2) + 2]);
  }
  cells.map((c, i) => [c, (i * 2654435761) >>> 0]).sort((a, b) => a[1] - b[1]).forEach(([c], i) => { ctx.fillStyle = i < n ? C.yel : "rgba(138,144,189,.2)"; ctx.fillRect(c[0], c[1], cell - 3, cell - 1); });   // les fenêtres s'allument un peu partout, toujours dans le même ordre
}
function lvBtn(id, name, desc, plus, x, y, w, h, on) {   // un niveau de la piste libre : son nom, ce qui change, et ce qu'une réussite du premier coup allume
  rr(x, y, w, h, 14); ctx.fillStyle = on ? C.yel : C.bg2; ctx.fill(); if (!on) { ctx.lineWidth = 2.5; ctx.strokeStyle = C.dim; ctx.stroke(); }
  const col = on ? C.ink : C.dim; text(name, x + 14, y + h / 2 - 11, { size: 18, wt: 900, col, al: "left" }); text(desc, x + 14, y + h / 2 + 11, { size: 16, wt: 700, col, al: "left" });
  text("+" + plus, x + w - 14, y + h / 2 - 11, { size: 18, wt: 900, col, al: "right" }); ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + w - 14 - tw("+" + plus, 18, 900) - 12, y + h / 2 - 11, 6, 0, TAU); ctx.fill(); ctx.restore();
  hit(id, x, y, w, h); HITS[HITS.length - 1].btn = true;
}
function pisteScreen() {   // LA PISTE LIBRE : jouer autant qu'on veut, avec les règles déjà gagnées, à 3 niveaux ; rien ne s'y perd
  const land = W > H * 1.2 && H < 600, m = 12, cw = Math.min(W, 560), open = !!SAVE.card, gp = PLAN.etat().libre, pvm = PLAN.etat().pv || !!SAVE.dev, rdo = RADIO.etat().open || !!SAVE.dev, lum = SAVE.lum || 0, rec = SAVE.rec || 0, o2 = { size: 16, fill: C.bg2, col: C.wht, bd: C.dim };
  const sub = open ? "TES RÈGLES : ANGLE DROIT" + (SAVE.card2 ? ", LIGNE DROITE" : "") + (SAVE.card3 ? ", VOISINS" : "") : "ELLE S'OUVRE AVEC TA 1re CARTE";
  const LV = [["lv1", "ÉCHAUFFEMENT", "DESSIN VRAI, CALCUL AFFICHÉ", 1], ["lv2", "TORDU", "DESSIN TORDU, PEU D'AIDE", 2], ["lv3", "SANS FILET", rec ? "AUCUNE AIDE. RECORD : " + rec : "AUCUNE AIDE, EN SÉRIE", 3]];
  const x0 = land ? m : (W - cw) / 2 + m, w0 = land ? W - 2 * m : cw - 2 * m, yb = H - (land ? 8 : m) - 48, bw = (w0 - 10) / 2, lt = { size: 16, wt: 900, col: C.yel };
  text("PISTE LIBRE", Math.max(x0 + 2, 100), 32, { size: 22, wt: 900, col: C.yel, al: "left" });
  btn("start0", "TOUT REJOUER", x0, yb, bw, 48, o2); btn("back", "RETOUR", x0 + bw + 10, yb, bw, 48, o2);
  if (land) {
    const lw = w0 * 0.54, bh = Math.min(60, (yb - 12 - 56 - 16) / 3), rx = x0 + lw + 16, rw = w0 - lw - 16; LV.forEach((l, i) => lvBtn(l[0], l[1], l[2], l[3], x0, 56 + i * (bh + 8), lw, bh, open));
    const tri = gp && pvm && rdo; let y = tri ? 66 : 62 + para(sub, rx + rw / 2, 62, rw, 106, C.wht, 16) + 16; text("LUMIÈRES : " + lum, rx + rw / 2, y, lt); { const bh = (pvm ? 1 : 0) + (gp ? 1 : 0) + (rdo ? 1 : 0) > 1 ? 44 : 48; if (rdo && !tri) { btn("gradio", "LA RADIO", rx, y + 16, rw, bh, { size: 18 }); y += bh + 6; } if (gp) { btn("gplan", "LE GRAND PLAN", rx, y + 16, rw, bh, { size: 18 }); y += bh + 6; } if (pvm) { btn("gpreuve", "LA PREUVE", rx, y + 16, rw, bh, { size: 18 }); y += bh + 6; } if (tri) { btn("gradio", "LA RADIO", rx, y + 16, rw, bh, { size: 18 }); y += bh + 6; } }   /* (0.16 : la radio ; à 3 boutons, la ligne des règles laisse sa place) */   /* (0.14 : ne faire que prouver, sans fin) */ if (yb - 12 - (y + 16) > 36) skyline(rx, y + 16, rw, yb - 12 - (y + 16), lum);
  } else {
    const nb = 3 + (gp ? 1 : 0) + (pvm ? 1 : 0) + (rdo ? 1 : 0), six = nb >= 6; let y = six ? 92 : 60 + para(sub, W / 2, 60, w0, 102, C.wht, 16) + 10; if (six) text("LUMIÈRES : " + lum, W / 2, 72, lt);   /* (0.16 : à 6 boutons, les lumières montent à la place de la ligne des règles) */
    const bh = six ? clamp((yb - 12 - y) / nb - 8, 56, 68) : clamp((yb - 12 - (nb > 4 ? 56 : gp ? 96 : 130) - y - 16) / nb, 56, 68); LV.forEach((l, i) => lvBtn(l[0], l[1], l[2], l[3], x0, y + i * (bh + 8), w0, bh, open)); if (gp) lvBtn("gplan", "LE GRAND PLAN", "DES RAILS QUI SE CROISENT", 1, x0, y + 3 * (bh + 8), w0, bh, true); if (pvm) lvBtn("gpreuve", "LA PREUVE", "SANS CALCUL : TU PROUVES", 1, x0, y + (gp ? 4 : 3) * (bh + 8), w0, bh, true); if (rdo) lvBtn("gradio", "LA RADIO", "DIRE UN ANGLE PAR SON NOM", 1, x0, y + (nb - 1) * (bh + 8), w0, bh, true);
    if (!six) { y += nb * (bh + 8) + 16; text("LUMIÈRES : " + lum, W / 2, y, lt); if (yb - 12 - (y + 16) > 36) skyline(x0, y + 16, w0, Math.min(120, yb - 12 - (y + 16)), lum); }
  }
}
function pisteEnd() {   // la fin d'une série de 8 (ou quand on touche FIN) : ce qui s'est allumé, et encore si on veut
  const short = H < 420, z = clamp(W * 0.06, 20, 28), g = G.gain || 0, lum = SAVE.lum || 0, w = Math.min(W - 28, 520), gw = Math.min(W - 40, 300), o2 = { size: 16, fill: C.bg2, col: C.wht, bd: C.dim }, s1 = "PISTE LIBRE";
  let y = short ? 34 : Math.max(76, H * 0.11); text(s1, W / 2, y, { size: fitSize(s1, W - 230, z, 18, 900), wt: 900, col: C.yel }); y += z * 0.6 + (short ? 18 : 30);
  if (g) y = lines("+ " + g + " LUMIÈRE" + (g > 1 ? "S" : ""), W / 2, y, w, 22, C.grn) + 2;
  y = lines("TES LUMIÈRES : " + lum, W / 2, y, w, 16, C.wht) + 2;
  if (G.lv === 3) y = lines("SÉRIE : " + SERIE + " · RECORD : " + (SAVE.rec || 0), W / 2, y, w, 16, C.wht) + 2;
  const by = short ? H - 8 - 48 : H - 28 - 48 - 66; if (by - 14 - y > 40) skyline((W - w) / 2, y, w, Math.min(by - 14 - y, 130), lum);
  if (short) { const bw = (Math.min(W, 620) - 52) / 2, x = W / 2 - bw - 6; btn("encore", "ENCORE", x, by, bw, 48, { size: 18, fill: C.grn }); btn("again", retL(), x + bw + 12, by, bw, 48, o2); }
  else { btn("encore", "ENCORE", W / 2 - gw / 2, by, gw, 56, { size: 20, fill: C.grn }); btn("again", retL(), W / 2 - gw / 2, by + 66, gw, 48, o2); }
}
function draw(now) {
  HITS = []; TXT = []; ANC = []; ARCS = []; ZED = 0; FILM.rem = 0; USED.clear(); G.handOn = false; G.nudge = false; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const U = ui(); VW = { cx: U.V.x + U.V.w / 2, cy: U.V.y + U.V.h / 2, w: U.V.w, h: U.V.h };
  bg(now);
  if (G.ph === "play") {
    ctx.save(); if (G.shake > 0 && !calm()) ctx.translate((Math.random() - 0.5) * 12 * G.shake, (Math.random() - 0.5) * 12 * G.shake);
    drawWorld(now); G.parts.forEach(q => { ctx.globalAlpha = 1 - q.t / q.life; ctx.fillStyle = q.col; ctx.fillRect(q.x - 3, q.y - 3, 6, 6); }); ctx.globalAlpha = 1; ctx.restore();
    hud(U, now);
  } else if (G.ph === "title") titleScreen(now);
  else if (G.ph === "card") cardScreen();
  else if (G.ph === "city") cityScreen();
  else if (G.ph === "bande") BANDE.draw(now);
  else if (G.ph === "radio") RADIO.draw(now);
  else if (G.ph === "plan") PLAN.draw(now);
  else if (G.ph === "carnet") carnetScreen();
  else if (G.ph === "piste") pisteScreen();
  else if (G.ph === "rails") railsScreen();
  else if (G.ph === "tend") pisteEnd();
  else endScreen();
  menuBtn(); muteBtn(); journalBtn(W - 82);
  if (MENU.open) { HITS = []; TXT = []; ANC = []; ARCS = []; ZED = 0; menuDraw(now); }   /* 0.23 : le menu par-dessus : le jeu est figé dessous, plus aucun de ses boutons ne répond */
}
/* ================= LES GESTES ================= */
const PTS = new Map(); let PIN = 0;   // les doigts posés (pour pincer), et l'écart des 2 doigts au début du pincement
let PD = false; const SC = () => G.ph === "bande" ? BANDE : G.ph === "plan" ? PLAN : G.ph === "radio" ? RADIO : null;   // la scène qui a la main (un autre style de jeu que les plateaux)
function point(p, down) {   // le phare suit le doigt ; le virage s'ajoute au fur et à mesure (on peut faire un tour complet)
  const pl = at(); if (!pl || G.mode !== "turn" || G.wait || G.given || G.lock || G.pf) return;
  const c = S2(cen(G.k)), dx = p[0] - c[0], dy = p[1] - c[1]; if (Math.hypot(dx, dy) < Math.max(18, R0 * CAM.z * 0.25)) { G.fa = null; return; }   // tout près du centre, un millimètre de doigt ferait un grand virage : on n'écoute pas
  const fa = Math.atan2(dy, dx); how("doigt"); if (G.first === null) G.first = secSince(G.t0);
  addTurn(deg(wrap(fa - (down || G.fa === null ? G.hd[G.k] + rad(G.raw) : G.fa)))); G.fa = fa;
}
function next() { const w = G.wait; if (!w || w.t < 0.4) return; jlog("phrase lue", { texte: w.eq ? w.eq[0] + " + " + w.eq[1] + " = 90" : w.s, secondes: Math.round(w.t * 10) / 10 }); G.wait = null; SND.tick(); if (w.then) w.then(); }
function press(id) {
  audioOn();
  if (id === "journal") return openJournal();
  if (id === "menu") return menuOpen();
  if (id.slice(0, 3) === "mn:") return menuDo(id);
  if (MENU.open) return;
  if (id === "fm:panel") return; if (id === "fm:re") return FILM.again();   /* 0.24 : le film d'une explication (toucher l'image ne fait rien ; REVOIR la rejoue) */
  if (id === "cons") { G.cv = seeCons(G.cm) ? null : G.cm; return jlog(G.cv ? "consigne revue (le message attend)" : "message revu"); }   /* (rien n'est joué : ni point touché, ni choix) */
  if (id === "dev") return devAsk();
  if (id === "ver") { const t = performance.now(); G.vn = t - (G.vt || 0) < 3000 ? (G.vn || 0) + 1 : 1; G.vt = t; if (G.vn >= 5) { G.vn = 0; devAsk(); } return; }   // 5 touchers sur le numéro de version : l'accès adulte
  if (id.slice(0, 2) === "b:") return BANDE.press(id.slice(2));   // un bouton de la scène des Miroirs
  if (id.slice(0, 2) === "p:") return PLAN.press(id.slice(2));
  if (id.slice(0, 2) === "r:") return RADIO.press(id.slice(2));   /* un bouton de la radio (0.16) */   // un bouton du grand plan
  if (id === "mute") return setMute(!SAVE.mute);
  if (id === "calm") { SAVE.calm = !calm(); save(); return; }
  if (id === "start" && G.ph === "title" && VOISINS0) return start("voisins");   // ?voisins : l'adulte entre droit au 3e quartier
  if (id === "start" && G.ph === "title" && PVR0) return start("pvr");   /* ?virage : l'adulte entre droit à « prouve ton virage » */
  if (id === "pf:aide") return pfShow();
  if (/^pf:r[0-2]$/.test(id)) return pfRule(+id[4]);
  if (id === "pvagain") { reset(); return start("pvr"); }
  if (id === "start" && G.ph === "city" && !canConf() && (BANDE.etat().conf || (SAVE.card && SAVE.card2 && !BANDE.etat().card))) return press("m3");   // la suite est aux Miroirs
  if (id === "start" && G.ph === "title" && SAVE.card && SAVE.card2 && !canConf()) return press("city");   // les 2 cartes des Rails en poche : la suite se choisit dans la ville
  if (id === "start" && G.ph === "title" && PLAN.etat().vdir) { reset(); G.ph = "plan"; return PLAN.enter("vie"); }   /* ?vie : l'adulte entre droit aux choses de la vie */
  if (id === "start" && G.ph === "title" && PLAN.etat().bdir) { reset(); G.ph = "plan"; return PLAN.enter("gare"); }   /* ?gare : l'adulte entre droit à la gare de triage */
  if (id === "start" && G.ph === "title" && PLAN.etat().xdir) { reset(); G.ph = "plan"; return PLAN.enter("abc"); }   /* ?abc : l'adulte entre droit au triangle ABC */
  if (id === "start" && G.ph === "title" && PLAN.etat().qdir) { reset(); G.ph = "plan"; return PLAN.enter("prt"); }   /* ?ptriangle : l'adulte entre droit à la preuve du triangle */
  if (id === "start" && G.ph === "title" && PLAN.etat().ydir) { reset(); G.ph = "plan"; return PLAN.enter("iso"); }   /* ?isocele : l'adulte entre droit aux triangles qui ont un nom */
  if (id === "start" && G.ph === "title" && PLAN.etat().rdir) { reset(); G.ph = "plan"; return PLAN.enter("trg"); }   /* ?triangle : l'adulte entre droit au triangle */
  if (id === "start" && G.ph === "title" && PLAN.jdir) return press("q5");   // ?paral : l'adulte entre droit au 5e quartier (les parallèles)
  if (id === "start" && G.ph === "title" && PLAN.etat().tdir) { reset(); G.ph = "plan"; return PLAN.enter("tri"); }
  if (id === "start" && G.ph === "title" && PLAN.etat().mdir) { reset(); G.ph = "plan"; return PLAN.enter("rap"); }
  if (id === "start" && G.ph === "title" && PLAN.etat().wdir) { reset(); G.ph = "plan"; return PLAN.enter("mots"); }   /* ?mots : l'adulte entre droit aux « mots du cahier » */
  if (id === "start" && G.ph === "title" && PLAN.etat().sdir) { reset(); G.ph = "plan"; return PLAN.enter("cons"); }   /* ?tracer : l'adulte entre droit à « tracer un angle » */   /* ?rapporteur : l'adulte entre droit à « mesurer un angle » */
  if (id === "start" && G.ph === "title" && PLAN.etat().gdir) { reset(); G.ph = "plan"; return PLAN.enter("aigu"); }   /* ?aigu : l'adulte entre droit à « aigu ou obtus » */
  if (id === "start" && G.ph === "title" && PLAN.etat().odir) { reset(); G.ph = "plan"; return PLAN.enter("tour"); }   /* ?tour : l'adulte entre droit au tour complet */   /* ?tri : l'adulte entre droit au tri */
  if (id === "start" && G.ph === "title" && PLAN.etat().adir) { reset(); G.ph = "plan"; return PLAN.enter("ali"); }   /* ?alignes : l'adulte entre droit à « tout droit ? » */
  if (id === "start" && G.ph === "title" && PLAN.etat().ddir) { reset(); G.ph = "plan"; return PLAN.enter("donc"); }   /* ?donc : l'adulte entre droit à « donc parallèles ? » */
  if (id === "start" && G.ph === "title" && PLAN.idir) { reset(); G.ph = "plan"; return PLAN.enter("inv"); }   /* ?inverse : l'adulte entre droit à « parallèles ou pas ? » */
  if (id === "start" && G.ph === "title" && PLAN.pdir) { reset(); G.ph = "plan"; return PLAN.enter("preuve"); }   // ?preuve : l'adulte entre droit à « COMMENT TU LE SAIS ? »
  if (id === "start" && G.ph === "title" && PLAN.direct) return press("q4");   // ?plan : l'adulte entre droit au 4e quartier (la croix, le grand plan)
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && (PLAN.etat().conf || !PLAN.etat().card)) return press("q4");   // la suite est à la croix
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().confJ) return press("q5");   // la carte PARALLÈLES se confirme
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().pv && !PLAN.etat().jcard) return press("q5");   // la suite : les parallèles (après le pouvoir de la preuve)
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && !PLAN.etat().pv) { reset(); G.ph = "plan"; return PLAN.enter("preuve"); }   // la suite : la preuve (« COMMENT TU LE SAIS ? »), après la carte CROIX
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && (RADIO.etat().conf || !RADIO.etat().card || !RADIO.etat().dv || !RADIO.etat().fb || !RADIO.etat().rl)) { RADIO.suite = true; return press("gradio"); }   /* la suite : la radio (les noms des angles), après la carte PARALLÈLES */
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && !PLAN.etat().confJ && !PLAN.etat().iv) { reset(); G.ph = "plan"; return PLAN.enter("inv"); }   /* 0.27 : la suite, après la radio : « parallèles ou pas ? » (la ligne de la radio, juste au-dessus, passe avant tant qu'elle a quelque chose) */
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && !PLAN.etat().confJ && PLAN.etat().iv && !PLAN.etat().cv) { reset(); G.ph = "plan"; return PLAN.enter("cote"); }   /* 0.29 : puis « du même côté » */
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && !PLAN.etat().confJ && PLAN.etat().iv && PLAN.etat().cv && !PLAN.etat().kv) { reset(); G.ph = "plan"; return PLAN.enter("donc"); }
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && !PLAN.etat().confJ && PLAN.etat().iv && PLAN.etat().cv && PLAN.etat().kv && !PLAN.etat().av) { reset(); G.ph = "plan"; return PLAN.enter("ali"); }
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && !PLAN.etat().confJ && PLAN.etat().iv && PLAN.etat().cv && PLAN.etat().kv && PLAN.etat().av && !PLAN.etat().tv) { reset(); G.ph = "plan"; return PLAN.enter("tri"); }   /* 0.32 : puis « le tri » */   /* 0.31 : puis « tout droit ? » */   /* 0.30 : puis « donc parallèles ? » */
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && !PLAN.etat().confJ && PLAN.etat().iv && PLAN.etat().cv && PLAN.etat().kv && PLAN.etat().av && PLAN.etat().tv && !PLAN.etat().ov) { reset(); G.ph = "plan"; return PLAN.enter("tour"); }   /* 0.33 : puis le tour complet */
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && !PLAN.etat().confJ && PLAN.etat().iv && PLAN.etat().cv && PLAN.etat().kv && PLAN.etat().av && PLAN.etat().tv && PLAN.etat().ov && !PLAN.etat().gv) { reset(); G.ph = "plan"; return PLAN.enter("aigu"); }   /* 0.34 : puis aigu ou obtus */
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && !PLAN.etat().confJ && PLAN.etat().iv && PLAN.etat().cv && PLAN.etat().kv && PLAN.etat().av && PLAN.etat().tv && PLAN.etat().ov && PLAN.etat().gv && !PLAN.etat().mv) { reset(); G.ph = "plan"; return PLAN.enter("rap"); }   /* 0.35 : puis mesurer un angle */
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && !PLAN.etat().confJ && PLAN.etat().iv && PLAN.etat().cv && PLAN.etat().kv && PLAN.etat().av && PLAN.etat().tv && PLAN.etat().ov && PLAN.etat().gv && PLAN.etat().mv && !PLAN.etat().bv) { reset(); G.ph = "plan"; return PLAN.enter("cons"); }
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && !PLAN.etat().confJ && PLAN.etat().iv && PLAN.etat().cv && PLAN.etat().kv && PLAN.etat().av && PLAN.etat().tv && PLAN.etat().ov && PLAN.etat().gv && PLAN.etat().mv && PLAN.etat().bv && !PLAN.etat().wv) { reset(); G.ph = "plan"; return PLAN.enter("mots"); }
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && !PLAN.etat().confJ && PLAN.etat().iv && PLAN.etat().cv && PLAN.etat().kv && PLAN.etat().av && PLAN.etat().tv && PLAN.etat().ov && PLAN.etat().gv && PLAN.etat().mv && PLAN.etat().bv && PLAN.etat().wv && !RADIO.etat().sg) { reset(); G.ph = "radio"; return RADIO.enter({ ch: "sig" }); }
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && !PLAN.etat().confJ && PLAN.etat().iv && PLAN.etat().cv && PLAN.etat().kv && PLAN.etat().av && PLAN.etat().tv && PLAN.etat().ov && PLAN.etat().gv && PLAN.etat().mv && PLAN.etat().bv && PLAN.etat().wv && RADIO.etat().sg && !PLAN.etat().rv) { reset(); G.ph = "plan"; return PLAN.enter("trg"); }
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && !PLAN.etat().confJ && PLAN.etat().iv && PLAN.etat().cv && PLAN.etat().kv && PLAN.etat().av && PLAN.etat().tv && PLAN.etat().ov && PLAN.etat().gv && PLAN.etat().mv && PLAN.etat().bv && PLAN.etat().wv && RADIO.etat().sg && PLAN.etat().rv && !PLAN.etat().yv) { reset(); G.ph = "plan"; return PLAN.enter("iso"); }
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && !PLAN.etat().confJ && PLAN.etat().iv && PLAN.etat().cv && PLAN.etat().kv && PLAN.etat().av && PLAN.etat().tv && PLAN.etat().ov && PLAN.etat().gv && PLAN.etat().mv && PLAN.etat().bv && PLAN.etat().wv && RADIO.etat().sg && PLAN.etat().rv && PLAN.etat().yv && PLAN.etat().qv && !PLAN.etat().lv) { reset(); G.ph = "plan"; return PLAN.enter("abc"); }   /* 0.42 : puis le triangle ABC */
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && !PLAN.etat().confJ && PLAN.etat().iv && PLAN.etat().cv && PLAN.etat().kv && PLAN.etat().av && PLAN.etat().tv && PLAN.etat().ov && PLAN.etat().gv && PLAN.etat().mv && PLAN.etat().bv && PLAN.etat().wv && RADIO.etat().sg && PLAN.etat().rv && PLAN.etat().yv && PLAN.etat().qv && PLAN.etat().lv && !SAVE.pfv) { reset(); return start("pvr"); }   /* 0.43 : puis « prouve ton virage » */
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && !PLAN.etat().confJ && PLAN.etat().iv && PLAN.etat().cv && PLAN.etat().kv && PLAN.etat().av && PLAN.etat().tv && PLAN.etat().ov && PLAN.etat().gv && PLAN.etat().mv && PLAN.etat().bv && PLAN.etat().wv && RADIO.etat().sg && PLAN.etat().rv && PLAN.etat().yv && PLAN.etat().qv && PLAN.etat().lv && SAVE.pfv && !PLAN.etat().xv) { reset(); G.ph = "plan"; return PLAN.enter("gare"); }   /* 0.44 : puis le boss, la gare de triage */
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && !PLAN.etat().confJ && PLAN.etat().iv && PLAN.etat().cv && PLAN.etat().kv && PLAN.etat().av && PLAN.etat().tv && PLAN.etat().ov && PLAN.etat().gv && PLAN.etat().mv && PLAN.etat().bv && PLAN.etat().wv && RADIO.etat().sg && PLAN.etat().rv && PLAN.etat().yv && PLAN.etat().qv && PLAN.etat().lv && SAVE.pfv && PLAN.etat().xv && !PLAN.etat().vv) { reset(); G.ph = "plan"; return PLAN.enter("vie"); }   /* 0.45 : puis les 3 choses de la vie */
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && !PLAN.etat().confJ && PLAN.etat().iv && PLAN.etat().cv && PLAN.etat().kv && PLAN.etat().av && PLAN.etat().tv && PLAN.etat().ov && PLAN.etat().gv && PLAN.etat().mv && PLAN.etat().bv && PLAN.etat().wv && RADIO.etat().sg && PLAN.etat().rv && PLAN.etat().yv && PLAN.etat().qv && PLAN.etat().lv && SAVE.pfv && PLAN.etat().xv && PLAN.etat().vv && !RADIO.etat().pg) { reset(); G.ph = "radio"; return RADIO.enter({ ch: "page" }); }   /* 0.47 : puis la page blanche */
  if (id === "start" && G.ph === "city" && !canConf() && SAVE.card3 && PLAN.etat().card && PLAN.etat().jcard && !PLAN.etat().confJ && PLAN.etat().iv && PLAN.etat().cv && PLAN.etat().kv && PLAN.etat().av && PLAN.etat().tv && PLAN.etat().ov && PLAN.etat().gv && PLAN.etat().mv && PLAN.etat().bv && PLAN.etat().wv && RADIO.etat().sg && PLAN.etat().rv && PLAN.etat().yv && !PLAN.etat().qv) { reset(); G.ph = "plan"; return PLAN.enter("prt"); }   /* 0.41 : puis la preuve du triangle */   /* 0.40 : puis les triangles qui ont un nom */   /* 0.39 : puis le triangle */   /* 0.38 : puis les signes du cahier */   /* 0.37 : puis les mots du cahier */   /* 0.36 : puis tracer un angle */
  if (id === "start" && G.ph === "title" && RADIO.pdir) { reset(); G.ph = "radio"; return RADIO.enter({ ch: "page" }); }   /* ?page : l'adulte entre droit à la page blanche */
  if (id === "start" && G.ph === "title" && RADIO.sdir) { reset(); G.ph = "radio"; return RADIO.enter({ ch: "sig" }); }   /* ?signes : l'adulte entre droit aux signes du cahier */
  if (id === "start" && G.ph === "title" && RADIO.direct) return press("gradio");   /* ?radio : l'adulte entre droit à la radio */
  if (id === "start" && G.ph === "title" && BANDE.direct) return press("m3");   // ?miroirs : l'adulte entre droit dans les Miroirs
  if (id === "start") return start();
  if (id === "start0") return start("tout");
  if (id === "again" && TAB.from) { reset(); G.ph = "rails"; G.cmsg = null; jlog("retour au tableau des étapes"); return; }   /* 0.28 : une étape choisie dans le tableau y ramène, sur la même page (sa ligne a changé) */
  if (id === "again" || id === "city" || id === "back") { TAB.from = false; reset(); G.ph = "city"; return; }   // la ville : on y choisit de continuer, de confirmer ses cartes, de tout rejouer, ou de voir ce qui est à soi
  if (id === "carnet") { G.ph = "carnet"; G.cmsg = null; G.cp = 0; if (SAVE.card) KNOWN.add("carre"); jlog("mes cartes ouvertes"); return; }   // (le petit carré de la carte a été présenté le jour où elle a été gagnée)
  if (id === "m0") { TAB.from = false; tabOpen(); jlog("les Rails ouverts (le tableau des étapes)", { page: TAB.pg + 1 }); return; }
  if (id === "tpage") { TAB.pg = (TAB.pg + 1) % Math.ceil(ETAPES().length / TAB.per); G.cmsg = null; jlog("tableau des étapes : page " + (TAB.pg + 1)); return; }   // LES RAILS : on y choisit son quartier (jouer la suite, ou en rejouer un)
  if (/^q[1-6]$/.test(id) || /^t(pv|nom|dr|fab|rel|inv|cot|don|ali|tri|agu|mes|con|mot|sig|trg|iso|prt|abc|pvr|gar|vie|pag)$/.test(id)) {   /* une étape du tableau (les 6 quartiers gardent leur nom q1…q6 : CONTINUER, dans la ville, passe aussi par ici) */
    const L = ETAPES(), i = L.findIndex(e => e.id === id), e = L[i], si = tabSuite(L), tab = G.ph === "rails";
    if (!e.open) { G.cmsg = "ENCORE DANS LE NOIR. ¶ " + (si >= 0 ? "L'ÉTAPE " + (si + 1) + " D'ABORD." : "ELLE ARRIVE BIENTÔT."); jlog("étape pas encore ouverte touchée", { etape: i + 1 }); return; }
    reset(); TAB.from = tab; if (tab) jlog("étape choisie dans le tableau", { etape: i + 1, nom: e.nm, deja_vue: e.vu ? "oui" : "non" });
    if (id === "tpvr") return start("pvr");   /* 0.43 : des plateaux au curseur, comme les 3 premiers quartiers */
    if (id[0] === "q") { const n = +id[1]; if (n >= 4) { G.ph = "plan"; return PLAN.enter(n === 4 ? "histoire" : n === 5 ? "paral" : "tour"); } return start(n === 1 ? (SAVE.cmd ? "coin" : "tout") : n === 2 ? "ligne" : "voisins"); }
    if (id === "tpv" || id === "tinv" || id === "tcot" || id === "tdon" || id === "tali" || id === "ttri" || id === "tagu" || id === "tmes" || id === "tcon" || id === "tmot" || id === "ttrg" || id === "tiso" || id === "tprt" || id === "tabc" || id === "tgar" || id === "tvie") { G.ph = "plan"; return PLAN.enter(id === "tvie" ? "vie" : id === "tgar" ? "gare" : id === "tabc" ? "abc" : id === "tprt" ? "prt" : id === "tiso" ? "iso" : id === "ttrg" ? "trg" : id === "tmot" ? "mots" : id === "tcon" ? "cons" : id === "tmes" ? "rap" : id === "tagu" ? "aigu" : id === "ttri" ? "tri" : id === "tpv" ? "preuve" : id === "tinv" ? "inv" : id === "tcot" ? "cote" : id === "tali" ? "ali" : "donc"); }
    G.ph = "radio"; return RADIO.enter({ ch: id === "tpag" ? "page" : id === "tsig" ? "sig" : id === "tnom" ? "nom" : id === "tdr" ? "droites" : id === "tfab" ? "fab" : "rel" });
  }
  if (id === "m3" && (BANDE.etat().open || SAVE.dev)) { reset(); G.ph = "bande"; return BANDE.enter(); }   // LES MIROIRS : ouverts dès la carte ANGLE PLAT
  if (id === "piste") { G.ph = "piste"; jlog("piste libre ouverte"); return; }
  if (id === "gpreuve") { if (!(PLAN.etat().pv || SAVE.dev)) return; reset(); G.ph = "plan"; return PLAN.enter("pmenu"); }   // LA PREUVE : ouverte par le pouvoir (0.14)
  if (id === "gradio") { if (!(RADIO.etat().open || SAVE.dev)) return; reset(); G.ph = "radio"; return RADIO.enter(); }   /* LA RADIO : ouverte par la carte PARALLÈLES (0.16) */
  if (id === "cpage") { G.cp = (G.cp || 0) + 1; return; }   /* mes cartes : la page d'après (plus de 6 cartes) */
  if (id === "gplan") { if (!PLAN.etat().libre) return; reset(); G.ph = "plan"; return PLAN.enter("menu"); }   // LE GRAND PLAN : ouvert par la carte CROIX
  if (/^lv[123]$/.test(id)) { if (!SAVE.card) return jlog("piste libre : niveau touché avant la 1re carte"); reset(); G.lv = +id[2]; return start("train"); }
  if (id === "encore") { reset(); return start("train"); }
  if (/^m[1-6]$/.test(id)) { G.cmsg = "ENCORE DANS LE NOIR. LES RAILS D'ABORD."; jlog("monde pas encore ouvert touché", { monde: MONDES[+id[1]] }); return; }
  if (id === "next") { G.ph = "end"; G.et = 0; return; }
  if (id === "suite") { const nx = nextRun(); reset(); return nx ? start(nx) : undefined; }
  if (id === "go") { if (!G.wait && at() && G.given && G.raw !== at().exitNow) jlog("ROULE touché trop tôt (sans effet)", { n: G.k + 1 }); return G.wait ? next() : go(); }
}
cv.addEventListener("pointerdown", e => { e.preventDefault(); cv.focus(); audioOn(); const p = ptr(e), id = hitAt(p); if (e.isPrimary) PTS.clear(); if (!id) PTS.set(e.pointerId, p);
  if (!id && PTS.size === 2 && SC() && SC().pinch0 && SC().pinch0()) { const [a, b] = [...PTS.values()]; PIN = Math.max(24, Math.hypot(a[0] - b[0], a[1] - b[1])); PD = false; try { cv.setPointerCapture(e.pointerId); } catch (x) { } return; }   // un 2e doigt dans un plan : pincer pour zoomer
  if (id) { PRESSED.id = id; PRESSED.t = performance.now(); return press(id); } if (PIN) return; if (SC()) { PD = true; SC().down(p); try { cv.setPointerCapture(e.pointerId); } catch (x) { } return; } if (G.ph !== "play") return; if (G.wait) return next(); if (G.mode === "ride") { if (!G.rt || G.rt !== G.k) { G.rt = G.k; jlog("touché pendant que ça roule (sans effet)", { vers: G.k + 1 }); } return; } if (G.pf) return pfTouch(p);   /* 0.43 : pendant une preuve, on touche le dessin (le phare ne tourne plus) */ { const U = ui(); if (U.land ? p[0] > U.colx : p[1] > U.go[1] - 14) { if (G.side !== G.k) { G.side = G.k; jlog("touché à côté du bouton (sans effet)", { n: G.k + 1 }); } return; } }   // un toucher du côté du bouton ne fait jamais tourner le phare (l'adulte, 16 décembre : « quand j'appuyais sur rouler, ça faisait tourner le curseur vers cet endroit »)
  PD = true; point(p, true); try { cv.setPointerCapture(e.pointerId); } catch (x) { } });
cv.addEventListener("pointermove", e => { if (PTS.has(e.pointerId)) PTS.set(e.pointerId, ptr(e)); if (PIN) { if (PTS.size >= 2 && SC() && SC().pinch) { const [a, b] = [...PTS.values()]; SC().pinch(Math.hypot(a[0] - b[0], a[1] - b[1]) / PIN, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); } return; } if (PD) { if (SC()) SC().move(ptr(e)); else point(ptr(e), false); } });
const release = e => { PTS.delete(e.pointerId); if (PIN) { if (PTS.size < 2) PIN = 0; PD = false; return; } if (PD && SC()) SC().up(); PD = false; G.fa = null; };
cv.addEventListener("wheel", e => { if (MENU.open) return; if (SC() && SC().wheel) { e.preventDefault(); SC().wheel(ptr(e), e.deltaY); } }, { passive: false });   /* la molette : zoomer dans un plan */
cv.addEventListener("pointerup", release); cv.addEventListener("pointercancel", release);
addEventListener("keydown", e => {
  const k = e.key; if (JOPEN || document.getElementById("dev")) return;
  if (MENU.open) { if (["Enter", " ", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Tab", "Escape"].includes(k)) e.preventDefault(); return menuKey(k); }
  if (k === "Escape") { e.preventDefault(); return menuOpen(); }
  if ((k === "j" || k === "J") && JOURNAL0) return openJournal();
  if (k === "m" || k === "M") { SAVE.calm = !calm(); save(); return; }
  if (SC()) { if (["Enter", " ", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Tab", "Backspace"].includes(k)) e.preventDefault(); return SC().key(k); }
  if (G.ph === "play" && G.pf && !G.wait && ["Enter", " ", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Tab"].includes(k)) { e.preventDefault(); return pfKey(k); }   /* 0.43 : la preuve au clavier */
  if (k === "Enter" || k === " ") { e.preventDefault(); if (G.ph === "title") start(); else if (G.ph === "city") press("start"); else if (G.ph === "carnet" || G.ph === "rails") press("back"); else if (G.ph === "tend") press("encore"); else if (G.ph === "end") press(nextRun() ? "suite" : "again"); else if (G.ph === "card") press("next"); else press("go"); return; }
  if (G.ph !== "play") return;
  if (k === "ArrowRight" || k === "ArrowDown") { e.preventDefault(); how("flèches"); addTurn(PAS); }
  if (k === "ArrowLeft" || k === "ArrowUp") { e.preventDefault(); how("flèches"); addTurn(-PAS); }
});
window.api = {
  st: () => { const pl = at(), c = pl ? S2(cen(G.k)) : [0, 0]; return { pf: G.pf ? { st: G.pf.st, kind: G.pf.kind, need: G.pf.need.slice(), got: G.pf.got.slice(), miss: G.pf.miss, aid: G.pf.aid, help: G.pf.help, nx: G.pf.nx, ord: G.pf.ord.map(r => PFR[r]), no: G.pf.no.map(r => PFR[r]), ok: PFR[PFOK[G.pf.kind]], kc: G.pf.kc, ans: G.pf.ans, els: G.pf.els.map(el => ({ id: el.id, x: el.x, y: el.y })), lines: G.wait && G.wait.pf ? G.wait.s : null } : null, pfv: !!SAVE.pfv, pfc: SAVE.pfc || 0, ppf: !!(pl && pl.pf), ph: G.ph, k: G.k, id: pl ? pl.id : null, mode: G.mode, step: G.step, turn: G.turn, exit: pl ? pl.exitNow : null, say: pl ? pl.say : null, fig: pl && pl.fig ? { g: pl.fig.g, dr: pl.fig.dr, tot: pl.fig.tot, sum: !!pl.fig.sum, p: pl.fig.p || 0, w: !!pl.fig.w } : null, cases3: CS(3), card3: SAVE.card3 || null, m2: !!G.m2, mes: pl && pl.mes ? { s: pl.s, cut: pl.cut, tot: TOT(pl) } : null, pcard: pl ? pl.card || 0 : 0, lit: litQ(), cmsg: G.cmsg || null, radio: G.ph === "radio" ? RADIO.st() : null, radioWait: G.ph === "radio" ? RADIO.st().wait : null, radioMsg: G.ph === "radio" ? RADIO.st().msg : null, rd: RADIO.etat(), bande: G.ph === "bande" ? BANDE.st() : null, bandeWait: G.ph === "bande" ? BANDE.st().wait : null, bandeMsg: G.ph === "bande" ? BANDE.st().msg : null, m4: BANDE.etat(), plan: G.ph === "plan" ? PLAN.st() : null, planWait: G.ph === "plan" ? PLAN.st().wait : null, pl: PLAN.etat(), lv: G.lv || 0, lum: SAVE.lum || 0, serie: SERIE, rec: SAVE.rec || 0, gain: G.gain || 0, tr: pl ? pl.tr || 0 : 0, cases2: CS(2), card2: SAVE.card2 || null, band: band(), confL: G.confL, next: nextRun(), show: G.show, draw: !!(pl && pl.draw), sans: !!(pl && pl.sans), fog: !!(pl && pl.fog), falls: G.falls, given: G.given, grad: G.grad, eqOn: !!G.eqOn, skel: !!(pl && pl.fig && (pl.eqHelp || G.eqOn) && !G.lock && !G.unGo && !G.wait), lock: !!G.lock, dz: G.dz, m1: !!G.m1, tw: G.tw, un: G.un, run: G.run, cases: SAVE.cases || 0, card: SAVE.card || null, cmd: !!SAVE.cmd, canConf: canConf(), et: G.et, msg: G.msg ? G.msg.s : null, wait: G.wait ? (G.wait.eq ? "eq" : G.wait.s) : null, waitT: G.wait ? G.wait.t : 0, cap: (capNow() || [null])[0], crew: G.crew.length, hand: !!G.handOn, nudge: !!G.nudge, known: [...KNOWN], used: [...USED], intros: INTROS.slice(), anc: ANC.slice(), h0: pl ? deg(G.hd[G.k]) : 0, cx: c[0], cy: c[1], r: R0 * CAM.z, n: PL.length }; },
  tab: () => { const L = ETAPES(); return { pg: TAB.pg, from: TAB.from, si: tabSuite(L), L: L.map(e => ({ id: e.id, nm: e.nm, open: !!e.open, vu: !!e.vu })) }; },
  txt: () => TXT, hits: () => HITS, press, JL: () => JL, arcs: () => ARCS, film: () => FILM.rem, zed: () => ZED, hl: () => HL,
  menu: () => (MENU.open ? { page: MENU.page, ci: MENU.ci, ids: MENU.ids.slice(), kb: MENU.kb, f: MENU.f, n: sheetList().length, ...menuInfo() } : null), cv: () => !!(G.cm && seeCons(G.cm)), gt: () => G.t,
  essaiP(kind) {   /* 0.43, pour le robot seulement : une figure au hasard (C, L, A ou E), tordue, virage fait, et sa preuve demandée */
    const pl = PL[G.k], s = Math.random() < 0.5 ? -1 : 1; let q;
    if (kind === "A" || kind === "E") { const [p, g, dr] = rndV(kind, []); q = figV(pl.id, s, kind, p, g, dr); } else { const tot = kind === "C" ? 90 : 180, [g, dr] = rndFig(tot, []); q = figP(pl.id, s, g, dr, { tot }); }
    Object.assign(pl, q, { exitNow: q.exit, tot: undefined, pf: true }); KNOWN.add("arc"); KNOWN.add("plat");
    Object.assign(G, { mode: "turn", paint: 1, raw: q.exit, turn: q.exit, unGo: true, un: 1, msg: null, wait: null, lock: false, hello: null, given: false }); pfStart(pl); return [G.pf.kind, q.fig.g, q.fig.p || 0, q.fig.tot, q.exit];
  },
  essai(kind, vrai, fini) {   // pour le robot seulement : pose une figure de voisins au hasard sur le plateau où l'on est (il vérifie que ses nombres ne se touchent jamais)
    const pl = PL[G.k], [p, g, dr] = rndV(kind, []), q = figV(pl.id, Math.random() < 0.5 ? -1 : 1, kind, p, g, vrai ? null : dr); Object.assign(pl, q, { exitNow: q.exit, tot: undefined }); KNOWN.add("arc");
    Object.assign(G, { paint: 1, raw: fini ? q.exit : 0, turn: fini ? q.exit : 0, unGo: !!fini, un: fini ? 1 : 0, msg: null, wait: null, lock: false, hello: null }); return [p, g, dr];
  },
};
let last = performance.now();
function frame(now) { const dt = Math.min(0.05, (now - last) / 1000) * SPD; last = now; fit(); if (!api.hold && !JOPEN && !MENU.open) update(dt); draw(now); requestAnimationFrame(frame); }   // (api.hold : le robot fige le jeu le temps d'une photo)
resize(); reset(); requestAnimationFrame(frame);
