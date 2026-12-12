/* Le panneau : une page posée sur la scène (le carnet d'Odette, la lettre, le look, le plan, le calcul, la fiche, la carte).
   Un dessin qu'on manipule (gestes : la même brique que la scène), quelques lignes écrites, un message, une rangée de boutons.
   Une seule chose à faire à la fois : le bouton principal est graphite, les autres plus discrets. */
import { createGestures } from "../gestures.js";
import { esc } from "../draw.js";

/* Texte écrit : espaces insécables avant ! ? : ; » et après «, angles ^ABC^ avec leur chapeau dessiné. */
export const txt = t => esc(t).replace(/ ([!?:;»])/g, " $1").replace(/« /g, "« ").replace(/\^([^^]+)\^/g, '<span class="ang" translate="no">$1</span>');

export function mountPanel(el, spec, opts = {}) {
  let S = { ...spec }, G = null;
  el.innerHTML = `<div class="p-head"><b class="p-t"></b><span class="p-sub"></span></div><div class="p-body"><div class="p-fig"><svg aria-hidden="false"></svg></div><div class="p-side"><div class="p-txt"></div><p class="p-hint"></p><p class="p-msg" role="status" aria-live="polite"></p><div class="p-extra"></div><div class="p-row"></div></div></div>`;
  const q = s => el.querySelector(s), svg = q(".p-fig svg");
  const cam = { toWorld(cx, cy) { const p = svg.createSVGPoint(); p.x = cx; p.y = cy; const m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 }; const r = p.matrixTransform(m.inverse()); return { x: r.x, y: r.y }; } };
  G = createGestures(svg, cam, opts.onAny);
  const P = {
    el, svg,
    set(o) { Object.assign(S, o); P.render(); return P; },
    get: () => S,
    render() {
      q(".p-t").textContent = S.title || ""; q(".p-sub").textContent = S.sub || "";
      el.classList.toggle("nofig", !S.fig);
      if (S.vb) svg.setAttribute("viewBox", S.vb.join(" "));
      q(".p-txt").innerHTML = (S.text || []).map(t => `<p>${txt(t)}</p>`).join("");
      q(".p-hint").innerHTML = S.hint ? txt(S.hint) : ""; q(".p-hint").hidden = !S.hint;
      P.draw(); P.buttons();
      G.use(S.hand || {});
    },
    draw() { if (S.fig) svg.innerHTML = S.fig(); },
    buttons() {
      const row = q(".p-row");
      row.innerHTML = (S.buttons || []).filter(b => !b.hidden).map(b => `<button class="${b.main ? "big" : "tb"}" data-b="${b.id}"${b.press ? ` aria-pressed="${b.press}"` : ""}>${txt(b.t)}</button>`).join("");
      row.querySelectorAll("button").forEach(b => b.onclick = () => { if (performance.now() < (P.until || 0)) return; S.on && S.on(b.dataset.b, b); });
    },
    btn(id, o) { const b = (S.buttons || []).find(x => x.id === id); if (b) Object.assign(b, o); P.buttons(); },
    hint(t) { S.hint = t; q(".p-hint").innerHTML = t ? txt(t) : ""; q(".p-hint").hidden = !t; },
    text(T) { S.text = T; q(".p-txt").innerHTML = (T || []).map(t => `<p>${txt(t)}</p>`).join(""); },
    msg(t, kind = "") { const m = q(".p-msg"); m.className = "p-msg " + kind; m.innerHTML = t ? txt(t) : ""; },
    extra(html) { q(".p-extra").innerHTML = html || ""; return q(".p-extra"); },
    ignore(ms = 450) { P.until = performance.now() + ms; G.ignore(ms); },
    destroy() { G.use({}); el.innerHTML = ""; }
  };
  P.render(); P.ignore(opts.ignore ?? 400);
  return P;
}
