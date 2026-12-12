/* Réglages : le pseudo (inventé, pas besoin du vrai prénom), la voix (seulement une bonne voix française), les choix de l'adulte. */
const A = ["Copeau", "Rabot", "Boulon", "Marteau", "Clou", "Ressort", "Rouage", "Burin"];
const B = ["Turbo", "Éclair", "Rapide", "Malin", "Express", "Fusée", "Ninja", "Volant"];
/* Un pseudo inventé : « Copeau Turbo ». rnd = une fonction de 0 à 1 (Math.random par défaut, fixée dans les tests). */
export function pseudoIdea(rnd = Math.random) { return A[Math.floor(rnd() * A.length)] + " " + B[Math.floor(rnd() * B.length)]; }
export const PSEUDO_WORDS = [...A, ...B];
/* Un pseudo propre : lettres (accents compris), chiffres, espace, tiret ; 16 signes au plus. "" si rien ne reste. */
export function cleanPseudo(s) {
  return String(s || "").normalize("NFC").replace(/[^\p{L}\p{N} -]/gu, "").replace(/\s+/g, " ").trim().slice(0, 16).trim();
}
/* La meilleure voix française, ou null : seulement les voix connues pour être agréables (quartier.md, section 10). */
const GOOD = /google|amélie|amelie|thomas|audrey|aurélie|aurelie|marie|enhanced|améliorée|amelioree|premium|natural|neural|siri/i;
export function pickVoice(voices) {
  const fr = (voices || []).filter(v => /^fr([-_]|$)/i.test(v.lang || ""));
  const good = fr.filter(v => GOOD.test(v.name || ""));
  if (!good.length) return null;
  const score = v => (/fr[-_]fr/i.test(v.lang) ? 4 : 0) + (/enhanced|améliorée|amelioree|premium|natural|neural/i.test(v.name) ? 3 : 0) + (/google/i.test(v.name) ? 2 : 0) + (v.localService ? 1 : 0);
  return good.slice().sort((a, b) => score(b) - score(a))[0];
}
/* Les choix (valeur → mot). */
export const CHOICES = {
  noms: [["3", "3 lettres (ABC)"], ["1", "1 lettre (B)"]],
  calc: [["jamais", "Jamais"], ["apres", "Après les aides"], ["toujours", "Toujours"]]
};
/* Ce que la voix lit : les angles et les signes en mots. */
export function sayText(t) {
  return String(t).replace(/\^([A-Z])([A-Z])([A-Z])\^/g, "l'angle $1 $2 $3").replace(/\^([A-Z])\^/g, "l'angle $1")
    .replace(/(\d+)°/g, "$1 degrés").replace(/÷/g, " divisé par ").replace(/−/g, " moins ").replace(/\+/g, " plus ")
    .replace(/×/g, " fois ").replace(/=/g, " égale ").replace(/\/\//g, " parallèle à ").replace(/…/g, " ");
}
