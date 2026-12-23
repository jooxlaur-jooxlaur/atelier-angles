/* 180 · LE DÉBUT : garde le jeu sur l'appareil, pour y jouer sans internet.
   Fichier source : source/jeu/pour-tous/hors-ligne/sw-180.js ; publier.sh le copie dans jeu/ et y écrit le numéro de la réserve.
   Il ne s'occupe que de la page du jeu et de ses 4 fichiers : tout le reste du site passe au réseau, comme avant (l'appli des angles a sa propre réserve, à la racine : « angles-… »). */
const V = "jeu180-5da5c0a21f";
const FILES = ["./angles-180-debut.html", "./180.webmanifest", "./icone-180-192.png", "./icone-180-512.png", "./icone-180-apple.png"];
const OWN = new Set(FILES.map(f => new URL(f, location).pathname));
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("jeu180-") && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || !OWN.has(u.pathname)) return;
  /* le réseau d'abord : une version nouvelle arrive tout de suite. Sans réseau, ou s'il traîne plus de 4 secondes : la réserve.
     La réserve se range sans ce qui suit le « ? » : la page s'ouvre aussi hors ligne avec ?journal ou ?adulte. */
  e.respondWith((async () => {
    const hit = () => caches.open(V).then(c => c.match(u.pathname));
    try {
      const res = await Promise.race([fetch(r), new Promise((ok, no) => setTimeout(() => no(new Error("lent")), 4000))]);
      if (res && res.ok) { const cp = res.clone(); e.waitUntil(caches.open(V).then(c => c.put(u.pathname, cp)).catch(() => {})); return res; }
      return (await hit()) || res;
    } catch (x) { return (await hit()) || Response.error(); }
  })());
});
