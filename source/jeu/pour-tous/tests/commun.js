/* Les outils communs des robots (16 décembre 2026). Un robot de jeu fait : const T = require("./commun")({ p, out, VP, pbs, vite }).
   T.look(nom) prend une photo, jeu figé, et vérifie ce qui se mesure sur CHAQUE écran :
   - textes ≥ 16 px, dans l'écran, aucun sur un autre ni à moitié sous un bouton ; boutons ≥ 44 px, dans l'écran ;
   - LE GARDE-FOU (si le jeu l'a : pieces/garde.js) :
       · rien n'est dessiné avant d'avoir été présenté (used ⊆ known) ;
       · une seule chose nouvelle par moment (intros : jamais 2 au même moment) ;
       · chaque nombre d'angle est posé près du point de la figure qu'il mesure (anc : distance ≤ maxi).
   T.reste(champ, secondes, nom) : ne touche à rien pendant ce temps de jeu, puis vérifie que la phrase est toujours là
   (« les phrases apparaissent trop vite » : aucune ne doit partir toute seule).
   T.planche(navigateur, par ligne, lignes, largeur) : la planche de toutes les photos, à REGARDER soi-même. */
const fs = require("fs"), path = require("path");
module.exports = function ({ p, out, VP, pbs, vite, vitesse = 4 }) {
  let n = 0; fs.mkdirSync(out, { recursive: true });
  const st = () => p.evaluate(() => api.st());
  const wt = ms => p.waitForTimeout(vite ? Math.max(20, ms / vitesse) : ms);
  const look = async nm => {
    n++; await p.evaluate(() => { api.hold = true; }); await p.waitForTimeout(40); await p.screenshot({ path: `${out}/${String(n).padStart(2, "0")}-${nm}.png` });
    const r = await p.evaluate(([W, H]) => {
      const T = api.txt(), B = api.hits().filter(h => h.btn), o = [], s = api.st ? api.st() : {};
      T.forEach(t => { if (t.x < -1 || t.x + t.w > W + 1 || t.y < -1 || t.y + t.h > H + 1 || t.size < 15.9) o.push("texte hors écran ou trop petit : " + t.s + " (" + Math.round(t.size) + " px)"); });
      api.hits().forEach(h => { if (h.w < 44 || h.h < 44 || h.x < -1 || h.y < -1 || h.x + h.w > W + 1 || h.y + h.h > H + 1) o.push("bouton trop petit ou hors écran : " + h.id + " " + Math.round(h.w) + "×" + Math.round(h.h)); });
      const cut = (a, c) => Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x) > 4 && Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y) > 4;
      for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) if (cut(T[i], T[j])) o.push("l'un sur l'autre : " + T[i].s + " / " + T[j].s);
      T.forEach(t => B.forEach(h => { const inside = t.x >= h.x - 1 && t.x + t.w <= h.x + h.w + 1 && t.y >= h.y - 1 && t.y + t.h <= h.y + h.h + 1; if (!inside && cut(t, h)) o.push("l'un sur l'autre : " + t.s + " / bouton " + h.id); }));
      /* 0.24 (l'adulte : « quand tu parles du Z, montre-le ») : une phrase hors d'un bouton cite le Z, et aucun Z n'est dessiné : refusé */
      if (api.zed && !api.zed()) T.forEach(t => { if (t.s.length > 1 /* (un point peut s'appeler Z) */ && /(^|[^A-ZÀ-Ý])Z([^A-ZÀ-Ý]|$)/.test(t.s) && !/^(LE Z( =| = ALTERNES-INTERNES|, LÀ-BAS)?|FONT UN Z)$/.test(t.s) /* (un bouton éteint n'a plus de zone : son mot reste un mot de bouton) */ && !api.hits().some(h => t.x >= h.x - 1 && t.x + t.w <= h.x + h.w + 1 && t.y >= h.y - 1 && t.y + t.h <= h.y + h.h + 1)) o.push("le Z est cité sans être dessiné : " + t.s); });
      if (s.known) {
        s.used.filter(u => !s.known.includes(u)).forEach(u => o.push("garde-fou : « " + u + " » est à l'écran avant d'avoir été présenté"));
        const seen = {}; s.intros.forEach(i => { if (seen[i.ou]) o.push("garde-fou : 2 choses nouvelles au même moment (" + i.ou + " : " + seen[i.ou] + " et " + i.id + ")"); seen[i.ou] = i.id; });
        s.anc.forEach(a => { const d = Math.hypot(a.x - a.ax, a.y - a.ay); if (d > a.max + 0.5) o.push("garde-fou : le nombre « " + a.s + " » est à " + Math.round(d) + " px de son angle (maxi " + a.max + ")"); });
        /* 0.23 : 2 repères d'angle voisins (même sommet, un côté commun), de même style et de même rayon, se lisent comme UN seul angle : refusé */
        const A = api.arcs ? api.arcs() : [], near = (u, v) => { const d = Math.abs(((u - v) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI); return d < 0.03; };
        for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const a = A[i], c = A[j]; if (Math.hypot(a.x - c.x, a.y - c.y) < 3 && Math.abs(a.r - c.r) < 7 && a.st === c.st && (near(a.a1, c.a0) || near(c.a1, a.a0))) o.push("garde-fou : 2 repères d'angle voisins de même style au même sommet (on lit un seul angle)"); }
      }
      api.hold = false; return o; }, VP);
    [...new Set(r)].forEach(s => pbs.push(nm + " : " + s));
  };
  const until = async (f, why, ms = 30000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await st(); if (f(s)) return s; await p.waitForTimeout(30); } throw new Error("bloqué : " + why + " " + JSON.stringify(await st()).slice(0, 700)); };
  const tap = async id => { if (/^.:go$/.test(id)) { const f = await p.evaluate(() => (api.film ? api.film() : 0)); if (f > 0) await p.waitForTimeout(Math.ceil(f * 1000) + 140); }   /* 0.24 : une phrase qui a son geste (le film, le Z qui se trace) : SUITE n'arrive qu'après le geste ; le robot attend, comme le joueur */
    let h = (await p.evaluate(() => api.hits())).find(h => h.id === id);
    if (!h && /^(.:)?quit$/.test(id)) {   /* 0.23 : « VILLE » (et « FIN » de la piste libre) sont dans le MENU : le robot y passe, comme le joueur */
      await tap("menu"); await p.waitForTimeout(80); const m = await p.evaluate(() => api.menu()); if (!m || !m.ids.includes("mn:ville")) throw new Error("le menu n'a pas de retour à la ville : " + JSON.stringify(m)); return tap("mn:ville"); }
    if (!h) throw new Error("pas de bouton " + id); await p.mouse.click(h.x + h.w / 2, h.y + h.h / 2); };
  const has = async id => (await p.evaluate(() => api.hits())).some(h => h.id === id);
  const reste = async (champ, sec, nm) => { const a = (await st())[champ]; await wt(sec * 1000); await p.waitForTimeout(60); const b = (await st())[champ]; if (!a || a !== b) pbs.push(nm + " : la phrase n'attend pas le joueur (« " + a + " » est devenue « " + b + " » sans qu'il touche)"); };
  const planche = async (b, per = 6, rows = 2, w = 230) => {
    const files = fs.readdirSync(out).filter(f => /^\d\d-.*\.png$/.test(f) || f === "zz-bloque.png").sort(), k0 = per * rows;
    for (let i = 0, k = 1; i < files.length; i += k0, k++) {
      const html = "<body style='margin:0;background:#333;font:12px sans-serif;color:#fff'><div style='display:flex;flex-wrap:wrap;gap:4px;width:" + (per * (w + 4)) + "px'>" + files.slice(i, i + k0).map(f => "<div style='width:" + w + "px'><div>" + f.replace(".png", "") + "</div><img style='width:" + w + "px;display:block' src='" + f + "'></div>").join("") + "</div></body>";
      const q = await b.newPage({ viewport: { width: per * (w + 4), height: 600 } }); fs.writeFileSync(path.join(out, "planche.html"), html); await q.goto("file:///" + path.join(path.resolve(out), "planche.html").replace(/\\/g, "/")); await q.waitForTimeout(400); await q.screenshot({ path: path.join(out, "planche-" + k + ".png"), fullPage: true }); await q.close();
    }
  };
  return { st, wt, look, until, tap, has, reste, planche, count: () => n };
};
module.exports.TAILLES = { "414": [414, 896], "320": [320, 568], "896couche": [896, 414], "360": [360, 640], "1280": [1280, 720], "568couche": [568, 320], "393": [393, 695] };   // 393 : l'écran du téléphone de l'adulte (son journal du 20 décembre)
