# Version hors ligne : les polices sont intégrées dans le fichier (même police que l'Atelier des angles).
import re, base64, subprocess, os
os.makedirs("fonts", exist_ok=True)
css = open("../fonts.css").read()
blocks = re.findall(r'/\* ([a-z\-]+) \*/\s*(@font-face \{.*?\})', css, re.S)
out, cache, seen, order = [], {}, {}, []
for subset, blk in blocks:
    if subset != 'latin': continue
    url = re.search(r'url\((https://[^)]+)\)', blk).group(1)
    if url not in cache:
        fn = 'fonts/' + str(len(cache)) + '.woff2'
        if not os.path.exists(fn) or os.path.getsize(fn) == 0:
            subprocess.run(['curl', '-s', '-o', fn, url], check=True)
        cache[url] = base64.b64encode(open(fn, 'rb').read()).decode()
    fam = re.search(r"font-family: '([^']+)'", blk).group(1)
    w = int(re.search(r'font-weight: (\d+)', blk).group(1))
    key = (fam, url)
    if key not in seen: seen[key] = [w, w]; order.append(key)
    else: seen[key] = [min(seen[key][0], w), max(seen[key][1], w)]
for fam, url in order:
    lo, hi = seen[(fam, url)]
    out.append("@font-face{font-family:'%s';font-style:normal;font-weight:%d %d;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}" % (fam, lo, hi, cache[url]))
fontcss = '<style>\n' + '\n'.join(out) + '\n</style>'
src = open('atelier-fractions.html').read()
src = re.sub(r'<link rel="preconnect"[^>]*>\n', '', src)
src, n = re.subn(r'<link rel="stylesheet" href="https://fonts.googleapis.com[^>]*>', lambda m: fontcss, src)
assert n == 1, 'lien des polices introuvable'
src = src.replace('<meta name="claude:viewport-fit-sides" content="cover">\n', '')
head = ('<!doctype html><html lang="fr"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
        '<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}'
        'body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style>'
        '</head><body>')
open('atelier-fractions-hors-ligne.html', 'w').write(head + src + '</body></html>')
print('polices', len(out), 'taille', os.path.getsize('atelier-fractions-hors-ligne.html'))
