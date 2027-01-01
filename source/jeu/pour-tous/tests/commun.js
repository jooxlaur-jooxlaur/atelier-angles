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
      if (api.zed && !api.zed()) T.forEach(t => { if (t.s.length > 1 /* (un point peut s'appeler Z) */ && /(^|[^A-ZÀ-Ý])Z([^A-ZÀ-Ý]|$)/.test(t.s) && !/^(LE Z( =| = ALTERNES-INTERNES|, LÀ-BAS| : ÉGAUX)?|FONT UN Z)$/.test(t.s) /* (un bouton éteint n'a plus de zone : son mot reste un mot de bouton) */ && !api.hits().some(h => t.x >= h.x - 1 && t.x + t.w <= h.x + h.w + 1 && t.y >= h.y - 1 && t.y + t.h <= h.y + h.h + 1)) o.push("le Z est cité sans être dessiné : " + t.s); });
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
    if (!h && /^(q[1-6]|t(pv|nom|dr|fab|rel|inv|cot|don|ali|tri|agu|mes|con|mot|sig|trg|iso|prt|abc|pvr|gar|vie|pag))$/.test(id)) for (let i = 0; i < 4 && !h; i++) { const pg = (await p.evaluate(() => api.hits())).find(h => h.id === "tpage"); if (!pg) break; await p.mouse.click(pg.x + pg.w / 2, pg.y + pg.h / 2); await p.waitForTimeout(90); h = (await p.evaluate(() => api.hits())).find(h => h.id === id); }   /* 0.28 : une étape du tableau peut être sur l'autre page : le robot tourne la page, comme le joueur */
    for (let i = 0; i < 12 && !h && !/^(.:)?quit$/.test(id); i++) { await p.waitForTimeout(100); h = (await p.evaluate(() => api.hits())).find(h => h.id === id); }   /* (0.26 : 4 robots à la fois ralentissent l'ordinateur : un bouton qui arrive avec une image de retard n'est pas un bouton absent ; au-delà de 1,2 s, il l'est) */
    if (!h && /^(.:)?quit$/.test(id)) {   /* 0.23 : « VILLE » (et « FIN » de la piste libre) sont dans le MENU : le robot y passe, comme le joueur */
      await tap("menu"); await p.waitForTimeout(80); const m = await p.evaluate(() => api.menu()); if (!m || !m.ids.includes("mn:ville")) throw new Error("le menu n'a pas de retour à la ville : " + JSON.stringify(m)); return tap("mn:ville"); }
    if (!h) throw new Error("pas de bouton " + id); await p.mouse.click(h.x + h.w / 2, h.y + h.h / 2);
    await p.evaluate(() => new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f)))); };   /* 0.27 : 2 images passent après chaque toucher. Sans cela, 2 touchers collés lisaient la place du 2e bouton sur l'image d'avant (menu, 568 couché : RETOUR puis REPRENDRE, 1 passage sur 2 ; personne ne touche aussi vite) */
  const has = async id => (await p.evaluate(() => api.hits())).some(h => h.id === id);
  const reste = async (champ, sec, nm) => { const a = (await st())[champ]; await wt(sec * 1000); await p.waitForTimeout(60); const b = (await st())[champ]; if (!a || a !== b) pbs.push(nm + " : la phrase n'attend pas le joueur (« " + a + " » est devenue « " + b + " » sans qu'il touche)"); };
  const planche = async (b, per = 6, rows = 2, w = 230) => {
    const files = fs.readdirSync(out).filter(f => /^\d\d-.*\.png$/.test(f) || f === "zz-bloque.png").sort(), k0 = per * rows;
    for (let i = 0, k = 1; i < files.length; i += k0, k++) {
      const html = "<body style='margin:0;background:#333;font:12px sans-serif;color:#fff'><div style='display:flex;flex-wrap:wrap;gap:4px;width:" + (per * (w + 4)) + "px'>" + files.slice(i, i + k0).map(f => "<div style='width:" + w + "px'><div>" + f.replace(".png", "") + "</div><img style='width:" + w + "px;display:block' src='" + f + "'></div>").join("") + "</div></body>";
      const q = await b.newPage({ viewport: { width: per * (w + 4), height: 600 } }); fs.writeFileSync(path.join(out, "planche.html"), html); await q.goto("file:///" + path.join(path.resolve(out), "planche.html").replace(/\\/g, "/")); await q.waitForTimeout(400); await q.screenshot({ path: path.join(out, "planche-" + k + ".png"), fullPage: true }); await q.close();
    }
  };
  /* 0.26 (la note de l'adulte : « la preuve des droites parallèles a été omise ») : dans une preuve montrée du doigt qui passe d'un croisement à l'autre,
     le joueur dit que les 2 rails sont parallèles : il en touche un. Le robot le fait comme lui (les phrases de la 1re fois, puis un rail rose ; au clavier si aucun point n'est libre).
     RL.plan : ce qu'il essaie aux prochaines fois, en se trompant exprès : « decouverte » (un autre rail, un angle, puis le bon), « trois » (3 refus : le jeu le dit), « clavier ». RL.fait : ce qui a été essayé. */
  const RL = { plan: [], fait: [] };
  const calme = async ps => { let s = await ps(), a0 = null; for (let i = 0; i < 40 && s && s.nodes && s.nodes.length; i++) { const a = [s.nodes[0].x, s.nodes[0].y, s.z]; if (a0 && Math.hypot(a[0] - a0[0], a[1] - a0[1]) < 0.4 && Math.abs(a[2] - a0[2]) < 0.002 && Math.abs((s.zt || s.z) - s.z) < 0.004) break; a0 = a; await p.waitForTimeout(60); s = await ps(); } return s; };   /* la vue ne bouge plus (ni glissement, ni zoom en cours) */
  const rails = async ps => {
    let s = await ps(); if (!s || !s.pv || !s.pv.rw) return s;
    const how = RL.plan.shift() || "", nm = "rails" + (how ? "-" + how : ""), neuf = !!s.wait, P1 = /^UN NOMBRE NE PASSE D'UN CROISEMENT À L'AUTRE QUE SI LES 2 RAILS SONT PARALLÈLES\.$/, P2 = /^DANS UNE PREUVE, ÇA SE DIT AUSSI\.$/;
    if (s.wait) { if (!P1.test(s.wait)) pbs.push(nm + " : la 1re phrase attendue n'est pas là (« " + s.wait + " »)"); if (how) await look(nm + "-pourquoi"); await wt(450); await tap("p:go"); await p.waitForTimeout(90); s = await ps(); if (!P2.test(s.wait || "")) pbs.push(nm + " : la 2e phrase attendue n'est pas là (« " + s.wait + " »)"); if (how) await look(nm + "-pourquoi-2"); await wt(450); await tap("p:go"); await p.waitForTimeout(90); s = await ps(); }
    if (await has("p:o0")) pbs.push(nm + " : les règles ne doivent pas être proposées avant que les rails parallèles soient dits");
    if (!s.msg && !(neuf ? /^TOUCHE UN DES 2 RAILS PARALLÈLES\.$/ : /^QU'EST-CE QUI REND CES 2 ANGLES ÉGAUX \? TOUCHE-LE\.$/).test(s.cap || "")) pbs.push(nm + " : la consigne des rails n'est pas la bonne (« " + s.cap + " »)");
    const clic = async q => { await p.mouse.click(q[0], q[1]); await p.waitForTimeout(70); return ps(); }, vu = (s, x, y) => { const v = s.view; return x > v[0] + 14 && x < v[0] + v[2] - 14 && y > v[1] + 14 && y < v[1] + v[3] - 14 && !(s.pan && x < v[0] + 70 && y > v[1] + v[3] - 116); },
      angle = s => { const a = s.pv.at[0], L = [s.nodes[a[0]].sec[a[1]], s.nodes[s.pv.n].sec[s.pv.k]].concat(...s.nodes.map(N => N.sec)), q = L.find(q => vu(s, q.lx, q.ly)); if (!q) { pbs.push(nm + " : aucun angle n'est à l'écran pendant l'étape des rails"); return [s.view[0] + s.view[2] / 2, s.view[1] + s.view[3] / 2]; } return [q.lx, q.ly]; };   /* (l'étiquette d'un angle qui se voit : celui qui a dit le nombre, sinon celui qu'on prouve, sinon un autre) */
    s = await calme(ps);   /* (la vue glisse entre les 2 croisements, et recule parfois : le robot attend qu'elle se pose, comme le joueur) */
    if (how === "decouverte" || how === "trois") {
      const m0 = s.pv.miss; await look(nm + "-question");
      if (s.pv.opk) { s = await clic(s.pv.opk); if (!/^CE RAIL COUPE LES 2 AUTRES\. LESQUELS SONT PARALLÈLES \?$/.test(s.msg || "")) pbs.push(nm + " : un autre rail touché : le refus attendu n'est pas dit (« " + s.msg + " »)"); await look(nm + "-autre-rail"); if (!(await has("p:aide"))) pbs.push(nm + " : après un refus, MONTRE-MOI doit être proposé"); }
      else s = await clic(angle(s));   // (aucun point libre sur un autre rail : un angle à la place)
      if (!s.pv || !s.pv.rw) { pbs.push(nm + " : un refus ne doit pas finir l'étape des rails"); return s; }
      s = await clic(angle(s)); if (!/^TU AS DÉJÀ L'ANGLE\. IL MANQUE CE QUI REND LES 2 ANGLES ÉGAUX\.$/.test(s.msg || "")) pbs.push(nm + " : un angle touché : le refus attendu n'est pas dit (« " + s.msg + " »)"); if (!s.pv.rh) pbs.push(nm + " : au 2e refus, les 2 rails doivent battre (l'aide)"); await look(nm + "-angle");
      if (neuf ? s.pv.miss !== m0 : s.pv.miss !== m0 + 2) pbs.push(nm + " : " + (neuf ? "la 1re fois, rien ne doit être compté" : "2 refus doivent être comptés") + " (" + m0 + " → " + s.pv.miss + ")");
      if (await has("p:o0")) pbs.push(nm + " : après 2 refus, toujours pas de règle à choisir");
      if (how === "trois") { s = await clic(angle(s)); if (!s.pv || s.pv.rw || !/^PAS GRAVE : IL FALLAIT DIRE QUE LES 2 RAILS ROSES SONT PARALLÈLES\. ET LA RÈGLE \?$/.test(s.msg || "")) pbs.push(nm + " : au 3e refus, le jeu doit le dire sans juger (« " + s.msg + " »)"); await look(nm + "-pas-grave"); if (!(await has("p:o0"))) pbs.push(nm + " : après, les règles doivent être proposées"); RL.fait.push(how); return s; }
    }
    if (how === "clavier" || !s.pv.rpk) { let ok = false; for (let i = 0; i < 14 && !ok; i++) { await p.keyboard.press(i % 5 === 4 ? "ArrowLeft" : "Tab"); await p.waitForTimeout(40); s = await ps(); ok = s.pv.rp.includes(s.pv.rc); } if (!ok) pbs.push(nm + " : au clavier, on n'arrive pas sur un rail parallèle"); if (how) await look(nm + "-curseur"); await p.keyboard.press("Enter"); await p.waitForTimeout(70); s = await ps(); }
    else s = await clic(s.pv.rpk);
    if (!s.pv || s.pv.rw) pbs.push(nm + " : un rail parallèle touché n'est pas accepté");
    else { if (!/^OUI : (LES 2 RAILS ROSES SONT PARALLÈLES|\([A-Z]{2}\) \/\/ \([A-Z]{2}\))\. ET LA RÈGLE \?$/.test(s.msg || "")) pbs.push(nm + " : après le rail, le jeu doit dire OUI et demander la règle (« " + s.msg + " »)"); if (!s.pv.rk) pbs.push(nm + " : les rails dits doivent rester soulignés"); if (!(await has("p:o0"))) pbs.push(nm + " : après le rail, les règles doivent être proposées"); if (how) await look(nm + "-oui"); }
    if (how) RL.fait.push(how); return s;
  };
  return { st, wt, look, until, tap, has, reste, planche, rails, calme, RL, count: () => n };
};
module.exports.TAILLES = { "414": [414, 896], "320": [320, 568], "896couche": [896, 414], "360": [360, 640], "1280": [1280, 720], "568couche": [568, 320], "393": [393, 695] };   // 393 : l'écran du téléphone de l'adulte (son journal du 20 décembre)
