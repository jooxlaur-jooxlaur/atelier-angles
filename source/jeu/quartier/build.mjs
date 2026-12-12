/* Construit « L'atelier du quartier » en UN seul fichier hors ligne : ../../../jeu/quartier.html (publié par GitHub Pages), et son guide de style : quartier-style.html.
   Le code est écrit en petits modules (src/), esbuild les assemble ; la police Lexend est reprise de ../atelier.html (déjà dans le dépôt, base64). */
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url)), out = join(here, "..", "..", "..", "jeu");
const lex = readFileSync(join(here, "..", "atelier.html"), "utf8").match(/<style id="lexend">[\s\S]*?<\/style>/);
if (!lex) { console.error("Police Lexend introuvable dans source/jeu/atelier.html."); process.exit(1); }
mkdirSync(out, { recursive: true });
/* 2 pages : le jeu, et le guide de style (étape 2 : les mêmes dessins, montrés à part). */
for (const [entry, tpl, file] of [["main.js", "index.html", "quartier.html"], ["style.js", "style.html", "quartier-style.html"]]) {
  const r = await build({ entryPoints: [join(here, "src", entry)], bundle: true, minify: true, format: "iife", target: "es2019", write: false, legalComments: "none" });
  const js = r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
  const html = readFileSync(join(here, tpl), "utf8").replace("<!--LEXEND-->", () => lex[0]).replace("<script>/*APP*/</script>", () => `<script>\n${js}</script>`);
  writeFileSync(join(out, file), html);
  console.log("jeu/" + file, (html.length / 1024).toFixed(0), "Ko (dont Lexend", (lex[0].length / 1024).toFixed(0), "Ko)");
}
