# « 180 » : le squelette du jeu des angles (13 décembre 2026, nuit)

> Remplace la direction « vitrail » (`jeu.md` parties A et B, prototypes 1 et 2 gardés en archive).
> Carte blanche de l'adulte (13 décembre, nuit) : « Si il faut tout refaire (le récit, le jeu…), fais-le. » « Ne cherche pas à me faire plaisir. Ce n'est pas moi qui dois être au centre. »
> Ce fichier commande le jeu. Il est court exprès : tout ce qui suit en découle.


## 0. REPRENDRE ICI (mis à jour après la 9.0 : l'essai 10.0, le Coin seul, en ligne à côté de la 9.0)
> Pour un autre compte Claude : lis cette section, puis `audit-180.md`, puis les sections 1 à 11. Ce fichier commande le jeu ; `jeu.md` (vitrail) ne sert plus que pour l'étape 1 (le joueur, les erreurs fréquentes).

**v11 : LE JEU COMPLET (commencé le 14 décembre, nuit) : À LIRE EN PREMIER**
- **Demande de l'adulte** (après le prototype des règles `pour-tous/proto-regles.html`, pas publié) : construire le jeu complet sur le squelette du Coin ; garder le fun et les 4 buts ; une **carte des niveaux de gauche à droite** (on la fait défiler) ; chaque chapitre découpé en étapes repérables ; les pièges qui arrivent **petit à petit dans les entraînements**, pas à la suite de la règle ; les vrais noms toujours donnés ; un **accès adulte caché** avec mot de passe (choisi par l'adulte, jamais écrit en clair : seulement son empreinte dans le fichier) ; « tu peux partir en loop ». Ses mots : `fiches/porte-7.md`, dernière ligne.
- **Décisions (les miennes, dites à l'adulte)** :
  - fichier `pour-tous/jeu180-v11.html` → `jeu/angles-180-v11.html` ; la 9.0 et la 10 restent en ligne telles quelles ;
  - **la carte** : un rail qui serpente de gauche à droite dans la ville, un quartier par chapitre, étapes numérotées (2-1, 2-2…) avec un dessin selon le type (œil = la règle, roue = entraînement, mur, feuille, piège nouveau) ; 1re fois dans l'ordre, ensuite on rejoue ce qu'on veut ; « Entraînement libre » à la fin de chaque chapitre (aussi long qu'on veut, règles déjà apprises mélangées) ;
  - **un piège nouveau** : la 1re fois qu'il se présente, une mini-animation de 2 étapes sur cette figure-là, juste avant de la résoudre ; ensuite il revient sans prévenir, le pourquoi le rappelle en cas de chute ;
  - **le texte reste dans la scène** (comme au Coin), pas de cadre séparé ;
  - **les retours sur les règles** : Ligne = le rider fait demi-tour sur lui-même (clac au quart de tour), le bas des 2 feuilles brille sur la ligne, transition « un trait coupe le demi-tour en 2 parts » avant 130 + ? = 180 ; phrase : « 2 angles côte à côte sur une ligne droite font 180° à eux deux » ; Part : les 3 éléments un par un (même sommet, un côté commun, chacun de son côté ; les voisins et leur mur) ; Croix : la ligne du voisin en jaune, carte « Quand 2 lignes droites se croisent, les 2 angles qui se font face, pointe contre pointe, sont égaux » ; F et Z : contre-exemple (pas parallèles : ça ne tombe pas pile), puis le F et le Z dans tous les sens ; triangle : coins déchirés, puis bonus « pourquoi toujours ? » refait pièce par pièce ; isocèle : le mot « base » ;
  - **astuces des vrais noms** : C avant S comme 90 avant 180 (C comme Coin) ; correspondants = même place aux 2 croisements ; internes = entre les 2 lignes, alternes = un de chaque côté du trait ; isocèle = « 2 jambes pareilles » (iso, skelos) ; équilatéral = côtés égaux ;
  - **ordre des chapitres** : Coin, Ligne, Part, Croix, F, Z (+ les Faussaires : prouver que des lignes ne sont pas parallèles), Triangle, Triangle rectangle, Isocèle, Équilatéral, Polygones (bonus). La calculette gagne ÷ à l'Isocèle, × aux Polygones.
- **Fait (11.0, 15 décembre)** : `jeu180-v11.html` (copie de la 10.3, `VERSION` 11.0, sauvegarde `angles-180-v11`).
  - **Les chapitres** : tableau `CH` (un objet par chapitre : famille de figures, règles, total, carte, vrai nom, astuce, arrêts de l'animation, niveaux `spec`, textes du piège). `STEPS` = voir, aide1, aide2, libre, mur, feuille, train. `NODES` = toutes les étapes dans l'ordre de la carte (2-4 = chapitre 2, étape 4). Sauvegarde par chapitre (`SAVE.ch[id]` : cases, carte, règle vue) ; `SAVE.done` = étapes finies ; `SAVE.traps` = pièges déjà présentés. Ajouter un chapitre = une entrée dans `CH` + sa famille dans `GEO.FAM` + son animation (`drawVoir…`) + son aide.
  - **Écrans** : titre « 180 / LES ANGLES » → **la carte** (`drawMap`) : on glisse au doigt, à la molette, aux flèches ; quartiers à la couleur du chapitre, nom qui suit l'écran, la carte du chapitre en bas (grise tant qu'elle n'est pas gagnée) ; une étape fermée dit « D'ABORD : 1-1 (LA RÈGLE) » ; le bouton du bas « JOUE 2-4 · LA LIGNE ». Dans un niveau, en haut à gauche : le plan (retour à la carte) ; le titre « 2-4 · LA LIGNE / SANS AIDE ». Fin de chapitre : la carte, son vrai nom et l'astuce, « LA SUITE » (→ la carte).
  - **Le piège nouveau** (phase `trap`) : la 1re fois qu'une figure en a un, il est entouré en orange sur la figure, 2 phrases (SUITE, COMPRIS), puis on joue ; jamais 2 fois. Sur petit écran, on cherche jusqu'à 3 figures de plus où il tient (8 en 11.0).
  - **La Ligne** (chapitre 2) : `GEO.FAM.ligne` (une ligne nommée (d), 1 ou 2 traits qui coupent le demi-tour, ou un coin droit + une part ; le piège = 2 traits presque alignés sans nom) ; noms des lignes `(d)`, `(d')` posés par `lay` (jamais sous les nombres du rapporteur : ceux-ci s'effacent) ; l'animation en 8 temps (la ligne, le rider roule jusqu'à O, quart de tour = 90° avec clac, demi-tour = 180° angle plat, 2 coins de feuille dont le bas brille, un trait coupe le demi-tour, 130 + ? = 180, ? = 50) ; l'aide = la ligne allumée en jaune ; les pourquoi (« 180°, C'EST TOUTE LA LIGNE », « UNE LIGNE FAIT 180°, PAS 90° », …) ; le mur (toucher le nom de la ligne ; « PAS DE NOM : ON NE SAIT PAS » ; « PAS AU MÊME POINT ») ; la preuve « JE SAIS QUE V, O et U sont alignés / OR un angle plat = 180° / DONC … » ; le Glitch ne se présente qu'une fois (au Coin).
  - **L'entraînement libre** (étape 7 de chaque chapitre, ouverte après la feuille) : figures sans aide des chapitres déjà faits, mélangées, sans fin, sans score ; on sort par le plan.
  - **L'accès adulte** : appui long (3 s) sur le logo 180 de la carte, puis le mot de passe (l'adulte le connaît ; dans le fichier, seulement son empreinte `DEVH`, et le robot le reçoit par `MOT_ADULTE`). Panneau : aller à n'importe quelle étape, étape d'avant / d'après, une autre figure, montrer la réponse, revoir un piège nouveau, quitter, tout remettre à zéro (avec confirmation). Ouvert, il ouvre toutes les étapes, ajoute le bouton « A » en haut et tient le journal. Limite honnête : un élève qui lit le code pourrait le contourner (rien de secret derrière : seulement des étapes).
  - **Test** : `MOT_ADULTE=… NODE_PATH=… node pour-tous/tests/v11.js <dossier> [414|320|896couche|360|1280] [vite]` → « V11 : TOUT VA BIEN » (titre, carte fermée/glissée, Coin et Ligne en entier, chaque pourquoi, le piège nouveau une seule fois, la carte et son vrai nom, mur, feuille, fin, entraînement, accès adulte ; noms d'angle sur 2 800 figures ; le créateur sur chaque sorte de niveau). Passé aux 5 tailles.
  - **Reste** : chapitres 3 et suivants (Part, Croix, F, Z…) ; les pièges du Coin sautent souvent à 320 px et en paysage (la figure ne tient pas : 47 à 53 % gardés ; le 1er est cherché exprès) ; le Labo ; la règle « jamais plus de 3 niveaux du même geste ».
- **Fait (11.1, 15 décembre)** : 2 retours de l'adulte (capture d'une feuille : « lequel fait 118, lequel fait 73 ? » ; et « dans le niveau, une flèche en haut, droite-gauche, pour naviguer sans aller à chaque fois dans le menu »).
  - **Les nombres à leur sommet** (`lay`) : un nombre doit être au moins 1,6 fois plus près de son sommet que de tout autre sommet qui porte un angle ou un petit carré (`LRAT`). Avant : 5 à 40 % des nombres des niveaux à 2 sommets (sans aide, mur, feuille) étaient presque aussi près d'un autre sommet (mesuré sur 40 figures par étape, 3 tailles) ; après : 0. Pour garder de la place : chaque nombre essaie aussi 4 directions de côté dans son angle (`LDIRS`), et une figure à piège essaie 300 tirages (`TRAPN`) avant d'enlever le piège. Pièges gardés (robot) : Coin 65 à 100 %, Ligne 93 à 100 % selon la taille (11.0 : 43 à 65 % et 63 à 75 %). Une figure à piège coûte environ 0,1 s à fabriquer sur PC.
  - **La bande adulte** : en accès adulte, une bande orange sous le haut de l'écran, flèche gauche / flèche droite (et Page haut / Page bas au clavier) : on avance ou recule d'**un moment** (`MOM` : chaque phrase de la règle, avec aide, vue tordue, chaque exercice sans aide, le piège nouveau, la carte gagnée, le mur, la feuille, la fin du chapitre, l'entraînement ; 38 moments pour les 2 chapitres). Au milieu : « LA LIGNE · SANS AIDE · 2/4 ». Elle prend 46 px (`DEVB`, `TOP` passe de 64 à 110) : en accès adulte la figure est un peu plus petite que chez l'élève. Sur écran étroit, le titre du haut se réduit au numéro (« 2-4 ») ; la bande dit le reste.
  - **Vu à la 2e passe et corrigé** : la carte gagnée était écrasée en paysage (dessin minuscule) : maintenant la carte à gauche, son vrai nom à droite ; l'entraînement tirait parfois une figure qui ne tenait pas (15 à 20 % à la Ligne, déjà en 11.0) : il retire une autre règle ou un autre niveau (0 sur 80) ; le message du mur « ICI, PAS DE LIGNE DROITE À UTILISER » débordait en paysage → « PAS DE LIGNE DROITE ICI » ; les 0 / 90 / 180 du rapporteur ne se posent plus sur la croix d'un point. Le calcul gagnant (« 51 + 52 + 77 = 180 ») se posait sur une lettre ou un nombre dans 1 gain sur 7 à 320 px (déjà en 11.0 : 45 sur 300) : il cherche maintenant autour du sommet, puis une ligne libre, en plus petit s'il le faut, et ne passe jamais sur un texte (0 sur 900, 3 tailles).
  - **Reste** : chapitres 3 et suivants ; le début du jeu (l'histoire de la 9.0, « Les riders tombent. Pas toi. », absente depuis la 10) : à décider avec l'adulte ; jouer sur un vrai téléphone (le temps de fabrication des figures à piège).
- **Fait (11.2, 15 décembre) : le chapitre 3, LA PART (angles adjacents)**, sur le même squelette que le Coin et la Ligne (7 étapes sur la carte, 3-1 à 3-7).
  - **Les figures** (`GEO.FAM.part`) : 3 ou 4 demi-droites d'un même sommet ; le grand angle entre 50 et 165° (jamais près de 90 : ce serait le Coin), chaque part ≥ 20°. 2 sortes : **on colle** (la cible est le grand angle : « 46° + 76° = ? ») et **on enlève** (la cible est une part : le grand angle est donné). Le fabricant accepte maintenant une cible qui n'est pas une part (`anyT`) et le grand angle comme mesure donnée (`allow`). L'arc du grand angle passe **au-dehors** des arcs des parts, et le nombre d'une part reste tout près de son sommet (dans l'arc du grand).
  - **La règle (animation, 7 arrêts)** : 2 angles voisins ; le même sommet (un rond qui bat) ; un côté en commun, leur mur (il s'allume) ; chacun de son côté du mur (les 2 parts se remplissent l'une après l'autre) ; on les colle : 40° + 70° = 110° (le grand arc se dessine) ; le grand moins une part : 110° − 40° = ? ; ? = 70°.
  - **Les étapes** : avec aide = on colle (les 2 arcs utiles s'allument en jaune) ; vue tordue = on enlève ; sans aide = on enlève, on colle, 3 parts (2 à enlever), une mesure qui ne sert pas ; mur : toucher le côté commun puis les mesures, la carte « COLLÉS », la preuve « JE SAIS QUE ^JED et ^DER sont adjacents / OR ^JER = ^JED + ^DER / DONC ^JED = 149° − 55° = 94° » ; la feuille à 3 parts.
  - **Les pourquoi** (testés sur 1 200 figures) : une seule part au lieu de les coller → « C'EST UNE SEULE PART · COLLE-LES » ; la différence → « COLLE-LES : AJOUTE, N'ENLÈVE PAS » ; le grand angle recopié → « ÇA, C'EST LE GRAND ANGLE ENTIER » ; l'autre part → « ÇA, C'EST L'AUTRE PART » ; grand + part → « ENLÈVE-LE, NE L'AJOUTE PAS » ; une seule part enlevée sur 2 → « IL Y A 2 PARTS À ENLEVER ».
  - **Pas de piège** dans ce chapitre (il n'y a pas d'angle droit à deviner ici) ; l'entraînement 3-7 mélange les 3 chapitres.
  - **Vu à la 2e passe et corrigé** : la petite main qui montre le geste (avec aide) cachait un nombre (76°) : elle passe maintenant sous les nombres (vrai aussi au Coin et à la Ligne). Le robot ne testait pas « NE L'AJOUTE PAS » (il le cherchait sur un exercice où l'on colle) : déplacé.
  - **Reste** : la bissectrice (la moitié, « ? + ? = 100 ») n'est pas dans ce chapitre (à voir avec le Triangle isocèle ou en bonus) ; le mot « adjacents » n'arrive qu'à la carte gagnée (comme « complémentaires ») ; chapitres 4 et suivants (Croix, F, Z…).

**NOUVEAU (après la 9.0) : l'essai 10.0, à lire en premier**
- **Pourquoi** : l'avis de l'adulte sur la 9.0, ses mots : « j'ai fini tous les niveaux mais je n'en sais pas plus », « juste suivi des tutoriels ». Le mur trop bavard et au mauvais moment ; des règles arrivées sans être montrées (180 sur une ligne, les flèches des parallèles, le triangle, l'angle droit) ; le virage du vélo n'est pas l'angle dessiné ; « touche la flèche » (laquelle ?) ; le 70 qui débordait ; aux jumeaux, aller tout droit refusé sans dire pourquoi. Plus « au collège / prof » à enlever.
- **Le plan accepté** (« Ok. ») : refaire **un seul quartier d'abord, le Coin**, dans un **nouveau fichier**, la 9.0 en ligne sans y toucher. Puis, après l'avis de l'adulte sur le Coin : les autres quartiers, les polygones (découpés en triangles, en animation), le **Labo** (choisir ses cartes règles ou « Hasard » : figures mélangées, jamais apprises par cœur), « le rider qui se trompe », les règles mélangées.
- **Le fichier** : `pour-tous/jeu180-v10.html` → `jeu/angles-180-v10.html` (`VERSION` 10.1 ; 10.1 = les noms d'angle filtrés ; sauvegarde `angles-180-v10`). Il est assemblé depuis des morceaux (tête, jeu1 à jeu4, le fabricant `geo.js` entre `/*GEO-DEBUT*/` et `/*GEO-FIN*/`) : pour le modifier, éditer le fichier assemblé directement suffit (les morceaux étaient dans un dossier de travail temporaire).
- **Le fabricant de figures** (`GEO`) : traits à directions entières (tous les angles sont des degrés entiers, toujours justes) ; un raisonneur qui retrouve tout ce qui se calcule (règles droit, plat, part, croix, F, Z, triangle) ; il enlève les mesures tant que la réponse reste trouvable (le **minimum** affiché) ; options : une règle obligatoire, cibles qui ne sont pas des multiples de 5 (l'œil ne devine pas), mesures vraies en plus qui ne servent pas (distracteurs), le **piège** (2 traits à 90 ± 3 à 6° sans petit carré, jamais de mesure dessus). Testé : 3 379 figures, 0 fausse, toutes minimales.
- **Les noms d'angle** (3 lettres, sommet au milieu) : tirés au hasard mais filtrés : aucun mot grossier, insultant ou qui juge, lu dans un sens ou dans l'autre, même en morceau (liste `BAD`, et plus de lettre Z depuis « ZOB »). Le robot `coin.js` le revérifie sur 3 000 figures avec sa propre liste.
- **Le déroulé du Coin** : VOIR (animation sans texte ou presque : le petit carré, le coin de feuille qui s'y pose, « ANGLE DROIT = 90° », un trait coupe le coin, 35 + ? = 90, la part restante se remplit) → 2 niveaux AVEC AIDE (le 2e présente le Glitch : la figure est tordue, « la vue ment », le rapporteur dessiné juste) → SANS AIDE jusqu'à 3 cases (3 niveaux au moins, 8 au plus) → la carte ANGLE DROIT (gagnée : 3 réussites du 1er coup sans aide sur 3 figures différentes ; une chute n'efface pas une case) → le MUR (toucher ce qui prouve, le piège et la mesure d'ailleurs expliqués, puis la carte règle parmi 3, puis JE SAIS QUE / OR / DONC) → la FEUILLE (comme un contrôle : « CALCULE x̂ », « FIGURE PAS EN VRAIE GRANDEUR ») → fin.
- **L'erreur** : le rider roule le long du bras et tombe, puis le pourquoi selon la réponse (« LA VUE MENT · CALCULE », « 90°, C'EST TOUT LE COIN », « ÇA, C'EST L'AUTRE PART », « UN COIN FAIT 90°, PAS 180° », « ENLÈVE-LE, NE L'AJOUTE PAS », « IL Y A 2 PARTS À ENLEVER ») ; 2e erreur : l'équation ; 3e : la réponse avec son calcul (« CE N'EST PAS GRAVE · REGARDE »), puis une revanche.
- **Test** : `NODE_PATH=… node pour-tous/tests/coin.js <dossier> [414|320|896couche|360|1280] [vite]` → « COIN : TOUT VA BIEN » (le robot joue tout, se trompe exprès, vérifie textes ≥ 16 px, rien l'un sur l'autre, boutons ≥ 44 px, figures bien placées, niveaux sans aide bien tordus). Passé aux 5 tailles (414, 320, 896 couché, 360, 1280).
- **Reste (vu à la 2e passe)** : 5 à 6 niveaux de suite avec le même geste (aide 1, aide 2, revanche, 3 sans aide) avant le mur : la règle « jamais plus de 3 » n'est pas tenue ; à juger avec l'avis de l'adulte. Le geste est le même partout (régler le bras) : la variété viendra des autres quartiers et du Labo.
- **L'avis de l'adulte sur la 10.1** (14 décembre, soir) : « là j'ai l'impression d'avoir appris », « absorbé », pas d'ennui ; la justification à la fin utile ; la feuille surprend un peu la 1re fois (« le joueur va s'habituer »). Mots exacts : `fiches/porte-7.md`, dernière ligne. **Donc le squelette du Coin est bon : on le garde pour les autres quartiers.** La règle « jamais plus de 3 » (ligne Reste ci-dessus) : il ne s'est pas ennuyé, on ne touche pas pour l'instant.
- **10.2** : l'animation s'arrête après chacune de ses 5 phrases (`VSTOP` : SUITE, toucher n'importe où ou Entrée ; « J'AI VU » reste là si elle est déjà vue) ; le journal dit combien de fois elle est regardée ; nouveaux pourquoi : à 1 à 3 degrés près « PRESQUE · REFAIS LE CALCUL », flèche près de 0 « TOURNE JUSQU'À TA RÉPONSE » (la répétition de la règle reste : l'adulte la trouve utile). Le robot vérifie les arrêts et les 2 messages.
- **10.3 : la calculette** (l'adulte : « oui »). Fermée au départ, bouton CALCULETTE à côté de ROULE (un chiffre tapé au clavier l'ouvre aussi). Chiffres, +, −, =, C. Elle calcule, elle ne sait pas QUOI calculer : choisir « 90 − 33 − 28 » reste au joueur ; un résultat négatif (« 33 − 90 = −57 ») se voit. En portrait, son écran prend la ligne du message (le pourquoi s'y lit tant qu'on n'a rien tapé ; elle se vide après une chute) et ses touches le panneau : la figure ne bouge pas (2 rangées de 7 dès 352 px de large). À 320 px, 3 rangées : la figure se resserre, et si elle ne tient pas (1 feuille sur 3), elle garde sa place et l'écran de la calculette mord un peu dessus. Les figures sont toujours fabriquées calculette fermée (même difficulté). Journal : « calculette ouverte », « calculette : 90 − 62 = 28 ». Le robot la teste (doigt, clavier, Échap).
- **Vu en passant (pas de la calculette)** : en paysage 640 × 360, 3 % des feuilles ont un nombre ou une lettre sans place (même calculette fermée) ; le robot ne teste pas cette taille.
- **Prochaine étape** : le quartier suivant sur le même squelette (règle montrée en étapes → avec aide → sans aide → mur → feuille).

**Où on en est (15 décembre : la 9.0, tout le chapitre sur la roue, en ligne) : COMMENCER ICI**
- **Demande de l'adulte** (14 décembre, nuit), ses mots : « barre en loop jusqu'à me fournir quelque chose de solide, pas juste un prototype. Soigne les visuels […] nombres et chiffres qui ne se collapsent pas » ; « part en loop et mets en ligne ensuite ».
- **La 9.0** : `pour-tous/jeu180-roue.html` → en ligne à `jeu/angles-180.html` (la 7.2 reste à `angles-180-v7.html`, la 6.3 à `angles-180-v6.html`). 24 niveaux en 8 quartiers + 6 murs :
  - LE TOIT (5), LE GLITCH, LA LIGNE (3) : le morceau de la 8.0 ;
  - LE COIN (3) : le petit carré = 90, le cadre se dessine depuis son bord (« 40 + ? = 90 ») ;
  - LA CROIX (3) : l'arc du tag est derrière, on le **retourne** (poignée ronde sur l'arc, demi-tour autour du sommet ; il ne colle que si ses 2 bords tombent sur des rails, sinon « ÇA NE COLLE PAS ») ;
  - LA PART (3) : 2 arcs à coller bout à bout (« 30 + 40 = ? »), la moitié (« ? + ? = 100 », le petit trait de la bissectrice), le grand angle moins une part ;
  - LES JUMEAUX (3) : rails parallèles (petites flèches) ; le tag de l'autre croisement **glisse** jusqu'à toi le long du rail (le F), ou glisse puis se retourne (le Z), puis Z + ligne ;
  - LA BOUCLE (3) : les 2 coins du triangle glissent jusqu'à toi, la parallèle apparaît en pointillés, on en retourne un et on les colle : ton virage = leur somme.
  - Chaque quartier : niveau 1 qui montre (la main, le bord qui clignote), 2 la ville tordue + la peinture qui sèche, 3 deux règles de suite ou sans la somme écrite.
  - **L'erreur dit quelle règle a été prise pour une autre** : « LE 40 EST DÉJÀ DANS LE COIN », « UN COIN FAIT 90, PAS 180 », « EN FACE, C'EST PAREIL », « LE F : MÊME PLACE, PAREIL », « LE Z : FAIS LE DEMI-TOUR », « 2 PARTS : COLLE-LES », « COUPE-LE EN 2 PARTS ÉGALES », « ENLÈVE LE 40 DU 110 », « 70, C'EST LE COIN DU TRIANGLE », « CE RAIL NE VA PAS À LA SORTIE ». Le graffiti de la réussite écrit la règle avec ses nombres.
  - **La revanche** (audit §3.1) : si la réponse a été donnée (4e essai), le même niveau revient avec d'autres nombres, marqué « REVANCHE ».
  - **Le mur** (fin des quartiers Ligne à Boucle, audit §3.2) : la figure, puis JE SAIS QUE / OR / DONC, 3 morceaux au choix à chaque fois ; un faux se grise et dit pourquoi, sans rien coûter ; le chapeau couvre les 3 lettres (^AOC), expliqué sous la figure ; à la fin, « AU COLLÈGE, ON DIT : … supplémentaires ».
  - **La carte** : les 8 quartiers avec les mots du prof ; on en touche un pour le rejouer.
  - Une musique par quartier (8).
- **Test** : `NODE_PATH=… node pour-tous/tests/roue.js <dossier> [414|320|896couche] [vite]` → « ROUE : TOUT VA BIEN ». Il joue tout (retourne les arcs, attend les glissements, joue les 6 murs avec un faux morceau d'abord), se trompe exprès à la Ligne 1, au Coin 1, à la Croix 1, à la Part 1, aux Jumeaux 1, à la Boucle 1 (le pourquoi doit être le bon), vise à l'œil au Glitch et à la Ligne 2, vérifie que l'œil ne donne jamais la réponse dans une ville tordue, fait 4 chutes à la Part 2 pour vérifier que la revanche vient.
- **Grille « Envie »** (planches regardées écran par écran ; pas encore jouée au doigt sur un vrai téléphone) :
  1. L'ennui : le Toit 1 à 3 reste un peu long ; ensuite chaque quartier apporte un geste à soi (encadrer, retourner, coller, glisser), ça relance.
  2. Vraies décisions : quel arc retourner (Boucle : 2 arcs, un seul colle du bon côté), lire le bon tag quand il y en a 2, choisir le morceau de preuve. Le reste, c'est trouver la réponse.
  3. Envie de refaire : la revanche, et la carte qui laisse rejouer un quartier.
  4. Peur de rater : aux niveaux 3 (la peinture sèche, pas de somme écrite).
  5. À moi à la fin : les riders ramenés, les graffitis, les couleurs de planche, la carte avec les mots du collège.
- **Faible (dit, pas caché)** : la Boucle met la roue sur une partie du triangle (lisible, mais serré) ; pas de boss final ni de « figure du livre » ; la roue ne s'efface jamais (décision de l'adulte : elle pourra s'effacer plus tard) ; les murs ont des nombres fixes (ceux du niveau 1 du quartier) ; pas de mur pour le Toit et le Glitch (rien à prouver) ; jamais joué au doigt.
- **Prochaine étape** : l'avis de l'adulte (journal `?journal`), puis : le boss (la figure du livre, plusieurs règles), la roue qui s'efface, des murs aux nombres du dernier niveau joué.

**Avant (14 décembre, nuit : le morceau de 2 minutes sur la roue)**
- **Plan relu avec l'adulte** (`audit-180.md`, section 9) : la roue = le rapporteur (pas de vrai rapporteur, décision de l'adulte) ; la roue pourra s'effacer plus tard ; 5 corrections du plan acceptées (« Oui, vas-y »).
- **Carte « angle à 3 lettres » corrigée** dans `jeu180.html` (v7.2 : chapeau sur les 3 lettres, nom dans l'ouverture, le mot « sommet ») : enregistrée sur `chantier-180`, **pas encore publiée** sur le site (accord de l'adulte attendu).
- **Le morceau** : `pour-tous/jeu180-roue.html` (v8.0, sa propre sauvegarde `angles-180-roue`), 9 niveaux : LE TOIT 1 à 3 (aigu / droit / obtus / plat écrits sur la roue, un clac à 90 et 180), LE TOIT 4 (**l'étirement** : le rail d'en face est coupé, on tourne puis on tire la flèche ; « TROP COURT · TIRE LA FLÈCHE » garde le virage ; « TOUJOURS 40° » en graffiti), LE TOIT 5 (le tag), LE GLITCH, LA LIGNE 1 (le demi-tour se dessine depuis la trace, le morceau qui reste clignote), LIGNE 2 (la peinture sèche), LIGNE 3 (la somme ne se fait plus seule, la flèche ne devient pas verte). L'erreur dit pourquoi, après l'écart : « LE 130 PART DE DERRIÈRE » (la trace clignote), « LA VUE MENT · LE TAG DIT 60 ». Pas de publication sans l'accord de l'adulte.
- **Son test** : `NODE_PATH=… node pour-tous/tests/roue.js <dossier> [414|320|896couche] [vite]` → « ROUE : TOUT VA BIEN » (il joue tout, se trompe exprès, vérifie les pourquoi, la peinture sèche, l'étirement qui garde le virage, les textes ≥ 16 px et sans chevauchement).
- **Grille « Envie »** (joué par le robot, regardé écran par écran à 414, 320 et couché ; pas encore au doigt sur un vrai téléphone) :
  1. L'ennui : risque vers 0:40, au Toit 3 (3e virage de suite, même geste) ; les mots aigu / droit / obtus / plat et le clac aident, sans plus.
  2. Vraies décisions : une dizaine de croisements ; la seule nouvelle sorte de décision est le Toit 4 (la direction, puis la longueur). Le reste, c'est trouver la réponse.
  3. Envie de refaire : le saut « TOUJOURS 40° » est le moment fun ; la carte avec 5 quartiers fermés donne envie de voir la suite.
  4. Peur de rater : seulement à la Ligne 3 (la peinture sèche, la flèche ne devient plus verte). Avant, la roue rassure beaucoup.
  5. À moi à la fin : les riders tombés qui me suivent, les graffitis (« 80 + 100 = 180 »), les bombes ramassées.
- **Grille des 4 secondes** : le but (le rond vert) et ce qui se prend (la poignée jaune) se voient partout ; le retour se comprend sans mot (arc orange en pointillés, trait orange jusqu'au rail pour « trop court », la trace qui clignote pour « derrière ») ; une nouveauté par niveau, sauf la Ligne 1 (le demi-tour qui se dessine + le morceau qui clignote : 2 images, mais la même règle).
- **Faible** : le Toit 1 à 3 reste un peu long ; les quartiers suivants ne sont pas encore sur la roue ; rien n'est publié.
- **Prochaine étape** : l'avis de l'adulte sur le morceau. Ensuite seulement : les autres quartiers (chaque règle = un mouvement que le joueur fait lui-même), fermer la réussite sans compréhension, la preuve.

**Avant (14 décembre, soir : l'audit, la décision de refonte)**
- **Ce qui s'est passé** : la boucle du 14 décembre a construit la 7.1 (`jeu180.html` : les aiguillages, 6 quartiers, 27 villes, tout testé ; le boss final pas fait). L'adulte l'a jouée et a réagi, ses mots : « mince. où est passé le jeu qui donnait envie d'y jouer dès le début ??? » ; « il n'y a pas que la roue qui faisait que ce soit fun ». Puis il a donné une mission d'audit exigeante (le plaisir de jouer **et** la vraie compréhension, indissociables ; « le plaisir ne doit pas être une récompense après l'apprentissage, il doit être présent pendant » ; « je ne veux pas d'un cours de maths déguisé en jeu vidéo »).
- **L'audit** : `pour-tous/audit-180.md` (à lire en entier avant de coder). En bref : la 7.1 a remplacé le geste par des menus (préparer sa route, C'EST PARTI, regarder ; un panneau de stickers puis un clavier) ; on peut finir le jeu sans comprendre (réponse donnée après 2 chutes, aucune limite d'essais) ; la « preuve » se devine par ses mots de liaison ; la carte « angle à 3 lettres » écrit « ÂMN » (chapeau sur le A seul : faux) ; on ne fabrique ni ne mesure jamais un angle.
- **La décision** (recommandée par l'audit, en attente du « oui » final de l'adulte sur le détail) : **repartir du moteur de la 6.3** (la roue qu'on tourne autour du rider, l'arrêt à chaque croisement, le tag qui se peint sur la roue, le graffiti « 130 + 50 = 180 », les riders qui tombent sous tes yeux, la ville tordue qui se redresse) et **y faire entrer le contenu de la 7.1** (les 6 quartiers et leurs crews, leurs pièges, les Faussaires, le crew qui suit, le fantôme). **Chaque règle devient un mouvement sur la roue** (croix = demi-tour autour du sommet, F = glissement le long du rail, triangle = les 3 arcs collés font une ligne plate…) : audit, section 6.1.
- **Ordre de travail** (audit, section 7, priorités 0) :
  1. Corriger la carte « ÂMN » (chapeau sur les 3 lettres, nom dans l'ouverture), dans la 7.1 en ligne.
  2. Un **morceau jouable de 2 minutes** sur le moteur 6.3 : LE TOIT, LE GLITCH et LA LIGNE avec la roue, le tag peint et sa règle en mouvement, l'étirement (pour atteindre le rail d'en face : la longueur ne compte pas), aigu / droit / obtus / plat sur la roue, l'erreur qui se montre **avec son pourquoi**, la peinture qui sèche (la roue ne donne plus la réponse) ; aucune carte à lire avant la 1re course. Corrections du plan relu avec l'adulte : `audit-180.md` section 9. Le jouer soi-même (grille Envie, grille des 4 secondes), puis **le donner à l'adulte avant d'aller plus loin** (« valider sur du jouable »).
  3. Ensuite seulement : les autres quartiers comme des données et des mouvements nouveaux ; fermer la réussite sans compréhension ; la preuve où l'on choisit la donnée et la propriété (pas l'ordre).
- **Où sont les fichiers** :
  - la 6.3 : `pour-tous/jeu180-v6.html` (en ligne : `jeu/angles-180-v6.html`) ;
  - la 7.1 : `pour-tous/jeu180.html` (en ligne : `jeu/angles-180.html`), avec son test `tests/jeu180.js` et le robot `tests/joueur.js` ;
  - le chantier de la boucle (arrêté) : `pour-tous/chantier-180.md` ;
  - `publier.sh` copie les 2 versions.
- **Branche** : `chantier-180` (identique à `main` pour le jeu ; l'audit et cette note y sont). Publier sur le site : seulement avec l'accord de l'adulte.

**Où on en est (13 décembre, fin de nuit : le prototype des aiguillages, à faire jouer par l'adulte)**
- **Demande de l'adulte**, ses mots : « c'est à toi d'apprendre au joueur à faire tout ça, et l'aider à comprendre ce que ça signifie » ; « avant de finir le lot B, un prototype visuel avec chaque compétence » ; comment il justifie, combien de niveaux, l'harmonie, quand il joue sans aide ; « une sauvegarde par un code, sans inscription » ; « critique vraiment » ; le but : calculer, nommer, expliquer, **même quand l'angle est loin de la voiture** ; « les maths, en fait, c'est trop facile ».
- **La critique à froid** (`plan-aiguillages.md` section 1) : le geste actuel mesure un **virage**, pas un angle de la figure (un « 180 − » caché à chaque croisement), toujours là où l'on est (jamais loin), et la réponse donnée au 4e essai laisse finir le jeu sans calculer.
- **Le nouveau squelette, en prototype** (`pour-tous/proto-aiguillages.html` → `jeu/angles-180-aiguillages.html`) : chaque aiguillage est un cadenas, son code = la mesure de son angle ; on règle tout (sticker « je vois… » qui se dessine sur la ville, puis le nombre), puis on roule et la route vérifie ; 9 villes (Ligne, Coin, Croix, Part, Jumeaux F, Jumeaux Z, Faussaires, Boucle, Spots du livre), l'aide qui s'efface (calcul écrit → à trous → rien), la revanche (une réponse donnée ne ramène pas le rider), les noms du collège gagnés après 3 réussites, la rédaction en 3 morceaux, **le code de sauvegarde** de 4 signes (sans internet : il porte le niveau). Test `tests/aiguillages.js` : « AIGUILLAGES : TOUT VA BIEN » aux 4 tailles ; il refait aussi chaque calcul des villes (2 pannes plantées attrapées).
- **Le plan entier** : `plan-aiguillages.md` (47 niveaux + le boss, les 5 marches de chaque quartier, quand l'aide s'efface, l'avant / après).
- **Prochaine étape** : l'adulte joue le prototype (journal à y ajouter) ; s'il valide, les aiguillages remplacent la roue (Toit et Glitch d'abord, puis la Ligne complète). La v6.3 reste en ligne d'ici là ; le reste du lot B (spot, couleur, Néon) attend ce choix.

**Avant (13 décembre, nuit : v6.3, l'histoire entre dans le jeu)**
- **Retour de l'adulte sur la v6.2**, ses mots : « c'est beaucoup mieux pour les instructions » ; « un rider tombe (on veut savoir) : fais en sorte qu'on le voit bien tomber » ; « ok pour l'histoire, à moins que tu voies des améliorations » ; puis 2 questions : des niveaux où l'on **déduit plusieurs angles** avec des règles, et **justifier** ses choix (avec ses fiches de cours, « ne transforme pas ce jeu en cours »).
- **Ce que la v6.3 change (le début du lot B)** : l'écran titre raconte l'histoire en 5 s sans un mot de plus (le Glitch tord le rail, un rider tombe, toi tu sautes juste, il se relève et te suit ; « LES RIDERS TOMBENT. PAS TOI. »). À chaque croisement de la Ligne, **un rider tombe sous tes yeux avant que tu partes** (il tourne du mauvais côté, sort du rail, sa planche lui échappe ; 1,5 s), puis reste couché et figé (gris, des pixels de bug). Quand tu passes son croisement, il se relève et roule derrière toi ; les riders ramenés avant (3 au plus) te suivent aussi. Gardé sur l'appareil (`SAVE.riders`) ; le journal écrit « rider ramené ».
- **Ce que mes captures ont trouvé (et corrigé avant de te le donner)** : le rider couché tombait sous le tag (le côté du tag est celui où l'on doit regarder), puis sur une bombe à 320 px, puis sur un rail, puis sous la main. Maintenant il cherche une place libre : jamais du côté du tag, ni sur une bombe, la sortie, un rail ou la main ; le robot vérifie qu'aucun texte n'est posé sur lui.
- **Mes recommandations** (`histoire-180.md` section 9) : **la chaîne** (un seul tag par niveau ; chaque virage trouvé se peint et devient le tag du suivant ; 3 à 5 angles déduits d'un nombre) ; **le sticker** pour justifier (ce que je vois : ligne plate, coin, croix, Z, F, part de gâteau, triangle), à partir du Coin seulement ; les **Faussaires** pour justifier pour de vrai (démasquer un faux Z sur des rails pas parallèles) ; l'Étoile (360, absente du cours) devient **la Part** (additionner, la bissectrice).
- **Prochaine étape** : finir le lot B (spot du crew, pot de couleur, 2 routes justes, Néon, les aides qui s'effacent), puis le lot C (le Coin avec le sticker, la Croix avec la 1re chaîne).

**Avant (13 décembre, nuit : v6.2)**
- **1er journal de l'adulte (v6.1)** : Toit sans chute (environ 15 s par niveau) ; au Glitch, une chute « la vue disait 90° » (voulue) ; Ligne 1 : essai 130° (il a recopié le tag : le raccourci du Toit), puis juste ; Ligne 2 et 3 : justes du 1er coup, **mais 7 à 8 s avant de toucher le tag** (la main revenait 3 fois). Ses mots : « c'est le temps moyen pris pour essayer de traiter et comprendre toutes les indications apparaissant sur l'écran ».
- **La cause** : à l'arrivée, puis une fois le tag lu, **8 choses à lire en même temps** (la peinture et son nombre, le même nombre sur le tag, le demi-tour « 180 », la place vide « ? », le calcul, « VIRAGE 0° », le bord qui clignote, la poignée), plus la bande « TES YEUX MENTENT » à chaque niveau tordu.
- **Ce que la v6.2 change : une chose à la fois, dans le temps.** À l'arrivée : seulement le tag qui bat et la main (plus de « 180 » avant le tag ; la bande seulement au Glitch). Tag touché : la peinture coule (0,4 s), puis le demi-tour « 180 », puis à 1 s la place vide « ? » et le calcul. Le bord qui clignote attend 4 s (ou une chute). Plus de doublons : le nombre du tag n'est écrit qu'une fois (dans la peinture), et la bulle « VIRAGE » s'efface quand le calcul l'écrit déjà. Tests « 180 : TOUT VA BIEN » aux 4 tailles ; robot « JAMAIS PERDU » à 320 et 414 ; planches regardées.
- **L'histoire, 2e version** (`histoire-180.md`) : l'adulte n'avait « pas tout compris le principe » de la 1re ; il a demandé de creuser aussi les mauvaises pistes (12 creusées, une pépite gardée de chacune), plusieurs personnages (Néon, un crew par quartier dont le truc est la règle, les riders ramenés comme alliés, les Faussaires comme rivaux, le Glitch comme boss), et le chambrage (« pas si susceptible, ça pourrait le booster ») : accepté avec une limite écrite (on chambre la gamelle, jamais la tête ; les rivaux seulement ; une fois ; toujours avec la revanche).

**Avant (13 décembre, fin de soirée : v6.1)**
- **Changement de méthode (proposé par moi, accepté : « ok vas-y »)** : plus de « prototype N ». **Une seule version vivante** : `pour-tous/jeu180.html` (le 6 renommé), son numéro dans le fichier (`VERSION`, affiché en bas à gauche du jeu et sous le titre). Test : `pour-tous/tests/jeu180.js` → « 180 : TOUT VA BIEN » aux 4 tailles.
- **Le robot débutant** (`pour-tous/tests/debutant.js`) : il joue tout le jeu comme un débutant (il suit la main, vise d'abord à l'œil, puis recopie le tag, puis fait juste ; au bout de 5 essais il prend la réponse). Il vérifie qu'à chaque arrêt et après chaque chute **quelque chose le guide** (main, calcul écrit, « PAS GRAVE »), relit chaque écran photographié (textes de 16 px au moins, jamais l'un sur l'autre ni sur une bombe), puis fabrique **la planche** (`planche-N.png` : tous les écrans, 12 par image) et le journal. « DÉBUTANT : JAMAIS PERDU ». Bug planté (plus aucune main) : 10 problèmes attrapés. **Je regarde la planche à chaque version**, l'adulte n'a pas à le faire.
- **Le journal de partie** (pour l'adulte) : https://jooxlaur-jooxlaur.github.io/atelier-angles/jeu/angles-180.html?journal → un bouton carnet (ou la touche J) ; il raconte en phrases ce qui s'est passé (« croisement 1 : tag lu au bout de 2 s · essai 90° (chute ; il fallait 60°, la vue disait 90°) · essai 60° (juste) »). Il reste sur l'appareil ; « Copier » puis le coller dans la conversation. Sans `?journal`, rien n'est noté.
- **Retour de l'adulte (13 décembre, fin de soirée)**, ses mots : « Plutôt que de refaire à chaque fois plusieurs prototypes, faut-il changer de stratégie ? » ; sur « SORTIE » à la Ligne 1 : « il me semble que je m'étais trompé exprès, je ne suis plus sûr » ; « tes étapes pour guider sont de mieux en mieux (écriture verte quand c'est juste, 150 + ? = 180) » ; « je ne vois pas tous les défauts, et même quand je les vois, compliqué de tout décrire à l'écrit » ; « personne ne sait pourquoi le rider roule, ni à quoi servent les bombes : ah, ce sont des bombes ? Je croyais que c'était des gourdes d'eau » ; « fais en sorte qu'on puisse discerner l'avant de l'arrière de la voiture ».
- **Ce que la v6.1 change** : l'avant du rider se voit (un phare et son faisceau, une planche en pointe ; feux roses à l'arrière) ; la bombe redessinée (penchée, bouchon blanc, étiquette rose, un nuage de peinture qui sort) ; le journal ; le numéro de version ; et ce que **la planche** a montré : (1) le Toit 4 (1er tag du jeu) n'avait pas l'aide « SUIS LA PEINTURE » tout de suite ; (2) après une chute, jusqu'à 3 messages à la fois (« 30 DE TROP », « 180 », le calcul) : maintenant **un seul** (l'écart, puis l'aide le remplace) ; (3) le « 180 » blanc se posait sur la bombe : les bulles évitent les bombes (vérifié par le robot).
- **Ce que la planche montre encore (pas corrigé, exprès)** : le tuto parle beaucoup (calcul écrit, « VIRAGE 0° » et main à chaque arrêt) : les aides doivent s'effacer d'un niveau à l'autre (lot B) ; « sortie propre » et le rond vert ne veulent rien dire sans l'histoire.
- **L'histoire** : `pour-tous/histoire-180.md` (la ville s'éteint à cause du Glitch, les rails la rallument, le rond vert devient le **relais**, les bombes = la **peinture** à dépenser pour sa couleur et ses propres lignes, Néon a peint les tags). **Rien n'entre dans le jeu avant l'accord de l'adulte.**
- **Prochaine étape** : l'accord (ou les corrections) de l'adulte sur l'histoire (2e version), puis le lot B : la Ligne avec ses riders figés qui te suivent, le spot du crew, la couleur, 2 routes justes, les aides qui s'effacent.

**Avant (13 décembre, soir : prototype 6)**
- **Prototype 6** : même adresse, source `pour-tous/proto6.html` (le 5 renommé), test `pour-tous/tests/proto6.js` → « PROTO 6 : TOUT VA BIEN » aux 4 tailles.
- **Retour de l'adulte sur le 5 (13 décembre, soir, captures iPhone de la Ligne)**, ses mots : « est-ce qu'il manque des étapes pour comprendre le pourquoi du 180 ? » ; sur la Ligne 3 : « un peu flou, fouillis visuel, peut-être manque de repères, est-ce qu'il manque une ou des mesures, des étapes avant cela, des instructions pour aider ? » ; « fais-toi tes retours, pas uniquement sur ce que je t'envoie » ; puis « carte blanche ».
- **Ce que ses captures montrent (la cause)** :
  1. **le 180 ne se voyait jamais avant le calcul** : le demi-tour (rail d'où l'on vient + rail devant = une ligne droite = 180) ne s'allumait qu'après la réussite ; le joueur devait deviner d'où sort « 180 − 70 » ;
  2. **la Ligne 3 empilait 3 nouveautés** : 2 croisements, 2 tags à l'écran, et la lecture du tag plus obligatoire. Sur ses captures, aucun tag lu (pas de peinture) : le réflexe imposé 3 niveaux n'était pas acquis ; il a visé à l'œil vers la sortie (« IL MANQUE 50 ») ;
  3. **fouillis** : sur téléphone, le 2e croisement tombait **dans** la roue ; les 2 tags du même rose vif (le passé aussi) ; après une chute, la flèche restait sur le mauvais virage, sa bande jaune par-dessus la peinture, le « ? » et l'orange ;
  4. (ma 2e passe) un vieux défaut : après 3 apparitions de la main, « 40 DE TROP » restait affiché pour toujours et la bulle du virage ne revenait plus (le minuteur `G.idle` est repoussé par la main ; la chute a maintenant son propre temps, `G.miss.s`) ;
  5. (mes retours) 2 sortes de nombres jamais nommées : rose = la mesure entre 2 rails, jaune = ton virage.
- **Ce que le prototype 6 change**
  1. **Le 180 se voit** (toute la Ligne) : dès le tag lu, la moitié de la roue du côté du tag s'allume en blanc avec « 180 » (la ligne droite) ; la peinture en remplit une part, le « ? » est le reste. À la Ligne 1, ce demi-tour est là **avant** le tag.
  2. **Le calcul en direct** dans la bulle jaune : « 130 + ? = 180 », puis en tournant « 130 + 20 = 150 », « 130 + 40 = 170 », jusqu'à « 130 + 50 = 180 » en vert (du mauvais côté : « 130 + ? = 180 »). L'aide après chute garde le bord qui clignote, puis les crans comptés.
  3. **Un seul tag vif** : quand la roue est là, les tags des autres croisements sont pâles (pas comptés dans le test des chevauchements).
  4. **La Ligne 3 redessinée** : le long trajet entre les 2 croisements suit le grand côté de l'écran (la ville est tournée en portrait : x du monde = hauteur de l'écran) ; le 2e croisement est hors de la roue (le test le vérifie à chaque arrêt, tous niveaux). Virages 100 puis −110 (tags 80 et 70), l'œil se trompe de 30° à chaque fois (le tricheur tombe).
  5. **Lire le tag reste obligatoire à toute la Ligne** (Ligne 2 et 3 aussi). La liberté viendra au quartier suivant.
  6. **Après une chute, la roue revient à 0** : l'écart reste montré en orange ; on repart de la méthode, pas de son erreur.
  7. La bulle jaune s'appelle « VIRAGE 0° » (le nombre seul pendant le glissé, ou s'il n'y a pas la place) ; « IL MANQUE 50 » et le calcul évitent l'arc du tag.
- **Ma grille « Envie » (prototype 6, captures regardées à 320, 414, 896 couché ; calcul en direct vérifié à part)** : 1. ennui : la Ligne est très guidée (lecture obligatoire + calcul écrit) : à surveiller, il faudra retirer les aides au quartier suivant. 2. Décisions : croire la vue ou la peinture (Glitch, Ligne 2 et 3). 3. Envie : voir la somme monter jusqu'à 180 et passer au vert. 4. Peur de rater : moindre (l'aide est forte) : la peur reviendra quand les aides partiront. 5. À moi : toujours maigre (lot B, l'histoire).
- **Question à l'adulte restée sans réponse** : à la Ligne 1 du prototype 5, sa capture montre « SORTIE » (la réponse donnée au 4e essai) : erreurs exprès, ou vrai besoin ? Si vrai besoin, la Ligne 1 n'apprend pas assez (le prototype 6 l'aide déjà plus : le 180 avant le tag, le calcul en direct).
- **Prochaine étape** : l'essai de l'adulte sur le prototype 6 (Ligne 1 → 3), puis l'histoire, puis le lot B.

**Avant (13 décembre, journée : prototype 5)**
- **Prototype 5** : même adresse (https://jooxlaur-jooxlaur.github.io/atelier-angles/jeu/angles-180.html), source `pour-tous/proto5.html` (le 4 renommé, l'historique git le garde), test `pour-tous/tests/proto5.js` → « PROTO 5 : TOUT VA BIEN » aux 4 tailles. Bugs remis exprès (flèche qui n'attend plus le tag ; réponse donnée à la 3e chute) : attrapés.
- **Retour de l'adulte sur le 4 (13 décembre, journée)**, ses mots : « tu sembles partir du principe que le joueur sait quel calcul faire (130 affiché donc pivoter de 50) : c'est à toi de lui montrer » ; « on se perd dans la façon dont les tags sont faits (l'arrière caché, pas appris le réflexe de regarder les mesures avant d'avancer) » ; après une erreur, « trop confus pour savoir quoi faire et comment m'en sortir » ; « revois les parties "tes yeux mentent" : très bonnes idées, mais que le joueur soit perdu uniquement là où il faut » ; « 130 sur la gauche : comment savoir de combien de crans tourner pour récupérer la gourde à droite ? Dans les débuts, le jeu doit m'aiguiller, au besoin après des essais ».
- **La cause (3 lignes, règle « mauvaise direction » : 2e fois perdu après « tes yeux mentent »)** : le squelette tient (« 180 », la roue, le tag, le glitch, compléter). Ce qui manquait, ce sont **des marches** :
  1. le Toit apprenait un **raccourci qui ment plus tard** : « le nombre du tag = le nombre à mettre sur la roue » (tag 50 → 50). À la Ligne, le tag est derrière soi et ce raccourci fait tomber : personne n'avait montré que la peinture part **de la trace** ;
  2. la Ligne 1 empilait **3 nouveautés** : la ville tordue, le tag derrière soi, et une bombe sur une route qui demandait les **opposés par le sommet** (jamais vus) : c'est la « gourde » ;
  3. l'aide après une chute disait **l'écart** (« 30 DE TROP »), jamais **la méthode** ; la peinture et le virage se mélangeaient en orange, la couleur des erreurs.
  Corrigeable dans le jeu : rien n'est refait, des marches sont ajoutées.
- **Ce que le prototype 5 change**
  1. **Lire la mesure d'abord** (Toit 4, Glitch, Ligne 1) : la flèche est éteinte, sans poignée, tant que le tag n'est pas touché ; la main montre le tag au bout de 0,6 s. Partout ailleurs, un tag pas encore lu bat. Clavier : T ou Tab peint, les flèches attendent.
  2. **La trace** : le rail d'où tu viens est dessiné dans la roue (l'arrière se voit).
  3. **La Ligne 1, ville droite** (nouveau niveau, une seule nouveauté : le tag derrière toi) : la peinture part de la trace ; la place vide jusqu'à elle est en pointillés jaunes avec « ? » ; quand la flèche touche la peinture, le demi-tour entier s'allume, puis le graffiti « 130 + 50 = 180 ». L'œil y dit vrai **exprès** (on vérifie ce qu'on apprend) : c'est le seul niveau de calcul où le tricheur gagne (le test l'exempte, `s.k` = 0). Ligne 2 : la même règle dans la ville tordue (tag 120, la vue dit 90) ; Ligne 3 : 2 croisements.
  4. **2 anneaux** : la peinture du tag dans l'anneau du dedans (rose), ton virage dans celui du dehors (jaune) ; « toucher la peinture » = les 2 anneaux s'arrêtent au même cran. Plus d'orange qui n'est pas une erreur.
  5. **L'aide en 3 temps** (règle n° 1 : piste → presque → la réponse) : tag pas lu → la main montre le tag ; 1re chute avec le tag lu → le bord de la peinture clignote en blanc + « SUIS LA PEINTURE » ; 2e → les crans de la place vide s'allument un par un (on compte ce qui manque) + « 120 + ? = 180 » ; 4e chute en tout → « PAS GRAVE · TOUCHE LA FLÈCHE », la flèche posée, un toucher suffit, et la sortie dit « SORTIE » au lieu de « PROPRE ». **Le trou des 3 ratés est bouché** (le test le vérifie). Au Glitch et à la Ligne 1, « SUIS LA PEINTURE » vient dès le tag peint, sans attendre une chute.
  6. **Les bombes** sont sur la route de la sortie (ou une route faite avec ce qu'on sait déjà) ; dessinées en vraie bombe (buse, nuage rose), plus en gourde. Elles redeviendront un choix (« 2 routes justes ») quand la règle de la route sera apprise (lot B, puis la Croix).
  7. « 30 DE TROP » ne passe plus sous la sortie ; la main « glisse » ne revient plus pour qui a déjà glissé.
  8. Sauvegardes des prototypes 3 et 4 reprises (qui était à la Ligne 1 commence par la nouvelle).
- **Ma grille « Envie » (prototype 5, jouée en vrai à 390 px, puis par le test)** : 1. ennui : pas en 4 minutes ; risque nouveau : la Ligne 1 est très guidée (voulu, un seul niveau). 2. Décisions : au Glitch et à la Ligne 2 (croire la vue ou la peinture ?), à la Ligne 3 (2 tags à lire). 3. Envie : le demi-tour qui s'allume, puis la ville qui se redresse. 4. Peur de rater : oui à la Ligne 2, la chute coûte 1 s et l'aide arrive. 5. À moi : bombes, couleurs, graffitis (toujours maigre : lot B).
- **La roue est transparente** (idée de l'adulte, même jour : « le cercle cache les mesures ; plutôt que réduire la roue, centre transparent, graduations visibles ») : plus de fond sombre, seuls le bord et les crans se voient, avec un liseré sombre pour rester lisibles sur les immeubles.
- **Ce qui reste faible** : « Au moins une commande sur 3 accepte 2 chemins justes » : pas tenue (lot B) ; l'histoire du jeu n'existe pas encore (voir plus bas).
- **Prochaine étape, dans cet ordre** : 1. l'essai de l'adulte sur le prototype 5 (Toit 4 → Ligne 3) ; 2. **l'histoire** (pourquoi le joueur roule, à quoi sert chaque chose, échanges, niveaux et sous-niveaux, défis et créations à soi, CD3 d'Octalysis) : avant le lot B, parce que le lot B ajoute des choses à gagner (marques, fantôme, bombes) dont il faut d'abord savoir **à quoi elles servent** ; 3. le lot B.
- **Sur le PC de l'adulte (Windows, 13 décembre)** : `python3` est un faux raccourci du Microsoft Store (un vrai Python existe ailleurs) ; Playwright n'y est pas installé en global et son Chromium n'a pas la version attendue : le test accepte `CHROME=chemin\chrome-headless-shell.exe`. Git avec `core.autocrlf=true` change les fins de ligne : `tests/strategie.js` refuse alors la publication (mettre `core.autocrlf false` dans la copie). Le disque est presque plein (2 Go libres). **Publier depuis ce PC** (vu le 13 décembre, nuit) : sans `python3`, `publier.sh` s'arrête au milieu et **les tests testent l'ancienne version sans rien dire** : vérifier `VERSION` dans `jeu/angles-180.html` après chaque publication ; mettre un petit `python3` (qui appelle le vrai Python) en tête du `PATH` au format `/c/...` ; après, remettre les fichiers de `jeu/` en fins de ligne LF (`sed -i 's/\r$//'`).

**Avant (13 décembre, nuit : lot A fait)**
- **Prototype 4** publié : https://jooxlaur-jooxlaur.github.io/atelier-angles/jeu/angles-180.html (source `pour-tous/proto4.html`, copié par `publier.sh`, test `pour-tous/tests/proto4.js`). Le 3 est remplacé (renommé, pas copié : l'historique git le garde).
- **1er retour de l'adulte sur le 4 (13 décembre)** : « le curseur cache parfois les mesures, et des fois le doigt du joueur aussi » (capture : Ligne 2, le tag 60 du croisement suivant à moitié caché sous l'anneau de la roue). **Corrigé** :
  - le tag d'un croisement **encore devant** et les bombes sont redessinés par-dessus la roue (ceux des croisements passés restent dessous, estompés) ;
  - pendant le glissé **au doigt**, le jeu sait où est le doigt (`G.finger`) : le nombre du virage, le tag d'ici et le nombre peint évitent le doigt et la main (zone sous le doigt) ; un tag d'un croisement suivant sans place libre s'estompe ;
  - test : au dernier pas du glissé, aucun texte sous le doigt (30 px) ni sous la main (44 px, 75 px plus bas). Bug remis exprès : attrapé (« 120° est sous la main »…).
  - Le disque gris à droite de sa capture = AssistiveTouch de l'iPhone, pas le jeu.
- **Trou trouvé à la 2e passe (corrigé au prototype 5, voir plus haut)** : « sans le calcul, peut-on gagner ? » → **oui, en ratant 3 fois exprès** : l'aide du 3e raté pose la roue sur la réponse. Correction prévue : l'aide montre le chemin sans poser la réponse (elle peint le tag dans la roue et écrit « 130 + ? = 180 », la main montre le geste vers la peinture), puis seulement au 5e raté « Ce n'est pas grave » + la réponse (règle n° 1 : jamais bloqué) ; et la ligne gagnée ainsi ne reçoit pas la marque « propre » (lot B). Le test « le tricheur » devra vérifier que 3 ratés ne suffisent plus.
- (Remplacé : voir « Prochaine étape » du prototype 5, plus haut.)

**Ce que le lot A a changé (et pourquoi)**
1. **Le tag appris au Toit** (nouveau 4e niveau, sans glitch) : tag 50, l'œil et le tag disent pareil. Une seule nouveauté au Glitch ensuite (la vue ment).
2. **Le glitch montré** : la ville roule droite 1 seconde, puis se tord devant le joueur (son + tremblement, ou fondu en « Moins d'effets »). Après un bon saut, elle se redresse et montre le vrai angle, puis se retord à la sortie.
3. **Bande « TES YEUX MENTENT »** 3 s à l'entrée, puis un petit œil rose à côté du nom du quartier tant que la vue est tordue.
4. **Anti-triche** : la roue se prend par sa flèche (un bouton au bout) ; toucher ailleurs ne fait rien, une main montre le geste (pas la réponse). Ligne 2 refaite : l'œil s'y trompe de plus de 30° à chaque croisement. Le test « le tricheur » vise la sortie visible dans chaque niveau de calcul et doit tomber.
5. **Sortie toujours entière** dans l'écran (caméra calculée pour la vue tordue et la vue droite, fixe dans le niveau).
6. **« Moins d'effets »** : case sur l'accueil (touche M au clavier), cochée seule si l'appareil le demande. Coupe tremblement, secousses, étincelles, lignes de balayage, étoiles qui bougent, zoom.
7. **Une musique par quartier** (retour de l'adulte : « changer des sons selon les niveaux, comme dans les jeux d'arcade ») : Toit 92 bpm, Glitch basse qui descend et bips cassés, Ligne 100 bpm en arpège. Les bruitages ne changent pas (validés).
8. Sauvegarde du prototype 3 reprise (le niveau ajouté décale les niveaux d'après : migration testée).

**Ce qui reste faible (à dire, pas à cacher)**
- En portrait comme couché, la roue est grande devant la ville : la ville passe en partie dedans.
- « Au moins une commande sur 3 accepte 2 chemins justes » : toujours pas tenue (lot B).
- Bissectrice et triangles particuliers : pas encore placés (avant le lot E).

**Vérification du 13 décembre (nuit) : ce que j'ai trouvé contre nos propres règles (`source/jeu/CLAUDE.md`)**
- Règle « jamais plus de 3 niveaux de suite avec le même geste » : **pas tenue** (4 niveaux de roue seule avant le 1er tag). L'étape 1 ci-dessus (tag au Toit) la corrige.
- Règle « au moins une commande sur 3 accepte 2 chemins justes » : **pas tenue** (chaque croisement n'a qu'un bon virage). Idée : 2 sorties justes (une courte, une avec une bombe de peinture), ou tourner par la gauche ou par la droite quand les 2 donnent la sortie.
- « Mesures du cours » : crans de 10 seulement (section 10).
- Le test lisait le fichier source sans Lexend : il lit maintenant par défaut la version publiée `jeu/angles-180.html` (lancer `publier.sh` avant).

**Commandes** (depuis `source/jeu/`)
- Tester : `bash publier.sh` puis `NODE_PATH=$(npm root -g) node pour-tous/tests/proto4.js /tmp/captures [414|320|896couche|1024]` → « PROTO 4 : TOUT VA BIEN ». Regarder les captures (le test ne juge pas la clarté).
- Publier : `bash publier.sh`, commit, push sur la branche de la session puis sur `main`.
- Retours de l'adulte : tableau de `fiches/porte-7.md`. Règles : `source/jeu/CLAUDE.md`.

## 1. Ce que j'avais compris de travers (la vraie cause, pas la déco)
- J'ai lu le cours et je l'ai **mis en niveaux, dans son ordre** (angle → droit → degré → 180 → opposés), avec un habit de jeu par-dessus. Le joueur a senti le cours, parce que c'en était un.
- J'ai traité chaque notion comme **une chose à dire** (définir, nommer, noter). Un cerveau ne retient pas une liste de règles : il retient **un modèle** qui lui permet de les retrouver, et **ce qui lui a servi** à faire quelque chose qu'il voulait.
- Le décor ressemblait à l'école (une feuille, des nombres, un calibre) : le joueur s'est conduit **comme à l'école**, il a pris le nombre le plus visible (« il a mis 60 »). C'est l'effet « âge du capitaine » : à qui on pose « un problème », on donne un calcul avec les nombres qu'il voit, même quand ça n'a aucun sens (IREM de Grenoble, 1980 : 76 élèves de CE sur 97 ont donné l'âge du capitaine à partir des moutons et des chèvres). Le nombre n'était **à personne** : ni son geste, ni son envie, ni une conséquence qu'il pouvait voir.
- Le monde (serre, plantes qui dorment, vieux verrier) ne venait pas du rêve d'un ado : il venait de moi.

## 2. La clé qui ouvre tout : « faire un 180 »
- Un ado sait déjà ce qu'est **un 180** (skate, trottinette, Fortnite, « 180 no scope ») et **un 360**. Il sait déjà, avec son corps, qu'un angle est **un tour**. On ne lui apprend pas les degrés : on lui montre qu'il les connaît (respect : il est déjà expert).
- Tout le chapitre de 5e se déduit d'**une seule idée** : *un angle, c'est de combien on tourne ; un demi-tour fait 180, un tour 360*.
  - Une ligne droite = un demi-tour (aller tout droit ou faire marche arrière) → 2 angles côte à côte sur une ligne font 180 (supplémentaires).
  - Un coin carré = un quart de tour (90) → complémentaires.
  - Deux lignes qui se croisent restent pareilles si on fait faire **un demi-tour** à la croix → les angles en face sont égaux (opposés par le sommet).
  - Des lignes parallèles vont **dans la même direction** → on tourne pareil à chaque croisement (correspondants, alternes-internes).
  - Faire le tour d'un triangle = un tour complet (360) ; ses 3 coins mis côte à côte = un demi-tour (180).
- Le joueur ne retient pas 8 règles : il retient « 180 », et il **retrouve** chaque règle quand il en a besoin.

## 3. Le jeu
- **Le rêve** : rider. Glisser sur des rails qui flottent dans une ville de nuit, enchaîner les virages, poser des figures, être celui qui passe là où les autres tombent.
- **Le geste (la boucle courte)** : à chaque croisement de rails, le temps ralentit ; on règle **de combien on tourne** sur la roue autour du rider (crans de 10°), à gauche ou à droite ; on lâche. Tombe juste : il atterrit sur le rail (clac, étincelles). Pas juste : il rate le rail, tombe dans le vide, rebondit sur un filet et revient au croisement (1 seconde, drôle, jamais puni). Le nombre **est** son virage : il n'y a rien d'autre à faire avec.
- **La bascule (le « glitch »)** : au début, l'œil suffit (on apprend à sentir 30°, 90°, 180°). Puis la ville se tord : **ce qu'on voit ment**, les vrais angles sont **tagués** sur les rails par les riders du coin. Viser à l'œil fait tomber. C'est la vraie règle des maths (« on ne se fie jamais au dessin ») vécue comme une loi du monde. Plus tard, de vraies illusions d'optique (Zöllner : des rails parallèles qui ont l'air de pencher) rendent ce piège encore plus fort.
- **Le calcul** : un tag n'est pas toujours sur le virage qu'on veut prendre. Il est souvent « de l'autre côté ». On pose le tag sur sa roue (on le touche, il y vole) : il remplit une partie du demi-tour. **On tourne jusqu'à toucher la peinture** : la place vide, c'est son virage. On complète au lieu d'enlever (130, puis 140, 150… jusqu'à 180 : 5 crans = 50). Le signe « − » ne viendra que bien plus tard, comme un raccourci, et compléter restera toujours permis.
- **La preuve** : après un virage dans la ville tordue, le tag du joueur reste sur le mur : « 130 + 50 = 180 ». Ce n'est pas une copie : c'est sa signature, la trace qui dit comment il savait. Plus loin, le crew veut voir sa ligne ; la « version des profs » (On sait que / le lien / Donc) arrive en dernier, comme un 2e nom.
- **Les mots du cours** : jamais avant. Quand le joueur sait faire un truc, il en apprend « le nom de code des profs » (« ça, au collège, ils disent supplémentaires »). Il connaît alors les 2 langues : celle de la rue et celle de la classe.
- **La boucle longue** : une carte de la ville, quartier par quartier ; chaque quartier = une nouvelle « clé » (coin, en face, étoile, parallèles, boucles) ; on débloque des planches et des couleurs (à soi) ; à la fin, on dessine ses propres lignes et on défie quelqu'un sur le même appareil.

## 4. Les quartiers (l'ordre vient des besoins, pas du cours)
| Quartier | Ce qui bloque le joueur | La clé qu'il découvre | Nom des profs (après) |
|---|---|---|---|
| 0. Le toit | Un rail qui s'arrête | Tourner de N degrés ; 180 = demi-tour, 90 = quart, 360 = tour | aigu, droit, obtus, plat |
| 1. Le glitch | L'œil ment | Le tag dit vrai | « on ne se fie pas au dessin » |
| 2. La ligne | Le tag est de l'autre côté | Compléter le demi-tour | supplémentaires |
| 3. Le coin | Un carré tagué | Compléter le quart de tour | complémentaires, angle droit |
| 4. La croix | Le tag est en face | La croix qui fait un demi-tour reste pareille | opposés par le sommet |
| 5. L'étoile | Plein de rails au même point | Le tour complet | 360 autour d'un point |
| 6. Les rails jumeaux | Le croisement suivant n'a pas de tag | Même direction = même virage (et le piège : « ils ont l'air parallèles ») | correspondants, alternes-internes, // |
| 7. La boucle | Un circuit en triangle | 3 coins = un demi-tour | somme des angles d'un triangle |
| 8. Les spots du livre | Les figures du manuel deviennent des spots | Tout ce qui précède, sur des vraies figures | la rédaction du prof |

## 5. Ce qui travaille dans la tête du joueur (avec le niveau de preuve)
- **S'amuser, c'est apprendre** : un jeu plaît tant qu'il reste un motif à maîtriser ; il ennuie quand il n'y a plus rien à comprendre (Koster, *A Theory of Fun*, 2004 ; praticien, ⚪/🟡). Ce n'est donc pas interdit de s'amuser en apprenant : c'est la même chose, si la notion **est** le motif du jeu.
- **Partir de ce qu'il sait déjà** : « faire un 180 » (Ausubel : le facteur qui compte le plus, c'est ce que l'élève sait déjà ; classique, 🟡).
- **Le corps comprend les tours** (Papert, *Mindstorms*, 1980 : la tortue Logo, on « joue la tortue » ; 🟡).
- **Chercher avant qu'on explique** : résoudre d'abord, recevoir l'explication ensuite fait mieux comprendre les notions de maths et de sciences (Sinha et Kapur, 2021, méta-analyse de 53 études ; 🟢, avec des conditions : un problème à sa portée, une explication juste après).
- **Du concret vers le symbole, en effaçant peu à peu** (Fyfe, McNeil, Son et Goldstone, 2014, revue ; 🟡) : la roue et ses crans → les crans s'effacent → le nombre seul → le signe « − » en raccourci.
- **Compléter avant d'enlever** (addition indirecte, Torbeyns, De Smedt, Verschaffel ; Peters et coll., 2014 ; 🟡) : la soustraction devient « tourner jusqu'à toucher ».
- **La surprise fait apprendre** (signal d'erreur, Dehaene, `apprendre.md`) : le glitch, les illusions, l'atterrissage raté qu'on n'avait pas prévu.
- **Une illusion d'optique est un biais réel** : les rails de Zöllner font vivre pourquoi le dessin ne prouve rien.
- **Un ado veut être respecté, pas sermonné** (Yeager, Dahl et Dweck, 2018 ; 🟢 pour le constat, revue) : il est déjà un rider, le jeu ne lui fait pas la leçon, il parle sa langue, il ne cache pas qu'il y a des angles.
- **Le contexte d'école déclenche « prendre le nombre visible »** (âge du capitaine, 1980 ; 🟡) : pas de feuille, pas d'exercice, des nombres qui sont des virages.

## 6. Les règles du texte (pour tout le jeu)
- Les mots sont **dans le monde** : des tags sur les murs et les rails, le nombre de la roue. Jamais de page, de carnet ni de panneau.
- 1 à 4 mots, en majuscules de tag, collés à ce dont ils parlent. Les seules phrases : un mur tagué au moment de la bascule (« TES YEUX MENTENT »).
- Aucune définition. Ce qui doit être compris se **vit** (la roue, la chute, la peinture qui remplit).
- Le jeu dit ce qu'il est, une fois, sur l'écran titre : « Glisse. Tourne. Calcule. »

## 7. Ce qui reste des consignes d'avant (parce que ça sert le joueur, pas parce que c'est écrit)
- Les 2 points : aucune étape ne manque ; jamais se sentir nul (la chute est drôle et dure 1 seconde ; aide en 3 temps ; aucun compteur d'échecs).
- Hors ligne, un seul fichier, rien ne quitte l'appareil, Lexend dans le fichier.
- Doigt, souris, clavier. Textes de 16 px au moins. Pas de rouge pour une erreur.
- Tests au doigt sur 4 tailles, et je joue moi-même avant de donner.

## 8. Le prototype 3 : la question qu'il pose
« Un ado a-t-il envie de refaire une ligne, et trouve-t-il qu'un tag de 130 "de l'autre côté" donne un virage de 50, sans un seul mot de cours ? »
Contenu : quartiers 0, 1 et 2 (6 lignes, environ 3 minutes) ; la carte montre la suite (coin, croix, rails jumeaux) sans y entrer.

## 9. Ce que le prototype 3 contenait, testé et joué (13 décembre ; remplacé par le 4, voir section 0 et 9 bis)
- Fichier : `pour-tous/proto3.html` (devenu `proto4.html`) (un seul fichier, canvas, sons fabriqués, hors ligne) → https://jooxlaur-jooxlaur.github.io/atelier-angles/jeu/angles-180.html (copié par `publier.sh`, Lexend posée à la copie).
- 6 lignes : Toit (cul-de-sac = faire un 180 ; rail perpendiculaire avec le petit carré peint ; 2 branches 30 / 150), Glitch (la vue est tordue, l'œil dit 90, le tag dit 60), Ligne (tag 130 derrière soi → tourner 50 ; puis 2 croisements à la suite).
- Le geste : glisser n'importe où à l'arrêt règle le virage (crans de 10), lâcher = sauter. Raté : chute drôle, retour au même croisement en 1 s. 2 ratés : une main montre le tag. 3 ratés : la roue se pose sur la bonne valeur.
- Le tag se touche : il peint son angle dans la roue ; on tourne jusqu'à toucher la peinture (on complète, on n'enlève jamais).
- Ce qui reste : le graffiti du calcul (« 130 + 50 = 180 ») au croisement. Le mot du collège n'arrive que sur la carte, après (« au collège : supplémentaires »).
- En portrait, la ville tourne (on roule vers le haut) ; à l'arrêt, la caméra garde la roue entière dans l'écran ; les tags sortent de la roue (trait pointillé rose jusqu'à elle) ; les étiquettes cherchent une place libre.
- Test : `NODE_PATH=$(npm root -g) node pour-tous/tests/proto3.js /tmp/captures [414|320|896couche|1024]` → « PROTO 3 : TOUT VA BIEN » (tout joué avec des erreurs exprès, au doigt et à la souris ; textes de 16 px, dans l'écran, jamais l'un sur l'autre ; roue dans l'écran ; zones de 44 px ; mots qui jugent ; pas de rouge ; chute et retour au même croisement ; aide au 3e essai ; rechargement ; « Recommencer » en 2 touchers ; clavier). Vérifié qu'il attrape un bug remis exprès (« ENCORE » coupé, tags hors de l'écran : 15 problèmes trouvés).

### Ma grille « Envie » (je l'ai jouée en entier)
1. Ennui : pas dans les 3 minutes. Le risque est plus loin : le même geste à chaque croisement. Les quartiers suivants doivent changer le geste (la croix tourne, l'étoile en 1 tour, les rails jumeaux à la suite).
2. Décisions : une douzaine de virages en 3 minutes ; les vraies sont au Glitch (croire l'œil ou le tag ?) et au tag derrière soi (130 ou 50 ?).
3. Envie de la suite : la carte montre 6 quartiers fermés, avec leur dessin.
4. Peur de rater : un peu (la chute existe), et elle coûte 1 seconde.
5. À moi : les couleurs de planche gagnées avec les bombes, mes graffitis dans la ville.

### Ce qui est faible (à dire à l'adulte, pas à cacher)
- Le rider est petit, le saut n'a pas encore de « trick » : le style n'est pas encore là.
- Écran couché : à l'arrêt, la sortie peut passer sous le titre du quartier (la caméra garde la roue d'abord).
- Une seule musique, un seul décor.

## 9 bis. Le prototype 4 (lot A), testé et joué (13 décembre, nuit)
- 7 lignes : Toit ×4 (cul-de-sac, coin peint, 2 branches, **le tag**), Glitch, Ligne ×2.
- Test : `node pour-tous/tests/proto4.js` aux 4 tailles → « PROTO 4 : TOUT VA BIEN ». En plus du 3 : vrais glissés au doigt depuis le bouton de la flèche ; toucher la sortie ne fait rien ; l'œil se trompe d'au moins 15° à chaque croisement de calcul (le tricheur tombe 3 fois, puis l'aide) ; la bande part en moins de 6 s ; la ville se redresse après un bon saut ; aucun texte sur le bouton ; sortie entière ; « Moins d'effets » (doigt et touche M) sans secousse ni étincelle ; sauvegarde du 3 reprise.
- Bugs remis exprès pour vérifier que le test les attrape : toucher n'importe où, pas de redressement, bande qui reste, Ligne 2 sans glitch, texte sur le bouton → tous attrapés (le 5e seulement après avoir durci le test : une leçon, il passait d'abord).
- Joué à vitesse réelle (414) : la ville se tord en 3,4 s, bande de 3 s, redressement en 0,3 s après le bon saut, droite pendant tout le trajet, retordue à la sortie.

### Ma grille « Envie » (prototype 4, jouée en entier)
1. Ennui : toujours pas dans les 4 minutes. Le Toit a 4 niveaux de roue ; le 4e apporte le tag, donc la règle « jamais plus de 3 du même geste » tient de justesse.
2. Décisions : au Glitch, le doute est réel (l'œil dit 90, le tag dit 60, et viser à l'œil tombe vraiment). À la Ligne 2, 2 croisements où l'œil ment de plus de 30° : il faut lire les 2 tags.
3. Envie de la suite : le redressement donne le « ah ! » (on voit que c'était 60). La carte montre 6 quartiers fermés.
4. Peur de rater : oui au Glitch, et elle coûte 1 seconde.
5. À moi : bombes, couleurs, graffitis. Encore maigre : c'est le lot B (marques peintes, fantôme).
- Où je serais perdu : le bouton de la flèche est petit sur 320 px la 1re fois (la main le montre au bout de quelques secondes) ; la roue cache une partie de la ville.

## 10. Le pont vers le cours et les défis (proposition du 13 décembre, nuit ; rien de codé, l'adulte décide)
Ce que le cours demande, et où le jeu le donne :
| Compétence du cours | Dans « 180 » aujourd'hui | Ce qu'il faut ajouter |
|---|---|---|
| Trouver un angle par le calcul | Oui : compléter jusqu'à 180 (tag 130 → virage 50) | Les autres totaux : 90 (Coin), 360 (Étoile), égalités (Croix, Jumeaux), 3 angles (Boucle) |
| Deviner une mesure (estimer) | Un peu : la roue à crans | Défi « à l'œil » : roue sans graduations, on parie, puis la vraie mesure ; « tes yeux mentent » apprend aussi quand ne pas croire l'œil |
| Mesures du cours (37°, 112°…) | Non : crans de 10 seulement | Plus tard : crans de 5, puis de 1 ; le nombre se fabrique (calcul), pas au glissé |
| Justifier (On sait que / le lien / Donc) | Un graffiti « 130 + 50 = 180 » | Le graffiti en 3 morceaux qui se posent : ce que dit le tag / pourquoi (le sticker de la raison : demi-tour, quart de tour, croix, rails jumeaux) / le calcul. Mauvais sticker = il dit pourquoi il ne va pas (jamais Oui / Non) |
| Les mots du prof (supplémentaires, opposés, alternes-internes…) | Sur la carte, après | Le sticker de la raison prend son nom du collège une fois maîtrisé |
| Lire la figure du livre (lettres, ^AOB^) | Non | Quartier 8 « Spots du livre » : la ville devient une figure du livre, rails nommés par des lettres ; la rédaction se recopie du graffiti |

Défis (jamais en ligne ; contre soi-même ou sur le même appareil ; rien qui juge) :
- **Chrono contre son fantôme** : refaire une ligne, son propre rider d'avant roule à côté.
- **Sans peinture** : les tags ne peignent plus la roue, on calcule de tête.
- **Ligne aveugle** : tous les virages réglés avant de rouler (enchaîner 2 relations ou plus).
- **À l'œil** : sans graduations, on parie la mesure.
- **Le tag menteur** (plus tard) : un tag faux ; le prouver avec les autres tags.

À dire honnêtement : un jeu seul ne se transfère pas tout seul à la copie (Barnett et Ceci, 2002 : le transfert loin est rare sans pont explicite). Le pont doit être construit dans le jeu (stickers de raison, puis mots du prof, puis figure du livre), sinon le joueur saura tourner, pas rédiger.

## 11. Le recul du 13 décembre (nuit) : la suite du jeu entier (proposé ; l'adulte a demandé que je tranche les idées de défis)
**Pourquoi la triche marche** : dans tout niveau où le dessin dit vrai, toucher la sortie règle le virage. L'œil résout, le calcul ne sert à rien. Ce n'est pas un bug du geste : c'est une règle de conception qui manquait.

### Les règles du jeu entier
1. **L'œil ne résout jamais ce que le calcul doit résoudre.** Au Toit, l'œil est permis (on apprend le geste et on estime). Dès le Glitch, la direction de la sortie n'est pas lisible : vue tordue, brouillard, sortie cachée derrière un immeuble, ou sortie qui n'apparaît qu'après le saut. Un test vise la sortie visible : il doit échouer dans tout niveau de calcul.
2. **La roue se prend par sa flèche** : un toucher ailleurs ne fait rien (le geste reste voulu). Seule, cette règle ne suffit pas : la règle 1 est la vraie correction.
3. **Le nombre se fabrique** : crans de 10 (Toit à Croix), puis de 5, puis de 1. À 1°, le doigt ne peut plus viser : on compose le nombre sur une molette (comme un cadenas), puis on saute. Les mesures du cours (37°, 112°) arrivent donc dans les quartiers hauts, et viser à l'œil y devient impossible.
4. Une nouveauté à la fois ; montrer, pas écrire ; chaque quartier change le geste ou la contrainte.

### Les quartiers (le geste qui change)
| Quartier | Ce qu'on fait | Ce qui est nouveau |
|---|---|---|
| 0 Toit | viser, cul-de-sac (180), coin peint (90) | le geste ; **le tag** (un tag 90 qui dit pareil que l'œil) |
| 1 Glitch | la ville se tord devant toi, se redresse après le saut | la vue ment ; le tag dit vrai |
| 2 Ligne | tag derrière toi : compléter jusqu'à 180 | **2 routes justes** (la courte, celle de la bombe de peinture) |
| 3 Coin | compléter jusqu'à 90 | le petit carré peint |
| 4 Croix | la croix tournée d'un demi-tour : le tag d'en face donne la même mesure | les spots ont un nom (spot O) : 1re lettre |
| 5 La Part (était l'Étoile : le 360 n'est pas dans le cours de l'adulte) | des angles collés qui s'additionnent ; la bissectrice coupe en 2 parts égales | crans de 5 |
| 6 Jumeaux | rails parallèles : le Z et le F, le virage d'avant se recopie | enchaîner 2 croisements |
| 6 bis Faussaires | prouver que 2 rails sont parallèles (la réciproque) | démasquer un faux tag |
| 7 Boucle | faire le tour d'un triangle | molette à 1° |
| 8 Spots du livre | la ville devient la figure du livre | lettres partout, la rédaction |
Bissectrice et triangles particuliers : à placer (relire la section 4 et la notion de `jeu.md`, étape 1) avant le lot E.

### Le pont vers le cours (3 marches, du concret vers le papier)
1. **Le graffiti en 3 morceaux** (dès la Ligne) : ce que dit le tag (130) / le sticker de la raison (demi-tour) / le calcul (130 + 50 = 180). Ce sont déjà « On sait que / le lien / Donc », sans les mots. Un mauvais sticker dit pourquoi il ne va pas.
2. **Les mots du prof** : une fois un sticker maîtrisé, il prend son nom du collège (le sticker « demi-tour » devient « supplémentaires »). Le mot arrive sur une chose que le joueur sait déjà faire.
3. **La figure du livre** (quartier 8, préparée dès la Croix par les noms de spots) : la nuit pâlit en papier, les croisements prennent leurs lettres, le tag « 130 » devient ^AOC^ = 130°, le graffiti devient la rédaction à recopier. Figures redessinées par nous, jamais copiées du livre. Idée pour plus tard : la photo de son exercice devient une ligne (tout reste sur l'appareil).

### Les défis (tranchés)
- **Oui** : le fantôme (refaire une ligne contre son propre rider d'avant) ; **la ligne courte** (le moins de sauts : elle demande les 2 routes justes, donc des vraies décisions) ; sans peinture (on calcule de tête) ; ligne aveugle (tous les virages réglés avant de rouler, la sortie cachée : c'est aussi l'anti-triche) ; à l'œil (on parie la mesure : l'estimation du cours).
- **Plus tard** : le tag menteur (le prouver avec les autres tags : justifier pour de vrai).
- **Non** : classement, score total, compteur de chutes.
- Les marques gagnées (propre, rapide, courte) sont peintes sur la ligne. Jamais de case vide. Sur la carte, une bombe de peinture dit « un défi ici ».

### L'ordre de construction (petits lots, chacun jouable, testé, joué par l'adulte)
- **Lot A (prototype 4) — FAIT le 13 décembre (nuit), détail section 0 et 9 bis** : le tag appris au Toit ; le glitch montré (la ville se tord, puis se redresse) ; bande de 3 s ; sortie toujours entière dans l'écran ; règles 1 et 2 (anti-triche) et leur test. Plus **« Moins d'effets »** (laissé à mon choix le 13 décembre) : un interrupteur sur l'écran d'accueil, qui coupe le tremblement du glitch (remplacé par un fondu), les lignes de balayage, les secousses, les étincelles ; allumé tout seul si l'appareil demande moins de mouvement (`prefers-reduced-motion`). Le son ne change pas (« rien à redire, il est bien »).
- **Lot A bis (prototype 5) — FAIT le 13 décembre (journée), détail section 0** : lire le tag d'abord, la trace, la Ligne 1 ville droite, 2 anneaux, l'aide en 3 temps, le trou des 3 ratés bouché, les bombes sur des routes apprises.
- **L'histoire** (avant le lot B : à quoi sert ce qu'on gagne) — écrite le 13 décembre : `histoire-180.md`, en attente de l'accord de l'adulte.
- **Lot B** (commencé en v6.3 : l'écran titre, les riders qui tombent et te suivent) : la Ligne à 2 routes ; le spot, le pot de couleur, Néon ; les aides qui s'effacent ; le fantôme ; les marques peintes.
- **La chaîne et le sticker** (recommandés le 13 décembre, nuit, `histoire-180.md` section 9) : à partir du lot C.
- **Lot C** : Coin et Croix ; le graffiti en 3 morceaux.
- **Lot D** : crans de 5, l'Étoile, les Jumeaux ; les mots du prof.
- **Lot E** : la molette à 1°, la Boucle, les Spots du livre.
