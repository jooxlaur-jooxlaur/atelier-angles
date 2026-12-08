/* Figures de départ du proto. Coordonnées de la feuille (1 = un carreau). */
const T = ([x, y]) => ({ x: +(x / 40).toFixed(3), y: +((300 - y) / 40).toFixed(3) });
const pts = o => Object.entries(o).map(([n, c]) => ({ n, t: "f", ...T(c) }));
const segs = s => s.split(" ").map((pq, i) => ({ id: "l" + (i + 1), k: "seg", p: pq[0], q: pq[1] }));
export const FIGS = {
  /* la figure de l'utilisateur (capture du 8 décembre) : grand triangle ABC, petit quadrilatère EFHG et ses diagonales (I), triangle GHD */
  efhg: {
    P: [...pts({ A: [55, 235], B: [315, 220], C: [218, 42], E: [318, 70], F: [372, 68], G: [322, 118], H: [362, 120], D: [350, 190] }), { n: "I", t: "x", a: "l10", b: "l11" }],
    L: segs("AB BC CA EF FH HD DG GE GH EH FG"), mk: {}, all: true,
  },
  tri: {
    P: pts({ A: [70, 240], B: [330, 240], C: [150, 70] }), L: segs("AB BC CA"),
    mk: { "A|B|C": "a", "B|A|C": "b", "C|A|B": "c" }, all: false,
  },
  vide: { P: [], L: [], mk: {}, all: true },
};
