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
const GROS = "NUL CUL CON SEX GAY PUE SOT FOU PET PIS ZOB NIK TUE FDP LSD KKK PUT BIT RAT SAL VIL NAZ ANE BEU WTF SDF HIV VIH DIE BAD FAT LAI VER POU".split(" "), motOk = s => !GROS.includes(s);   // 3 lettres tirées au hasard ne doivent jamais écrire un mot qui juge ou qui fait ricaner (un nom d'angle se lit dans les 2 sens : on vérifie les 2)
function hat(x0, x1, y, col, h = 6, lw = 2.2) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo((x0 + x1) / 2, y - h); ctx.lineTo(x1, y); ctx.stroke(); ctx.restore(); }   // le chapeau d'un nom d'angle : un toit au-dessus des 3 lettres
function paraFit(s, w, h, big = 19) { const k = s.indexOf("^") >= 0 ? 1.42 : 1.3; let z = big, L; for (;;) { L = wrapT(s, w, z); if ((L.length * z * k <= h && L.every(l => tw(l.replace(/\^/g, ""), z, 900) <= w)) || z <= 16) break; z--; } return { z, L, lh: z * k, h: L.length * z * k }; }   /* (un mot plus large que la zone, « ALTERNES-INTERNES » dans un panneau étroit, fait rétrécir aussi) */   // (avec des chapeaux, les lignes sont un peu plus hautes)
function para(s, cx, y0, w, y1, col, big = 19) {   // un texte sur plusieurs lignes, dans sa zone (il rétrécit jusqu'à 16 px, jamais moins) ; « ^AOB » s'écrit AOB sous son chapeau (0.16, 0.17)
  const F = paraFit(s, w, y1 - y0, big), z = F.z, lh = F.lh, up = s.indexOf("^") >= 0 ? 3 : 0;
  F.L.forEach((l, i) => { const y = y0 + lh / 2 + i * lh + up, plain = l.replace(/\^/g, ""); text(plain, cx, y, { size: z, wt: 900, col }); if (plain === l) return; if (typeof use === "function") use("chapeau"); const sp = tw(" ", z, 900); let x = cx - tw(plain, z, 900) / 2; l.split(" ").forEach(wd => { const pw = wd.replace(/\^/g, ""); if (wd[0] === "^") hat(x + 1, x + tw(pw.slice(0, 3), z, 900) - 1, y - z * 0.5, col); x += tw(pw, z, 900) + sp; }); });
  return F.h;
}
function muteBtn() { const x = W - 30, y = 30; ctx.beginPath(); ctx.arc(x, y, 22, 0, TAU); ctx.fillStyle = "rgba(244,241,255,.18)"; ctx.fill(); ctx.fillStyle = C.wht; ctx.beginPath(); ctx.moveTo(x - 10, y - 4); ctx.lineTo(x - 5, y - 4); ctx.lineTo(x + 1, y - 9); ctx.lineTo(x + 1, y + 9); ctx.lineTo(x - 5, y + 4); ctx.lineTo(x - 10, y + 4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = C.wht; ctx.lineWidth = 2.5; if (SAVE.mute) { ctx.beginPath(); ctx.moveTo(x + 5, y - 5); ctx.lineTo(x + 13, y + 5); ctx.moveTo(x + 13, y - 5); ctx.lineTo(x + 5, y + 5); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(x + 3, y, 8, -0.7, 0.7); ctx.stroke(); } hit("mute", W - 54, 6, 48, 48); }
function handShape(x, y, a, down) {   // la main qui montre le geste
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.setLineDash([]);
  if (down) { ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.beginPath(); ctx.arc(-6, -8, 18, 0, TAU); ctx.fill(); }
  ctx.fillStyle = C.wht; ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-4, -2); ctx.arcTo(-4, -22, 0, -22, 4); ctx.arcTo(4, -22, 4, -16, 4); ctx.lineTo(4, -6); ctx.lineTo(12, -4); ctx.arcTo(18, -3, 18, 4, 5); ctx.lineTo(16, 16); ctx.lineTo(-4, 16); ctx.lineTo(-12, 4); ctx.arcTo(-14, -2, -8, -2, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
