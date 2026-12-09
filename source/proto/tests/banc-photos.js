/* Le banc des vraies photos (étape 2 du 9 décembre) : les photos de l'utilisateur ne vont JAMAIS dans le dépôt (il est public).
   Elles restent sur l'ordinateur qui teste, dans un dossier à part, avec banc.json :
   [{ file, crop: [x0, y0, x1, y1] (le recadrage, sur l'image mise à 1500 px de large), letters: "ABC" (les lettres du livre), unsure: N (points
   cachés sur la photo : entourés, pas lus), lines: N (traits) }].
   Lancer : PHOTOS=/chemin/du/dossier NODE_PATH=$(npm root -g) node tests/banc-photos.js (depuis source/proto ; SHOT=dossier : les images annotées).
   Exigé : aucune lettre fausse ; toutes les lettres lisibles lues ; les traits. Sans PHOTOS : rien à faire (le test le dit). */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const DIR = process.env.PHOTOS, URL0 = process.env.URL || "file://" + path.resolve(__dirname, "../../../proto/tableau.html");
if (!DIR) { console.log("Pas de dossier PHOTOS : le banc des vraies photos ne se lance que sur l'ordinateur qui les a (jamais dans le dépôt)."); process.exit(0); }
const R = []; const ok = (c, m) => { R.push((c ? "OK   " : "ÉCHEC ") + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto(URL0); await p.waitForTimeout(300);
  for (const t of JSON.parse(fs.readFileSync(path.join(DIR, "banc.json"), "utf8"))) {
    const url = "data:image/jpeg;base64," + fs.readFileSync(path.join(DIR, t.file)).toString("base64");
    const r = await p.evaluate(async ({ url, cr, shot }) => {
      const im = new Image(); await new Promise(r => { im.onload = r; im.src = url; });
      /* comme l'appli : réduite à 1600 px, recadrée (1400 px au plus) */
      const sx = im.naturalWidth / 1500, k0 = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), w0 = (cr[2] - cr[0]) * sx, h0 = (cr[3] - cr[1]) * sx;
      const k = Math.min(1400 / Math.max(w0, h0), k0), c = document.createElement("canvas"); c.width = Math.round(w0 * k); c.height = Math.round(h0 * k);
      c.getContext("2d").drawImage(im, cr[0] * sx, cr[1] * sx, w0, h0, 0, 0, c.width, c.height);
      const t0 = performance.now(), f = __api.readFig(c, __api.detectSegs, __api.segsToFig), ms = performance.now() - t0;
      let img = null; if (shot) { const g = c.getContext("2d"); g.lineWidth = 3; g.strokeStyle = "rgba(30,80,220,.8)";
        for (const l of f.lines) { const a = f.pts[l.on[0]], z = f.pts[l.on[l.on.length - 1]]; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(z.x, z.y); g.stroke(); }
        g.font = "bold 26px sans-serif"; f.pts.filter(q => q.kind !== "hid").forEach(q => { g.fillStyle = "red"; g.fillRect(q.x - 5, q.y - 5, 10, 10); g.fillText(q.name || "?", q.x + 8, q.y - 8); }); img = c.toDataURL("image/jpeg", 0.75); }
      const vis = f.pts.filter(q => q.kind !== "hid");
      return { ms: Math.round(ms), img, names: vis.filter(q => q.name).map(q => q.name).sort().join(""), unsure: vis.filter(q => !q.name).length, lines: f.lines.length };
    }, { url, cr: t.crop, shot: !!process.env.SHOT });
    if (r.img) fs.writeFileSync(path.join(process.env.SHOT, "banc-" + t.file), Buffer.from(r.img.split(",")[1], "base64"));
    const bad = [...r.names].filter(c => !t.letters.includes(c));
    ok(!bad.length, `${t.file} : aucune lettre fausse (lu : ${r.names}${bad.length ? " ; fausses : " + bad.join("") : ""})`);
    ok(r.names === t.letters && r.unsure === (t.unsure || 0), `${t.file} : lettres lues ${r.names} (attendu ${t.letters}), ${r.unsure} entourée(s) (attendu ${t.unsure || 0})`);
    ok(r.lines === t.lines, `${t.file} : ${r.lines} traits (attendu ${t.lines}) ; ${r.ms} ms`);
  }
  console.log(R.join("\n")); console.log(`${R.filter(l => l.startsWith("OK")).length}/${R.length} OK`); await b.close();
})();
