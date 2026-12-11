// Vérifie le registre fonctions.md (methode.md, section 6) :
// portes dans l'ordre et validées par l'adulte ; aucune stratégie ni aucun élément
// « retenu » avant son tour ou sans ce qui le justifie.
// Usage : node tests/strategie.js [fichier]   (par défaut ../fonctions.md)
const fs = require("fs");
const path = require("path");

const f = process.argv[2] || path.join(__dirname, "..", "fonctions.md");
const txt = fs.readFileSync(f, "utf8");

// Le tableau qui suit le titre « ## <titre> » : liste d'objets {colonne: valeur}.
function table(titre) {
  const i = txt.search(new RegExp("^## " + titre + "\\s*$", "m"));
  if (i < 0) throw new Error("Titre introuvable : ## " + titre);
  const rows = [];
  let head = null;
  for (const l of txt.slice(i).split("\n").slice(1)) {
    if (l.startsWith("## ")) break;
    if (!l.trim().startsWith("|")) { if (head) break; continue; }
    const cells = l.trim().replace(/^\||\|$/g, "").split("|").map(c => c.trim());
    if (!head) { head = cells; continue; }
    if (cells.every(c => /^:?-+:?$/.test(c))) continue;
    if (cells.length !== head.length) throw new Error(`${titre} : ligne à ${cells.length} cases au lieu de ${head.length} : ${l}`);
    rows.push(Object.fromEntries(head.map((h, k) => [h, cells[k]])));
  }
  if (!head) throw new Error("Tableau introuvable sous : ## " + titre);
  return { head, rows };
}
function colonnes(t, attendues, titre) {
  for (const c of attendues) if (!t.head.includes(c)) erreurs.push(`${titre} : colonne « ${c} » manquante`);
}

const vide = v => !v || v === "—" || v === "-";
const liste = v => vide(v) ? [] : v.split(",").map(s => s.trim()).filter(Boolean);
const PHASES = ["Découverte", "Premiers pas", "Boucle", "Fin de jeu"];
const DATE = /\b\d{1,2} (janv|févr|mars|avr|mai|juin|juil|août|sept|oct|nov|déc)\w*\.?|\b\d{4}-\d{2}-\d{2}\b/;
const CITE = /«[^»]{3,}»/;
const valide = v => DATE.test(v || "") && CITE.test(v || "");
const INTERDIT = /en ligne|classement public|multijoueur|achat/i;
const erreurs = [];

// --- Portes
const P = table("Portes");
colonnes(P, ["Porte", "Nom", "État", "Validé adulte"], "Portes");
const etat = {};
let ouverte = true;
P.rows.forEach((r, k) => {
  if (String(k) !== r.Porte) erreurs.push(`Portes : la ligne ${k + 1} devrait être la porte ${k}, pas ${r.Porte}`);
  if (!["à faire", "en cours", "validée"].includes(r["État"])) erreurs.push(`Porte ${r.Porte} : état « ${r["État"]} » inconnu`);
  if (r["État"] === "validée") {
    if (!ouverte) erreurs.push(`Porte ${r.Porte} validée alors qu'une porte d'avant ne l'est pas`);
    if (!valide(r["Validé adulte"])) erreurs.push(`Porte ${r.Porte} validée sans date ni citation de l'adulte`);
  } else ouverte = false;
  etat[r.Porte] = r["État"] === "validée";
});
if (P.rows.length !== 9) erreurs.push(`Portes : 9 attendues (0 à 8), ${P.rows.length} trouvées`);

// --- Métriques
const M = table("Métriques");
colonnes(M, ["ID", "Métrique", "Rang", "Validé adulte"], "Métriques");
const met = new Set();
for (const m of M.rows) {
  if (!/^M\d+$/.test(m.ID)) erreurs.push(`Métrique ${m.ID} : identifiant M1, M2…`);
  if (!valide(m["Validé adulte"])) erreurs.push(`Métrique ${m.ID} : pas validée par l'adulte (date + « citation »)`);
  else met.add(m.ID);
}
if (M.rows.length && !etat["2"] && M.rows.some(m => valide(m["Validé adulte"]))) erreurs.push("Métriques validées mais porte 2 pas validée : la valider dans le tableau des portes");

// --- Avatars
const ava = new Set(table("Avatars").rows.map(r => r.ID));

// --- Stratégies
const S = table("Stratégies");
colonnes(S, ["ID", "Pour obtenir (action désirée)", "Chez", "Phase", "Core Drives", "Par quel moyen", "Métrique", "Statut", "Validé adulte"], "Stratégies");
const strat = new Map(S.rows.map(r => [r.ID, r]));
function verifCommun(q, r, chez) {
  const ms = liste(r["Métrique"]);
  if (!ms.length) erreurs.push(`${q} : aucune métrique`);
  for (const m of ms) if (!met.has(m)) erreurs.push(`${q} : métrique ${m} inconnue ou pas validée`);
  const as = liste(r[chez]);
  if (!as.length) erreurs.push(`${q} : aucun avatar`);
  for (const a of as) if (!ava.has(a)) erreurs.push(`${q} : avatar inconnu ${a}`);
  const cs = liste(r["Core Drives"]);
  if (!cs.length) erreurs.push(`${q} : aucun Core Drive`);
  for (const c of cs) if (!/^CD[1-8]$/.test(c)) erreurs.push(`${q} : Core Drive inconnu ${c}`);
  const ps = liste(r.Phase);
  if (!ps.length) erreurs.push(`${q} : aucune phase`);
  for (const p of ps) if (!PHASES.includes(p)) erreurs.push(`${q} : phase inconnue ${p}`);
  if (!valide(r["Validé adulte"])) erreurs.push(`${q} : pas validé par l'adulte (date + « citation »)`);
}
for (const s of S.rows) {
  const q = `Stratégie ${s.ID}`;
  if (!/^S\d+$/.test(s.ID)) erreurs.push(`${q} : identifiant S1, S2…`);
  if (!["idée", "retenu", "rejeté"].includes(s.Statut)) erreurs.push(`${q} : statut « ${s.Statut} » inconnu`);
  if (s.Statut !== "retenu") continue;
  if (!etat["4"]) erreurs.push(`${q} : retenue alors que la porte 4 (stratégies) n'est pas validée`);
  verifCommun(q, s, "Chez");
  for (const k of ["Pour obtenir (action désirée)", "Par quel moyen"]) if (vide(s[k])) erreurs.push(`${q} : « ${k} » vide`);
  if (INTERDIT.test(s["Par quel moyen"] + " " + s["Pour obtenir (action désirée)"])) erreurs.push(`${q} : interdit pour un élève (P17)`);
}

// --- Éléments
const E = table("Éléments");
colonnes(E, ["ID", "Élément", "Statut", "Stratégie", "Métrique", "Avatars", "Core Drives", "Phase", "Action désirée", "Puissance", "Facilité", "Grille", "Validé adulte", "Pourquoi (si rejeté) / note"], "Éléments");
const ids = new Set();
for (const e of E.rows) {
  const q = `Élément ${e.ID} (${e["Élément"]})`;
  if (!/^E\d+$/.test(e.ID)) erreurs.push(`${q} : identifiant E1, E2…`);
  if (ids.has(e.ID)) erreurs.push(`${q} : identifiant en double`);
  ids.add(e.ID);
  if (!["idée", "retenu", "rejeté"].includes(e.Statut)) { erreurs.push(`${q} : statut « ${e.Statut} » inconnu`); continue; }
  if (e.Statut === "rejeté" && vide(e["Pourquoi (si rejeté) / note"])) erreurs.push(`${q} : rejeté sans pourquoi`);
  if (e.Statut !== "retenu") continue;
  if (!etat["6"]) erreurs.push(`${q} : retenu alors que la porte 6 (éléments) n'est pas validée`);
  const ss = liste(e["Stratégie"]);
  if (!ss.length) erreurs.push(`${q} : retenu sans stratégie (P10)`);
  for (const s of ss) {
    if (!strat.has(s)) erreurs.push(`${q} : stratégie ${s} inconnue`);
    else if (strat.get(s).Statut !== "retenu") erreurs.push(`${q} : stratégie ${s} pas retenue`);
  }
  verifCommun(q, e, "Avatars");
  if (vide(e["Action désirée"])) erreurs.push(`${q} : aucune action désirée`);
  for (const k of ["Puissance", "Facilité"]) if (!/^[1-5]$/.test(e[k] || "")) erreurs.push(`${q} : ${k} de 1 à 5 attendue`);
  if (!DATE.test(e.Grille || "")) erreurs.push(`${q} : grille des pièges pas passée (date attendue)`);
  if (INTERDIT.test(e["Élément"] + " " + e["Action désirée"])) erreurs.push(`${q} : interdit pour un élève (P17)`);
}

if (erreurs.length) {
  console.log(`REGISTRE PAS TENU (${erreurs.length}) :\n- ` + erreurs.join("\n- "));
  process.exit(1);
}
const n = k => E.rows.filter(e => e.Statut === k).length;
const enCours = P.rows.find(r => r["État"] !== "validée");
console.log(`Registre tenu. Porte en cours : ${enCours ? enCours.Porte + " (" + enCours.Nom + ")" : "aucune, tout est validé"}. ` +
  `${n("retenu")} éléments retenus, ${n("idée")} idées, ${n("rejeté")} rejetés ; ${S.rows.filter(s => s.Statut === "retenu").length} stratégies retenues ; ${met.size} métriques validées.`);
