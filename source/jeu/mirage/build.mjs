// Construit MIRAGE TD en UN seul fichier hors ligne : ../mirage.html (fichier généré : ne pas le modifier à la main).
// Le code (src/) est assemblé par esbuild ; la police Lexend (lisible pour les dys) est rangée dans le fichier.
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
const here = path.dirname(new URL(import.meta.url).pathname);
const src = path.join(here, "../../fonts.css"), dir = path.join(here, "../../fonts"), ff = path.join(dir, "lexend-latin.woff2");
if (!fs.existsSync(ff)) {
  const css = fs.readFileSync(src, "utf8");
  const m = [...css.matchAll(/\/\* ([a-z-]+) \*\/\s*(@font-face \{[\s\S]*?\})/g)].find(x => x[1] === "latin" && /Lexend/.test(x[2]));
  const url = m[2].match(/url\((https:[^)]+)\)/)[1];
  fs.mkdirSync(dir, { recursive: true });
  execFileSync("curl", ["-s", "-o", ff, url]);
}
const font = `@font-face{font-family:'Lexend';font-style:normal;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(ff).toString("base64")}) format('woff2')}`;
const out = await build({ entryPoints: [path.join(here, "src/ui/main.js")], bundle: true, minify: true, format: "iife", write: false, target: "es2019", legalComments: "none" });
const js = out.outputFiles[0].text;
const html = fs.readFileSync(path.join(here, "src/page.html"), "utf8").replace("/*FONT*/", () => font).replace("/*JS*/", () => js.replace(/<\/script/gi, "<\\/script"));
fs.writeFileSync(path.join(here, "../mirage.html"), html);
console.log("mirage.html :", Math.round(html.length / 1024), "ko");
