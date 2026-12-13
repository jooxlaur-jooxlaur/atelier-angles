# Consignes du jeu avant « 180 » (copie du 13 décembre 2026, archive : le quartier, l'atelier, le chantier)

> Plus en vigueur. Les consignes actives : `../CLAUDE.md`. Gardé pour reprendre le quartier ou relire les commandes de ses tests.

> Ce fichier commande le travail sur le jeu. Il passe avant les autres documents de `source/jeu/`.
> L'historique est dans `REPRISE.md` et `fiches/porte-7.md` : à lire seulement si besoin.

## Ce qui a bloqué du 11 au 13 décembre : à ne jamais refaire (vaut pour tout jeu, tout compte)
- **Je partais du contenu, pas du joueur** : l'ordre du cours devenait l'ordre des niveaux, et la leçon s'expliquait entre 2 gestes. Résultat : un cours déguisé (8 versions, puis le vitrail).
- **Trouver le fun d'abord** : un geste de 2 minutes qui plaît **sans les maths**, puis les maths deviennent **nécessaires pour gagner** (intégration intrinsèque : Habgood et Ainsworth, 2011). Le test : sans les maths, le jeu tient-il ? Sans le calcul, peut-on gagner ? (il faut : oui, puis non).
- **L'œil ne doit jamais résoudre ce que le calcul doit résoudre** (retour du 13 décembre : « j'ai pu cliquer à la destination sans utiliser le curseur »). Un test vise la sortie visible : il doit échouer dans tout niveau de calcul.
- **On fait d'abord, le mot vient après.** Montrer, pas écrire. Une seule nouveauté à la fois.
- **Un retour = chercher si le squelette est faux** avant de redécorer (le prototype 2 corrigeait les symptômes du 1 sur le même squelette).
- **« Les tests passent » et « c'est conforme » ne veulent pas dire « c'est bien »** : le test voit la lisibilité, pas la clarté ni le fun. Ma grille « Envie » doit chercher où je serais perdu.
- **Un seul vrai joueur en tête** (l'ado qui aime Rocket League), pas « tout le monde » : un public trop large donne un jeu fade.
- **Valider sur du jouable, pas sur des documents** : un plan validé ne dit rien du fun.
- **Peu de règles, celles qui servent le joueur** : trop de consignes empilées et je satisfais les consignes au lieu du joueur. La carte blanche du 13 décembre a débloqué le jeu.

## Le but
- Un jeu sur **tout le chapitre des angles de 5e**, pour un élève peu motivé qui aime les jeux vidéo (Rocket League, Minecraft, Roblox, Fortnite) et le sport.
- 4 buts : **comprendre** chaque angle du cours, **le calculer**, **le justifier** (On sait que / le lien / Donc), **le relier à la vraie vie**.
- Il joue seul, chez lui ou au collège, sur un appareil inconnu (téléphone, tablette, PC), au doigt, à la souris ou au clavier, hors ligne.
- Pas de date limite (décision du 11 décembre). Le jeu n'est pas l'outil de révision du contrôle.

## Qui teste
- **L'adulte est le testeur.** L'élève ne teste pas les prototypes : l'adulte n'a pas de temps avec lui pour ça. Ne jamais le proposer.
- Avant de donner une version à l'adulte, **je la joue moi-même en entier**, comme un joueur, et je remplis la grille « Envie » (plus bas).

## Le jeu en cours : un seul
- **NOUVEAU (12 décembre, décision de l'adulte) : le « jeu des angles pour tous » remplace « L'atelier du quartier ».** Fiche du jeu : `pour-tous/jeu.md` (à lire en premier ; c'est la mémoire de ce jeu). Fait avec la Boîte à jeux (dépôt `jooxlaur-jooxlaur/boite-a-jeux`, `SKILL.md`) : 7 étapes, l'accord de l'adulte à chaque étape (« inutile de tout vouloir faire d'un coup »). Public : enfants **et** adultes qui partent de zéro, joué **seul**, sans limite de durée (morceaux qui ont une fin), hors ligne, gratuit. But : repérer, calculer et justifier les angles du cours. **Direction choisie le 12 décembre : « le vitrail »** (on rend la lumière à une serre en calculant chaque verre avant de le couper ; conception : `pour-tous/jeu.md`, parties A et B ; prototype moche n° 1 construit le 13 décembre : `pour-tous/proto1.html` → https://jooxlaur-jooxlaur.github.io/atelier-angles/jeu/vitrail-proto1.html, copié par `publier.sh` avec Lexend ; test : `NODE_PATH=$(npm root -g) node pour-tous/tests/proto1.js /tmp/captures [414|320|896couche|1024]`, « PROTO 1 : TOUT VA BIEN », servi en http ; ce qu'il a appris : `pour-tous/jeu.md` B16 ; **remplacé le 13 décembre par le prototype 2** après la revue de l'adulte, `pour-tous/jeu.md` B17 (aucun texte à côté du jeu : étiquettes, carnet, calibre seulement ; on fait, puis on nomme ; parts de 10° dans l'angle ; ton de tous les jours) : `pour-tous/proto2.html` → https://jooxlaur-jooxlaur.github.io/atelier-angles/jeu/vitrail-proto2.html ; test : `NODE_PATH=$(npm root -g) node pour-tous/tests/proto2.js /tmp/captures [414|320|896couche|1024]`, « PROTO 2 : TOUT VA BIEN » ; B18 ; à jouer par l'adulte). **Puis tout refait le 13 décembre (nuit, carte blanche de l'adulte) : « 180 », un rider sur les rails d'une ville la nuit ; conception : `pour-tous/squelette.md` (il passe avant `jeu.md` parties A et B) ; prototype 3 : `pour-tous/proto3.html` → https://jooxlaur-jooxlaur.github.io/atelier-angles/jeu/angles-180.html (copié par `publier.sh`) ; test : `NODE_PATH=$(npm root -g) node pour-tous/tests/proto3.js /tmp/captures [414|320|896couche|1024]`, « PROTO 3 : TOUT VA BIEN » ; à jouer par l'adulte.** Les règles qui ne se discutent pas (plus bas) valent aussi pour lui. Les sections sur le quartier ci-dessous restent pour l'histoire : **le quartier est en pause** (code et tests gardés, rien d'effacé).
- (En pause) **« L'atelier du quartier » (12 décembre), conception : `quartier.md` (à lire avant tout tour de boucle ; il passe avant `planche.html`, `recul.md`, `plan-decoupe.md`).** Construit en autonomie, **sans rendez-vous** (décision de l'adulte : « je te fais confiance pour traiter entièrement le jeu »), en suivant la section 12 ; chaque tour noté dans `journal-quartier.md`. Code : `quartier/src/` (modules) + `quartier/build.mjs` → `jeu/quartier.html` (un seul fichier hors ligne). Je m'arrête pour écrire à l'adulte seulement sur une décision qu'il est seul à pouvoir prendre, sur le signal, ou à la fin d'une grande partie (message court, je continue).
- Mots décidés le 12 décembre : tampons « **Sur le plan** » / « **Toujours vrai** » / « **Donc** » (plus « la règle » : c'est un outil d'atelier ; plus « le lien »). « Faire un 180 » = demi-tour. Angles en 3 lettres par défaut (réglage : 1 lettre). Avant d'afficher un mot : a-t-il un autre sens dans un atelier ou dans un jeu ?
- Ce qui suit (atelier.html) : l'essai d'avant, dont le moteur (scie, tampons, assemblage) est repris.
- **`atelier.html`, « L'atelier » (essai n° 5 bis, 12 décembre)** : la direction choisie avec l'adulte après le signal de l'essai n° 4 (`plan-decoupe.md`, section 8). Un morceau (le cadre photo, l'étagère), **tout à la main, de A à Z** depuis son retour sur la version 1 (sections 10 et 11 du plan). Remplacé par « L'atelier du quartier » (ci-dessus) ; son moteur est repris.
- Boucle courte : **prouver** (tampons glissés dans des ronds reliés au coin ; l'équerre et le rapporteur prouvent aussi) → **régler** (bouton de scie sur une graduation, − / +) → **couper** (tirer la poignée ; pousser jusqu'à la butée) → **essayer et assembler** (le coin ferme, bâille ou se chevauche, et le calcul le dit). Une ligne de rédaction par preuve posée.
- Gestes : tout objet `[data-drag]` se glisse ou se touche (il va à sa place) ; boutons de la suite dessinés dans la scène (`sbtn`, `[data-tap="go:…"]`). Une seule bulle (`bubble`, 6 mots au plus) à côté de ce qu'elle fait toucher ; doigt dessiné (`ghost`) la 1re fois. Clic fantôme : le mur ignore les touchers 450 ms après son retour (`wallT`).
- Code en 3 parties dans le fichier : DONNÉES (`TP`, `OBJ`, `WALL`, `SLOT`, `TRAY`), MOTEUR (`cross`, `sawSplit`, `slideD`, `cornerGap`, `calePoly`), DESSIN (`viewPlan`, `viewBench`, `viewTable`, `viewWall`) + JEU (`setPh`, `intro`, `H` = les gestes, `GO` = les boutons). Découpé en modules seulement si la direction est validée.
- Voix : seulement au toucher du haut-parleur, angles lus en mots (`speak`). Coupée aussi dans `chantier2.html` et `tir.html` (`S.voix`, jamais posé).
- `chantier2.html`, « Le chantier » (essai n° 4) : archive jouable, plus touchée.
- Tout le reste de `source/jeu/` est en pause (MIRAGE, Tir, Brouillard, Panier, arène 3D, chantier v1) : gardé, pas touché.
- La **boucle longue** (`plan-boucle-longue.md`) : lot 1 fait le 11 décembre.
- **Essai n° 4 (12 décembre) : signal « mauvaise direction »** (« ennuyant à souhait », trop de lecture, passif). Code arrêté. La piste de l'adulte, creusée : **couper et assembler pour de vrai** (`plan-decoupe.md`). Il a répondu le 12 décembre (« c'est toi le concepteur ») : morceau de 2 minutes codé, `atelier.html`.

## Si ça part dans la mauvaise direction (11 décembre)
- « Figé » veut dire : on ne recommence pas un jeu pour corriger un défaut. Changer de direction reste possible, mais c'est une décision prise avec l'adulte, jamais un réflexe.
- **Le signal** : la grille « Envie » (la mienne ou celle de l'adulte) bute sur la même cause 2 fois de suite, après une correction faite pour elle. Ou l'adulte dit « mauvaise direction ».
- **Ce que je fais alors** :
  1. J'arrête de coder.
  2. J'écris la cause en 3 lignes : quelle boucle, quelle règle, quel moment de jeu.
  3. Je dis si on peut la corriger dans le chantier (le plus souvent : oui).
  4. Sinon, une page : ce qu'on garde (le moteur : figures, calcul exact, carnet, tests), ce qui change, et un petit morceau jouable de 2 minutes (une commande), jamais 11 chapitres.
  5. L'adulte décide.
- Pour que changer coûte peu : le moteur (figures, calculs, rédaction) reste séparé de l'habillage, et chaque lot est petit.

## Ce qui rend un jeu répétitif (diagnostic du 11 décembre)
- **2 boucles, emboîtées** :
  - la **boucle courte** (quelques secondes) : ce qu'on refait sans arrêt. Ici : fabriquer la mesure, couper la pièce ;
  - la **boucle longue** (des minutes, des jours) : ce vers quoi les boucles courtes mènent (quelque chose qui grandit, s'ouvre, reste à soi).
- Les 8 versions d'avant avaient toutes la même boucle courte (1 question → 1 bonne réponse → la suivante) et **aucune boucle longue**.
- Ajouter des chapitres ne règle pas la répétition : 11 chapitres de la même boucle = 11 fois la même chose.
- Ce qui donne envie : des **décisions**, une **conséquence** qui reste, quelque chose **à soi**, de la **surprise**. Pas le hasard des figures.

## Les règles qui ne se discutent pas
- **Les 2 points** de `CLAUDE.md` (racine) : il ne manque aucune étape ; jamais se sentir nul.
- **Échec dans le jeu ≠ échec de la personne** (proposé le 11 décembre, à valider avec le plan) :
  - permis : la cabane penche, la bille roule, une planche est gâchée, on rejoue en 10 secondes ;
  - interdit : tout ce qui fait penser au joueur qu'il est nul, lent ou pas capable : un mot qui juge, un compteur d'échecs, perdre ce qu'on a gagné.
  - **Ce n'est pas le mot qui est interdit, c'est ce qu'il y a derrière** (l'adulte, 12 décembre). Chaque message se relit avec la question : « en lisant ça, qu'est-ce que le joueur pense de lui ? ». Jugent aussi, sans mot de la liste : « C'est facile ! », « Encore ? », « Essai 3 sur 3 », Bolt qui se moque du joueur, une croix rouge, la réponse sans le pourquoi. Ne jugent pas : « angle nul » (nom de maths), « le musée des ratés de Bolt » (ses pièces à lui). La liste de `quartier/src/words.js` n'est qu'un filet de sécurité ; elle retire « angle nul » avant de chercher.
- **Aucune réussite au hasard** : pas de choix Oui / Non comme preuve. La réponse se fabrique.
- **Jamais en ligne.** Défier quelqu'un : seulement sur le même appareil.
- **Rien ne quitte l'appareil** (`localStorage`). Aucune donnée d'élève, aucun document du prof dans le dépôt (il est public).
- **Le jeu ne renvoie jamais vers l'appli des angles** (elle n'est pas donnée aux élèves).
- Kahoot : rejeté par l'adulte.

## Règles de variété (vérifiées par le test)
- Jamais plus de 3 niveaux de suite avec le même geste.
- Chaque chapitre apporte une chose nouvelle : un geste, un obstacle ou une règle.
- Après les premiers chapitres, une commande demande d'enchaîner 2 relations ou plus.
- Au moins une commande sur 3 accepte 2 chemins justes.
- Ce qui est réussi reste visible (la boucle longue grandit).

## La grille « Envie » (je la remplis en jouant ; l'adulte aussi, en 2 minutes)
1. À quelle minute je m'ennuie ?
2. Combien de vraies décisions en 2 minutes (pas seulement trouver la réponse) ?
3. Ai-je eu envie de refaire, ou d'aller voir la suite ?
4. Ai-je eu un peu peur de rater ?
5. Qu'est-ce qui est à moi à la fin ?

Et la grille des 4 secondes, pour chaque écran : le but se voit ? ce qui se prend se voit ? le retour se comprend sans mot ? une seule nouveauté ?

## Forme
- Police Lexend **dans le fichier** (base64). Pas d'emoji : icônes dessinées en SVG.
- Erreur = orange ou pointillés, jamais rouge. La réponse juste : forme + mot, jamais la couleur seule.
- Boutons de 44 px au moins. Bulle de 6 mots, un peu plus si c'est indispensable (adulte, 12 décembre), jamais un pavé. Une étape : 4 phrases et 32 mots au plus.
- Les symboles s'expliquent en vraies phrases la 1re fois (// = « parallèle à », ≠, â).

## Comment je travaille
- Un plan court (une page) avant un gros changement. Pour « L'atelier du quartier », le plan est `quartier.md`, déjà accepté : pas de validation à chaque étape, mais je le tiens à jour (et je dis pourquoi quand je le contredis).
- Chaque retour de l'adulte : ses mots dans `fiches/porte-7.md`, tableau « Retour | Ce qui change ». Chercher **la cause**, pas seulement le symptôme.
- Les tests vérifient que ça marche ; la grille « Envie », que ça donne envie. Les deux.
- Parler à l'adulte : tutoiement, phrases courtes, listes, un exemple concret de ce que le joueur voit.

## Commandes (depuis `source/jeu/`)
- **Construire et tester « L'atelier du quartier »** : `(cd quartier && npm install && node tests/briques.mjs && node tests/histoire.mjs && node build.mjs)` (« BRIQUES : TOUT VA BIEN », « HISTOIRE : TOUT VA BIEN » ; l'histoire en données : `src/story.js`, `src/scenes.js` ; `node tests/histoire.mjs --scenario f.md` écrit le scénario pour le relire à froid), puis `NODE_PATH=$(npm root -g) node tests/quartier.js /tmp/captures` (« QUARTIER : TOUT VA BIEN » ; 414, 320, 896 couché au doigt, 1024 à la souris), puis `NODE_PATH=$(npm root -g) node tests/quartier-prologue.js /tmp/captures [414|320|896couche|1024]` (« PROLOGUE : TOUT VA BIEN » : tout le prologue joué depuis une sauvegarde vide, de l'accueil à la carte ; à 414 toutes les bulles lues, il dit à quelle minute arrive la 1re grande victoire, environ 5 min de test), puis **regarder** les captures. Puis `NODE_PATH=$(npm root -g) node tests/quartier-atelier.js /tmp/captures [414|320|896couche|1024]` (« ATELIER 0 : TOUT VA BIEN » : le lieu 0 joué depuis la carte du prologue, tri des morceaux, Ginette, nommer, la démo du rapporteur, mesurer 2 pièces, l'enseigne, le cahier des plans, la carte ; toutes les erreurs et leurs 3 paliers, « Revoir la page », un rechargement ; environ 3 min à 414). Les 2 tests partagent leurs gestes et contrôles d'écran : `tests/quartier-kit.js`. L'accueil est le teaser (« Entrer ») ; la scène d'essai des briques ne s'ouvre que par l'adresse (`quartier.html#essai`). `publier.sh` refait les briques et le fichier. Adresse : https://jooxlaur-jooxlaur.github.io/atelier-angles/jeu/quartier.html
- **Le guide de style du quartier** (étape 2) : `quartier/style.html` + `src/style.js` → `jeu/quartier-style.html` (fait par le même `build.mjs` ; les dessins sont ceux du jeu : `src/art/` = kit, personnages, outils, décors, animations ; `src/bolt.js` = Bolt et ses 13 expressions). Test : `NODE_PATH=$(npm root -g) node tests/quartier-style.js /tmp/captures` (« STYLE : TOUT VA BIEN » ; 414, 320, 896 couché, 1024 : rien de coupé, rien qui se chevauche, silhouettes toutes différentes, outils justes, Bolt 13 visages, « Moins d'effets » arrête tout, mots), puis **regarder** les captures. Adresse : https://jooxlaur-jooxlaur.github.io/atelier-angles/jeu/quartier-style.html (sans lien depuis le jeu).
- Tester les maquettes de la suite du chantier : `NODE_PATH=$(npm root -g) node tests/chantier-suite.js /tmp/captures` (« CHANTIER SUITE : TOUT VA BIEN » ; après `publier.sh` ; les 9 moments clés joués avec des erreurs exprès à 414, 320, 896 couché au doigt et 1024 à la souris ; options `FILE`, `VP`, `ONLY` : `chantier-suite.md`, section 5), puis **regarder** les captures.
- Tester l'atelier : `NODE_PATH=$(npm root -g) node tests/atelier.js /tmp/captures` (« ATELIER : TOUT VA BIEN » ; 414, 320, 896 couché et 414 animé ; doigt et souris : tampons, bouton de scie, poignée, coin obtus, butée, coupe d'essai, jour, chevauchement, assemblage, photo, équerre, rapporteur, cale, rechargement, fiches, bulles de 6 mots, mots qui jugent).
- Tester le chantier : `NODE_PATH=$(npm root -g) node tests/chantier2.js /tmp/captures` (doit finir par « CHANTIER 2 : TOUT VA BIEN »), puis **regarder** les captures (320, 414, 896 couché).
- `node tests/strategie.js` (registre `fonctions.md`, lancé aussi par `publier.sh`).
- Publier : `bash publier.sh` (copie dans `jeu/` à la racine : fichiers générés, jamais modifiés à la main), puis commit, push sur la branche de la session et sur `main` (accord de l'adulte).
- Adresses : https://jooxlaur-jooxlaur.github.io/atelier-angles/jeu/atelier.html (et `chantier2.html`)

## Où est quoi
- **`recul.md` (12 décembre au soir) : la prise de recul demandée par l'adulte (concepteur de jeu + codeur d'app). Passe avant la section 12 de `plan-decoupe.md`.** Fondations d'abord (scène qui garde ses objets, metteur en scène, caméra, recettes, grammaire visuelle testée), puis le labo de la scie (A / B / C), puis le cadre v3 avec la rédaction à la fin de l'objet. Ses idées de fondations sont reprises dans `quartier.md` (étape 1).
- **`quartier.md` : la conception v2 qui commande la construction.** `histoire.md` : la bible de l'histoire (faits, mystères, indices, qui sait quoi et quand ; la seule source vraie). `journal-quartier.md` : le journal de la boucle.
- **`chantier-suite.html` (12 décembre) : la suite imaginée du « chantier sous le toit » v1, demandée par l'adulte** (maquettes cliquables, pas le vrai jeu ; « L'atelier du quartier » reste le jeu en cours). La maison de la cave au toit : 9 chantiers, un geste nouveau chacun, un moment clé jouable par chantier, les 5 marches « je découvre → je l'explique » dessinées, la crémaillère, le programme des 2 cours de l'adulte notion par notion. Plan et état : `chantier-suite.md`. Copiée par `publier.sh` (Lexend posée à la copie) → https://jooxlaur-jooxlaur.github.io/atelier-angles/jeu/chantier-suite.html (lien depuis `jeu/index.html`, section « À regarder »).
- **`planche.html` (12 décembre, nuit) : la planche du jeu entier, proposée à l'adulte** (web choisi par l'adulte : « la version web est bien »). « L'atelier du quartier » : Odette part, Bolt (robot apprenti qui coupe à l'œil), 6 clients et 6 lieux (atelier, skatepark 180°, basket 90°, parc opposés / 360°, stade parallèles, marché triangle / bissectrice) + la fête (inspection « Prouve-le »). Boucle d'une commande, film de « la rampe d'Inès », émotions et garde-fous, fiche de chantier en 4 niveaux, ce qui fait revenir, programme couvert, ordre de construction avec rendez-vous, 5 questions. Copiée par `publier.sh` (Lexend posée à la copie) → https://jooxlaur-jooxlaur.github.io/atelier-angles/jeu/planche.html. Réponses de l'adulte et changements : `fiches/porte-7.md` et `quartier.md`.
- **`essais/` (12 décembre au soir) : web ou Godot (et Unity) ?** La scie et la bille, faites 2 fois à l'identique (web SVG / Godot 4.7.2 par Docker) ; Unity bloqué à la licence (compte à connecter). Résultats : `essais/README.md` (web 0,1 Mo et 0,2 s, Godot 10 Mo et 11 s sur une vieille tablette, texte illisible pour le navigateur). Fabriquer : `bash essais/build.sh` ; tester : `node tests/serveur-gz.js ../../jeu/essais 8767` puis `node tests/essais.js http://localhost:8767 /tmp/captures`. Adresse : https://jooxlaur-jooxlaur.github.io/atelier-angles/jeu/essais/
- `chantier2.html` : l'archive de l'essai n° 4 (un seul fichier, sans bibliothèque). Plan du code : `REPRISE.md`, section 6.
- `atelier.html` : l'essai d'avant (moteur repris). `plan-decoupe.md` : pourquoi, et les décisions (section 8), ce qui est codé (section 9).
- `plan-boucle-longue.md` : la boucle longue (validée), ce qui est fait (section 9), les lots 2 et 3 (en pause).
- Plan du code de la boucle longue (`chantier2.html`) : `ORDER` / `TOOL` (outils = notions), `OBJ` / `SH` (commandes et leurs dessins), `FIT` + `planCmd` (la coupe d'avant donne la suivante), `newCmd`, `startCoupe`, `nextCoupe`, `epreuve`, `carnetFor`, `cabUI` / `spotTap` (la cabane). Sauvegarde : `S.cmd`, `S.cab`, `S.tools`, `S.solo`, `S.stock`.
- `fiches/porte-7.md` : tous les essais de l'adulte et ce qui a changé.
- `REPRISE.md` : l'histoire, pour un autre compte Claude.
- Documents de conception (gardés, ne commandent plus) : `methode.md` (les 22 pièges restent utiles), `joueur-au-centre.md`, `fonctions.md`, `conception.md`, `cahier-des-charges.md`, `dashboard.md`, `passes-octalysis.md`, `fiches/porte-1.md` à `porte-6.md`.
