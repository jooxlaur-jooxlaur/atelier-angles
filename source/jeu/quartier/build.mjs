/* Construit « L'atelier du quartier » en UN seul fichier hors ligne : ../../../jeu/quartier.html (publié par GitHub Pages).
   Le code est écrit en petits modules (src/), esbuild les assemble ; la police Lexend est reprise de ../atelier.html (déjà dans le dépôt, base64). */
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url)), out = join(here, "..", "..", "..", "jeu");
const r = await build({ entryPoints: [join(here, "src", "main.js")], bundle: true, minify: true, format: "iife", target: "es2019", write: false, legalComments: "none" });
const js = r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const lex = readFileSync(join(here, "..", "atelier.html"), "utf8").match(/<style id="lexend">[\s\S]*?<\/style>/);
if (!lex) { console.error("Police Lexend introuvable dans source/jeu/atelier.html."); process.exit(1); }
const html = readFileSync(join(here, "index.html"), "utf8").replace("<!--LEXEND-->", () => lex[0]).replace("<script>/*APP*/</script>", () => `<script>\n${js}</script>`);
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "quartier.html"), html);
console.log("jeu/quartier.html", (html.length / 1024).toFixed(0), "Ko (dont Lexend", (lex[0].length / 1024).toFixed(0), "Ko)");
