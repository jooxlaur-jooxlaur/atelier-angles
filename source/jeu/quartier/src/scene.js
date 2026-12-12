/* La scène qui garde ses objets (recul.md, section 3.1) : chaque objet est un <g> créé une fois, qu'on déplace, tourne, fait apparaître.
   On ne redessine jamais toute la scène : un objet peut « voler » d'un endroit à l'autre, et apparaître doucement. */
const NS = "http://www.w3.org/2000/svg";
const ease = { io: t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2), out: t => 1 - Math.pow(1 - t, 3), back: t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }, lin: t => t };

export function createScene(layers, opts = {}) {
  const objs = new Map();
  const fast = () => (opts.fast ? opts.fast() : false);
  const tf = o => `translate(${o.x.toFixed(2)} ${o.y.toFixed(2)})${o.r ? ` rotate(${o.r.toFixed(2)})` : ""}${o.s !== 1 ? ` scale(${o.s.toFixed(3)})` : ""}`;
  function paint(o) { o.el.setAttribute("transform", tf(o)); o.el.setAttribute("opacity", o.o.toFixed(3)); o.el.style.display = o.o <= 0.001 && o.hideAtZero ? "none" : ""; }
  const sc = {
    /* Créer ou mettre à jour un objet. html = son dessin (autour de son point 0,0) ; il n'est réécrit que s'il a changé. */
    put(id, p = {}) {
      let o = objs.get(id);
      if (!o) {
        const el = document.createElementNS(NS, "g"); el.setAttribute("data-obj", id);
        (layers[p.layer || "world"] || layers.world).appendChild(el);
        o = { id, el, html: null, x: 0, y: 0, r: 0, s: 1, o: 1, anim: 0, hideAtZero: true };
        objs.set(id, o);
      }
      if (p.html !== undefined && p.html !== o.html) { o.el.innerHTML = p.html; o.html = p.html; }
      for (const k of ["x", "y", "r", "s", "o"]) if (p[k] !== undefined) o[k] = p[k];
      if (p.attrs) for (const [k, v] of Object.entries(p.attrs)) { if (v === null) o.el.removeAttribute(k); else o.el.setAttribute(k, v); }
      if (p.cls !== undefined) o.el.setAttribute("class", p.cls);
      paint(o); return o.el;
    },
    get: id => objs.get(id),
    el: id => (objs.get(id) || {}).el,
    has: id => objs.has(id),
    del(id) { const o = objs.get(id); if (o) { o.anim++; o.el.remove(); objs.delete(id); } },
    clear() { for (const id of [...objs.keys()]) sc.del(id); },
    ids: () => [...objs.keys()],
    /* Animer x, y, r, s, o jusqu'à une cible. ms raccourci à 0 avec « moins d'effets » (sauf keep : un mouvement qui dit quelque chose). */
    to(id, p, ms = 400, e = "io", keep = false) {
      const o = objs.get(id); if (!o) return Promise.resolve();
      const from = { x: o.x, y: o.y, r: o.r, s: o.s, o: o.o }, id0 = ++o.anim, f = ease[e] || ease.io;
      if (ms <= 0 || (fast() && !keep)) { Object.assign(o, p); paint(o); return Promise.resolve(); }
      if (fast()) ms = Math.min(ms, 180);
      return new Promise(res => {
        const t0 = performance.now();
        const step = now => {
          if (o.anim !== id0 || !objs.has(id)) return res();
          const k = Math.min(1, (now - t0) / ms), t = f(k);
          for (const key of Object.keys(p)) o[key] = from[key] + (p[key] - from[key]) * t;
          paint(o);
          if (k < 1) requestAnimationFrame(step); else res();
        };
        requestAnimationFrame(step);
      });
    },
    /* Une petite secousse de l'objet (sauf moins d'effets). */
    async shake(id, amp = 4) { const o = objs.get(id); if (!o || fast()) return; const x0 = o.x; for (const d of [amp, -amp, amp * .6, -amp * .6, 0]) await sc.to(id, { x: x0 + d }, 50, "lin"); }
  };
  return sc;
}
