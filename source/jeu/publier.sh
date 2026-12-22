#!/bin/bash
# Copie les prototypes du jeu vers jeu/ à la racine (publié par GitHub Pages). Ne jamais modifier jeu/ à la main.
set -e
cd "$(dirname "$0")"
# Le registre du jeu doit être tenu (methode.md) : sinon, on ne publie pas.
node tests/strategie.js || { echo "Publication refusée : registre fonctions.md pas tenu (voir methode.md)."; exit 1; }
mkdir -p ../../jeu
cp index.html atelier.html chantier2.html tir.html brouillon.html panier.html chantier.html arene.html mirage.html ../../jeu/
# La planche du jeu et les maquettes de la suite du chantier : Lexend reprise de atelier.html, posée à la copie
python3 - <<'PYX'
import re
lex = re.search(r'<style id="lexend">.*?</style>', open('atelier.html', encoding='utf-8').read(), re.S).group(0)
for f in ('planche.html', 'chantier-suite.html'):
    src = open(f, encoding='utf-8').read()
    assert '<!--LEXEND-->' in src, f
    open('../../jeu/' + f, 'w', encoding='utf-8').write(src.replace('<!--LEXEND-->', lex, 1))
PYX
# Le jeu des angles pour tous : les prototypes 1 et 2 du vitrail (même Lexend, posée à la copie)
python3 - <<'PYX'
import re
lex = re.search(r'<style id="lexend">.*?</style>', open('atelier.html', encoding='utf-8').read(), re.S).group(0)
for n in ('1', '2'):
    src = open('pour-tous/proto%s.html' % n, encoding='utf-8').read()
    assert '<!--LEXEND-->' in src
    open('../../jeu/vitrail-proto%s.html' % n, 'w', encoding='utf-8').write(src.replace('<!--LEXEND-->', lex, 1))
# « 180 » : une seule version vivante (son numéro est dans le fichier : VERSION). Depuis la 9.0 (15 décembre) : la roue, tout le chapitre
src = open('pour-tous/jeu180-roue.html', encoding='utf-8').read()
assert '<!--LEXEND-->' in src
open('../../jeu/angles-180.html', 'w', encoding='utf-8', newline='\n').write(src.replace('<!--LEXEND-->', lex, 1))
# la 10.0 (essai : le Coin seul, refait depuis l'avis de l'adulte sur la 9.0 ; le fabricant de figures) : à côté de la 9.0, qui ne bouge pas
src = open('pour-tous/jeu180-v10.html', encoding='utf-8').read()
assert '<!--LEXEND-->' in src
open('../../jeu/angles-180-v10.html', 'w', encoding='utf-8', newline='\n').write(src.replace('<!--LEXEND-->', lex, 1))
# la v11 (le jeu complet, commencé le 15 décembre : la carte de la ville, un chapitre par règle) : à côté de la 10 et de la 9.0
src = open('pour-tous/jeu180-v11.html', encoding='utf-8').read()
assert '<!--LEXEND-->' in src
open('../../jeu/angles-180-v11.html', 'w', encoding='utf-8', newline='\n').write(src.replace('<!--LEXEND-->', lex, 1))
# « la course » (essai du 16 décembre : la sensation d'abord ; 2 minutes, le même geste du bras, à toute vitesse) : à côté de la v11, qui ne bouge pas
src = open('pour-tous/course-180.html', encoding='utf-8').read()
assert '<!--LEXEND-->' in src
open('../../jeu/angles-180-course.html', 'w', encoding='utf-8', newline='\n').write(src.replace('<!--LEXEND-->', lex, 1))
# « Rebonds » (démonstration du 16 décembre : une autre piste, 4 tirs, à juger sur du jouable) : à part de tout le reste
src = open('pour-tous/rebonds-essai.html', encoding='utf-8').read()
assert '<!--LEXEND-->' in src
open('../../jeu/angles-rebonds.html', 'w', encoding='utf-8', newline='\n').write(src.replace('<!--LEXEND-->', lex, 1))
# « le début » (16 décembre, soir : le vrai début, pour quelqu'un qui ne connaît rien aux angles) : assemblé par pour-tous/assembler.py
src = open('pour-tous/debut-180.html', encoding='utf-8').read()
assert '<!--LEXEND-->' in src
open('../../jeu/angles-180-debut.html', 'w', encoding='utf-8', newline='\n').write(src.replace('<!--LEXEND-->', lex, 1))
# « le début » s'installe sur l'écran d'accueil et se joue sans internet (0.25, 22 décembre) : à côté de la page, son gardien (sw-180.js),
# sa fiche d'installation (180.webmanifest) et ses 3 icônes. Le numéro de la réserve change dès que la page ou l'un de ces fichiers change.
import hashlib, shutil
d = 'pour-tous/hors-ligne/'; h = hashlib.sha256(); h.update(open('../../jeu/angles-180-debut.html', 'rb').read())
for f in ('180.webmanifest', 'icone-180-192.png', 'icone-180-512.png', 'icone-180-apple.png'):
    h.update(open(d + f, 'rb').read()); shutil.copyfile(d + f, '../../jeu/' + f)
sw = open(d + 'sw-180.js', encoding='utf-8').read(); h.update(sw.encode('utf-8'))
assert sw.count('@@V@@') == 1
open('../../jeu/sw-180.js', 'w', encoding='utf-8', newline='\n').write(sw.replace('@@V@@', h.hexdigest()[:10]))
# la 7.x (les aiguillages en 6 quartiers) reste jouable à côté, pour comparer
src = open('pour-tous/jeu180.html', encoding='utf-8').read()
assert '<!--LEXEND-->' in src
open('../../jeu/angles-180-v7.html', 'w', encoding='utf-8', newline='\n').write(src.replace('<!--LEXEND-->', lex, 1))
# la v6.3 (« les riders tombent » : la roue) reste jouable à côté, pour comparer (14 décembre, demande de l'adulte)
src = open('pour-tous/jeu180-v6.html', encoding='utf-8').read()
assert '<!--LEXEND-->' in src
open('../../jeu/angles-180-v6.html', 'w', encoding='utf-8', newline='\n').write(src.replace('<!--LEXEND-->', lex, 1))
# le prototype « Les aiguillages » (13 décembre, nuit) : une ville par compétence, le sticker, le code de sauvegarde
src = open('pour-tous/proto-aiguillages.html', encoding='utf-8').read()
assert '<!--LEXEND-->' in src
open('../../jeu/angles-180-aiguillages.html', 'w', encoding='utf-8', newline='\n').write(src.replace('<!--LEXEND-->', lex, 1))
PYX
# « L'atelier du quartier » : modules de quartier/src/ assemblés en un seul fichier hors ligne (esbuild), briques testées d'abord
( cd quartier && { [ -d node_modules ] || npm install --no-audit --no-fund; } && node tests/briques.mjs > /tmp/quartier-briques.txt && node tests/histoire.mjs >> /tmp/quartier-briques.txt && node build.mjs ) || { echo "Publication refusée : briques ou histoire du quartier (voir /tmp/quartier-briques.txt)."; exit 1; }
echo "Prêt : jeu/ à jour. Il reste à faire git add, commit et push sur main."
