#!/bin/bash
# Copie les prototypes du jeu vers jeu/ à la racine (publié par GitHub Pages). Ne jamais modifier jeu/ à la main.
set -e
cd "$(dirname "$0")"
mkdir -p ../../jeu
cp index.html panier.html chantier.html arene.html mirage.html ../../jeu/
echo "Prêt : jeu/ à jour. Il reste à faire git add, commit et push sur main."
