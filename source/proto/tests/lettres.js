/* Lire la lettre du livre (étape 2 du 9 décembre) : le banc qui a choisi le lecteur, et qui le surveille.
   (depuis source/proto : NODE_PATH=$(npm root -g) node tests/lettres.js)
   1. Chaque capitale, dans 9 polices que le lecteur ne connaît pas (il dessine ses modèles avec d'autres : serif, sans-serif, Times, Arial…),
      droite, grasse, penchée ; à 3 tailles ; un peu tournée, floue, passée en JPEG (comme une photo d'écran) : lue juste, ou « pas sûr ».
      Exigé : jamais plus de 0,5 % de lettres fausses (une fausse lettre se mélange à celles du livre), et au moins 85 % de justes.
   2. Des fausses pages complètes (figure, croix ×, lettres, mesures, noms d'angles â, b̂ avec chapeau, codages |, ||) :
      les points du livre sont trouvés, avec leur lettre ; les croix sans lettre (codages) ne sont pas des points ; les bouts d'une droite
      qui traverse n'ont pas de point (seulement une poignée invisible) ; une mesure ou un nom d'angle n'est jamais pris pour une lettre de point.
   Les vraies photos de l'utilisateur ne sont pas dans le dépôt : le banc des vraies photos se lance à part (PHOTOS=dossier, voir tests/banc-photos.js). */
const { chromium } = require("playwright");
const path = require("path");
const URL0 = process.env.URL || "file://" + path.resolve(__dirname, "../../../proto/tableau.html");
const R = [], errs = [];
const ok = (c, m) => { R.push((c ? "OK   " : "ÉCHEC ") + m); if (!c) process.exitCode = 1; };

(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 800, height: 800 } });
  p.on("pageerror", e => errs.push(e.message));
  await p.goto(URL0); await p.waitForTimeout(300); if (process.env.SHOT) await p.evaluate(() => { window.__shot = 1; });

  /* 1. les lettres seules */
  const r1 = await p.evaluate(async () => {
    const FONTS = ["FreeSerif", "FreeSans", "Caladea", "Carlito", "Bitstream Charter", "Inter", "Courier 10 Pitch", "IPAGothic", "Loma"];
    const STY = ["", "bold ", "italic "], CAPS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", res = { ok: 0, uns: 0, bad: [], n: 0, per: {} };
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const c = document.createElement("canvas"); c.width = c.height = 120; const g = c.getContext("2d", { willReadFrequently: true });
    const im = new Image();
    for (const f of FONTS) for (const st of STY) for (const ch of CAPS) for (const sz of [22, 32, 46]) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.filter = "none"; g.fillStyle = "#f4f1e8"; g.fillRect(0, 0, 120, 120);
      g.translate(60, 60); g.rotate((rnd() - 0.5) * 8 * Math.PI / 180); g.filter = `blur(${(0.3 + rnd() * 0.5).toFixed(2)}px)`;
      g.fillStyle = "#2a2a2a"; g.font = `${st}${sz}px "${f}"`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 0, 0);
      g.setTransform(1, 0, 0, 1, 0, 0); g.filter = "none";
      /* comme une photo : JPEG */
      await new Promise(r => { im.onload = r; im.src = c.toDataURL("image/jpeg", 0.6); }); g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, 120, 120).data, on = (x, y) => d[(y * 120 + x) * 4] < 140;
      let x0 = 120, y0 = 120, x1 = -1, y1 = -1; for (let y = 0; y < 120; y++) for (let x = 0; x < 120; x++) if (on(x, y)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      res.n++; const k = f; res.per[k] = res.per[k] || [0, 0, 0];
      const r = __api.readGlyph(on, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
      if (ch === "O" || ch === "Q") (res.sym = res.sym || []).push(ch + r.sym.toFixed(2));
      if (r.ch === ch) { res.ok++; res.per[k][0]++; } else if (!r.ch) { res.uns++; res.per[k][1]++; } else { res.bad.push(`${ch}→${r.ch} (${st}${f} ${sz})`); res.per[k][2]++; }
    }
    return res;
  });
  const pct = v => (100 * v / r1.n).toFixed(1) + " %";
  ok(r1.bad.length <= 0.005 * r1.n, `lettres seules (${r1.n} : 9 polices inconnues × droite, grasse, penchée × 3 tailles, floues, JPEG) : fausses ${r1.bad.length} (${pct(r1.bad.length)}) ${r1.bad.slice(0, 40).join(", ")}`);
  ok(r1.ok >= 0.85 * r1.n, `lettres seules : justes ${pct(r1.ok)}, « pas sûr » ${pct(r1.uns)} (le point reste sans lettre, entouré)`);
  R.push("     par police (justes / pas sûr / fausses) : " + Object.entries(r1.per).map(([k, v]) => `${k} ${v.join("/")}`).join(" · "));

  if (process.env.SYM) console.log(r1.sym.sort().join(" "));
  if (process.env.PART === "1") { console.log(R.join("\n")); await b.close(); return; }
  /* 2. des fausses pages complètes */
  const pages = [
    /* les parallèles de l'utilisateur, redessinées : 2 droites parallèles, 2 sécantes, des croix × avec leur lettre, noms d'angles â, mesure, angle droit */
    (() => { /* les parallèles de l'utilisateur, redessinées : (AB) // (CD), 2 sécantes par P, croix × avec leur lettre, noms d'angles â, mesure */
      const yAB = x => 300 + x / 28, yCD = x => 560 + x / 28, P = [500, yAB(500)], E = [700, yCD(700)], Fp = [330, yCD(330)];
      const ext = (a, b, k0, k1) => [[a[0] + (a[0] - b[0]) * k0, a[1] + (a[1] - b[1]) * k0], [b[0] + (b[0] - a[0]) * k1, b[1] + (b[1] - a[1]) * k1]];
      const on = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      return { nm: "parallèles (croix × sur des droites)", font: "FreeSans", lines: [[[40, yAB(40)], [1160, yAB(1160)]], [[40, yCD(40)], [1160, yCD(1160)]], ext(P, E, 0.75, 0.75), ext(P, Fp, 0.95, 0.95)],
        cross: [[[180, yAB(180)], "A", [0, 40]], [[1000, yAB(1000)], "B", [0, 40]], [[160, yCD(160)], "C", [0, 40]], [[1060, yCD(1060)], "D", [0, 40]],
          [on(P, E, -0.45), "Q", [-30, 26]], [on(P, E, 1.45), "R", [-30, 26]], [on(P, Fp, -0.6), "S", [30, 20]], [on(P, Fp, 1.5), "T", [-30, 20]]],
        names: [["P", [0, -38], P], ["E", [28, -30], E], ["F", [-30, -30], Fp]], hats: [[[560, 280], "a"], [[440, 360], "b"], [[420, 520], "d"]], meas: [[[610, 350], "34°"]],
        want: { pts: "ABCDEFPQRST", lines: { line: 4 }, noEnds: true } };
    })(),
    /* un triangle à coins nommés, côtés codés (|, ||), mesures écrites, en serif penché (comme un livre en LaTeX) */
    { nm: "triangle codé (italique, codages | et ||)", font: "italic bold Caladea", lines: [[[200, 750], [1000, 760]], [[200, 750], [520, 160]], [[1000, 760], [520, 160]]],
      ticks: [[[600, 755], 1], [[360, 455], 2], [[760, 460], 2]], names: [["K", [-30, 34]], ["L", [30, 34]], ["M", [0, -40]]], meas: [[[300, 700], "45°"], [[520, 260], "70°"]],
      want: { pts: "KLM", lines: { seg: 3 } } },
    /* une demi-droite : un point nommé au départ, l'autre bout libre (pas de point au bout) */
    { nm: "angle formé de 2 demi-droites (bouts libres sans lettre)", font: "bold Carlito", lines: [[[300, 650], [1100, 650]], [[300, 650], [900, 150]]],
      cross: [[[800, 650], "X", [0, 42]], [[700, 316], "Y", [-36, -20]]], names: [["O", [-36, 20]]], meas: [[[420, 590], "40°"]],
      want: { pts: "OXY", lines: { ray: 2 } } },
  ];
  /* (rot : la page photographiée de biais, 10 décembre : tablette couchée, exercice 71, aucune lettre lue ; le lecteur redresse les lettres) */
  for (const pg of pages) for (const [sz, rot] of [[1, 0], [0.7, 0], [1, 8], [1, -12], [0.7, 8], [0.7, -6]]) {
    const r = await p.evaluate(async ({ pg, sz, rot }) => {
      const c = document.createElement("canvas"); c.width = 1200; c.height = 900; const g = c.getContext("2d");
      g.fillStyle = "#f6f4ee"; g.fillRect(0, 0, 1200, 900); g.strokeStyle = "#222"; g.lineWidth = 3; g.lineCap = "round";
      for (const [a, b] of pg.lines) { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
      const F = s => `${pg.font.replace(/[A-Z][\w ]+$/, "")}${Math.round(s * sz)}px "${pg.font.match(/[A-Z][\w ]+$/)[0]}"`;
      g.fillStyle = "#222"; g.textAlign = "center"; g.textBaseline = "middle";
      const cr = (x, y) => { g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 9, y - 9); g.lineTo(x + 9, y + 9); g.moveTo(x + 9, y - 9); g.lineTo(x - 9, y + 9); g.stroke(); };
      for (const [[x, y], L, [dx, dy]] of pg.cross || []) { cr(x, y); g.font = F(34); g.fillText(L, x + dx * Math.max(sz, 0.8), y + dy * Math.max(sz, 0.8)); }
      /* les sommets : croisements des traits */
      const X = (a, b) => { const [p1, p2] = a, [p3, p4] = b, d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]); if (Math.abs(d) < 1e-6) return null;
        const t = ((p1[0] - p3[0]) * (p3[1] - p4[1]) - (p1[1] - p3[1]) * (p3[0] - p4[0])) / d; return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])]; };
      const V = []; for (let i = 0; i < pg.lines.length; i++) for (let j = i + 1; j < pg.lines.length; j++) { const q = X(pg.lines[i], pg.lines[j]); if (q && q[0] > 0 && q[0] < 1200 && q[1] > 0 && q[1] < 900 && !V.some(v => Math.hypot(v[0] - q[0], v[1] - q[1]) < 10)) V.push(q); }
      /* chaque nom va au sommet le plus haut, puis de gauche à droite (l'ordre du tableau names) */
      const order = V.slice().sort((a, b) => a[1] - b[1] || a[0] - b[0]);
      const named = pg.names[0][2] ? pg.names.map(n => n[2]) : pg.nm.startsWith("triangle") ? [V.find(v => v[0] < 300), V.find(v => v[0] > 900), V.find(v => v[1] < 300)] : [V[0]];
      pg.names.forEach(([L, [dx, dy]], i) => { const v = named[i]; if (v) { g.font = F(34); g.fillText(L, v[0] + dx * sz, v[1] + dy * sz); } });
      for (const [[x, y], L] of pg.hats || []) { g.font = `italic ${Math.round(32 * sz)}px "FreeSerif"`; g.fillText(L, x, y); g.lineWidth = 2; g.beginPath(); g.moveTo(x - 8, y - 18 * sz - 4); g.lineTo(x, y - 18 * sz - 12); g.lineTo(x + 8, y - 18 * sz - 4); g.stroke(); }
      for (const [[x, y], t] of pg.meas || []) { g.font = F(32); g.fillText(t, x, y); }
      for (const [[x, y], n] of pg.ticks || []) { const L0 = pg.lines.find(([a, b]) => Math.abs((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1]) < 6);
        const u = [L0[1][0] - L0[0][0], L0[1][1] - L0[0][1]], l = Math.hypot(...u), ux = u[0] / l, uy = u[1] / l; g.lineWidth = 2.5;
        for (let j = 0; j < n; j++) { const cx = x + (j - (n - 1) / 2) * 7 * ux, cy = y + (j - (n - 1) / 2) * 7 * uy; g.beginPath(); g.moveTo(cx - 10 * uy, cy + 10 * ux); g.lineTo(cx + 10 * uy, cy - 10 * ux); g.stroke(); } }
      const im = new Image(); await new Promise(r => { im.onload = r; im.src = c.toDataURL("image/jpeg", 0.75); }); g.drawImage(im, 0, 0);
      let T = (x, y) => [x, y];
      if (rot) { const c2 = document.createElement("canvas"); c2.width = 1200; c2.height = 900; const g2 = c2.getContext("2d"), a = rot * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a);
        g2.fillStyle = "#f6f4ee"; g2.fillRect(0, 0, 1200, 900); g2.translate(600, 450); g2.rotate(a); g2.drawImage(c, -600, -450);
        T = (x, y) => [600 + cs * (x - 600) - sn * (y - 450), 450 + sn * (x - 600) + cs * (y - 450)];
        g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c2, 0, 0); }
      const segs = __api.detectSegs(c), f = __api.bookFig(segs, __api.segsToFig(segs, 1200), 1200);
      const kinds = {}; f.lines.forEach(l => { kinds[l.k] = (kinds[l.k] || 0) + 1; });
      /* chaque point lu est-il là où le livre a mis cette lettre ? (sa croix ou son sommet) */
      const where = {}; for (const [[x, y], L] of pg.cross || []) where[L] = T(x, y); pg.names.forEach(([L], i) => { if (named[i]) where[L] = T(...named[i]); });
      const misplaced = f.pts.filter(q => q.name && (!where[q.name] || Math.hypot(where[q.name][0] - q.x, where[q.name][1] - q.y) > 14)).map(q => q.name);
      const ends = pg.lines.flatMap(([a, b]) => [a, b]).filter(e => !V.some(v => Math.hypot(v[0] - e[0], v[1] - e[1]) < 20)).map(e => T(...e));
      let img = null; if (window.__shot) { g.lineWidth = 3; g.strokeStyle = "rgba(30,80,220,.7)"; for (const l of f.lines) { const a = f.pts[l.on[0]], b = f.pts[l.on[l.on.length - 1]]; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
        g.font = "bold 26px sans-serif"; f.pts.forEach(q => { g.fillStyle = "red"; g.fillRect(q.x - 5, q.y - 5, 10, 10); g.fillText(q.name || (q.unsure ? "?" : "·"), q.x + 8, q.y - 8); }); img = c.toDataURL("image/jpeg", 0.7); }
      /* (les poignées invisibles « hid » : bouts de droites et croisements sans lettre, jamais dessinés) */
      const vis = f.pts.filter(q => q.kind !== "hid");
      return { skew: f.read && f.read.skew, img, names: vis.map(q => q.name || (q.unsure ? "?" : "·")).sort().join(""), kinds, misplaced, atEnd: vis.filter(q => ends.some(e => Math.hypot(e[0] - q.x, e[1] - q.y) < 20)).length };
    }, { pg, sz, rot });
    const tag = `${pg.nm}, ${sz === 1 ? "grande" : "petite"} photo${rot ? `, penchée de ${rot}° (redressée de ${r.skew}°)` : ""}`;
    if (r.img && process.env.SHOT) require("fs").writeFileSync(path.join(process.env.SHOT, `lettres-${pages.indexOf(pg)}-${sz}-${rot}.jpg`), Buffer.from(r.img.split(",")[1], "base64"));
    const got = r.names.replace(/[?·]/g, ""), want = pg.want.pts;
    ok(r.misplaced.length === 0 && [...got].every(c => want.includes(c)), `${tag} : aucune lettre fausse ni mal placée (lu : ${r.names})`);
    /* petite photo ET penchée : les lettres font 17 px de haut, tournées ; on exige seulement de ne jamais se tromper (une lettre pas sûre = un rond à toucher) */
    if (!(sz < 1 && rot)) ok(r.names.length === want.length && got.length >= Math.floor(0.7 * want.length) && !/·/.test(r.names), `${tag} : tous les points du livre (${want}) sont là : ${got.length} lus (${r.names}), ${(r.names.match(/\?/g) || []).length} entourés « pas sûr » (70 % lus au moins)`);
    ok(Object.entries(pg.want.lines).every(([k, n]) => r.kinds[k] === n), `${tag} : les traits : ${JSON.stringify(r.kinds)} (attendu ${JSON.stringify(pg.want.lines)})`);
    ok(r.atEnd === 0 || !pg.want.noEnds, `${tag} : pas de point (croix ou rond) aux bouts des droites qui traversent (${r.atEnd})`);
  }
  console.log(R.join("\n")); console.log(errs.length ? "Erreurs : " + errs.join(" | ") : "Aucune erreur dans la page.");
  console.log(`${R.filter(l => l.startsWith("OK")).length}/${R.filter(l => /^(OK|ÉCHEC)/.test(l)).length} OK`);
  await b.close();
})();
