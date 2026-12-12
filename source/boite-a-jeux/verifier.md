# Construire et vérifier

Lu à l'étape 6 (la section 1) et à l'étape 7 (tout). Vérifié le 12 décembre 2026. Niveaux de preuve : `grilles.md`.

## 1. Construire par petits morceaux (étape 6)

- Relire d'abord `lecons.md` : seulement les familles qui touchent ce jeu.
- Un morceau = une chose qu'on peut essayer en 2 minutes (le geste principal d'abord).
- Le code de « ce qui est juste » (règles, calculs, score) séparé de l'habillage (dessin, sons) : changer de style ne casse pas le jeu.
- Avant de coder un outil ou un geste, écrire ses **chemins** : et si le joueur bouge, enlève, annule, se trompe, recharge la page, change d'appareil ? Chaque chemin a une réponse et un test.
- Après chaque morceau : les couches 2 et 6 ci-dessous, en petit.

## 2. Vérifier : les tranches de gruyère (étape 7)

Aucune couche ne voit tout ; empilées, elles laissent passer très peu. L'IA fait les couches 1, 2, 3 et 6, et montre ce qu'elle a vu (captures, résultats).

| Couche | Ce qu'elle attrape | Comment |
|---|---|---|
| 1. Listes d'experts | erreurs connues sur des milliers de jeux | accessibilité : Game Accessibility Guidelines (dont la partie « cognitif »), guides Xbox ; ergonomie : 10 règles de Nielsen ; plaisir et ennui : GameFlow, PLAY (`conception.md`, section 3) ; le joueur : `joueur.md`, section 4 |
| 2. Tests automatiques | textes coupés ou qui se chevauchent, boutons trop petits, écran qui déborde, hors ligne | l'IA écrit et lance les tests : captures à plusieurs tailles d'écran (petit téléphone, tablette debout et couchée, PC), gestes au doigt simulés |
| 3. Regard à froid | ce que le créateur ne voit plus | une 2e IA relit sans connaître le projet |
| 4. Vrais appareils | ce que les tests sur ordinateur ne voient pas (Safari sur iPhone et iPad, vieille tablette, doigt réel) | la personne ouvre le jeu sur les appareils du joueur |
| 5. Test humain de 2 minutes | ennui, confusion, envie | grille « Envie » (ci-dessous) |
| 6. Carnet des leçons | les erreurs déjà faites dans ces projets | `lecons.md` ; toute erreur nouvelle y est ajoutée (`ajouter.md`) |

**Les tests passent ≠ le jeu est bon** : regarder les captures, et les décrire par écrit.

## 3. Grille « Envie »

Grille maison (⚪, `grilles.md`). La personne, en 2 minutes de jeu :
1. À quelle minute je m'ennuie ?
2. Combien de vraies décisions en 2 minutes ?
3. Ai-je eu envie de refaire, ou de voir la suite ?
4. Ai-je eu un peu peur de rater ? (le suspense du jeu, pas la peur d'être jugé)
5. Qu'est-ce qui est à moi à la fin ?

## 4. La sortie de l'étape 7

La partie 7 de `jeu.md` : les couches passées, ce qu'elles ont trouvé, ce qui est corrigé, ce qui reste. Un problème de fond (ennui, boucle, but pas clair) renvoie à l'étape 3, pas à une retouche du dessin.
