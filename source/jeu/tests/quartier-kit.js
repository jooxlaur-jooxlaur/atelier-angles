// Le kit des tests de « L'atelier du quartier » (prologue, atelier…) : gestes au doigt (CDP) et à la souris, attentes, captures,
// et le contrôle de chaque écran (bulle, panneau, 44 px, textes sans chevauchement, mots). Usage : const K = require("./quartier-kit.js")(dossier).
const path = require("path");
module.exports = function kit(OUT) {
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ok = 0; const err = [];
const check = (c, m) => { if (c) ok++; else { err.push(m); console.log("  ✗ " + m); } };
let W = null; // les mots du jeu (words.js), donnés par setW
let THINK = 0; // le temps qu'un joueur met avant chaque geste (414 seulement)
async function finger(cdp, pts, steps = 10) {
  if (THINK) await sleep(THINK);
  const T = (type, p) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [{ x: p.x, y: p.y, id: 1 }] : [] });
  await T("touchStart", pts[0]); await sleep(30);
  for (let i = 1; i < pts.length; i++) for (let k = 1; k <= steps; k++) { await T("touchMove", { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * k / steps, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * k / steps }); await sleep(12); }
  await T("touchEnd"); await sleep(pts.length > 1 ? 260 : 90); // après un glissé, Chrome avale un toucher trop rapide (l'élan) : un joueur ne touche pas en 0,1 s
}
async function mouse(page, pts) {
  if (THINK) await sleep(THINK);
  await page.mouse.move(pts[0].x, pts[0].y); await page.mouse.down();
  for (let i = 1; i < pts.length; i++) await page.mouse.move(pts[i].x, pts[i].y, { steps: 10 });
  await page.mouse.up(); await sleep(pts.length > 1 ? 260 : 90);
}
const scr = (page, p) => page.evaluate(([x, y]) => { const q = window.__q.cam.toScreen(x, y); return { x: q.x, y: q.y }; }, p);
const pscr = (page, p) => page.evaluate(([x, y]) => { const s = document.querySelector("#pnl .p-fig svg"), q = s.createSVGPoint(); q.x = x; q.y = y; const r = q.matrixTransform(s.getScreenCTM()); return { x: r.x, y: r.y }; }, p);
async function center(page, sel) {
  // en une seule fois dans la page : page.$eval cherche l'élément, puis le mesure dans un 2e aller-retour ; entre les deux, une animation
  // peut redessiner le panneau (innerHTML) et l'élément trouvé n'est plus dans la page (largeur 0, « invisible »)
  for (let i = 0; i < 20; i++) {
    const r = await page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; if (!e.closest("#sv")) e.scrollIntoView({ block: "nearest" }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }, sel);
    if (r && r.w) return r;
    await sleep(50);
  }
  return { x: 0, y: 0, w: 0, h: 0 };
}
async function tapSel(page, cdp, touch, sel) {
  const b = await center(page, sel); if (!b.w) { await page.screenshot({ path: path.join(OUT, "ECHEC-invisible.png") }); throw new Error("invisible " + sel + " (capture : ECHEC-invisible.png)"); }
  if (touch) await finger(cdp, [b], 1); else { await page.mouse.click(b.x, b.y); await sleep(90); }
}
async function tapPt(page, cdp, touch, s) { if (touch) await finger(cdp, [s], 1); else { await page.mouse.click(s.x, s.y); await sleep(90); } }
const dragS = (page, cdp, touch, pts) => (touch ? finger(cdp, pts) : mouse(page, pts));
async function dragW(page, cdp, touch, wpts) { const p = []; for (const q of wpts) p.push(await scr(page, q)); return dragS(page, cdp, touch, p); }
async function dragP(page, cdp, touch, wpts) { const p = []; for (const q of wpts) p.push(await pscr(page, q)); return dragS(page, cdp, touch, p); }
async function until(page, fn, arg, ms = 15000, what = "") {
  try { await page.waitForFunction(fn, arg, { timeout: ms, polling: 50 }); return true; }
  catch (e) { console.log("    (attendu : " + what + " ; étape " + await page.evaluate(() => window.__q.pro() && window.__q.pro().step()) + ", bulle « " + await bub(page) + " »)"); return false; }
}
const NB = t => String(t).replace(/\u00a0/g, " ");
const bub = page => page.$eval("#bub", e => (e.classList.contains("on") ? e.textContent.replace(/\u00a0/g, " ") : ""));
const stepIs = (page, k, ms) => until(page, k => window.__q.pro() && window.__q.pro().step() === k, k, ms, "l'étape " + k);
// un panneau qui arrive ignore les touchers 400 ms (clic fantôme) : le joueur aussi met ce temps à le voir
const panelIs = async (page, t, ms) => { const r = await until(page, t => { const p = document.getElementById("pnl"); return !p.hidden && p.querySelector(".p-t") && p.querySelector(".p-t").textContent.includes(t); }, t, ms, "le panneau « " + t + " »"); await sleep(450); return r; };
const btnIs = (page, b, ms) => until(page, b => { const e = document.querySelector(`#pnl [data-b="${b}"]`); return !!e && e.getBoundingClientRect().width > 0; }, b, ms, "le bouton " + b);
const has = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); return !!e && e.getBoundingClientRect().width > 0; }, sel);
const waitSel = (page, sel, ms) => until(page, s => { const e = document.querySelector(s); return !!e && e.getBoundingClientRect().width > 0; }, sel, ms, sel);
const waitBub = (page, t, ms) => until(page, t => { const b = document.getElementById("bub"); return b.classList.contains("on") && b.textContent.replace(/\u00a0/g, " ").includes(t); }, t, ms, "la bulle « " + t + " »");
const msg = page => page.$eval("#pnl .p-msg", e => e.textContent.replace(/\u00a0/g, " ")).catch(() => "");
const shot = (page, n) => page.screenshot({ path: path.join(OUT, n + ".png") });
const pro = page => page.evaluate(() => window.__q.S().pro);

/* Ce qu'on regarde sur chaque écran : la bulle (dans la scène, pas sur la zone active), le panneau (dans l'écran), 44 px, textes sans chevauchement, mots. */
async function screen(page, where, activeSel) {
  const t = await bub(page);
  if (t) check(W.wordCount(t) <= W.BUB_LONG && (W.wordCount(t) <= W.BUB_MAX || /bascule/.test(t)), `${where} : bulle de ${W.wordCount(t)} mots « ${t} »`);
  const r = await page.evaluate(sel => {
    const st = document.getElementById("stage").getBoundingClientRect(), b = document.getElementById("bub"), pn = document.getElementById("pnl"), out = { bad: [], small: [], over: [] };
    const inter = (a, q) => Math.min(a.right, q.right) - Math.max(a.left, q.left) > 2 && Math.min(a.bottom, q.bottom) - Math.max(a.top, q.top) > 2;
    if (b.classList.contains("on")) {
      const q = b.getBoundingClientRect();
      if (q.left < st.left - 1 || q.right > st.right + 1 || q.top < st.top - 1 || q.bottom > st.bottom + 1) out.bad.push("la bulle sort de la scène");
      if (sel) for (const el of document.querySelectorAll(sel)) if (inter(el.getBoundingClientRect(), q)) out.bad.push("la bulle couvre " + sel);
      if (!pn.hidden && inter(pn.getBoundingClientRect(), q)) out.bad.push("la bulle est sur le panneau");
    }
    if (!pn.hidden) {
      const q = pn.getBoundingClientRect();
      if (q.left < st.left - 1 || q.right > st.right + 1 || q.top < st.top - 1 || q.bottom > st.bottom + 1) out.bad.push("le panneau sort de la scène");
      if (pn.scrollWidth > pn.clientWidth + 2) out.bad.push("le panneau déborde en largeur");
      for (const b of pn.querySelectorAll("button")) { const a = b.getBoundingClientRect(); if (a.width && (a.left < q.left - 1 || a.right > q.right + 1)) out.bad.push("bouton coupé au bord du panneau : " + (b.getAttribute("aria-label") || b.textContent)); }
    }
    if (pn.hidden) for (const el of document.querySelectorAll("#sv .sbtn")) { const a = el.getBoundingClientRect(); if (a.width && (a.left < st.left - 1 || a.right > st.right + 1 || a.top < st.top - 1 || a.bottom > st.bottom + 1)) out.bad.push("bouton coupé au bord de la scène : " + el.getAttribute("aria-label")); }
    const vis = el => { const a = el.getBoundingClientRect(); return a.width && !(a.right < st.left || a.left > st.right || a.bottom < st.top || a.top > st.bottom) && getComputedStyle(el).visibility !== "hidden" && !el.closest("[hidden]"); };
    const sels = pn.hidden ? ".scr.on button, #sv [data-tap], #sv [data-drag]" : ".top button, #pnl button, #pnl [data-tap], #pnl [data-drag]";
    for (const el of document.querySelectorAll(sels)) {
      if (!vis(el) || (pn.hidden && el.closest("[opacity='0']"))) continue;
      const a = el.getBoundingClientRect();
      if (el.classList.contains("mot")) { if (a.height < 39.5) out.small.push("mot " + Math.round(a.height)); continue; }
      if (Math.min(a.width, a.height) < 43.5) out.small.push((el.getAttribute("aria-label") || el.id || el.textContent).slice(0, 30) + " " + Math.round(a.width) + "×" + Math.round(a.height));
    }
    const root = pn.hidden ? document.querySelector("#sv") : pn.querySelector(".p-fig svg");
    const ts = root ? [...root.querySelectorAll("text")].map(e => ({ s: e.textContent, b: e.getBoundingClientRect(), p: !!e.closest(".prot") || !!e.closest(".loupe"), v: getComputedStyle(e).visibility !== "hidden" && !e.closest("[opacity='0']") && (() => { for (let q = e; q && q !== root; q = q.parentElement) if (q.style && q.style.opacity === "0") return false; return true; })() })).filter(x => x.b.width && x.v && x.b.right > st.left && x.b.left < st.right && x.b.bottom > st.top && x.b.top < st.bottom) : [];
    ts.forEach((a, i) => ts.slice(i + 1).forEach(c => { if (a.p && c.p) return; /* les nombres d'un rapporteur sont tournés : leurs boîtes droites se touchent, pas eux (contrôle à part : protNums) */ if (Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left) > 1 && Math.min(a.b.bottom, c.b.bottom) - Math.max(a.b.top, c.b.top) > 1) out.over.push(a.s + " / " + c.s); }));
    out.text = document.body.innerText + " " + [...document.querySelectorAll("#sv text, #pnl text")].map(e => e.textContent).join(" ");
    return out;
  }, activeSel || null);
  check(!r.bad.length, `${where} : ${r.bad.join(" ; ")}`);
  check(!r.small.length, `${where} : trop petit à toucher : ${r.small.join(" ; ")}`);
  check(!r.over.length, `${where} : textes l'un sur l'autre : ${r.over.join(" ; ")}`);
  const j = W.judges(r.text); check(!j, `${where} : mot qui juge « ${j} »`);
  check(!W.badStyle(r.text), `${where} : « c'est pas » écrit`);
}

/* Une page du carnet : « Explique autrement » passe aux 3 façons ; chacune se manipule et montre « J'ai compris ». */
async function carnetPage(page, cdp, touch, n, id, title, special = null) {
  check(await panelIs(page, "Le carnet d'Odette"), `${n} : la page « ${title} » s'ouvre`);
  const sub = await page.$eval("#pnl .p-sub", e => e.textContent); check(sub.includes(title), `${n} : sous-titre « ${sub} »`);
  check(!(await has(page, '#pnl [data-b="ok"]')), `${n} ${id} : « J'ai compris » attend qu'on ait manipulé`);
  for (let w = 0; w < 3; w++) {
    if (w > 0) { if (process.env.DBG) console.log(await page.evaluate(() => { const e = document.querySelector('#pnl [data-b="autre"]'), q = e.getBoundingClientRect(), at = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return JSON.stringify({ x: q.left + q.width / 2, y: q.top + q.height / 2, at: at && at.outerHTML.slice(0, 60), st: document.getElementById("pnl").scrollTop }); }));
      await tapSel(page, cdp, touch, '#pnl [data-b="autre"]'); const s = await page.$eval("#pnl .p-sub", e => e.textContent); check(s.includes("façon " + (w + 1)), `${n} ${id} : « Explique autrement » → façon ${w + 1} (${s})`); }
    const txt = await page.$eval("#pnl .p-txt", e => e.textContent); check(txt.length > 20, `${n} ${id} façon ${w + 1} : le texte d'Odette`);
    if (w === 0 && id === "angle") {
      const c = await page.$eval('#pnl [data-drag="lame"]', e => [+e.getAttribute("cx"), +e.getAttribute("cy")]);
      await dragP(page, cdp, touch, [c, [150, 40], [200, 30]]);
    }
    const tapped = new Set(), fig0 = await page.$eval("#pnl .p-fig svg", e => e.innerHTML);
    if (special) await special(w);
    // au moins un geste dans chaque façon (« J'ai compris » reste là une fois la 1re façon faite), puis jusqu'à « J'ai compris »
    for (let k = 0; k < 6 && (k === 0 || !(await has(page, '#pnl [data-b="ok"]'))); k++) {
      const sel = await page.evaluate(done => { const all = [...document.querySelectorAll("#pnl .p-fig [data-tap]")].map(e => e.getAttribute("data-tap")), t = all.find(x => !done.includes(x)), d = document.querySelector("#pnl .p-fig [data-drag]"); return t ? `#pnl .p-fig [data-tap="${t}"]` : d ? `#pnl .p-fig [data-drag="${d.getAttribute("data-drag")}"]` : all.length ? `#pnl .p-fig [data-tap="${all[all.length - 1]}"]` : null; }, [...tapped]);
      if (!sel) break; const m = sel.match(/data-tap="([^"]+)"/); if (m) tapped.add(m[1]);
      await tapSel(page, cdp, touch, sel); await sleep(250);
    }
    check(await btnIs(page, "ok", 3000), `${n} ${id} façon ${w + 1} : « J'ai compris » arrive après la manipulation`);
    await sleep(1400); // l'animation de la façon (un tour, un demi-tour)
    check((await page.$eval("#pnl .p-fig svg", e => e.innerHTML)) !== fig0, `${n} ${id} façon ${w + 1} : le dessin a changé sous le doigt`);
    if (w === 1) await shot(page, `${n}-carnet-${id}-2`);
    await screen(page, `${n} ${id} façon ${w + 1}`);
  }
  await sleep(500); await shot(page, `${n}-carnet-${id}-3`);
  await tapSel(page, cdp, touch, '#pnl [data-b="ok"]');
}
/* Les nombres d'un rapporteur : 2 voisins d'une rangée sont plus loin l'un de l'autre que la largeur du nombre (mesurée, tournée), à l'écran. */
async function protNums(page, where, root = "#pnl .p-fig") {
  const r = await page.evaluate(root => { const out = []; for (const g of document.querySelectorAll(root + " .prot")) if (!g.closest(".loupe")) for (const row of ["out", "in"]) { const T = [...g.querySelectorAll(`text[data-row="${row}"]`)].sort((a, b) => a.dataset.n - b.dataset.n); for (let i = 1; i < T.length; i++) { const a = T[i - 1].getBoundingClientRect(), b = T[i].getBoundingClientRect(), m = T[i].getScreenCTM(), k = Math.hypot(m.a, m.b), w = Math.max(T[i - 1].getBBox().width, T[i].getBBox().width) * k, d = Math.hypot(a.x + a.width / 2 - b.x - b.width / 2, a.y + a.height / 2 - b.y - b.height / 2); if (d < w + .5) out.push(`${row} ${T[i - 1].dataset.n}/${T[i].dataset.n} (${d.toFixed(1)} < ${w.toFixed(1)})`); } } return out; }, root);
  check(!r.length, `${where} : nombres du rapporteur qui se touchent : ${r.join(" ; ")}`);
}
return { sleep, check, protNums, res: () => ({ ok, err }), setW: w => { W = w; }, think: ms => { THINK = ms; },
  finger, mouse, scr, pscr, center, tapSel, tapPt, dragS, dragW, dragP, until, NB, bub, stepIs, panelIs, btnIs, has, waitSel, waitBub, msg, shot, pro, screen, carnetPage };
};
