/* Atelier des angles : garde l'appli sur l'appareil pour l'utiliser sans internet. */
const V = "angles-dacdbe55b1";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./fiche-memo-angles.pdf", "./proto/tableau.html"];
/* seulement les fichiers de l'appli : toute autre page du site (maquette, essais) va au réseau, jamais à la réserve */
const OWN = new Set(FILES.map(f => new URL(f, location).pathname));
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("angles-") && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  const u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.pathname.includes("/fractions/") || !OWN.has(u.pathname)) return;
  e.respondWith(caches.match(r, {ignoreSearch: true}).then(hit => hit || fetch(r).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => r.mode === "navigate" ? caches.match("./index.html") : Response.error())));
});
