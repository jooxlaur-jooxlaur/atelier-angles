/* Construit le proto en UN seul fichier hors ligne : ../../proto/tableau.html (publié par GitHub Pages, à part de l'appli).
   On écrit le code en petits fichiers (src/), esbuild les assemble avec JSXGraph, puis on les colle dans index.html. */
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url)), out = join(here, "..", "..", "proto");
const r = await build({ entryPoints: [join(here, "src", "main.js")], bundle: true, minify: true, format: "iife", target: "es2020", write: false, legalComments: "inline" });
const js = r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const html = readFileSync(join(here, "index.html"), "utf8").replace("<script>/*APP*/</script>", () => `<script>\n/* JSXGraph — https://jsxgraph.org — licence MIT (ou LGPL-3.0) — Copyright les auteurs de JSXGraph */\n${js}</script>`);
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "tableau.html"), html);
console.log("proto/tableau.html", (html.length / 1024).toFixed(0), "Ko");
