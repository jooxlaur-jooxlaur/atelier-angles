/* Construit le proto en UN seul fichier hors ligne : ../../proto/tableau.html (publié par GitHub Pages, à part de l'appli).
   On écrit le code en petits fichiers (src/), esbuild les assemble avec JSXGraph, puis on les colle dans index.html. */
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url)), out = join(here, "..", "..", "proto");
const r = await build({ entryPoints: [join(here, "src", "main.js")], bundle: true, minify: true, format: "iife", target: "es2020", write: false, legalComments: "inline" });
const js = r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
/* la police Lexend (lisible pour les dys, la même que l'appli), dans le fichier : rien à télécharger, hors ligne.
   Elle vient de source/fonts/ (rempli par publier.sh / build_offline.py, comme pour l'appli) : même ordre que build_offline.py. */
const css = readFileSync(join(here, "..", "fonts.css"), "utf8"), urls = [];
let lex = null;
for (const m of css.matchAll(/\/\* ([a-z-]+) \*\/\s*(@font-face \{[\s\S]*?\})/g)) {
  if (m[1] !== "latin") continue; const url = m[2].match(/url\((https:[^)]+)\)/)[1]; if (!urls.includes(url)) urls.push(url);
  if (/font-family: 'Lexend'/.test(m[2])) lex = urls.indexOf(url);
}
const ff = join(here, "..", "fonts", lex + ".woff2");
if (lex === null || !existsSync(ff)) { console.error("Police Lexend absente : lance d'abord « cd source && python3 build_offline.py » (il la télécharge)."); process.exit(1); }
const font = `@font-face{font-family:'Lexend';font-style:normal;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,${readFileSync(ff).toString("base64")}) format('woff2')}`;
const html = readFileSync(join(here, "index.html"), "utf8").replace("/*FONTS*/", () => font).replace("<script>/*APP*/</script>", () => `<script>\n/* JSXGraph — https://jsxgraph.org — licence MIT (ou LGPL-3.0) — Copyright les auteurs de JSXGraph */\n${js}</script>`);
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "tableau.html"), html);
console.log("proto/tableau.html", (html.length / 1024).toFixed(0), "Ko");
/* le labo des gestes (source/labo-gestes.md) : une page à part, sans JSXGraph, même police */
const r2 = await build({ entryPoints: [join(here, "src", "labo.js")], bundle: true, minify: true, format: "iife", target: "es2020", write: false });
const labo = readFileSync(join(here, "labo.html"), "utf8").replace("/*FONTS*/", () => font).replace("<script>/*APP*/</script>", () => `<script>\n${r2.outputFiles[0].text.replace(/<\/script/gi, "<\\/script")}</script>`);
writeFileSync(join(out, "labo.html"), labo);
console.log("proto/labo.html", (labo.length / 1024).toFixed(0), "Ko");
