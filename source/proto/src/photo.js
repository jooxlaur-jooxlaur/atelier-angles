/* 📷 Photo de l'exercice (E2) : la page du livre en fond de la feuille, pour décalquer la figure dessus.
   Repris de la Trousse de l'appli (source/commun/trousse.js : trPhotoPick, trPhotoCanvas, trOrder, trHomog, trWarp, trCorners),
   avec un rangement à part : base IndexedDB « tableau », magasin « photos », clé ph-… (l'ancien Tableau garde la sienne, « trousse »).
   Vie privée : la photo ne quitte jamais l'appareil. Jamais dans le stockage local (la figure ne garde que la clé), jamais envoyée,
   jamais dans le dépôt. Les tests fabriquent une fausse photo dans la page (window.__trPick = un Blob). */

/* prendre une photo (cam : l'appareil photo s'ouvre tout de suite) ou en choisir une déjà prise (la galerie) ; null si on annule.
   Il faut les 2 : sans « capture », Android 14 et plus n'ouvre que la galerie (retour du 8 décembre, tablette Android) ;
   avec « capture », l'iPad et Android ouvrent l'appareil photo ; un ordinateur ouvre le choix d'un fichier dans les 2 cas. */
export function phPick(cam) {
  if (window.__trPick) { const b = window.__trPick; window.__trPick = null; return Promise.resolve(b); }
  return new Promise(res => {
    const i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; if (cam) i.setAttribute("capture", "environment"); i.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0"; document.body.appendChild(i);
    let done = false; const end = v => { if (done) return; done = true; i.remove(); res(v); };
    i.addEventListener("change", () => end((i.files && i.files[0]) || null)); i.addEventListener("cancel", () => end(null)); i.click();
  });
}
/* la photo dans un canevas, réduite à 1600 px (une photo de téléphone fait 4000 px : trop lourd pour la tablette) */
export function phCanvas(blob, max = 1600) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(blob), im = new Image();
    im.onload = () => { const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c); };
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error("photo illisible")); };
    im.src = u;
  });
}
/* les 4 coins remis dans l'ordre (haut gauche, haut droite, bas droite, bas gauche), même si les ronds ont été croisés : jamais de photo en miroir */
export function phOrder(q) {
  const c = { x: q.reduce((s, p) => s + p.x, 0) / 4, y: q.reduce((s, p) => s + p.y, 0) / 4 };
  const o = q.slice().sort((a, b) => Math.atan2(a.y - c.y, a.x - c.x) - Math.atan2(b.y - c.y, b.x - c.x)); let i0 = 0;
  o.forEach((p, i) => { if (p.x + p.y < o[i0].x + o[i0].y) i0 = i; });
  return o.slice(i0).concat(o.slice(0, i0));
}
/* la transformation qui envoie 4 points sur 4 autres (une photo prise de biais → un rectangle) */
export function phHomog(src, dst) {
  const A = [], b = [];
  for (let i = 0; i < 4; i++) { const { x, y } = src[i], u = dst[i].x, v = dst[i].y; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); }
  for (let c = 0; c < 8; c++) {
    let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
    const d = A[c][c]; if (Math.abs(d) < 1e-9) return null;
    for (let r = 0; r < 8; r++) { if (r === c) continue; const f = A[r][c] / d; if (!f) continue; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
  }
  return b.map((v, i) => v / A[i][i]).concat(1);
}
/* redresser : la partie de la photo entre les 4 coins devient un rectangle (1400 px au plus) */
export function phWarp(cv, q, max = 1400) {
  const L = (a, b) => Math.hypot(a.x - b.x, a.y - b.y); let w = (L(q[0], q[1]) + L(q[3], q[2])) / 2, h = (L(q[0], q[3]) + L(q[1], q[2])) / 2;
  if (w < 20 || h < 20) return null; const k = Math.min(1, max / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k);
  const H = phHomog([{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w, y: h }, { x: 0, y: h }], q); if (!H || H.some(v => !Number.isFinite(v))) return null;
  const SW = cv.width, SH = cv.height, S = cv.getContext("2d").getImageData(0, 0, SW, SH).data, o = document.createElement("canvas"); o.width = w; o.height = h;
  const oc = o.getContext("2d"), oi = oc.createImageData(w, h), D = oi.data;
  for (let y = 0; y < h; y++) { const Y = y + 0.5; for (let x = 0; x < w; x++) {
    const X = x + 0.5, z = H[6] * X + H[7] * Y + 1, u = (H[0] * X + H[1] * Y + H[2]) / z - 0.5, v = (H[3] * X + H[4] * Y + H[5]) / z - 0.5;
    let x0 = Math.floor(u), y0 = Math.floor(v); const fx = u - x0, fy = v - y0, x1 = Math.min(SW - 1, Math.max(0, x0 + 1)), y1 = Math.min(SH - 1, Math.max(0, y0 + 1));
    x0 = Math.min(SW - 1, Math.max(0, x0)); y0 = Math.min(SH - 1, Math.max(0, y0));
    const a = (y0 * SW + x0) * 4, b2 = (y0 * SW + x1) * 4, c = (y1 * SW + x0) * 4, d = (y1 * SW + x1) * 4, j = (y * w + x) * 4;
    for (let n = 0; n < 3; n++) D[j + n] = (S[a + n] * (1 - fx) + S[b2 + n] * fx) * (1 - fy) + (S[c + n] * (1 - fx) + S[d + n] * fx) * fy;
    D[j + 3] = 255; } }
  oc.putImageData(oi, 0, 0); return o;
}
/* (toBlob peut rendre null sur un appareil à court de mémoire : on repasse alors par le texte de l'image) */
export const phBlob = cv => new Promise(res => cv.toBlob(b => { if (b) return res(b);
  const u = cv.toDataURL("image/jpeg", 0.82), s = atob(u.split(",")[1]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); res(new Blob([a], { type: "image/jpeg" })); }, "image/jpeg", 0.82));

/* recadrer : la photo en grand, 4 ronds à faire glisser sur les coins de l'exercice.
   Rend les 4 coins (dans l'ordre), "all" (toute la photo) ou null (annulé). */
export function phCorners(cv) {
  return new Promise(res => {
    const d = document.createElement("div"); d.className = "ph-crop"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Recadrer la photo");
    d.innerHTML = `<p class="ph-h">Glisse les 4 ronds autour de la figure :<br>l'appli cherche ses traits dedans.</p><div class="ph-box"><img alt="Photo de l'exercice"><svg class="ph-q" aria-hidden="true"></svg></div>
      <div class="ph-row"><button type="button" data-ph="no">Annuler</button><button type="button" data-ph="all">Toute la photo</button><button type="button" class="pri" data-ph="ok">Redresser</button></div>`;
    document.body.appendChild(d);
    const img = d.querySelector("img"), bx = d.querySelector(".ph-box"), ql = d.querySelector(".ph-q");
    const q = [[0.1, 0.1], [0.9, 0.1], [0.9, 0.9], [0.1, 0.9]].map(([x, y]) => ({ x: x * cv.width, y: y * cv.height }));
    const N = ["en haut à gauche", "en haut à droite", "en bas à droite", "en bas à gauche"];
    const hs = q.map((p, i) => { const h = document.createElement("button"); h.type = "button"; h.className = "ph-k"; h.setAttribute("aria-label", "Coin " + N[i]); bx.appendChild(h); return h; });
    const place = () => { const r = img.getBoundingClientRect(), br = bx.getBoundingClientRect(); if (!r.width) return; const k = r.width / cv.width, X = p => r.left - br.left + p.x * k, Y = p => r.top - br.top + p.y * k;
      hs.forEach((h, i) => { h.style.left = X(q[i]) + "px"; h.style.top = Y(q[i]) + "px"; });
      ql.setAttribute("viewBox", `0 0 ${br.width} ${br.height}`); ql.innerHTML = `<polygon points="${q.map(p => `${X(p)},${Y(p)}`).join(" ")}"/>`; };
    img.onload = place; img.src = cv.toDataURL("image/jpeg", 0.85);
    const ro = window.ResizeObserver ? new ResizeObserver(place) : null; if (ro) ro.observe(bx);
    hs.forEach((h, i) => h.addEventListener("pointerdown", e => { e.preventDefault(); try { h.setPointerCapture(e.pointerId); } catch (_) { /* rien */ }
      const mv = e2 => { const r = img.getBoundingClientRect(), k = cv.width / r.width; q[i] = { x: Math.min(cv.width, Math.max(0, (e2.clientX - r.left) * k)), y: Math.min(cv.height, Math.max(0, (e2.clientY - r.top) * k)) }; place(); };
      const up = () => { h.removeEventListener("pointermove", mv); h.removeEventListener("pointerup", up); h.removeEventListener("pointercancel", up); };
      h.addEventListener("pointermove", mv); h.addEventListener("pointerup", up); h.addEventListener("pointercancel", up); }));
    const close = v => { if (ro) ro.disconnect(); d.remove(); res(v); };
    d.addEventListener("click", e => { const b = e.target.closest("[data-ph]"); if (!b) return; const k = b.dataset.ph; close(k === "no" ? null : k === "all" ? "all" : phOrder(q.map(p => ({ ...p })))); });
    d.addEventListener("keydown", e => { if (e.key === "Escape") close(null); });
    setTimeout(() => { const b = d.querySelector('[data-ph="ok"]'); if (b) b.focus(); }, 60);
  });
}

/* le rangement des photos, sur l'appareil seulement */
const DB = () => new Promise((res, rej) => { if (!window.indexedDB) return rej(new Error("pas de rangement")); const r = indexedDB.open("tableau", 1);
  r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains("photos")) r.result.createObjectStore("photos"); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const IDB = (mode, f) => DB().then(db => new Promise((res, rej) => { const t = db.transaction("photos", mode), r = f(t.objectStore("photos"));
  t.oncomplete = () => { db.close(); res(r && r.result); }; t.onerror = t.onabort = () => { db.close(); rej(t.error); }; }));
/* Ranger : les octets de la photo et leur type ({t, d}), pas le Blob lui-même (retour du 9 décembre : sur l'iPhone, « Photo gardée pour
   cette séance seulement ») : Safari refuse souvent un Blob dans IndexedDB (« Error preparing Blob/File data… », navigation privée,
   appli posée sur l'écran d'accueil), il accepte toujours des octets. Et Safari perd parfois la connexion à la base après une mise
   en veille : on réessaie une fois, avec une connexion neuve. Lire rend toujours un Blob (aussi une photo rangée avant, en Blob). */
const phBytes = b => (b.arrayBuffer ? b.arrayBuffer() : new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsArrayBuffer(b); }));
const again = f => f().catch(() => new Promise(r => setTimeout(r, 120)).then(f));
export const phPut = async (k, b) => { const v = { t: b.type || "image/jpeg", d: await phBytes(b) }; return again(() => IDB("readwrite", st => st.put(v, k))); };
export const phGet = k => again(() => IDB("readonly", st => st.get(k))).then(v => (!v ? null : v instanceof Blob ? v : v.d ? new Blob([v.d], { type: v.t || "image/jpeg" }) : null));
export const phDel = k => IDB("readwrite", st => st.delete(k)), phKeys = () => IDB("readonly", st => st.getAllKeys());
/* une clé nouvelle : ph-<heure>-<hasard> (l'heure dit l'âge de la photo, pour le ménage) */
export const phKey = () => "ph-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
const phAge = k => { const t = parseInt(String(k).split("-")[1], 36); return Number.isFinite(t) ? Date.now() - t : Infinity; };
/* le ménage, au chargement : une photo dont plus rien ne parle dans le stockage local est effacée
   (sauf si elle a moins d'une minute : un autre onglet vient peut-être de la prendre) */
export async function phClean() {
  let keys; try { keys = await phKeys(); } catch (e) { return 0; }
  let all = ""; try { for (let i = 0; i < localStorage.length; i++) all += localStorage.getItem(localStorage.key(i)) || ""; } catch (e) { return 0; }
  let n = 0; for (const k of keys || []) if (!all.includes(k) && phAge(k) > 60000) { try { await phDel(k); n++; } catch (e) { /* tant pis */ } }
  return n;
}
