/* ================= LE RIDER ================= */
function rider(x, y, a, sc, lk) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(sc, sc);
  const fx = ctx.createLinearGradient(20, 0, 70, 0); fx.addColorStop(0, "rgba(255,240,180,.5)"); fx.addColorStop(1, "rgba(255,240,180,0)");
  ctx.fillStyle = fx; ctx.beginPath(); ctx.moveTo(22, -5); ctx.lineTo(70, -18); ctx.lineTo(70, 18); ctx.lineTo(22, 5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(3, 4, 21, 9, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = C.wht; rr(-20, -7, 38, 14, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(12, -7); ctx.lineTo(27, 0); ctx.lineTo(12, 7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.pink; ctx.fillRect(-21, -6, 3, 4); ctx.fillRect(-21, 2, 3, 4);
  ctx.fillStyle = C.ink; [-13, 13].forEach(bx => { ctx.fillRect(bx - 2, -9, 4, 3); ctx.fillRect(bx - 2, 6, 4, 3); });
  ctx.fillStyle = lk ? lk.body : "#6a4cff"; ctx.beginPath(); ctx.ellipse(0, 0, 6.5, 12, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = "#f2c49b"; ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, TAU); ctx.fill();
  ctx.fillStyle = lk ? lk.cap : C.pink; ctx.beginPath(); ctx.arc(0, 0, 5.6, Math.PI * 0.5, Math.PI * 1.5); ctx.fill(); ctx.fillRect(2, -3, 5, 6);
  ctx.restore();
}
