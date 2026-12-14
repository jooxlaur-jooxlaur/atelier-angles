# Audit de conception de « 180 » (14 décembre 2026)

> Demandé par l'adulte : un audit sincère, du point de vue du joueur **et** des maths de 5e, avec des priorités.
> Versions auditées : **7.1 (chantier)**, en ligne à `jeu/angles-180.html` ; **6.3 (la roue)**, gardée à `jeu/angles-180-v6.html`, comparée.

## 0. Comment j'ai testé, et ce que je n'ai pas pu tester

**Joué moi-même (écran de téléphone, 414 px, souris)**
- 7.1 :
  - l'écran titre, puis « JOUER » ;
  - la carte « À SAVOIR » ;
  - la 1re ville (préparer la route, C'EST PARTI, la course, le trou).
- 6.3 :
  - l'écran titre ;
  - LE TOIT, en faisant tourner la roue de 90 puis de 180 ;
  - LE GLITCH et LA LIGNE (riders qui tombent, tag peint).

**Regardé sur les captures du robot joueur (il joue comme un élève, se trompe exprès, tombe, se relève)**
- tout le quartier LA LIGNE en 7.1, soit 63 écrans ;
- les 5 autres quartiers lors des passes précédentes.

**Lu dans le code, sans l'avoir joué jusqu'au bout**
- Ce qui se passe après 2 chutes.
- Les mini-boss ne limitent pas le nombre d'essais.
- La façon dont la notation chapeau est dessinée.

**Pas testé**
- Un vrai doigt sur une vraie tablette.
- Le son. Je l'ai lu dans le code, je ne l'ai pas écouté.
- Un vrai ado. Seul l'adulte teste, et il n'a pas encore joué la 7.1.

Chaque constat porte une marque :
- **[vu]** : observé en jouant ou sur une capture ;
- **[code]** : lu dans le code ;
- **[hypothèse]** : déduit, à vérifier.

**Les 3 questions de cadrage** (réponses déjà écrites dans le projet, `source/jeu/CLAUDE.md`)
1. **Support** : les trois (téléphone, tablette, PC), au doigt, à la souris ou au clavier, hors ligne.
2. **Seul** : oui. Il joue seul, chez lui ou au collège, sans adulte ni explication avant.
3. **Type d'expérience** : un vrai jeu vidéo. Le joueur visé aime Rocket League, Fortnite et Minecraft.

---

## 1. Les points forts à garder absolument

| Ce qui marche | Où | Pourquoi c'est précieux |
|---|---|---|
| **La roue qu'on fait tourner autour du rider** : l'étiquette « VIRAGE 90° » suit le doigt, l'arc jaune grandit [vu] | 6.3 | C'est exactement « faire tourner un rayon autour d'un sommet ». Le sommet est sous le rider, les côtés sont le rail d'arrivée et le rail visé, et la mesure, c'est l'ouverture qu'on fabrique soi-même. Le geste **est** la notion. Le nom du jeu (180) devient un geste : le demi-tour. |
| **Le tag qui se peint sur la roue** : toucher 130, et l'arc rose de 130 se pose sur le cadran ; ce qui reste de la roue, c'est le virage [vu] | 6.3 | « Supplémentaires » se **voit** comme une demi-roue partagée en 2. Aucun texte nécessaire. |
| **Le résultat écrit en graffiti** sur la ville : « 130 + 50 = 180 », puis « PROPRE » à la sortie [vu, code] | 6.3 | La récompense **est** le calcul. Le plaisir arrive pendant l'apprentissage, pas après. |
| **Les riders qui tombent sous tes yeux** parce qu'ils visent à l'œil, puis restent figés [vu] | 6.3 | L'histoire montre pourquoi on calcule, sans une ligne à lire. |
| **La ville tordue (« tes yeux mentent »)**, qui se redresse après ton virage [code, vu en partie] | 6.3 | Rend le calcul nécessaire et crée un petit « ahhh » quand la vérité apparaît. |
| **Le rythme** : rouler, s'arrêter, tourner, sauter, repartir [vu] | 6.3 | Une décision toutes les quelques secondes, aucun menu. |
| **Les 6 quartiers et leurs règles** (ligne, coin, croix, parts, moitié, F et Z, triangle), avec chaque fois un piège : la ville ment, le coin caché, les faux tags, pas de flèches //, le rail coupé [vu] | 7.1 | Tout le chapitre de 5e est couvert, avec ses conditions. Par exemple « pas de //, pas de F » : la condition des parallèles est vécue, et c'est rare. |
| **Les tags violets des Faussaires** : un faux tag qui fait tomber, puis la revanche (« démasque-le ») [vu] | 7.1 | Apprend à vérifier une donnée. C'est un vrai ressort de jeu (méfiance, revanche) qui sert une vraie compétence. |
| **Le F et le Z qui se dessinent sur la ville** quand on choisit la règle [vu] | 7.1 | La position des angles correspondants et alternes-internes est montrée sur la figure, pas dans un texte. |
| **La barre « ce qui manque »** pour la soustraction [vu] | 7.1 | Aide au calcul sans infantiliser. |
| **Le crew qui roule derrière toi**, le fantôme à battre, ta couleur, ton tag [vu] | 7.1 et 6.3 | Ce qui reste à soi, sans classement ni score. |
| **Plusieurs routes et plusieurs règles justes acceptées** [vu] | 7.1 | De vrais choix. |
| **Jamais de rouge, jamais « faux » seul, rien de perdu** [vu] | les 2 | Le joueur ne se sent jamais nul. |

---

## 2. Les problèmes qui nuisent au plaisir de jouer

### 2.1 En 7.1, on ne conduit pas : on prépare, puis on regarde [vu] · priorité 0
- **Le problème** : chaque ville suit le même chemin :
  1. toucher des ronds pour orienter les aiguillages ;
  2. appuyer sur C'EST PARTI ;
  3. regarder le rider rouler tout seul.

  Pendant la course, le seul geste est « toucher = sauter ».
- **Pour le joueur** : il fait de la préparation, puis il regarde une animation. Rien ne répond à son doigt pendant qu'il réfléchit.
- **Conséquence** : peu de sensation, et peu d'envie de « refaire juste pour le geste ». Le jeu tient grâce aux énigmes, pas grâce au plaisir de jouer.
- **Amélioration** : remettre le contrôle direct de la 6.3. Le rider s'arrête à chaque croisement et on tourne soi-même. Garder le saut pendant la course, et ajouter « maintenir = accélérer ».
- **Pourquoi c'est mieux** : le joueur agit toutes les 3 à 5 secondes, et chaque geste a une conséquence visible.

### 2.2 La 1re chose après « JOUER », c'est une carte à lire [vu] · priorité 0
- **Le problème** : « À SAVOIR : un rider figé par le Glitch… », avec un bouton « JE VOIS ». Il y a 10 autres cartes de ce genre, une par symbole, dont celle de l'angle à 3 lettres [code].
- **Pour le joueur** : « on m'explique avant que j'aie joué ». C'est exactement le cours déguisé à éviter.
- **Amélioration** : aucune carte avant la 1re course.
  - Le rider figé, on le **voit tomber** (6.3 le faisait).
  - Un symbole s'apprend en le vivant : on voit le petit carré, on tourne de 90, et le rail claque.
  - Le mot ne vient qu'après, dans le carnet.

### 2.3 Le « calcul » passe par 2 menus [vu] · priorité 0
- **Le problème** :
  1. toucher « ? » ;
  2. un panneau de 7 boutons-stickers « JE VOIS… » ;
  3. un clavier numérique ;
  4. OK.
- **Pour le joueur** : c'est un formulaire. La géométrie est sur l'écran du haut, l'action sur l'écran du bas : on ne touche jamais l'angle.
- **Conséquence** : le moment de maths est vécu comme une interruption du jeu.
- **Amélioration** : le geste de la roue remplace le clavier.
  - On tourne jusqu'à la mesure, et le rail claque s'il est juste.
  - La règle n'est plus un bouton à choisir : on **touche le tag dont on se sert**, et il va se poser sur la roue, à sa place (voir 6.1).

### 2.4 Au 1er quartier, le panneau de stickers n'a qu'un seul bouton [vu] · priorité 1
- **Le problème** : en LA LIGNE, le panneau « JE VOIS… » ne propose que « ligne ».
- **Conséquence** : un geste sans décision. Il apprend au joueur que ce panneau se traverse sans réfléchir.
- **Amélioration** : la refonte de 2.3 le supprime de toute façon.

### 2.5 La fin de ville est un mur de texte [vu, capture « fin-4 »] · priorité 1
- **Le problème** : on lit « SPOT ATTEINT », puis un cadre de 3 lignes sur le crew, puis 4 phrases :
  - « Tu viens d'écrire une preuve de 5e » ;
  - « Un rider roule avec toi » ;
  - « Peinture ramassée : 2 bombes » ;
  - « Ton fantôme est né… ».

  Il y a ensuite 2 ou 3 boutons.
- **Pour le joueur** : la récompense se **lit** au lieu de se voir.
- **Amélioration** : la ville s'allume, le crew passe derrière toi à l'écran, et ton tag se peint sur le mur, sans texte. Puis une seule phrase (la plus importante) et un gros bouton « SUIVANTE ».

### 2.6 La carte du monde est une liste de boutons au nom de cours [vu, capture de l'adulte] · priorité 2
- **Le problème** : « LA LIGNE, LE COIN, LA CROIX… » dans des cadres en pointillés. Sur un PC, c'est un grand écran vide.
- **Amélioration** : une vraie ville de nuit avec des quartiers éteints et allumés. Le nom du crew en grand, le mot de maths en petit.

### 2.7 Les villes se ressemblent trop [vu sur les 6 quartiers, hypothèse sur l'ennui] · priorité 2
- **Le problème** : chaque ville est le même enchaînement (préparer, calculer, rouler). Seule la figure change.
- **Hypothèse** : l'ennui arrive vers la 5e ou la 6e ville. La règle du projet « jamais plus de 3 niveaux de suite avec le même geste » n'est pas tenue.
- **Amélioration** : alterner des moments différents (voir 6.6) :
  - **course** : tourner à chaque croisement, en temps limité doux ;
  - **construction** : rendre 2 rails parallèles en les faisant tourner ;
  - **enquête** : démasquer un Faussaire ;
  - **poursuite** : un rival qui vise à l'œil et tombe.

### 2.8 Ce que la 6.3 avait de moins bien (pour ne pas idéaliser) · priorité 1, dans la refonte
- Seulement 8 niveaux, sur 3 quartiers. Le contenu de la 7.1 manque [code].
- À LE TOIT, l'œil suffit : on vise le rail visible [code ; retour de l'adulte, 13 décembre : « j'ai pu cliquer à la destination sans utiliser le curseur »].
- Le cadran cachait les mesures (retour de l'adulte, corrigé en 6.x).
- L'adulte notait 7 à 8 secondes avant d'agir, à cause de la somme des aides affichées (journal du 13 décembre).
- La lecture obligatoire du tag (« needPaint ») était imposée par une contrainte, pas désirée.

---

## 3. Les problèmes qui nuisent à la compréhension mathématique

### 3.1 On peut finir tout le jeu sans rien comprendre [code] · priorité 0
- **Le problème** :
  - Après 2 chutes au même aiguillage, le jeu **donne la réponse** (« Pas grave : 180 − 65 = 115 »), et la ville compte comme finie.
  - Aucune ville ne limite les essais, même les mini-boss.
  - Les stickers : après 2 mauvais choix, le bon s'allume.
- **Conséquence** : un joueur qui tape au hasard et choisit au hasard finit tout. Il récolte même les crews et les preuves. Réussir ne prouve pas qu'on a compris.
- **Amélioration** :
  - La réponse donnée doit **se voir**, pas seulement s'écrire. Par exemple, l'arc du tag glisse sur la roue et le reste s'allume.
  - Ensuite, la ville ne compte que si on refait **la même règle avec d'autres nombres**. La « revanche » existe déjà, mais elle est facultative : la rendre nécessaire pour allumer la ville, sans rien faire perdre.
  - Rien n'est perdu, mais la porte du crew ne s'ouvre qu'avec un passage réussi sans aide.

### 3.2 La « preuve » se remet en ordre sans la comprendre [vu, capture « preuve »] · priorité 0
- **Le problème** : les 3 morceaux commencent par leur mot de liaison : « **Je sais que** G, E et F sont alignés », « **Or** … », « **Donc** … ». L'ordre se devine aux premiers mots, sans lire les maths.
- **Conséquence** : « Tu viens d'écrire une preuve de 5e » est faux. Le joueur a remis 3 étiquettes dans l'ordre de leurs mots de liaison.
- **Amélioration** : les mots de liaison sont fixes et déjà écrits. Le joueur choisit **le contenu** :
  - **Je sais que** : laquelle de ces données ? « G, E, F alignés », « (KL) // (GH) » ou « EFC est un triangle » ;
  - **Or** : quelle propriété ? Supplémentaires, opposés par le sommet ou correspondants.

  Les mauvais choix plausibles viennent **de la même figure**. Une erreur montre visuellement pourquoi ça ne colle pas : par exemple, « opposés par le sommet » fait apparaître la croix ailleurs que sur l'angle entouré.

### 3.3 La notation de l'angle est fausse sur la carte « angle à 3 lettres » [vu, capture de l'adulte ; code] · priorité 0
- **Le problème** : le dessin écrit « ÂMN », avec un chapeau sur le A seulement.
  - Au collège, le chapeau couvre les 3 lettres. Dans les preuves, le jeu le dessine bien par-dessus les 3 lettres ; seule cette carte a l'erreur.
  - Le nom est aussi posé à cheval sur le rail.
- **Conséquence** : la seule carte qui enseigne la notation l'enseigne de travers.
- **Amélioration** : corriger tout de suite, même avant la refonte. Le chapeau va sur les 3 lettres, le nom dans l'ouverture de l'angle.

### 3.4 En 7.1, on ne fabrique jamais un angle, on ne le mesure jamais [vu] · priorité 0
- **Le problème** : un angle n'y est qu'un secteur dessiné entre 2 rails, avec un nombre. Rien ne tourne, rien ne s'ouvre. La « mesure » est toujours un calcul sur des nombres donnés, jamais une ouverture qu'on règle.
- **Conséquence** : 3 notions de l'objectif 2 ne sont pas travaillées :
  - « ce qu'est un angle » ;
  - « comprendre et mesurer » ;
  - « la longueur des côtés ne compte pas ».

  Le joueur peut apprendre « 180 moins le nombre rose » sans relier ce nombre à une ouverture.
- **Amélioration** : la roue de la 6.3 est déjà un rapporteur : un cadran gradué autour du rider.
  - Tourner le rail visé **fabrique** l'angle.
  - Le côté qu'on tourne peut s'étirer ou rétrécir sans changer la mesure. C'est une découverte directe : on tire le bout du rail, le nombre ne bouge pas.

### 3.5 « La ville ment » coupe le lien entre le nombre et l'ouverture [vu] · priorité 1
- **Le problème** : dans beaucoup de villes, l'angle est volontairement mal dessiné. Une capture montre un angle qui a l'air droit, alors que les tags disent 60 et 120.
- **Conflit** :
  - C'est juste en maths : on ne mesure pas sur une figure à main levée, et le calcul doit être nécessaire.
  - Mais si presque tout ment, le joueur n'apprend jamais à voir qu'un angle de 60 est plus fermé qu'un angle de 120.
- **Amélioration** :
  - Des villes **honnêtes** où l'œil vérifie : le dessin est exact, et le calcul confirme ce qu'on voit.
  - Dans les villes qui mentent, après le virage juste, **la ville se redresse** à sa vraie forme (la 6.3 le faisait). Le joueur voit alors la vraie ouverture de 60.

### 3.6 Les angles particuliers sont peu travaillés [vu, code] · priorité 2
- **Le problème** : droit (le petit carré) et plat (la ligne) sont bien là. Mais **aigu** et **obtus** ne sont jamais nommés ni ressentis, ni en 7.1, ni en 6.3. Dans la 6.3, ces mots n'existent que dans le code, jamais à l'écran [code].
- **Amélioration** :
  - La roue change de couleur de zone : aigu, droit, obtus, plat.
  - Elle « claque » (son et petite vibration) en passant 90 et 180.
  - Le mot apparaît une fois, sur le cadran, sans carte.

### 3.7 La réciproque (reconnaître des parallèles) est absente [code] · priorité 2
- **Le problème** : le jeu utilise toujours « droites //, donc angles égaux », jamais « angles égaux, donc droites // ». Le programme de 5e travaille aussi cette réciproque.
- **Amélioration** : une mécanique de construction (voir 6.4).

### 3.8 Ce qui est juste en maths, vérifié [code, vu]
- Les noms du collège des 8 règles sont exacts :
  - supplémentaires, complémentaires, opposés par le sommet ;
  - adjacents, bissectrice ;
  - correspondants, alternes-internes ;
  - somme des angles du triangle.
- Les conditions sont respectées : pas de F ni de Z sans flèches //, et le Z doit être entre les rails.
- Le coin caché utilise « les 2 angles aigus d'un triangle rectangle sont complémentaires ».
- Les preuves dessinent bien le chapeau sur les 3 lettres (seule la carte de 3.3 a l'erreur).

---

## 4. Ergonomie et lisibilité

| Constat | Marque | Gravité | Correction |
|---|---|---|---|
| Le titre du panneau « SON CODE, C'EST CET ANGLE · JE VOIS… » est petit, gris, en majuscules, avec du jargon (« code », « je vois… ») | vu | moyenne | disparaît avec la roue ; sinon un verbe d'action |
| Sur l'écran de preuve, les lettres F et H se touchent (« F H ») et des noms chevauchent les rails | vu | moyenne | placement des lettres à revoir |
| Dans une ville, jusqu'à 8 étiquettes à la fois (roses, jaunes ✓, violettes barrées, « ? ») | vu | forte (charge mentale) | ne montrer que les tags utiles au prochain croisement, les autres en veille |
| Le « ? » est loin de l'angle, relié par un fil : il faut chercher quel secteur il désigne | vu | moyenne | avec la roue, l'angle visé est celui qu'on tourne : plus d'ambiguïté |
| Le bouton PROLONGER serre le titre à 320 px | vu (passe précédente) | faible | à placer ailleurs |
| La carte du monde sur PC : grand vide, cadres en pointillés | vu | moyenne | voir 2.6 |
| Le joueur ne sait pas ce qui se touche : rien ne bouge, ne brille ou n'invite au doigt sur le plan | vu, hypothèse sur l'effet | forte | ce qui se prend bouge (la poignée de la roue de la 6.3 le faisait, avec la main dessinée) |

---

## 5. Les premières secondes, puis 2 minutes, puis 5 minutes

| Moment | 7.1 (vu) | 6.3 (vu) | Ce qu'il faut |
|---|---|---|---|
| **0 à 30 s** | titre, JOUER, carte à lire, consigne « Touche un aiguillage. Choisis ta route. », puis on regarde rouler | titre, un toucher, on tourne la roue, le rider part et un « 180 » s'écrit | la 6.3 : on joue en 3 secondes |
| **2 min** | 1re ville finie, 1er « ? », panneau de stickers à 1 bouton, clavier avec « 180 − 65 = » déjà écrit | 4 toits, puis le Glitch : la ville ment, et le tag peint sur la roue montre « ce qui manque » | une découverte : « ahhh, la roue fait 180, il manque 50 » |
| **5 min** | 3e ou 4e ville, même enchaînement ; un rider figé déjà couché | fin de la Ligne, les riders tombent sous tes yeux, ton crew te suit | une surprise et un défi qui mélange |

---

## 6. Nouvelles mécaniques proposées (de vraies idées de jeu, pas des points ni des badges)

### 6.1 La roue-rapporteur, et les règles qui **bougent** · priorité 0 · impact maximal sur les 2 objectifs
Au croisement brouillé, on tourne le rail visé autour du rider. Les tags qu'on touche s'envolent et se posent sur la roue. **Chaque règle est un mouvement** :

| Règle | Ce qu'on voit |
|---|---|
| **ligne** (supplémentaires) | l'arc de 130 se pose ; la demi-roue s'éclaire, et le morceau qui reste (50) clignote : c'est le virage |
| **croix** (opposés par le sommet) | l'arc fait un demi-tour autour du sommet et se pose en face |
| **F** (correspondants) | l'arc **glisse** le long du rail coupant jusqu'à l'autre croisement, sans tourner |
| **Z** (alternes-internes) | il glisse, puis fait un demi-tour |
| **triangle** | les 3 arcs volent au même sommet et se collent : ils font une ligne plate (180) |
| **coin** | le quart de roue s'allume |
| **parts** | les 2 arcs se collent bout à bout |

- **Pourquoi c'est mieux** : le joueur ne retient pas une phrase, il **voit** pourquoi la règle est vraie. Choisir une règle = choisir un mouvement. Une règle fausse donne un mouvement qui ne colle pas : par exemple, l'arc glissé par un F mal placé tombe à côté de l'angle, avec un trou orange.
- **Conflit plaisir / apprentissage** : un risque de lenteur. Solution : la 1re fois, l'animation est lente ; ensuite rapide ; quand la règle « brille » (maîtrisée), on peut la sauter.

### 6.2 L'erreur qui se montre · priorité 1
Quand le rider tombe, un ralenti fantôme montre ton rail tourné et le vrai rail, avec l'écart en arc orange : « il te manquait 15 ».
- Si on a confondu correspondants et alternes-internes, les 2 angles clignotent ensemble, et le F et le Z se dessinent l'un après l'autre.
- Le jeu ne dit pas « faux » : il montre ce qui s'est passé.

### 6.3 La preuve-combo · priorité 0 (remplace la remise en ordre)
Pendant la course, chaque virage juste laisse un **graffiti** de ce qui l'a ouvert : « alignés », « // », « triangle ».
- À la fin du quartier, le mur montre ta preuve. Les mots de liaison (Je sais que / Or / Donc) sont déjà peints.
- Toi, tu choisis **quelle donnée** et **quelle propriété** parmi celles de la figure (voir 3.2).

### 6.4 Le pont à construire (la réciproque) · priorité 2
Un rail est cassé, et il faut le faire tourner pour qu'il soit parallèle à l'autre : sinon le pont ne tient pas.
- On tourne jusqu'à ce que les angles correspondants soient égaux : les flèches // apparaissent et le pont se pose.
- Le joueur découvre « angles égaux ⇒ parallèles » en le faisant.

### 6.5 L'étirement · priorité 1 (à LE TOIT)
On attrape le bout du rail visé et on l'étire ou le raccourcit : le nombre ne bouge pas, seule l'ouverture le change.
- Une découverte de 5 secondes, sans aucun mot : « la longueur ne compte pas ».

### 6.6 Le rival qui vise à l'œil · priorité 2
Un rider des Faussaires fait la course à côté de toi.
- Il vise à l'œil : dans les villes qui mentent, il tombe ; dans les villes honnêtes, il est rapide.
- Ça montre, en action, quand l'œil suffit et quand il faut calculer. Ce n'est jamais un classement : c'est une course dans la même ville.

### 6.7 Les Faussaires démasqués par superposition · priorité 2
Pour vérifier un tag violet, on pose son arc sur l'angle calculé : s'il dépasse, le tag ment, et on voit de combien.
- On remplace « vrai ou faux » par une preuve visuelle.

---

## 7. Les priorités de développement

| Priorité | Quoi | Sert | Impact attendu |
|---|---|---|---|
| **0** | Corriger la carte « ÂMN » (chapeau sur les 3 lettres, nom dans l'angle) | maths | petit travail, faute réelle |
| **0** | Repartir du moteur de la 6.3 : la roue, l'arrêt au croisement, le tag peint, le graffiti, les riders qui tombent, la ville qui se redresse | plaisir et maths | le plus fort : rend le geste et la notion inséparables |
| **0** | Y faire entrer les quartiers de la 7.1, chaque règle devenant un mouvement sur la roue (6.1) | maths et plaisir | tout le chapitre, compris par le mouvement |
| **0** | Plus aucune carte à lire avant la 1re course ; un symbole s'apprend en le vivant | plaisir | les 30 premières secondes |
| **0** | Fermer la réussite sans compréhension (3.1) et refaire la preuve (3.2, 6.3) | maths | « réussir » veut enfin dire « avoir compris » |
| **1** | L'erreur qui se montre (6.2) ; des villes honnêtes avant les villes qui mentent, et la ville qui se redresse (3.5) | maths et plaisir | les erreurs deviennent des découvertes |
| **1** | Une fin de ville sans mur de texte (2.5) ; l'étirement (6.5) | plaisir et maths | rythme |
| **2** | La carte en ville de nuit (2.6) ; aigu et obtus sur la roue (3.6) ; le pont à construire (6.4) ; le rival (6.6) ; les Faussaires superposés (6.7) | les 2 | variété, programme complet |
| **3** | Le boss final, l'après-jeu (défis des crews) | plaisir | seulement une fois que la base est bonne |

**Ce que je ne propose pas, exprès** : plus de couleurs, des points, des badges, un score. Le problème vient de la mécanique (des menus à la place du geste), pas de la décoration.

---

## 8. Relecture (2e passe)
- **Vérifié** :
  - chaque constat [vu] correspond à une capture regardée ou à une partie jouée ;
  - chaque constat [code] a été relu dans le fichier :
    - le chapeau dessiné par la fonction `hat` dans les preuves, contre « ÂMN » en texte dans la carte ;
    - aucun `tries` dans les villes ;
    - la réponse donnée après 2 chutes.
- **Trouvé à la relecture** :
  - J'avais d'abord écrit que la 6.3 nommait aigu et obtus à LE TOIT. Vérifié : ces mots sont dans le code mais ne s'affichent jamais. Corrigé.
  - J'avais compté 7 cartes de symboles en plus de la 1re : il y en a 10. J'avais écrit 6 étiquettes à la fois : une capture en montre 8. Corrigé.
  - J'avais écrit « on peut finir tout le jeu au hasard » comme si je l'avais joué : c'est déduit du code, noté [code], pas joué.
- **Reste** :
  - Un essai au vrai doigt sur tablette, et le son.
  - L'avis d'un vrai joueur, et celui de l'adulte sur la 7.1.
  - Le temps de l'animation des règles (6.1), à régler en jouant.

---

## 9. Le plan relu avec l'adulte (14 décembre, nuit)

L'adulte a redonné sa consigne de départ et demandé de vérifier le plan de refonte. Ce qui en sort :

**Ses 2 décisions, ses mots**
- « Je n'ai pas besoin d'un vrai rapporteur ici et de tous les gestes qu'il faut faire pour le mettre en place. Donc pars du principe que la roue est déjà un rapporteur. » → pas de mise en place de rapporteur (centre, 0, double graduation) ; le sujet est clos.
- « La roue était utile et agréable à avoir. Après, elle n'est pas obligée de rester pendant tout le jeu. »

**Une question reportée (pas pour le morceau de 2 minutes)** : la roue compte le **virage** (depuis « tout droit »), les tags disent l'angle **entre 2 rails** (depuis la route d'où l'on vient). À la Ligne, c'est voulu : « 130 + 50 = 180 ». Au F, au Z et au triangle, ce sera un « 180 − » caché en plus (critique de `plan-aiguillages.md`, section 1, que la section 6.1 n'avait pas réglée). À trancher en arrivant à ces quartiers ; la roue pourra s'effacer.

**5 corrections du plan (acceptées : « Oui, vas-y »)**
1. **La roue ne doit pas donner la réponse.** Le morceau qui reste clignote **seulement** au niveau qui montre la règle (Ligne 1, où l'œil vérifie, exception voulue). Ensuite la peinture **sèche** (elle s'efface de la roue après le mouvement), puis la somme ne se calcule plus toute seule : il faut calculer. Après une chute, l'aide revient (piste → presque → réponse).
2. **Le joueur fait lui-même le mouvement des règles** (corrige 6.1) : à partir de la Croix, c'est lui qui fait tourner l'arc autour du sommet, ou le fait glisser le long du rail. Un arc mal posé ne colle pas, et on voit le trou.
3. **L'erreur montre pourquoi, pas seulement de combien** (corrige 6.2) : « tu as recopié le tag : le 130 part de derrière toi » ; « la vue ment : le tag dit 60 ». L'écart orange reste, avec son nombre.
4. **L'étirement a un but de jeu** (corrige 6.5) : le rail d'en face est coupé, il faut tirer la flèche pour l'atteindre ; le nombre ne bouge pas pendant qu'on tire. Plus tard, un piège : un angle qui a l'air plus grand parce que ses rails sont longs.
5. **Ce qui manquait** : aigu, droit, obtus, plat passent en priorité 0 et entrent au Toit (le mot sur la roue, un clac à 90 et à 180) ; le mot « sommet » (carte des 3 lettres corrigée en v7.2) ; **le Glitch reste dans le morceau** (sans lui, l'œil suffit pour tout).
