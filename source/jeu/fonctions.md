# Registre du jeu : portes, métriques, stratégies, éléments (11 décembre 2026)

Suit `methode.md`. **Un élément n'entre dans le jeu que s'il est « retenu » ici, avec sa stratégie, et quand sa porte est ouverte.** Vérifié par `node tests/strategie.js` (depuis `source/jeu/`), lancé aussi par `publier.sh`.

Format (lu par le test) :
- ne pas changer les colonnes des tableaux ;
- une case vide s'écrit `—` ;
- plusieurs valeurs sont séparées par des virgules ;
- « Validé adulte » = une date **et** ses mots entre « ».

## Délégation

L'adulte, 11 déc., à la question « qui valide les portes ? » : « Toi, je juge au brouillon ». Je valide seul les portes 1 à 6 ; la boucle s'arrête au brouillon jouable (porte 7), que l'adulte essaie et juge. Les portes 0, 7 et 8 restent les siennes.

Portes déléguées : 1, 2, 3, 4, 5, 6

Une validation déléguée s'écrit `délégué, <date>, fiches/porte-N.md`. La fiche suit `methode.md` section 5, plus 2 rubriques (le test les exige) :
- **Relecture à froid :** mes erreurs cherchées et corrigées (R6) ;
- **Contre-avis :** le meilleur argument contre ma décision, et pourquoi je décide quand même.

Contexte de jeu donné le même jour : en classe avec l'adulte, chez lui seul, en permanence ou au CDI ; tablette Android, iPad du collège, son téléphone, ordinateur ; durée « ça dépend » (le jeu doit marcher en 5 min comme en 30 min).

## Portes

| Porte | Nom | État | Validé adulte |
|---|---|---|---|
| 0 | Comprendre | validée | 11 déc., « commence » (réponse à « tu valides la méthode ? ») |
| 1 | Les joueurs | validée | délégué, 11 déc., fiches/porte-1.md |
| 2 | Le Strategy Dashboard | validée | délégué, 11 déc., fiches/porte-2.md |
| 3 | L'expérience visée | validée | délégué, 11 déc., fiches/porte-3.md |
| 4 | Les stratégies | validée | délégué, 11 déc., fiches/porte-4.md |
| 5 | Le brainstorm | validée | délégué, 11 déc., fiches/porte-5.md |
| 6 | Les éléments et le plan de bataille | validée | délégué, 11 déc., fiches/porte-6.md |
| 7 | Le brouillon jouable | en cours | — |
| 8 | Construire | à faire | — |

État : `à faire`, `en cours`, `validée`.

## Métriques

| ID | Métrique | Rang | Validé adulte |
|---|---|---|---|
| M1 | Réussit sans aide un défi dans une disposition jamais vue, en combinant ce qu'il sait | 1 | délégué, 11 déc., fiches/porte-2.md |
| M2 | Après un échec, réessaie au lieu de partir | 2 | délégué, 11 déc., fiches/porte-2.md |
| M3 | Revient jouer sans qu'on le lui demande | 3 | délégué, 11 déc., fiches/porte-2.md |
| M4 | En classe, reconnaît la situation d'un exercice du livre et dit pourquoi | 4 | délégué, 11 déc., fiches/porte-2.md |
| M5 | Montre un angle de la vraie vie et dit ce qu'il en sait | 5 | délégué, 11 déc., fiches/porte-2.md |

## Avatars

Le détail est dans `joueur-au-centre.md`, section 4.

| ID | Avatar |
|---|---|
| A1 | Revanchard |
| A2 | Compétiteur |
| A3 | Casseur |
| A4 | Bâtisseur |
| A5 | Enfant de 9 ans (doit comprendre) |
| A6 | Adulte testeur |

## Stratégies

| ID | Pour obtenir (action désirée) | Chez | Phase | Core Drives | Par quel moyen | Métrique | Statut | Validé adulte |
|---|---|---|---|---|---|---|---|---|
| S1 | O1, O2 : il touche sans lire, fait bouger une chose qui forme un angle | A1, A3, A5 | Découverte, Premiers pas | CD3, CD7 | le jeu s'ouvre sur une chose qui attend le doigt ; aucun texte avant le 1er toucher ; chaque geste change la scène dans la seconde | M3 | retenu | délégué, 11 déc., fiches/porte-4.md |
| S2 | O5 : 1re grande victoire, en moins de 2 minutes | A1, A5 | Premiers pas | CD2, CD3 | un but impossible à atteindre à l'œil, facile dès qu'on voit une relation entre 2 angles (prévoir un angle caché d'après un angle visible) ; réussite fêtée par une sensation forte | M1 | retenu | délégué, 11 déc., fiches/porte-4.md |
| S3 | O4, B7 : après un échec, il voit pourquoi et réessaie tout de suite | A1 | Premiers pas, Boucle | CD3, CD2, CD8 | l'échec se voit dans la scène (où ça va, et quelle relation aurait marché) ; rejouer en 1 toucher, sur la même relation mais dans une disposition un peu changée (on ne corrige pas à l'œil d'un essai à l'autre) ; rien de gagné n'est perdu ; aucun compteur d'échecs visible ; une piste seulement après plusieurs échecs, et une réussite aidée ne compte pas pour M1 | M2 | retenu | délégué, 11 déc., fiches/porte-4.md |
| S4 | O5, B6, F1 : réussir un vrai défi, jamais par hasard | A1, A2 | Boucle, Fin de jeu | CD2, CD8, CD7 | impossible de gagner en essayant tout : le résultat ne s'obtient que par la relation ; un défi qui reprend tout (boss), un peu stressant (essais comptés pour ce défi seulement), retentable sans perte | M1 | retenu | délégué, 11 déc., fiches/porte-4.md |
| S5 | B2 : réutiliser une relation dans une disposition nouvelle | A1 | Boucle | CD7, CD2 | la même relation revient tournée, retournée, cachée parmi d'autres traits, dans d'autres lieux et d'autres activités (théorie de la variation : ce qui reste = la relation) | M1 | retenu | délégué, 11 déc., fiches/porte-4.md |
| S6 | B1, B3 : choisir son chemin, combiner 2 relations ou plus pour un but | A1, A2 | Boucle | CD3, CD2 | des buts qui demandent d'enchaîner des relations, avec plusieurs chemins justes, chacun avec son intérêt | M1 | retenu | délégué, 11 déc., fiches/porte-4.md |
| S7 | B4, B5 : gagner un nouveau pouvoir, se servir d'un nombre quand l'œil ne suffit plus | A1, A4 | Boucle | CD2, CD3 | une relation sûre (réussie sans aide dans 2 dispositions) ouvre la suivante, qui rend possible ce qui ne l'était pas ; le nombre s'ouvre quand des figures trompent l'œil | M1 | retenu | délégué, 11 déc., fiches/porte-4.md |
| S8 | B8 : dire la raison avec les mots du prof | A1, A5 | Boucle | CD2, CD4 | le mot du prof est le nom d'un pouvoir qu'il a déjà, donné après usage ; le dire (le choisir) rend le pouvoir plus rapide ou plus fort | M4 | retenu | délégué, 11 déc., fiches/porte-4.md |
| S9 | B9 : s'arrêter quand il veut, reprendre où il en était, revenir | A1 | Boucle | CD4, CD2 | tout est gardé sur l'appareil à chaque action ; des parties de 1 à 3 minutes qui s'enchaînent ; ce qu'il a gagné reste visible | M3 | retenu | délégué, 11 déc., fiches/porte-4.md |
| S10 | O3 : premier but atteint, avec la sensation qui donne envie d'en refaire un | A3, A1 | Premiers pas, Boucle | CD3, CD7 | chaque réussite produit un effet d'autant plus fort que le coup est juste ; rien n'est donné pour avoir seulement joué | M3 | retenu | délégué, 11 déc., fiches/porte-4.md |
| S11 | F2 : inventer un défi, défier un pote sur le même appareil (optionnel) | A4, A2 | Fin de jeu | CD3, CD4, CD5 | il compose un défi avec les relations qu'il possède ; le jeu vérifie qu'il a une solution ; un pote le joue sur le même appareil | M1 | retenu | délégué, 11 déc., fiches/porte-4.md |
| S12 | F3 : reconnaître le jeu dans un exercice du livre ou dans la vraie vie | A1, A6 | Boucle, Fin de jeu | CD7, CD2 | les dispositions du jeu ressemblent aux figures du livre et à des objets réels (coller) ; l'adulte trouve sur l'appareil, en un coup d'œil, ce que l'élève a vécu, pour faire le pont en classe (faire le pont) | M4, M5 | retenu | délégué, 11 déc., fiches/porte-4.md |
| S13 | B10, F4 : justifier son coup comme le prof (On sait que, le lien, Donc) | A1, A5 | Boucle, Fin de jeu | CD2, CD4 | le coup réussi se rejoue en 3 temps, sur sa propre figure, chaque temps une ligne de la rédaction ; d'abord montré, puis il choisit le lien, puis il range les 3 lignes ; une preuve rangée garde le coup dans son terrain | M4 | retenu | délégué, 11 déc., fiches/porte-4.md |

## Éléments

Statut :
- `idée` : gardée pour ne pas la perdre, rien n'est exigé ;
- `retenu` : tout est exigé ;
- `rejeté` : le pourquoi est exigé.

Puissance et Facilité (Yu-kai) : de 1 à 5.

| ID | Élément | Statut | Stratégie | Métrique | Avatars | Core Drives | Phase | Action désirée | Puissance | Facilité | Grille | Validé adulte | Pourquoi (si rejeté) / note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| E1 | Pas de nombres (62°, 180°) au début : l'angle se vit par l'ouverture et le geste | retenu | S7, S2 | M1 | A5, A1 | CD3 | Premiers pas | O2, O3, O5 : vivre la relation avant de la chiffrer | 4 | 5 | 11 déc. | délégué, 11 déc., fiches/porte-6.md | idée de l'adulte (11 déc.) ; lot 0 |
| E2 | Rebond « comme un miroir » comme règle du jeu | idée | — | — | — | — | — | — | — | — | — | — | l'adulte : « je pense qu'il est assez mature pour le comprendre » |
| E3 | Varier les lieux et les activités | idée | — | — | — | — | — | — | — | — | — | — | repris dans E16 |
| E4 | Variation : même relation, disposition qui change (tournée, retournée, cachée parmi d'autres droites) | retenu | S5 | M1 | A1 | CD7, CD2 | Boucle | B2 : réutiliser dans une disposition nouvelle | 5 | 4 | 11 déc. | délégué, 11 déc., fiches/porte-6.md | l'adulte : la répétition qui ancre ; lot 0 (tourné, 3 droites) |
| E5 | Chasse aux angles en photo (niveau fait d'un vrai objet) | idée | — | — | — | — | — | — | — | — | — | — | question posée à l'adulte, sans réponse |
| E6 | Lieux et objets de la vraie vie (coller) ; image du même tir sur un vrai lieu (pont) | idée | — | — | — | — | — | — | — | — | — | — | repris dans E17 (coller) et E23 (faire le pont) |
| E7 | Tower Defense (« défendre ») de MIRAGE comme une activité | idée | — | — | — | — | — | — | — | — | — | — | MIRAGE en pause, moteur gardé |
| E8 | Bolt qui se trompe, l'élève le juge | idée | — | — | — | — | — | — | — | — | — | — | contre « recopier sans comprendre » (v4) |
| E9 | Défi à 2 sur le même appareil (chacun son tour) | retenu | S11 | M1 | A2 | CD5 | Fin de jeu | F2 : défier un pote, optionnel | 2 | 4 | 11 déc. | délégué, 11 déc., fiches/porte-6.md | lot 5 ; le code dit de vive voix n'est pas retenu (pas de stratégie) |
| E10 | Départ guidé de MIRAGE (21 bulles) | rejeté | — | — | — | — | — | — | — | — | — | — | explique avant de faire toucher (P2), murs de texte (P3) |
| E11 | Défi en ligne, classement entre joueurs | rejeté | — | — | — | — | — | — | — | — | — | — | l'adulte : pas en ligne pour un élève (P17) |
| E12 | Énergie (« éclairs ») de MIRAGE, telle qu'elle est | rejeté | — | — | — | — | — | — | — | — | — | — | l'adulte ne l'a pas comprise : retour qui ne déclenche rien (P7). Une limite de ressources pourra revenir, avec sa stratégie. |
| E13 | Le coup prévu : régler un angle, lâcher, le coup part sans correction (G1) | idée | — | — | — | — | — | — | — | — | — | — | repris dans E21 (la pièce lâchée part sans correction) |
| E14 | Le trou caché : la place où va la pièce est dans le brouillard ; on ne peut pas la régler à l'œil | retenu | S2, S4 | M1 | A1, A5 | CD2, CD7 | Premiers pas, Boucle | O5 : réussir par une relation, pas à l'œil | 5 | 4 | 11 déc. | délégué, 11 déc., fiches/porte-6.md | lot 0 |
| E15 | L'angle fantôme : après un raté, le brouillard s'ouvre, on voit le trou et la pièce posée ; le coup suivant, la figure a un peu tourné | retenu | S3 | M2 | A1 | CD3, CD7 | Premiers pas, Boucle | O4, B7 : voir pourquoi, réessayer tout de suite | 5 | 4 | 11 déc. | délégué, 11 déc., fiches/porte-6.md | lot 0 |
| E16 | Autres activités, même relation : boucher, construire, ouvrir, viser | retenu | S5, S6 | M1 | A1, A3, A4 | CD3, CD7 | Boucle | B2, B3 : réutiliser et combiner ailleurs | 4 | 2 | 11 déc. | délégué, 11 déc., fiches/porte-6.md | lot 3 |
| E17 | Objets du vrai monde dans les scènes : ciseaux, barrière, rails, toit | retenu | S12, S5 | M4, M5 | A1, A6 | CD7 | Boucle, Fin de jeu | F3 : reconnaître hors du jeu | 4 | 3 | 11 déc. | délégué, 11 déc., fiches/porte-6.md | lot 3 |
| E18 | Son terrain : pièces gagnées posées, ses meilleurs coups, gardés sur l'appareil | retenu | S9, S11 | M3 | A4, A1 | CD4, CD2 | Boucle, Fin de jeu | B9 : revenir à ce qui est à lui | 3 | 3 | 11 déc. | délégué, 11 déc., fiches/porte-6.md | lot 4 |
| E19 | Le boss : une grande figure, un seul angle donné, tous les trous à boucher, 3 coups, retentable sans perte | retenu | S4 | M1 | A1, A2 | CD2, CD8 | Boucle | B6 : vrai défi qui reprend tout | 4 | 4 | 11 déc. | délégué, 11 déc., fiches/porte-6.md | lot 1 |
| E20 | Le jouet en X : 2 droites qui se croisent, on les fait tourner au doigt, les angles en face prennent la même couleur | retenu | S1, S7 | M3, M1 | A1, A3, A5 | CD3, CD7 | Découverte, Premiers pas | O1, O2 : toucher sans lire, voir la relation avant de s'en servir | 5 | 4 | 11 déc. | délégué, 11 déc., fiches/porte-6.md | lot 0 |
| E21 | Les pièces d'angle : toucher un angle visible en fait une pièce ; la lâcher l'envoie vers le trou, sans correction ; le geste dit la relation (demi-tour = opposés, retourner sur la ligne = supplémentaires, glisser = correspondants) | retenu | S2, S4, S6, S7 | M1 | A1, A4, A5 | CD3, CD2 | Premiers pas, Boucle | O3, O5, B2, B3 : choisir le bon angle et le bon geste | 5 | 4 | 11 déc. | délégué, 11 déc., fiches/porte-6.md | lot 0 (demi-tour) ; lot 1 (ligne) ; lot 2 (glisser) |
| E22 | Le nom du pouvoir : quand une relation est sûre, une carte s'ajoute avec le mot du prof, dit par la voix | retenu | S8 | M4 | A1, A5 | CD2, CD4 | Boucle | B8 : le mot du prof devient son mot | 3 | 4 | 11 déc. | délégué, 11 déc., fiches/porte-6.md | lot 1 |
| E23 | Le coin de l'adulte : les relations vécues, avec l'objet réel qui va avec, en un coup d'œil, sur l'appareil | retenu | S12 | M4, M5 | A6 | CD2 | Boucle, Fin de jeu | F3 : l'adulte fait le pont en classe | 3 | 4 | 11 déc. | délégué, 11 déc., fiches/porte-6.md | lot 2 |
| E24 | Le nombre quand l'œil ne suffit plus : des angles trop proches portent leur mesure ; une pièce à fabriquer en tapant sa mesure | retenu | S7 | M1 | A1 | CD2, CD3 | Boucle | B5 : le nombre comme pouvoir | 4 | 3 | 11 déc. | délégué, 11 déc., fiches/porte-6.md | lot 2 |
| E25 | Gardé à chaque action ; parties de 1 à 3 minutes qui s'enchaînent ; reprise là où il en était | retenu | S9 | M3 | A1 | CD4 | Boucle | B9 : s'arrêter et reprendre sans rien perdre | 4 | 5 | 11 déc. | délégué, 11 déc., fiches/porte-6.md | lot 0 |
| E26 | L'effet de réussite : la pièce claque dans le trou, le brouillard part, ce qui était bloqué se lève | retenu | S10 | M3 | A3, A1 | CD3, CD7 | Premiers pas, Boucle | O3 : la sensation qui donne envie d'en refaire un | 4 | 4 | 11 déc. | délégué, 11 déc., fiches/porte-6.md | lot 0 |
| E27 | Le replay = la preuve : le coup réussi se rejoue en 3 temps, chaque temps écrit une ligne (On sait que / le lien / Donc) ; plus tard il choisit le lien, puis il range les lignes | retenu | S13, S8 | M4 | A1, A5 | CD2, CD4 | Boucle, Fin de jeu | B8, B10 : dire et écrire pourquoi, avec les mots du prof | 5 | 3 | 11 déc. | délégué, 11 déc., fiches/porte-6.md | lot 2 (montré), lot 3 (le lien), lot 4 (ranger) |
| E28 | Les formes de l'angle dans le jouet : en tournant, l'angle s'aimante au coin droit (petit carré) et au plat (les 2 côtés alignés) ; nul, aigu, obtus se voient par rapport à eux | retenu | S1, S7 | M1 | A1, A5 | CD3, CD7 | Découverte, Premiers pas, Boucle | O2, B4 : vivre droit, plat, aigu, obtus, nul avant de les nommer | 4 | 4 | 11 déc. | délégué, 11 déc., fiches/porte-6.md | lot 1 |
| E29 | Les lettres : les points portent des lettres comme dans le livre ; le trou est désigné par son nom (^AOD^) ; le replay les écrit | retenu | S8, S12 | M4 | A1, A5 | CD2 | Boucle | B8 : nommer un angle comme le livre | 3 | 4 | 11 déc. | délégué, 11 déc., fiches/porte-6.md | lot 2 |

## Compétences

Les objectifs du cours (l'adulte, 11 déc. : « comprendre tous les angles du cours, savoir les calculer, savoir justifier pourquoi… si possible, qu'il puisse faire le lien dans sa vie réelle »). **Chaque compétence passe par les 6 temps**, dans l'ordre : la **vivre** (un geste, sans mot), l'**utiliser** (elle fait réussir), la **nommer** (le mot du prof), la **calculer** (le nombre), la **justifier** (On sait que / le lien / Donc), la retrouver dans la **vraie vie**. Une case = les éléments retenus qui le font, ou `— : la raison`. Vérifié par `tests/strategie.js`.

| ID | Compétence (cours) | Vivre | Utiliser | Nommer | Calculer | Justifier | Vraie vie | Lot |
|---|---|---|---|---|---|---|---|---|
| C1 | Un angle : un sommet, 2 côtés (demi-droites) ; plus ou moins ouvert | E20 | E21 | E22 | — : pas de calcul, c'est la base des suivantes | — : rien à prouver, c'est une définition | E17 | 0 |
| C2 | Nommer un angle (sommet au milieu ; plusieurs noms possibles) | E29 | E29 | E22 | — : pas de calcul | E27 | — : les lettres n'existent que sur une figure ; le lien se fait sur l'exercice du livre (E23) | 2 |
| C3 | Nature : nul, aigu, droit, obtus, plat (points alignés) | E28 | E28 | E22 | E24 | E27 | E17 | 1 |
| C4 | Mesurer, estimer (repères 45°, 90°, 135°, 180°) | E28 | E24 | E22 | E24 | — : mesurer n'est pas une preuve (règle du prof) ; le rapporteur est dans l'appli | E17 | 2 |
| C5 | Adjacents (même sommet, un côté commun, de part et d'autre) | E21 | E21 | E22 | E24 | E27 | E17 | 1 |
| C6 | Complémentaires (ensemble, un angle droit : 90°) | E28 | E21 | E22 | E24 | E27 | E17 | 1 |
| C7 | Supplémentaires (ensemble, un angle plat : 180°) | E21 | E21 | E22 | E24 | E27 | E17 | 1 |
| C8 | Opposés par le sommet (même mesure) | E20 | E21 | E22 | E24 | E27 | E17 | 0 |
| C9 | Bissectrice (2 moitiés égales ; l'angle entier = le double) | E16 | E16 | E22 | E24 | E27 | E17 | 3 |
| C10 | Correspondants, alternes-internes (reconnaître) | E21 | E21 | E22 | — : reconnaître ne se calcule pas ; le calcul est C11 | E27 | E17 | 2 |
| C11 | Avec des parallèles : correspondants et alternes-internes ont la même mesure | E21 | E21 | E22 | E24 | E27 | E17 | 2 |
| C12 | Même mesure, donc parallèles ; a ≠ b, donc pas parallèles | E16 | E16 | E22 | E24 | E27 | E17 | 3 |
| C13 | Triangle : les 3 angles font 180° | E21 | E21 | E22 | E24 | E27 | E17 | 4 |
| C14 | Alignés ou pas (179° n'est pas 180°) | E28 | E16 | E22 | E24 | E27 | E17 | 4 |
| C15 | 2 perpendiculaires à une même droite sont parallèles | E16 | E16 | E22 | — : pas de calcul, un raisonnement | E27 | E17 | 4 |
| C16 | Rédiger : On sait que / le lien / Donc | E27 | E27 | E22 | E24 | E27 | E23 | 2 |
