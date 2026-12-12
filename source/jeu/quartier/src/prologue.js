/* L'étape 3 : découverte et prise en main (quartier.md, sections 2 et 12 ; histoire.md, section 5).
   Le look, la lettre (le rabat = un angle), le réveil de Bolt, le coffre, les 2 équerres, la page « l'angle » ;
   la rampe d'Inès : le plan, Bolt qui coupe à l'œil, les pages « le degré » et « le demi-tour », le calcul (3 façons, 3 paliers),
   la scie réglée par le joueur, la voiture qui saute (la 1re grande victoire), la fiche pour Bolt (3 tampons), la carte.
   Les répliques viennent de scenes.js et dialogs.js (vérifiées par tests/histoire.mjs). L'étape en cours est gardée (S.pro.at) :
   un rechargement reprend au début de l'étape. */
import { SCENES } from "./scenes.js";
import { line } from "./dialogs.js";
import { C, T, sbtn, wood, measure, check, esc, P2 } from "./draw.js";
import { boltSVG, boltFace, boltFx } from "./bolt.js";
import { personSVG } from "./art/people.js";
import { decorSVG } from "./art/decor.js";
import { SKIN } from "./art/kit.js";
import { RAMPE, SAW, keptPiece, chutePiece, rampePlan, flapAngle, whySub, palier, calc, FICHE_RAMPE } from "./engine/rampe.js";
import { clamp } from "./engine/geo.js";
import { mountPanel, txt } from "./ui/panel.js";
import { PAGES, SOUS, openPage, sector } from "./pages.js";
import { discover, record } from "./skills.js";
import { today } from "./save.js";
import { cleanPseudo, pseudoIdea } from "./settings.js";
import { ATELIER_STEPS, createAtelier } from "./atelier.js";

export const PWORLD = { x: -400, y: -400, w: 2800, h: 1100 };
const SK = 700, SZ = 1600;                   // le skatepark, la scie de près (l'atelier est à 0) ; assez loin pour qu'un écran large ne voie jamais l'un depuis l'autre
const FLOOR = 218, SKF = 214;
/* Ce que la caméra vise : [écran large, écran étroit (portrait)]. */
const FR = {
  room: [{ x: -5, y: 0, w: 410, h: 240 }, { x: 20, y: 40, w: 320, h: 200 }],
  reveil: [{ x: 20, y: 60, w: 300, h: 180 }, { x: 30, y: 80, w: 250, h: 150 }],
  coffre: [{ x: 230, y: 100, w: 175, h: 130 }, { x: 262, y: 104, w: 140, h: 126 }],
  etabli: [{ x: 50, y: 50, w: 310, h: 180 }, { x: 100, y: 56, w: 230, h: 172 }],
  ines: [{ x: -5, y: 30, w: 340, h: 205 }, { x: 0, y: 60, w: 300, h: 175 }],
  saw: [{ x: SZ + 10, y: 18, w: 380, h: 262 }, { x: SZ + 50, y: 18, w: 290, h: 270 }],
  skate: [{ x: SK, y: 30, w: 400, h: 205 }, { x: SK, y: 40, w: 400, h: 190 }],
  jump: [{ x: SK + 100, y: 10, w: 320, h: 220 }, { x: SK + 112, y: 20, w: 268, h: 220 }], // la caméra s'approche du saut (1re grande victoire)
  demo: [{ x: 96, y: 62, w: 208, h: 116 }, { x: 106, y: 58, w: 176, h: 132 }] // l'établi de près : Bolt montre le rapporteur (lieu 0)
};
export const STEPS = ["look", "lettre", "reveil", "coffre", "equerres", "angle", "ines", "plan", "oeil", "degre", "demitour", "calcul", "scie", "essai", "voiture", "fiche", "carte", ...ATELIER_STEPS];
export const RAMPE_STEPS = STEPS.slice(STEPS.indexOf("ines"), STEPS.indexOf("carte"));
export { ATELIER_STEPS };
const H = { bolt: 98, toi: 152, ines: 156, tom: 118 }; // hauteur des dessins (avant l'échelle)
const SCALE = { bolt: .6, toi: .62, ines: .62, tom: .62 };
const SWEAT = ["#4A5F8A", "#2E7D55", "#B5452F", "#6B4FA3", "#E0A030"], CAPS = ["#2B2622", "#C8336E", "#2F74B5", "#F2F2F2", "#2FA38F"];
export const lookOf = L => ({ peau: SKIN[L.peau] ?? SKIN[2], sweat: SWEAT[L.tenue] ?? SWEAT[0], casquette: CAPS[L.casque] ?? CAPS[0] });
const spoken = id => SCENES.find(s => s.id === id).beats.filter(b => b.who && b.t);
/* La rampe posée au sol : son coin a (145 = à plat). Elle tourne autour du coin quand elle ne pose pas à plat. */
const D35 = [Math.cos(35 * Math.PI / 180), -Math.sin(35 * Math.PI / 180)], N35 = [-Math.sin(35 * Math.PI / 180), -Math.cos(35 * Math.PI / 180)];
const RL = 96, RTH = 12;
export function rampeSVG(a, rock = 0) {
  const tilt = 145 - a, Cc = [D35[0] * RL, D35[1] * RL], tp = q => [q[0] + N35[0] * RTH, q[1] + N35[1] * RTH];
  const plank = [[0, 0], Cc, tp(Cc), [-RTH / Math.sin(35 * Math.PI / 180), 0]];
  return `<g transform="rotate(${(tilt + rock).toFixed(2)})"><polygon points="${P2(plank)}" fill="${C.wood}" stroke="${C.woodD}" stroke-width="2" stroke-linejoin="round"/><rect x="${(Cc[0] - 6).toFixed(1)}" y="${Cc[1].toFixed(1)}" width="14" height="${(-Cc[1]).toFixed(1)}" fill="#B9844C" stroke="${C.woodD}" stroke-width="1.6"/></g>`;
}
const car = (r = 0) => `<g transform="rotate(${r.toFixed(1)})"><rect x="-15" y="-13" width="30" height="9" rx="3" fill="#2FA38F" stroke="${C.ink}" stroke-width="1.6"/><path d="M-8 -13l3 -5h9l3 5" fill="#BFE6DE" stroke="${C.ink}" stroke-width="1.4"/><circle cx="-9" cy="-4" r="4" fill="#3b4250"/><circle cx="9" cy="-4" r="4" fill="#3b4250"/></g>`;
const RB = [SK + 170, SKF];                   // le pied de la rampe au skatepark
const RTOP = [RB[0] + D35[0] * RL + N35[0] * RTH, RB[1] + D35[1] * RL + N35[1] * RTH], RFOOT = RB[0] - RTH / Math.sin(35 * Math.PI / 180);
/* Le saut de la voiture : au sol, la rampe, en l'air (un tour complet), l'atterrissage. Pur (k de 0 à 1). */
export function carAt(k) {
  if (k < .18) { const u = k / .18; return { x: SK + 130 + (RFOOT - SK - 130) * u, y: SKF, r: 0 }; }
  if (k < .4) { const u = (k - .18) / .22; return { x: RFOOT + (RTOP[0] - RFOOT) * u, y: SKF + (RTOP[1] - SKF) * u, r: -35 }; }
  if (k < .9) { const u = (k - .4) / .5, vy = -190, g = SKF - RTOP[1] - vy; return { x: RTOP[0] + 110 * u, y: Math.min(SKF, RTOP[1] + vy * u + g * u * u), r: -35 + 395 * u }; }
  const u = (k - .9) / .1; return { x: RTOP[0] + 110 + 12 * u, y: SKF, r: 0 };
}

export function createPrologue(ctx) {
  const { scene: sc, cam, D, sound, store, ghost, stopGhost, fast } = ctx;
  const S = () => store.S, host = document.getElementById("pnl");
  const fill = t => t.replace(/\{pseudo\}/g, S().pseudo || "toi");
  const F = k => FR[k][cam.aspect() < .8 ? 1 : 0];
  const bz = k => clamp(58 / (48 * cam.unitPx(F(k))), .45, 1.6);
  const sleep = ms => new Promise(r => setTimeout(r, fast() ? Math.min(ms, 60) : ms));
  let W = {}, panel = null, cur = null, run = 0, frame = "room";
  const wait = k => new Promise(r => { W[k] = r; });
  const fire = k => { const r = W[k]; if (r) { W[k] = null; r(); return true; } return false; };
  const keep = o => { S().pro = { ...(S().pro || {}), ...o }; store.save(); };
  const pro = () => S().pro || {};
  const unlock = id => { if (!S().carnet.includes(id)) { S().carnet.push(id); store.save(); } ctx.onCarnet && ctx.onCarnet(); };
  const go = async (k, ms = 650) => { frame = k; await cam.to(F(k), ms); };

  /* ---------- les personnages dans la scène ---------- */
  function person(id, x, y, o = {}) {
    const html = id === "bolt" ? boltSVG(o.face || "neutre") : personSVG(id, id === "toi" ? { look: lookOf(S().look) } : {});
    sc.put(id, { html, x, y, s: SCALE[id], r: 0, o: o.o ?? 1 });
  }
  const face = x => { const el = sc.el("bolt"); if (!el) return; const g = el.querySelector(".bolt"); if (g) g.setAttribute("class", "bolt " + x); const fc = el.querySelector(".b-face"); if (fc) fc.innerHTML = boltFace(x); const fx = el.querySelector(".b-fx"); if (fx) fx.innerHTML = boltFx(x); };
  const top = id => { const o = sc.get(id); return o ? [o.x, o.y - H[id] * SCALE[id] - 2] : [0, 0]; };
  const box = id => { const o = sc.get(id); if (!o || o.o < .05) return null; const h = H[id] * SCALE[id], w = (id === "bolt" ? 62 : 54) * SCALE[id]; return { x: o.x - w / 2, y: o.y - h, w, h }; };
  const bodies = () => ["bolt", "toi", "ines", "tom"].map(box).filter(Boolean);
  function say(sid, i, o = {}) { const b = spoken(sid)[i]; return { say: fill(b.t), who: b.who, at: o.at || top(b.who), avoid: [...bodies(), ...(o.avoid || [])], long: !!b.long, hold: o.hold, pref: o.pref }; }
  function sayId(id, who, o = {}) { return { say: line(id, { pseudo: S().pseudo || "toi", ...(o.vars || {}) }), who, at: o.at || top(who), avoid: [...bodies(), ...(o.avoid || [])], hold: o.hold, long: !!o.long, pref: o.pref }; }
  /* La bulle encore à l'écran se pousse à côté d'un bouton qui vient d'arriver (jamais dessus). */
  function clearOf(z) { const b = ctx.bubble.current(); if (!b) return; b.avoid = [...(Array.isArray(b.avoid) ? b.avoid : b.avoid ? [b.avoid] : []), z]; ctx.bubble.place(); }
  /* Un choix du joueur (k: "choix") : un bouton dans la scène, au-dessus de toi, toujours dans l'écran. */
  function choice(sid, i) {
    const b = spoken(sid)[i];
    return { do: async () => {
      const p = sc.get("toi"), lab = fill(b.t), z = bz(frame), v = cam.vb, w = Math.min(Math.max(150, lab.length * 11 + 40), (v.w - 16) / z);
      const x = clamp(p.x, v.x + w * z / 2 + 8, v.x + v.w - w * z / 2 - 8), y = Math.max(v.y + 30 * z, p.y - H.toi * SCALE.toi - 34 * z);
      sc.put("choix", { html: sbtn("choix", lab, x, y, w, z), o: 1 }); clearOf({ x: x - w * z / 2 - 6, y: y - 24 * z - 6, w: w * z + 12, h: 48 * z + 12 });
      await wait("choix"); sc.del("choix"); sound.sfx("pop");
    } };
  }

  /* ---------- les décors (créés une fois) ---------- */
  function decor() {
    if (sc.has("bgA")) return;
    sc.put("bgA", { layer: "bg", html: `<rect x="-600" y="-500" width="1160" height="${FLOOR + 500}" fill="#EFE0C4"/><rect x="-600" y="${FLOOR}" width="1160" height="800" fill="#B9824F"/>${decorSVG("atelier")}` });
    let i = 0;
    const park = decorSVG("skatepark").replace(/<g data-k="rampe">[\s\S]*?<\/g>/, "").replace(/<g data-k="projecteur">/g, () => `<g data-k="projecteur" data-i="${i++}">`);
    sc.put("bgK", { layer: "bg", html: `<rect x="560" y="-500" width="880" height="${SKF + 500}" fill="#1F2B4D"/><rect x="560" y="${SKF}" width="880" height="800" fill="#8C9097"/><path d="M560 ${SKF}h880" stroke="#2B2622" stroke-width="2"/><g transform="translate(${SK} 0)">${park}</g>` });
    sc.put("bgS", { layer: "bg", html: `<rect x="1440" y="-500" width="1000" height="1300" fill="#E9D6B4"/><rect x="${SZ}" y="190" width="380" height="20" fill="#B9844C" stroke="#7A4E22" stroke-width="2"/><rect x="${SZ + 20}" y="210" width="14" height="300" fill="#9a6a38"/><rect x="${SZ + 346}" y="210" width="14" height="300" fill="#9a6a38"/>` });
    proj();
  }
  function proj() { const n = pro().proj || 0, g = sc.el("bgK"); if (g) g.querySelectorAll("[data-k=projecteur]").forEach(p => p.classList.toggle("lit", +p.dataset.i < n)); }
  const plankH = (w, light) => wood([[-w / 2, -4], [w / 2, -4], [w / 2, 4], [-w / 2, 4]], { light });
  function pile() { sc.put("pile", { html: [[-34, -6, -8], [-6, -12, 6], [18, -5, -14], [-20, -18, 12], [8, -22, -4]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${plankH(60)}</g>`).join(""), x: 182, y: FLOOR, o: 1 }); }
  function scatter() { sc.put("pile", { html: [[-60, -4], [-4, -4], [52, -4], [-30, -12], [24, -12]].map(([x, y]) => `<g transform="translate(${x} ${y})">${plankH(48)}</g>`).join(""), x: 150, y: FLOOR, o: .95 }); }
  function only(keepIds) { for (const id of sc.ids()) if (!/^bg/.test(id) && !keepIds.includes(id)) sc.del(id); } // tout sauf les décors
  function atelier(o = {}) {
    decor(); only([]);
    person("toi", o.toi ?? 74, FLOOR); person("bolt", o.bolt ?? 182, FLOOR, { face: o.face || "neutre" });
    if (o.ines) { person("ines", 70, FLOOR); person("tom", 30, FLOOR); }
    if (o.scatter) scatter();
  }

  /* ---------- le panneau (une page posée sur la scène) ---------- */
  function openPanel(spec, cls = "") {
    closePanel(); host.hidden = false; host.className = "pnl " + cls; ctx.gest.lock(true); D.cut(); stopGhost();
    panel = mountPanel(host, spec, { onAny: () => sound.unlock() }); return panel;
  }
  function closePanel() { if (panel) { panel.destroy(); panel = null; } host.hidden = true; host.className = "pnl"; ctx.gest.lock(false); ctx.gest.ignore(400); }
  function page(id, po = {}) {
    return new Promise(res => {
      closePanel(); host.hidden = false; host.className = "pnl carnet"; ctx.gest.lock(true); D.cut(); stopGhost();
      discover(S(), PAGES[id].skill); unlock(id);
      const pg = openPage(host, id, { review: !!po.review, sound: k => sound.sfx(k), fast, onAny: () => sound.unlock(), onOk: () => { closePanel(); res(); } });
      panel = pg.panel;
    });
  }

  /* ---------- 1. Le look ---------- */
  async function look() {
    if (!pro().t0) keep({ t0: Date.now() });
    decor(); only([]); await go("room", 0);
    await new Promise(res => {
      const L = S().look;
      const sw = (k, list, name) => `<p class="lab">${name}</p><div class="sw-row" role="group" aria-label="${name}">${list.map((c, i) => `<button class="swatch" data-k="${k}" data-i="${i}" aria-pressed="${L[k] === i}" style="background:${c}" aria-label="${name} ${i + 1}"></button>`).join("")}</div>`;
      const P = openPanel({ title: "Qui entre dans l'atelier ?", vb: [-62, -160, 124, 168], fig: () => personSVG("toi", { look: lookOf(L) }), buttons: [{ id: "ok", t: "C'est moi", main: true }],
        on: b => { if (b === "ok") { save(); closePanel(); res(); } } }, "look");
      const ex = P.extra(`<label class="lab" for="lk-p">Ton pseudo</label><div class="field"><input id="lk-p" maxlength="16" autocomplete="off" spellcheck="false" value="${esc(S().pseudo)}"><button class="tb" id="lk-new">Un autre</button></div>${sw("peau", SKIN, "Peau")}${sw("tenue", SWEAT, "Sweat")}${sw("casque", CAPS, "Casquette")}`);
      const inp = ex.querySelector("#lk-p");
      const save = () => { const p = cleanPseudo(inp.value); if (p) S().pseudo = p; inp.value = S().pseudo; store.save(); };
      inp.addEventListener("change", save);
      ex.querySelector("#lk-new").onclick = () => { inp.value = pseudoIdea(); save(); sound.sfx("pop"); };
      ex.querySelectorAll(".swatch").forEach(b => b.onclick = () => { L[b.dataset.k] = +b.dataset.i; store.save(); ex.querySelectorAll(`.swatch[data-k="${b.dataset.k}"]`).forEach(x => x.setAttribute("aria-pressed", String(x === b))); P.draw(); sound.sfx("pop"); });
    });
  }

  /* ---------- 2. La lettre : le rabat s'ouvre, l'ouverture grandit (un angle) ---------- */
  async function lettre() {
    decor(); only([]); await go("room", 0);
    await new Promise(res => {
      const FL = [58, 166], Wv = [204, 0], Dv = [44, -50], BL = [FL[0] + Dv[0], FL[1] + Dv[1]], BR = [BL[0] + Wv[0], BL[1]], M = [(BL[0] + BR[0]) / 2, BL[1]];
      const e1 = [-Dv[0] * .82, -Dv[1] * .82], e2 = [0, -56];
      const st = { t: 0, out: 0, used: 0, open: false };
      const Fv = t => { const c = Math.cos(t * Math.PI / 180), s = Math.sin(t * Math.PI / 180); return [c * e1[0] + s * e2[0], c * e1[1] + s * e2[1]]; };
      const aOf = v => { let a = Math.atan2(-v[1], v[0]) * 180 / Math.PI; return a < 0 ? a + 360 : a; };
      const fig = () => {
        const fv = Fv(st.t), tip = [M[0] + fv[0], M[1] + fv[1]];
        const flap = `<polygon points="${P2([BL, BR, tip])}" fill="#F3E3C3" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>`;
        const inside = `<polygon points="${P2([BL, BR, [BR[0] - Dv[0] * .5, BR[1] - Dv[1] * .5], [BL[0] - Dv[0] * .5, BL[1] - Dv[1] * .5]])}" fill="#E6D3AE"/>`;
        const body = `<polygon points="${P2([FL, [FL[0] + Wv[0], FL[1]], BR, BL])}" fill="#FBF1DC" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>` + T(FL[0] + 52, FL[1] - 14, "Pour toi", { fs: 15, fw: 700, c: "#7A4E22" }) + `<rect x="${FL[0] + 180}" y="${FL[1] - 28}" width="22" height="26" fill="#E9A23B" stroke="${C.ink}" stroke-width="1.5"/>`; // hors du rabat fermé
        const lh = 80 * st.out, letter = st.out > 0 ? `<g><rect x="${M[0] - 70}" y="${(BL[1] - lh).toFixed(1)}" width="140" height="${(lh + 10).toFixed(1)}" fill="#fff" stroke="${C.ink}" stroke-width="1.6"/>${[16, 28, 40].map(y => (lh > y + 6 ? `<path d="M${M[0] - 56} ${(BL[1] - lh + y).toFixed(1)}h${y === 40 ? 70 : 112}" stroke="#9aa1ad" stroke-width="2"/>` : "")).join("")}</g>` : "";
        const arc = st.t > 3 && !st.open ? `<g pointer-events="none">${sector(M, 26, aOf(fv), aOf(e1), "#DCE9F6", C.found, { w: 3 })}</g>` : "";
        const grabber = st.open ? "" : `<circle data-drag="rabat" class="drag" cx="${tip[0].toFixed(1)}" cy="${tip[1].toFixed(1)}" r="32" fill="#fff" fill-opacity=".01" tabindex="0" role="button" aria-label="Le rabat de l'enveloppe"/>${st.used ? "" : `<circle class="gh-pulse" pointer-events="none" cx="${tip[0].toFixed(1)}" cy="${tip[1].toFixed(1)}" r="12" fill="${C.ink}" opacity=".18"/>`}`;
        return (st.t > 90 ? inside + flap : "") + letter + body + (st.t <= 90 ? flap : "") + arc + grabber;
      };
      const opened = () => {
        if (st.open) return; st.open = true; sound.sfx("whoosh"); P.hint("");
        const t0 = performance.now(), from = st.t, anim = n => { const k = fast() ? 1 : Math.min(1, (n - t0) / 700); st.t = from + (165 - from) * Math.min(1, k * 2); st.out = k; P.draw(); if (k < 1) requestAnimationFrame(anim); else setTimeout(read1, fast() ? 0 : 300); };
        requestAnimationFrame(anim);
      };
      const L = spoken("pr.lettre");
      const read1 = () => P.set({ title: "La lettre d'Odette", fig: null, hint: "", text: L.filter(b => (b.page || 1) === 1).map(b => b.t), hand: {}, buttons: [{ id: "p2", t: "Suite", main: true }] });
      const read2 = () => P.set({ text: L.filter(b => b.page === 2).map(b => b.t), buttons: [{ id: "fin", t: "Entrer dans l'atelier", main: true }] });
      const P = openPanel({ title: "Une enveloppe sous la porte", vb: [20, 40, 290, 150], fig, hint: "Ouvre le rabat : tire-le vers le haut.",
        hand: { rabat: {
          move(_, p) { st.used = 1; st.t = flapAngle([p.x, p.y], M, e1, e2); P.draw(); if (st.t >= 150) opened(); },
          drop() { if (st.t >= 110) opened(); else P.draw(); },
          tap() { if (st.open) return; st.used = 1; const t0 = performance.now(), from = st.t, an = n => { const k = fast() ? 1 : Math.min(1, (n - t0) / 800); st.t = from + (150 - from) * k; P.draw(); if (k < 1) requestAnimationFrame(an); else opened(); }; requestAnimationFrame(an); } } },
        buttons: [], on: b => { if (b === "p2") read2(); if (b === "fin") { closePanel(); res(); } } }, "lettre");
    });
  }

  /* ---------- 3. Le réveil de Bolt ---------- */
  async function reveil() {
    atelier({ face: "dort", toi: 30 }); pile();
    await go("reveil", 0);
    await D.play([{ do: () => sc.to("toi", { x: 74 }, 800, "io") }, { wait: 500 },
      { do: async () => { face("surpris"); sound.sfx("pop"); sound.buzz(20); await sc.to("bolt", { y: FLOOR - 16 }, 220, "out", true); sound.sfx("wood"); scatter(); await sc.to("bolt", { y: FLOOR }, 260, "back", true); } },
      say("pr.reveil", 0), choice("pr.reveil", 1), { do: () => face("joie") }, say("pr.reveil", 2), { do: () => face("fier") }, say("pr.reveil", 3),
      { do: () => face("triste") }, say("pr.reveil", 4), say("pr.reveil", 5), { wait: 300 }]);
  }

  /* ---------- 4. Le coffre et son mot ---------- */
  async function coffre() {
    atelier({ face: "triste", scatter: true });
    await go("coffre");
    await sc.to("bolt", { x: 296 }, 700, "io");
    const cz = { x: 314, y: 174, w: 74, h: 48 };
    sc.put("coffreTap", { html: `<g data-tap="go:coffre" tabindex="0" role="button" aria-label="Le coffre"><rect class="halo" x="${cz.x}" y="${cz.y}" width="${cz.w}" height="${cz.h}" rx="8" fill="#F7E9CF"/><rect x="310" y="168" width="82" height="58" fill="#fff" fill-opacity=".01"/></g>`, o: 1 });
    ghost("coffre", [351, 198]);
    await D.play([sayId("p.coffre", "bolt", { avoid: [cz], hold: 1 })]);
    await wait("coffre"); D.cut(); stopGhost(); sc.del("coffreTap");
    // le mot d'Odette en 3 lignes courtes (2 lignes dépassaient du cadre à 320 px)
    const [l1, l2] = spoken("pr.coffre")[0].t.split(/(?<=\.)\s+/), cut = l2.lastIndexOf(" ", Math.ceil(l2.length / 2) + 2), L3 = [l1, l2.slice(0, cut), l2.slice(cut + 1)];
    sc.put("mot", { html: `<g transform="rotate(-4)"><rect x="-50" y="-34" width="100" height="68" rx="3" fill="#FFFCF5" stroke="#7A4E22" stroke-width="1.5"/>${L3.map((l, i) => T(0, -18 + i * 18, esc(l), { fs: 11.5, fw: 600, c: "#3b2a18" })).join("")}</g>`, x: 334, y: 134, o: 0 });
    sound.sfx("pop"); await sc.to("mot", { o: 1 }, 300);
    const mz = { x: 280, y: 96, w: 108, h: 76 };
    await D.play([{ wait: 2800 }, { do: () => face("surpris") }, say("pr.coffre", 1, { avoid: [mz, cz] }),
      { do: async () => { face("reflechit"); for (let i = 0; i < 3; i++) { sound.sfx("tick"); await sc.to("bolt", { r: i % 2 ? -4 : 4 }, 120); } await sc.to("bolt", { r: 0 }, 120); sound.sfx("wood"); await sc.shake("bolt", 3); face("oups"); } },
      say("pr.coffre", 2, { avoid: [mz, cz] }), { wait: 300 }]);
    await sc.to("mot", { o: 0 }, 300); sc.del("mot");
  }

  /* ---------- 5. Les 2 équerres : des bords plus longs ne font pas un angle plus grand ---------- */
  const EQ = { big: [136, 150], small0: [244, 150] };
  const eqSVG = (L, h, col) => `<polygon points="0,0 ${L},0 0,${-h}" fill="${col}" stroke="#7A4E22" stroke-width="2" stroke-linejoin="round"/><polygon points="${L * .22},${-h * .18} ${L * .6},${-h * .18} ${L * .22},${-h * .56}" fill="#EFE0C4" stroke="#7A4E22" stroke-width="1.4"/><path d="M0 -9h9v9" fill="none" stroke="${C.ink}" stroke-width="1.6"/>`;
  const eqZone = { x: 124, y: 62, w: 186, h: 108 }; // les 2 équerres et la zone où la petite se prend
  async function equerres() {
    atelier({ face: "fier", bolt: 230, scatter: true });
    await go("etabli");
    sc.put("eqBig", { html: eqSVG(104, 74, "#D9A066"), x: EQ.big[0], y: EQ.big[1], o: 1 });
    sc.put("eqSlot", { html: `<polygon class="pose" points="0,0 46,0 0,-32" fill="#F7E9CF" stroke="#C9A97A" stroke-width="1.5"/>`, x: EQ.big[0], y: EQ.big[1] - .5, o: 0 });
    sc.put("eqSmall", { html: `<g data-drag="eq" class="drag" tabindex="0" role="button" aria-label="La petite équerre"><rect x="-16" y="-48" width="78" height="62" fill="#fff" fill-opacity=".01"/>${eqSVG(46, 32, "#ECC795")}</g>`, x: EQ.small0[0], y: EQ.small0[1], o: 1 });
    await D.play([{ wait: 300 }, say("pr.sais", 0, { avoid: [eqZone] })]);
    sc.put("eqSlot", { o: 1 });
    ghost("equerre", [EQ.small0[0] + 14, EQ.small0[1] - 12], [EQ.big[0] + 12, EQ.big[1] - 10]);
    await D.play([sayId("p.equerre", "bolt", { avoid: [eqZone], hold: 1 })]);
    await wait("eq"); D.cut(); stopGhost();
    sc.del("eqSlot"); sound.sfx("clac"); sound.buzz(25);
    sc.put("eqOk", { html: `<rect x="-14" y="-14" width="104" height="28" rx="14" fill="#fff" stroke="${C.ok}" stroke-width="1.5"/>` + check(0, 0, 1.1) + T(14, 0, "Même coin", { fs: 13, fw: 700, c: C.ok, an: "start" }), x: EQ.big[0] + 76, y: 104, o: 1 }); // dans le blanc au-dessus de la pente de la grande équerre
    await D.play([{ do: () => face("surpris") }, { wait: 700 }, { do: () => face("joie") }, say("pr.sais", 1, { avoid: [eqZone, { x: EQ.big[0] + 60, y: 88, w: 108, h: 32 }] }), { wait: 300 }]);
    ["eqBig", "eqSmall", "eqOk"].forEach(id => sc.del(id));
  }

  /* ---------- 6. Inès et Tom ---------- */
  async function ines() {
    atelier({ toi: 250, bolt: 196, scatter: true });
    person("ines", -40, FLOOR); person("tom", -90, FLOOR);
    await go("ines", 400);
    sound.sfx("wood");
    await Promise.all([sc.to("ines", { x: 70 }, 900, "out"), sc.to("tom", { x: 30 }, 1100, "out")]);
    await D.play([say("ra.ines", 0), say("ra.ines", 1), say("ra.ines", 2), { do: () => face("fier") }, say("ra.ines", 3), choice("ra.ines", 4), say("ra.ines", 5), { wait: 200 }]);
  }
  const inesScene = async () => { atelier({ toi: 250, bolt: 196, ines: true, scatter: true }); await go("ines", 0); };

  /* ---------- 7. Le plan de la rampe : toucher l'angle à fabriquer ---------- */
  function planFig(st) {
    const P = rampePlan([150, 150], 150), B = P.B, Cc = P.C, th = 14;
    const tp = q => [q[0] + N35[0] * th, q[1] + N35[1] * th];
    const plank = [B, Cc, tp(Cc), [B[0] - th / Math.sin(35 * Math.PI / 180), B[1]]];
    let s = `<path d="M10 150H310" stroke="${C.ink}" stroke-width="2.5"/>` + T(300, 166, "le sol", { fs: 12, c: "#5f584b", an: "end" });
    s += `<polygon points="${P2(plank)}" fill="${C.wood}" stroke="${C.woodD}" stroke-width="2" stroke-linejoin="round"/><rect x="${(Cc[0] - 6).toFixed(1)}" y="${Cc[1].toFixed(1)}" width="16" height="${(150 - Cc[1]).toFixed(1)}" fill="#B9844C" stroke="${C.woodD}" stroke-width="1.6"/>`;
    // chaque angle se touche dans toute son ouverture (zones transparentes, sans se chevaucher : 44 px même à 320 px)
    s += `<g data-tap="t:pente" tabindex="0" role="button" aria-label="La pente : 35 degrés">${sector(B, 96, 0, 35, "#fff", "none", { w: 0 }).replace(/fill="#fff"/, 'fill="#fff" fill-opacity=".01"')}${sector(B, 50, 0, 35, "#FCE2C6", C.given)}</g>` + T(B[0] + 76, B[1] - 18, "35°", { fs: 16, fw: 700, c: C.given });
    s += `<g data-tap="t:coin" tabindex="0" role="button" aria-label="Le coin à fabriquer">${sector(B, 64, 35, 180, "#fff", "none", { w: 0 }).replace(/fill="#fff"/, 'fill="#fff" fill-opacity=".01"')}${sector(B, 34, 35, 180, st.coin ? "#F7C6DA" : "#FBE3EE", C.ask, { w: st.coin ? 4 : 2.5 })}</g>` + T(B[0] - 20, B[1] - 48, "?", { fs: 22, fw: 700, c: C.ask });
    if (!st.coin) s += `<circle class="gh-pulse" pointer-events="none" cx="${B[0] - 16}" cy="${B[1] - 20}" r="12" fill="${C.ink}" opacity=".18"/>`;
    return s;
  }
  async function plan() {
    await inesScene();
    await new Promise(res => {
      const st = { coin: 0 };
      const P = openPanel({ title: "Le plan de la rampe", sub: "Inès", vb: [10, 40, 310, 140], fig: () => planFig(st), hint: "Touche l'angle à fabriquer.", text: ["La planche penche de 35° : c'est la pente. Le coin à couper est de l'autre côté."],
        hand: { t: { tap(k) { if (k === "coin") { st.coin = 1; sound.sfx("pop"); P.draw(); P.hint(""); P.msg("Oui : c'est ce coin qu'on coupe. On cherche sa mesure.", "ok"); P.btn("ok", { hidden: false }); } else { sound.sfx("soft"); P.msg("35°, c'est la pente : Inès la donne. Le coin à couper a un « ? ».", "warn"); } } } },
        buttons: [{ id: "ok", t: "Compris", main: true, hidden: true }], on: b => { if (b === "ok") { closePanel(); res(); } } }, "plan");
    });
  }

  /* ---------- 8. Bolt coupe à l'œil : la rampe bascule ---------- */
  async function rock(id, a) { for (const r of [5, -4, 3, -2, 0]) { sc.put(id, { html: rampeSVG(a, r) }); await sleep(110); } }
  async function oeil() {
    atelier({ toi: 300, bolt: 222, ines: true, face: "fier", scatter: true });
    sc.put("ines", { x: 54 }); sc.put("tom", { x: 20 });
    await go("ines", 300);
    await D.play([say("ra.oeil", 0), { do: async () => { await sc.to("bolt", { x: 360 }, 400); sound.sfx("saw"); ctx.dust(372, 150); await sleep(500); await sc.to("bolt", { x: 222 }, 500); } }]);
    sc.put("rampeK", { html: rampeSVG(128), x: 128, y: FLOOR, o: 0 }); sound.sfx("wood"); await sc.to("rampeK", { o: 1 }, 250);
    await D.play([{ do: () => rock("rampeK", 128) }, { do: () => face("oups") }, say("ra.oeil", 1), { do: () => rock("rampeK", 128) }, say("ra.oeil", 2), { do: () => face("joie") }, { wait: 700 }]);
    await sc.to("rampeK", { o: 0 }, 300); sc.del("rampeK");
  }

  /* ---------- 9. Le calcul : 3 façons de montrer, 3 paliers d'aide, la calculette (réglage de l'adulte) ---------- */
  async function calcul() {
    await inesScene(); sc.put("toi", { x: 300 }); sc.put("bolt", { x: 222 });
    if (pro().v === RAMPE.coin) return; // déjà trouvé (rechargement après la réponse)
    discover(S(), "soustraction"); unlock("soustraction");
    await new Promise(res => {
      let w = 0, st = SOUS[0].init(), v = "", n = 0, shown = false, done = false, calcOn = false, autre = 0;
      const A = { redraw: () => P.draw(), sound: k => sound.sfx(k), fast, msg: t => P.msg(t), hint: t => P.hint(t), value: () => +v || 0, done() { if (SOUS[w].done(st)) showPad(); } };
      const allowCalc = () => S().set.calc === "toujours" || (S().set.calc === "apres" && n >= 2);
      const txtOf = k => SCENES.find(s => s.id === "ca.soustraction").beats.filter(b => b.k === "carnet" && b.page === k + 1).map(b => b.t);
      const btns = () => done ? [{ id: "autre", t: "Explique autrement" }, { id: "scie", t: "Couper la planche", main: true }]
        : [{ id: "autre", t: "Explique autrement" }, { id: "calc", t: calcOn ? "Ranger la calculette" : "Calculette", hidden: !shown || !allowCalc() }, { id: "ok", t: "Vérifier", main: true, hidden: !shown }];
      const spec = () => ({ title: "Le carnet d'Odette", sub: "La soustraction" + (w ? ` · façon ${w + 1}` : ""), vb: SOUS[w].vb, text: txtOf(w), hint: done ? "" : SOUS[w].hint, fig: () => SOUS[w].fig(st, A), hand: SOUS[w].hand(st, A), buttons: btns(), on });
      function pad() {
        if (!shown) return;
        const ex = P.extra(`<div class="kp"><div class="kp-l" aria-live="polite">180° − 35° = <output class="kp-v${done ? " ok" : ""}">${esc(v || "?")}</output>°</div>${done ? "" : `<div class="kp-k" aria-label="Écrire le nombre">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button class="tb" data-d="${d}">${d}</button>`).join("")}<button class="tb" data-d="x" aria-label="Effacer un chiffre">⌫</button><button class="tb" data-d="0">0</button></div>`}${calcOn && !done ? `<div class="kp-c">Calculette : 180 <button class="tb" data-op="-" aria-label="moins">−</button><button class="tb" data-op="+" aria-label="plus">+</button> 35 <output class="kp-r"></output></div>` : ""}</div>`);
        ex.querySelectorAll("[data-d]").forEach(b => b.onclick = () => { const d = b.dataset.d; v = d === "x" ? v.slice(0, -1) : (v + d).replace(/^0+(?=\d)/, "").slice(0, 3); ex.querySelector(".kp-v").textContent = v || "?"; sound.sfx("tick"); if (w === 2) P.draw(); });
        ex.querySelectorAll("[data-op]").forEach(b => b.onclick = () => { const op = b.dataset.op; ex.querySelector(".kp-r").textContent = `= ${calc(180, op, 35)}`; ex.querySelectorAll("[data-op]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); });
      }
      function showPad() { if (shown) return; shown = true; P.btn("ok", { hidden: false }); P.btn("calc", { hidden: !allowCalc() }); pad(); const k = host.querySelector(".kp"); if (k) k.scrollIntoView({ block: "nearest" }); }
      function on(b) {
        if (b === "autre") { w = (w + 1) % 3; autre++; st = SOUS[w].init(); const m = P.el.querySelector(".p-msg"), mh = m.innerHTML, mc = m.className; P.set(spec()); m.innerHTML = mh; m.className = mc; host.scrollTop = 0; if (SOUS[w].done(st)) showPad(); else pad(); return; }
        if (b === "calc") { calcOn = !calcOn; P.btn("calc", { t: calcOn ? "Ranger la calculette" : "Calculette" }); pad(); return; }
        if (b === "scie") { closePanel(); res(); return; }
        if (b === "ok") {
          const x = v === "" ? NaN : +v, why = whySub(x);
          if (why.k === "vide") { P.msg("Écris d'abord un nombre avec les touches.", "warn"); return; }
          if (why.k === "ok") {
            done = true; sound.sfx("clac"); sound.buzz(30);
            record(S(), "soustraction", { aid: n ? Math.min(n, 3) : (autre ? 1 : 0), sit: "rampe", day: today() });
            keep({ v: RAMPE.coin, calcAid: n }); P.set(spec()); pad();
            P.msg("✓ Juste : 180° − 35° = 145°. Le coin fait 145°.", "ok"); return;
          }
          n++; sound.sfx("soft"); P.msg(palier(n, x), "warn"); P.btn("calc", { hidden: !allowCalc() });
          if (n >= 3) { v = ""; pad(); }
          const k = host.querySelector(".kp"); if (k) k.scrollIntoView({ block: "nearest" }); // le message et les touches, sans défiler
        }
      }
      const P = openPanel(spec(), "calcul");
    });
  }

  /* ---------- 10. La scie : régler, tirer la poignée ---------- */
  const SP = [SZ + 190, 156], PW = 34; // le point de la coupe sur le bord du haut de la planche ; sa largeur
  const rad = a => a * Math.PI / 180;
  const knobAt = a => [SP[0] + 112 * Math.cos(rad(a)), SP[1] - 112 * Math.sin(rad(a))];
  const handleAt = (a, pl = 0) => { const r = 74 - 56 * pl; return [SP[0] + r * Math.cos(rad(a)), SP[1] - r * Math.sin(rad(a))]; };
  let saw = { a: 90, pl: 0, busy: 0, cut: 0, tip: 0 };
  const target = () => pro().v || RAMPE.coin;
  function sawDraw() {
    const a = saw.a, [px, py] = SP, z = bz("saw"), live = !saw.cut;
    let s = `<path d="M${px - 96} ${py}A96 96 0 0 1 ${px + 96} ${py}" fill="none" stroke="#5b6270" stroke-width="2"/>`;
    for (let v = SAW.min; v <= SAW.max; v += 5) { const Lg = v % 30 === 0 ? 13 : v % 15 === 0 ? 9 : 5, c = Math.cos(rad(v)), sn = Math.sin(rad(v)); s += `<path d="M${(px + 96 * c).toFixed(1)} ${(py - 96 * sn).toFixed(1)}L${(px + (96 - Lg) * c).toFixed(1)} ${(py - (96 - Lg) * sn).toFixed(1)}" stroke="${C.ink}" stroke-width="1.5"/>`; }
    for (let v = SAW.min; v <= SAW.max; v += 30) { const c = Math.cos(rad(v)), sn = Math.sin(rad(v)); s += T(px + 74 * c, py - 74 * sn, v, { fs: 12, fw: 700, c: "#3b4250", cls: "dial" }); }
    s += live ? wood([[SZ + 20, py], [SZ + 340, py], [SZ + 340, py + PW], [SZ + 20, py + PW]]) : wood(keptPiece(SZ + 20, px, py, PW, saw.cut));
    const k = knobAt(a), c = Math.cos(rad(a)), sn = Math.sin(rad(a)), lo = [px - 50 * c, py + 50 * sn];
    s += `<path d="M${lo[0].toFixed(1)} ${lo[1].toFixed(1)}L${k[0].toFixed(1)} ${k[1].toFixed(1)}" stroke="#7d8593" stroke-width="${(4 + 3 * saw.pl).toFixed(1)}" stroke-linecap="round" opacity="${(.6 + .4 * saw.pl).toFixed(2)}"/>`;
    if (live) {
      const h = handleAt(a, saw.pl), ready = a === target();
      s += `<g data-drag="poignee" class="drag poignee" tabindex="0" role="button" aria-label="La poignée de la scie : tirer pour couper"><circle cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="24" fill="#fff" fill-opacity=".01"/>${ready ? `<circle class="halo" cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="22" fill="#F7E9CF"/>` : ""}<circle cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="15" fill="${C.ink}"/><path d="M${(h[0] - 6).toFixed(1)} ${(h[1] - 3).toFixed(1)}l6 7 6-7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>`;
      s += `<g data-drag="knob" class="drag bouton" tabindex="0" role="button" aria-label="Le bouton qui tourne la scie"><circle cx="${k[0].toFixed(1)}" cy="${k[1].toFixed(1)}" r="26" fill="#fff" fill-opacity=".01"/>${ready ? "" : `<circle class="halo" cx="${k[0].toFixed(1)}" cy="${k[1].toFixed(1)}" r="20" fill="#F7E9CF"/>`}<circle cx="${k[0].toFixed(1)}" cy="${k[1].toFixed(1)}" r="14" fill="#3b4250"/><path d="M${(k[0] - 7).toFixed(1)} ${(k[1] + 2).toFixed(1)}a7 7 0 1 1 3 5" fill="none" stroke="#fff" stroke-width="2.2"/></g>`;
      const gx = 40 + 30 * z;
      s += sbtn("moins", "−", SZ + 190 - gx, 248, 52, z) + measure(SZ + 190, 248, a + "°", "trouve") + sbtn("plus", "+", SZ + 190 + gx, 248, 52, z);
    }
    s += `<circle cx="${px}" cy="${py}" r="4" fill="${C.ink}"/>`;
    sc.put("saw", { html: s, o: 1 });
  }
  const sawZones = () => { const k = knobAt(saw.a), h = handleAt(saw.a); return [{ x: SP[0] - 100, y: SP[1] - 100, w: 200, h: 100 }, { x: k[0] - 28, y: k[1] - 28, w: 56, h: 56 }, { x: h[0] - 26, y: h[1] - 26, w: 52, h: 52 }, { x: SZ + 190 - 70 - 56 * bz("saw"), y: 248 - 30 * bz("saw"), w: 140 + 112 * bz("saw"), h: 60 * bz("saw") }]; };
  const tellTurn = () => D.play([sayId("r.tourne", "bolt", { vars: { a: target() + "°" }, at: knobAt(saw.a), avoid: sawZones(), hold: 1 })]);
  async function scie() {
    decor(); only([]); saw = { a: 90, pl: 0, busy: 0, cut: 0, tip: 0 };
    person("bolt", SZ + 362, 190); sawDraw(); await go("saw");
    ghost("scie", knobAt(90), knobAt(target()));
    await tellTurn();
    await wait("cut");
  }
  function turnTo(v) { const nv = clamp(Math.round(v), SAW.min, SAW.max); if (nv !== saw.a) { saw.a = nv; sound.sfx("tick"); } sawDraw(); }
  function readyCut() {
    if (saw.a !== target() || saw.tip) return; saw.tip = 1; stopGhost();
    const h = handleAt(saw.a); ghost("poignee", h, handleAt(saw.a, .9));
    D.play([sayId("r.tire", "bolt", { at: h, avoid: sawZones(), hold: 1 })]);
  }
  async function doCut() {
    if (saw.busy || saw.cut) return; saw.busy = 1; D.cut(); stopGhost();
    for (let i = 0; i <= 6; i++) { saw.pl = i / 6; sawDraw(); await sleep(35); }
    sound.sfx("saw"); sound.buzz(25); ctx.dust(SP[0], SP[1]); ctx.dust(SP[0] + 24, SP[1] + PW);
    saw.cut = saw.a; keep({ a: saw.a });
    sc.put("chute", { html: wood(chutePiece(SZ + 340, SP[0], SP[1], PW, saw.cut), { light: true }), x: 0, y: 0, o: 1 });
    saw.pl = 0; sawDraw();
    await sc.to("chute", { y: 140, o: 0 }, 420, "io"); sc.del("chute");
    const a = saw.cut, b = 180 + a / 2;
    sc.put("coins", { html: sector(SP, 22, 180, 180 + a, "none", C.found, { w: 3 }) + measure(SP[0] + 50 * Math.cos(rad(b)), SP[1] - 50 * Math.sin(rad(b)), a + "°", "trouve"), o: 1 });
    await sleep(1300);
    sc.del("coins"); saw.busy = 0; fire("cut");
  }

  /* ---------- 11. L'essai au skatepark : la rampe pose à plat, ou bascule ---------- */
  function skate() {
    decor(); only([]); proj();
    person("bolt", SK + 14, SKF); person("tom", SK + 44, SKF); person("toi", SK + 76, SKF); person("ines", SK + 106, SKF);
  }
  async function essai() {
    skate(); const a = pro().a || RAMPE.coin;
    await go("skate");
    sc.put("rampeK", { html: rampeSVG(a), x: RB[0], y: RB[1], o: 0 }); await sc.to("rampeK", { o: 1 }, 300); sound.sfx("wood");
    if (a === RAMPE.coin) { sound.sfx("clac"); face("joie"); await D.play([sayId("r.pose", "bolt"), { wait: 200 }]); return; }
    face("oups");
    await D.play([{ do: () => rock("rampeK", a) }, sayId("r.bascule", "bolt", { vars: { a, s: a + 35 }, long: 1 })]);
    const z = bz("skate"); sc.put("recoupe", { html: sbtn("recoupe", "Recouper", SK + 300, 90, 160, z), o: 1 });
    await D.play([sayId("r.recoupe", "bolt", { avoid: [{ x: SK + 300 - 80 * z, y: 90 - 24 * z, w: 160 * z, h: 48 * z }], hold: 1 })]);
    await wait("recoupe"); sc.del("recoupe"); D.cut(); sc.del("rampeK");
    keep({ a: null }); throw new Restart("scie");
  }

  /* ---------- 12. La voiture saute : la 1re grande victoire ---------- */
  async function jump() {
    sc.put("car", { html: car(0), x: SK + 130, y: SKF, o: 1 }); sound.sfx("whoosh");
    if (fast()) { const e = carAt(1); sc.put("car", { html: car(0), x: e.x, y: e.y }); }
    else await new Promise(res => {
      const T0 = performance.now(), dur = 2600;
      const step = n => { const k = Math.min(1, (n - T0) / dur), p = carAt(k); sc.put("car", { html: car(p.r), x: p.x, y: p.y }); if (k < 1) requestAnimationFrame(step); else res(); };
      requestAnimationFrame(step);
    });
    sound.sfx("clac"); sound.buzz(40);
  }
  async function voiture() {
    skate(); sc.put("rampeK", { html: rampeSVG(RAMPE.coin), x: RB[0], y: RB[1], o: 1 }); sc.put("car", { html: car(0), x: SK + 130, y: SKF, o: 1 });
    await go("skate", 0);
    await D.play([say("ra.voiture", 0), choice("ra.voiture", 1)]);
    face("surpris"); D.cut(); await go("jump", 500); await jump(); await go("skate", 700);
    if (!pro().win) keep({ win: Date.now() - (pro().t0 || Date.now()) });
    keep({ proj: Math.max(1, pro().proj || 0) }); proj(); sound.sfx("win"); face("danse");
    await D.play([say("ra.voiture", 2), say("ra.voiture", 3), { wait: 300 }]);
    for (;;) {
      const gap = 14, v = cam.vb, z = Math.min(bz("skate"), (v.w - 24 - gap) / 240), wE = 130 * z, wS = 110 * z, tot = wE + wS + gap;
      const x0 = clamp(RB[0] - tot / 2, v.x + 8, v.x + v.w - 8 - tot), y = v.y + 30 * z + 8; // une rangée dans la vue, au-dessus de la rampe
      sc.put("suite", { html: sbtn("encore", "Encore", x0 + wE / 2, y, 130, z) + sbtn("suite", "Suite", x0 + wE + gap + wS / 2, y, 110, z), o: 1 });
      clearOf({ x: x0 - 6, y: y - 24 * z - 6, w: wE + wS + gap + 12, h: 48 * z + 12 });
      const r = await Promise.race([wait("encore").then(() => "e"), wait("suite").then(() => "s")]); W.encore = W.suite = null; sc.del("suite");
      if (r === "s") break;
      face("surpris"); await go("jump", 400); await jump(); await go("skate", 600); sound.sfx("win"); face("danse");
    }
  }

  /* ---------- 13. La fiche pour Bolt : les 3 tampons ---------- */
  async function fiche() {
    skate(); sc.put("rampeK", { html: rampeSVG(RAMPE.coin), x: RB[0], y: RB[1], o: 1 });
    await go("skate", 0);
    face("reflechit"); await D.play([say("ra.pourquoi", 0), { wait: 200 }]);
    await new Promise(res => {
      let i = 0, errs = 0, word = 0;
      const order = [2, 0, 1], ROW = ["Cette ligne dit ce que le plan montre.", "Cette ligne dit ce qui est vrai partout.", "Cette ligne écrit le calcul."];
      const fig = () => {
        if (word || i === 1) return sector([80, 110], 50, 0, 35, "#FCE2C6", C.given) + sector([80, 110], 40, 35, 180, "#DCE9F6", C.found) + `<path d="M14 110H150" stroke="${C.ink}" stroke-width="2"/>` + T(146, 92, "35°", { fs: 14, fw: 700, c: C.given }) + T(74, 70, "145°", { fs: 14, fw: 700, c: C.found }) + T(240, 78, "ensemble :", { fs: 14, c: "#5f584b" }) + T(240, 100, "un demi-tour", { fs: 16, fw: 700 }) + T(240, 122, "180°", { fs: 16, fw: 700 });
        if (i >= 2) return `<rect x="25" y="46" width="270" height="30" rx="3" fill="${C.wood}" stroke="${C.woodD}" stroke-width="2"/><rect x="25" y="46" width="52" height="30" fill="#F5C9A0" stroke="${C.given}" stroke-width="2" stroke-dasharray="5 4"/>` + T(51, 61, "35°", { fs: 13, fw: 700, c: "#8a3f0c" }) + T(186, 61, "145°", { fs: 13, fw: 700, c: C.found }) + T(160, 108, "180° − 35° = 145°", { fs: 20, fw: 700, c: C.found });
        return `<path d="M20 120H300" stroke="${C.ink}" stroke-width="2"/><polygon points="120,120 240,36 248,48 137,120" fill="${C.wood}" stroke="${C.woodD}" stroke-width="2"/>` + sector([120, 120], 46, 0, 35, "#FCE2C6", C.given, { w: 3 }) + T(176, 108, "la pente : 35°", { fs: 14, fw: 700, c: C.given, an: "start" });
      };
      const rows = () => FICHE_RAMPE.map((f, k) => `<div class="fl${k === i ? " now" : ""}${k < i ? " done" : ""}"><span class="stamp${k < i ? " on" : ""}">${k < i ? esc(f.n) : ""}</span><span class="ln">${k <= i ? (k === 1 ? txt(f.l).replace("supplémentaires.", '<span class="nw"><button class="mot" data-mot="1">supplémentaires</button>.</span>') : txt(f.l)) : "…"}</span></div>`).join("");
      const tray = () => i < 3 ? `<div class="tray-box"><p class="lab">Quel tampon pour cette ligne ?</p><div class="tray">${order.filter(k => k >= i).map(k => `<button class="tampon" data-t="${k}">${esc(FICHE_RAMPE[k].n)}</button>`).join("")}</div></div>` : "";
      const draw = () => {
        const ex = P.extra(`<div class="fiche">${rows()}</div>${tray()}`);
        ex.querySelectorAll(".tampon").forEach(b => b.onclick = () => put(+b.dataset.t));
        const m = ex.querySelector("[data-mot]"); if (m) m.onclick = () => { word = 1; P.draw(); P.msg("Supplémentaires : ensemble, ils font un demi-tour, 180°.", "ok"); };
        if (errs >= 2) { const b = ex.querySelector(`.tampon[data-t="${i}"]`); if (b) b.classList.add("hint"); }
        const now = ex.querySelector(".fl.now") || ex.querySelector(".fl:last-child"); if (now && i > 0) now.scrollIntoView({ block: "nearest" });
        P.draw();
      };
      const put = k => {
        if (i >= 3) return;
        if (k === i) { i++; errs = 0; word = 0; sound.sfx("clac"); sound.buzz(20); P.msg(i === 3 ? "✓ La fiche est prête : 3 lignes, 3 tampons." : "", i === 3 ? "ok" : ""); if (i === 3) { P.hint(""); P.btn("ok", { hidden: false }); } draw(); return; }
        errs++; sound.sfx("soft"); P.msg(`${FICHE_RAMPE[k].why} ${ROW[i]}`, "warn"); draw();
      };
      const P = openPanel({ title: "La fiche pour Bolt", sub: "Pourquoi 145 ?", vb: [0, 26, 320, 112], fig, hint: "Lis la ligne, puis touche son tampon.", buttons: [{ id: "ok", t: "Donner à Bolt", main: true, hidden: true }],
        on: b => { if (b === "ok") { record(S(), "justifier", { aid: 1, sit: "rampe", day: today() }); record(S(), "plat", { aid: 1, sit: "rampe", day: today() }); store.save(); closePanel(); res(); } } }, "fiche-p");
      draw();
    });
    face("fier"); await D.play([say("ra.pourquoi", 1), say("ra.pourquoi", 2), { do: () => face("oups") }, say("ra.pourquoi", 3), { wait: 400 }]);
  }

  /* ---------- 14. La carte du quartier (simple : l'étape 5 la complète) ---------- */
  const PLACES = [["atelier", "L'atelier", 160, 118], ["skatepark", "Le skatepark", 66, 50], ["basket", "Le basket", 254, 50], ["parc", "Le parc", 66, 186], ["stade", "Le stade", 254, 186], ["marche", "Le marché", 160, 252]];
  /* La carte est un passage : on touche le lieu qui attend (il brille). next = ce lieu ; bg = la scène derrière. */
  async function carte(next = "atelier", bg = null) {
    if (bg) await bg(); else { skate(); sc.put("rampeK", { html: rampeSVG(RAMPE.coin), x: RB[0], y: RB[1], o: 1 }); await go("skate", 0); }
    if (["prologue", "rampe"].includes(S().story.moment)) { S().story.moment = "atelier"; store.save(); }
    await new Promise(res => {
      const n = pro().proj || 0, done = !!pro().atelier;
      const fig = () => `<path d="M16 118H304M160 30V252M66 50V186M254 50V186M66 50H254M66 186H254" stroke="#d8c9ab" stroke-width="10" stroke-linecap="round" fill="none"/>` + PLACES.map(([k, nm, x, y]) => {
        const on = k === "atelier" || k === "skatepark", sk = k === "skatepark", nx = k === next;
        return `<g data-tap="p:${k}" tabindex="0" role="button" aria-label="${nm}">${nx ? `<rect class="halo" x="${x - 60}" y="${y - 35}" width="120" height="70" rx="16" fill="#F7E9CF"/>` : ""}<rect x="${x - 52}" y="${y - 27}" width="104" height="54" rx="12" fill="${k === "atelier" ? "#F4C542" : on ? "#FFE48A" : "#D6D0C4"}" stroke="${C.ink}" stroke-width="${nx ? 3 : 1.6}"/>${T(x, sk ? y - 7 : y, nm, { fs: 13, fw: 700, c: on ? C.ink : "#5f584b" })}${sk ? [0, 1, 2, 3].map(i => `<circle cx="${x - 15 + i * 10}" cy="${y + 12}" r="3.6" fill="${i < n ? "#F4C542" : "#7b8290"}" stroke="${C.ink}" stroke-width="1"/>`).join("") : ""}</g>`;
      }).join("");
      const MSG = { atelier: done ? "L'atelier : rangé. Son enseigne brille." : "L'atelier : Bolt t'y attend.", skatepark: `Le skatepark : ${n} projecteur allumé sur 4. Chaque commande en rallume un.` + (next === "skatepark" ? " La suite arrive bientôt." : ""), basket: "Le basket : éteint pour l'instant.", parc: "Le parc : éteint pour l'instant.", stade: "Le stade : éteint pour l'instant.", marche: "Le marché : éteint pour l'instant." };
      const GOES = { atelier: !done };
      const P = openPanel({ title: "Le quartier", vb: [6, 8, 308, 280], fig, hint: next === "atelier" ? "Touche l'atelier : il brille." : "Touche un lieu.", text: [done ? "L'atelier est rangé. Le skatepark t'attend." : "La rampe d'Inès est finie. Le quartier t'attend."],
        hand: { p: { tap(k) { sound.sfx("pop"); if (k === next && GOES[k]) { closePanel(); res(); return; } P.msg(MSG[k]); } } },
        buttons: [{ id: "carnet", t: "Revoir le carnet" }], on: b => { if (b === "carnet") ctx.openCarnet && ctx.openCarnet(); } }, "carte");
    });
  }

  /* ---------- le lieu 0 : l'atelier (atelier.js) ---------- */
  const AT = createAtelier({ S, store, sound, fast, sleep, keep, pro, go, person, face, say, sayId, clearOf, openPanel, closePanel, page, wait, fire, D, sc, ghost, stopGhost, bz, atelier, carte, unlock });

  /* ---------- le déroulé ---------- */
  class Restart { constructor(at) { this.at = at; } }
  const STEP = {
    look, lettre, reveil, coffre, equerres,
    angle: async () => { atelier({ face: "fier", scatter: true }); await go("room", 0); await page("angle"); },
    ines, plan, oeil,
    degre: async () => { await inesScene(); await page("degre"); },
    demitour: async () => { await inesScene(); await page("demitour"); },
    calcul, scie, essai, voiture, fiche, carte: () => carte("atelier"),
    ...AT.STEP
  };
  async function play(from) {
    const id = ++run;
    let i = Math.max(0, STEPS.indexOf(from));
    while (i < STEPS.length && id === run) {
      const k = STEPS[i]; cur = k; keep({ at: k }); W = {};
      if (RAMPE_STEPS.includes(k) && S().story.moment === "prologue") { S().story.moment = "rampe"; store.save(); }
      if (ATELIER_STEPS.includes(k) && ["prologue", "rampe"].includes(S().story.moment)) { S().story.moment = "atelier"; store.save(); }
      ctx.onStep && ctx.onStep(k);
      try { await STEP[k](); }
      catch (e) { if (e instanceof Restart) { if (id !== run) return; i = STEPS.indexOf(e.at); continue; } throw e; }
      if (id !== run) return;
      i++;
    }
  }
  const GO = {
    choix: () => fire("choix"), coffre: () => fire("coffre"), recoupe: () => fire("recoupe"), encore: () => fire("encore"), suite: () => fire("suite"),
    moins: () => { if (!saw.cut && !saw.busy) { turnTo(saw.a - 1); readyCut(); } }, plus: () => { if (!saw.cut && !saw.busy) { turnTo(saw.a + 1); readyCut(); } }
  };
  let rep = null, repeated = false, plunge = 0;
  const stopRep = () => { clearTimeout(rep); clearInterval(rep); rep = null; };
  const HANDS = {
    go: {
      press: k => { stopRep(); repeated = false; if (k !== "moins" && k !== "plus") return; rep = setTimeout(() => { rep = setInterval(() => { repeated = true; GO[k](); }, 70); }, 400); },
      release: () => stopRep(),
      tap: k => { if ((k === "moins" || k === "plus") && repeated) { repeated = false; return; } GO[k] && GO[k](); }
    },
    eq: {
      move(_, p, dx, dy) { sc.put("eqSmall", { x: EQ.small0[0] + dx, y: EQ.small0[1] + dy }); },
      async drop() { const o = sc.get("eqSmall"); if (o && Math.hypot(o.x - EQ.big[0], o.y - EQ.big[1]) < 50) return HANDS.eq.tap(); await sc.to("eqSmall", { x: EQ.small0[0], y: EQ.small0[1] }, 260); },
      async tap() { if (!W.eq) return; await sc.to("eqSmall", { x: EQ.big[0], y: EQ.big[1] }, 420, "io", true); fire("eq"); }
    },
    knob: {
      move(_, p) { if (saw.cut || saw.busy) return; stopGhost(); const a = Math.atan2(SP[1] - p.y, p.x - SP[0]) * 180 / Math.PI; turnTo(a < -90 ? 180 : a); },
      drop() { readyCut(); },
      tap() { tellTurn(); }
    },
    poignee: {
      move(_, p, dx, dy) { if (saw.cut || saw.busy) return; const c = Math.cos(rad(saw.a)), s = Math.sin(rad(saw.a)); plunge = clamp(-(dx * c - dy * s) / 56, 0, 1); saw.pl = plunge; sawDraw(); },
      async drop() { const p = plunge; plunge = 0; if (p > .7) await doCut(); else { saw.pl = 0; sawDraw(); } },
      tap() { if (saw.a === target()) doCut(); else tellTurn(); } // un toucher ne coupe qu'à la bonne mesure ; tirer coupe toujours (c'est un choix)
    }
  };
  const E = {
    handlers: () => HANDS,
    start() { cam.world = PWORLD; decor(); const at = STEPS.includes(pro().at) ? pro().at : "look"; return play(at); },
    step: () => cur,
    refocus() { cam.to(F(frame), 0); if (cur === "scie" && sc.has("saw")) sawDraw(); },
    restart() { S().pro = null; store.save(); closePanel(); D.cut(); W = {}; sc.clear(); decor(); return play("look"); },
    jump(k) { closePanel(); D.cut(); stopGhost(); W = {}; return play(k); },
    stop() { run++; closePanel(); D.cut(); stopGhost(); W = {}; },
    panel: () => panel, fire, saw: () => saw, steps: STEPS, geo: { SP, SK, SZ }
  };
  return E;
}
