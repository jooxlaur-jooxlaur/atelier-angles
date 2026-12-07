#!/bin/bash
# Reconstruit l'Atelier des fractions (version hors ligne, fiche PDF, app installable)
# et le copie dans le dossier fractions/ à la racine du dépôt (adresse : …/atelier-angles/fractions/).
# Il n'est relié à aucune page de l'Atelier des angles.
set -e
cd "$(dirname "$0")"
# la Trousse (stylo…) est la même dans les 2 applis : on refuse de publier une copie qui a divergé
node ../commun/sync.js
python3 build_offline.py
node mkpdf.js
python3 build_pwa.py
node mkicons.js
mkdir -p ../../fractions
cp -r pwa/. ../../fractions/
echo "Prêt : il reste à faire git add, commit et push sur main."
