# Plan produit — Atelier des angles

Écrit le 8 décembre 2026, quand l'utilisateur a délégué toute la conception (« je ne suis plus trop ce qui se passe… prends le rôle de bâtisseur expert »). Le même jour : **carte blanche pour tout**, l'existant comme la suite (« C'est toi qui crées l'app »). **À lire en premier.** Ce fichier dit ce qu'on construit et dans quel ordre. Les fichiers d'audit disent ce qui est fait.

## 0. Carte des priorités (9 décembre, demande de l'utilisateur) — à lire avant de choisir quoi faire
> **Remplacé en partie par `diagnostic.md` (9 décembre, audit à froid)** : le top 1 vérifié, ce que veut dire « fonctionnel », 13 constats, la cible et **l'ordre recoupé P1 à P6** (le Tableau unique et le guide passent en P2). En cas de désaccord entre les deux, `diagnostic.md` fait foi.

Question de l'utilisateur : « beaucoup de choses ont été commencées et pas achevées ; faut-il un arbre des priorités, pour que l'appli serve le plus vite possible à ce pourquoi elle est faite ? » **Oui.** Le nom : une **carte du parcours** (*story map*, Jeff Patton). Pas un *wireframe* (le croquis d'un écran). En haut, les moments d'une séance, de gauche à droite. Sous chaque moment, ce qui existe. On coupe ensuite une **tranche** : le minimum pour faire une séance entière sans blocage. On la finit avant d'ouvrir autre chose (**un seul chantier ouvert à la fois**).

**Le parcours d'une séance** (les 2 applis) et où on en est (✅ marche en classe · 🟡 commencé · ⬜ manque) :

| 1. Ouvrir, se repérer | 2. Mettre l'exercice dans l'appli | 3. Comprendre | 4. Chercher, répondre | 5. Rédiger | 6. S'entraîner, contrôle | 7. Garder, retrouver |
|---|---|---|---|---|---|---|
| 🟡 Accueil chargé (37 boutons, 394 mots), 15 onglets qui défilent, pas de retour dans l'appli | ✅ Tableau de l'appli (main levée, photo) · 🟡 nouveau Tableau (proto E1–E3 : photo, lettres lues, mesures tenues), hors de l'appli · ⬜ exercice sans figure (E3 bis) · fractions : ✅ « Les calculs du prof » | ✅ 8 ateliers + pas à pas (angles) · ✅ fractions (lots 1–2) · 🟡 « aucune brique manquante » jamais vérifié étape par étape | ✅ exercice sur la figure, aides graduées · ⬜ le guide sur le nouveau Tableau (E4) | ✅ On sait que / le lien / Donc (angles) · ⬜ sur le nouveau Tableau (E5) | ✅ les 2 applis | ✅ Mes figures, parcours · ⬜ Mes exercices (E5) |

En travers de tout : ✅ instruments dans l'appli · 🟡 « un outil fait tout son travail » pas prouvé (le rapporteur mesure-t-il **chaque** angle de **chaque** figure ?) · ⬜ instruments dans le nouveau Tableau · 🟡 tutoriels (3 outils sur tous) · 🟡 nouveau visuel (maquette seulement) · ⬜ étiquettes jamais l'une sur l'autre dans les fractions · ⬜ chasse aux malfaçons (flèches, textes coupés…) sur tous les écrans.

**Ordre des chantiers** (le plus utile en séance d'abord ; chacun se termine publié, testé, regardé avec l'œil d'un élève dys, puis noté ici) :
1. **P1. Entrer et se repérer** (les 2 applis, **fait le 9 décembre**) : accueil à 3 portes, une barre du haut avec un vrai « Retour » (il ramène à la page d'avant, et dit où), plus de rangée d'onglets, papier calme. Pourquoi d'abord : chaque séance commence là ; la collègue a fermé l'appli ici ; c'est petit et sans risque pour le reste.
   - **P2, tranches 1 à 3 faites le 9 décembre** : porte 1 = le nouveau Tableau dans l'appli ; « Aide-moi à trouver » = le guide de l'appli affiché sur sa figure (détail : `CLAUDE.md`, « Exercice du livre »). Tranche 4 (banc de 6 exercices types, `tests/banc-livre.js`) faite : **P2 fait côté code** (vrai test avec l'utilisateur à faire). Suite : `diagnostic.md` section 11 (relecture du plan, refonte du Tableau).
2. **P2. Aucune brique manquante** (les 2 applis) : chaque étape de chaque pas à pas relue avec une seule question, « l'élève peut-il demander *mais pourquoi ?* ». Une brique qui manque = une étape en plus. Un test garde les mots déjà expliqués avant d'être employés.
3. **P3. Chaque outil fait tout son travail** : rapporteur (chaque angle de chaque figure, dans les 2 sens), règle, équerre, stylo ; un test qui les essaie tous sur toutes les figures, et pas seulement « une mesure entre 1° et 180° ».
4. **P4. Finitions** (malfaçons) : un détecteur sur tous les écrans des 2 applis (pointes de flèches dans l'axe du trait, textes l'un sur l'autre ou coupés, cibles de moins de 44 px), puis le nouveau visuel écran par écran (verdict « Pas encore juste / C'est juste », aide violette entourée sur la figure).
5. **P5. Un seul Tableau (E6)**, après le test de 2 minutes de l'utilisateur sur le proto ; les instruments y passent avec lui.
6. Puis E3 bis, E4, E5 (section 5), et les lots suivants des fractions.

**Gel** : rien de nouveau hors de cette liste. Une idée nouvelle va en bas de la liste, pas dans le chantier ouvert.

**Ce que fait un concepteur expérimenté avant de mettre une chose en place** (question de l'utilisateur ; c'est la méthode suivie ici) :
1. Partir d'un **vrai moment de séance** (qui, quoi, fatigué ou pas), pas d'une idée d'outil.
2. Regarder **ce qui existe déjà** et comment les outils connus le font (`banc-essai.md`).
3. Écrire **les chemins** : et si on bouge, enlève, annule, se trompe, recharge, change d'appareil ?
4. Écrire **ce que ça casse ou change ailleurs** (exemple du 9 décembre : la couleur des boutons de l'appli colore aussi les « ronds bleus » des figures, et le texte dit « le rond bleu » : changer cette couleur aurait rendu des consignes fausses).
5. Essayer **en petit** (maquette, prototype) et le faire juger par les vrais utilisateurs (test de 2 minutes, test des 5 secondes avec la collègue) **avant** de toucher l'appli.
6. Le mettre dans l'appli **par tranches**, chaque tranche testée et réversible ; mesurer après (le test qui tranche).

## 1. En une phrase
Un adulte et un élève, devant **n'importe quel exercice d'angles de 5e** :
- en 2 minutes, la figure est dans l'appli, **avec les lettres du livre** ;
- ensuite, l'appli **guide pas à pas** jusqu'à la réponse justifiée, comme un prof à côté. Elle ne donne jamais la réponse d'emblée.

**Réussite** = l'élève trouve et justifie seul. L'adulte (ou l'élève) peut aussi suivre le pas à pas pour faire la figure et trouver ce qui est demandé.

## 2. Ce qu'on sait du terrain
- **Supports** : tous. Sa tablette est Android ; au collège ce sont des iPads ; les collègues ont des tablettes inconnues ; aussi les PC. **Hors ligne.** → Tests sur Chrome (Android, PC) ici ; Safari (iPad) par le test de 2 minutes de l'utilisateur.
- **Qui touche** : parfois l'élève, parfois l'adulte. Donc un seul écran pour les deux, sans « mode » à changer.
- **Élèves** : dys (dyscalculie, dyspraxie, dyslexie) et TDAH. Une action à la fois, peu de nombres, couleur de l'arc = couleur du nombre, voix, rien qui saute.
- **Séance du 8 décembre** (photo de l'ancien Tableau sur tablette) :
  - 🔴 Les lettres n'étaient pas celles de l'exercice : l'adulte était perdu. La photo de l'exercice existait, mais elle était cachée dans « Plus… » et jamais essayée.
  - 🔴 Il voulait colorier ^HJE^, l'appli a colorié ^CJE^ (99°), puis ^EJD^ (81°). **Cause** : J avait été créé au croisement de (CD) et (EF). [HG] passait par J **à l'œil**, mais l'appli ne le savait pas : pour elle, les angles avec H et G en J n'existaient pas.
  - Leçons :
    1. Un point où passent 3 droites les connaît toutes, tout seul.
    2. Un angle se choisit en **touchant 3 points dans l'ordre**, H puis J puis E, comme on l'écrit ^HJE^ (le geste apprend la notation).
    3. On part toujours de **l'exercice du livre**.

## 3. Une séance, du début à la fin (le cœur de l'appli)
1. **Nouvel exercice** : 📷 photo de l'exercice, ou feuille blanche.
2. **Décalquer** :
   - toucher les points de la photo, avec la lettre du livre (proposée dans l'ordre, ou tapée) ;
   - un trait d'un point à l'autre ;
   - croisements et points alignés reconnus tout seuls.
3. **Dire l'exercice** sur la figure, en touchant :
   - « On sait » : ^HJE^ = 50°, parallèles, angle droit codé ;
   - « On cherche » : un ou plusieurs « ? ».
4. **Le guide** (section 4) : étape par étape, avec des aides graduées.
5. **Rédiger comme le prof** : On sait que / le lien / Donc, à recopier. Le moteur existe (lots 4, 7, 8).
6. **Garder** l'exercice (« Mes exercices ») pour le refaire seul plus tard.

## 4. Le « cerveau » hors ligne : le guide
- **Pas une IA qui discute.**
  - Trop lourde pour une appli hors ligne (1 à 4 Go).
  - Elle peut se tromper dans un calcul : ça va contre la règle n° 1.
- **Un moteur de raisonnement**, comme un GPS : il a la carte (la figure), il connaît le code de la route (les règles du chapitre), il calcule le chemin de « ce qu'on sait » à « ce qu'on cherche ». Il ne se trompe pas et n'invente rien.
- **Il existe déjà en partie** dans l'appli : `fxModel` (voit tous les liens de la figure), `fxSolve` / `fxPlan` (le chemin le plus court), `fxText` (dit pourquoi, comme le prof). On le reprend et on le renforce.
- **4 niveaux d'aide à chaque étape** (l'élève passe au suivant seulement s'il le demande ou s'il se trompe) :
  1. *Regarder* : « Regarde le point J. Combien de droites passent par lui ? » (la zone s'allume).
  2. *Piste* : « C, J et D sont alignés. Ça fait quel angle ? »
  3. *Coup de pouce* : le lien et l'égalité à trous (« ^CJE^ + ^EJD^ = … »).
  4. *La réponse à recopier*, avec le pourquoi.
- **L'élève propose, le guide vérifie** : une autre raison ou un autre ordre juste = « ✓ Ça marche aussi » ; sinon, pourquoi ça ne va pas.
- **Jamais bloqué** : « Il me manque un angle en I : touche-le pour me le donner. »
- **Programme 2026 de 5e** (BO du 5 mars 2026, en vigueur en 5e depuis la rentrée 2026 ; lu dans la présentation de l'académie de Bordeaux) :
  - *Automatismes* : reconnaître et citer angle plein, plat, nul, droit, opposés par le sommet, adjacents, supplémentaires, aigus, obtus ; angle droit = 90°, plat = 180° ; reconnaître une bissectrice ; **connaître les angles de son équerre** (30°, 60°, 90° ou 45°, 45°, 90°) ; reconnaître un triangle isocèle, équilatéral ou rectangle sur un schéma codé ; somme des angles d'un triangle, calculer le 3e.
  - *Objectifs* : caractériser le parallélisme par les angles (alternes-internes, correspondants) ; **savoir démontrer** la somme des angles d'un triangle.
  - « Complémentaires » n'est pas dans la liste du programme, mais le prof l'emploie : on le garde.
- **Règles connues** (programme de 5e et cours du prof) :
  - angle plat (points alignés) ;
  - opposés par le sommet ;
  - complémentaires, supplémentaires, angles collés (somme) ;
  - angle droit codé, bissectrice ;
  - parallèles : alternes-internes et correspondants, dans les 2 sens (prouver que des droites sont parallèles, ou pas : « mais a ≠ b ») ;
  - triangle (180°), triangle isocèle, triangle équilatéral.
- **Ce qu'il ne fera pas** : lire l'énoncé tout seul. Lire du texte sur une photo, hors ligne, n'est pas fiable. On lui dit « on sait / on cherche » en touchant la figure (30 secondes).
- **Pas seulement calculer des angles (question de l'utilisateur, 8 décembre)**. Le programme de 5e (géométrie) demande aussi :
  - *prouver* : des droites parallèles ou pas (par les angles) ; la nature d'un triangle (isocèle, équilatéral, rectangle) ; la nature d'un quadrilatère (parallélogramme, rectangle, losange, carré) « en justifiant » ;
  - *construire* : un triangle avec des données (et l'inégalité triangulaire), hauteurs, médianes, médiatrices, parallélogrammes, symétrique (demi-tour) ;
  - *calculer* : angles, aires (triangle, parallélogramme) ;
  - et, pour tout : chercher la preuve d'abord, la rédiger ensuite ; « la mesure n'est plus une preuve » ; preuves à compléter ou à remettre dans l'ordre.
  - **Décision** : le moteur est un moteur « faits + règles » général. « On sait » = des faits (mesures, alignés, parallèles, côtés codés égaux, angle droit codé) ; « On cherche » = un fait à trouver : une mesure, **ou** une phrase à prouver (« (d) // (d') », « ABC est isocèle », « ABCD est un parallélogramme »). Les règles sont rangées par chapitre ; ajouter un chapitre = ajouter ses règles et ses exercices au banc, pas refaire le moteur. Tout reste hors ligne (règles finies, aucune IA).
  - Ordre : angles d'abord (le chapitre en cours), avec dès E4 les deux sortes de questions (calculer, prouver) ; puis triangles, parallélogrammes, demi-tour, au rythme des chapitres du prof. Les constructions demandent un compas : il viendra avec les instruments (après E5).
  - Hors du Tableau : solides et volumes, repérage (d'autres outils, pas maintenant).
- **Banc d'exercices** : les exercices du livre et du prof déjà relevés (24, 26 p. 205 ; 7-8 p. 201 ; 40 p. 206 ; 52 p. 207 ; 11, 12, 13 p. 203 ; 67 p. 209 ; 16, 20, 21, 25 du cours). Le guide doit tous les résoudre **comme le prof**. Un test les refait à chaque changement.

## 5. Feuille de route (dans cet ordre)
Chaque étape se termine publiée, testée et regardée avec l'œil d'un élève dys. Compte rendu de 5 lignes : « ce qui change pour toi en séance ».

| Étape | Ce qui change en séance | Test qui tranche |
|---|---|---|
| **E1. Figure juste** (nouveau Tableau = le proto) — **fait le 8 décembre** (`tests/e1.js`) | 3 droites par un point : il les connaît toutes. Angle choisi par 3 points (H → J → E). Lettres comme le livre (on tape ou on suit l'ordre). Hors ligne, police Lexend, un seul style avec l'appli. | Refaire la figure du 8 décembre : ^HJE^ se colorie du premier coup. |
| **E2. Photo + décalque** — **fait le 8 décembre** (`tests/e2.js`) | 📷 en premier bouton de « Nouvel exercice » ; on touche les points sur la photo. | Une fausse photo de test : la figure décalquée en moins de 10 touchers. |
| **E2 bis. Décalque facile** — **fait le 8 décembre** (`tests/e2b.js`) | Retour de l'utilisateur : « je pensais que l'outil détectait les tracés ». L'appli **repère elle-même les traits** de la photo (hors ligne, transformée de Hough) et les repasse en bleu, croisements compris ; on touche chaque point pour lui donner la lettre du livre (une lettre prise s'échange). ↶ enlève le repassage (la photo reste), « + Un trait qui manque » en ajoute un. 📷 en haut : cacher / montrer, plus pâle, repérer les traits, enlever. Bouger : toucher un trait le choisit, on glisse ses points, il tourne. | Fausses photos (triangle + texte, 3 droites par un point, parallèles + sécante, encadré coloré, page sans figure) : bons traits, angles à 2° près, triangle nommé en 8 touchers. |
| **E3. On sait / On cherche** — **commencé le 8 décembre** : la mesure du livre (toucher une mesure → clavier de l'appli → orange ; « ? » ; Enlever), le petit carré de la photo = angle droit connu | Toucher 3 points, taper la mesure ou « ? ». Reste : le résumé « On sait / On cherche », la mesure qui suit quand on ajoute un point sur un côté. | Les exercices du banc se posent tous. |
| **E3 bis. Exercice écrit (sans figure)** | « Nouvel exercice » → « ✍️ Exercice sans figure » : on choisit la sorte d'exercice (complémentaire, supplémentaire, 3e angle d'un triangle, isocèle, opposés, parallèles + sécante, bissectrice, angles collés), on tape les lettres et les nombres du livre ; l'appli **dessine la figure juste** (mesures exactes, lettres du livre, « On sait » / « On cherche » déjà posés). Puis le même guide (E4). | Les 3 exercices écrits du 8 décembre (ci-dessous) se posent en moins de 30 secondes chacun. |
| **E4. Le guide** | Pas à pas à 4 niveaux d'aide, « ça marche aussi », « il me manque… ». | Les exercices du banc se résolvent tous, comme le prof, en mots de 5e. |
| **E5. Rédiger + Mes exercices** | Rédaction à recopier ; exercice gardé, à refaire seul. | Rédaction refaite en calcul pour tout le banc. |
| **E6. Un seul Tableau** | L'ancien Tableau est retiré ; Aide à jour ; un tutoriel par outil. | Tout ce que faisait l'ancien se fait dans le nouveau. |
| Ensuite | Instruments (rapporteur, règle, équerre) portés sur le nouveau Tableau. | Tests de l'ancien repris. |

**Prochaines étapes (décidé le 9 décembre, après la 2e photo de l'utilisateur ; détail dans `audit-angles.md`, « Retour du 9 décembre, 2e photo »)** :
1. Photo pas gardée sur iPhone (« pour cette séance seulement ») : trouver la cause, réparer, tester.
2. Les points du livre : les croix × sur les traits deviennent les points ; une droite traversante n'a pas de point à ses bouts ; **l'appli lit la lettre imprimée à côté de chaque point** (question de l'utilisateur : « elle ne pourrait pas remettre le même nom que sur le livre ? »). Hors ligne, la photo ne quitte jamais l'appareil (donc pas de service en ligne ; « Texte en direct » d'iOS et Lens ne donnent pas la place des lettres ; `TextDetector` n'existe pas sur iPad). **Choisir en mesurant, pas en devinant** : banc d'essai = les lettres des vraies photos de l'utilisateur (hors du dépôt) + fausses pages en plusieurs polices ; comparer (a) lecteur maison (tache d'encre de la taille d'une lettre la plus proche du point, comparée aux 26 capitales, environ 50 Ko), (b) petit réseau de neurones entraîné sur des capitales (quelques centaines de Ko), (c) Tesseract.js (mesuré le 9 décembre : moteur 3,9 Mo + anglais 2,9 Mo, environ 7 Mo de plus dans le fichier, qui fait 1 Mo ; mode « une lettre seule » à essayer). On garde le plus juste à taille raisonnable, et le temps sur une tablette. Pas sûr → point sans lettre, entouré, à toucher (jamais une lettre inventée qui se mélange avec celles du livre). Une lettre mal lue se corrige en 2 touchers (échange). Mesuré sur des fausses pages (polices variées) et sur les vraies photos de l'utilisateur (hors du dépôt).
3. Fin d'E3 : angles nommés comme le livre (â, b̂…), parallèles données par l'énoncé, résumé « On sait / On cherche ».
4. Message après le repérage : 2 lignes, ↶ remplacé par un mot.
**Étapes 1 à 4 faites le 9 décembre** (détail : `audit-angles.md`, « Fait (9 décembre) »).
5. Test de 2 minutes de l'utilisateur sur 3 vrais exercices (étoile, parallèles, triangle) → E6 (le nouveau Tableau dans l'appli). Puis E3 bis, E4, E5.

**Gel** : aucun nouvel outil hors de cette liste avant E5. Les ateliers et « Préparer le contrôle » restent tels quels (on n'y touche que pour un bug).

**Décisions prises en route** :
- E2 : pas de rangée de lettres ouverte après chaque point (elle cacherait la photo à chaque toucher). À la place, la lettre choisie donne la suivante (E → F → G), et « Autre lettre » reste à côté de la consigne.
- E2 bis (revu le 9 décembre : **l'appli lit maintenant les lettres imprimées** ; ce qui suit est l'ancienne décision) : la détection ne lit pas les lettres (pas de lecture de texte hors ligne fiable) : les points repérés sont nommés A, B, C… dans l'ordre de lecture, l'adulte touche chacun et choisit la lettre du livre (2 touchers par point). Les pointillés (prolongements) ne sont pas repérés : on les trace à la main si besoin. Un trait repéré est toujours un segment (il s'arrête où s'arrête l'encre).
- E2 → E3 : sur une photo, les mesures affichées sont celles du décalque (à 1 ou 2° près), pas celles de l'énoncé. En E3, une mesure donnée par l'énoncé (« On sait ») remplace la mesure lue, et la figure n'est jamais une preuve (programme : « la mesure n'est plus une preuve »).
- **E3, la mesure du livre (9 décembre, retour : « j'ai bougé les angles, 35° et 32° restaient alors que ce n'était plus le cas »)** : une mesure tapée est **tenue par la figure** : un côté tourne jusqu'à elle et la garde quand on bouge n'importe quel point (comme une construction au rapporteur). Plusieurs mesures : l'appli cherche quels côtés tourner pour toutes les tenir. Une mesure que la figure ne peut pas tenir (35 + 32 + 50 dans un triangle) garde son nombre, avec **son arc en pointillés**, et la consigne dit « Le livre dit 50°, la figure fait 113° » : jamais un nombre faux sans le dire (c'est aussi l'exercice « ce triangle est-il traçable ? »). Rejeté : laisser le nombre sans lien avec la figure (incohérent, c'était le bug) ; refuser de bouger la figure (on ne pourrait plus rien montrer).
- **Une photo enlevée se remet** (9 décembre) : « Enlever » la met de côté (même photo, même place) ; 📷 reste en haut et propose « Remettre la photo ». « Cacher » reste le geste pour voir ses traits.
- **Après le repérage d'une photo, seulement les mesures coloriées ou tapées** : la photo écrit déjà les siennes ; 2 nombres par angle, c'est illisible (regard dys). « 45° » les montre toutes.
- **E6, le nouveau Tableau dans l'appli (question de l'utilisateur, 9 décembre : « garder les mêmes rendus que l'app, avec tout ce que tu as créé en plus ; les gros cercles bleus, je n'en veux pas »)** — décision :
  - **Oui** : le Tableau du proto remplacera celui de l'appli, avec l'apparence de l'appli (couleurs des angles, secteurs coloriés, police, les pastilles « ÂBC = ? » à côté de la figure, qui deviendront le résumé On sait / On cherche d'E3) et tout ce que fait le proto (photo, repérage, figure juste, mesures du livre tenues, mesures lisibles).
  - **Pas de gros ronds bleus, et pas de réglage pour eux** : ils servaient de poignées (« le doigt doit tomber dessus »). Le proto fait autrement : la zone de toucher est grande (22 px autour du point) mais invisible ; on choisit le point (rond pâle) puis on le glisse. Un élève dyspraxique a besoin d'une grande zone de toucher, pas d'un grand dessin ; les ronds cachaient les lettres et les angles. Les points restent des croix, comme dans le cahier. Un réglage de plus = une chose de plus à comprendre : non.
  - **Quand** : quand le proto passe le « test de 2 minutes » de l'utilisateur sur 3 vrais exercices (photo → figure → mesures du livre → bouger → expliquer) sans blocage, et après le résumé On sait / On cherche (E3). Jusque-là, l'appli en ligne garde son Tableau : on ne remplace pas un outil qui marche en classe par un outil pas fini.
- **Parallèles du livre (9 décembre)** : dire que 2 droites sont parallèles = outil Parallèle, une droite puis l'autre (pas de nouvel outil : le gel tient). La figure les tient parallèles quand on bouge (une des 2 tourne autour d'un bout, puis garde sa direction) ; si elle ne peut pas, flèches en pointillés et la consigne le dit, comme pour une mesure. Une mesure à un croisement est tenue de la même façon (la sécante garde son angle).
- **Résumé On sait / On cherche** : en haut au milieu, replié d'un toucher. Il ne contient que ce que l'adulte a dit (mesures du livre, parallèles du livre, constructions) et les angles « ? » : jamais une mesure lue sur la figure (« la mesure n'est plus une preuve »).
- **Prendre du recul avant de construire (leçon du 9 décembre)** : la mesure tapée avait été faite comme une étiquette, sans se demander ce qui se passe quand on bouge la figure. Désormais, avant de coder un outil, j'écris ses **chemins** : et si l'adulte bouge la figure ? l'enlève ? revient en arrière ? se trompe ? recharge la page ? change d'appareil ? Chaque chemin a son test (`tests/e3.js` le fait pour la mesure du livre et la photo enlevée).

- **Exercices sans figure (question de l'utilisateur, 8 décembre, avec une capture d'exercices écrits)** : « sans internet ni IA, l'appli peut-elle donner le pas à pas, avec les figures ? » → **Oui, sauf lire le texte toute seule.**
  - Lire l'énoncé sur une photo, hors ligne : pas fiable (chapeaux, °, indices d₁ ; et une erreur de lecture = un faux exercice, contre la règle n° 1). Non.
  - À la place : l'adulte choisit la sorte d'exercice et tape les nombres (formulaire court, lettres et nombres seulement). Les sortes d'exercices de 5e sont en nombre fini : c'est un moteur à règles, pas une IA. L'appli dessine la figure **à la bonne mesure** : rien ne contredit l'énoncé.
  - Banc : les 3 exercices de la capture (seulement les nombres) : ^AOB^ = 37°, complémentaire → 53° ; ^COD^ = 118°, supplémentaire → 62° ; triangle MNP, ^MNP^ = 52°, ^MPN^ = 74° → ^NMP^ = 54° ; (d₁) // (d₂), sécante (Δ) en A et B, 63° en A → l'alterne-interne en B = 63°.
  - Remarque : l'énoncé de la capture (fait par une IA) parle d'un angle « alterné-interne correspondant ». Il mélange 2 mots du cours (les bons mots : *alternes-internes*, *correspondants*). C'est exactement pourquoi le guide est un moteur à règles qui ne fait pas ce genre d'erreur, et pas une IA.
  - Plus tard, peut-être : coller le texte de l'énoncé pour préremplir le formulaire (phrases connues de 5e). Toujours à vérifier par l'adulte.

## 6. Hors ligne
- Tout marche sans internet, une fois l'appli ouverte une première fois avec internet (ou installée).
- Besoin d'internet seulement pour :
  - recevoir une mise à jour ;
  - la traduction de la page par le navigateur (élèves allophones).
- La voix utilise celles de l'appareil : hors ligne sur iPhone et iPad. Sur certains Android ou ordinateurs, une voix peut demander internet : alors l'appli se tait, sans bloquer.

## 7. Comment je travaille (rôles)
- **Concepteur produit** : je décide, en partant d'un vrai moment de séance. Ce fichier est mis à jour à chaque étape.
- **Prof de maths** : les règles et les mots du prof (CLAUDE.md, rédaction) ; le programme officiel de 5e (cycle 4).
- **Ergonome dys / TDAH** : grille de la vérification (CLAUDE.md, méthode point 5).
- **Développeur** : nouveau code dans `source/proto/` (petits fichiers, un seul fichier hors ligne à la fin). Moteur JSXGraph.
- **Testeur** : vrais gestes au doigt, 3 tailles d'écran, bugs remis exprès pour vérifier que les tests les voient.
- **Chercheur** : je regarde comment les bons outils font (`banc-essai.md`) avant de coder, sans qu'on me le demande.
- **L'utilisateur** : retours de séance seulement (photo ou capture + une phrase). Veto sur ce qui gêne en séance.

## 8. « Instinctif et agréable » : ma définition, et comment je la vérifie
**Professionnel** = ça marche du premier coup, ça ne surprend jamais, ça répond tout de suite, ça a l'air soigné et pareil partout, et on ne peut rien casser.

| Critère | Mesure | Vérifié par |
|---|---|---|
| Rien à apprendre | Les 3 gestes clés (décalquer, choisir un angle, demander de l'aide) réussis sans mode d'emploi | « Test du nouveau venu » : un agent qui ne voit que les captures dit où il toucherait ; puis ton test de 2 minutes en séance |
| Gestes connus | Pincer = zoom, glisser = déplacer, toucher = choisir, ↶ = annuler (comme Photos, Plans, GeoGebra) | Banc d'essai avant chaque outil |
| Réponse immédiate | Un retour visible en moins de 100 ms ; le glisser suit le doigt sans à-coup (60 images/s) | Test : temps de chaque image pendant un glisser |
| Rien ne saute | Aucun bouton, texte ou figure qui bouge sans qu'on l'ait demandé | Test : positions avant / après chaque action |
| Gros boutons | Chaque cible au moins 44 × 44 px (Apple), 48 px pour les boutons de l'élève | Test automatique sur chaque écran |
| Lisible | Contraste AA (4,5 pour 1), police Lexend partout (celle de l'appli, pensée pour la lecture), 15 px au moins | Test automatique + regard d'élève dys |
| Rien de cassable | Tout s'annule (↶), aucun cul-de-sac, aucun message sans « quoi faire » | Test : chaque action suivie de ↶ |
| Soigné | Un seul style (couleurs, icônes, coins, ombres) entre l'appli et le nouveau Tableau ; animations de 150 à 300 ms ; mouvement réduit respecté | Captures regardées à 320, 414, 1024 et couché |

## 9. Ce qui manque, et ce que j'en fais
- **Le manuel** (8 décembre) : « un Sésamath, je crois ». Les 2 manuels Sésamath libres ne collent pas avec les pages du prof : Manuel 5e 2010, angles à partir de la p. 149 ; Cycle 4 2016, « Angles et triangles » à partir de la p. 235 ; les cahiers 5e n'ont pas d'exercice 67. → Photo de la couverture demandée.
- **Les vrais exercices.** Je n'ai que la forme des rédactions du prof (les pages ne sont pas dans le dépôt, il est public). Il me faut les figures et les nombres pour le banc. → Je demande le manuel (titre). S'il est libre (Sésamath), je trouve tout seul ; sinon, des photos une fois dans la conversation, et je n'en garde que la figure redessinée et les nombres. En plus, je prends des exercices libres (Sésamath, Coopmaths) pour varier.
- **Safari (iPhone, iPad) et Android.** Ici, je ne teste qu'avec Chrome sur un ordinateur qui imite un téléphone : le rectangle bleu de Safari m'avait échappé. → Après chaque étape, un « test de 2 minutes » pour l'utilisateur (3 gestes à faire, une capture si ça coince).
- ~~Le nouveau Tableau n'est pas encore hors ligne ni en Lexend.~~ Fait dans E1 (8 décembre) : gardé par le service worker des angles, police dans le fichier.
- **Ma mémoire.** Chaque conversation repart de zéro, et une longue conversation se résume. → Ce plan, `audit-angles.md` et `CLAUDE.md` sont tenus à jour à chaque étape ; une nouvelle session repart d'ici sans aide.
- **Le temps de calcul.** Le travail en autonomie consomme le forfait de l'utilisateur ; les longues batteries de tests aussi. → Tests ciblés pendant le travail, batterie complète à la fin de chaque étape.

## 10. Nouveau visuel : maquette du 9 décembre (proposition, rien ne change dans les 2 applis)
Demande de l'utilisateur : « refaire le visuel des 2 applis » ; consignes : pas l'air fait par une IA, une âme, pas les bibliothèques à la mode, et une collègue s'est sentie perdue (« beaucoup d'éléments, des choses qu'elle ne maîtrise pas ») et a fermé l'appli.
- **Diagnostic** : tout est au même niveau. L'accueil des angles montre 37 choses à toucher (fractions : 41), avec 3 boutons bleus de même poids. Des emojis servent d'icônes (ils changent d'une tablette à l'autre).
- **L'âme = la trousse et le cahier** :
  - papier crème, encre graphite ;
  - ~~le crayon vert~~ (retour du 9 décembre : « le vert ne me dit pas que c'est faux ») → voir « Version 2 » plus bas ;
  - **le surligneur** : une seule chose surlignée par écran, celle à toucher maintenant ;
  - instruments dessinés au trait (rapporteur, équerre, règle, trousse) ;
  - angles = calque scotché sur la page du livre ; fractions = tablette de chocolat sur papier quadrillé, le quadrillé seulement sous le dessin.
- **Police** : Andika (SIL).
  - Faite pour les lecteurs débutants : « a » et « g » comme à l'école, I l 1 distincts.
  - **0 non barré, comme sur la copie.** Atkinson Hyperlegible, essayée d'abord, barre le 0.
  - Beaucoup de langues, utile pour les élèves allophones.
- **Fonctions** :
  - accueil à 3 portes (« Qu'est-ce que tu as devant toi ? » : un exercice du livre / une leçon à revoir / un contrôle qui arrive) + « Reprendre » surligné ;
  - tout ce qui est pour l'adulte dans un seul **tiroir du prof**, fermé ;
  - en bas du Tableau, seulement l'instrument dont l'exercice a besoin + la Trousse.
- **Outils extérieurs vérifiés** (9 décembre) :
  - gardés : le détecteur d'impeccable (sans IA ; sur la maquette : 0 défaut, une seule remarque, le quadrillé des fractions, voulu) et Motion mini + ressort (licence MIT, seulement pour l'aimant du rapporteur et le carré de chocolat qu'on détache) ;
  - écartés : GSAP (doublon de JSXGraph et du CSS) ; Magic UI, Aceternity, React Bits, RareUI, 21st.dev (React + Tailwind, le look « IA ») ; taste-skill (pour des sites vitrines) ; fluidfunctionalism (tout au survol de la souris, qui n'existe pas sur tablette ; idée gardée : chaque toucher répond tout de suite) ; Uiverse (licence pas vérifiable).
- **Où** :
  - source : `source/maquette/` (`index.html`, `src/main.js`, `build.mjs`) ;
  - construite par `cd source/maquette && npm install && node build.mjs` → `maquette/index.html` à la racine (fichier généré), publiée sans lien depuis les applis.
  - Test : `node tests/budget.js` (5 choses à toucher au plus par écran sans compter Retour, une seule surlignée, 44 px, rien qui déborde, police chargée, les gestes de la maquette ; 320, 414, 1024 px). Il a trouvé 6 à 7 boutons sur le Tableau des angles avant correction.
  - Captures : `node tests/shots.js dossier`.
- **Version 2 (retour de l'utilisateur, 9 décembre)** : « déjà pas mal, donne-lui une âme ».
  - **Le verdict d'abord** : une pastille dit tout de suite si c'est juste (« Pas encore juste », « Presque ! » : ambre + flèche qui recommence ; « C'est juste ! » : vert + coche ; « D'accord, pour plus tard ») puis la phrase sympa qui dit pourquoi. Vert = juste, seulement.
  - **L'aide est violette** (`--aide`) : mots de l'aide, anneaux et bandes sur la figure, flèches « × 25 » sur la fraction. Ce que l'aide nomme est entouré sur la figure (gardé : « je sais où poser l'œil »). Trouvé : « x = 55° » s'écrit sur la figure.
  - **Pas de numéro ni de page d'exercice.**
  - **Pas à pas dans la question** : une idée par étape (20 mots au plus), points d'avancée, la figure montre ce dont l'étape parle (angles : 6 étapes ; fractions : 5, les flèches se dessinent).
  - **Surligneur jamais par-dessus** : un trait sous la case (`.hlu`), autour de la case dans une fraction (le trait de fraction est déjà dessous), sous les mots d'une consigne (`.hlt`). Fini le « scotch » sur la fraction.
  - **La réponse fausse reste dans la case** (bordure ambre en tirets ; un toucher la sélectionne) ; au 3e essai, la case se vide pour recopier la réponse.
  - **Tablette refaite** : vrai chocolat (reliefs, rainure), un carré pris **sort** de la tablette (ressort), son empreinte reste ; la fraction juste dessous.
  - **Rapporteur** : plus grand que les branches (nombres de 10 en 10 à l'endroit, jamais l'un sur l'autre), rangé petit sous la figure au repos, à sa taille une fois calé sur O ; posé, les mesures de la figure pâlissent et un anneau violet montre où lire.
  - **Figures adaptatives** : la figure prend la place de son contenant (`adapt()` : `--k`, traits et textes à taille constante à l'écran, ResizeObserver) ; question sur 2 colonnes quand **le contenant** est large (`@container`), pas l'écran ; téléphone couché : outils à droite. `tests/budget.js` sur 6 tailles (414, 320, 896 × 414, 768, 1024, 667 × 375).
  - Reste : téléphone couché, les nombres du rapporteur sont petits (la feuille n'a que 200 px de haut).
- **Suite** : à l'utilisateur de juger (le regarder sur sa tablette, le montrer 5 secondes à la collègue). Si oui : le système (papier, encre, crayon vert, surligneur, Andika, budget de 5) passe dans les 2 applis écran par écran, avec la batterie de tests, le Tableau d'abord (E6). Lexend reste la police des applis jusque-là.
