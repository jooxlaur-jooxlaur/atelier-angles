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

## 11 décembre — lot L2 : le monde 1 jouable (fait, publié)
- `mirage/src/ui/` (`main.js`, `dessin.js`, `sons.js`, `icones.js`) + `src/page.html` → `node build.mjs` → `source/jeu/mirage.html` (130 ko, hors ligne, police Lexend dedans) → `publier.sh` → `jeu/mirage.html`.
- Carte 1-1 « Le Carrefour » faite à la main (`fixes.js`) : Borne sur le 62° donné, Miroir par un vrai demi-tour au doigt, une erreur prévue (« Collés : pas face à face », 1 d'énergie), Rempart avec la calculette (180 − 62), victoire, « Ta copie » comme au contrôle. Cartes 1-2 à 1-4 tirées par le générateur.
- Jamais 4 s sans savoir quoi faire : doigt dessiné (1,5 s au tutoriel), puis la bulle le dit en mots (« Touche le 62° : pose une tour. »), sans effacer un message de moins de 3,5 s. Le doigt et le joueur modèle visent la même tour (la plus utile pour les vagues qui restent, `couverture`).
- Écrans : la calculette passe en 5 colonnes quand la place manque (320 × 568, téléphone couché) ; le panneau ne défile jamais, la carte cède la place (170 px au moins). Pastille « nouveau » qui ne sort plus du bouton. Pas de double « 62° » sur la pièce.
- Erreur trouvée : un débutant qui pose ses Bornes d'abord **perdait 1-2** (Noyau à 0) alors que le joueur modèle gagnait ; et le doigt montrait « Lance la vague » avec 8 d'énergie (il ne regardait que la vague annoncée et le secteur seul, pas la vraie zone de tir). Corrigé : le réglage exige aussi qu'un débutant gagne (Noyau à 5 au monde 1, à 1 ensuite ; valeur gardée vérifiée, la force n'est pas tout à fait monotone) ; le doigt utilise la vraie zone sur les vagues qui restent.
- Tests : `tests/mirage-jeu.js` (1-1 au doigt à 414, 320, 896 couché : doigt + bulle en attendant, demi-tour, erreur payée 1, calculette, énergie jamais négative, panneau jamais coupé, victoire, copie sans « Or » ni « face à face » ; puis 1-2 à 1-4 jouées par un joueur appliqué). Il attrape la calculette qui déborde (remise exprès : 2 boutons hors de l'écran). `tests/mirage-moteur.js` : + « le débutant gagne ».
- Captures regardées : 414, 320, 896 couché, 1024 (accueil, attente, erreur, calculette, fin, copie, liste des mondes, 1-4).
- Suite : L3 (monde 2 Équerre, progression, maîtrise, aide).

## 11 décembre — lot L3 : le monde 2 « Le Chantier » (fait, publié)
- Monde 2 ouvert (`OUVERTS = 2`) : tour Équerre (coin droit codé, 90 − x), illusion Rapide. Carte « Nouvelle tour : Équerre » à la 1re carte.
- Geste les 3 premières fois (dashboard 4.3, point 7) pour **chaque** lien, plus seulement le Miroir : ligne droite = balayer le demi-tour plat (180°), coin = balayer le quart de tour (90°) ; contour en pointillés de ce qu'il faut balayer ; pendant un geste, il n'y a que « Annuler » dans le panneau (une seule chose à faire).
- Caméra : pendant un geste ou un calcul, la carte s'approche des angles de la preuve (2,2 fois au plus, seulement si ça grossit d'au moins 20 %), puis revient. Le décor de la ville est dessiné une fois, en coordonnées de la carte.
- Maîtrise (dashboard 6) : « appris » (prouvé une fois), « sûr » (3 preuves seul et sans erreur), « expert » (8, presque sans erreur), écrite à côté de chaque tour dans la liste des mondes. Une tour aidée ne compte pas.
- Tests ajoutés à `mirage-jeu.js` : le monde 2 s'ouvre quand le monde 1 est fini ; maîtrise montrée ; indice 1 (la source), 2 (le lien), 3 (le calcul), tour aidée pas comptée ; les 4 cartes du monde 2 gagnées au doigt ; après rechargement, étoiles et maîtrise gardées ; **copie exacte** sur les 7 cartes jouées (chaque calcul écrit refait, chaque « Donc » finit sur la vraie mesure, ni « Or » ni « face à face »).
- Captures regardées : 2-1 (nouvelle tour, balayage du coin agrandi, calculette), 1-1 à 320 (balayage de la ligne droite).
- Reste vu et pas corrigé : à 320 × 568, la carte garde 200 px de haut même quand le panneau a de la place (elle ne grandit pas d'un écran à l'autre, pour ne pas sauter).
- Suite : message à l'adulte pour l'essai n° 1, puis L4 (Rails : correspondants, certifier, Doutes ; Fleuve : Zigzag, Bouclier).

## 11 décembre — essai de l'adulte n° 1 : « je ne comprends rien dès le 1er écran » (boucle arrêtée)
- Retour : perdu dès l'accueil (vague ? diamant ? images ?) ; « On sait ^AOB^ = 62° » illisible pour un joueur qui n'a eu aucun cours ; le doigt dessiné visait le mauvais endroit ; « Plus vite » inutile ; le calcul « 180 − » arrivait sans aucune étape (il a tapé 62) ; 180 − 62 trop dur au début.
- Fait :
  - **départ guidé** (1re partie seulement, `COACH`, 21 étapes) : cristal, fantômes, chemin, ce qu'est un angle, son nom (trait jaune A → O → B), sa mesure, 1re tour, ce que veut dire « On sait », éclairs ; puis un « ? » prouvé par les opposés, puis par la ligne droite, le calcul en 2 temps (pourquoi 180 − 60, puis quelles touches). Tout le reste est éteint, la zone utile est éclairée, un faux toucher redit la consigne. JOUER ouvre 1-1 tant que le guide n'a pas été vu.
  - **nombres ronds** : dizaines au monde 1 (1-1 = 60° / 120°), multiples de 5 au monde 2.
  - « Plus vite » enlevé ; le doigt suit le guide (pendant le calcul : la touche suivante).
  - « On sait » : chaque fait se touche (l'angle clignote, la voix le lit).
- Tests : `mirage-jeu.js` vert (guide suivi à 414, 320, 896 couché : bulle visible, jamais sur la cible, un seul bouton actif ; mondes 1 et 2 gagnés) ; `mirage-moteur.js 300` vert.
- Réponse donnée sur les 1ers prototypes : Panier → le Scan (L7) ; Chantier → mini-jeu bonus possible plus tard.

## 11 décembre — méthode avant tout (boucle arrêtée, à la demande de l'adulte)
- L'adulte : « l'âme d'un jeu » = le joueur et ses Core Drives au centre ; apprendre sans s'en rendre compte, réutiliser, combiner ; varier les lieux et les activités ; lien avec la vraie vie ; compris par un enfant de 9 ans, désirable pour un ado ; jamais en ligne ; aucun élément sans stratégie ; l'échec doit exister, sans faire lâcher.
- Fait : `joueur-au-centre.md` (Yu-kai vérifié sur son site, avatars, piliers, MIRAGE au crible), `methode.md` (9 portes, 22 pièges, 13 questions, règles R1 à R10, fiche de proposition), `fonctions.md` (registre), `tests/strategie.js` (12 cas essayés : il refuse chaque erreur remise exprès), `publier.sh` refuse de publier si le registre n'est pas tenu. MIRAGE en pause.
- Relecture à froid : chiffre Quantic Foundry attribué à la mauvaise page, classement Brawl Stars pas sûr, phrase de physique fausse, 3 étapes de Yu-kai oubliées, passages anciens qui contredisaient les nouvelles règles : corrigés.
- Porte en cours : 0 (faire valider la méthode), puis 1 (questions sur les joueurs).

## 11 décembre (suite) — boucle des portes 1 à 7
- Portes 1 à 6 validées par délégation (« Toi, je juge au brouillon »), chacune avec sa fiche (`fiches/porte-N.md`), le test du registre vert à chaque fois.
- Erreurs attrapées en route : « 2-3-3 » attribué à Yu-kai sans source ; numéros de contradictions cités de mémoire ; une vraie contradiction (retour proportionnel contre « pas de tâtonnement ») ; « 21 cases » au lieu de 19 (d'où : les chiffres de mes fiches se comptent par un outil, R6).
- Porte 7 : `brouillon.html` (jouet en X, pièces d'angle, trou dans le brouillard, angle fantôme, demi-lune), test au doigt sur 3 tailles, captures regardées, publié. **Boucle arrêtée : à l'adulte d'essayer.**

## 11 décembre — essai de l'adulte n° 1 du brouillon : « perdu »
- But invisible (losange dans le brouillard), rien ne dit ce qui se prend, demi-lune à 3 règles cachées, pointillés du raté incompris, trop d'essais-erreurs. Détail : `fiches/porte-7.md`.
- Porte 7 pas validée. Grille des 4 secondes ajoutée à la méthode.

## 11 décembre (suite) — rappel des objectifs du cours, puis brouillon v2

- L'adulte : « n'oublie jamais qu'au final, il y a des compétences à apprendre, et surtout à comprendre… le lien dans sa vie réelle ».
- Fait : la carte des compétences (`fonctions.md`, « Compétences » : 16 compétences × 6 temps), exigée par `tests/strategie.js` (testé avec 2 bugs remis exprès) ; S13 et E27 à E29.
- Brouillon v2 : une seule notion de bout en bout (les opposés) : jouet, trou visible, brouillard, mot du prof + ciseaux, lettres, nombres, preuve rejouée. Demi-lune retirée. Grille des 4 secondes remplie (`fiches/porte-7.md`). 3 défauts vus sur les captures, corrigés.
- Arrêt : essai n° 2 de l'adulte.

## 11 décembre (soir) — après l'essai n° 2 : Tir cadré, tout le chapitre

- Décisions de l'adulte : Kahoot rejeté ; l'appli des angles n'est jamais donnée aux élèves ; structure reprise d'un jeu qui a fait ses preuves : oui.
- Méthode allégée : plus de nouvelle fiche de porte par élément. Une version jouable, le tableau des retours de l'essai dans `fiches/porte-7.md`, un test, les captures regardées.
- Fait : `tir.html` (9 chapitres, but exact, « Pourquoi ? », rédaction ligne par ligne, Bolt) + `tests/tir.js`. Défauts vus sur les captures et corrigés : lettre O sur un nombre, E sur 108°, corde parasite des arcs de la bissectrice, angle droit caché sous le ballon, panneau trop haut à 320, menu qui débordait.
- Arrêt : essai n° 3 de l'adulte.

## 11 décembre (nuit) — après l'essai n° 3 : le chantier, version 2

- Décision de l'adulte : les planches + ce qui marche dans Tir. MIRAGE, le basket et Tir en pause (gardés, toujours sur la page des jeux).
- Fait : `chantier2.html` (11 chapitres, démonstrations, pièce exacte, trou ou dépassement montré, carnet du chef dans chaque niveau, Bolt à recouper, la cale, carte du chantier) + `tests/chantier2.js`. Défauts vus sur les captures et corrigés : étiquettes l'une sur l'autre (placement libre), doigt aimanté vers une planche (toucher calculé), cale qui flottait entre les planches (dans la jonction), « Dans le triangle » après « On sait que », triangle illisible à 320 (étiquettes dehors, panneau plus compact), coin droit de la démonstration sans ses 2 côtés.
- Arrêt : essai n° 4 de l'adulte.

## 11 décembre (soir) — diagnostic « répétitif », jeu figé, plan de la boucle longue

- Diagnostic demandé par l'adulte (détail : `fiches/porte-7.md`, dernière section) : même boucle courte dans les 8 versions, aucune boucle longue, stratégies écrites mais pas construites, règles de l'appli qui ne laissent que l'exercice.
- Fait : `source/jeu/CLAUDE.md` (consignes du jeu, courtes, qui commandent) ; la ligne du jeu dans le grand `CLAUDE.md` réduite à un renvoi ; `chantier2.html` figé ; `plan-boucle-longue.md` (commandes de 2 à 4 coupes, épreuve à la fin, ma cabane, outils qui s'ouvrent, gabarit = justification qui devient un pouvoir, surprises).
- Rien de codé. Arrêt : l'adulte valide le plan.

## 11 décembre (nuit) — lot 1 de la boucle longue

- L'adulte : « ok » au plan (commandes, épreuve, cabane, outils, gabarit ; planches comptées à partir de la 3e commande).
- Fait dans `chantier2.html` (le seul jeu) : ma cabane (accueil), 20 commandes de 2 ou 3 coupes enchaînées, l'épreuve (bille, poids, vent, tourner, niveau), on ne recoupe que la pièce fausse, les 10 outils qui s'ouvrent (une notion réussie seule 2 fois), les planches et la réserve, la cabane qui s'agrandit. Défauts connus corrigés (Lexend dans le fichier, trait de la cale, arc sous les étiquettes, Bolt en 5 mots). Détail : `plan-boucle-longue.md`, section 9.
- `tests/chantier2.js` sections 6 et 7 : mesures imposées et plans refaits en calcul exact, règles de variété, une commande au doigt à 414 / 320 / 896 couché, une partie entière au doigt. Bugs remis exprès et attrapés : recouper efface les autres pièces ; la coupe 2 ne part pas de la mesure de la coupe 1.
- Arrêt : essai n° 4 de l'adulte.

## 12 décembre : essai n° 5, l'atelier (morceau de 2 minutes)
- L'adulte a répondu aux questions de `plan-decoupe.md` (« c'est toi le concepteur ») ; décisions : section 8 du plan.
- Fait : `atelier.html` (mur de 6 objets ; le cadre photo = bissectrice + 180° sur le bord ; l'étagère = complémentaires, bac qui répond à un nombre). Voix coupée dans `chantier2.html` et `tir.html`.
- `tests/atelier.js` : 141 vérifications au doigt, 414 / 320 / 896 couché. Bug remis exprès et attrapé : un coin accepté à 80°.
- Arrêt : l'adulte joue 2 minutes et décide.

## 12 décembre (suite) : essai n° 5 bis, l'atelier tout à la main
- Retours de l'adulte sur la version 1 (tampons pas clairs, curseur pas vu, 135 loin, « de A à Z », texte d'un coup, tampons qui se ressemblent, fiches en texte) : tableau dans `fiches/porte-7.md`.
- Fait : `atelier.html` réécrit (plan, établi, table, mur ; tout se glisse ou se touche ; bouton de scie, poignée, butée, coupe d'essai, assemblage, photo ; équerre, rapporteur, cale coupée). Détail : `plan-decoupe.md`, section 11.
- `tests/atelier.js` : 592 vérifications (doigt et souris ; 414, 320, 896 couché, et 414 avec les animations). Bug remis exprès et attrapé : un coin accepté à 80°. Clic fantôme trouvé par le test et corrigé (le toucher qui accroche au mur ouvrait la carte d'à côté).
- Arrêt : l'adulte rejoue.
