/* La calculette de l'atelier : lit un calcul tapé (+ − × ÷ et parenthèses ; aussi - x * / :), exact.
   Rend { v } ou { err } (une phrase courte, jamais « faux »). Les ° sont ignorés. */
export function calcParse(src) {
  const s = String(src).replace(/°/g, "").replace(/[−–]/g, "-").replace(/[×x*]/gi, "*").replace(/[÷:/]/g, "/").replace(/,/g, ".").replace(/\s+/g, "");
  if (!s) return { err: "Tape un calcul." };
  if (!/^[\d.+\-*/()]+$/.test(s)) return { err: "Seulement des nombres et + − × ÷." };
  let i = 0;
  const peek = () => s[i], eat = c => (s[i] === c ? (i++, true) : false);
  function num() {
    if (eat("(")) { const v = expr(); if (!eat(")")) throw "Il manque une parenthèse."; return v; }
    if (eat("-")) return -num();
    const m = /^\d+(\.\d+)?/.exec(s.slice(i)); if (!m) throw "Il manque un nombre.";
    i += m[0].length; return parseFloat(m[0]);
  }
  function term() { let v = num(); for (;;) { if (eat("*")) v *= num(); else if (eat("/")) { const d = num(); if (d === 0) throw "On ne divise pas par 0."; v /= d; } else return v; } }
  function expr() { let v = term(); for (;;) { if (eat("+")) v += term(); else if (eat("-")) v -= term(); else return v; } }
  try {
    const v = expr(); if (i < s.length) return { err: peek() === ")" ? "Une parenthèse en trop." : "Il manque un nombre." };
    return { v: Math.round(v * 1e6) / 1e6 };
  } catch (e) { return { err: String(e) }; }
}
