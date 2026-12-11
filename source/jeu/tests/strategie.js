// Vérifie le registre fonctions.md (methode.md, section 5) :
// aucun élément « retenu » sans sa stratégie, sa métrique, ses avatars, ses Core Drives,
// sa phase, son action désirée, la grille passée et la validation de l'adulte.
// Usage : node tests/strategie.js [fichier]   (par défaut ../fonctions.md)
const fs = require("fs");
const path = require("path");

const f = process.argv[2] || path.join(__dirname, "..", "fonctions.md");
const txt = fs.readFileSync(f, "utf8");

// Lit le tableau qui suit le titre « ## <titre> » : liste d'objets {colonne: valeur}.
function table(titre) {
  const i = txt.search(new RegExp("^## " + titre, "m"));
  if (i < 0) throw new Error("Titre introuvable : " + titre);
  const lignes = txt.slice(i).split("\n").slice(1);
  const rows = [];
  let head = null;
  for (const l of lignes) {
    if (l.startsWith("## ")) break;
    if (!l.trim().startsWith("|")) { if (head && rows.length) break; continue; }
    const cells = l.trim().replace(/^\||\|$/g, "").split("|").map(c => c.trim());
    if (!head) { head = cells; continue; }
    if (cells.every(c => /^-+$/.test(c))) continue;
    if (cells.length !== head.length) throw new Error(`${titre} : ligne à ${cells.length} cases au lieu de ${head.length} : ${l}`);
    rows.push(Object.fromEntries(head.map((h, k) => [h, cells[k]])));
  }
  if (!head) throw new Error("Tableau introuvable sous : " + titre);
  return rows;
}

const vide = v => !v || v === "—" || v === "-";
const liste = v => vide(v) ? [] : v.split(",").map(s => s.trim()).filter(Boolean);
const PHASES = ["Découverte", "Premiers pas", "Boucle", "Fin de jeu"];
const DATE = /\d{1,2} (janv|févr|mars|avr|mai|juin|juil|août|sept|oct|nov|déc)\w*\.? ?\d{0,4}|\d{4}-\d{2}-\d{2}/;
const INTERDIT = /en ligne|classement public|multijoueur en ligne|achat/i;

const erreurs = [];
const met = new Set(table("Métriques").map(r => r.ID));
const ava = new Set(table("Avatars").map(r => r.ID));
const strats = table("Stratégies");
const strat = new Map(strats.map(r => [r.ID, r]));
const elems = table("Éléments");

for (const s of strats) {
  const q = `Stratégie ${s.ID}`;
  if (!/^S\d+$/.test(s.ID)) erreurs.push(`${q} : identifiant S1, S2…`);
  if (s.Statut !== "retenu") continue;
  for (const m of liste(s["Métrique"])) if (!met.has(m)) erreurs.push(`${q} : métrique inconnue ${m}`);
  if (!liste(s["Métrique"]).length) erreurs.push(`${q} : aucune métrique`);
  for (const a of liste(s.Chez)) if (!ava.has(a)) erreurs.push(`${q} : avatar inconnu ${a}`);
  for (const c of liste(s["Core Drives"])) if (!/^CD[1-8]$/.test(c)) erreurs.push(`${q} : Core Drive inconnu ${c}`);
  for (const p of liste(s.Phase)) if (!PHASES.includes(p)) erreurs.push(`${q} : phase inconnue ${p}`);
  for (const k of ["Pour obtenir (action désirée)", "Chez", "Phase", "Core Drives", "Par quel moyen"]) if (vide(s[k])) erreurs.push(`${q} : « ${k} » vide`);
  if (INTERDIT.test(s["Par quel moyen"])) erreurs.push(`${q} : moyen interdit pour un élève (P17)`);
}

const ids = new Set();
for (const e of elems) {
  const q = `Élément ${e.ID} (${e["Élément"]})`;
  if (ids.has(e.ID)) erreurs.push(`${q} : identifiant en double`);
  ids.add(e.ID);
  if (!["idée", "retenu", "rejeté"].includes(e.Statut)) { erreurs.push(`${q} : statut « ${e.Statut} » inconnu`); continue; }
  if (e.Statut === "rejeté" && vide(e["Pourquoi (si rejeté) / note"])) erreurs.push(`${q} : rejeté sans pourquoi`);
  if (e.Statut !== "retenu") continue;
  const ss = liste(e["Stratégie"]);
  if (!ss.length) erreurs.push(`${q} : retenu sans stratégie (P10)`);
  for (const s of ss) {
    if (!strat.has(s)) erreurs.push(`${q} : stratégie ${s} inconnue`);
    else if (strat.get(s).Statut !== "retenu") erreurs.push(`${q} : stratégie ${s} pas retenue`);
  }
  const ms = liste(e["Métrique"]);
  if (!ms.length) erreurs.push(`${q} : aucune métrique`);
  for (const m of ms) if (!met.has(m)) erreurs.push(`${q} : métrique inconnue ${m}`);
  const as = liste(e.Avatars);
  if (!as.length) erreurs.push(`${q} : aucun avatar`);
  for (const a of as) if (!ava.has(a)) erreurs.push(`${q} : avatar inconnu ${a}`);
  const cs = liste(e["Core Drives"]);
  if (!cs.length) erreurs.push(`${q} : aucun Core Drive`);
  for (const c of cs) if (!/^CD[1-8]$/.test(c)) erreurs.push(`${q} : Core Drive inconnu ${c}`);
  const ps = liste(e.Phase);
  if (!ps.length) erreurs.push(`${q} : aucune phase`);
  for (const p of ps) if (!PHASES.includes(p)) erreurs.push(`${q} : phase inconnue ${p}`);
  if (vide(e["Action désirée"])) erreurs.push(`${q} : aucune action désirée`);
  if (!DATE.test(e.Grille || "")) erreurs.push(`${q} : grille des pièges pas passée (date attendue)`);
  if (!DATE.test(e["Validé adulte"] || "")) erreurs.push(`${q} : pas validé par l'adulte (date attendue)`);
  if (INTERDIT.test(e["Élément"])) erreurs.push(`${q} : interdit pour un élève (P17)`);
}

const n = k => elems.filter(e => e.Statut === k).length;
if (erreurs.length) {
  console.log(`REGISTRE PAS TENU (${erreurs.length}) :\n- ` + erreurs.join("\n- "));
  process.exit(1);
}
console.log(`Registre tenu : ${n("retenu")} retenus, ${n("idée")} idées, ${n("rejeté")} rejetés ; ${strats.length} stratégies, ${met.size} métriques.`);
