/* Le lieu 0 : l'atelier (quartier.md, sections 2 et 5 ; histoire.md, section 6 bis ; étape 4a).
   Après la carte : trier les chutes (estimer, l'équerre vérifie un coin qui a l'air droit), Ginette, nommer en 3 lettres,
   la démonstration ratée de Bolt au rapporteur, mesurer 2 pièces en 4 étapes, l'enseigne qui se rallume, le grand cahier des plans, la carte.
   Le calcul pur est dans engine/atelier.js (refait par tests/briques.mjs) ; les pages du carnet dans pages-atelier.js.
   Chaque panneau a « Revoir la page » (la page du carnet, puis on revient où on en était) et 3 paliers d'aide. */
import { C, T, esc } from "./draw.js";
import { f, pt, ang, sector, seg, poly } from "./figkit.js";
import { KINDS, KN, kindOf, CHUTES, squareSays, SQ_SAYS, triWhy, NOM_PIECES, NOM_ASKS, vertexOf, askName, nomWhy, RAP_PIECES, snapPose, rapWhy, rapCheck, rapAid, norm360 } from "./engine/atelier.js";
import { protSVG, place, numAt, toFig, loupe } from "./rapp.js";
import { record } from "./skills.js";
import { today } from "./save.js";

export const ATELIER_STEPS = ["tri", "ginette", "nommer", "demo", "mesure", "enseigne", "quartier"];
/* Ginette, la scie à onglet de Bolt, posée sur l'établi (elle reste dans l'atelier). */
const GIN = `<g data-k="ginette"><rect x="222" y="142" width="58" height="8" rx="2" fill="#6B7480" stroke="${C.ink}" stroke-width="1.5"/><path d="M272 142L248 116" stroke="#3b4250" stroke-width="5" stroke-linecap="round"/><circle cx="246" cy="122" r="15" fill="#C9CED6" stroke="${C.ink}" stroke-width="1.6"/><circle cx="246" cy="122" r="3" fill="${C.ink}"/><path d="M248 116l10 -8h8" fill="none" stroke="#C8336E" stroke-width="4" stroke-linecap="round"/></g>`;
/* L'équerre posée sur un côté (r), le coin au sommet V : vert pâle, comme l'outil (jamais de pointillés : ce n'est pas une erreur). */
const sqSVG = (V, r, L = 70) => { const a = pt(V, L, r), b = pt(V, L * .72, r + 90), p = pt(V, 11, r), q = pt(p, 11, r + 90), m = pt(V, 11, r + 90); return `<g opacity=".86">${poly([V, a, b], "#E3F0D8", { c: "#5F7E4B", w: 2 })}</g><path d="M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}L${f(m[0])} ${f(m[1])}" fill="none" stroke="${C.ink}" stroke-width="1.6"/>`; };
const ICON = { aigu: 35, droit: 90, obtus: 130, plat: 180 };

export function createAtelier(k) {
  const { sc, D, sound, fast } = k, S = k.S, pro = k.pro;
  const mode = () => (S().set && S().set.noms === "1" ? "1" : "3");
  const room = (o = {}) => { k.atelier(o); sc.put("ginette", { html: GIN, x: 0, y: 0, o: 1 }); };
  /* Un panneau qu'on peut quitter pour revoir la page du carnet, puis retrouver tel quel. */
  async function withPage(pid, run) { for (;;) { const r = await run(); if (r !== "page") return r; await k.page(pid, { review: true }); } }

  /* ---------- 1. Le tri des chutes (estimer ; l'équerre) ---------- */
  const TV = [160, 100], TR = 84;
  function chuteGeo(c) {
    const P = [[0, 0], pt([0, 0], TR, c.r), pt([0, 0], TR, c.r + c.a)];
    for (let q = -360; q <= 720; q += 90) if (q > c.r && q < c.r + c.a) P.push(pt([0, 0], TR, q));
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
    return [TV[0] - (Math.min(...xs) + Math.max(...xs)) / 2, TV[1] - (Math.min(...ys) + Math.max(...ys)) / 2];
  }
  const BINS = KINDS.map((d, i) => ({ k: d.k, n: d.n, x: 41 + i * 79 }));
  function triPanel(st) {
    return new Promise(res => {
      const c = () => CHUTES[st.i];
      const fig = () => {
        let s = "";
        for (const b of BINS) {
          const a = ICON[b.k], vx = b.x + (b.k === "plat" ? 0 : b.k === "obtus" ? 3 : -6), hl = st.hl === b.k;
          s += `<g data-tap="bac:${b.k}" class="sbtn" tabindex="0" role="button" aria-label="Le bac ${b.n}"><rect x="${b.x - 38}" y="${188}" width="76" height="60" fill="#fff" fill-opacity=".01"/>`;
          s += (hl ? `<rect class="halo" x="${b.x - 39}" y="187" width="78" height="62" rx="9" fill="#F7E9CF"/>` : "");
          (st.bins[b.k] || []).forEach((id, j) => { const cc = CHUTES.find(x => x.id === id); s += sector([b.x - 24 + j * 9, 196], 13, 0, Math.min(cc.a, 180), C.woodL, C.woodD, { w: 1.2 }); });
          s += `<rect x="${b.x - 35}" y="194" width="70" height="52" rx="6" fill="#B9844C" stroke="${C.woodD}" stroke-width="2"/>`;
          s += sector([vx, 216], 13, 0, a, "#F7E2C4", C.ink, { w: 1.5 }) + seg([vx, 216], pt([vx, 216], 15, 0), C.ink, 2) + seg([vx, 216], pt([vx, 216], 15, a), C.ink, 2);
          s += T(b.x, 234, b.n, { fs: 13, fw: 700, c: "#2B1C0E" }) + `</g>`;
        }
        if (st.i >= CHUTES.length) return s + T(160, 96, "Tout est rangé", { fs: 20, fw: 700, c: C.ok });
        const ch = c(), g = chuteGeo(ch), V = [g[0] + st.dx, g[1] + st.dy], R = TR * st.s;
        s += `<g opacity="${st.s < 1 ? (.3 + .7 * st.s).toFixed(2) : 1}">` + sector(V, R, ch.r, ch.r + ch.a, C.woodL, C.woodD, { w: 2 }) + seg(V, pt(V, R, ch.r), C.ink, 3) + seg(V, pt(V, R, ch.r + ch.a), C.ink, 3)
          + sector(V, 22 * st.s, ch.r, ch.r + ch.a, "#DCE9F6", C.found, { w: 2.5 }) + `<circle cx="${f(V[0])}" cy="${f(V[1])}" r="3.5" fill="${C.ink}"/></g>`;
        if (st.sq && st.s === 1) {
          s += sqSVG(V, ch.r);
          if (ch.a !== 90 && ch.a < 180) s += sector(V, 50, ch.r + Math.min(90, ch.a), ch.r + Math.max(90, ch.a), "#FFF2B3", "#C9A227", { w: 2 }); // l'écart entre l'équerre et le 2e côté
          if (ch.a === 90) { const q = pt(V, 46, ch.r + 45); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="13" fill="#fff" stroke="${C.ok}" stroke-width="1.5"/><path d="M${f(q[0] - 6)} ${f(q[1])}l4 4 8-9" fill="none" stroke="${C.ok}" stroke-width="3" stroke-linecap="round"/>`; }
        }
        if (ch.trap && !st.sq) s += T(TV[0], 18, "Bolt : « Droit ! Ça se voit ! »", { fs: 13, fw: 700, c: "#5f584b" });
        return s + `<circle data-drag="chute" class="drag" cx="${f(TV[0] + st.dx)}" cy="${f(TV[1] + st.dy)}" r="66" fill="#fff" fill-opacity=".01" tabindex="0" role="button" aria-label="Le morceau à ranger"/>`;
      };
      const sub = () => (st.i < CHUTES.length ? `Morceau ${st.i + 1} sur ${CHUTES.length}` : "Rangé");
      const back = () => { const dx = st.dx, dy = st.dy; if (fast()) { st.dx = st.dy = 0; P.draw(); return; } const t0 = performance.now(), an = n => { const q = Math.min(1, (n - t0) / 260); st.dx = dx * (1 - q); st.dy = dy * (1 - q); P.draw(); if (q < 1) requestAnimationFrame(an); }; requestAnimationFrame(an); };
      async function put(bac) {
        if (st.busy || st.i >= CHUTES.length) return;
        const ch = c(), why = triWhy(ch.a, bac, st.sq);
        if (!why) {
          st.busy = 1; sound.sfx("clac"); sound.buzz(20);
          record(S(), "estimer", { aid: Math.min(st.err, 3), sit: ch.id, day: today() });
          if (ch.trap) record(S(), "equerre", { aid: st.sqFirst ? 0 : 1, sit: "chute", day: today() });
          P.msg(`✓ ${KN[bac].n} : ${KN[bac].s}.`, "ok");
          const b = BINS.find(x => x.k === bac), tx = b.x - TV[0], ty = 196 - TV[1];
          if (!fast()) { const x0 = st.dx, y0 = st.dy, t0 = performance.now(); await new Promise(r => { const an = n => { const q = Math.min(1, (n - t0) / 420); st.dx = x0 + (tx - x0) * q; st.dy = y0 + (ty - y0) * q; st.s = 1 - .85 * q; P.draw(); if (q < 1) requestAnimationFrame(an); else r(); }; requestAnimationFrame(an); }); }
          (st.bins[bac] = st.bins[bac] || []).push(ch.id);
          st.i++; st.err = 0; st.sq = 0; st.sqFirst = 0; st.hl = null; st.dx = st.dy = 0; st.s = 1; st.busy = 0; k.keep({ tri: st.i, bins: st.bins });
          if (st.i >= CHUTES.length) { P.set({ sub: sub(), hint: "" }); P.msg("✓ Tout est rangé : 7 morceaux, 4 bacs.", "ok"); P.btn("eq", { hidden: true }); P.btn("fin", { hidden: false }); return; }
          P.set({ sub: sub(), hint: CHUTES[st.i].trap ? "Bolt l'avait rangé à l'œil. Vérifie." : "Glisse le morceau dans son bac." }); P.btn("eq", { t: "Poser l'équerre", hidden: false });
          return;
        }
        st.err++; sound.sfx("soft"); back();
        if (st.err >= 2) st.hl = kindOf(ch.a);
        if (ch.trap && bac === "droit" && !st.sq) { st.hl = null; P.msg(why, "warn"); P.draw(); return; } // d'abord l'équerre : la vraie preuve
        P.msg(st.err >= 3 ? `Ce n'est pas grave. Ce coin va dans « ${KN[kindOf(ch.a)].n} » : touche ce bac.` : st.err === 2 ? `${why} Le bon bac brille.` : why, "warn");
        P.draw();
      }
      const on = b => {
        if (b === "page") { k.closePanel(); res("page"); return; }
        if (b === "fin") { k.closePanel(); res("fin"); return; }
        if (b === "eq") { st.sq = st.sq ? 0 : 1; if (st.sq && !st.err && c().trap) st.sqFirst = 1; sound.sfx("pop"); P.btn("eq", { t: st.sq ? "Enlever l'équerre" : "Poser l'équerre" }); P.msg(st.sq ? SQ_SAYS[squareSays(c().a)] : ""); P.draw(); }
      };
      const P = k.openPanel({ title: "Les morceaux de Bolt", sub: sub(), vb: [0, 4, 320, 248], fig,
        hint: st.i >= CHUTES.length ? "" : CHUTES[st.i].trap ? "Bolt l'avait rangé à l'œil. Vérifie." : "Glisse le morceau dans son bac.",
        text: ["Aigu, droit, obtus ou plat ? Compare le coin avec un coin droit."],
        hand: {
          chute: { move(_, p) { if (st.busy) return; st.dx = p.x - TV[0]; st.dy = p.y - TV[1]; P.draw(); },
            drop(_, p) { if (st.busy) return; if (p && p.y > 182) { const b = BINS.find(x => Math.abs(p.x - x.x) <= 39); if (b) { put(b.k); return; } } back(); },
            tap() { P.msg("Glisse le morceau dans un bac. Ou touche le bac."); } },
          bac: { tap: kk => put(kk) }
        },
        buttons: [{ id: "page", t: "Revoir la page" }, { id: "eq", t: "Poser l'équerre", hidden: st.i >= CHUTES.length }, { id: "fin", t: "Fini", main: true, hidden: st.i < CHUTES.length }], on }, "tri");
    });
  }
  async function tri() {
    room({ face: "fier", scatter: true }); await k.go("room", 0);
    if (!(pro().tri > 0)) {
      await D.play([k.say("at.tri", 0), { do: () => k.face("oups") }, k.say("at.tri", 1), { wait: 200 }]);
      await k.page("estimer");
    }
    const st = { i: Math.min(pro().tri || 0, CHUTES.length), bins: pro().bins || {}, err: 0, sq: 0, sqFirst: 0, hl: null, dx: 0, dy: 0, s: 1, busy: 0 };
    await withPage("estimer", () => triPanel(st));
    room({ face: "joie" }); await k.go("room", 0); sound.sfx("win");
    await D.play([k.sayId("a.trie", "bolt"), { wait: 200 }]);
  }

  /* ---------- 2. Ginette ---------- */
  async function ginette() {
    room({ bolt: 200 }); await k.go("etabli", 0);
    await sc.to("bolt", { x: 262 }, 600, "io"); k.face("joie");
    await D.play([k.say("at.ginette", 0), { do: () => k.face("amour") }, k.say("at.ginette", 1), { wait: 200 }]);
  }

  /* ---------- 3. Nommer en 3 lettres (ou 1 lettre : réglage de l'adulte) ---------- */
  /* Chaque pièce : un coin de 60°, les lettres au coin et au bout des côtés ; posée dans sa case, tournée à la 3e demande. */
  const NX = [56, 160, 264], NROT = [[120, 180, 120], [0, 300, 240]]; // tournées de 120° à la 3e demande ; lettres à 54 au moins les unes des autres (calculé)
  function nomGeo(p, i, turned) {
    const rot = NROT[turned ? 1 : 0][i], R = 62, V0 = [0, 0], A0 = pt(V0, R, rot), B0 = pt(V0, R, rot + 60);
    const g = [(V0[0] + A0[0] + B0[0]) / 3, (V0[1] + A0[1] + B0[1]) / 3], off = [NX[i] - g[0], 112 - g[1]], tr = q => [q[0] + off[0], q[1] + off[1]];
    return { V: tr(V0), A: tr(A0), B: tr(B0), rot, mid: [NX[i], 112] };
  }
  function nomPanel(st) {
    return new Promise(res => {
      const ask = () => NOM_ASKS[st.q], want = () => vertexOf(ask());
      const fig = () => {
        let s = "";
        NOM_PIECES.forEach((p, i) => {
          if (st.gone === p.id) return;
          const g = nomGeo(p, i, st.q >= 2), out = (q, d = 17) => { const v = [q[0] - g.mid[0], q[1] - g.mid[1]], n = Math.hypot(...v) || 1; return [q[0] + v[0] / n * d, q[1] + v[1] / n * d]; };
          const hl = st.hl === p.id;
          s += `<g data-tap="pc:${p.id}" tabindex="0" role="button" aria-label="La pièce dont le coin est ${p.corner}"><circle cx="${NX[i]}" cy="112" r="50" fill="#fff" fill-opacity=".01"/>`;
          if (hl) s += `<circle class="halo" cx="${NX[i]}" cy="112" r="50" fill="#F7E9CF"/>`;
          s += sector(g.V, 62, g.rot, g.rot + 60, C.woodL, C.woodD, { w: 2 }) + seg(g.V, g.A, C.ink, 3) + seg(g.V, g.B, C.ink, 3);
          for (const [q, l] of [[g.V, p.corner], [g.A, p.a], [g.B, p.b]]) {
            const o = out(q), corner = l === p.corner;
            s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3.5" fill="${C.ink}"/>`;
            if (corner && st.ring) s += `<circle cx="${f(o[0])}" cy="${f(o[1])}" r="12" fill="#FBE3EE" stroke="${C.ask}" stroke-width="2"/>`;
            s += T(o[0], o[1], l, { fs: 18, fw: 700, c: corner && st.ring ? C.ask : C.ink });
          }
          s += `</g>`;
        });
        return s;
      };
      const text = () => [`Bolt : « Passe-moi la pièce ^${askName(ask(), mode())}^ ! »`];
      async function pick(id) {
        if (st.busy || st.q >= NOM_ASKS.length) return;
        const p = NOM_PIECES.find(x => x.id === id), why = nomWhy(mode() === "1" ? want() : ask(), p);
        if (!why) {
          st.busy = 1; sound.sfx("clac"); sound.buzz(20);
          record(S(), "nommer", { aid: Math.min(st.err, 3), sit: ask() + (st.q >= 2 ? "-tourne" : ""), day: today() });
          P.msg(mode() === "1" ? `✓ Le coin ${p.corner} : c'est cette pièce.` : `✓ ^${ask()}^ : ${p.corner} est au milieu. C'est le coin.`, "ok");
          st.gone = id; P.draw(); await k.sleep(900);
          st.q++; st.err = 0; st.hl = null; st.ring = 0; st.gone = null; st.busy = 0; k.keep({ nom: st.q });
          if (st.q >= NOM_ASKS.length) { P.set({ sub: "3 pièces passées", text: ["Le coin est toujours la lettre du milieu."], hint: "" }); P.msg("✓ Bolt a ses 3 pièces.", "ok"); P.btn("fin", { hidden: false }); return; }
          P.set({ sub: `Pièce ${st.q + 1} sur 3`, text: text(), hint: st.q >= 2 ? "Les pièces ont tourné. Leur nom, lui, ne change pas." : "Touche la pièce que Bolt demande." }); P.msg("");
          return;
        }
        st.err++; sound.sfx("soft");
        if (st.err >= 2) st.ring = 1;
        if (st.err >= 3) st.hl = NOM_PIECES.find(x => x.corner === want()).id;
        P.msg(st.err >= 3 ? `Ce n'est pas grave : c'est la pièce dont le coin est ${want()}. Elle brille.` : st.err === 2 ? `${why} Les coins sont entourés.` : why, "warn"); P.draw();
      }
      const P = k.openPanel({ title: "Passe-moi la pièce", sub: st.q >= NOM_ASKS.length ? "3 pièces passées" : `Pièce ${st.q + 1} sur 3`, vb: [0, 40, 320, 150], fig, text: text(),
        hint: st.q >= 2 ? "Les pièces ont tourné. Leur nom, lui, ne change pas." : "Touche la pièce que Bolt demande.",
        hand: { pc: { tap: id => pick(id) } },
        buttons: [{ id: "page", t: "Revoir la page" }, { id: "fin", t: "Fini", main: true, hidden: st.q < NOM_ASKS.length }],
        on: b => { if (b === "page" || b === "fin") { k.closePanel(); res(b); } } }, "nom");
    });
  }
  async function nommer() {
    room({ bolt: 262 }); await k.go("etabli", 0);
    if (!(pro().nom > 0)) {
      const m = mode();
      await D.play(m === "1" ? [k.sayId("a.nom1", "bolt", { vars: { n: askName(NOM_ASKS[0], "1") } }), { wait: 200 }] : [k.say("at.nommer", 0), k.say("at.nommer", 1), { wait: 200 }]);
      await k.page("nommer");
    }
    const st = { q: Math.min(pro().nom || 0, NOM_ASKS.length), err: 0, hl: null, ring: 0, gone: null, busy: 0 };
    await withPage("nommer", () => nomPanel(st));
  }

  /* ---------- 4. Bolt montre le rapporteur… et se trompe 2 fois (en se trompant, il montre les 2 pièges) ---------- */
  const DV = [176, 147], DS = .36;
  const dPiece = sector(DV, 72, 0, 120, C.woodL, C.woodD, { w: 2 }) + seg(DV, pt(DV, 72, 0), C.ink, 2.5) + seg(DV, pt(DV, 72, 120), C.ink, 2.5) + `<circle cx="${DV[0]}" cy="${DV[1]}" r="2.5" fill="${C.ink}"/>`;
  async function demo() {
    room({ bolt: 262 }); await k.go("demo", 0);
    const zone = { x: DV[0] - 64, y: DV[1] - 70, w: 140, h: 80 };
    sc.put("piece", { html: dPiece, o: 0 }); await sc.to("piece", { o: 1 }, 250);
    sc.put("prot", { html: protSVG({ r: 140 }), x: DV[0] + 26, y: DV[1] - 10, s: DS, r: 0, o: 0 });
    await D.play([k.say("at.rapporteur", 0, { avoid: [zone] }), { do: async () => { sound.sfx("pop"); await sc.to("prot", { o: 1 }, 300); } }, { wait: 500 },
      { do: () => k.face("reflechit") }, k.say("at.rapporteur", 1, { avoid: [zone] }), { wait: 300 },
      { do: async () => { k.face("oups"); await sc.to("prot", { x: DV[0], y: DV[1] }, 600, "io", true); sc.put("prot", { html: protSVG({ r: 140, row: "out", aid: 0, lit: 60, hi: 60 }) }); sound.sfx("tick"); } },
      { wait: 400 }, k.say("at.rapporteur", 2, { avoid: [zone] }), { do: () => k.face("reflechit") }, { wait: 500 }]);
    sc.put("prot", { html: protSVG({ r: 140, row: "in", aid: 0, lit: 120, hi: 120 }) }); sound.sfx("pop");
    await k.sleep(1200);
    await k.page("rapporteur");
  }

  /* ---------- 5. Mesurer 2 pièces : la croix sur le coin, le 0 sur un côté, suivre la rangée, lire ---------- */
  const MR = 140, MV = { r1: [160, 178], r2: [160, 178] }, MSTART = { r1: [222, 132, 15], r2: [98, 132, 345] }; // le rapporteur en grand : ses nombres lisibles
  function mesPanel(st) {
    return new Promise(res => {
      const pc = () => RAP_PIECES[st.p], V = () => MV[pc().id];
      const aid = () => (st.err >= 2 ? 0 : st.aid);
      const onV = () => Math.hypot(st.x - V()[0], st.y - V()[1]) < .5;
      const hint = () => st.ph === "est" ? "Plus fermé ou plus ouvert qu'un coin droit ?" : st.ph === "pose" ? (onV() ? "2. Tourne avec le rond : le 0 sur un côté." : "1. Glisse le rapporteur : la croix sur le coin.")
        : st.ph === "suit" ? "3. Suis la rangée qui part de 0, jusqu'au 2e côté." : st.ph === "lire" ? "4. Lis le nombre au bout du 2e côté." : "";
      const fig = () => {
        const P0 = pc(), Vv = V(), on1 = st.pose && st.pose.on === P0.s1, on2 = st.pose && st.pose.on === P0.s2;
        let s = sector(Vv, 150, Math.min(P0.s1, P0.s2), Math.max(P0.s1, P0.s2), "#F1D2A6", C.woodD, { w: 2 });
        s += seg(Vv, pt(Vv, 150, P0.s1), on1 ? C.found : C.ink, on1 ? 4 : 3) + seg(Vv, pt(Vv, 150, P0.s2), on2 ? C.found : C.ink, on2 ? 4 : 3);
        if (st.sqShow) s += sqSVG(Vv, P0.s1 === 180 ? 90 : P0.s1, 64);
        if (st.ph === "fin") { const m = (P0.s1 + P0.s2) / 2; s += sector(Vv, 40, Math.min(P0.s1, P0.s2), Math.max(P0.s1, P0.s2), "#DCE9F6", C.found, { w: 3 }); s += T(...pt(Vv, 60, m), `${P0.a}°`, { fs: 18, fw: 700, c: C.found }); }
        if (st.ph === "est") return s + `<circle cx="${Vv[0]}" cy="${Vv[1]}" r="4" fill="${C.ink}"/>`;
        if (!onV() && st.ph === "pose") s += `<circle class="halo" cx="${Vv[0]}" cy="${Vv[1]}" r="13" fill="#F7E9CF"/>`;
        s += `<circle cx="${Vv[0]}" cy="${Vv[1]}" r="4" fill="${C.ink}"/>`;
        const row = st.pose ? st.pose.row : null, A = aid();
        s += place(st.x, st.y, st.th, protSVG({ r: MR, row: st.ph === "pose" ? null : row, aid: st.ph === "pose" ? 2 : A, lit: st.ph === "suit" ? Math.floor(st.n / 10) * 10 : st.ph === "lire" || st.ph === "fin" ? (A === 0 ? st.pose.read : -1) : -1, hi: st.err >= 3 ? st.pose.read : null, glowCross: st.ph === "pose" && !onV(), glowFoi: !!st.pose }));
        /* la loupe : la croix sous le doigt, pendant qu'on glisse (le doigt la cache), dans le coin le plus loin d'elle. Pour lire : la loupe à côté de « Je lis » (pad). */
        if (st.ph === "pose" && st.mv) s += loupe(s, st.x, st.y, st.x < 160 ? 278 : 42, 54, 40, 2.4);
        if (st.ph === "suit") { const q = toFig(st.x, st.y, st.th, numAt(st.n, st.pose.row, MR)); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="11" fill="none" stroke="${C.found}" stroke-width="3"/>`; }
        if (st.ph === "pose") {
          const body = []; for (let t = 0; t <= 180; t += 15) body.push(toFig(st.x, st.y, st.th, [MR * Math.cos(t * Math.PI / 180), -MR * Math.sin(t * Math.PI / 180)]));
          body.push(toFig(st.x, st.y, st.th, [-MR, 16]), toFig(st.x, st.y, st.th, [MR, 16]));
          s += `<polygon data-drag="rap" class="drag" points="${body.map(q => f(q[0]) + "," + f(q[1])).join(" ")}" fill="#fff" fill-opacity=".01" tabindex="0" role="button" aria-label="Le rapporteur : le glisser"/>`;
          const kn = toFig(st.x, st.y, st.th, [0, -MR - 16]);
          s += `<g data-drag="tourne" class="drag" tabindex="0" role="button" aria-label="Le rond pour tourner le rapporteur"><circle cx="${f(kn[0])}" cy="${f(kn[1])}" r="26" fill="#fff" fill-opacity=".01"/>${onV() ? `<circle class="halo" cx="${f(kn[0])}" cy="${f(kn[1])}" r="20" fill="#F7E9CF"/>` : ""}<circle cx="${f(kn[0])}" cy="${f(kn[1])}" r="12" fill="#3b4250"/><path d="M${f(kn[0] - 6)} ${f(kn[1] + 2)}a6 6 0 1 1 3 5" fill="none" stroke="#fff" stroke-width="2"/></g>`;
        }
        if (st.ph === "suit") {
          const q = toFig(st.x, st.y, st.th, numAt(st.n, st.pose.row, MR));
          s += `<circle data-drag="suit" class="drag" cx="${f(q[0])}" cy="${f(q[1])}" r="26" fill="#fff" fill-opacity=".01" tabindex="0" role="button" aria-label="Le rond bleu : suivre la rangée"/>`;
          if (!st.used) s += `<circle class="gh-pulse" pointer-events="none" cx="${f(q[0])}" cy="${f(q[1])}" r="14" fill="${C.found}" opacity=".25"/>`;
        }
        return s;
      };
      const btns = () => st.ph === "est" ? [{ id: "page", t: "Revoir la page" }, { id: "ferme", t: "Plus fermé" }, { id: "ouvert", t: "Plus ouvert" }]
        : st.ph === "lire" ? [{ id: "page", t: "Revoir la page" }, { id: "ok", t: "Vérifier", main: true }]
        : st.ph === "fin" ? [{ id: "next", t: st.p + 1 < RAP_PIECES.length ? "Pièce suivante" : "Fini", main: true }]
        : [{ id: "page", t: "Revoir la page" }];
      const spec = () => ({ title: "Mesurer au rapporteur", sub: `Pièce ${st.p + 1} sur ${RAP_PIECES.length}`, vb: [0, 10, 320, 210], fig, hint: hint(), text: [], buttons: btns(), on, hand: HAND });
      function pad() {
        if (st.ph !== "lire") { P.extra(""); return; }
        const ex = P.extra(`<div class="kp"><div class="kp-l lpw" aria-live="polite"><svg class="kp-lp" aria-hidden="true" viewBox="${lpBox().join(" ")}">${fig()}</svg>Je lis : <output class="kp-v">${esc(st.v || "?")}</output>°</div><div class="kp-k" aria-label="Écrire le nombre">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button class="tb" data-d="${d}">${d}</button>`).join("")}<button class="tb" data-d="x" aria-label="Effacer un chiffre">⌫</button><button class="tb" data-d="0">0</button></div></div>`);
        ex.querySelectorAll("[data-d]").forEach(b => b.onclick = () => { const d = b.dataset.d; st.v = d === "x" ? st.v.slice(0, -1) : (st.v + d).replace(/^0+(?=\d)/, "").slice(0, 3); ex.querySelector(".kp-v").textContent = st.v || "?"; sound.sfx("tick"); });
      }
      /* la loupe de lecture : le bout du 2e côté, la rangée et ses graduations, 3 fois plus grands (sur un téléphone, les nombres du rapporteur sont petits) */
      const lpBox = () => { const rr = st.pose.row === "out" ? 118 : 104, a = st.pose.row === "out" ? 180 - st.pose.read : st.pose.read, q = toFig(st.x, st.y, st.th, [Math.cos(a * Math.PI / 180) * rr, -Math.sin(a * Math.PI / 180) * rr]); return [q[0] - 17, q[1] - 17, 34, 34].map(v => +v.toFixed(1)); };
      const redraw = () => { P.draw(); const l = document.querySelector("#pnl .kp-lp"); if (l) l.innerHTML = fig(); };
      const go = ph => { st.ph = ph; P.set(spec()); pad(); };
      function aligned() {
        if (!onV()) return;
        const sp = snapPose(st.th, pc().s1, pc().s2, 14);
        if (!sp) { P.msg("Tourne encore : la ligne du 0 sur un côté."); return; }
        st.th = sp.th; st.pose = sp; sound.sfx("clac"); sound.buzz(15);
        P.msg("✓ La croix sur le coin, le 0 sur un côté.", "ok");
        st.n = 0; go(aid() === 2 ? "lire" : "suit");
      }
      const HAND = {
        rap: {
          move(_, p, dx, dy) { if (st.ph !== "pose") return; if (!st.mv) { st.mv = 1; st.bx = st.x; st.by = st.y; } st.x = st.bx + dx; st.y = st.by + dy; st.pose = null; P.draw(); },
          drop() {
            if (st.ph !== "pose") return; st.mv = 0; const Vv = V(), d = Math.hypot(st.x - Vv[0], st.y - Vv[1]);
            st.x = Math.max(10, Math.min(310, st.x)); st.y = Math.max(60, Math.min(214, st.y));
            if (d <= 22) { st.x = Vv[0]; st.y = Vv[1]; sound.sfx("pop"); P.msg(""); P.hint(hint()); P.draw(); aligned(); return; }
            P.msg(d <= 60 ? "Presque : la croix exactement sur le coin." : ""); P.hint(hint()); P.draw();
          },
          tap() { if (st.ph !== "pose") return; P.msg("Glisse le rapporteur : sa croix sur le coin de la pièce."); }
        },
        tourne: {
          move(_, p) { if (st.ph !== "pose") return; st.th = norm360(Math.round(ang([st.x, st.y], [p.x, p.y]) - 90)); st.pose = null; P.draw(); },
          drop() { if (st.ph !== "pose") return; P.draw(); if (onV()) aligned(); else P.msg("D'abord la croix sur le coin."); },
          tap() { if (st.ph !== "pose") return; if (!onV()) { P.msg("D'abord la croix sur le coin."); return; } const sp = snapPose(st.th, pc().s1, pc().s2, 360); st.th = sp.th; P.draw(); aligned(); }
        },
        suit: {
          move(_, p) { if (st.ph !== "suit") return; st.used = 1; const lam = norm360(ang([st.x, st.y], [p.x, p.y]) - st.th), u = lam > 270 ? 0 : Math.min(180, lam), n = st.pose.row === "in" ? u : 180 - u, v = Math.max(0, Math.min(st.pose.read, n)); if (Math.floor(v / 10) !== Math.floor(st.n / 10)) sound.sfx("tick"); st.n = v; P.draw(); if (st.n >= st.pose.read - 1) { st.n = st.pose.read; reached(); } },
          drop() { if (st.ph === "suit") P.draw(); },
          tap() { if (st.ph !== "suit") return; st.used = 1; st.n = Math.min(st.pose.read, Math.floor(st.n / 10) * 10 + 10); sound.sfx("tick"); P.draw(); if (st.n >= st.pose.read) reached(); }
        }
      };
      function reached() { if (st.ph !== "suit") return; P.msg("Tu es au 2e côté. Quel nombre lis-tu ?"); go("lire"); }
      function on(b) {
        if (b === "page") { k.closePanel(); res("page"); return; }
        if (b === "ferme" || b === "ouvert") {
          const want = pc().a > 90 ? "ouvert" : "ferme";
          if (b === want) { sound.sfx("pop"); st.est = b; st.sqShow = 0; P.msg(`Oui : ${KN[kindOf(pc().a)].s}. On mesure pour savoir de combien.`, "ok"); go("pose"); return; }
          sound.sfx("soft"); st.sqShow = 1; P.draw(); P.msg(`Regarde l'équerre posée sur un côté. ${SQ_SAYS[squareSays(pc().a)]}`, "warn"); return;
        }
        if (b === "ok") {
          const x = st.v === "" ? NaN : +st.v, why = rapWhy(x, st.pose.read, st.pose.other);
          if (!why) {
            sound.sfx("clac"); sound.buzz(30);
            record(S(), "rapporteur", { aid: Math.min(st.err, 3), sit: pc().id + "-" + st.pose.row, day: today() });
            P.msg(`✓ ${rapCheck(st.pose.read)}`, "ok"); k.keep({ mes: st.p + 1 }); go("fin"); return;
          }
          if (!Number.isFinite(x)) { P.msg(why, "warn"); return; }
          st.err++; sound.sfx("soft");
          if (st.err >= 3) { st.v = ""; pad(); }
          P.msg(st.err >= 3 ? `Ce n'est pas grave : on lit ${st.pose.read}, en rose. Écris ${st.pose.read}.` : st.err === 2 ? `${why} Coup de pouce : la bonne rangée est en couleur.` : why, "warn");
          redraw(); const kk = document.querySelector("#pnl .kp"); if (kk) kk.scrollIntoView({ block: "nearest" });
          return;
        }
        if (b === "next") {
          if (st.p + 1 >= RAP_PIECES.length) { k.closePanel(); res("fin"); return; }
          Object.assign(st, fresh(st.p + 1)); go("est"); P.msg("");
        }
      }
      const P = k.openPanel(spec(), "mesure"); pad();
    });
  }
  const fresh = p => { const id = RAP_PIECES[p].id, [x, y, th] = MSTART[id]; return { p, x, y, th, ph: "est", pose: null, n: 0, v: "", err: 0, est: null, sqShow: 0, used: 0, mv: 0, aid: rapAid((S().skills.rapporteur || { ok: [] }).ok.length) }; };
  async function mesure() {
    room({ bolt: 262 }); await k.go("etabli", 0);
    const p0 = Math.min(pro().mes || 0, RAP_PIECES.length);
    if (p0 < RAP_PIECES.length) {
      if (!p0) await D.play([k.sayId("a.atoi", "bolt"), { wait: 150 }]);
      const st = fresh(p0);
      await withPage("rapporteur", () => mesPanel(st));
    }
    k.face("joie"); await D.play([k.sayId("a.mesure", "bolt"), { wait: 200 }]);
  }

  /* ---------- 6. L'enseigne se rallume ; le grand cahier des plans ---------- */
  /* L'enseigne allumée se pose sur celle du décor : le texte du décor s'efface dessous (sinon 2 « L'atelier d'Odette » l'un sur l'autre). */
  const neon = o => { sc.put("neon", { html: NEON, o }); for (const t of document.querySelectorAll('[data-k="enseigne"] text')) t.style.visibility = "hidden"; };
  const NEON = `<g><rect x="126" y="8" width="158" height="34" rx="17" fill="none" stroke="#FFE48A" stroke-width="7" opacity=".35"/><rect x="130" y="12" width="150" height="26" rx="13" fill="#2B2622" stroke="#FFE48A" stroke-width="2.5"/><text x="205" y="25" font-size="12" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="#FFE48A">L'atelier d'Odette</text><rect x="165" y="44" width="80" height="16" rx="8" fill="#2B2622"/><text x="205" y="52" font-size="9" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="#FFE48A">depuis 45 ans</text></g>`;
  async function enseigne() {
    room({ face: "joie" }); await k.go("room", 0);
    neon(0); sound.sfx("whoosh");
    for (const o of [.6, .1, .8, .3, 1]) await sc.to("neon", { o }, 120, "lin");
    sound.sfx("win"); sound.buzz(30); k.face("danse");
    await D.play([k.say("at.enseigne", 0), { wait: 500 }]);
    k.keep({ atelier: 1 });
    await new Promise(res => {
      const G = "#B9B2A4", sil = [
        (x, y) => `<path d="M${x + 12} ${y + 66}H${x + 72}V${y + 26}Q${x + 50} ${y + 30} ${x + 38} ${y + 52}Q${x + 28} ${y + 64} ${x + 12} ${y + 66}Z" fill="${G}"/>`,
        (x, y) => `<path d="M${x + 22} ${y + 70}V${y + 40}L${x + 42} ${y + 22}L${x + 62} ${y + 40}V${y + 70}Z" fill="${G}"/><circle cx="${x + 42}" cy="${y + 48}" r="6" fill="#D6D0C4"/>`,
        (x, y) => `<path d="M${x + 14} ${y + 70}H${x + 70}L${x + 60} ${y + 58}H${x + 24}Z" fill="${G}"/><path d="M${x + 42} ${y + 58}L${x + 66} ${y + 24}" stroke="${G}" stroke-width="7" stroke-linecap="round"/><circle cx="${x + 66}" cy="${y + 22}" r="7" fill="${G}"/>`,
        (x, y) => `<path d="M${x + 18} ${y + 70}V${y + 22}H${x + 66}V${y + 70}" fill="none" stroke="${G}" stroke-width="6"/><path d="M${x + 18} ${y + 38}H${x + 66}M${x + 18} ${y + 54}H${x + 66}" stroke="${G}" stroke-width="5"/>`,
        (x, y) => `<path d="M${x + 14} ${y + 70}V${y + 46}A28 28 0 0 1 ${x + 70} ${y + 46}V${y + 70}H${x + 60}V${y + 46}A18 18 0 0 0 ${x + 24} ${y + 46}V${y + 70}Z" fill="${G}"/>`
      ];
      const fig = () => [0, 1, 2, 3, 4, 5].map(i => { const x = 22 + (i % 3) * 96, y = 30 + Math.floor(i / 3) * 104, last = i === 5; return `<rect x="${x}" y="${y}" width="84" height="92" rx="4" fill="${last ? "#E8E2D6" : "#D6D0C4"}" stroke="#8a8478" stroke-width="1.6"/>` + (last ? `<path d="M${x + 12} ${y + 62}L${x + 42} ${y + 30}L${x + 72} ${y + 62}Z" fill="none" stroke="#5f584b" stroke-width="2.5" stroke-dasharray="5 4"/>` + T(x + 42, y + 78, "?", { fs: 20, fw: 700, c: C.ask }) : sil[i](x, y)); }).join("");
      k.openPanel({ title: "Le grand cahier des plans", sub: "Odette", vb: [10, 20, 300, 222], fig, text: ["Des plans à construire, page après page. Ils sont encore gris.", "La dernière page montre un toit. Et un « ? »."],
        buttons: [{ id: "ok", t: "Voir le quartier", main: true }], on: b => { if (b === "ok") { k.closePanel(); res(); } } }, "cahier");
    });
  }

  const STEP = { tri, ginette, nommer, demo, mesure, enseigne, quartier: () => k.carte("skatepark", async () => { room({ face: "joie" }); neon(1); await k.go("room", 0); }) };
  return { STEP };
}
