/* Les maths du chapitre, sans dessin : relations entre angles, calcul exact, noms d'angles, lignes de la fiche de chantier.
   Un angle s'écrit dans les textes ^ABC^ (le dessin met le chapeau ; la voix dit « l'angle A B C »).
   Les 3 tampons : « Sur le plan » (s, = « On sait que » du prof), « Toujours vrai » (o, le nom de la relation), « Donc » (d, le calcul). */

/* Les relations. sum = la somme connue (les angles se partagent un tout) ; eq = même mesure ; half / double = bissectrice. */
export const REL = {
  plat: { sum: 180, mot: "supplémentaires", sens: "Supplémentaires : ensemble, ils font un demi-tour (180°)." },
  droit: { sum: 90, mot: "complémentaires", sens: "Complémentaires : ensemble, ils font un quart de tour (90°)." },
  tour: { sum: 360, mot: null, sens: "Autour d'un point, les angles font un tour complet : 360°." },
  triangle: { sum: 180, mot: null, sens: "Dans un triangle, les 3 angles font toujours 180° ensemble." },
  colles: { parts: true, mot: "adjacents", sens: "Adjacents : collés, avec un côté commun. Ensemble, ils font le grand angle." },
  opposes: { eq: true, mot: "opposés par le sommet", sens: "Opposés par le sommet : face à face, comme les 2 lames des ciseaux. Même mesure." },
  alternes: { eq: true, par: true, mot: "alternes-internes", sens: "Avec des parallèles, 2 angles en Z (alternes-internes) ont la même mesure." },
  corresp: { eq: true, par: true, mot: "correspondants", sens: "Avec des parallèles, 2 angles en F (correspondants) ont la même mesure." },
  bissectrice: { half: true, mot: null, sens: "La bissectrice coupe l'angle en 2 angles de même mesure." }
};

/* Le calcul exact : rel, les mesures connues (dans l'ordre), et pour la bissectrice : "moitie" (on connaît le tout) ou "double". */
export function solve(rel, known, how) {
  const R = REL[rel]; if (!R) throw new Error("relation inconnue : " + rel);
  if (R.sum) { const v = R.sum - known.reduce((s, k) => s + k, 0); return v > 0 ? v : null; }
  if (R.parts) return known.reduce((s, k) => s + k, 0);
  if (R.eq) return known[0];
  if (R.half) return how === "double" ? 2 * known[0] : known[0] / 2;
  return null;
}

/* Le nom d'un angle. a = {v (le sommet), a, b (un point sur chaque côté)}. mode "3" (3 lettres, par défaut) ou "1" (Â).
   Avec « 1 lettre », un sommet qui porte plusieurs angles de la figure garde les 3 lettres (sinon on ne sait pas lequel). */
export function angName(a, mode = "3", shared = new Set()) {
  if (a.n1) return a.n1; // un angle nommé comme le livre (â, b̂…)
  if (mode === "1" && !shared.has(a.v)) return a.v;
  return a.a + a.v + a.b;
}
export const hat = n => "^" + n + "^";
/* Les sommets qui portent plusieurs angles de la figure. */
export function sharedVertices(angles) {
  const c = {}; Object.values(angles).forEach(a => { c[a.v] = (c[a.v] || 0) + 1; });
  return new Set(Object.keys(c).filter(k => c[k] > 1));
}
const deg = v => String(v).replace(".", ",") + "°";
const list = xs => xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " et " + xs[xs.length - 1];

/* Les 3 lignes de la fiche de chantier, comme le prof.
   f = { rel, sait (ce que le plan montre, sans les mesures), angles: {id: {v,a,b,val}}, known: [ids], target: id, how, line, triangle }
   Les mesures connues du calcul sont toujours dites dans « Sur le plan ». */
export function redac(f, mode = "3") {
  const R = REL[f.rel], sh = sharedVertices(f.angles), N = id => hat(angName(f.angles[id], mode, sh)), V = id => deg(f.angles[id].val);
  const kv = list(f.known.map(id => `${N(id)} = ${V(id)}`));
  const t = f.target, tv = solve(f.rel, f.known.map(id => f.angles[id].val), f.how);
  const s = `On sait que ${f.sait ? f.sait + " et " : ""}${kv}.`;
  let o = null, d;
  if (R.sum) {
    const all = [...f.known, t];
    o = R.mot ? `${list(all.map(N))} sont ${R.mot}.` : `${all.map(N).join(" + ")} = ${deg(R.sum)}.`;
    d = `Donc ${N(t)} = ${deg(R.sum)} − ${f.known.map(V).join(" − ")} = ${deg(tv)}.`;
  } else if (R.parts) {
    o = `${N(t)} = ${f.known.map(N).join(" + ")}.`;
    d = `Donc ${N(t)} = ${f.known.map(V).join(" + ")} = ${deg(tv)}.`;
  } else if (R.eq) {
    o = `${N(t)} et ${N(f.known[0])} sont ${R.mot}.`;
    d = `Donc ${N(t)} = ${N(f.known[0])} = ${deg(tv)}.`;
  } else if (R.half) {
    const k = f.known[0];
    d = f.how === "double" ? `Donc ${N(t)} = 2 × ${N(k)} = 2 × ${V(k)} = ${deg(tv)}.` : `Donc ${N(t)} = ${N(k)} ÷ 2 = ${V(k)} ÷ 2 = ${deg(tv)}.`;
  }
  return { s, o, d, h: R.sens, v: tv };
}
