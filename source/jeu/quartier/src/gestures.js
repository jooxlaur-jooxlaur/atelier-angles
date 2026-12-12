/* Les gestes : tout objet [data-drag] se glisse ou se touche (il va à sa place) ; [data-tap] se touche. Doigt, souris, stylet, clavier.
   La scène donne ses mains : handlers[kind] = { press(arg), move(arg, p, dx, dy), drop(arg, p, dx, dy), tap(arg), release(arg) }.
   Clic fantôme : après un changement d'écran, les touchers sont ignorés un court moment (ignore(ms)). */
export function createGestures(svg, cam, onAny) {
  let DR = null, H = {}, until = 0, lock = false;
  const G = {
    use(handlers) { H = handlers || {}; DR = null; },
    ignore(ms = 450) { until = performance.now() + ms; },
    lock(v) { lock = !!v; },
    dragging: () => !!DR
  };
  const call = (k, fn, ...a) => { const [kind, arg] = k.split(":"); const h = H[kind]; if (h && h[fn]) return h[fn](arg, ...a); };
  svg.addEventListener("pointerdown", e => {
    if (DR || lock || performance.now() < until) return;
    const el = e.target.closest("[data-drag],[data-tap]"); if (!el) return;
    onAny && onAny();
    DR = { el, k: el.dataset.drag || el.dataset.tap, drag: !!el.dataset.drag, p0: cam.toWorld(e.clientX, e.clientY), moved: false, id: e.pointerId };
    try { svg.setPointerCapture(e.pointerId); } catch (x) {}
    call(DR.k, "press"); // appuyer (ex. : garder le doigt sur « − » fait défiler)
    e.preventDefault();
  });
  svg.addEventListener("pointermove", e => {
    if (!DR || e.pointerId !== DR.id) return;
    const p = cam.toWorld(e.clientX, e.clientY), dx = p.x - DR.p0.x, dy = p.y - DR.p0.y;
    const sc = svg.getScreenCTM(), px = Math.hypot(dx * sc.a, dy * sc.d);
    if (!DR.moved && px > 8) { DR.moved = true; if (DR.drag) DR.el.classList.add("dragging"); }
    if (DR.moved && DR.drag) call(DR.k, "move", p, dx, dy);
  });
  const end = (e, cancel) => {
    if (!DR || e.pointerId !== DR.id) return;
    const d = DR; DR = null; d.el.classList.remove("dragging");
    call(d.k, "release");
    const p = cam.toWorld(e.clientX, e.clientY);
    if (cancel) { call(d.k, "drop", null, 0, 0); return; }
    if (!d.moved || !d.drag) call(d.k, "tap"); else call(d.k, "drop", p, p.x - d.p0.x, p.y - d.p0.y);
  };
  svg.addEventListener("pointerup", e => end(e, false));
  svg.addEventListener("pointercancel", e => end(e, true));
  svg.addEventListener("keydown", e => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const el = e.target.closest("[data-drag],[data-tap]"); if (!el || lock) return;
    e.preventDefault(); onAny && onAny(); call(el.dataset.drag || el.dataset.tap, "tap");
  });
  return G;
}
