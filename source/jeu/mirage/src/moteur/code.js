// Le code d'une carte : 5 caractères (monde 3 bits, modèle 4 bits, graine 18 bits). Un pote tape le code : même carte.
const AB = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function versCode(monde, modele, graine) {
  let n = ((monde & 7) << 22) | ((modele & 15) << 18) | (graine & 0x3ffff), s = "";
  for (let i = 0; i < 5; i++) { s = AB[n & 31] + s; n >>>= 5; }
  return s;
}
export function depuisCode(code) {
  const c = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/0/g, "O").replace(/1/g, "I");
  if (c.length !== 5) return null;
  let n = 0;
  for (const ch of c) { const k = AB.indexOf(ch); if (k < 0) return null; n = n * 32 + k; }
  return { monde: (n >>> 22) & 7, modele: (n >>> 18) & 15, graine: n & 0x3ffff };
}
