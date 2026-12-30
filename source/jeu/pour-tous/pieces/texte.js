/* ================= LES TEXTES ET LES BOUTONS (chaque texte dessiné est noté pour le robot) ================= */
let TXT = [], HITS = [];
function text(s, x, y, o = {}) {
  const size = o.size || 18, wt = o.wt || 700;
  ctx.font = `${wt} ${size}px ${FONT}`;
  const sp = SGR.test(s), w = ctx.measureText(sp ? sgN(s) : s).width, al = o.al || "center";   /* 0.38 : ∈, ∉ et ≠ sont dessinés (sgPut) ; ils prennent la place d'un « = » */
  const x0 = al === "center" ? x - w / 2 : al === "right" ? x - w : x;
  if (o.bg) { const p = o.pad || 8; rr(x0 - p, y - size * 0.72 - p * 0.6, w + 2 * p, size * 1.3 + p * 1.2, o.r || 10); ctx.fillStyle = o.bg; ctx.fill(); if (o.bd) { ctx.lineWidth = 2.5; ctx.strokeStyle = o.bd; ctx.stroke(); } }
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  if (o.glow && !sp) { ctx.save(); ctx.globalAlpha = (o.a ?? 1) * 0.35; ctx.lineWidth = 6; ctx.strokeStyle = o.glow; ctx.lineJoin = "round"; ctx.strokeText(s, x0, y + size * 0.36); ctx.restore(); }
  ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.fillStyle = o.col || C.wht; if (sp) sgPut(s, x0, y + size * 0.36, size, wt, o.col || C.wht); else ctx.fillText(s, x0, y + size * 0.36); ctx.restore();
  const m = ctx.getTransform(), cs = [[x0, y - size * 0.62], [x0 + w, y - size * 0.62], [x0, y + size * 0.58], [x0 + w, y + size * 0.58]].map(([u, v]) => [(m.a * u + m.c * v + m.e) / DPR, (m.b * u + m.d * v + m.f) / DPR]);
  const bx0 = Math.min(...cs.map(c => c[0])), by0 = Math.min(...cs.map(c => c[1])), bx1 = Math.max(...cs.map(c => c[0])), by1 = Math.max(...cs.map(c => c[1]));
  const box = { s, x: bx0, y: by0, w: bx1 - bx0, h: by1 - by0, size: size * Math.hypot(m.a, m.b) / DPR, a: o.a ?? 1, layer: o.layer || 0 };
  if ((o.a ?? 1) > 0.5 && !o.noTxt) TXT.push(box);
  return box;
}
function tw(s, size, wt = 800) { ctx.font = `${wt} ${size}px ${FONT}`; return ctx.measureText(sgN(s)).width; }
/* 0.38 : les signes du cahier que la police Lexend du fichier n'a pas : ∈ (appartient à), ∉ (n'appartient pas à), ≠ (n'est pas égal à).
   Ils sont dessinés au trait, à la place et à la largeur d'un « = » ; ≠ est un vrai « = » de la police, barré. */
const SGR = /[∈∉≠]/, sgN = s => (SGR.test(s) ? s.replace(/[∈∉≠]/g, "=") : s);
function sgPut(s, x0, yb, size, wt, col) {
  let x = x0; const cw = ctx.measureText("=").width, lw = size * (wt >= 900 ? 0.13 : 0.105), cy = yb - size * 0.34, r = Math.min(size * 0.27, cw * 0.42);
  s.split(/([∈∉≠])/).forEach(part => {
    if (!part) return; if (!SGR.test(part)) { ctx.fillText(part, x, yb); x += ctx.measureText(part).width; return; }
    const mx = x + cw / 2; ctx.save(); ctx.strokeStyle = col; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = lw;
    if (part === "≠") { ctx.fillText("=", x, yb); ctx.lineWidth = lw * 0.9; ctx.beginPath(); ctx.moveTo(mx - size * 0.13, cy + size * 0.31); ctx.lineTo(mx + size * 0.13, cy - size * 0.31); ctx.stroke(); }
    else { const xl = mx - r * 0.95, xr = mx + r * 0.95; ctx.beginPath(); ctx.moveTo(xr, cy - r); ctx.lineTo(xl + r, cy - r); ctx.arc(xl + r, cy, r, -Math.PI / 2, Math.PI / 2, true); ctx.lineTo(xr, cy + r); ctx.moveTo(xl, cy); ctx.lineTo(xr, cy); ctx.stroke();
      if (part === "∉") { ctx.lineWidth = lw * 0.9; ctx.beginPath(); ctx.moveTo(mx - size * 0.17, cy + r + size * 0.15); ctx.lineTo(mx + size * 0.17, cy - r - size * 0.15); ctx.stroke(); } }
    ctx.restore(); x += cw; });
}
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function hit(id, x, y, w, h) { HITS.push({ id, x, y, w, h }); }
/* le chapeau sur tout le nom de l'angle (^AOB) */
const PRESSED = { id: null, t: 0 };   // le dernier bouton touché : il s'éclaire un instant (l'adulte, 20 décembre : « je ne savais pas si le clic précédent avait été pris en compte »)
function flash(id, x, y, w, h) { if (PRESSED.id !== id) return; const k = 1 - (performance.now() - PRESSED.t) / 260; if (k <= 0) return; rr(x, y, w, h, 14); ctx.fillStyle = "rgba(255,255,255," + (0.5 * k).toFixed(2) + ")"; ctx.fill(); }
function btn(id, label, x, y, w, h, o = {}) {
  rr(x, y, w, h, 14); ctx.fillStyle = o.fill || C.yel; ctx.fill();
  if (o.bd) { ctx.lineWidth = 2.5; ctx.strokeStyle = o.bd; ctx.stroke(); }
  flash(id, x, y, w, h);
  const z = fitSize(label, w - 20, o.size || 18, 16, 900);
  text(label, x + w / 2, y + h / 2, { size: z, wt: 900, col: o.col || C.ink });
  hit(id, x, y, w, h); HITS[HITS.length - 1].btn = true;   // un vrai bouton : le robot vérifie qu'aucun texte ne passe dessous
}
