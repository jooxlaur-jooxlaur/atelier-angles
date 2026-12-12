/* Le suivi des compétences (quartier.md, section 6). Caché au joueur : il ne voit que ses gabarits (carton, bois, métal).
   L'adulte voit des mots, jamais une couleur qui juge, jamais un chiffre de réussite.
   Maîtriser = sans aide, dans 3 situations différentes, sur 2 jours au moins, et expliqué une fois (fiche de chantier sans aide) pour les compétences marquées fiche (relations, rédaction). */
export const SKILLS = [
  // compétences techniques (section 5)
  { id: "angle", n: "Un angle, c'est quoi", fiche: false },
  { id: "degre", n: "Le degré", fiche: false },
  { id: "nommer", n: "Nommer un angle (3 lettres)", fiche: false },
  { id: "estimer", n: "Estimer un angle", fiche: false },
  { id: "rapporteur", n: "Mesurer au rapporteur", fiche: false },
  { id: "tracer", n: "Tracer un angle au rapporteur", fiche: false },
  { id: "equerre", n: "Vérifier un angle droit à l'équerre", fiche: false },
  { id: "soustraction", n: "Choisir la soustraction (180 − 35)", fiche: false },
  { id: "addition", n: "Additionner des angles", fiche: false },
  { id: "moitie", n: "Diviser par 2", fiche: false },
  { id: "justifier", n: "Justifier (Sur le plan / Toujours vrai / Donc)", fiche: true },
  // les notions du chapitre
  { id: "plat", n: "Supplémentaires (le demi-tour, 180°)", fiche: true },
  { id: "droit", n: "Complémentaires (le quart de tour, 90°)", fiche: true },
  { id: "tour", n: "Le tour complet (360°)", fiche: true },
  { id: "opposes", n: "Opposés par le sommet", fiche: true },
  { id: "paralleles", n: "Reconnaître des parallèles", fiche: true },
  { id: "zf", n: "Alternes-internes (Z) et correspondants (F)", fiche: true },
  { id: "triangle", n: "Les angles du triangle (180°)", fiche: true },
  { id: "bissectrice", n: "La bissectrice", fiche: true }
];
export const SK = Object.fromEntries(SKILLS.map(s => [s.id, s]));
export const LEVELS = ["vu0", "decouvert", "aide", "seul", "maitrise"];
export const WORDS = { vu0: "Pas encore vu", decouvert: "Découvert", aide: "Avec aide", seul: "Seul", maitrise: "Maîtrisé" };
/* Le gabarit que voit le joueur : il grandit seulement, il ne recule jamais. */
export const MATERIAL = { vu0: null, decouvert: "carton", aide: "carton", seul: "bois", maitrise: "metal" };

function rec(S, id) { if (!SK[id]) throw new Error("compétence inconnue : " + id); return (S.skills[id] = S.skills[id] || { seen: 0, ok: [] }); }
/* La page du carnet ouverte, ou la compétence rencontrée. */
export function discover(S, id) { rec(S, id).seen = 1; }
/* Une réussite : aid = palier d'aide utilisé (0 = sans aide), sit = la situation (objet, orientation, sens), day = AAAA-MM-JJ, fiche = expliqué. */
export function record(S, id, { aid = 0, sit = "?", day, fiche = false } = {}) {
  const r = rec(S, id); r.seen = 1;
  r.ok.push({ a: aid, s: sit, d: day, f: fiche ? 1 : 0 });
  if (r.ok.length > 60) r.ok.splice(0, r.ok.length - 60);
}
export function detail(S, id) {
  const r = S.skills[id] || { seen: 0, ok: [] }, solo = r.ok.filter(o => !o.a);
  return {
    seen: !!r.seen || r.ok.length > 0, any: r.ok.length > 0, solo: solo.length,
    sits: new Set(solo.map(o => o.s)).size, days: new Set(solo.map(o => o.d)).size,
    explained: solo.some(o => o.f), last: r.ok.length ? r.ok[r.ok.length - 1].d : null
  };
}
export function level(S, id) {
  const d = detail(S, id), needF = SK[id].fiche;
  if (d.solo && d.sits >= 3 && d.days >= 2 && (!needF || d.explained)) return "maitrise";
  if (d.solo) return "seul";
  if (d.any) return "aide";
  if (d.seen) return "decouvert";
  return "vu0";
}
/* À revoir (les clients reviennent) : pratiquée, pas maîtrisée, pas revue depuis « gap » jours. */
export function due(S, id, day, gap = 3) {
  const d = detail(S, id); if (!d.last || level(S, id) === "maitrise") return false;
  return (Date.parse(day) - Date.parse(d.last)) / 864e5 >= gap;
}
