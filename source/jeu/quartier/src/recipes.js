/* Les recettes : un objet (ou un plan du grand cahier) = la liste de ses pièces et de ses étapes, jamais un petit jeu codé à part.
   Les 8 gestes sont codés une fois (recul.md, section 3.3) ; une recette les enchaîne. Le test joue chaque recette. */
import { AMIN } from "./engine/geo.js";
export const GESTURES = ["poser", "tourner", "couper", "essayer", "mesurer", "calculer", "choisir", "assembler"];
/* Les 8 familles du grand cahier des plans (quartier.md, section 8) : 8 plans chacune, remplies à l'étape 11. */
export const FAMILIES = [
  { id: "sport", n: "Sport" }, { id: "glisse", n: "Skate et glisse" }, { id: "jardin", n: "Jardin et animaux" },
  { id: "maison", n: "La maison" }, { id: "quartier", n: "Le quartier" }, { id: "machines", n: "Jeux et machines" },
  { id: "bolt", n: "Pour Bolt" }, { id: "fete", n: "La fête" }
];
export const RECIPES = {
  /* La scène d'essai des briques : 2 pièces coupées au même angle font un coin droit (2 × 45 = 90). */
  "coin-essai": {
    n: "Le coin d'essai", fam: null, skills: ["moitie"],
    pieces: [{ id: "p1", L: 120, w: 30, a: 45 }, { id: "p2", L: 120, w: 30, a: 45 }],
    steps: [{ g: "poser", what: "planche" }, { g: "tourner", a: 45 }, { g: "couper" }, { g: "assembler", corner: 90, from: ["p1", "p2"] }]
  }
};
/* Une recette tient debout : gestes connus, angles de scie possibles, le coin se ferme avec les angles des pièces. Rend la liste des problèmes. */
export function checkRecipe(r) {
  const errs = [];
  if (!r.n) errs.push("pas de nom");
  r.steps.forEach((s, i) => {
    if (!GESTURES.includes(s.g)) errs.push(`étape ${i + 1} : geste inconnu ${s.g}`);
    if (s.g === "tourner" && !(s.a >= AMIN && s.a <= 90)) errs.push(`étape ${i + 1} : la scie ne tourne pas à ${s.a}°`);
    if (s.g === "assembler") {
      const P = s.from.map(id => r.pieces.find(p => p.id === id));
      if (P.some(p => !p)) errs.push(`étape ${i + 1} : pièce absente`);
      else if (P.reduce((t, p) => t + p.a, 0) !== s.corner) errs.push(`étape ${i + 1} : le coin de ${s.corner}° ne ferme pas`);
    }
  });
  return errs;
}
