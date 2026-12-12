/* La bulle : la seule consigne à l'écran, à côté de ce qu'elle fait toucher, jamais sur la zone active.
   Une seule à la fois (un seul élément #bub). 6 mots au plus (9 si indispensable : long). */
import { wordCount, BUB_MAX, BUB_LONG } from "./words.js";

/* Pur : où poser une bulle de taille (bw, bh) près du point a, dans la scène (sw, sh), sans couvrir le cadre « avoid ».
   On essaie au-dessus, dessous, à droite, à gauche ; on garde la place qui couvre le moins (et la plus proche). */
export function placeBubble(a, bw, bh, sw, sh, avoid, pref = "up") {
  const m = 6, g = 14, C = [];
  const AV = !avoid ? [] : Array.isArray(avoid) ? avoid.filter(Boolean) : [avoid]; // une ou plusieurs zones à ne pas couvrir
  const clampX = x => Math.max(m, Math.min(sw - bw - m, x)), clampY = y => Math.max(m, Math.min(sh - bh - m, y));
  // places tout près du point visé, et places au-delà de toutes les zones actives (quand elles entourent le point visé)
  let top = a.y, bot = a.y, lef = a.x, rig = a.x;
  for (const r of AV) { top = Math.min(top, r.y); bot = Math.max(bot, r.y + r.h); lef = Math.min(lef, r.x); rig = Math.max(rig, r.x + r.w); }
  const xs = [a.x - bw / 2, a.x - bw + 22, a.x - 22], ys = [a.y - bh / 2, a.y - bh + 18, a.y - 18];
  for (const x of xs) for (const y of [a.y - bh - g, top - bh - g]) C.push(["up", clampX(x), y]);
  for (const x of xs) for (const y of [a.y + g, bot + g]) C.push(["dn", clampX(x), y]);
  for (const y of ys) for (const x of [a.x + g + 6, rig + g + 6]) C.push(["rt", x, clampY(y)]);
  for (const y of ys) for (const x of [a.x - bw - g - 6, lef - bw - g - 6]) C.push(["lt", x, clampY(y)]);
  for (const r of AV) { // juste au-delà de chaque zone (plus près que tout le paquet de zones)
    for (const x of xs) { C.push(["up", clampX(x), r.y - bh - g]); C.push(["dn", clampX(x), r.y + r.h + g]); }
    for (const y of ys) { C.push(["rt", r.x + r.w + g + 6, clampY(y)]); C.push(["lt", r.x - bw - g - 6, clampY(y)]); }
  }
  const order = pref === "dn" ? ["dn", "up", "rt", "lt"] : ["up", "dn", "rt", "lt"];
  let best = null;
  for (const [k, x, y] of C) {
    const out = Math.max(0, m - x) + Math.max(0, x + bw - (sw - m)) + Math.max(0, m - y) + Math.max(0, y + bh - (sh - m));
    const cx = Math.max(m, Math.min(sw - bw - m, x)), cy = Math.max(m, Math.min(sh - bh - m, y));
    let cover = 0; // ce que la bulle couvre, là où elle sera vraiment (après l'avoir gardée dans la scène)
    for (const r of AV) { const w = Math.min(cx + bw, r.x + r.w) - Math.max(cx, r.x), h = Math.min(cy + bh, r.y + r.h) - Math.max(cy, r.y); if (w > 0 && h > 0) cover += w * h; }
    const far = Math.hypot(cx + bw / 2 - a.x, cy + bh / 2 - a.y); // la plus proche de ce qu'elle fait toucher
    const score = out * 50 + cover * 10 + far * .5 + order.indexOf(k) * 12;
    if (!best || score < best.score) best = { k, x: cx, y: cy, score, cover };
  }
  return best;
}
export function bubbleOK(t, long) { return wordCount(t) <= (long ? BUB_LONG : BUB_MAX); }

export function createBubble(el, stage, cam) {
  let cur = null;
  const B = {
    /* b = { say, at: [x, y] (monde), avoid: {x,y,w,h} ou [{x,y,w,h}, …] (monde), pref, long } */
    show(b) { cur = b; B.place(); },
    hide() { cur = null; el.classList.remove("on"); el.textContent = ""; el.removeAttribute("data-k"); },
    current: () => cur,
    place() {
      if (!cur) return;
      el.innerHTML = cur.html || cur.say; el.classList.add("on");
      el.style.left = "0px"; el.style.top = "0px"; el.style.maxWidth = ""; // mesurer avec toute la place : collée à droite, la bulle se serrait et changeait de taille une fois posée
      const st = stage.getBoundingClientRect(), p = cam.toScreen(cur.at[0], cur.at[1]);
      const toS = r => { const a = cam.toScreen(r.x, r.y), b = cam.toScreen(r.x + r.w, r.y + r.h); return { x: a.x - st.left, y: a.y - st.top, w: b.x - a.x, h: b.y - a.y }; };
      const av = !cur.avoid ? null : Array.isArray(cur.avoid) ? cur.avoid.map(toS) : toS(cur.avoid);
      let bw = el.offsetWidth, bh = el.offsetHeight;
      const ax = p.x - st.left, ay = p.y - st.top;
      let r = placeBubble({ x: ax, y: ay }, bw, bh, st.width, st.height, av, cur.pref);
      if (r.cover > 0 && bw > 170) { // pas de place sans couvrir quelque chose : la même bulle, plus étroite (une ligne de plus)
        el.style.maxWidth = "170px";
        const bw2 = el.offsetWidth, bh2 = el.offsetHeight, r2 = placeBubble({ x: ax, y: ay }, bw2, bh2, st.width, st.height, av, cur.pref);
        if (r2.cover < r.cover) { r = r2; bw = bw2; bh = bh2; } else el.style.maxWidth = "";
      }
      el.style.left = r.x + "px"; el.style.top = r.y + "px"; el.dataset.k = r.k;
      el.className = "on " + r.k;
      if (r.k === "up" || r.k === "dn") el.style.setProperty("--ax", Math.max(14, Math.min(bw - 14, ax - r.x)) + "px");
      else el.style.setProperty("--ay", Math.max(12, Math.min(bh - 12, ay - r.y)) + "px");
    }
  };
  return B;
}
