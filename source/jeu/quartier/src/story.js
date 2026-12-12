/* L'histoire en données : la bible (histoire.md) traduite pour le jeu et pour le test de cohérence (tests/histoire.mjs).
   histoire.md reste la seule source vraie : un fait nouveau s'y écrit d'abord, puis ici.
   - MOMENTS : l'ordre de l'histoire. row = la ligne du tableau « Qui sait quoi, et quand » (histoire.md, section 5).
   - CAST : qui, quand il parle pour la 1re fois (avant, il n'est pas dans l'histoire).
   - FACTS : les âges et les durées (une réplique qui dit « N ans » cite le fait qu'elle utilise).
   - MYSTERIES : quand chaque histoire s'ouvre et se ferme (ask / end : la scène qui la pose et celle qui la ferme), et ce que sa fin change dans le jeu.
   - REVEALS : les mots qui ne doivent pas apparaître avant leur moment.
   - TAGS : l'évolution de Bolt (lieu 1 : à l'œil ; 2 : « je mesure ? » ; 3 : se trompe d'opération ; 4 : calcule juste ; 5 : explique).
   - CLUES : les 5 indices du coffre, avec leur dessin (le test refait chaque angle). */

export const MOMENTS = [
  { id: "teaser", row: "prologue", t: "L'écran d'accueil : Bolt seul dans l'atelier (sans mots)" },
  { id: "prologue", row: "prologue", t: "La lettre d'Odette, le réveil de Bolt, le coffre" },
  { id: "rampe", row: "prologue", t: "La rampe d'Inès : la 1re commande, la 1re grande victoire" },
  { id: "atelier", row: "prologue", t: "Lieu 0 : ranger l'atelier, le rapporteur, l'enseigne" },
  { id: "lieu1", row: "lieu1", t: "Lieu 1 : le skatepark" },
  { id: "lieu1-fin", row: "lieu1", t: "Le tournoi de nuit, l'indice d'Inès" },
  { id: "lieu2", row: "lieux23", t: "Lieu 2 : le basket ; les bruits la nuit commencent" },
  { id: "lieu2-fin", row: "lieux23", t: "Le dunk, l'indice de Malik" },
  { id: "lieu3", row: "lieux23", t: "Lieu 3 : le parc" },
  { id: "lieu3-fin", row: "lieux23", t: "L'orage, l'indice de M. Diallo" },
  { id: "lieu4", row: "lieu4", t: "Lieu 4 : le stade ; une dame aux lunettes rondes passe" },
  { id: "lieu4-fin", row: "lieu4", t: "La ola, l'indice de Nora, le trophée (les bruits se ferment)" },
  { id: "lieu4-photo", row: "lieu4", t: "La photo coupée en deux" },
  { id: "lieu5", row: "lieu5", t: "Lieu 5 : le marché ; les initiales M. N." },
  { id: "lieu5-coffre", row: "lieu5", t: "Le papier de Mme Ferreira, le coffre s'ouvre" },
  { id: "lieu5-niveau", row: "lieu5", t: "Mme Niveau annonce le chef-d'œuvre de Bolt" },
  { id: "diplome", row: "diplome", t: "Le diplôme de Bolt, la photo complète, la casquette" },
  { id: "fete", row: "fete", t: "La fête, Odette revient, le secret de l'enveloppe" },
  { id: "apres", row: "fete", t: "La fin sans fin : le plan 64" }
];
export const MI = Object.fromEntries(MOMENTS.map((m, i) => [m.id, i]));
export const at = id => { if (!(id in MI)) throw new Error("moment inconnu : " + id); return MI[id]; };

/* Qui, son âge (histoire.md, section 3), et le moment où il parle pour la 1re fois.
   Odette est absente jusqu'à la fête : avant, seulement ses mots écrits (lettre, mot, carnet). */
export const CAST = {
  bolt: { n: "Bolt", from: "teaser" },
  odette: { n: "Odette", age: 72, from: "fete", writes: "prologue" },
  ines: { n: "Inès", age: 14, from: "rampe" },
  tom: { n: "Tom", age: 8, from: "rampe" },
  malik: { n: "Coach Malik", age: 38, from: "lieu2" },
  diallo: { n: "M. Diallo", age: 65, from: "lieu3" },
  nora: { n: "Nora", age: 13, from: "lieu4" },
  jumeaux: { n: "Léo et Lina", age: 11, from: "lieu4" },
  niveau: { n: "Mme Niveau", age: 56, from: "lieu4" },
  ferreira: { n: "Mme Ferreira", age: 50, from: "lieu5" },
  foule: { n: "la foule", from: "lieu1-fin" },
  toi: { n: "le joueur", from: "teaser" }
};

/* Les durées (histoire.md, section 3). Le test vérifie aussi qu'elles vont ensemble (chrono). */
export const FACTS = {
  "odette.age": { n: 72, t: "Odette a 72 ans" },
  "atelier.ouvert": { n: 45, t: "l'atelier est ouvert depuis 45 ans" },
  "odette.yeux": { n: 3, t: "les yeux d'Odette fatiguent depuis 3 ans" },
  "bolt.construit": { n: 2, t: "Bolt a été construit il y a 2 ans" },
  "niveau.age": { n: 56, t: "Mme Niveau a 56 ans" },
  "niveau.apprentie": { n: 40, t: "elle était l'apprentie d'Odette il y a 40 ans" },
  "niveau.debut": { n: 16, t: "elle avait 16 ans" },
  "diallo.age": { n: 65, t: "M. Diallo a 65 ans" },
  "diallo.gardien": { n: 30, t: "il est gardien du parc depuis 30 ans" },
  "chene.age": { n: 100, t: "le chêne a 100 ans" },
  "malik.age": { n: 38, t: "Malik a 38 ans" },
  "malik.panneau": { n: 25, t: "le panneau d'Odette a 25 ans" },
  "malik.enfant": { n: 13, t: "Malik avait 13 ans" },
  "ferreira.age": { n: 50, t: "Mme Ferreira a 50 ans" },
  "ferreira.marche": { n: 20, t: "elle est boulangère du marché depuis 20 ans" }
};
/* Ce qui doit tenir ensemble (refait par le test). */
export const CHRONO = [
  ["Malik avait 13 ans quand Odette a fait le panneau", F => F["malik.age"].n - F["malik.panneau"].n === F["malik.enfant"].n],
  ["Mme Niveau avait 16 ans quand elle a fini son apprentissage", F => F["niveau.age"].n - F["niveau.apprentie"].n === F["niveau.debut"].n],
  ["l'atelier existait quand Mme Niveau y était apprentie", F => F["atelier.ouvert"].n >= F["niveau.apprentie"].n],
  ["l'atelier existait quand Odette a fait le panneau de Malik", F => F["atelier.ouvert"].n >= F["malik.panneau"].n],
  ["l'atelier existait quand Odette a fait le 1er étal de Mme Ferreira", F => F["atelier.ouvert"].n >= F["ferreira.marche"].n],
  ["la vue d'Odette baissait déjà quand elle a construit Bolt (ses yeux pas finis)", F => F["odette.yeux"].n > F["bolt.construit"].n],
  ["Odette avait l'âge de travailler quand elle a ouvert l'atelier", F => F["odette.age"].n - F["atelier.ouvert"].n >= 18],
  ["M. Diallo était adulte quand il est devenu gardien", F => F["diallo.age"].n - F["diallo.gardien"].n >= 18],
  ["le chêne est plus vieux que le temps où M. Diallo le soigne", F => F["chene.age"].n > F["diallo.gardien"].n]
];

/* Les histoires : quand elles s'ouvrent et se ferment (fermée au moment « close »), et ce que leur fin change dans le jeu.
   Jamais plus de 2 ouvertes à la fois ; le plan 64 est une page grise du cahier, pas une histoire à suivre (count: false). */
export const MYSTERIES = [
  { id: "coffre", open: "prologue", close: "lieu5-coffre", ask: /un coffre en bois/, end: /le coffre s'ouvre/, gives: "le plan de Bolt, le mot d'Odette, la page pliée ; Bolt décide de passer son diplôme" },
  { id: "bruits", open: "lieu2", close: "lieu4-fin", ask: /l'atelier a change/, end: /les bruits la nuit, c'etait lui/, gives: "le trophée posé dans l'atelier ; Bolt calcule avant chaque coupe" },
  { id: "photo", open: "lieu4-photo", close: "diplome", ask: /photo coupee en deux/, end: /la photo est entiere/, gives: "Mme Niveau pose la casquette sur la tête de Bolt" },
  { id: "page", open: "lieu5-coffre", close: "fete", ask: /derniere page du carnet, encore pliee/, end: /deplie la derniere page du carnet/, gives: "le secret de l'enveloppe : retrouver tous les angles du chapitre" },
  { id: "plan64", open: "atelier", close: "apres", count: false, ask: /silhouette d'un toit/, end: /maquette de l'atelier/, gives: "la maquette de l'atelier, le grand projet de la fin" }
];

/* Les mots qui révèlent : rien de tout ça avant son moment (textes comparés sans accents ni majuscules).
   who = seulement dans la bouche de ce personnage (ex. : Mme Niveau ne parle pas de la photo avant le diplôme). */
export const REVEALS = [
  { id: "bruits", re: /bruits? la nuit|l'atelier a change|copeaux neufs|morceau de bois sur l'etagere/, at: "lieu2", t: "les bruits la nuit" },
  { id: "trophee", re: /troph/, at: "lieu4-fin", t: "le trophée" },
  { id: "cachette", re: /en cachette|c'etait moi/, at: "lieu4-fin", t: "ce que Bolt fabriquait la nuit" },
  { id: "lunettes", re: /lunettes/, at: "lieu4", t: "les lunettes rondes" },
  { id: "photo", re: /photo/, at: "lieu4-photo", t: "la photo coupée" },
  { id: "photo-niveau", re: /photo|moitie/, at: "diplome", who: "niveau", t: "Mme Niveau ne dit rien de la photo avant le diplôme" },
  { id: "initiales", re: /m\. ?n\.|initiales/, at: "lieu5", t: "les initiales M. N." },
  { id: "nom-niveau", re: /(mme|madame) niveau/, at: "lieu5-niveau", t: "le nom de Mme Niveau" },
  { id: "appris", re: /m'a tout appris/, at: "lieu5-niveau", t: "« Odette m'a tout appris »" },
  { id: "apprentie", re: /\bapprentie\b|fins? d'apprentissage/, at: "diplome", t: "Mme Niveau était l'apprentie d'Odette" },
  { id: "plan-bolt", re: /plan de bolt|fait d'angles/, at: "lieu5-coffre", t: "le plan de Bolt" },
  { id: "yeux-bolt", re: /finir (tes|ses) yeux|regler (tes|ses) yeux|yeux pas finis/, at: "lieu5-coffre", t: "pourquoi Bolt se trompe : ses yeux pas finis" },
  { id: "yeux-bolt2", re: /mes yeux/, at: "lieu5-coffre", who: "bolt", t: "Bolt ne parle pas de ses yeux avant le coffre" },
  { id: "page", re: /page pliee|derniere page du carnet/, at: "lieu5-coffre", t: "la dernière page du carnet" },
  { id: "diplome", re: /diplome/, at: "lieu5-coffre", t: "le diplôme de Bolt" },
  { id: "casquette-tete", re: /casquette sur (la|sa|ta) tete|pose la casquette|met la casquette/, at: "diplome", t: "la casquette sur la tête de Bolt" },
  { id: "odette-revient", re: /odette (revient|arrive|descend|est la|est revenue)|je suis revenue|elle reviendra/, at: "fete", t: "Odette revient" },
  { id: "enveloppe", re: /deja dans la lettre|\bplis\b|dos de l'enveloppe/, at: "fete", t: "le secret de l'enveloppe" },
  { id: "maquette", re: /maquette de l'atelier/, at: "apres", t: "le plan 64 : la maquette de l'atelier" }
];

/* L'évolution de Bolt : une réplique qui porte ce tag n'arrive que dans cette fourchette de moments. */
export const TAGS = {
  "bolt-oeil": { from: "teaser", to: "lieu4", t: "il coupe à l'œil (« ça se voit ! »)" },
  "bolt-mesure": { from: "lieu2", t: "il demande « je mesure ? »" },
  "bolt-calcul-faux": { from: "lieu3", to: "lieu3-fin", t: "il essaie de calculer et se trompe d'opération" },
  "bolt-calcul": { from: "lieu4", t: "il calcule juste" },
  "bolt-explique": { from: "lieu5", t: "il explique avec tes mots" }
};

/* Où chaque relation s'apprend : un indice ne demande jamais une relation pas encore vue. */
export const PLACES = ["atelier", "skatepark", "basket", "parc", "stade", "marche", "quartier"];
/* Les mots d'une relation dans une réplique : la réplique n'arrive pas avant que la relation soit apprise. */
export const RELWORDS = [[/demi-tour|supplementaires/, "plat"], [/complementaires|quart de tour/, "droit"], [/parallele/, "corresp"], [/triangle/, "triangle"], [/oppose/, "opposes"], [/bissectrice/, "bissectrice"]];
export const LEARNED = { plat: "rampe", colles: "rampe", droit: "lieu2", opposes: "lieu3", tour: "lieu3", corresp: "lieu4", alternes: "lieu4", triangle: "lieu5", bissectrice: "lieu5" };

/* Les 5 indices du coffre (histoire.md, section 4). Le dessin : des demi-droites qui partent d'un sommet (directions en degrés,
   sens inverse des aiguilles, y vers le haut) ; given = le secteur dont la mesure est écrite ; ask = le secteur « ? ».
   Un secteur = [sommet, direction de départ, direction d'arrivée] (on tourne de la 1re à la 2e). */
export const CLUES = [
  { id: "ines", n: 1, who: "ines", m: "lieu1-fin", rel: "plat", known: [130], v: 50,
    t: "2 angles collés sur une ligne droite, l'un fait 130°",
    fig: { P: { O: [0, 0] }, rays: { O: [0, 130, 180] }, given: ["O", 0, 130], ask: ["O", 130, 180] } },
  { id: "malik", n: 2, who: "malik", m: "lieu2-fin", rel: "droit", known: [25], v: 65,
    t: "un coin droit coupé en 2, l'un fait 25°",
    fig: { P: { O: [0, 0] }, rays: { O: [0, 25, 90] }, right: ["O", 0, 90], given: ["O", 0, 25], ask: ["O", 25, 90] } },
  { id: "diallo", n: 3, who: "diallo", m: "lieu3-fin", rel: "opposes", known: [40], v: 40,
    t: "une croix, l'angle d'en face fait 40°",
    fig: { P: { O: [0, 0] }, rays: { O: [0, 40, 180, 220] }, given: ["O", 0, 40], ask: ["O", 180, 220] } },
  { id: "nora", n: 4, who: "nora", m: "lieu4-fin", rel: "corresp", known: [75], v: 75,
    t: "2 droites parallèles et une sécante, l'angle en F fait 75°",
    fig: { P: { A: [0, 0], B: [16.08, 60] }, rays: { A: [0, 75, 180, 255], B: [0, 75, 180, 255] }, par: [["A", 0], ["B", 0]], given: ["A", 0, 75], ask: ["B", 0, 75] } },
  { id: "ferreira", n: 5, who: "ferreira", m: "lieu5-coffre", rel: "triangle", known: [60, 50], v: 70, finder: "bolt",
    t: "un triangle, 2 angles font 60° et 50°",
    fig: { tri: [[0, 0], [100, 0]], angles: [60, 50], given: [0, 1], ask: 2 } }
];
