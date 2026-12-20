/* ================= L'ÉCRAN, LES PETITS OUTILS ================= */
const cv = document.getElementById("c"), ctx = cv.getContext("2d");
let W = 0, H = 0, DPR = 1; const TOP = 64;
function resize() { DPR = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); }   // la taille est celle de la toile telle qu'elle est posée à l'écran (pas celle de la fenêtre : sur un téléphone, les deux peuvent différer quand la barre d'adresse bouge)
addEventListener("resize", resize); if (window.visualViewport) visualViewport.addEventListener("resize", resize);
function fit() {   // à chaque image : si la toile a changé de taille sans prévenir, on redessine à la bonne taille (sinon le dessin est étiré et les boutons ne sont plus sous le doigt)
  const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h || (w === W && h === H)) return; const de = W + "×" + H; resize(); if (typeof jlog === "function") jlog("l'écran a changé de taille", { de, a: W + "×" + H });
}
function setMute(m) { SAVE.mute = m; save(); if (master) master.gain.value = m ? 0 : 0.8; }
function fitSize(s, maxw, big, small = 16, wt = 800) { let z = big; while (z > small && tw(s, z, wt) > maxw) z--; return z; }
function hitAt(p) { for (let i = HITS.length - 1; i >= 0; i--) { const h = HITS[i]; if (p[0] >= h.x && p[0] <= h.x + h.w && p[1] >= h.y && p[1] <= h.y + h.h) return h.id; } return null; }
function ptr(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * (r.width ? W / r.width : 1), (e.clientY - r.top) * (r.height ? H / r.height : 1)]; }   // le doigt, dans les mesures du dessin (même si la toile est étirée)
function wrapT(s, w, z, wt = 900) { const out = [], mots = []; let cur = ""; s.split(" ").forEach(wd => { if (/^[?!:;]$/.test(wd) && mots.length) mots[mots.length - 1] += " " + wd; else mots.push(wd); }); mots.forEach(wd => {   /* (un « ? » ou un « : » ne passe jamais seul à la ligne) */ if (wd === "¶") { if (cur) out.push(cur); cur = ""; return; }   /* « ¶ » : à la ligne (0.15 : la preuve s'écrit en 3 lignes) */ const t = cur ? cur + " " + wd : wd; if (tw(t, z, wt) > w && cur) { out.push(cur); cur = wd; } else cur = t; }); if (cur) out.push(cur); return out; }
function para(s, cx, y0, w, y1, col, big = 19) {   // un texte sur plusieurs lignes, dans sa zone (il rétrécit jusqu'à 16 px, jamais moins)
  let z = big, L; for (;;) { L = wrapT(s, w, z); if (L.length * z * 1.3 <= y1 - y0 || z <= 16) break; z--; }
  const lh = z * 1.3; L.forEach((l, i) => text(l, cx, y0 + lh / 2 + i * lh, { size: z, wt: 900, col })); return L.length * lh;
}
function muteBtn() { const x = W - 30, y = 30; ctx.beginPath(); ctx.arc(x, y, 22, 0, TAU); ctx.fillStyle = "rgba(244,241,255,.18)"; ctx.fill(); ctx.fillStyle = C.wht; ctx.beginPath(); ctx.moveTo(x - 10, y - 4); ctx.lineTo(x - 5, y - 4); ctx.lineTo(x + 1, y - 9); ctx.lineTo(x + 1, y + 9); ctx.lineTo(x - 5, y + 4); ctx.lineTo(x - 10, y + 4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = C.wht; ctx.lineWidth = 2.5; if (SAVE.mute) { ctx.beginPath(); ctx.moveTo(x + 5, y - 5); ctx.lineTo(x + 13, y + 5); ctx.moveTo(x + 13, y - 5); ctx.lineTo(x + 5, y + 5); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(x + 3, y, 8, -0.7, 0.7); ctx.stroke(); } hit("mute", W - 54, 6, 48, 48); }
function handShape(x, y, a, down) {   // la main qui montre le geste
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.setLineDash([]);
  if (down) { ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.beginPath(); ctx.arc(-6, -8, 18, 0, TAU); ctx.fill(); }
  ctx.fillStyle = C.wht; ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-4, -2); ctx.arcTo(-4, -22, 0, -22, 4); ctx.arcTo(4, -22, 4, -16, 4); ctx.lineTo(4, -6); ctx.lineTo(12, -4); ctx.arcTo(18, -3, 18, 4, 5); ctx.lineTo(16, 16); ctx.lineTo(-4, 16); ctx.lineTo(-12, 4); ctx.arcTo(-14, -2, -8, -2, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
