#!/bin/bash
# Copie les prototypes du jeu vers jeu/ à la racine (publié par GitHub Pages). Ne jamais modifier jeu/ à la main.
set -e
cd "$(dirname "$0")"
# Le registre du jeu doit être tenu (methode.md) : sinon, on ne publie pas.
node tests/strategie.js || { echo "Publication refusée : registre fonctions.md pas tenu (voir methode.md)."; exit 1; }
mkdir -p ../../jeu
cp index.html atelier.html chantier2.html tir.html brouillon.html panier.html chantier.html arene.html mirage.html ../../jeu/
# La planche du jeu : Lexend reprise de atelier.html, posée à la copie
python3 - <<'PYX'
import re
lex = re.search(r'<style id="lexend">.*?</style>', open('atelier.html', encoding='utf-8').read(), re.S).group(0)
src = open('planche.html', encoding='utf-8').read()
open('../../jeu/planche.html', 'w', encoding='utf-8').write(src.replace('<!--LEXEND-->', lex, 1))
PYX
echo "Prêt : jeu/ à jour. Il reste à faire git add, commit et push sur main."
