# Version « app » installable (PWA) de l'Atelier des fractions : marche sans internet, se met à jour toute seule.
# Elle vit dans le dossier /fractions/ du site : son cache s'appelle « fractions-… » et ne touche pas à celui des angles.
import os, hashlib, shutil, json
src = open('atelier-fractions-hors-ligne.html').read()
os.makedirs('pwa', exist_ok=True)
head_add = ('<link rel="manifest" href="manifest.webmanifest">'
            '<meta name="theme-color" content="#2445B5">'
            '<meta name="apple-mobile-web-app-capable" content="yes">'
            '<meta name="mobile-web-app-capable" content="yes">'
            '<meta name="apple-mobile-web-app-title" content="Fractions 5e">'
            '<meta name="apple-mobile-web-app-status-bar-style" content="default">'
            '<link rel="apple-touch-icon" href="icon-180.png">'
            '<link rel="icon" href="icon-192.png">')
assert '<meta charset="utf-8">' in src
src = src.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + head_add, 1)
sw_reg = '''<style>.upd-banner{position:fixed;left:50%;transform:translateX(-50%);bottom:max(16px,env(safe-area-inset-bottom,0px));z-index:90;display:flex;gap:12px;align-items:center;box-shadow:0 10px 30px rgba(0,0,0,.25);width:max-content;max-width:calc(100vw - 32px)}</style>
<script>
(function(){
  if(!("serviceWorker" in navigator)||location.protocol==="file:")return;
  var had=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js",{scope:"./"}).then(function(r){r.update().catch(function(){});}).catch(function(){});
  navigator.serviceWorker.addEventListener("controllerchange",function(){
    if(!had){had=true;return;}
    if(document.querySelector(".upd-banner"))return;
    var b=document.createElement("div");b.className="card upd-banner";b.setAttribute("role","status");
    b.innerHTML='<span>Nouvelle version installée.</span><button class="btn primary sm" type="button">Recharger</button>';
    b.querySelector("button").onclick=function(){location.reload();};document.body.appendChild(b);
  });
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
})();
</script>'''
assert src.rstrip().endswith('</body></html>')
src = src.rstrip()[:-len('</body></html>')] + sw_reg + '</body></html>'
open('pwa/index.html', 'w').write(src)
shutil.copy('fiche-memo-fractions.pdf', 'pwa/fiche-memo-fractions.pdf')
ver = hashlib.sha1((src + open('fiche-memo-fractions.pdf', 'rb').read().hex()[:2000]).encode()).hexdigest()[:10]
files = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './fiche-memo-fractions.pdf']
sw = '''/* Atelier des fractions : garde l'appli sur l'appareil pour l'utiliser sans internet. */
const V = "fractions-%s";
const FILES = %s;
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("fractions-") && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.match(r, {ignoreSearch: true, cacheName: V}).then(hit => hit || fetch(r).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => r.mode === "navigate" ? caches.match("./index.html", {cacheName: V}) : Response.error())));
});
''' % (ver, json.dumps(files))
open('pwa/sw.js', 'w').write(sw)
# id « ./ » : Chrome le lit comme la racine du site (« / »), pas comme fractions/. Bizarre mais unique : on le GARDE,
# car les liens sont déjà partagés ; changer l'id ferait de l'appli déjà installée chez quelqu'un une « autre » appli
# (2 icônes). Le vrai problème d'installation venait du scope des angles (voir source/build_pwa.py).
man = {"name": "Atelier des fractions", "short_name": "Fractions 5e",
       "description": "Les fractions et les nombres décimaux en 5e : dessins à manipuler, pas à pas, préparer le contrôle.",
       "lang": "fr", "id": "./", "start_url": "./", "scope": "./", "display": "standalone", "orientation": "any",
       "background_color": "#EEF2FA", "theme_color": "#2445B5",
       "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
                 {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
                 {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}
open('pwa/manifest.webmanifest', 'w').write(json.dumps(man, ensure_ascii=False, indent=1))
print('version', ver, 'taille', os.path.getsize('pwa/index.html'))
