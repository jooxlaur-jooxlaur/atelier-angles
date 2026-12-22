// fabrique les 3 icônes du jeu (512, 192, 180) : node icone.js <dossier de sortie> <lexend.txt>
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
(async () => {
  const out = process.argv[2], lex = fs.readFileSync(process.argv[3], "utf8");
  const b = await chromium.launch({ executablePath: process.env.CHROME }), p = await b.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
  await p.setContent("<!doctype html><html><head>" + lex + "<style>html,body{margin:0;background:#0b0d1a}canvas{display:block}</style></head><body><canvas id=c width=512 height=512></canvas></body></html>");
  await p.evaluate(async () => { await document.fonts.load("900 200px Lexend"); await document.fonts.ready; });
  for (const [n, f] of [[512, "icone-180-512.png"], [192, "icone-180-192.png"], [180, "icone-180-apple.png"]]) {
    await p.setViewportSize({ width: n, height: n });
    await p.evaluate(n => {
      const c = document.getElementById("c"); c.width = c.height = n; c.style.width = c.style.height = n + "px"; const g = c.getContext("2d"), s = n / 512; g.setTransform(s, 0, 0, s, 0, 0);
      const bg = g.createLinearGradient(0, 0, 0, 512); bg.addColorStop(0, "#141833"); bg.addColorStop(1, "#0b0d1a"); g.fillStyle = bg; g.fillRect(0, 0, 512, 512);
      /* tout tient dans le rond du milieu (80 % : la zone sûre d'une icône que le téléphone découpe) */
      const cx = 256, cy = 324, R = 172; g.lineCap = "round"; g.lineJoin = "round";
      g.shadowColor = "#38e1ff"; g.shadowBlur = 26; g.strokeStyle = "#38e1ff"; g.lineWidth = 20; g.beginPath(); g.moveTo(cx - R, cy); g.lineTo(cx + R, cy); g.stroke();   // le rail : une ligne droite
      g.shadowColor = "#ffd23f"; g.shadowBlur = 22; g.strokeStyle = "#ffd23f"; g.lineWidth = 16; g.beginPath(); g.arc(cx, cy, R - 26, Math.PI, 0); g.stroke();   // le demi-tour : 180°
      g.shadowBlur = 0; g.fillStyle = "#ffffff"; g.beginPath(); g.arc(cx, cy, 15, 0, 7); g.fill();
      g.fillStyle = "#ffffff"; g.font = "900 100px Lexend, sans-serif"; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.shadowColor = "#0b0d1a"; g.shadowBlur = 12; g.fillText("180", cx, cy - 24);
    }, n);
    await p.locator("#c").screenshot({ path: path.join(out, f) });
  }
  await b.close(); console.log("icônes faites");
})();
