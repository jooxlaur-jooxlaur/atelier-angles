/* La scène d'essai des briques (étape 1) : elle fait marcher toutes les briques ensemble, au doigt.
   1. Poser la planche sur l'établi (glisser ou toucher).  2. La caméra va sur la scie : tourner le bouton à 45° (glisser, ou − / + : garder le doigt appuyé fait défiler).
   3. Tirer la poignée : la coupe (moteur repris de atelier.html).  4. Assembler : 2 pièces à a font 2a ; le coin ferme (90), bâille ou dépasse.
   Rien n'est compté dans les compétences : c'est un essai. L'étape en cours est gardée (S.essai) : un rechargement reprend au même endroit. */
import { bench, cross, sawSplit, polyAngles, corner, at, arcD, AMIN, R, DEG, clamp, P2 } from "./engine/geo.js";
import { wood, sbtn, T, pose, pasjuste, check, measure, C } from "./draw.js";
import { boltSVG, boltFace, boltFx } from "./bolt.js";
import { line } from "./dialogs.js";
import { RECIPES } from "./recipes.js";

const BX = 420, CX = 840;                     // les 3 coins du monde : la pièce (0), la scie (420), la table d'assemblage (840)
const B = bench();                            // la scie, en coordonnées de la zone B (comme atelier.html)
/* Ce que la caméra vise ; en portrait (écran étroit), un cadre plus serré : la scène grossit, chaque chose à toucher fait 44 px au moins. */
const FOCUS = { A: { x: 0, y: 20, w: 360, h: 270 }, B: { x: BX + 10, y: 18, w: 345, h: 268 }, C: { x: CX, y: 10, w: 360, h: 290 },
  An: { x: 28, y: 40, w: 324, h: 240 }, Bn: { x: BX + 96, y: 16, w: 252, h: 266 }, Cn: { x: CX + 78, y: 20, w: 204, h: 270 } };
const O = [CX + 250, 70], W = 30, L = 140;    // le coin de la table d'assemblage
const WAIT = [CX + 240, 255];                 // où attend la 2e pièce
const TARGET = RECIPES["coin-essai"].steps.find(s => s.g === "tourner").a; // la mesure de la commande (45)
export const WORLD = { x: -200, y: -320, w: 1600, h: 960 };
export const ESSAI = { BX, CX, B, FOCUS, O, W, L, WAIT };

export function createEssai(ctx) {
  const { scene: sc, cam, D, sound, store, ghost } = ctx;
  let st = null; // { step, a, cut, gone }
  const S = () => store.S;
  const keep = () => { S().essai = { ...st }; store.save(); };
  const F = k => FOCUS[k + (cam.aspect() < .8 ? "n" : "")] || FOCUS[k];
  const bz = k => clamp(58 / (48 * cam.unitPx(F(k))), .5, 1); // taille des boutons de la scène : ~58 px de haut à l'écran
  const say = (id, at, avoid, o = {}) => ({ say: line(id, { pseudo: S().pseudo || "toi", ...o.vars }), who: "bolt", at, avoid, hold: o.hold, pref: o.pref, long: !!(o.vars) });

  /* ---------- le décor (créé une fois) ---------- */
  function decor() {
    sc.put("bgA", { layer: "bg", html: `<rect x="-600" y="-400" width="1010" height="610" fill="#EBD9B8"/><rect x="-600" y="210" width="1010" height="600" fill="#C9A877"/><path d="M-600 210H410" stroke="#a88a5c" stroke-width="3"/>
      <rect x="40" y="40" width="70" height="56" rx="4" fill="#cfe4ef" stroke="#7A4E22" stroke-width="3"/><path d="M75 40V96M40 68H110" stroke="#7A4E22" stroke-width="2.5"/>
      <g><rect x="150" y="168" width="150" height="12" rx="2" fill="#B9844C" stroke="#7A4E22" stroke-width="2"/><rect x="160" y="180" width="10" height="44" fill="#9a6a38"/><rect x="280" y="180" width="10" height="44" fill="#9a6a38"/>${T(225, 196, "l'établi", { fs: 12, c: "#6b4a26" })}</g>` });
    sc.put("bgB", { layer: "bg", html: `<rect x="410" y="-400" width="420" height="1200" fill="#E9D6B4"/><rect x="${BX}" y="96" width="360" height="132" fill="#C9CED6" stroke="#9aa1ad" stroke-width="2"/><path d="M${BX} 120H${BX + 360}" stroke="#7d8593" stroke-width="5"/>` });
    sc.put("bgC", { layer: "bg", html: `<rect x="830" y="-400" width="900" height="1200" fill="#E4D2AE"/><rect x="${CX + 20}" y="30" width="330" height="190" rx="6" fill="#d7bf93" stroke="#a88a5c" stroke-width="2"/>` });
    sc.put("bolt", { html: boltSVG("dort"), x: 70, y: 250 });
  }
  const face = x => { const el = sc.el("bolt"); const f = el && el.querySelector(".b-face"); if (f) f.innerHTML = boltFace(x); const fx = el && el.querySelector(".b-fx"); if (fx) fx.innerHTML = boltFx(x); const b = el && el.querySelector(".bolt"); if (b) b.setAttribute("class", "bolt " + x); };

  /* ---------- la scie (zone B) ---------- */
  const knobPos = a => { const d = [-Math.cos(R(a)), Math.sin(R(a))]; return [BX + B.PV[0] + d[0] * 46, B.PV[1] + d[1] * 46]; };
  const upDir = a => [Math.cos(R(a)), -Math.sin(R(a))];
  const handlePos = (a, pl = 0) => { const d = upDir(a), r = 92 - 46 * pl; return [BX + B.PV[0] + d[0] * r, B.PV[1] + d[1] * r]; };
  function plankPoly() { // la planche sur la scie (avant ou après la coupe)
    if (!st.cut) return [[BX, B.y0], [BX + 270, B.y0], [BX + 270, B.y1], [BX, B.y1]];
    const c = cross(B, st.a, 1); return [[BX, B.y0], [BX + c.xt, B.y0], [BX + c.xb, B.y1], [BX, B.y1]];
  }
  function sawDraw(pl = 0) {
    const a = st.a, [px, py] = [BX + B.PV[0], B.PV[1]], cutOn = st.step === "tourner" || st.step === "couper", on = cutOn;
    let s = `<path d="${arcD(px, py, 62, 30, 150)}" fill="none" stroke="#5b6270" stroke-width="2"/>`;
    for (let v = AMIN; v <= 90; v += 5) [180 - v, v].forEach((th, j) => { if (v === 90 && j) return; const Lg = v % 15 === 0 ? 9 : 5, p = at(px, py, 62, th), q = at(px, py, 62 - Lg, th); s += `<path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}" stroke="${C.ink}" stroke-width="1.5"/>`; });
    // les nombres du cadran (seulement le côté qui sert) : on lit, on ne les touche pas (5 ronds collés de 15 en 15 se chevauchaient à 320 px)
    [30, 45, 60, 75, 90].forEach(v => { const p = at(px, py, 80, 180 - v); s += T(p[0], p[1], v, { fs: 12.5, fw: on ? 700 : 600, c: on ? "#3b4250" : "#8a909b" }); });
    s += wood(plankPoly());
    const c = cross(B, a, 1), d = upDir(a), t0 = [BX + c.xb - d[0] * 14, B.y1 - d[1] * 14], t1 = [BX + c.xt + d[0] * 10, B.y0 + d[1] * 10];
    s += `<path d="M${t0[0].toFixed(1)} ${t0[1].toFixed(1)}L${t1[0].toFixed(1)} ${t1[1].toFixed(1)}" stroke="#5b6270" stroke-width="${(3 + 3 * pl).toFixed(1)}" stroke-linecap="round" opacity="${(.55 + .45 * pl).toFixed(2)}"/>`;
    if (pl > 0) { const kx = BX + c.xt + (c.xb - c.xt) * pl, ky = B.y0 + B.w * pl; s += `<path d="M${BX + c.xt} ${B.y0}L${kx.toFixed(1)} ${ky.toFixed(1)}" stroke="#3a2a18" stroke-width="2.5"/>`; }
    // la mesure réglée, collée à son angle (bleu : c'est toi qui l'as réglée)
    if (cutOn && a < 90) { const m = at(BX + c.xt, B.y0, 30, 180 + a / 2); s += measure(m[0] - 6, B.y0 - 20, a + "°", "trouve"); }
    // le bras et la poignée
    const hp = handlePos(a, pl);
    s += `<path d="M${px} ${py}L${hp[0].toFixed(1)} ${hp[1].toFixed(1)}" stroke="#8a919c" stroke-width="7" stroke-linecap="round"/>`;
    s += `<g ${cutOn ? 'data-drag="handle" tabindex="0" role="button" aria-label="La poignée de la scie : tirer pour couper"' : 'pointer-events="none"'} class="${cutOn ? "drag poignee" : ""}"><circle cx="${hp[0].toFixed(1)}" cy="${hp[1].toFixed(1)}" r="26" fill="#fff" fill-opacity=".01"/>${st.step === "couper" ? `<circle class="halo" cx="${hp[0].toFixed(1)}" cy="${hp[1].toFixed(1)}" r="23" fill="#F7E9CF"/>` : ""}<circle cx="${hp[0].toFixed(1)}" cy="${hp[1].toFixed(1)}" r="17" fill="${cutOn ? C.ink : "#9aa1ad"}"/><path d="M${(hp[0] - 6).toFixed(1)} ${(hp[1] - 3).toFixed(1)}l6 7 6-7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>`;
    // le bouton qui tourne la scie
    if (on) {
      const kn = knobPos(a);
      s += `<path d="M${px} ${py}L${kn[0].toFixed(1)} ${kn[1].toFixed(1)}" stroke="${C.ink}" stroke-width="3"/>`;
      s += `<g data-drag="knob" class="drag bouton" tabindex="0" role="button" aria-label="Le bouton qui tourne la scie"><circle cx="${kn[0].toFixed(1)}" cy="${kn[1].toFixed(1)}" r="26" fill="#fff" fill-opacity=".01"/>${st.step === "tourner" ? `<circle class="halo" cx="${kn[0].toFixed(1)}" cy="${kn[1].toFixed(1)}" r="21" fill="#F7E9CF"/>` : ""}<circle cx="${kn[0].toFixed(1)}" cy="${kn[1].toFixed(1)}" r="15" fill="${C.ink}"/><path d="M${(kn[0] - 7).toFixed(1)} ${(kn[1] + 2).toFixed(1)}a7 7 0 1 1 3 5" fill="none" stroke="#fff" stroke-width="2.2"/></g>`;
      const z = bz("B"); s += sbtn("moins", "−", BX + 168, 250, 52, z) + sbtn("plus", "+", BX + 272, 250, 52, z);
    }
    s += `<circle cx="${px}" cy="${py}" r="5" fill="${C.ink}"/>`;
    sc.put("saw", { html: s });
  }

  /* ce que la bulle ne doit jamais couvrir sur la scie : le cadran et son bouton, la poignée, − / + */
  function sawZones() {
    const [px, py] = [BX + B.PV[0], B.PV[1]], hp = handlePos(st.a);
    return [{ x: px - 92, y: py - 14, w: 158, h: 108 }, // le cadran (sous le pivot), ses nombres et le bouton
      { x: hp[0] - 28, y: hp[1] - 28, w: 56, h: 56 }, { x: Math.min(px, hp[0]) - 6, y: Math.min(py, hp[1]) - 6, w: Math.abs(hp[0] - px) + 12, h: Math.abs(hp[1] - py) + 12 }, // la poignée et son bras
      { x: BX + 140, y: 224, w: 160, h: 52 }]; // − / +
  }

  /* ---------- la table d'assemblage (zone C) ---------- */
  const k = a => W / Math.tan(R(a));
  const p1 = a => [[-L, 0], [0, 0], [-k(a), W], [-L, W]];          // la 1re pièce, couchée, sa coupe au coin O
  const p2 = a => [[-L, 0], [0, 0], [-k(a), -W], [-L, -W]];        // la 2e : la même, retournée (elle se pose en tournant de 90°)
  function tableDraw() {
    const a = st.a;
    let s = pose(p2(45).map(([x, y]) => [O[0] + y, O[1] - x])); // la place de la 2e pièce : ombre pâle qui respire
    sc.put("slot", { html: st.step === "assembler" ? s : "" });
    sc.put("piece1", { html: wood(p1(a), { id: "p1" }), x: O[0], y: O[1] });
  }

  /* ---------- les étapes ---------- */
  async function go(step, fromLoad) {
    st.step = step; keep();
    D.cut();
    const fast = !!fromLoad;
    if (step === "planche") {
      sc.put("plank", { html: `<g data-drag="plank" class="drag" tabindex="0" role="button" aria-label="La planche"><rect x="-80" y="-20" width="160" height="40" fill="#fff" fill-opacity=".01"/>${wood([[-70, -8], [70, -8], [70, 8], [-70, 8]])}</g>`, x: 322, y: 160, r: -78, o: 1 });
      sc.put("benchSlot", { html: pose([[150, 150], [300, 150], [300, 168], [150, 168]]) });
      moveBolt(70, 250, fast);
      await cam.to(F("A"), fast ? 0 : 500);
      face("dort");
      await D.play([
        { wait: fast ? 50 : 500 },
        { do: async () => { face("joie"); sound.sfx("pop"); await sc.to("bolt", { y: 240 }, 160, "out"); await sc.to("bolt", { y: 250 }, 200, "back"); } },
        say("e.salut", [70, 150]),
        { do: () => { face("neutre"); ghost("planche", [322, 160], [225, 158]); } },
        say("e.planche", [322, 76], { x: 286, y: 76, w: 72, h: 168 }, { hold: 1 }) // la planche penchée et sa zone de prise
      ]);
    }
    if (step === "tourner" || step === "couper") {
      sc.del("benchSlot");
      sc.put("plank", { x: 225, y: 159, r: 0, o: 1 });
      moveBolt(BX + 46, 282, fast);
      sawDraw();
      await cam.to(F("B"), fast ? 0 : 700);
      face("neutre");
      if (step === "tourner") {
        const kn = knobPos(st.a);
        ghost("bouton", kn, knobPos(45));
        await D.play([say("e.tourne", kn, sawZones(), { hold: 1 })]);
      } else {
        const hp = handlePos(st.a);
        ghost("poignee", hp, handlePos(st.a, .9));
        await D.play([say("e.tire", hp, sawZones(), { hold: 1 })]);
      }
    }
    if (step === "assembler" || step === "fin") {
      sc.put("saw", { o: 0 });
      moveBolt(CX + 46, 290, fast);
      tableDraw();
      if (step === "assembler") sc.put("piece2", { html: `<g data-drag="piece2" class="drag" tabindex="0" role="button" aria-label="La 2e pièce">${wood(p2(st.a), { id: "p2" })}<rect x="${-L}" y="${-W - 10}" width="${L}" height="${W + 20}" fill="#fff" fill-opacity=".01"/></g>`, x: WAIT[0], y: WAIT[1], r: 0, o: 1 });
      await cam.to(F("C"), fast ? 0 : 700);
      if (step === "assembler") {
        await D.play([
          ...(fast ? [] : [{ do: () => face("fier") }, say("e.pareil", [WAIT[0] - L / 2, WAIT[1] - W - 8], tableZones())]),
          { do: () => { face("neutre"); ghost("piece", [WAIT[0] - L / 2, WAIT[1] - W / 2], [O[0] - W / 2, O[1] + L / 2]); } },
          say("e.assemble", [WAIT[0] - L / 2, WAIT[1] - W - 8], tableZones(), { hold: 1 })
        ]);
      } else { placed(true); result(true); }
    }
  }
  /* la table : le coin (la place qui respire) et la pièce qui attend */
  const tableZones = () => [{ x: O[0] - W - 4, y: O[1] - 4, w: W + 8, h: L + 8 }, { x: WAIT[0] - L - 4, y: WAIT[1] - W - 4, w: L + 8, h: W + 8 }, { x: O[0] - L, y: O[1] - 4, w: L, h: W + 8 }];
  /* la 2e pièce posée dans son coin */
  function placed(now) { sc.put("piece2", { html: wood(p2(st.a), { id: "p2" }), x: O[0], y: O[1], r: -90, o: 1 }); sc.put("slot", { html: "" }); if (!now) sound.sfx("wood"); }
  function result(fromLoad) {
    const a = st.a, cg = corner(O, W, a), ok = cg.closes;
    let s = "";
    if (ok) s = check(O[0] - 85, O[1] + 60, 1.4) + T(O[0] - 85, O[1] + 88, "Ça ferme", { fs: 16, fw: 700, c: C.ok }) + measure(O[0] - 85, O[1] + 120, "90°", "trouve"); // dans l'intérieur du coin, loin des 2 pièces
    else s = pasjuste(cg.poly) + measure(O[0] - 70, O[1] + 70, cg.sum + "°", "trouve");
    s += sbtn(ok ? "rejouer" : "encore", ok ? "Rejouer" : "Recommencer", CX + 172, 262, 168, bz("C"));
    sc.put("res", { html: s, o: 1 });
    if (fromLoad) { face(ok ? "joie" : "oups"); return; }
    if (ok) { sound.sfx("clac"); sound.buzz(40); face("danse"); setTimeout(() => sound.sfx("win"), 160); }
    else { sound.sfx("soft"); face("oups"); }
    const id = ok ? "e.ferme" : cg.sum < 90 ? "e.baille" : "e.chevauche";
    // la bulle parle du coin : au-dessus de lui, sans couvrir les pièces, la mesure ni le bouton
    const z = [{ x: O[0] - L, y: O[1] - 4, w: L + 4, h: W + 8 }, { x: O[0] - W - 4, y: O[1] - 4, w: W + 8, h: L + 8 }, { x: O[0] - 128, y: O[1] + 40, w: 90, h: 100 }, { x: CX + 86, y: 236, w: 172, h: 52 }];
    D.play([say(id, [O[0] - W / 2, O[1] - 6], z, { hold: 1, pref: "up", vars: { a: a + "°", s: cg.sum + "°" } })]);
  }

  /* ---------- les gestes ---------- */
  function moveBolt(x, y, now) {
    if (cam.aspect() < .8 && x > BX - 50) x -= 40; // écran étroit : Bolt tout entier hors du cadre de la scie et de la table, jamais coupé au bord
    if (now) sc.put("bolt", { x, y }); else sc.to("bolt", { x, y }, 700, "io");
  }
  function turnTo(v) { const nv = clamp(Math.round(v), AMIN, 90); if (nv !== st.a) { st.a = nv; sound.sfx("tick"); } sawDraw(); }
  /* La mesure demandée est réglée : la bulle passe à la poignée (la poignée marche aussi avant : couper à un autre angle est permis, le coin le dira). */
  function toCut() { if (st.a === TARGET && st.step === "tourner") go("couper"); }
  async function doCut(pl0 = 0) {
    if (st.busy) return;
    if (st.a >= 90) { sawDraw(); D.play([{ say: "D'abord, tourne la scie.", who: "bolt", at: knobPos(st.a), hold: 1 }]); return; }
    st.busy = 1; D.cut();
    if (pl0 < 1) await anim(260, t => sawDraw(pl0 + (1 - pl0) * t));
    sound.sfx("saw"); sound.buzz(25); ctx.dust(BX + cross(B, st.a, 1).xt, B.y0); ctx.dust(BX + cross(B, st.a, 1).xb, B.y1);
    // la chute (à droite de la lame) tombe dans le bac ; la planche garde le nouveau bout
    const cut = sawSplit(B, { endT: 270, endB: 270 }, st.a, 1);
    st.cut = 1; st.chute = polyAngles(cut.poly);
    sc.put("chute", { html: wood(cut.poly.map(([x, y]) => [x + BX, y]), { light: true }), x: 0, y: 0, o: 1 });
    sawDraw(1); await anim(200, t => sawDraw(1 - t));
    await sc.to("chute", { y: 140, o: 0 }, 420, "io");
    sc.del("chute");
    st.busy = 0; st.step = "assembler"; keep(); go("assembler");
  }
  const anim = (ms, f) => new Promise(res => { if (ctx.fast()) { f(1); return res(); } const t0 = performance.now(); const step = n => { const k = Math.min(1, (n - t0) / ms); f(k); if (k < 1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
  let plunge = 0;
  const H = {
    plank: {
      move(_, p, dx, dy) { sc.put("plank", { x: 322 + dx, y: 160 + dy, r: -78 + clamp(-dy, 0, 78) }); },
      async drop(_, p) { if (p && p.x > 130 && p.x < 320 && p.y > 110 && p.y < 210) return H.plank.tap(null, true); await sc.to("plank", { x: 322, y: 160, r: -78 }, 260); },
      async tap(_, dropped) {
        if (st.step !== "planche") return; D.cut(); ctx.stopGhost();
        await sc.to("plank", { x: 225, y: 159, r: 0 }, dropped ? 200 : 520, "io", true);
        sound.sfx("wood"); sound.buzz(20); sc.del("benchSlot");
        st.step = "tourner"; keep(); go("tourner");
      }
    },
    knob: {
      move(_, p) { const th = DEG(Math.atan2(p.y - B.PV[1], p.x - (BX + B.PV[0]))); turnTo(180 - th); },
      drop() { toCut(); },
      tap() { D.play([{ say: "Fais tourner le bouton.", who: "bolt", at: knobPos(st.a), hold: 1 }]); }
    },
    handle: {
      move(_, p, dx, dy) { const d = upDir(st.a); plunge = clamp(-(dx * d[0] + dy * d[1]) / 46, 0, 1); sawDraw(plunge); },
      async drop() { if (plunge > .8) await doCut(plunge); else { const p0 = plunge; await anim(180, t => sawDraw(p0 * (1 - t))); } plunge = 0; },
      tap() { doCut(0); }
    },
    piece2: {
      move(_, p, dx, dy) { sc.put("piece2", { x: WAIT[0] + dx, y: WAIT[1] + dy }); },
      async drop(_, p) { if (p && Math.hypot(p.x - (O[0] - W / 2), p.y - (O[1] + L / 2)) < 110) return H.piece2.tap(null, true); await sc.to("piece2", { x: WAIT[0], y: WAIT[1] }, 260); },
      async tap(_, dropped) {
        if (st.step !== "assembler") return; D.cut(); ctx.stopGhost();
        await sc.to("piece2", { x: O[0], y: O[1], r: -90 }, dropped ? 260 : 600, "io", true);
        placed(); st.step = "fin"; keep(); result(false);
      }
    },
    go: {
      moins() { turnTo(st.a - 1); }, plus() { turnTo(st.a + 1); },
      rejouer() { E.restart(); },
      encore() { sc.del("res"); sc.put("piece2", { o: 0 }); st = { step: "tourner", a: 90, cut: 0 }; keep(); sc.put("saw", { o: 1 }); go("tourner"); }
    }
  };

  /* − / + : un toucher = 1 degré ; garder le doigt appuyé fait défiler (après 0,4 s, un degré tous les 70 ms) */
  let rep = null, repeated = false;
  const stopRep = () => { clearTimeout(rep); clearInterval(rep); rep = null; };
  const E = {
    handlers: () => ({ ...H, go: {
      press: k => { stopRep(); repeated = false; if (k !== "moins" && k !== "plus") return; rep = setTimeout(() => { rep = setInterval(() => { repeated = true; H.go[k](); }, 70); }, 400); },
      release: () => stopRep(),
      tap: k => { if ((k === "moins" || k === "plus") && repeated) { repeated = false; toCut(); return; } H.go[k] && H.go[k](); if (k === "moins" || k === "plus") toCut(); }
    } }),
    start() {
      decor();
      const s0 = S().essai;
      st = s0 && ["planche", "tourner", "couper", "assembler", "fin"].includes(s0.step) ? { step: s0.step, a: clamp(+s0.a || 90, AMIN, 90), cut: s0.cut ? 1 : 0 } : { step: "planche", a: 90, cut: 0 };
      return go(st.step, st.step !== "planche");
    },
    restart() { ["res", "piece1", "piece2", "slot", "saw", "plank", "chute"].forEach(id => sc.del(id)); st = { step: "planche", a: 90, cut: 0 }; keep(); return go("planche"); },
    state: () => ({ ...st }),
    refocus() { // l'écran a tourné ou changé de taille : même cadre, Bolt à sa place
      if (!st) return; const k = { planche: "A", tourner: "B", couper: "B", assembler: "C", fin: "C" }[st.step];
      cam.to(F(k), 0); if (k === "B") sawDraw(); if (st.step === "fin") result(true); moveBolt(...{ A: [70, 250], B: [BX + 46, 282], C: [CX + 46, 290] }[k], true);
    }
  };
  return E;
}
