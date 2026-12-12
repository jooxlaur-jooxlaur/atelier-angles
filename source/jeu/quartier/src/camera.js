/* La caméra : elle s'approche de la seule chose à faire (recul.md, section 2.3), le reste devient plus pâle.
   Le monde a ses coordonnées ; la caméra règle le viewBox du SVG pour que le cadre visé remplisse l'écran sans être coupé. */
/* Pur : le viewBox qui montre tout le cadre f, à la forme de l'écran (aspect = largeur / hauteur), sans sortir du monde si possible. */
export function fitView(f, aspect, world) {
  let w = f.w, h = f.h;
  if (w / h < aspect) w = h * aspect; else h = w / aspect;
  let x = f.x + f.w / 2 - w / 2, y = f.y + f.h / 2 - h / 2;
  if (world) {
    if (w <= world.w) x = Math.max(world.x, Math.min(world.x + world.w - w, x)); else x = world.x + world.w / 2 - w / 2;
    if (h <= world.h) y = Math.max(world.y, Math.min(world.y + world.h - h, y)); else y = world.y + world.h / 2 - h / 2;
  }
  return { x, y, w, h };
}
const lerp = (a, b, t) => a + (b - a) * t, ease = t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export function createCamera(svg, world, opts = {}) {
  const cam = { world, focus: { ...world }, vb: { ...world }, dim: null };
  const fast = () => (opts.fast ? opts.fast() : false);
  const aspect = () => { const r = svg.getBoundingClientRect(); return r.width > 0 && r.height > 0 ? r.width / r.height : 1.2; };
  const apply = vb => { cam.vb = vb; svg.setAttribute("viewBox", `${vb.x.toFixed(2)} ${vb.y.toFixed(2)} ${vb.w.toFixed(2)} ${vb.h.toFixed(2)}`); drawDim(); };
  cam.aspect = aspect;
  /* combien de pixels de l'écran pour une unité de la scène, une fois la caméra posée sur f */
  cam.unitPx = f => { const r = svg.getBoundingClientRect(); return r.width > 0 ? r.width / fitView(f, aspect(), cam.world).w : 1; };
  let anim = 0;
  /* Viser un cadre : animé (0,6 s), ou tout de suite (moins d'effets, ou ms = 0). */
  cam.to = (f, ms = 600) => {
    cam.focus = { ...f };
    const target = fitView(f, aspect(), cam.world), from = { ...cam.vb }, id = ++anim;
    if (ms <= 0 || fast()) { apply(target); return Promise.resolve(); }
    return new Promise(res => {
      const t0 = performance.now();
      const step = now => {
        if (id !== anim) return res();
        const k = Math.min(1, (now - t0) / ms), e = ease(k);
        apply({ x: lerp(from.x, target.x, e), y: lerp(from.y, target.y, e), w: lerp(from.w, target.w, e), h: lerp(from.h, target.h, e) });
        if (k < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    });
  };
  /* L'écran change de forme (tourner la tablette) : on garde le même cadre visé. */
  cam.refit = () => { anim++; apply(fitView(cam.focus, aspect(), cam.world)); };
  /* Le reste plus pâle : un voile avec un trou sur la zone active (null = pas de voile). */
  const veil = opts.veil;
  function drawDim() {
    if (!veil) return;
    if (!cam.dim) { veil.setAttribute("d", ""); return; }
    const v = cam.vb, d = cam.dim, m = 4000;
    veil.setAttribute("d", `M${v.x - m} ${v.y - m}H${v.x + v.w + m}V${v.y + v.h + m}H${v.x - m}Z M${d.x} ${d.y}V${d.y + d.h}H${d.x + d.w}V${d.y}Z`);
  }
  cam.dimTo = r => { cam.dim = r ? { ...r } : null; drawDim(); };
  /* D'un point de l'écran (doigt) au monde, et l'inverse. */
  cam.toWorld = (cx, cy) => { const p = svg.createSVGPoint(); p.x = cx; p.y = cy; const q = p.matrixTransform(svg.getScreenCTM().inverse()); return { x: q.x, y: q.y }; };
  cam.toScreen = (x, y) => { const p = svg.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(svg.getScreenCTM()); return { x: q.x, y: q.y }; };
  return cam;
}
