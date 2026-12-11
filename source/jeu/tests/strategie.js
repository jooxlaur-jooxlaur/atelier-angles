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
// Délégation (11 décembre) : l'adulte peut confier des portes à Claude. Une validation déléguée
// = « délégué » + date + citation de la délégation + une fiche fiches/porte-N.md complète.
const DEL = (() => {
  const m = txt.match(/## Délégation\n([\s\S]*?)(?=\n## |$)/);
  if (!m) return null;
  const d = m[1], pm = d.match(/Portes déléguées\s*:\s*([0-9 ,]+)/);
  return { ok: DATE.test(d) && CITE.test(d), portes: new Set(pm ? pm[1].split(",").map(x => x.trim()).filter(Boolean) : []) };
})();
const FICHE = ["Porte :", "Ce que j'ai compris", "Pour qui :", "Quelle stratégie", "Pièges vérifiés :", "Questions", "Faits vérifiés :", "Ce que ça change ailleurs :", "Relecture à froid :", "Contre-avis :"];
const delegue = v => /délégué/i.test(v || "");
function valideP(v, porte, q) {
  if (!delegue(v)) return DATE.test(v || "") && CITE.test(v || "");
  if (!DEL || !DEL.ok) { erreurs.push(`${q} : « délégué » sans section Délégation (date + « citation » de l'adulte)`); return false; }
  if (!DEL.portes.has(String(porte))) { erreurs.push(`${q} : la porte ${porte} n'est pas déléguée par l'adulte`); return false; }
  if (!DATE.test(v)) { erreurs.push(`${q} : validation déléguée sans date`); return false; }
  const f = (v.match(/fiches\/[\w-]+\.md/) || [])[0];
  if (!f) { erreurs.push(`${q} : validation déléguée sans fiche (fiches/porte-N.md)`); return false; }
  const fp = path.join(__dirname, "..", f);
  if (!fs.existsSync(fp)) { erreurs.push(`${q} : fiche ${f} introuvable`); return false; }
  const t = fs.readFileSync(fp, "utf8");
  const manque = FICHE.filter(h => !t.includes(h));
  if (manque.length) { erreurs.push(`${q} : fiche ${f} incomplète (${manque.join(", ")})`); return false; }
  return true;
}
const valide = v => DATE.test(v || "") && CITE.test(v || "") && !delegue(v);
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
    if (!valideP(r["Validé adulte"], r.Porte, `Porte ${r.Porte}`)) erreurs.push(`Porte ${r.Porte} validée sans date ni citation de l'adulte (ou délégation)`);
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
  if (!valideP(m["Validé adulte"], 2, `Métrique ${m.ID}`)) erreurs.push(`Métrique ${m.ID} : pas validée par l'adulte (date + « citation », ou délégué + fiche)`);
  else met.add(m.ID);
}
if (M.rows.length && !etat["2"] && M.rows.some(m => met.has(m.ID))) erreurs.push("Métriques validées mais porte 2 pas validée : la valider dans le tableau des portes");

// --- Avatars
const ava = new Set(table("Avatars").rows.map(r => r.ID));

// --- Stratégies
const S = table("Stratégies");
colonnes(S, ["ID", "Pour obtenir (action désirée)", "Chez", "Phase", "Core Drives", "Par quel moyen", "Métrique", "Statut", "Validé adulte"], "Stratégies");
const strat = new Map(S.rows.map(r => [r.ID, r]));
function verifCommun(q, r, chez, porteDe) {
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
  if (!valideP(r["Validé adulte"], porteDe, q)) erreurs.push(`${q} : pas validé par l'adulte (date + « citation », ou délégué + fiche)`);
}
for (const s of S.rows) {
  const q = `Stratégie ${s.ID}`;
  if (!/^S\d+$/.test(s.ID)) erreurs.push(`${q} : identifiant S1, S2…`);
  if (!["idée", "retenu", "rejeté"].includes(s.Statut)) erreurs.push(`${q} : statut « ${s.Statut} » inconnu`);
  if (s.Statut !== "retenu") continue;
  if (!etat["4"]) erreurs.push(`${q} : retenue alors que la porte 4 (stratégies) n'est pas validée`);
  verifCommun(q, s, "Chez", 4);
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
  verifCommun(q, e, "Avatars", 6);
  if (vide(e["Action désirée"])) erreurs.push(`${q} : aucune action désirée`);
  for (const k of ["Puissance", "Facilité"]) if (!/^[1-5]$/.test(e[k] || "")) erreurs.push(`${q} : ${k} de 1 à 5 attendue`);
  if (!DATE.test(e.Grille || "")) erreurs.push(`${q} : grille des pièges pas passée (date attendue)`);
  if (INTERDIT.test(e["Élément"] + " " + e["Action désirée"])) erreurs.push(`${q} : interdit pour un élève (P17)`);
}

// --- Compétences du cours (l'adulte, 11 déc.) : chacune passe par les 6 temps
if (/^## Compétences\s*$/m.test(txt)) {
  const C = table("Compétences");
  const TEMPS = ["Vivre", "Utiliser", "Nommer", "Calculer", "Justifier", "Vraie vie"];
  colonnes(C, ["ID", "Compétence (cours)", ...TEMPS, "Lot"], "Compétences");
  const ret = new Set(E.rows.filter(e => e.Statut === "retenu").map(e => e.ID));
  const lot = new Map(E.rows.map(e => [e.ID, e]));
  if (C.rows.length < 16) erreurs.push(`Compétences : ${C.rows.length} au lieu de 16 au moins (tout le cours)`);
  for (const c of C.rows) {
    const q = `Compétence ${c.ID}`;
    if (!/^C\d+$/.test(c.ID)) erreurs.push(`${q} : identifiant C1, C2…`);
    if (!/^\d$/.test(c.Lot || "")) erreurs.push(`${q} : lot (0 à 9) attendu`);
    for (const k of TEMPS) {
      const v = (c[k] || "").trim();
      if (v.startsWith("—")) { if (!/^—\s*:\s*\S.{7,}/.test(v)) erreurs.push(`${q}, ${k} : « — » sans raison`); continue; }
      const ids = liste(v);
      if (!ids.length) { erreurs.push(`${q}, ${k} : vide (un élément retenu, ou « — : la raison »)`); continue; }
      for (const id of ids) if (!ret.has(id)) erreurs.push(`${q}, ${k} : ${id} n'est pas un élément retenu`);
    }
  }
} else erreurs.push("Section « ## Compétences » absente : les objectifs du cours doivent être suivis");

if (erreurs.length) {
  console.log(`REGISTRE PAS TENU (${erreurs.length}) :\n- ` + erreurs.join("\n- "));
  process.exit(1);
}
const n = k => E.rows.filter(e => e.Statut === k).length;
const enCours = P.rows.find(r => r["État"] !== "validée");
console.log(`Registre tenu. Porte en cours : ${enCours ? enCours.Porte + " (" + enCours.Nom + ")" : "aucune, tout est validé"}. ` +
  `${n("retenu")} éléments retenus, ${n("idée")} idées, ${n("rejeté")} rejetés ; ${S.rows.filter(s => s.Statut === "retenu").length} stratégies retenues ; ${met.size} métriques validées.`);
