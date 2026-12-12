# « Le chantier sous le toit » : la suite imaginée (maquettes, 12 décembre)

> Demande de l'adulte (12 décembre) : « les prototypes en version imaginée de la suite du chantier sous le toit (version 1), comme tu penserais le faire ; il doit aider le joueur à maîtriser tous les types d'angles vus en 5e, de « je ne sais pas faire » à « je sais exactement comment le faire » ». Forme : à moi de choisir, mais pas le vrai jeu pour l'instant.
> Ma réponse : des **maquettes cliquables** (`chantier-suite.html` → `jeu/chantier-suite.html`). Chaque chantier a un **moment clé** jouable (1 à 2 minutes) ; le reste est dessiné. Ce n'est pas le vrai jeu ; « L'atelier du quartier » reste le jeu en cours tant que l'adulte n'en décide pas autrement.
> Sources : les 2 cours de l'adulte (cours tapé + cours annoté avec les exercices du livre), relus le 12 décembre ; jamais dans le dépôt.

## 1. Ce que la suite garde du chantier v1, et ce qu'elle change
- **Gardé** (choisi par l'adulte à l'essai n° 3) : régler la scie au degré près, couper et poser, ça tient ou ça penche, la bille qui roule, le visuel (grenier, tuiles, planches).
- **Changé** (retours des essais 3 et 4) :
  - plus de pari « ça tient / ça roule » : la cale se **calcule** (une réussite ne vient jamais du hasard) ;
  - les croquis sont dessinés droits ou parallèles : **les nombres décident**, jamais le dessin ;
  - **un geste nouveau par chantier** (équerre, scie, demi-tour, pli, gabarit, sauterelle, cale, chemin) : la boucle courte ne se répète pas ;
  - la fiche se fait avec **3 tampons sur la figure** (« Sur le plan », « Toujours vrai », « Donc »), pas une liste de phrases à lire ;
  - une **boucle longue** : la maison qui s'allume, de la cave au toit.
- **Ajouté avant le grenier** : le chantier v1 commençait aux parallèles. Un élève qui ne sait rien a besoin du reste avant. La suite remet donc le grenier à sa place dans la maison (chantiers 7 et 8).

## 2. La maison : 9 chantiers, de la cave au toit
| N° | Pièce | Notions du cours | Geste nouveau | Moment clé jouable |
|---|---|---|---|---|
| 1 | La cave | angle, nommer (3 lettres), nul, aigu, droit, obtus, plat | poser l'équerre | le tri des chutes, puis nommer une chute |
| 2 | Le palier | supplémentaires, adjacents, plat = alignés | régler la scie, couper, poser | l'étagère sur la rampe : 180 − 53 |
| 3 | La chambre | complémentaires, angle droit codé | (scie) dans le coin du mur | l'équerre d'étagère : 90 − 37 |
| 4 | Le salon | opposés par le sommet | faire faire un demi-tour | la table en X : l'angle retombe en face |
| 5 | La salle de bains | bissectrice (÷ 2, × 2) | plier | le cadre du miroir : 130 ÷ 2 |
| 6 | Le couloir | alignés ou pas (somme = 180 ?) | poser les morceaux sur le gabarit, claquer le cordeau | le portemanteau (180) puis la tringle (179 : le dessin ment) |
| 7 | Sous le toit | correspondants (F), alternes-internes (Z), parallèles donc égaux | glisser et retourner la sauterelle | l'étagère à renfort : le F, le Z, couper le haut du renfort |
| 8 | Le grenier | égaux donc parallèles ; « mais ≠ » donc pas parallèles | régler la cale | l'étagère de Bolt : le voisin à 180, puis la cale de 4° |
| 9 | Le toit | enchaîner 2 ou 3 relations, 2 chemins justes | choisir son chemin | la charpente : par le F ou par le Z, puis 180 − 64 |
| fin | La crémaillère | tout, mélangé | — | (dessiné) la tempête, le chantier du jour, les défis à deux |

Pas dans ce cours : la somme des angles d'un triangle. Si le prof la fait, elle irait au toit (la ferme du toit).

## 3. Maîtriser : les 5 marches (les mêmes dans chaque chantier)
1. **Je découvre** : le geste montre la règle (la sauterelle glisse, le coin se plie). Rien ne compte.
2. **Avec les guides** : couleurs, arcs, F ou Z dessinés, gabarit du demi-tour visible.
3. **Tout seul** : plus de guides, d'autres nombres, la figure tournée.
4. **Ailleurs ou à l'envers** : un autre objet, ou retrouver la donnée à partir du résultat.
5. **Je l'explique** : les 3 tampons sans aide, et « trouve l'erreur de Bolt ».

Maîtrisé = marches 3, 4 et 5 réussies sans aide, sur 2 jours différents. Ce que le joueur voit : le gabarit du chantier passe du carton au bois, puis au métal. Jamais un score.
Ce qui revient : un client repasse 3 jours après (révision espacée) ; dès le chantier 3, une commande sur 3 mélange une notion d'avant ; chaque notion revient dans 3 chantiers au moins (tableau dans la maquette, page « Pour l'adulte »).

## 4. Garde-fous (règles du jeu)
- Échec dans le jeu ≠ échec de la personne : la planche penche, la bille roule, on recoupe en 10 secondes ; rien ne fait penser au joueur qu'il est nul (relire chaque message avec la question « qu'est-ce que le joueur pense de lui ? »).
- Aides en 3 paliers : la piste, le coup de pouce avec le dessin (le demi-tour, le quart de tour, le F, le Z), puis « Ce n'est pas grave » et la scie déjà réglée.
- Bulle de 6 mots, un peu plus si indispensable, à côté de ce qu'elle fait toucher. Boutons de 44 px. Erreur en orange ou en pointillés, jamais en rouge ; le juste = coche + mot.

## 5. Tester
`NODE_PATH=$(npm root -g) node tests/chantier-suite.js /tmp/captures` (depuis `source/jeu/`, après `bash publier.sh` ; « CHANTIER SUITE : TOUT VA BIEN », environ 4 100 vérifications, 7 minutes).
- Les 9 moments clés joués **avec des erreurs exprès** (mauvais bac, mauvais tampon, 3 coupes fausses, angle d'en face touché) : au doigt à 414 (vrais glissés), 320 (touchers, mouvement réduit), 896 couché, à la souris et au clavier à 1024.
- À chaque attente : mots qui jugent (filet `quartier/src/words.js`), bulle de 9 mots au plus et dans le dessin, bulle qui cache un nombre ou un « ? », textes du dessin qui se chevauchent, boutons de 44 px, bouton principal visible, cartes de 32 mots et 4 phrases, chaque calcul écrit refait.
- Puis : moment fini gardé, quitter en plein moment, rechargement (9 gabarits en bois), aucune erreur dans la page.
- Options : `FILE=…` (un autre fichier), `VP=414,320` (tailles), `ONLY=3,7` (chantiers).
- « À savoir » (pas une erreur) : à 320 px, une bulle cache un moment une lettre (M, N, L).
- Le test attrape un calcul faux remis exprès (« = 128° »). Il ne lit pas le sens : chaque message se relit avec « qu'est-ce que le joueur pense de lui ? ».

## 6. Où on en est (12 décembre)
- Fait : la maison, les 9 pages de chantier (5 marches dessinées), les 9 moments clés jouables, la crémaillère (dessinée), le programme couvert notion par notion (page « Pour l'adulte »).
- Captures regardées (414, 320, 896 couché, 1024). Corrigé après relecture : poignée du demi-tour (une flèche, plus un « C »), « demi-tour » et les calculs jamais coupés en fin de ligne, loupe du couloir qui cachait 146°, bacs de la cave sur une ligne à 320 px, message du mauvais bac (« Ici, la chute colle au coin de l'équerre. »), musée de Bolt dessiné pour lui.
- La suite dépend de l'adulte : continuer cette direction, ou en garder des morceaux pour « L'atelier du quartier ».
