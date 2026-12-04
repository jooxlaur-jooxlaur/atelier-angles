#!/bin/bash
# Reconstruit l'app (version hors ligne, fiche PDF, app installable) et la copie à la racine du dépôt.
# GitHub Pages publie la racine : les tablettes prennent la nouvelle version à leur prochaine ouverture avec internet.
set -e
cd "$(dirname "$0")"
python3 build_offline.py
node mkpdf.js
python3 build_pwa.py
node mkicons.js
cp -r pwa/. ..
echo "Prêt : il reste à faire git add, commit et push sur main."
