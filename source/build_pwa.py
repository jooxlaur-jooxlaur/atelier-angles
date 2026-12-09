# Construit la version « app » (PWA) : marche sans internet et se met à jour toute seule.
import os, hashlib, shutil, json, time
src = open('atelier-angles-hors-ligne.html').read()
os.makedirs('pwa', exist_ok=True)
head_add = ('<link rel="manifest" href="manifest.webmanifest">'
            '<meta name="theme-color" content="#2445B5">'
            '<meta name="apple-mobile-web-app-capable" content="yes">'
            '<meta name="mobile-web-app-capable" content="yes">'
            '<meta name="apple-mobile-web-app-title" content="Angles 5e">'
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
  navigator.serviceWorker.register("sw.js").then(function(r){r.update().catch(function(){});}).catch(function(){});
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
shutil.copy('fiche-memo-angles.pdf', 'pwa/fiche-memo-angles.pdf')
# le nouveau Tableau (proto/tableau.html, fait par source/proto/build.mjs) est gardé hors ligne avec l'appli (étape E1) :
# il entre dans la version, pour que les tablettes prennent aussi ses mises à jour (relancer publier.sh après build.mjs)
proto = open('../proto/tableau.html').read() if os.path.exists('../proto/tableau.html') else ''
# Le service worker est enregistré par le Tableau avec le territoire « ../ » : il voit tout le site (maquette/, essais…).
# Il ne doit servir depuis sa réserve que SES fichiers (FILES). Avant (9 décembre) : il gardait toute page vue une fois
# et la resservait pour toujours (la maquette de la barre restait à sa 1re version dans le navigateur de l'utilisateur).
SW_RULE = 'own-files-only-1'
ver = hashlib.sha1((SW_RULE + src + proto + open('fiche-memo-angles.pdf','rb').read().hex()[:2000]).encode()).hexdigest()[:10]
files = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './fiche-memo-angles.pdf'] + (['./proto/tableau.html'] if proto else [])
sw = '''/* Atelier des angles : garde l'appli sur l'appareil pour l'utiliser sans internet. */
const V = "angles-%s";
const FILES = %s;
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
''' % (ver, json.dumps(files))
open('pwa/sw.js', 'w').write(sw)
# Installation (accord de l'utilisateur, 7 décembre 2026) : l'appli des fractions vit dans le sous-dossier fractions/.
# Avec scope « ./ », le territoire des angles englobait fractions/ : la tablette disait « déjà installée » sur la page des
# fractions. Donc scope = la seule page des angles ; id = l'identifiant d'avant (/atelier-angles/), pour que l'appli
# déjà installée reste la même (progrès gardés). Vérifié par source/fractions/tests/installer.js.
man = {"name": "Atelier des angles", "short_name": "Angles 5e", "description": "Les angles en 5e : figures à manipuler, pas à pas, préparer le contrôle.",
       "lang": "fr", "id": "/atelier-angles/", "start_url": "./index.html", "scope": "./index.html", "display": "standalone", "orientation": "any",
       "background_color": "#EEF2FA", "theme_color": "#2445B5",
       "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
                 {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
                 {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}
open('pwa/manifest.webmanifest', 'w').write(json.dumps(man, ensure_ascii=False, indent=1))
open('pwa/.nojekyll', 'w').write('')
open('pwa/README.md', 'w').write("# Atelier des angles\n\nOutil pour expliquer les angles en 5e : figures à manipuler, parcours pas à pas, préparer le contrôle.\n\nOuvrir `index.html` dans un navigateur, ou l'installer sur l'écran d'accueil : il marche ensuite sans internet.\n")
print('version', ver, 'size', os.path.getsize('pwa/index.html'))
