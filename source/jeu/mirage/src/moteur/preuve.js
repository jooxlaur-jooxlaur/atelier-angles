// La ligne de preuve d'une tour, rédigée comme le prof (corrections du prof, fxText de l'appli) :
// On sait que (la figure et les mesures connues) / le lien, sans mot-clé / Donc (le calcul).
// Jamais « Or ». Le sens des mots va dans une bulle (h), pas sur la copie.
// Notation : ^AOB^ = l'angle AOB (le chapeau est dessiné par l'affichage).
export const N = (C, id) => "^" + (C.sectors[id] ? C.sectors[id].name : compName(C, id)) + "^";
const compName = (C, id) => { const [v, from, len] = id.split(":"), V = C.verts[v], n = V.rays.length; return V.rays[+from].next + v + V.rays[(+from + +len) % n].next; };
const dg = x => (Math.round(x * 100) / 100).toString().replace(".", ",") + "°";
const roadName = (C, r) => C.roads[r].nm || lineName(C, r);
// une droite se nomme par 2 de ses points : (AB) ; une demi-droite [OA)
export function lineName(C, r) {
  const R = C.roads[r], ns = R.st.map(s => (s.v ? s.v.n : s.n));
  return R.kind === "ray" ? "[" + ns[0] + ns[ns.length - 1] + ")" : "(" + ns[0] + ns[ns.length - 1] + ")";
}
const et = arr => arr.length < 2 ? arr.join("") : arr.slice(0, -1).join(", ") + " et " + arr[arr.length - 1];

export function rediger(C, T, coup, val) {
  const n = id => N(C, id), v = id => dg(val[id]), kv = ids => et(ids.map(id => `${n(id)} = ${v(id)}`));
  const res = dg(coup.value), src = coup.src;
  const eqL = (tot) => [src.concat(T).map(n).join(" + ") + ` = ${tot}°.`, src.map(v).concat(n(T)).join(" + ") + ` = ${tot}°.`, `${n(T)} = ${tot}° − ${src.map(v).join(" − ")} = ${res}.`];
  const s = C.sectors[T], V = s.v;
  switch (coup.link) {
    case "opp": {
      const [a, b] = [s.a.road, s.b.road];
      return { s: `${roadName(C, a)} et ${roadName(C, b)} se coupent en ${V}, et ${kv(src)}.`, o: `${n(T)} et ${n(src[0])} sont opposés par le sommet.`, d: [`${n(T)} = ${n(src[0])} = ${res}.`], h: "Opposés par le sommet : face à face, ils ont la même mesure." };
    }
    case "line": {
      const road = coup.info.road, R = C.roads[road], ends = [], vt = R.st.findIndex(x => x.v && x.v.n === V);
      const pA = R.st[vt - 1], pB = R.st[vt + 1], nm = x => (x.v ? x.v.n : x.n);
      const plat = "^" + nm(pA) + V + nm(pB) + "^";
      const two = src.length === 1;
      const e = eqL(180);
      return { s: `${plat} = 180° car ${V} ∈ ${roadName(C, road)}, et ${kv(src)}.`, o: two ? `${n(src[0])} et ${n(T)} sont supplémentaires.` : `${plat} = ${src.concat(T).map(n).join(" + ")}.`, d: two ? e : e.slice(1), h: "Points alignés : angle plat, 180°. " + (two ? "Supplémentaires : leur somme fait 180°." : "Les angles collés dedans s'additionnent.") };
    }
    case "corner": {
      const r = coup.info.right, two = src.length === 1, e = eqL(90), W = "^" + r.name + "^";
      return { s: `${W} = 90° et ${kv(src)}.`, o: two ? `${n(src[0])} et ${n(T)} sont complémentaires.` : `${W} = ${src.concat(T).map(n).join(" + ")}.`, d: two ? e : e.slice(1), h: "Le petit carré code un angle droit : 90°. " + (two ? "Complémentaires : leur somme fait 90°." : "Les angles collés dedans s'additionnent.") };
    }
    case "corr": case "alt": {
      const z = coup.link === "alt", [p, q] = coup.par;
      return { s: `${roadName(C, p)} // ${roadName(C, q)} et ${kv(src)}.`, o: `${n(T)} et ${n(src[0])} sont ${z ? "alternes-internes" : "correspondants"}.`, d: [`${n(T)} = ${n(src[0])} = ${res}.`], h: `Droites parallèles : deux angles ${z ? "alternes-internes (en Z)" : "correspondants (en F)"} ont la même mesure.` };
    }
    case "half": {
      const b = coup.info.bis, W = n(b.whole.id), bn = roadName(C, b.road);
      if (coup.div) return { s: `${bn} est la bissectrice de ${W} et ${W} = ${v(src[0])}.`, o: null, d: [`${n(T)} = ${W} ÷ 2 = ${v(src[0])} ÷ 2 = ${res}.`], h: "La bissectrice coupe l'angle en deux angles de même mesure." };
      return { s: `${bn} est la bissectrice de ${W} et ${kv(src)}.`, o: null, d: [`${n(T)} = ${n(src[0])} = ${res}.`], h: "La bissectrice coupe l'angle en deux angles de même mesure." };
    }
    case "tri": {
      const tr = coup.info.tri, e = eqL(180);
      return { s: `Dans le triangle ${tr.name}, ${kv(src)}.`, o: e[0], d: e.slice(1), h: "Dans un triangle, les 3 angles font toujours 180° ensemble." };
    }
  }
  return null;
}
