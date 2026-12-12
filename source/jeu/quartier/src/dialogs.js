/* Les répliques, en données. Chacune porte son moment de l'histoire (story.js ; histoire.md, section 5). Les scènes de l'histoire : scenes.js.
   aucun personnage ne parle d'une chose qu'il ne sait pas encore (vérifié par le test de cohérence, étape 1 bis).
   who = qui parle (sa voix en bips) ; t = le texte (6 mots au plus, long: 1 = 9 au plus) ; {pseudo} = le pseudo du joueur. */
import { MOMENTS as STORY } from "./story.js";
export const MOMENTS = STORY.map(m => m.id);
export const WHO = ["bolt", "odette", "ines", "tom", "malik", "diallo", "nora", "jumeaux", "ferreira", "niveau", "foule", "toi", "narr"];

/* La scène d'essai des briques (pas dans l'histoire : moment « essai »). */
export const LINES = [
  { id: "e.salut", m: "essai", who: "bolt", t: "Bip ! Salut {pseudo} !" },
  { id: "e.planche", m: "essai", who: "bolt", t: "Pose la planche sur l'établi." },
  { id: "e.tourne", m: "essai", who: "bolt", t: "Tourne la scie à 45°." },
  { id: "e.tire", m: "essai", who: "bolt", t: "Tire la poignée vers le bas." },
  { id: "e.pareil", m: "essai", who: "bolt", t: "Je coupe la 2e pareil !" },
  { id: "e.assemble", m: "essai", who: "bolt", t: "Glisse ta pièce dans le coin." },
  { id: "e.ferme", m: "essai", who: "bolt", t: "Clac ! 45 + 45 = 90." },
  { id: "e.baille", m: "essai", who: "bolt", t: "Ça bâille : {a} + {a} = {s}.", long: 1 },
  { id: "e.chevauche", m: "essai", who: "bolt", t: "Ça dépasse : {a} + {a} = {s}.", long: 1 },
  { id: "e.encore", m: "essai", who: "bolt", t: "On recommence ? Il faut 90." },
  /* Le prologue et la rampe d'Inès (étape 3) : les consignes de Bolt, à côté de ce qu'elles font toucher. */
  { id: "p.coffre", m: "prologue", who: "bolt", t: "Touche le coffre." },
  { id: "p.equerre", m: "prologue", who: "bolt", t: "Pose la petite sur la grande." },
  { id: "r.tourne", m: "rampe", who: "bolt", t: "Tourne la scie à {a}." },
  { id: "r.tire", m: "rampe", who: "bolt", t: "Tire la poignée vers le bas." },
  { id: "r.pose", m: "rampe", who: "bolt", t: "Clac ! Elle pose à plat !" },
  { id: "r.bascule", m: "rampe", who: "bolt", t: "Ça bascule : {a} + 35 = {s}.", long: 1 },
  { id: "r.recoupe", m: "rampe", who: "bolt", t: "Il faut 180. On recoupe ?" },
  /* Le lieu 0, l'atelier (étape 4a). */
  { id: "a.oeil", m: "atelier", who: "bolt", t: "Droit ! Ça se voit !" },
  { id: "a.trie", m: "atelier", who: "bolt", t: "Tout est rangé ! Merci {pseudo} !" },
  { id: "a.nom1", m: "atelier", who: "bolt", t: "Passe-moi la pièce {n} !" },
  { id: "a.atoi", m: "atelier", who: "bolt", t: "À toi. La croix d'abord !" },
  { id: "a.mesure", m: "atelier", who: "bolt", t: "120 et 55 ! Je note tout !" }
];
export const L = Object.fromEntries(LINES.map(l => [l.id, l]));
export function line(id, vars = {}) {
  const l = L[id]; if (!l) throw new Error("réplique inconnue : " + id);
  return l.t.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? String(vars[k]) : m));
}
