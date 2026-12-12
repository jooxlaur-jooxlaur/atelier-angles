/* Les mots : compter (bulle de 6 mots, un peu plus si indispensable), et attraper les mots qui jugent. */
export const BUB_MAX = 6, BUB_LONG = 9;
/* Les mots d'une bulle : les signes seuls (—, :, ?, =) ne comptent pas ; {pseudo} compte pour 1 ; « 180° » compte pour 1. */
export function wordCount(t) {
  return String(t).replace(/\^[^^]+\^/g, " A ").split(/\s+/).filter(w => /[\p{L}\p{N}{]/u.test(w)).length;
}
/* Un filet de sécurité, pas la règle (l'adulte, 12 décembre : « ce n'est pas le mot qui doit être interdit, c'est ce qu'il y a derrière »).
   La règle : échec dans le jeu ≠ échec de la personne. Un texte ne doit jamais faire penser au joueur qu'il est nul, lent ou pas capable,
   avec ou sans ces mots (« C'est facile ! », « Encore ? », un compteur d'essais jugent aussi). Chaque message se relit avec la question :
   « en lisant ça, qu'est-ce que le joueur pense de lui ? ». Cette liste attrape seulement les cas les plus visibles.
   Un nom de maths ne juge personne : « angle nul » (0°, le cours) est retiré avant de chercher. */
const JUDGE = /(^|[^\p{L}])(faux|fausse|fausses|raté|ratée|ratés|ratées|rater|nul|nulle|nuls|nulles|mauvais|mauvaise|échec|échoué|idiot|idiote|bête|loupé|perdu d'avance)(?![\p{L}])/iu;
const MATHS = /(^|[^\p{L}])angles?\s+nuls?(?![\p{L}])/giu;
export function judges(t) { const m = JUDGE.exec(String(t).replace(MATHS, "$1")); return m ? m[2] : null; }
export function badStyle(t) { return /\bc'est pas\b/i.test(String(t)) ? "c'est pas" : null; }
