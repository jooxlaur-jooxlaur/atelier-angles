/* ================= LE JOURNAL DE PARTIE (pour l'adulte : ajouter ?journal à l'adresse ; il reste sur l'appareil) =================
   Un bouton carnet en haut (ou la touche J) ouvre le texte ; « Copier », puis coller dans la conversation. */
const JOURNAL0 = /[?&]journal/.test(location.search), JKEY = KEY + "-journal", JT0 = performance.now();
let JL = [], JOPEN = false;
if (JOURNAL0) { try { JL = JSON.parse(localStorage.getItem(JKEY) || "[]"); } catch (e) { } }
function jlog(what, o = {}) { JL.push({ t: Math.round((performance.now() - JT0) / 100) / 10, what, ...o }); if (JL.length > 800) JL.splice(0, JL.length - 800); if (JOURNAL0) { try { localStorage.setItem(JKEY, JSON.stringify(JL)); } catch (e) { } } }
function jText() {
  const val = v => Array.isArray(v) ? v.join(", ") : v === true ? "oui" : v === false ? "non" : v;
  return JNAME + " " + VERSION + " · journal · écran " + W + "×" + H + "\n" + JL.map(e => "[" + e.t + " s] " + e.what + Object.entries(e).filter(([k, v]) => k !== "t" && k !== "what" && v !== "" && v !== null && v !== undefined && !(Array.isArray(v) && !v.length)).map(([k, v]) => " · " + k + " : " + val(v)).join("")).join("\n");
}
function openJournal() {
  if (JOPEN) return; JOPEN = true;
  const d = document.createElement("div"), bt = "min-height:48px;padding:0 18px;border:0;border-radius:12px;font:800 17px " + FONT + ";cursor:pointer;";
  d.id = "journal"; d.style.cssText = "position:fixed;inset:0;z-index:9;touch-action:auto;background:rgba(11,13,26,.97);display:flex;flex-direction:column;gap:10px;padding:14px;box-sizing:border-box;font:16px " + FONT + ";color:#f4f1ff";
  d.innerHTML = `<div style="font-weight:800;font-size:18px">Journal de partie</div><div>Touche « Copier », puis colle le texte dans la conversation.</div><textarea readonly style="flex:1;min-height:80px;width:100%;box-sizing:border-box;background:#10132a;color:#f4f1ff;border:2px solid #8a90bd;border-radius:10px;padding:10px;font:16px ${FONT};-webkit-user-select:text;user-select:text"></textarea><div style="display:flex;gap:10px;flex-wrap:wrap"><button data-k="c" style="${bt}background:#ffd23f;color:#10132a">Copier</button><button data-k="f" style="${bt}background:#2a2f5a;color:#f4f1ff">Fermer</button><button data-k="e" style="${bt}background:#2a2f5a;color:#ff9a3c">Vider</button></div>`;
  const ta = d.querySelector("textarea"); ta.value = jText(); document.body.appendChild(d); ta.scrollTop = ta.scrollHeight;
  d.addEventListener("click", ev => { const b = ev.target, k = b.dataset && b.dataset.k; if (!k) return;
    if (k === "c") { ta.focus(); ta.select(); const ok = () => { b.textContent = "Copié"; }, old = () => { try { if (document.execCommand("copy")) ok(); } catch (e) { } }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(ok, old); else old(); }
    if (k === "f") { d.remove(); JOPEN = false; cv.focus(); }
    if (k === "e") { if (b.dataset.sure) { JL = []; try { localStorage.removeItem(JKEY); } catch (e) { } ta.value = jText(); b.textContent = "Vider"; delete b.dataset.sure; } else { b.dataset.sure = "1"; b.textContent = "Sûr ? Tout vider"; } } });
}
function journalBtn(x) { if (!JOURNAL0) return; ctx.beginPath(); ctx.arc(x, 30, 22, 0, TAU); ctx.fillStyle = "rgba(255,210,63,.9)"; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.strokeRect(x - 8, 20, 16, 20); [26, 31, 36].forEach(y => { ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.stroke(); }); hit("journal", x - 24, 6, 48, 48); }
const secSince = t0 => Math.round((performance.now() - (t0 || performance.now())) / 100) / 10;
