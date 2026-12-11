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
| 6 | Les éléments et le plan de bataille | en cours | — |
| 7 | Le brouillon jouable | à faire | — |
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

## Éléments

Statut :
- `idée` : gardée pour ne pas la perdre, rien n'est exigé ;
- `retenu` : tout est exigé ;
- `rejeté` : le pourquoi est exigé.

Puissance et Facilité (Yu-kai) : de 1 à 5.

| ID | Élément | Statut | Stratégie | Métrique | Avatars | Core Drives | Phase | Action désirée | Puissance | Facilité | Grille | Validé adulte | Pourquoi (si rejeté) / note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| E1 | Pas de valeurs (62°, 180°) au début : l'angle se vit par l'ouverture et le geste | idée | — | — | — | — | — | — | — | — | — | — | idée de l'adulte (11 déc.) : « une idée comme une autre » |
| E2 | Rebond « comme un miroir » comme règle du jeu | idée | — | — | — | — | — | — | — | — | — | — | l'adulte : « je pense qu'il est assez mature pour le comprendre » |
| E3 | Varier les lieux et les activités | idée | — | — | — | — | — | — | — | — | — | — | l'adulte : pas sans stratégie d'abord |
| E4 | Mêmes types d'angles dans des dispositions différentes (variation) | idée | — | — | — | — | — | — | — | — | — | — | l'adulte : la répétition qui ancre |
| E5 | Chasse aux angles en photo (niveau fait d'un vrai objet) | idée | — | — | — | — | — | — | — | — | — | — | question posée à l'adulte, sans réponse |
| E6 | Lieux et objets de la vraie vie (coller) ; image du même tir sur un vrai lieu (pont) | idée | — | — | — | — | — | — | — | — | — | — | lien avec la vraie vie, demande de l'adulte |
| E7 | Tower Defense (« défendre ») de MIRAGE comme une activité | idée | — | — | — | — | — | — | — | — | — | — | MIRAGE en pause, moteur gardé |
| E8 | Bolt qui se trompe, l'élève le juge | idée | — | — | — | — | — | — | — | — | — | — | contre « recopier sans comprendre » (v4) |
| E9 | Défi à 2 sur le même appareil, ou par code dit de vive voix | idée | — | — | — | — | — | — | — | — | — | — | optionnel, jamais en ligne |
| E10 | Départ guidé de MIRAGE (21 bulles) | rejeté | — | — | — | — | — | — | — | — | — | — | explique avant de faire toucher (P2), murs de texte (P3) |
| E11 | Défi en ligne, classement entre joueurs | rejeté | — | — | — | — | — | — | — | — | — | — | l'adulte : pas en ligne pour un élève (P17) |
| E12 | Énergie (« éclairs ») de MIRAGE, telle qu'elle est | rejeté | — | — | — | — | — | — | — | — | — | — | l'adulte ne l'a pas comprise : retour qui ne déclenche rien (P7). Une limite de ressources pourra revenir, avec sa stratégie. |
| E13 | Le coup prévu : régler un angle, lâcher, le coup part sans correction (G1) | idée | — | — | — | — | — | — | — | — | — | — | brainstorm, fiches/porte-5.md |
| E14 | La cible cachée derrière un mur, touchée par une relation (G2) | idée | — | — | — | — | — | — | — | — | — | — | brainstorm, fiches/porte-5.md |
| E15 | L'angle fantôme : trace du coup raté et angle qui aurait marché ; la scène bouge avant le coup suivant (G3) | idée | — | — | — | — | — | — | — | — | — | — | brainstorm, fiches/porte-5.md |
| E16 | Mêmes relations, autres activités : viser, construire, plier, couper (G4) | idée | — | — | — | — | — | — | — | — | — | — | brainstorm, fiches/porte-5.md |
| E17 | Objets du vrai monde : ciseaux, barrière, rails, toit (G5) | idée | — | — | — | — | — | — | — | — | — | — | brainstorm, fiches/porte-5.md |
| E18 | Son terrain : pièces gagnées, ses coups, ses défis, gardés sur l'appareil (G6) | idée | — | — | — | — | — | — | — | — | — | — | brainstorm, fiches/porte-5.md |
| E19 | Le boss : un défi qui reprend tout, 3 coups, retentable sans perte (G7) | idée | — | — | — | — | — | — | — | — | — | — | brainstorm, fiches/porte-5.md |
