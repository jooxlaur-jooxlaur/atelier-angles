/* Construit la maquette en UN seul fichier : ../../maquette/index.html (publié par GitHub Pages, sans lien depuis les applis).
   Police Andika (SIL, licence OFL : faite pour les lecteurs débutants ; 0 non barré, a et g comme à l'école), mise dans le fichier ; téléchargée une fois dans fonts/ (non suivi par git). */
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url)), out = join(here, "..", "..", "maquette");
const FONTS = {
  "andika-400": ["Andika", "400", "https://fonts.gstatic.com/s/andika/v27/mem_Ya6iyW-LwqgwarYQ.woff2"],
  "andika-700": ["Andika", "700", "https://fonts.gstatic.com/s/andika/v27/mem8Ya6iyW-Lwqg40ZMFVZ0b.woff2"],
};
mkdirSync(join(here, "fonts"), { recursive: true });
let css = "";
for (const [k, [fam, w, url]] of Object.entries(FONTS)) {
  const f = join(here, "fonts", k + ".woff2");
  if (!existsSync(f)) { const r = await fetch(url); if (!r.ok) throw new Error("police " + k + " : " + r.status); writeFileSync(f, Buffer.from(await r.arrayBuffer())); }
  css += `@font-face{font-family:'${fam}';font-style:normal;font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${readFileSync(f).toString("base64")}) format('woff2')}\n`;
}
const r = await build({ entryPoints: [join(here, "src", "main.js")], bundle: true, minify: true, format: "iife", target: "es2020", write: false, legalComments: "inline" });
const js = r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const html = readFileSync(join(here, "index.html"), "utf8").replace("/*FONTS*/", () => css)
  .replace("<script>/*APP*/</script>", () => `<script>\n/* Motion — https://motion.dev — licence MIT */\n${js}</script>`);
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "index.html"), html);
console.log("maquette/index.html", (html.length / 1024).toFixed(0), "Ko");
/* Démonstration de la barre aimantée (9 décembre) : une page à part, sans bibliothèque. */
const bh = readFileSync(join(here, "barre.html"), "utf8").replace("/*FONTS*/", () => css);
writeFileSync(join(out, "barre.html"), bh);
console.log("maquette/barre.html", (bh.length / 1024).toFixed(0), "Ko");
