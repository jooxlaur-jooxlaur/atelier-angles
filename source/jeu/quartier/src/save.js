/* La sauvegarde : une seule clé, « quartier-v1 », dans le navigateur. Rien ne quitte l'appareil.
   Robuste : une sauvegarde abîmée est mise de côté (« quartier-v1-abime »), jamais effacée ; le stockage plein = on garde en mémoire. */
export const KEY = "quartier-v1";
export const VERSION = 1;

export function defaults() {
  return {
    v: VERSION,
    pseudo: "",
    look: { peau: 0, tenue: 0, casque: 0 },
    set: { sons: 1, bips: 1, voix: 0, effets: 1, noms: "3", calc: "apres" },
    story: { moment: "prologue", seen: {} },
    coffre: [null, null, null, null, null],
    skills: {},
    places: {},
    made: [],
    gh: {},
    essai: null,
    pro: null,
    carnet: [],
    days: []
  };
}
/* Fusion profonde des réglages et des objets connus : un champ ajouté plus tard prend sa valeur par défaut. */
function merge(d, o) {
  if (!o || typeof o !== "object" || Array.isArray(o)) return d;
  const r = { ...d };
  for (const k of Object.keys(o)) {
    const dv = d[k], ov = o[k];
    if (dv && typeof dv === "object" && !Array.isArray(dv) && ov && typeof ov === "object" && !Array.isArray(ov)) r[k] = merge(dv, ov);
    else if (dv === undefined || ov === null || typeof ov === typeof dv || dv === null) r[k] = ov;
  }
  return r;
}
/* Les versions futures passeront par ici (v1 → v2…), jamais en effaçant. */
export function migrate(o) { if (!o.v) o.v = 1; return o; }

export function createStore(storage) {
  const st = storage || (typeof localStorage !== "undefined" ? localStorage : null);
  const box = { S: defaults(), memOnly: false, damaged: false };
  box.load = () => {
    let raw = null;
    try { raw = st && st.getItem(KEY); } catch (e) { box.memOnly = true; }
    if (raw) {
      try { box.S = merge(defaults(), migrate(JSON.parse(raw))); }
      catch (e) { box.damaged = true; try { st.setItem(KEY + "-abime", raw); } catch (x) {} box.S = defaults(); }
    } else box.S = defaults();
    return box.S;
  };
  box.save = () => {
    if (!st) { box.memOnly = true; return false; }
    try { st.setItem(KEY, JSON.stringify(box.S)); box.memOnly = false; return true; } catch (e) { box.memOnly = true; return false; }
  };
  box.reset = () => { box.S = defaults(); box.save(); return box.S; };
  /* Le jour de jeu (pour « sur 2 jours au moins ») : date locale AAAA-MM-JJ. */
  box.markDay = day => { if (!box.S.days.includes(day)) { box.S.days.push(day); if (box.S.days.length > 400) box.S.days.shift(); } };
  return box;
}
export function today(d = new Date()) {
  const p = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
