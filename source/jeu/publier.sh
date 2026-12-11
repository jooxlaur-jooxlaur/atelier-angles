#!/bin/bash
# Copie les prototypes du jeu vers jeu/ à la racine (publié par GitHub Pages). Ne jamais modifier jeu/ à la main.
set -e
cd "$(dirname "$0")"
# Le registre du jeu doit être tenu (methode.md) : sinon, on ne publie pas.
node tests/strategie.js || { echo "Publication refusée : registre fonctions.md pas tenu (voir methode.md)."; exit 1; }
mkdir -p ../../jeu
cp index.html atelier.html chantier2.html tir.html brouillon.html panier.html chantier.html arene.html mirage.html ../../jeu/
echo "Prêt : jeu/ à jour. Il reste à faire git add, commit et push sur main."
