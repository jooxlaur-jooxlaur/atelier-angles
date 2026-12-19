# « 180 » : le jeu entier (conçu le 19 décembre 2026)

> Ce fichier commande la suite. Il remplace les plans de la suite écrits dans `squelette.md` (qui reste l'histoire du projet et le détail de ce qui est déjà construit).
> **Pour reprendre la boucle : lire la section 10 « Où j'en suis », faire l'étape suivante, la cocher.**
> Demande de l'adulte (19 décembre, ses mots dans `fiches/porte-7.md`) : carte blanche totale, en boucle ; un **jeu** (pas un cours) qui amène n'importe qui, seul, de « je ne sais rien des angles » à « je m'en sers dans ma vie » ; ne plus s'arrêter à la 5e ; le style de jeu, les pouvoirs et les boosters peuvent changer d'un niveau à l'autre et même dans un niveau ; onboarding pas à pas ; histoire, motivateurs humains, UX et UI.

## 1. La promesse et le joueur
- **La promesse** : « Tu ne sais rien des angles. À la fin, tu les vois partout et tu sais t'en servir. »
- **Le joueur** : n'importe qui, seul, sans adulte : un enfant de 10 ans, un ado qui décroche, un adulte qui a oublié. Le joueur en tête reste l'ado qui aime les jeux vidéo et le sport (un public trop large donne un jeu fade), mais rien ne suppose un âge ni une classe. On ne dit jamais « collège » ni « prof ».
- **Les 2 tests** de chaque morceau : sans les maths, le geste amuse-t-il ? (oui) Sans les maths, peut-on gagner ? (non).

## 2. Ce qu'on garde, ce qui change
- **On garde** (validé par l'adulte sur le début 0.3) : le rider dans la ville la nuit ; le geste « tourner de tant depuis tout droit » ; la recette d'une règle (elle naît d'un geste du joueur, le calcul est fait de ses nombres, le mot vient après, l'aide s'enlève en marches, puis le dessin ment, la carte se gagne en 2 temps) ; les pourquoi liés à la réponse ; jamais bloqué ; les outils (pièces communes, garde-fou, robot débutant, `avant-de-livrer.md`).
- **Ce qui change** : le jeu n'est plus une suite de plateaux. C'est une **ville de 7 mondes**. Chaque monde a **son style de jeu**, ses pouvoirs, son boss. Les règles gagnées dans un monde **resservent** dans les suivants (c'est ça, la maîtrise). Et chaque monde finit dans **la vraie vie**.

## 3. L'histoire
- La ville s'est éteinte. Un bug, **le Tordu**, tord tout ce qu'on voit : les rails, les plans, les panneaux. À l'œil, tout le monde tombe. « Les riders tombent. Pas toi. »
- Toi, tu apprends à **ne plus te fier à l'œil** : tu mesures, tu calcules, tu prouves. Chaque quartier rallumé chasse le Tordu un peu plus loin.
- Chaque rider relevé rejoint **ta bande**. Certains sont des **spécialistes** : ils t'apportent un pouvoir (la mesureuse et son rapporteur, le menuisier et sa scie, la navigatrice et sa boussole…).
- Le Tordu revient en **boss** à la fin de chaque monde : tout est mélangé, tordu, sans aide.
- La fin : la ville entière allumée, vue du ciel. Tes tracés y sont.

## 4. La carte des savoirs (tout ce que le jeu doit faire comprendre)
> Écrit de mémoire des programmes, puis recoupé par une recherche le 19 décembre. Les programmes changent (primaire : 2025 ; suite : 2026) : **le jeu range les savoirs par idée, jamais par classe**, donc un changement de programme ne casse rien. Les chiffres de la vie réelle sont à revérifier au moment de construire chaque scène.

| Savoir | Monde | Dans la vie |
|---|---|---|
| Un angle = de combien on tourne ; quart de tour, demi-tour, tour complet | 1 (fait) | figures de skate (180, 360), tourner une clé, un volant |
| Angle droit (90°), plat (180°), plein (360°) ; aigu, obtus ; le degré | 1 (fait en partie) | coin d'une feuille, d'un mur ; porte entrouverte |
| La longueur des côtés ne change pas l'angle | 1 (fait) | grand et petit écran, même inclinaison |
| Parts d'un angle droit, d'une ligne droite (complémentaires, supplémentaires) | 1 (fait) | coupe d'une planche, branche d'un carrefour |
| Angles voisins : coller, enlever (adjacents) ; tout autour d'un point = 360° | 1 | parts de pizza, camembert d'un graphique |
| Angles en face à un croisement (opposés par le sommet) | 1 | ciseaux, carrefour en X |
| Mesurer avec un rapporteur (la bonne graduation), estimer à l'œil | 1 puis 3 | lire un plan, régler une scie |
| Nommer un angle (sommet au milieu), coder une figure | 1 puis 2 | lire une notice de montage |
| Parallèles et sécante : correspondants, alternes-internes ; prouver que 2 droites sont parallèles | 2 | rails, passages piétons, étagères |
| Tourner pour tracer : virage = angle extérieur ; tour complet = 360° | 2 | programmer un robot, Scratch, un drone |
| Triangle : somme 180° ; rectangle, isocèle, équilatéral | 2 | charpente, équerre, panneau |
| Quadrilatères, parallélogramme ; polygones : somme, polygones réguliers | 2 | pavages, écrou à 6 pans, ballon |
| Construire un angle, le reporter ; bissectrice | 3 | coupe d'onglet à 45°, cadre, plinthe d'un angle de mur |
| Vérifier un angle droit sans équerre (3-4-5) | 3 puis 6 | monter une terrasse, un meuble |
| Symétrie, rotation, demi-tour (symétrie centrale) : ce qui garde les angles | 4 | miroir, roue, logo |
| Rebond : angle d'arrivée = angle de départ | 4 | billard, miroir, rétroviseur, bande d'un terrain |
| Direction et cap : 0 à 360°, nord, est… ; relèvement | 5 | boussole, carte, GPS, piste d'avion |
| L'horloge : 30° par heure, 6° par minute ; la Terre : 15° par heure, latitude, longitude | 5 | lire l'heure, fuseaux horaires |
| Hauteur du soleil, ombres | 5 puis 6 | panneau solaire, parasol, photo |
| Pente en % et en degrés (100 % = 45°, pas 90°) | 6 | panneau routier, rampe d'accès, piste de ski, toit |
| Triangles semblables ; cosinus, sinus, tangente ; trouver une longueur ou un angle | 6 | hauteur d'un arbre, échelle contre un mur, escalier |
| Le radian, le cercle trigonométrique, angle au centre et angle inscrit, sinus et cosinus comme positions | 7 | roue, engrenage, son, grande roue |

## 5. Les 7 mondes (chacun change le style de jeu)
Chaque monde : **1 geste nouveau sans maths** (30 secondes de plaisir), puis 3 à 5 quartiers (une règle chacun, sur la recette), les règles d'avant **mélangées dedans**, un **pouvoir** gagné, un **boss du Tordu**, et **3 scènes de la vraie vie** qui vont dans le carnet.

| Monde | Style de jeu | Ce qu'on y gagne | Pouvoirs et boosters | Le boss |
|---|---|---|---|---|
| **1. Les rails** (commencé : 2 quartiers faits) | le plateau qui tourne, puis ROULE | angle droit, ligne droite, voisins, croix, tour complet ; aigu / obtus | le compteur (fait) ; **le rapporteur** (on le pose, on lit : 2 graduations, une seule est la bonne) ; **le calque** (on décalque un angle, on va le poser ailleurs) | la gare de triage : 5 plateaux tordus d'affilée, règles mélangées |
| **2. Les toits** | **le tracé** : on écrit sa ligne de virages (« avance, tourne de 120 »), puis le rider la roule d'un trait et laisse une figure lumineuse vue du ciel | parallèles (F, Z), triangle, isocèle, équilatéral, quadrilatères, polygones | **« répète × n »** (une boucle : 3 virages de 120) ; le ralenti ; l'aperçu fantôme (1 fois par tracé) | le Tordu efface un morceau de chaque plan : retrouver l'angle qui manque pour fermer la figure |
| **3. L'atelier** | **fabriquer** : couper, assembler, ajuster ; si l'angle est faux, la pièce ne s'emboîte pas (ça se voit, ça ne se lit pas) | mesurer, construire, reporter un angle ; bissectrice ; angle droit sans équerre | la scie à onglet, l'équerre, le niveau à bulle, le compas | la rampe de la bande : 6 pièces à couper juste, plan tordu |
| **4. La salle des miroirs** | **viser et tirer** : une bille, un rayon, des bandes et des miroirs | rebond, symétrie, rotation, demi-tour | la trajectoire fantôme (un rebond d'avance), le miroir qu'on tourne | le coffre du Tordu : 3 rebonds, un seul tir |
| **5. Le large** | **naviguer** : tenir un cap, lire une carte, retrouver un point à 2 relèvements | cap et direction (0 à 360), horloge, Terre, hauteur du soleil | la boussole, les jumelles, la carte | la tempête : plus de repères, seulement des caps |
| **6. Les hauteurs** | **lancer et grimper** : régler une rampe, un grappin, un saut | pente, triangles semblables, cosinus, sinus, tangente | le viseur (il lit un angle de visée), la table des rapports puis la calculette | la tour : mesurer sa hauteur sans y monter, puis l'atteindre |
| **7. Le cercle** (bonus « plus loin ») | **le rythme** : une platine qui tourne, on cale des points sur le tour | radian, cercle trigonométrique, angle au centre / inscrit, sinus et cosinus | le métronome, la platine | le Tordu en personne : toutes les règles du jeu |

- **Dans un même niveau, le style peut basculer** : c'est la signature du Tordu. Exemple : au milieu d'un tracé (monde 2), le plan se tord et on finit au plateau ; au billard, un miroir devient un rail. Règle : une bascule ne présente **jamais** une règle nouvelle (une seule nouveauté à la fois).
- **Le mur de preuve, avancé le 19 décembre au soir** (l'adulte : « n'oublie pas de mettre des étapes où il doit justifier ses choix ») : il n'attend plus le monde 2. Il naît **à la fin des Rails** (étape C3), sous la forme « COMMENT TU LE SAIS ? » : après une figure réussie, on assemble 3 morceaux, **JE VOIS** (le petit carré, la ligne droite, le petit arc, 2 angles collés, 2 rails qui se croisent) / **LA RÈGLE** (font 90° ensemble, font 180° ensemble, s'ajoutent, sont égaux) / **DONC** (le calcul, avec ses nombres). Jamais un Oui / Non : 3 cases à remplir parmi plusieurs morceaux (le hasard ne passe pas), et un morceau faux dit pourquoi il ne va pas. Sur **la piste libre**, ce n'est pas un monde à part : un réglage « AVEC PREUVE » (une figure sur 2 demande sa preuve, et rapporte une lumière de plus), sur les mêmes figures et le grand plan. Au monde 2, la preuve devient nécessaire pour gagner (« ces 2 rails sont-ils vraiment parallèles ? »).
- **Le mur de preuve, version d'origine** (justifier : JE SAIS QUE / OR / DONC) : pas un monde, un moment. À la fin d'un quartier, la bande demande « comment tu savais ? » : on assemble 3 morceaux. Il arrive au monde 2 (c'est là que prouver sert : « ces 2 rails sont-ils vraiment parallèles ? »).
- **Les vrais noms** sont toujours donnés, après (complémentaires, supplémentaires, adjacents, opposés par le sommet…), avec une astuce pour les retenir.

## 6. La maîtrise et ce qui est à toi
- **Les 6 états d'un savoir** : vu → avec aide → sans aide → mélangé aux autres → confirmé un autre jour → **utilisé dans une scène de la vie**. La ville **est** le tableau : un quartier s'allume par étapes. Pas de score, pas de classement, pas de compteur de chutes.
- **À toi** : ta bande (gardée), tes cartes (en 2 temps), **ton carnet « dans ta vie »** (une page par scène réelle réussie : la pente d'une rampe, la part de pizza, l'échelle contre le mur…), tes tracés lumineux sur la ville, les couleurs de ta planche.
- **Revenir** : à chaque retour, la ville propose une chose courte : confirmer une carte, une scène de la vie, ou le quartier suivant.

## 6 bis. La piste libre : jouer et s'entraîner sans fin (demande de l'adulte, 19 décembre)
> Ses mots : « permettre des modes et/ou des mondes (peut-être hors du jeu linéaire) où les joueurs pourraient jouer et s'entraîner de façon quasi infinie, sur différents niveaux de difficulté ».
- **À côté de l'histoire**, depuis la ville : « PISTE LIBRE ». Des séries de 8 figures fabriquées au hasard (jamais 2 fois la même), puis « ENCORE » : on s'arrête quand on veut (bouton FIN), on continue tant qu'on veut.
- **Elle ne propose que les règles déjà gagnées** dans l'histoire (une carte = une règle de plus dans le mélange). Chaque monde y ajoutera son style (le rebond aura ses tirs libres).
- **3 niveaux, au choix du joueur, sans mot qui juge** : ÉCHAUFFEMENT (dessin vrai, calcul à trous affiché, +1), TORDU (dessin tordu, le calcul à trous après 2 chutes, +2), SANS FILET (tordu, aucune aide, +3, et une série à tenir : le record reste). Partout : la réponse à la 3e chute (jamais bloqué) et le pourquoi lié à la réponse.
- **Rien ne s'y perd** : chaque réussite du premier coup allume des fenêtres dans les immeubles de la ville (« LUMIÈRES »), qui ne s'éteignent jamais. Pas de score qui retombe. La série du niveau 3 repart après une chute, mais on la choisit en entrant, et le record est gardé.
- **Elle ne remplace pas l'histoire** : on n'y gagne pas de carte, on n'y apprend pas de règle nouvelle. C'est l'endroit où une règle « sue » devient un réflexe (états 4 et 5 de la section 6).
- **Le grand plan** (idée de l'adulte, 19 décembre : « l'écran s'adapte au nombre d'angles à calculer (peu ou beaucoup). Ça peut être même quelque chose où on se déplace sur l'écran en faisant glisser avec le doigt ») : une grande carte de rails qui se croisent, avec peu ou beaucoup d'angles à trouver (le niveau = la taille du plan). Petit, il tient à l'écran ; grand, on s'y promène en glissant le doigt, et un angle trouvé en débloque d'autres (un nombre connu en donne plusieurs). **À construire à l'étape C**, dès que les voisins et la croix existent : avec 2 règles seulement, les angles d'un grand plan n'auraient aucun lien entre eux. Il servira aussi de base à la caméra des mondes 2 et suivants (plusieurs plateaux à l'écran).
- **Le grand plan, précisé le 19 décembre au soir** (l'adulte : « un endroit où plusieurs angles apparaissent, et où il devra calculer les angles demandés, ou peut-être tous, avec ou sans étapes de justification ») : 2 façons d'y jouer, au choix en entrant. **LA CIBLE** : un seul angle est demandé, loin des nombres donnés ; il faut en trouver 2 ou 3 autres pour y arriver (on choisit son chemin : plusieurs chemins justes). **TOUT ALLUMER** : tous les angles du plan. Avec le réglage « AVEC PREUVE », chaque angle trouvé demande d'où il vient (son voisin et la règle). Il vient à l'étape C2, juste après la croix.
  - **Sa précision, le même soir** : « quand je parlais de plusieurs angles je ne parlais pas forcément de plusieurs angles dans le cercle, mais de plusieurs segments ou traits qui se croisent entre eux dans différents sens sur l'écran (navigable s'il y en a beaucoup) ». Donc : **pas un plateau rond avec plus de traits**, mais un vrai plan de droites qui se coupent, des angles à chaque croisement, vu de haut, sans rider au centre ; on le fait glisser au doigt quand il dépasse l'écran. Le geste change aussi (on ne tourne plus un phare : on touche un angle, puis on règle son nombre) : c'est une scène à part, comme les Miroirs (`BANDE`), pas un plateau de plus.
- **Plus tard** : des figures à 2 étapes au niveau 3 (quand les voisins et la croix existent), un défi du jour (la même série pour tous ceux qui jouent ce jour-là, sans rien mettre en ligne), le « fais-moi un tracé » à 2 sur le même appareil.

## 7. Les motivateurs humains (ce qui donne envie de continuer)
| Envie | Dans le jeu |
|---|---|
| Servir à quelque chose de grand | rallumer la ville, relever les riders |
| Progresser, se sentir capable | cartes en 2 temps, quartiers qui s'allument, « avant je tombais ici » |
| Créer, s'exprimer | le tracé libre (monde 2), sa planche, ses figures sur la ville |
| Posséder | la bande, le carnet, les pouvoirs |
| Être surpris | le style qui bascule, une ville différente à chaque partie, le Tordu |
| Ne pas laisser tomber | les riders à relever (jamais perdre ce qu'on a gagné) |
| Jouer avec quelqu'un | plus tard, sur le même appareil seulement : « fais-moi un tracé, je le refais » |

## 8. L'entrée dans chaque chose (onboarding)
- Une seule nouveauté par moment (le garde-fou le vérifie). Rien n'apparaît tout fait : chaque objet naît d'un geste ou est présenté seul.
- Chaque style nouveau commence par **le geste sans maths**, avec une main qui montre, une seule consigne.
- Chaque pouvoir : on le ramasse, on l'essaie là où l'œil peut vérifier, puis il devient nécessaire.
- Aucune phrase ne part toute seule. L'aide arrive par marches : indice → « presque » → la réponse avec son pourquoi.
- Jamais bloqué, jamais nul : orange, jamais rouge ; ce qui est gagné est gardé.

## 9. La technique
- Un seul fichier HTML, assemblé par `assembler.py` depuis `pieces/` (communes) et un fichier par monde. Le monde 1 est `debut/debut.js` (il sera renommé quand la ville existera).
- **Les scènes** : `APP.scene` = un objet `{ entrer, maj, dessiner, toucher, glisser, lacher, touche }`. Chaque monde est une scène ; la ville (le plan, les cartes, le carnet) en est une autre. Le code du monde 1 reste tel quel derrière sa scène.
- La sauvegarde : une seule clé (`localStorage`), un objet par monde ; rien ne quitte l'appareil.
- Chaque monde a son robot (`tests/`), les contrôles communs (`tests/commun.js`), ses planches regardées à 320, 414 et couché. Avant de publier : `avant-de-livrer.md`.
- Le fichier publié reste `jeu/angles-180-debut.html` tant que le jeu n'a pas remplacé la 9.0 à `jeu/angles-180.html` (à faire quand les mondes 1 et 2 tiennent debout).

## 10. Où j'en suis (la boucle lit ici)
- [x] Monde 1, quartiers 1 et 2 : angle droit, ligne droite, mélange, cartes en 2 temps (début 0.4, en ligne).
- [x] Le jeu entier conçu (ce fichier).
- [x] **Étape A : la ville** (début 0.5, 19 décembre). Fait : l'écran « LA VILLE » (les 7 mondes ; LES RAILS ouvert avec « QUARTIERS : n SUR 5 » et la part du tour allumée ; les 6 autres dans le noir : les toucher dit « ENCORE DANS LE NOIR. LES RAILS D'ABORD. ») ; un seul gros bouton (CONTINUER / CONFIRMER / REJOUER) et une ligne qui dit quoi ; « MES CARTES » (« CE QUI EST À TOI » : les cartes, leur état, les cases en route, la bande) ; « TOUT REJOUER ». Le titre d'un joueur qui revient : CONTINUER ou LA VILLE ; la fin d'un quartier fini mène à la ville. La bande des quartiers de la fin compte maintenant les 5 quartiers des Rails.
  - **Le curseur** (son retour du 17 décembre, cause pas confirmée par lui) : 2 causes probables corrigées. Le nombre ne saute plus pour un doigt qui tremble (il faut bouger de 3,5° pour changer de cran, au lieu de 2,5°) ; tout près du centre du plateau, le doigt n'est plus écouté (là, 1 mm de doigt faisait un grand virage).
  - **Remis à l'étape B, exprès** : les « scènes » (`APP.scene`). Les écrire sans 2e style de jeu à brancher, c'était deviner. Elles naîtront avec le rebond. La sauvegarde reste à plat pour le monde 1 (ne pas casser la partie déjà sur son téléphone) ; chaque nouveau monde aura son objet (`SAVE.m4`…).
  - **Faible** : la ville est une liste claire, pas encore une ville qui fait envie (pas de vue du ciel, pas de tracés). À refaire quand 2 mondes existent. Les 6 mondes dans le noir ne sont pas construits : la carte promet plus que le jeu ne donne aujourd'hui.
- [x] **Étape A bis : la piste libre** (début 0.5, 19 décembre, demandée par l'adulte le jour même). Fait : section 6 bis en entier, pour les 2 règles des Rails. « TOUT REJOUER » a déménagé de la ville vers la piste libre (c'est l'endroit où l'on rejoue). Le robot (`tests/debut.js`, partie 6) joue les 3 niveaux : les lumières, la série, le record, l'aide qui ne vient jamais au niveau 3, la réponse à la 3e chute.
  - **Faible** : les niveaux 2 et 3 se ressemblent encore (seule l'aide change) ; le niveau 3 deviendra vraiment plus dur avec les figures à 2 étapes. Les lumières ne servent qu'à être regardées. Pas encore de bouton pour quitter un quartier de l'histoire en cours de route.
- [x] **Étape B : le premier changement de style** (début 0.6, 19 décembre). Fait : LES MIROIRS s'ouvrent dans la ville dès la carte ANGLE PLAT (« LA SUITE : LES MIROIRS », le gros bouton y mène). Une salle vue de dessus, un mur, une balle de lumière, des riders qui attendent dans le noir près d'une lampe : on tourne le tireur autour du point du mur, on TIRE. 14 tirs en tout pour un débutant : le geste (2), la mesure de SON tir (au 1er, ses 2 nombres ; au 2e, la balle s'arrête au mur et **il montre lui-même où elle va repartir** avant de la relâcher : prédire, puis voir ; jamais jugé ; puis seulement la règle en mots), puis lire le nombre de la lampe (vrai, puis tordu), la ligne droite (125° + ? = 180°), le trait droit (50° + ? = 90°), et le mélange des 3 façons sans aide → la carte REBOND, en 2 temps. Les 2 règles des Rails resservent donc pour de bon. Un bouton « VILLE » permet de sortir à tout moment (rien n'est perdu). « MES CARTES » montre la 3e carte. Robot : `tests/bande.js` → « BANDE : TOUT VA BIEN » (6 tailles).
  - **Ce qui a changé par rapport au dessin de la section 10 bis** : (1) sur un téléphone debout, le mur passe sur le côté (la salle est presque 2 fois plus grande ; le code choisit le sens qui donne la plus grande salle) ; (2) sur un dessin tordu, la balle repart tordue elle aussi : un tir « à l'œil » passe à côté de la lampe (avant, elle la traversait sans l'allumer : incompréhensible) ; au tir juste elle touche, puis le dessin se remet droit ; (3) le calcul à trous montre la réponse quand elle est donnée (3e raté) ; (4) le tir `ligne` y est bien (125° + ? = 180°), avec son pourquoi « LE MUR EST UNE LIGNE DROITE » ; (5) la prédiction au 2e tir de mesure (ajoutée en relisant : montrer 2 fois le même nombre, c'était encore citer).
  - **Pour l'adulte qui essaie** : ajouter `?miroirs` à l'adresse fait entrer droit dans les Miroirs, sans les cartes des Rails (JOUER y mène ; dans la ville, LES MIROIRS est ouvert). Sa partie des Rails n'est pas touchée. Avec `?demain` en plus : la carte REBOND se confirme.
  - **La technique** : la scène est un objet (`BANDE` : enter, update, draw, down, move, key, press, st, etat, card). `debut.js` lui passe la main quand `G.ph === "bande"` ; ses boutons s'appellent `b:…`. Sauvegarde : `SAVE.m4`. L'assembleur colle `miroirs/bande.js` avant `debut/debut.js` (`avant=[…]`). Un monde nouveau = un fichier de plus, sur ce modèle.
  - **Faible** : (a) ce n'est qu'un quartier : pas encore de 2e rebond, de cible à atteindre en 2 bandes, ni de scène « dans ta vie » (billard, rétroviseur) ; (b) la salle est sobre, presque vide : elle ne fait pas encore « salle des miroirs » ; (c) la prédiction n'a lieu qu'une fois : si elle tombe à côté, la règle arrive quand même juste après (un 3e tir « pour vérifier » serait plus honnête) ; (d) personne n'a encore dit si viser est agréable au doigt : je n'ai que des images ; (e) erreur de fabrication attrapée par le robot du début : un remplacement de bloc avait effacé l'écran de la piste libre (`node --check` ne voit pas une fonction qui manque : seul le robot la voit, donc toujours rejouer `tests/debut.js` après un changement dans `debut.js`).
  - **Corrigé au passage (piste libre, 0.5)** : téléphone couché, « SÉRIE n » et les lumières étaient écrits à gauche, là où passe le nombre du curseur quand la flèche pointe vers le haut (l'un sur l'autre ; vu par le robot à 568 × 320, une fois sur plusieurs parties : le hasard des figures l'avait caché à la 0.5). Ils sont maintenant à droite du plateau. À faire un jour : un contrôle qui ne dépend pas du hasard (toutes les directions du curseur).
- [ ] **Étape C : finir le monde 1.** Trop grosse pour un seul tour de boucle : découpée le 19 décembre au soir en 5 morceaux, dans l'ordre que les retours de l'adulte commandent (justifier, et un endroit à plusieurs angles).
  - [x] **C1 : les angles voisins** (début 0.7, 19 décembre, en ligne). Les 3 robots (`tests/voisins.js`, `tests/debut.js`, `tests/bande.js`) passent aux 6 tailles, et le fichier publié a été rejoué. Fait : le 3e quartier des Rails. `colle` (le joueur tourne jusqu'au trait rose, puis jusqu'au dernier trait : « 50° + 70° = 120° » est fait de ses 2 virages, et **le petit arc du tout** naît à ce moment-là, avec le nombre de son compteur) ; puis 3 figures aidées : `vaide1` (2 angles collés, dessin vrai, « 35° + 70° = ? »), `vaide2` (le tout est écrit sur le petit arc, une part manque : « ? + 60° = 140° », ni petit carré ni ligne droite), `vaide3` (2 angles collés, dessin tordu, le calcul à trous après une chute) ; puis **le mélange à 4 sortes** (angle droit, ligne droite, coller, enlever : 8 plateaux au plus), la carte **VOISINS** (3 figures de voisins réussies du premier coup) et son vrai nom donné après (« angles adjacents »). La grammaire du dessin : petit carré = 90, ligne droite = 180, **petit arc près du centre = tout l'angle** (son nombre, ou « ? » si c'est lui qu'on cherche).
    - **Avec** : l'écran **LES RAILS** (toucher LES RAILS dans la ville : les 5 quartiers, ceux qui sont ouverts se jouent et se rejouent, les autres « DANS LE NOIR » sans leur nom) ; les cartes se confirment à 3 (6 figures mélangées) ; la piste libre reçoit les voisins dès la carte ; « mes cartes » tient 4 cartes ; la bande se dessine en rangs (à 34 riders, une seule ligne devenait une bouillie) ; `?voisins` dans l'adresse : l'adulte entre droit au quartier.
    - **L'ordre dans la ville** : après les 2 premières cartes des Rails, le gros bouton mène aux Miroirs (un autre style, pour ne pas enchaîner 3 quartiers du même geste), puis aux voisins. LES RAILS reste touchable à tout moment.
    - **Le robot** : `tests/voisins.js` → « VOISINS : TOUT VA BIEN » (le débutant et ses chutes, le tricheur qui vise le trait tordu, le mélange, la carte, la ville, 960 figures au hasard dont aucun nombre ne doit toucher un autre, un autre jour à 3 cartes, `?voisins`).
    - **Faible** : (a) 13 plateaux de plus avec le même geste (tourner, ROULE) : la règle de variété n'est toujours pas tenue dans les Rails ; (b) `colle` montre la règle puis l'écrit : le joueur ne la **prédit** pas avant de la voir (aux Miroirs, si) ; (c) « mes cartes » est plein à 4 cartes sur un petit écran : à la 5e il faudra des pages ; (d) pas de bouton pour quitter un quartier en cours de route (il faut recharger) ; (e) « enlever » avec le tout écrit ressemble beaucoup aux 2 règles d'avant : c'est voulu (une seule idée : une part = le tout moins l'autre), mais à vérifier auprès de l'adulte.
  - [ ] **C2 : la croix, puis le grand plan.** La croix (angles en face à un croisement : aucun calcul, le même nombre ; le piège de celui qui soustrait par habitude), 4e quartier, court. Puis **le grand plan** (section 6 bis, avec la précision de l'adulte : des traits qui se croisent dans tous les sens, navigable) : une scène à part, LA CIBLE et TOUT ALLUMER, 3 tailles.
  - [ ] **C3 : le mur de preuve** (section 5, avancé) : « COMMENT TU LE SAIS ? » à la fin des Rails, et le réglage « AVEC PREUVE » sur la piste libre et le grand plan.
  - [ ] **C4 : le tour complet** (tout autour d'un point = 360°), aigu / obtus, **le rapporteur** (pouvoir : on le pose, on lit ; 2 graduations, une seule est la bonne).
  - [ ] **C5 : le boss « gare de triage »** et 3 scènes de la vie (pizza, porte, carrefour).
- [ ] **Étape D : monde 2, le tracé** (parallèles, triangle, polygones), le mur de preuve.
- [ ] **Étape E : monde 3, l'atelier.** Puis F : monde 4 entier. G : monde 5. H : monde 6. I : monde 7.
- [ ] Entre deux étapes : relire ses retours s'il en a donné, corriger d'abord.

## 10 bis. L'étape B, dessinée avant de coder (19 décembre) : « LA BANDE », le rebond
- **Où** : le monde LES MIROIRS s'ouvre dans la ville dès que la carte ANGLE PLAT est réussie (les 2 règles des Rails y resservent). Un seul quartier pour l'instant.
- **Le style** : plus de trajet, plus de plateau. Une salle vue de dessus, un mur-miroir (une ligne droite), une balle de lumière, une lampe à allumer. On **vise** (le lanceur tourne autour du point du mur, au doigt, comme le phare : le geste est déjà connu) puis **TIRE**. Ce qui est nouveau : le rebond, et un nombre lu **depuis le mur** (un arc entre le mur et le tir).
- **Pourquoi ce geste** : c'est le coup par la bande du billard, le rayon dans un miroir. Sans les maths, viser et voir rebondir amuse ; sans le calcul, on ne peut pas gagner dès que le dessin est tordu.
- **Les tirs** (la recette du début, en plus court) :
  1. `geste` : une grosse lampe, tout le chemin en pointillé (rebond compris) : on allume à l'œil. « VISE LE MUR, PUIS TIRE ».
  2. `geste2` : la lampe ailleurs, le pointillé s'arrête au mur : on devine le rebond ; un tir raté laisse sa trace pour corriger.
  3. `mesure` : la trace de SON tir reste : « ELLE ARRIVE À 40° », SUITE, « ELLE REPART À 40° ». Il choisit un autre angle et retire : encore pareil, avec ses nombres. Puis seulement la règle : « UN REBOND : ELLE REPART COMME ELLE ARRIVE ».
  4. `aide1` : dessin vrai ; le chemin vers la lampe porte son angle (35°), l'arrivée « ? » ; il faut régler 35 juste.
  5. `tordu` : le dessin est tordu (déjà connu des Rails) : seul le nombre fait gagner ; au tir, le dessin se remet droit.
  6. `ligne` : le mur est une ligne droite. Le chemin de la lampe est donné par l'angle de l'autre côté (145°) : 145 + ? = 180, donc 35, donc j'arrive à 35. Aide après une chute : le calcul à trous.
  7. `droit` : un trait perpendiculaire au mur (petit carré) ; le chemin fait 55° avec lui : 55 + ? = 90, donc 35.
  8. `mix` : sans aide, les 3 façons mélangées ; 3 réussites du premier coup = la carte REBOND (en 2 temps, comme les autres).
- **Les pourquoi** (liés à la réponse) : recopier 145 → « 145°, C'EST DE L'AUTRE CÔTÉ DU MUR » ; viser la lampe tordue → « LE DESSIN EST TORDU » ; 180 − au lieu de 90 − → dire laquelle des 2 règles.
- **La technique** : c'est ici que naissent les scènes. `debut.js` reçoit les crochets (mise à jour, dessin, doigt, clavier passent à la scène active) ; le rebond est un fichier à lui (`miroirs/bande.js`), sa sauvegarde dans `SAVE.m4`, son robot `tests/bande.js`. La ville et « mes cartes » demandent à chaque monde son état.
- **Dans la vie** (carnet, plus tard dans ce monde) : le billard, le rétroviseur, la balle contre un mur.
- **La leçon de « Rebonds » 0.2** (joué par l'adulte le 16 décembre, `squelette.md` section 0) : « j'ai essayé le nombre affiché mais je ne savais pas trop pourquoi », « je n'ai toujours pas compris comment j'ai fait pour passer ». Le nombre y était affiché, pas né de son geste. Donc ici : le tir 3 (`mesure`) ne s'enlève jamais, et le robot vérifie qu'aucun nombre de rebond n'est à l'écran avant lui (garde-fou). Après l'essai de l'adulte, lui demander : « d'où vient le nombre que tu as réglé ? ».

## 11. Ce qui est fragile (à dire, pas à cacher)
- Tout ce plan est **le mien** : seuls les 2 premiers quartiers ont été joués ou vus par l'adulte, et seul le 1er est validé. Un monde n'est « bon » qu'une fois joué.
- 7 mondes, c'est long. Chaque étape doit être **jouable seule** et laisser le jeu en état de marche.
- Je ne peux ni tenir un téléphone ni entendre le son : le robot et mes yeux sur les planches ne remplacent pas un joueur.
- Les mondes 5 à 7 touchent des savoirs que je n'ai pas encore transformés en jeu (cap, pente, trigonométrie) : leur style est une intention, pas un prototype.
- Le curseur « un peu sensible » (son retour du 17 décembre) n'est toujours pas compris : à regarder à l'étape A.
