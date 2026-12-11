# MIRAGE TD — le plan du jeu (final, après 3 passes Octalysis)

> **11 décembre** : le Strategy Dashboard qui commande maintenant est `fiches/porte-2.md` (méthode `methode.md`). Celui-ci reste comme trace de MIRAGE.

> **En pause (11 décembre)** : `joueur-au-centre.md` passe avant ce fichier pour tout ce qui touche au joueur. Le départ guidé (21 bulles) est à refaire ; le reste attend les réponses de l'adulte.

11 décembre 2026. Ce fichier est **le plan à suivre** par la boucle autonome.
- Les 3 passes qui y mènent : `passes-octalysis.md` (passe 1 = v5 dans git, passe 2 = critique et Tower Defense, passe 3 = critique et plan).
- Le journal : `journal-boucle.md`.
- Ancien essai (v4, Angleshot) : `arene/`, publié à `jeu/arene.html`.

> **« Le Mirage envoie ses illusions. Seul ce qui est prouvé tient. »**
> Un Tower Defense où **chaque tour est une preuve**.

---

## 1. En une minute
- La carte = une **figure du cours**. Les droites sont des **routes**, les croisements des **carrefours**, chaque **angle** est un **terrain à bâtir**.
- **On ne bâtit que sur un angle dont on connaît la mesure exacte.** La base d'une tour est une **pièce en forme d'angle**. Elle remplit le terrain pile, ou elle dépasse / laisse un trou sous les yeux du joueur.
- **Bâtir = prouver** :
  1. toucher un terrain « ? » ;
  2. prendre un angle connu ;
  3. choisir **le lien** (opposés, ligne droite, coin, correspondants, alternes-internes, triangle, moitié) ;
  4. la pièce fait le mouvement ;
  5. calcul si besoin, à la calculette ;
  6. la tour se pose et **sa ligne de preuve s'écrit** : « On sait que… / le lien / Donc… ».
- **Le lien choisi décide du type de tour** : un même terrain prouvé de 2 façons donne 2 tours différentes. La preuve devient **une décision de jeu**.
- **La zone de tir d'une tour = son angle**, dessiné en couleur. La mesure se voit et sert.
- **2 temps qui ne se mélangent jamais** :
  - **Préparer** : le temps est arrêté, la vague suivante est annoncée (routes, nombre), on prouve, on bâtit.
  - **Vague** : 20 à 40 s, on regarde ses tours travailler.
  - Aucun hasard (comme Into the Breach).
- **La liste des tours d'une carte = une copie de contrôle** (« Ta copie », imprimable).
- La ville est vue de dessus, un peu inclinée, en 3D (three.js, modèles et effets CC0). L'allure d'un jeu, la lisibilité d'une figure.

## 2. Pour qui
- **L'élève** : 5e, a décroché en maths, joue à Rocket League, Minecraft, Roblox, Fortnite, aime le sport. Profil exact inconnu : le jeu doit marcher pour les 4 cases du 2 × 2 (`passes-octalysis.md` 2.5).
  - Prioritaire : **le Revanchard** (veut gagner, a peur d'échouer). Il a 2 Core Drives forts : CD2 (gagner, voir ses progrès) et CD3 (sa stratégie à lui).
- **L'adulte, testeur** (un joueur) : il valide le jeu avant de le montrer à l'élève. Il voit aussi ce qui est compris (« Ta copie », la maîtrise des liens).

## 3. Les métriques (dans l'ordre)
1. **Prêt pour le contrôle** : seul, sans aide, sur une carte type contrôle (4 à 6 angles, plusieurs liens, parallèles à démasquer), il prouve tout **et** écrit les preuves. Mesuré par la **Tour** (boss final, 3 étages = ceintures jaune, verte, noire).
2. **Il revient de lui-même** (cartes lancées sans qu'on le lui demande).
3. **Aucune réussite au hasard** : la maîtrise d'un lien ne compte que s'il est choisi juste du 1er coup, sans aide.
4. **L'adulte testeur dit « je rejouerais »**.

## 4. Les règles du jeu (exactes, pour coder)

### 4.1 La carte
- **Droites et segments** avec des **points nommés** (lettres du cours, lues par la voix).
- **Carrefours**, chacun avec 4 terrains (ou plus si 3 droites s'y croisent).
- **Une base** (le Noyau, à protéger) et **des entrées** d'où viennent les illusions.
- Les illusions **flottent en ligne droite** (1 virage au plus) du bord jusqu'au Noyau ; leur chemin est **montré** avant chaque vague. *(Décidé au lot L1 : sur les routes, elles longeaient les bords des terrains et la taille de l'angle ne servait à rien. En ligne droite, elles traversent les terrains : plus l'angle est grand, plus la tour tire longtemps.)*
- Chaque carte a sa **carte « On sait »** (toujours visible, repliable) : les mesures données, les parallèles données (flèches sur les routes), les angles droits codés (petit carré).
- **Ce qui n'est pas dans « On sait » n'est jamais vrai**, même si ça en a l'air.
- **Effet Mirage** : la figure n'est **pas à l'échelle** (chaque route tournée de 3 à 8° **au dessin seulement**, jamais dans les valeurs ; mesuré au lot L1 : la moitié des « ? » sont dessinés à 5° ou plus de leur mesure). Viser à l'œil ne marche pas.

### 4.2 Les terrains
- **Donné** (orange, sa mesure écrite) : on y bâtit tout de suite.
- **« ? »** (rose) : on y bâtit en prouvant.
- **Prouvé** (bleu, avec sa tour).
- **Interdit** (gris) : routes trop serrées ; il sert seulement de source.

### 4.3 Prouver (le geste principal)
1. Toucher un terrain « ? ». Les angles connus qui **peuvent** servir s'allument, ainsi que ceux qui ne peuvent pas (pas de tri fait à sa place).
2. Toucher (ou glisser) un angle connu : la **source**.
3. Choisir le **lien** dans une rangée d'icônes. Seuls les liens **déjà appris** y sont.
4. Si le lien ne va pas : la pièce fait le mouvement et **ne tombe pas juste** (elle dépasse, laisse un trou, ou n'arrive pas en face). Le jeu dit pourquoi en 6 mots (« Pas en face : pas opposés »). Cela coûte **1 énergie**.
5. Si le lien va :
   - la pièce fait le mouvement ;
   - « même mesure » → le nombre se recopie ; « 180 − » ou « 90 − » → la **calculette** s'ouvre, il tape, il **glisse** le résultat ;
   - un nombre faux → la pièce dépasse ou laisse un trou + pourquoi (« 180 − 62, pas 180 − 118 »).
6. La tour se pose. Sa **ligne de preuve** s'ajoute à « Ta copie ».
7. Les 3 premières fois qu'un lien est utilisé, **le joueur fait le geste lui-même** (demi-tour au doigt, glisser le long de la sécante, poser sur la ligne). Ensuite le mouvement est automatique.

Aucune réussite au hasard :
- une tour posée **après une erreur ou avec l'aide** ne compte pas pour la maîtrise ni pour la 3e étoile ;
- le nombre se tape, il ne se choisit pas parmi des propositions ;
- les liens faux coûtent.

### 4.4 Les liens et leurs tours
| Lien (règle du cours) | Mouvement de la pièce | Tour | Effet (se comprend en la voyant tirer) | Monde |
|---|---|---|---|---|
| **Opposés par le sommet** | demi-tour autour du carrefour | **Miroir** | tire dans son angle **et** dans l'angle opposé | 1 |
| **Ligne droite** (adjacents supplémentaires, angle plat) | posée sur la ligne : demi-cercle de 180 | **Rempart** | ralentit tout ce qui passe sur sa ligne | 1 |
| **Coin** (angle droit codé, complémentaires) | posée dans le coin : quart de cercle de 90 | **Équerre** | tire très vite, de près | 2 |
| **Correspondants** (si parallèles) | glisse le long de la sécante | **Rail** | tire le long de la sécante, jusqu'à l'autre carrefour | 3 |
| **Alternes-internes** (si parallèles) | Z : demi-tour au milieu de la sécante | **Zigzag** | le tir rebondit entre les 2 parallèles | 4 |
| **Moitié** (bissectrice) | pliée en 2 | **Lance** | un tir long, au milieu de l'angle | 5 |
| **Triangle** (somme = 180, vue en classe) | les 3 pièces bout à bout sur une ligne | **Prisme** | touche tout ce qui est dans le triangle | 6 |

- **La zone de tir = la forme de la preuve** (lot L1) : Borne et Miroir = l'angle (+ l'angle opposé pour le Miroir) ; Rempart = le demi-disque de la ligne droite ; Équerre = le coin droit codé ; Rail et Zigzag = l'angle + celui de l'autre carrefour ; Lance = l'angle entier coupé par la bissectrice, longue portée ; Prisme = l'intérieur du triangle.
- **Démasquer** (monde 5) : 2 angles correspondants (ou alternes-internes) **égaux** → les routes **sont** parallèles (elles reçoivent leurs flèches, Rail et Zigzag deviennent possibles). **Différents** → « pas parallèles » (le Mirage est démasqué). **Aucune mesure** → « on ne peut pas savoir ». Aussi : 3 points qui ont l'air alignés, mais la ligne fait 179° → pas une ligne droite (pas de Rempart possible).

### 4.5 Énergie, vagues, Noyau
- **Énergie** : une quantité par vague. Une tour coûte 2, un lien faux coûte 1. On ne peut pas tout prouver d'un coup : on choisit quels terrains, dans quel ordre.
- **Les tours prouvées servent de source** pour les suivantes : c'est la chaîne de la preuve, la flèche verte.
- **Vagues** : 4 à 6 par carte, annoncées (routes, nombre, type d'illusion). Le joueur lance la vague lui-même (sauf en Cauchemar).
- **Noyau** : 10 vies. 0 vie = « La ville a tenu jusqu'à la vague 3. Recommencer cette vague ? ». **On recommence la vague, rien n'est perdu.**
- **Étoiles** : ★ carte gagnée ; ★★ sans lien faux ; ★★★ sans aide et Noyau à 10. Des points de performance, jamais de travail.
- **Règle vérifiée par un test** : les tours des terrains **donnés** ne suffisent jamais à arrêter plus de la moitié d'une vague. Il faut prouver pour gagner.

### 4.6 Écrire la preuve : certifier
- Toucher une tour → « Certifier » : il range sa ligne de preuve (On sait que / *le lien* / Donc). Ensuite (dès le monde 3), il l'écrit en **choisissant les morceaux** ; au boss, en **remplissant** les trous.
- Une tour certifiée passe **niveau 2** (plus forte). C'est le booster.
- **Les Doutes** (illusions du monde 3 et plus) visent les tours **non certifiées** et les éteignent pour la vague. Ils sont **annoncés** une vague avant : on a le temps de certifier.
- La rédaction suit le prof : « On sait que » donne les mesures connues ; le lien sans mot-clé ; « Donc » le calcul. Jamais « Or ». Les explications vont dans une bulle.

### 4.7 L'aide (gardée de la v4, raison d'abord)
- 4 s sans geste → un doigt dessiné montre **quoi toucher** (pas la réponse).
- Bouton « Indice » (Bolt, le drone) :
  1. il allume la bonne source ;
  2. il montre le lien (le mouvement) ;
  3. il donne le calcul à recopier.
- Une tour posée avec l'indice ne compte pas pour la maîtrise.
- Après 2 erreurs de suite sur un même terrain, l'indice 1 arrive seul. Jamais « faux » : toujours pourquoi + quoi faire.

## 5. La campagne (6 mondes + la Tour)
Chaque monde = **une** nouvelle tour, en 4 cartes (kishōtenketsu : présenter, développer, retourner, défi) + 1 carte défi. Les liens appris avant restent **toujours** dans la rangée : les cartes les mélangent.

| Monde | Décor | Nouveau | Illusion nouvelle | Le retournement (carte 3) |
|---|---|---|---|---|
| 1 Le Carrefour | rues de ville | Miroir, Rempart (lire un angle, opposés, adjacents, supplémentaires) | **Brume** (simple) | 3 droites par un même point : des angles au même sommet qui ne sont **ni** opposés **ni** collés |
| 2 Le Chantier | grues, blocs | Équerre (angle droit, complémentaires) | **Rapide** | un petit carré caché par une tour : on le retrouve dans « On sait » |
| 3 Les Rails | voies ferrées | Rail (correspondants) + certifier | **Doute** | des voies qui **ont l'air** parallèles mais sans flèches : le Rail refuse |
| 4 Le Fleuve | canal, ponts | Zigzag (alternes-internes) | **Bouclier** (le Zigzag le contourne) | la sécante change selon le couple (une même route joue 2 rôles) |
| 5 Le Labo du Mirage | violet, qui ondule | Démasquer, Lance (bissectrice) | **Menteur** (affiche une fausse mesure) | « on ne peut pas savoir » est la bonne réponse |
| 6 Le Canyon | falaises, ponts | Prisme (triangle) | **Géant** | un triangle dont il faut trouver un angle par 2 chemins |
| **La Tour du Mirage** | tout | 3 étages = ceintures **jaune, verte, noire** (section 7) | toutes | le Mirage éteint une tour non certifiée : il faut tout écrire |

- **Carte défi** (1 par monde, + 1 du jour) : générée, avec son **code** (5 caractères). Un pote ou un parent tape le code et joue la même carte : on compare étoiles et énergie gardée.
- **Mode Cauchemar** (débloqué par 3 étoiles sur une carte) : moins d'énergie, vagues qui partent seules après 60 s, pas d'indice. Récompense : un skin de tour rare.
- **Duo** (séance) : 2 joueurs, chacun son tour une preuve, même énergie, même carte.
- **Scan** (échauffement, section 8).

## 6. Retours et récompenses
- **High five** (petit) : la pièce qui tombe pile (« clac »), la tour qui sort du sol, la ligne de preuve qui s'écrit.
- **Couronnement** (grand, 5 à 10 s, tout s'efface) : fin d'un monde, chaque étage de la Tour.
- **Status** : étoiles, ceintures, maîtrise de chaque lien (3 crans : appris, sûr, expert ; « sûr » = le mouvement devient automatique).
- **Access** : un monde = une nouvelle tour, donc une nouvelle façon de jouer ; Cauchemar ; cartes défi.
- **Power** : certifier (niveau 2) ; un lien maîtrisé va plus vite ; les tours prouvées servent de sources.
- **Stuff** : skins de tours (couleurs, formes) gagnés par les étoiles et le Cauchemar. Le joueur choisit sa couleur au début.
- **« Ta copie »** : la feuille des preuves de la carte, comme au contrôle, à montrer ou imprimer.
- **Carnet de l'adulte** (rien ne quitte la tablette) : liens maîtrisés, erreurs fréquentes (quel lien confondu avec quel autre), temps de jeu, cartes faites.

## 7. Calé sur la classe (pas de sujet de contrôle : le manuel et le diaporama du prof)
**A. Les exercices en ligne du manuel** (Mission Indigo 5e, chapitre 9, `ressources.hachette-education.com/26mi5/7956609_mi5_ei-0034.html`) : 3 ceintures.
| Ceinture | Ce qu'on y demande | Où dans le jeu |
|---|---|---|
| Jaune | nommer un couple (plusieurs noms possibles) ; points alignés ou non ; bissectrice oui / non ; une mesure avec 2 parallèles ; parallèles / pas parallèles / on ne peut pas savoir | Scan ; liens ; Démasquer ; Tour étage 1 |
| Verte | 8 phrases sur une même figure ; 3 droites concourantes, bissectrices exactes ; 4 angles à trouver avec des parallèles | cartes à plusieurs « ? » ; Lance ; Tour étage 2 |
| Noire | prouver parallèles ou pas, avec rédaction ; plusieurs étapes, somme du triangle | certifier ; Prisme ; Tour étage 3 |

**B. Le diaporama du prof « mémorisation des couples »** (2 angles coloriés, dire leur nom) :
- 2 droites qui se croisent ;
- 3 droites par un point ;
- 3 droites en triangle, **sans parallèles** : correspondants et alternes-internes sont des **positions**, l'égalité vient seulement avec des parallèles ;
- la sécante qui change selon le couple.
C'est le contenu du **Scan**.

Rien du prof ni du manuel n'est recopié dans le dépôt : seulement les types de questions.

## 8. Le Scan (l'échauffement, façon jeu de rythme)
- Une figure arrive, 2 angles s'allument. Il **glisse** vers le bon nom (4 noms autour). Pour « adjacents **et** supplémentaires » : un glissé en diagonale.
- « Aucun nom » existe.
- **Combo** : le tempo et la musique montent (x2, x3, x4).
- Une erreur casse le combo et montre **pourquoi** en 1 seconde (la sécante s'allume).
- Figures qui tournent et se déforment.
- 3 modes :
  - **Entraînement** (lent) ;
  - **Run** (90 s, son record) ;
  - **Survie** (3 erreurs).
- Il se débloque après le monde 1 ; chaque lien appris ajoute son nom.

## 9. Lisibilité (élève dys / TDAH) — vérifiée à chaque lot
- Une seule chose qui brille. 6 mots par bulle, avec la voix.
- Jamais 4 s sans savoir quoi faire.
- Pendant **Préparer**, rien ne bouge. Pendant la **Vague**, aucun geste n'est demandé.
- 8 illusions à l'écran au plus, grosses, lentes. Un tir = un trait lumineux.
- Les nombres sont de la couleur de leur angle. Le calcul est écrit en gros, jamais coupé.
- Boutons de 44 px au moins. Tailles testées : 414, 320, 896 couché, 1024.
- Pas de rouge pour une erreur (orange, pointillés). Pas d'étoiles vides humiliantes : les étoiles non gagnées ne s'affichent pas en creux sur la carte du monde.

## 10. Plan de bataille (lots, chacun testé, regardé, journalisé, commité ; publié s'il est jouable)
| Lot | Contenu | Tests |
|---|---|---|
| **L1** | **Moteur** (JS pur, sans 3D) : carte (droites, points, carrefours, terrains, parallèles, angles droits), liens et leur vérification, solveur (quels terrains sont prouvables, par quels chemins), générateur de cartes à partir d'une graine, code de carte, lignes de preuve comme le prof, chemins des illusions, simulation d'une vague (sans dessin) | 2000 cartes générées : chaque « ? » prouvable avec les liens du monde ; mesures refaites ; aucun lien faux accepté ; vague impossible à gagner avec les seuls terrains donnés ; même code = même carte |
| **L2** | **Monde 1 jouable** : rendu 3D de la carte, Préparer / Vague, tours Miroir et Rempart, pièce qui fait le mouvement, calculette, preuve qui s'écrit, étoiles, sons, le 1er quart d'heure de `passes-octalysis.md` 3.4 | parcours au doigt à 414 / 320 / 896 ; 1re tour en moins de 20 s ; jamais 4 s sans geste guidé ; captures regardées |
| **L3** | Monde 2 (Équerre), carte du monde, sauvegarde, maîtrise, « Ta copie », aide (indice) | sauvegarde et rechargement ; copie exacte |
| — | **Essai de l'adulte n° 1** (message, la boucle continue sur L4 en attendant) | — |
| **L4** | Monde 3 (Rail, parallèles, certifier, Doutes) et Monde 4 (Zigzag, Bouclier) | rédaction refaite comme le prof ; Doute annoncé |
| **L5** | Monde 5 (Démasquer, Lance, Menteur) et Monde 6 (Prisme, Géant) | réciproques, « on ne peut pas savoir », 179 ≠ 180, triangle |
| **L6** | La Tour (3 ceintures), couronnements, carnet de l'adulte | la Tour = types de la section 7 |
| **L7** | Scan | figures : noms refaits par la géométrie |
| **L8** | Cartes défi + codes, Cauchemar, Duo, skins | un code rejoue la même carte |
| **L9** | Finition : musique et sons, effets, accessibilité, vieilles tablettes, relecture complète (règle n° 1, briques), `jeu/index.html` | toute la batterie ; captures ; temps d'ouverture |
| — | **Essai final de l'adulte** : la boucle s'arrête | — |

## 11. Technique
- **Rendu en 2D (canvas), vu de dessus, sans perspective** (décidé au lot L1, contre le plan de départ en 3D) : la zone de tir **est** l'angle, une perspective le déformerait en plus du Mirage ; un canvas tient sur une vieille tablette ; l'essai 3D (Angleshot) n'a rien apporté au jeu. L'allure de jeu vient de l'éclairage (ville de nuit, néon), des effets et du son.
- Code : `source/jeu/mirage/src/` (petits fichiers : `moteur/` en calculs purs, testables sans navigateur ; `ui/` le jeu), assemblés par esbuild en **un seul fichier hors ligne** : `source/jeu/mirage.html`, copié en `jeu/mirage.html` par `publier.sh`.
- Modèles et sons **CC0 seulement** (KayKit, OpenGameArt ; sons faits par le code si rien ne va). Polices : Lexend (déjà dans le dépôt).
- Sauvegarde : localStorage (`mirage-…`), aucune donnée ne quitte la tablette.
- Tests : `source/jeu/tests/mirage-*.js` (Node pour le moteur, Playwright pour le jeu).

## 12. Ce qu'on garde de la v4
- La pièce en forme d'angle et ses mouvements.
- La calculette.
- Le demi-cercle de 180 (pas la barre).
- L'aide raison d'abord.
- Les tests « aucune réussite au hasard ».
- Bolt (en drone de l'indice).
- three.js.
