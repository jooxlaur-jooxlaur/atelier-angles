# Journal de la boucle (MIRAGE)

Une entrée par tour : ce qui est fait, comment c'est vérifié, ce qui cloche encore, la suite. Le plan est dans `dashboard.md` (sections 12, 15 à 18).

## 10 décembre 2026, nuit : avant la boucle
- Fait : `dashboard.md` v5 (MIRAGE), calé sur le manuel (3 ceintures) et le diaporama du prof (section 15), mode Scan (section 16), décisions par défaut (section 17), règles de la boucle (section 18).
- Suite : **L1** (moteur de figures, pouvoirs, refus expliqués, carte « On sait », calculette, demi-cercle de 180).

## 11 décembre : réponses de l'adulte
- Revoir Octalysis 2 ou 3 fois avant de coder ; testeur = l'adulte ; jeu achevé et fonctionnel ; publié sur GitHub Pages.
- Début de la passe 2 (recherche) : intégration intrinsèque (Habgood et Ainsworth 2011, Zombie Division : la version où les maths sont le cœur du jeu fait mieux apprendre et jouer environ 7 fois plus longtemps) ; Into the Breach (aucun hasard, attaques annoncées : chaque tour est une énigme juste) ; kishōtenketsu de Nintendo (une mécanique par niveau : présenter, développer, retourner, conclure) ; Baba Is You (les règles sont des objets qu'on déplace) ; Euclidea (record de coups, plusieurs façons) ; codes d'entraînement de Rocket League ; leçons du Dashboard relues (2-3-3, matrice 2 × 2, anti-Core Drives, boucle principale, « idée juste cool » à jeter).
- Suite : finir la passe 2 (critique de la v5, réécriture), puis la passe 3, puis L1.

## 11 décembre, tour 1 de la boucle : passe 2 faite
- `passes-octalysis.md`, passe 2 : critique de la v5 (7 défauts, le plus grave : le fun arrivait **après** les maths, comme le « brocoli au chocolat » ; la mesure ne servait à rien dans le jeu ; trop large) → nouveau cœur **MIRAGE TD : chaque tour est une preuve** (on ne bâtit que sur un angle dont on connaît la mesure ; le lien choisi décide du type de tour ; la tour tire dans son angle ; vagues annoncées, aucun hasard ; les Doutes effacent les tours dont la preuve n'est pas écrite). Joueur en 2 × 2 (prioritaire : « le Revanchard »), anti-Core Drives, métriques revues, ce qu'on coupe.
- Relu : un chiffre non vérifié sur l'âge des joueurs de Tower Defense enlevé ; remplacé par une source (site de suivi).
- Suite : passe 3 (4 phases × 8 CD pour le TD, boucle principale, actions fines du 1er quart d'heure, lisibilité dys/TDAH, temps d'une vague, hasard), puis réécrire `dashboard.md` et le plan de bataille.

## 11 décembre, tour 1 (suite) : passe 3 faite, plan final
- `passes-octalysis.md`, passe 3 : 10 doutes sur la passe 2 tranchés (zone de tir = l'angle ; Préparer / Vague séparés ; lien faux = 1 énergie ; prouver obligatoire pour gagner ; Doutes annoncés ; campagne linéaire en kishōtenketsu ; codes de carte au lieu d'un écran coupé ; 3D gardée ; lettres dès le monde 1 ; geste fait par le joueur les 3 premières fois), 4 phases × 8 CD, boucle avec flèches vertes, 1er quart d'heure geste par geste.
- `dashboard.md` réécrit : MIRAGE TD, règles exactes pour coder, campagne, calage sur le manuel et le diaporama, Scan, lisibilité, plan L1 à L9, technique.
- Suite : **L1, le moteur** (`source/jeu/mirage/src/moteur/`, testé sous Node).

## 11 décembre — lot L1 : le moteur (fait)
- `mirage/src/moteur/` : `geom.js`, `rng.js`, `carte.js` (figure dessinée + figure vraie, refusée si le Mirage change l'ordre des routes), `liens.js` (7 liens vérifiés par la forme, jamais par les nombres ; `relation` servira au Scan), `solveur.js`, `preuve.js` (rédaction de l'appli : On sait que / le lien / Donc), `vague.js` (tours, zones, illusions, simulation au pas de 50 ms), `generateur.js` (17 modèles de figures, données minimales, Noyau, chemins, vagues, réglage par un joueur modèle), `code.js` (5 caractères).
- Test `tests/mirage-moteur.js` : 2000 cartes, 25 434 preuves refaites, 531 711 liens refusés dont 70 420 où le nombre tombait pareil (piège « même nombre, mauvais lien ») ; 135 cartes réglées : le bon joueur garde 7 vies ou plus, les données seules arrêtent la moitié au plus ; même code = même carte. Il attrape le bug remis exprès (côté d'une route mesuré dans le sens du rayon : 456 échecs).
- Erreur trouvée en route : les alternes-internes étaient pris pour des co-internes (côté mesuré dans le sens du rayon, qui s'inverse). Corrigé, et c'est ce bug que le test remet.
- Décisions (dans `dashboard.md`) : illusions en ligne droite ; zone de tir = forme de la preuve ; rendu 2D canvas (pourquoi) ; Mirage mesuré (49 % des « ? » à 5° ou plus).
- Suite : L2, le monde 1 jouable.
