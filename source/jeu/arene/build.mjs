// Construit l'essai 3D en UN seul fichier hors ligne : ../arene.html
// - three.js (MIT) et le code du jeu, assemblés par esbuild ;
// - les modèles KayKit Prototype Bits (CC0, Kay Lousberg) rangés dans le fichier (données en base64).
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
const here = path.dirname(new URL(import.meta.url).pathname);
const K = path.join(here, "assets/kaykit");
const names = fs.readdirSync(K).filter(f => f.endsWith(".gltf")).map(f => f.slice(0, -5));
const models = {};
for (const n of names) {
  const g = JSON.parse(fs.readFileSync(path.join(K, n + ".gltf"), "utf8"));
  for (const b of g.buffers) b.uri = "data:application/octet-stream;base64," + fs.readFileSync(path.join(K, b.uri)).toString("base64");
  for (const im of g.images || []) im.uri = "tex.png"; // une seule texture pour tout le pack
  models[n] = JSON.stringify(g);
}
const tex = "data:image/png;base64," + fs.readFileSync(path.join(K, "prototypebits_texture.png")).toString("base64");
fs.writeFileSync(path.join(here, "src/assets.gen.js"), `export const MODELS = ${JSON.stringify(models)};\nexport const TEX = ${JSON.stringify(tex)};\n`);
const out = await build({ entryPoints: [path.join(here, "src/main.js")], bundle: true, minify: true, format: "iife", write: false, target: "es2020", legalComments: "none" });
const js = out.outputFiles[0].text;
const html = fs.readFileSync(path.join(here, "src/page.html"), "utf8").replace("/*JS*/", () => js.replace(/<\/script/gi, "<\\/script"));
fs.writeFileSync(path.join(here, "../arene.html"), html);
console.log("arene.html :", Math.round(html.length / 1024), "ko,", names.length, "modèles");
