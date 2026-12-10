/* Étape E2 « photo + décalque » (depuis source/proto : NODE_PATH=$(npm root -g) node tests/e2.js ; URL=… pour la page en ligne).
   Une fausse photo de page de livre est fabriquée dans la page (jamais une vraie photo dans le dépôt) : un triangle EFG.
   À 414 et 320 px, avec de vrais gestes au doigt :
   - « Nouvel exercice » : la carte de départ propose la photo d'abord ;
   - 📷 → recadrer (« Toute la photo ») → la photo en fond ; le triangle décalqué en 10 touchers au plus, avec les lettres du livre
     (1re lettre choisie, les suivantes suivent : E → F → G) ;
   - les points tombent sur ceux de la photo ; le décalque est en bleu ; la photo ne prend pas le doigt (la feuille se déplace avec elle) ;
   - vie privée : la photo est dans IndexedDB, le stockage local ne garde que sa clé ;
   - tout « comme Safari » : IndexedDB refuse un Blob (la photo est rangée en octets) ;
   - Plus pâle, Enlever + ↶, rechargement, photo absente (message), ménage des photos oubliées, Annuler, Redresser une photo prise de biais. */
const { chromium, devices } = require("playwright");
/* 📷 : en haut, ou dans ⋯ sur téléphone (« La photo… », 10 décembre : la barre du haut a aussi « ? ») */
const phOpen = async p => { if (await p.locator("#phb").isVisible()) await p.locator("#phb").tap(); else { await p.locator("#menu").tap(); await p.waitForTimeout(120); await p.locator("#m-ph").tap(); } };
const phOn = async p => await p.locator("#phb").isVisible() || await p.evaluate(() => !document.querySelector("#m-ph").hidden);
const path = require("path");
const F = process.env.URL || "file://" + path.resolve(__dirname, "../../../proto/tableau.html");
const SHOT = process.env.SHOT || "";
const R = [], errs = [];
const ok = (c, m) => { R.push((c ? "OK   " : "ÉCHEC ") + m); if (!c) process.exitCode = 1; };

/* la fausse photo : une page blanche, des lignes de texte grises, un triangle EFG (sommets en pixels de la photo) */
const V = { E: [260, 700], F: [980, 640], G: [560, 200] };
const makePage = ({ V, skew }) => {
  const c = document.createElement("canvas"); c.width = 1200; c.height = 900; const g = c.getContext("2d");
  g.fillStyle = "#3a3a3a"; g.fillRect(0, 0, 1200, 900);
  /* skew : la page photographiée de biais (un quadrilatère), sinon la page remplit tout */
  const Q = skew ? [[180, 120], [1050, 60], [1120, 840], [120, 780]] : [[0, 0], [1200, 0], [1200, 900], [0, 900]];
  g.fillStyle = "#fbfaf4"; g.beginPath(); Q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
  if (!skew) { g.fillStyle = "#c9c9c9"; for (let y = 60; y < 160; y += 26) g.fillRect(60, y, 700 + (y % 3) * 60, 9);
    g.strokeStyle = "#222"; g.lineWidth = 5; g.beginPath(); g.moveTo(...V.E); g.lineTo(...V.F); g.lineTo(...V.G); g.closePath(); g.stroke();
    g.fillStyle = "#222"; g.font = "bold 44px serif"; g.fillText("E", V.E[0] - 50, V.E[1] + 30); g.fillText("F", V.F[0] + 18, V.F[1] + 30); g.fillText("G", V.G[0] - 12, V.G[1] - 22); }
  return new Promise(res => c.toBlob(b => { window.__trPick = b; res(Q); }, "image/jpeg", 0.9));
};

(async () => {
  const b = await chromium.launch();
  try {
  for (const [tag, dev] of [["414", devices["iPhone XR"]], ["320", { ...devices["iPhone SE"], viewport: { width: 320, height: 568 } }]]) {
    const ctx = await b.newContext({ ...dev, deviceScaleFactor: 1 });
    /* comme Safari (iPhone, 9 décembre : « Photo gardée pour cette séance seulement ») : IndexedDB refuse de ranger un Blob */
    await ctx.addInitScript(() => { const put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (v, k) { if (v instanceof Blob) throw new DOMException("Error preparing Blob/File data to be stored in object store", "UnknownError"); return put.call(this, v, k); }; });
    const p = await ctx.newPage();
    p.on("pageerror", e => errs.push(tag + " " + e.message)); p.on("console", m => { if (m.type() === "error") errs.push(tag + " " + m.text()); });
    await p.goto(F); await p.waitForTimeout(500);
    const cdp = await ctx.newCDPSession(p);
    const T = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: i })) });
    let taps = 0;
    const tap = async q => { taps++; await T("touchStart", [q]); await T("touchEnd", []); await p.waitForTimeout(140); };
    const btn = async sel => { taps++; await p.locator(sel).first().tap(); await p.waitForTimeout(160); };
    const drag = async (a, z, n = 12) => { await T("touchStart", [a]); for (let i = 1; i <= n; i++) { await T("touchMove", [{ x: a.x + (z.x - a.x) * i / n, y: a.y + (z.y - a.y) * i / n }]); await p.waitForTimeout(16); } await T("touchEnd", []); await p.waitForTimeout(220); };
    const hint = async () => (await p.locator("#hint").textContent()).trim();
    /* un pixel de la photo → l'écran (la photo est posée sur la feuille : F.ph = coin bas gauche, largeur, hauteur) */
    const onScr = ([px, py], iw = 1200, ih = 900) => p.evaluate(([px, py, iw, ih]) => { const ph = __api.F.ph, r0 = document.querySelector("#board").getBoundingClientRect();
      const s = __api.scr(ph.x + px / iw * ph.w, ph.y + ph.h - py / ih * ph.h); return { x: s.x + r0.left, y: s.y + r0.top }; }, [px, py, iw, ih]);
    const S = n => p.evaluate(n => { const q = window.__proto.last.sc.pts.find(x => x.n === n), r0 = document.querySelector("#board").getBoundingClientRect(); return q && { x: q.x + r0.left, y: q.y + r0.top }; }, n);
    const shot = async n => { if (SHOT) await p.screenshot({ path: `${SHOT}/e2-${tag}-${n}.png` }); };

    /* 1. Nouvel exercice : la carte de départ, la photo d'abord */
    await p.locator("#menu").tap(); await p.waitForTimeout(100);
    const m0 = await p.$$eval("#menu-list button:not([hidden])", bs => bs.map(b => b.textContent.trim()));
    ok(/Prendre la photo/.test(m0[0]) && /galerie/.test(m0[1]) && /Nouvel exercice/.test(m0[2]), `${tag} px : le menu ⋯ commence par « 📷 Prendre la photo », « 🖼️ Photo de la galerie », puis « Nouvel exercice » (${m0.join(" | ")})`);
    await p.locator('[data-fig="vide"]').tap(); await p.waitForTimeout(200);
    const st = await p.evaluate(() => { const c = document.querySelector("#start"), r = c.getBoundingClientRect(), bs = [...c.querySelectorAll("button")].map(b => b.getBoundingClientRect());
      return { vis: !c.hidden && r.width > 0, first: c.querySelector("button").textContent, second: c.querySelectorAll("button")[1].textContent, minH: Math.min(...bs.map(b => b.height)), inside: r.left >= 0 && r.right <= innerWidth }; });
    ok(st.vis && /📷 Prendre la photo/.test(st.first) && /Photo déjà prise/.test(st.second) && st.minH >= 48 && st.inside, `${tag} px : feuille vide : une carte « 📷 Prendre la photo » / « 🖼️ Photo déjà prise » au milieu, boutons de ${Math.round(st.minH)} px (${JSON.stringify(st)})`);
    /* le vrai choix de fichier (sans fausse photo) : « Prendre la photo » ouvre l'appareil photo (capture), « déjà prise » la galerie
       (retour du 8 décembre : sur Android 14, sans capture, seule la galerie s'ouvrait) */
    for (const [w, cap] of [["gal", null], ["cam", "environment"]]) {
      const [fc] = await Promise.all([p.waitForEvent("filechooser", { timeout: 5000 }), p.locator(`#start [data-photo="${w}"]`).tap()]);
      const c = await fc.element().getAttribute("capture"), acc = await fc.element().getAttribute("accept");
      ok(c === cap && acc === "image/*", `${tag} px : « ${w === "cam" ? "Prendre la photo" : "Photo déjà prise"} » : ${cap ? "l'appareil photo s'ouvre (capture=environment)" : "la galerie (pas de capture)"} (${c}, ${acc})`);
      if (w === "gal") { await fc.setFiles([]); await p.waitForTimeout(200); ok(/Pas de photo/.test(await hint()) && await p.locator("#start").isVisible(), `${tag} px : rien choisi : la carte reste (« ${await hint()} »)`); }
      else { const b64 = await p.evaluate(() => { const c = document.createElement("canvas"); c.width = 400; c.height = 300; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 400, 300); g.strokeRect(50, 50, 300, 200); return c.toDataURL("image/jpeg").split(",")[1]; });
        await fc.setFiles({ name: "page.jpg", mimeType: "image/jpeg", buffer: Buffer.from(b64, "base64") }); await p.waitForSelector(".ph-crop", { timeout: 5000 }).catch(() => {});
        ok(await p.locator(".ph-crop").isVisible(), `${tag} px : la photo prise arrive dans « recadrer »`); await p.locator('.ph-crop [data-ph="no"]').tap(); await p.waitForTimeout(150); }
    }
    await shot("1-depart");
    /* « Dessiner sans photo » : la carte s'en va, on dessine */
    await p.locator("#start-draw").tap(); await p.waitForTimeout(120);
    ok(await p.locator("#start").isHidden() && await p.evaluate(() => document.querySelector('#bar [data-tool="seg"]').getAttribute("aria-pressed")) === "true", `${tag} px : « Dessiner sans photo » : la carte s'en va, l'outil Segment est prêt`);
    await p.locator("#menu").tap(); await p.locator('[data-fig="vide"]').tap(); await p.waitForTimeout(200);

    /* 2. Annuler le recadrage : rien ne change, et la consigne dit comment réessayer */
    await p.evaluate(makePage, { V }); await p.locator("#start [data-photo=cam]").tap(); await p.waitForSelector(".ph-crop"); await p.waitForTimeout(250);
    await p.locator('.ph-crop [data-ph="no"]').tap(); await p.waitForTimeout(150);
    ok(!(await p.evaluate(() => !!__api.F.ph)) && /réessayer/.test(await hint()) && await p.locator("#start").isVisible(), `${tag} px : recadrage annulé : pas de photo, la carte reste, la consigne dit comment réessayer (« ${await hint()} »)`);

    /* 3. la photo, puis le décalque du triangle EFG : 10 touchers au plus */
    taps = 0; await p.evaluate(makePage, { V });
    await btn("#start [data-photo=cam]"); await p.waitForSelector(".ph-crop"); await p.waitForTimeout(250);
    const cr = await p.evaluate(() => { const ks = [...document.querySelectorAll(".ph-k")].map(k => k.getBoundingClientRect()), bs = [...document.querySelectorAll(".ph-row button")].map(b => b.getBoundingClientRect());
      return { k: ks.length, kmin: Math.min(...ks.map(k => k.width)), bmin: Math.min(...bs.map(b => b.height)), fit: bs.every(b => b.right <= innerWidth && b.bottom <= innerHeight) }; });
    ok(cr.k === 4 && cr.kmin >= 44 && cr.bmin >= 44 && cr.fit, `${tag} px : recadrer : 4 ronds de ${cr.kmin} px, boutons de ${Math.round(cr.bmin)} px, tout dans l'écran`);
    await shot("2-recadrer");
    await btn('.ph-crop [data-ph="all"]'); await p.waitForTimeout(500);
    const ph = await p.evaluate(() => ({ ph: __api.F.ph, img: (document.querySelector("#board image") || {}).getAttribute && document.querySelector("#board image").getAttribute("href") || (document.querySelector("#board image") || { getAttributeNS: () => "" }).getAttributeNS("http://www.w3.org/1999/xlink", "href"), tool: document.querySelector('[data-tool][aria-pressed="true"]').dataset.tool }));
    ok(ph.ph && /^ph-/.test(ph.ph.k) && /^blob:/.test(ph.img || "") && Math.abs(ph.ph.h / ph.ph.w - 0.75) < 0.01, `${tag} px : la photo est en fond de la feuille (image ${String(ph.img).slice(0, 10)}…, clé ${ph.ph && ph.ph.k}, ${ph.ph && ph.ph.w.toFixed(1)} × ${ph.ph && ph.ph.h.toFixed(1)})`);
    const lay = await p.evaluate(() => { const B = __proto.board, g = B.objectsList.find(o => o.elType === "grid"), im = B.objectsList.find(o => o.elType === "image");
      return !!(g && im && (g.rendNode.compareDocumentPosition(im.rendNode) & Node.DOCUMENT_POSITION_FOLLOWING)); });
    ok(lay, `${tag} px : la photo est dessinée par-dessus le quadrillage (pas de carreaux sur la page du livre)`);
    /* l'appli repère les traits elle-même (E2 bis) ; ↶ les enlève (la photo reste), puis Segment : on décalque à la main */
    const hd = await hint(), fd = await p.evaluate(() => ({ P: __api.F.P.length, L: __api.F.L.length }));
    ok(/3 traits repassés/.test(hd) && /Annuler/.test(hd) && !/[↶↷]/.test(hd) && fd.P === 3 && fd.L === 3 && ph.tool === "name", `${tag} px : les 3 traits de la photo sont repérés et repassés tout seuls (« ${hd.replace(/\n/g, " ")} »)`);
    ok(/Un trait qui manque/.test(await p.locator('#hint [data-act="miss"]').textContent().catch(() => "")), `${tag} px : la consigne propose « + Un trait qui manque » (pas « tout effacer »)`);
    await btn("#undo"); await p.waitForTimeout(150);
    const t0 = await p.evaluate(() => ({ P: __api.F.P.length, ph: !!__api.F.ph }));
    ok(t0.P === 0 && t0.ph, `${tag} px : ↶ : le repassage s'en va, la photo reste`);
    const h0 = await hint();
    ok(await p.evaluate(() => document.querySelector('[data-tool][aria-pressed="true"]')?.dataset.tool) === "seg" && /Les remettre/.test(h0) && !/[↶↷]/.test(h0) && /Décalque/.test(h0), `${tag} px : la photo seule : l'outil Segment est prêt, la consigne dit comment remettre (« ${h0.replace(/\n/g, " ")} »)`);
    await shot("3-photo");
    const sE = await onScr(V.E), sF = await onScr(V.F), sG = await onScr(V.G);
    await tap(sE);
    ok(/Autre lettre/.test(await p.locator('#hint .act').textContent().catch(() => "")), `${tag} px : 1er point posé : « Autre lettre » propose la lettre du livre`);
    await btn("#hint .act"); await p.waitForTimeout(420); await btn('#ren-chips button:text-is("E")');
    const h1 = await hint();
    ok(/maintenant E/.test(h1) && /d'après : F/.test(h1) && /2e point/.test(h1), `${tag} px : la lettre E choisie, le point d'après sera F (« ${h1} »)`);
    await tap(sF); await tap(sF); await tap(sG); await tap(sG); await tap(sE);
    const fig = await p.evaluate(() => ({ P: __api.F.P.map(q => q.n + q.t).join(" "), L: __api.F.L.map(l => l.k + l.p + l.q).join(" ") }));
    ok(fig.P === "Ef Ff Gf" && fig.L === "segEF segFG segGE", `${tag} px : le triangle EFG décalqué, avec les lettres du livre (${fig.P} ; ${fig.L})`);
    ok(taps <= 11, `${tag} px : à la main, de la feuille vide au triangle EFG : ${taps} touchers (11 au plus, dont ↶)`);
    let far = 0; for (const [n, s] of [["E", sE], ["F", sF], ["G", sG]]) { const q = await S(n); far = Math.max(far, q ? Math.hypot(q.x - s.x, q.y - s.y) : Infinity); }
    ok(far < 2, `${tag} px : chaque point est sur le sommet de la photo (écart ${far.toFixed(2)} px)`);
    const sum = await p.evaluate(() => { const at = __proto.last.at.filter(a => "EFG".includes(a.v) && a.span < 180); return at.reduce((s, a) => s + a.val, 0); });
    ok(sum === 180, `${tag} px : ses 3 angles : ${sum}° en tout`);
    const col = await p.evaluate(() => [...document.querySelectorAll("#board line, #board path")].map(e => e.getAttribute("stroke")).filter(Boolean));
    ok(col.includes("#1d4fd8"), `${tag} px : sur une photo, le décalque est en bleu (on voit ce qui est déjà repassé)`);
    await shot("4-decalque");

    /* 4. la photo ne prend pas le doigt : glisser dessus déplace la feuille, photo et figure ensemble */
    await p.locator('#bar [data-tool="move"]').tap(); await p.waitForTimeout(100);
    const mid = await onScr([760, 420]), e0 = await S("E"), ph0 = JSON.stringify(await p.evaluate(() => __api.F.ph));
    await drag(mid, { x: mid.x - 30, y: mid.y + 40 });
    const e1 = await S("E"), sE2 = await onScr(V.E);
    ok(Math.abs(e1.x - e0.x + 30) < 3 && Math.abs(e1.y - e0.y - 40) < 3 && Math.hypot(e1.x - sE2.x, e1.y - sE2.y) < 2 && JSON.stringify(await p.evaluate(() => __api.F.ph)) === ph0,
      `${tag} px : glisser sur la photo déplace la feuille : la photo et la figure bougent ensemble (E a bougé de ${Math.round(e1.x - e0.x)}, ${Math.round(e1.y - e0.y)})`);

    /* 5. vie privée : la photo est rangée dans IndexedDB ; le stockage local n'a que sa clé */
    const pv = await p.evaluate(async k => { const ls = localStorage.getItem("proto-tableau-v1") || "";
      const blob = await new Promise(res => { const r = indexedDB.open("tableau", 1); r.onsuccess = () => { const t = r.result.transaction("photos").objectStore("photos").get(k); t.onsuccess = () => res(t.result); }; });
      return { len: ls.length, key: ls.includes(k), data: /data:|base64/.test(ls), blob: blob ? blob.size || (blob.d && blob.d.byteLength) || 0 : 0, bytes: !!(blob && blob.d instanceof ArrayBuffer) }; }, (await p.evaluate(() => __api.F.ph.k)));
    ok(pv.key && !pv.data && pv.len < 3000 && pv.blob > 10000 && pv.bytes, `${tag} px : vie privée : la photo (${Math.round(pv.blob / 1024)} Ko, rangée en octets : Safari les accepte toujours) est dans IndexedDB, le stockage local ne garde que sa clé (${pv.len} caractères)`);

    /* 6. Plus pâle, Enlever + ↶ */
    ok(await phOn(p), `${tag} px : avec une photo, un bouton 📷 (en haut, ou dans ⋯ sur téléphone)`);
    await phOpen(p); await p.waitForTimeout(80);
    const m1 = await p.$$eval("#ph-list button:not([hidden])", bs => bs.map(b => b.textContent.trim()));
    ok(m1.some(t => /Cacher la photo/.test(t)) && m1.some(t => /Photo plus pâle/.test(t)) && m1.some(t => /Repérer les traits/.test(t)) && m1.some(t => /Enlever la photo/.test(t)), `${tag} px : 📷 propose ${m1.join(" | ")}`);
    await p.locator("#m-pale").tap(); await p.waitForTimeout(150);
    const op = await p.evaluate(() => ({ o: __api.F.ph.o, a: document.querySelector("#board image").getAttribute("opacity") || getComputedStyle(document.querySelector("#board image")).opacity }));
    ok(op.o < 1 && Math.abs(+op.a - op.o) < 0.01, `${tag} px : « Photo plus pâle » : la photo à ${op.a}`);
    await phOpen(p); await p.locator("#m-unph").tap(); await p.waitForTimeout(150);
    const gone = await p.evaluate(() => ({ ph: !!__api.F.ph, img: !!document.querySelector("#board image"), P: __api.F.P.length }));
    ok(!gone.ph && !gone.img && gone.P === 3 && /Remettre/.test(await hint()), `${tag} px : « Enlever la photo » : la photo s'en va, la figure reste ; 📷 → Remettre la photo (« ${await hint()} »)`);
    await p.locator("#undo").tap(); await p.waitForTimeout(300);
    ok(await p.evaluate(() => !!__api.F.ph && !!document.querySelector("#board image")), `${tag} px : ↶ remet la photo`);
    ok(await phOn(p), `${tag} px : … et le bouton 📷`);

    /* 7. rechargement : la photo revient, la vue la montre */
    await p.reload(); await p.waitForTimeout(800);
    const rl = await p.evaluate(() => { const im = document.querySelector("#board image"), r = im && im.getBoundingClientRect(); return { im: !!im, w: r ? r.width : 0, in: r ? r.left > -5 && r.right < innerWidth + 5 : false, P: __api.F.P.length }; });
    ok(rl.im && rl.w > 150 && rl.in && rl.P === 3, `${tag} px : après rechargement : la photo et la figure sont là, la photo dans l'écran (${Math.round(rl.w)} px de large)`);

    /* 8. le ménage : une photo oubliée (plus rien ne parle d'elle) est effacée au chargement ; celle de la figure reste */
    await p.evaluate(() => new Promise(res => { const r = indexedDB.open("tableau", 1); r.onsuccess = () => { const t = r.result.transaction("photos", "readwrite"); t.objectStore("photos").put({ t: "image/jpeg", d: new ArrayBuffer(4) }, "ph-1-oubli"); t.oncomplete = res; }; }));
    await p.reload(); await p.waitForTimeout(800);
    const keys = await p.evaluate(() => new Promise(res => { const r = indexedDB.open("tableau", 1); r.onsuccess = () => { const t = r.result.transaction("photos").objectStore("photos").getAllKeys(); t.onsuccess = () => res(t.result); }; }));
    const k0 = await p.evaluate(() => __api.F.ph.k);
    ok(!keys.includes("ph-1-oubli") && keys.includes(k0), `${tag} px : ménage au chargement : la photo oubliée est effacée, celle de la figure reste (${keys.join(", ")})`);

    /* 9. photo absente (effacée, ou figure venue d'ailleurs) : un message, la figure reste */
    await p.evaluate(k => new Promise(res => { const r = indexedDB.open("tableau", 1); r.onsuccess = () => { const t = r.result.transaction("photos", "readwrite"); t.objectStore("photos").delete(k); t.oncomplete = res; }; }), k0);
    await p.reload(); await p.waitForTimeout(800);
    const h9 = await hint();
    ok(/pas sur cet appareil/.test(h9) && await p.evaluate(() => __api.F.P.length) === 3 && !(await p.evaluate(() => !!document.querySelector("#board image"))), `${tag} px : photo absente : la figure est là et la consigne le dit (« ${h9.replace(/\n/g, " ")} »)`);

    /* 10. une page photographiée de biais : les 4 ronds sur ses coins, « Redresser » : un rectangle aux bonnes proportions */
    await p.locator("#menu").tap(); await p.locator('[data-fig="vide"]').tap(); await p.waitForTimeout(150);
    const Q = await p.evaluate(makePage, { V, skew: true });
    await p.locator("#start [data-photo=cam]").tap(); await p.waitForSelector(".ph-crop"); await p.waitForTimeout(300);
    const toS = await p.evaluate(Q => { const r = document.querySelector(".ph-box img").getBoundingClientRect(), k = r.width / 1200; return Q.map(([x, y]) => ({ x: r.left + x * k, y: r.top + y * k })); }, Q);
    const ks = await p.$$eval(".ph-k", hs => hs.map(h => { const r = h.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }));
    for (let i = 0; i < 4; i++) await drag(ks[i], toS[i], 8);
    await p.locator('.ph-crop [data-ph="ok"]').tap(); await p.waitForTimeout(800);
    const rp = await p.evaluate(() => __api.F.ph && __api.F.ph.h / __api.F.ph.w);
    const want = ((Math.hypot(870, 60) + Math.hypot(1000, 60)) / 2) ? ((Math.hypot(60, 660) + Math.hypot(70, 780)) / 2) / ((Math.hypot(870, 60) + Math.hypot(1000, 60)) / 2) : 0;
    ok(rp && Math.abs(rp - want) < 0.03, `${tag} px : page prise de biais, redressée : proportions ${rp && rp.toFixed(3)} (attendu ${want.toFixed(3)})`);
    const px = await p.evaluate(() => { const im = document.querySelector("#board image"), r = im.getBoundingClientRect(); return { w: r.width, h: r.height }; });
    ok(px.w > 100, `${tag} px : la photo redressée est en fond (${Math.round(px.w)} × ${Math.round(px.h)} px)`);
    await ctx.close();
  }
  } catch (e) { ok(false, "le test s'est arrêté : " + e.message.split("\n")[0]); }
  await b.close();
  console.log(R.join("\n")); console.log(errs.length ? "Erreurs de la page :\n" + errs.join("\n") : "Aucune erreur dans la page.");
  console.log(`${R.filter(r => r.startsWith("OK")).length}/${R.length} OK`);
})();
