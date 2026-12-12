# Choisir la technique

Lu à l'étape 4, **après** la conception (on choisit l'outil pour le jeu décidé, pas l'inverse). Vérifié le 12 décembre 2026.

## 1. Comparer, jamais imposer

Proposer **2 ou 3 options**, comparées sur :
- les appareils visés (dont les vieilles tablettes) ;
- hors ligne ;
- temps d'ouverture ;
- facilité pour une IA de le coder sans erreur ;
- beauté possible ;
- prix ;
- ce qu'on peut changer plus tard.

## 2. Familles connues (une liste de départ)

À chaque jeu, vérifier pour l'outil choisi : sa version, sa licence, s'il est encore entretenu.

| Genre de jeu | Pistes |
|---|---|
| Cartes, quiz, puzzle à cases, histoire à choix | page web classique (HTML, CSS), dessins SVG |
| Action en 2D (plateforme, course, tir vu de dessus) | moteur 2D pour le navigateur : Phaser, Kaplay ; PixiJS (seulement le dessin) |
| 3D | three.js (bibliothèque) ; Babylon.js ou PlayCanvas (moteurs plus complets) |
| Gros jeu, beaucoup de niveaux et de physique | Godot (gratuit), exporté pour le navigateur : tester sur les appareils visés |
| Monde partagé, jeu en ligne | Roblox (compte, en ligne) |
| Sans code | GDevelop (logiciel libre et gratuit, marche aussi hors ligne, exporte pour le navigateur ; son assistant IA semble passer par leur service en ligne : à vérifier) |
| Prototype très rapide par IA | Rosebud, Kimi Build : en ligne ; vérifier compte, prix, hors ligne, données, et si le jeu peut sortir de chez eux |

## 3. Partir de l'existant

- Partir du **modèle de départ officiel** de l'outil choisi (par exemple `npm create @phaserjs/game@latest` pour Phaser), pas d'un moule maison.
- Pour Godot, Unity, three.js : des paquets de consignes pour IA existent (exemple : GodotPrompter pour Godot 4). Les passer par la règle d'or 1, ne pas les installer à l'aveugle.
- Une bibliothèque ajoutée : licence libre (MIT, ISC, Apache…), rangée **dans** le jeu si le jeu doit marcher hors ligne, pesée (temps d'ouverture sur une vieille tablette).

## 4. Hors ligne et vie privée (si la personne l'a demandé à l'étape 1)

- Hors ligne : tout dans le jeu (polices, images, sons, bibliothèques) ; une app installable (service worker) si on l'ouvre sans internet. Erreurs déjà faites : `lecons.md`, section 4.
- Vie privée : rien n'est envoyé ; les données restent sur l'appareil ; une photo jamais dans le dépôt public. Erreurs déjà faites : `lecons.md`, sections 3 et 5.

## 5. La sortie de l'étape 4

La partie 4 de `jeu.md` : les options comparées (un petit tableau), le choix, sa raison, sa version, sa licence, la date de vérification. La personne dit oui.
