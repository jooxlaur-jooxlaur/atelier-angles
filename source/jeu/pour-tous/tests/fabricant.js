/* Le robot du fabricant de figures (pieces/geo.js), sans écran : node pour-tous/tests/fabricant.js [combien par famille]
   Pour chaque famille : il fabrique des figures, demande une énigme par cible, et vérifie avec le raisonneur que la réponse
   se trouve avec les seules mesures gardées, et qu'en enlevant n'importe laquelle elle ne se trouve plus (le minimum). */
const fs = require("fs"), path = require("path");
const GEO = new Function("rad", "deg", "clamp", "lerp", "TAU", fs.readFileSync(path.resolve(__dirname, "..", "pieces", "geo.js"), "utf8") + "\nreturn GEO;")(d => d * Math.PI / 180, r => r * 180 / Math.PI, (v, a, b) => Math.max(a, Math.min(b, v)), (a, b, t) => a + (b - a) * t, Math.PI * 2);   // les petits outils de pieces/tete.html
const N = +process.argv[2] || 300, rules = Array.isArray(GEO.RULES) ? GEO.RULES : Object.keys(GEO.RULES), pbs = [], bilan = [];
for (const fam of Object.keys(GEO.FAM)) {
  let fig = 0, enig = 0, faux = 0, trop = 0, err = 0;
  for (let i = 1; i <= N; i++) {
    try {
      const R = GEO.rng(i * 7919 + fam.length * 104729), c = GEO.FAM[fam](R, { decor: 0, trap: false }); if (!c) continue; fig++;
      for (const t of c.targets || []) {
        const P = GEO.puzzle(c.F, R, { rules, target: t, codes: c.codes, keepCodes: true, anyT: !!c.add, allow: c.total && !c.add ? [c.total] : [], giveAt: c.w === undefined ? null : [c.w] }); if (!P) continue; enig++;
        const m = Array.isArray(P.giv) ? P.giv : P.giv.m, cd = P.codes;
        if (!GEO.closure(c.F, { m, c: cd }, new Set(rules), t).has(t)) faux++;
        if (m.some((_, j) => GEO.closure(c.F, { m: m.filter((__, q) => q !== j), c: cd }, new Set(rules), t).has(t))) trop++;
      }
    } catch (e) { err++; if (err === 1) pbs.push(fam + " : erreur : " + String(e.message).slice(0, 160)); }
  }
  bilan.push(fam + " : " + fig + " figures, " + enig + " énigmes"); if (!enig && fam !== "melange") pbs.push(fam + " : aucune énigme fabriquée"); if (!enig && fam === "melange") bilan.push("  (le mélange demande les réglages d'un chapitre : pas testé ici, la v11 le teste dans tests/v11.js)"); if (faux) pbs.push(fam + " : " + faux + " énigmes sans réponse trouvable"); if (trop) pbs.push(fam + " : " + trop + " énigmes avec une mesure en trop");
}
console.log(bilan.join("\n")); console.log(pbs.length ? "FABRICANT : À REVOIR\n- " + pbs.join("\n- ") : "FABRICANT : TOUT VA BIEN"); process.exit(pbs.length ? 1 : 0);
