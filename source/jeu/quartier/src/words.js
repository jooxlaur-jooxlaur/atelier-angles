/* Les mots : compter (bulle de 6 mots, un peu plus si indispensable), et attraper les mots qui jugent. */
export const BUB_MAX = 6, BUB_LONG = 9;
/* Les mots d'une bulle : les signes seuls (—, :, ?, =) ne comptent pas ; {pseudo} compte pour 1 ; « 180° » compte pour 1. */
export function wordCount(t) {
  return String(t).replace(/\^[^^]+\^/g, " A ").split(/\s+/).filter(w => /[\p{L}\p{N}{]/u.test(w)).length;
}
/* Les mots interdits (règle « échec dans le jeu ≠ échec de la personne ») et les tournures à éviter à l'écrit. */
const JUDGE = /(^|[^\p{L}])(faux|fausse|fausses|raté|ratée|ratés|ratées|rater|nul|nulle|nuls|nulles|mauvais|mauvaise|échec|échoué|idiot|idiote|bête|loupé|perdu d'avance)(?![\p{L}])/iu;
export function judges(t) { const m = JUDGE.exec(String(t)); return m ? m[2] : null; }
export function badStyle(t) { return /\bc'est pas\b/i.test(String(t)) ? "c'est pas" : null; }
