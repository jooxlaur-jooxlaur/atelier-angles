# MIRAGE — le jeu des angles repensé (Strategy Dashboard v5, Octalysis complet)

10 décembre 2026, nuit (5). Réécrit en entier après le retour de l'adulte sur la v4 (« grave répétitif », « pas l'âme d'un jeu », « on dirait un jeu fait par un prof de math pour un enfant »).
Méthode de Yu-kai Chou, dans l'ordre : **1. Strategy Dashboard** (métriques, joueurs, actions, retours, récompenses) → **2. Brainstorm** (4 phases × 8 Core Drives) → **3. Liste des fonctions notées Power × Ease** → **4. Plan de bataille** → **5. Wireframes**. Rien n'est codé avant que l'adulte ait validé ce document.
La v4 (Angleshot, Bolt, barre de 180) reste dans git ; ce qui en est gardé est dit en section 9.

---

## 0. Pourquoi la v4 lasse (lu avec Yu-kai)

| # | Ce qui cloche | La leçon de Yu-kai |
|---|---|---|
| 1 | Tirer, voir, recommencer. Rien de ce qu'on gagne ne change le tir d'après. | **Boucle d'activité, pas boucle de jeu** : aucune « flèche verte » (booster). Une boucle de jeu = jouer donne l'envie **et le moyen** de mieux jouer. |
| 2 | Une seule bonne façon par niveau. Le « choix » 62 ou 180 − 118 donne le même résultat. | **Poison Picker** (illusion de choix), pas **Plant Picker** (vrai choix qui change le résultat). Le CD3, c'est des **briques à combiner** + le résultat qu'on voit (échecs, Minecraft). |
| 3 | « 4 justes de suite » pour finir un chapitre. | Points **liés au travail** (trimer), pas **à la performance** (briller). Pas de fierté. |
| 4 | Même arène, même caméra, même figure à 2 droites. | CD7 absent : rien d'imprévu, rien à découvrir. |
| 5 | « Aide Bolt à régler les portes ». | CD1 **petit et faux** : rien ne compte, personne n'a besoin de toi. |
| 6 | Bolt est un robot écrit d'avance. Personne ne voit ce que tu fais. | CD5 absent : pas d'autres vrais joueurs, pas de lien. |
| 7 | Rien à perdre, rien de rare, rien qui presse. | CD6 et CD8 absents. Le joueur qui **aime se défier** n'a rien. |
| 8 | Le verbe du jeu = taper un nombre. | Dans ses jeux, le verbe est **physique et expressif** : conduire, construire, viser, déjouer. Le calcul doit être **l'arme**, pas le but. |
| 9 | 4g : rien ne dit que les rails sont parallèles. | Le joueur ne peut pas raisonner → il devine → il se sent bête (anti-CD2). **Ce qui est donné doit toujours se voir et se dire.** |
| 10 | Un seul angle par figure, jamais de rédaction. | Le but de l'adulte (le contrôle : « On sait que… Donc… », plusieurs angles) n'est pas dans le jeu. |

**En une phrase** : la v4 est une suite d'exercices déguisés. Un jeu donne un **but qui compte** (CD1), des **outils qu'on combine à sa façon** (CD3), une **raison de revenir** qui grandit (boosters, CD4), et des **défis qu'on choisit** (CD6, CD8, à la carte).

---

## 1. Le joueur (l'avatar à qui on parle)

### 1.1 Ce qu'on sait
- 5e, 12-13 ans. Ne fait pas ses leçons. Peu motivé par l'école.
- Joue à Rocket League, Minecraft, Roblox, Fortnite. Aime le sport.
- Suivi par une AESH, sur tablette (Android, iPad au collège).

### 1.2 Ce qu'on suppose (à vérifier avec l'adulte : section 11)
Ce que ses jeux lui donnent, lu avec Octalysis :

| Jeu | Ce qui l'accroche (hypothèse) | Core Drives |
|---|---|---|
| Rocket League | Le **geste technique** qu'on maîtrise (aérien, flip), les **rangs** (Bronze → Champion), le **replay** du but | CD2, CD3, CD8 (perdre son rang) |
| Minecraft | **Construire ce qu'on veut**, son monde à soi, le mode créatif | CD3, CD4 |
| Roblox | **Des milliers de mondes**, les **potes**, les maps des autres | CD7, CD5, CD3 |
| Fortnite | **Construire en combat**, les **skins**, les saisons, le classement, les **codes de maps créatives** | CD2, CD3, CD4, CD6, CD5 |
| Sport | L'équipe, gagner ensemble, le match qui compte | CD5, CD1, CD2 |

- **Dominants probables** : CD3 (créer, combiner, s'exprimer), CD2 (maîtrise, rang), CD5 (les potes).
- **Récessif possible** : CD1 (« je sers à quelque chose »). Un élève qui a décroché croit souvent qu'il **n'est pas fait pour ça** : le CD1 qui le touche = **« tu vois ce que les autres ne voient pas »**.
- **Anti-Core Drives** (ce qui le fait partir) :
  - « C'est un truc de l'école » → le look, les mots, le rythme d'un exercice.
  - « Je suis nul en maths » → la moindre erreur sans explication, un écran où il ne sait pas quoi faire (4 secondes).
  - Lire → plus de 6 mots à la fois, une consigne écrite au lieu d'un geste montré.
  - Refaire la même chose → toujours la même figure, le même endroit.

### 1.3 Les 2 joueurs
- **L'élève** (joueur principal).
- **L'adulte** (joueur de soutien, comme Tails à côté de Sonic, GT #114) : il ne joue pas à sa place ; il a un petit rôle à lui (section 5, CD5) et un carnet qui lui dit ce qui est **vraiment** compris.

---

## 2. Les métriques (classées : on n'en optimise qu'une)

1. **Prêt pour le contrôle** : seul, sans aide, il trouve **tous les angles** d'une figure du type contrôle (3 à 5 angles) **et** rédige « On sait que… / le lien / Donc… » pour l'un d'eux. Mesuré par le **boss final** (un contrôle blanc dans le jeu), tenté quand il le décide.
2. **Il revient de lui-même** : séances qu'il lance sans qu'on le lui demande (ou qu'il réclame).
3. **Aucune réussite au hasard** (règle de l'adulte) : un pouvoir n'est « maîtrisé » qu'après des réussites sans aide, sur des figures où deviner ne marche pas (figures qui mentent, section 3).
4. **Flow** : jamais 4 secondes sans savoir quoi faire ; jamais plus de 3 échecs de suite sans que le jeu change quelque chose.

Garde-fou (conséquence non voulue) : la métrique 2 ne doit **jamais** être achetée par du Black Hat obligatoire (peur de perdre, chrono imposé). Le Black Hat existe, **au choix** (section 6).

---

## 3. L'idée : MIRAGE

> **Les plans mentent. Toi, tu prouves.**

- Le **Mirage** est un ennemi qui tord le monde : ses dessins **mentent**. Des rails qui ont l'air parallèles ne le sont pas. Un angle qui a l'air de 90° en fait 84.
- Tout le monde se fait avoir, parce que tout le monde **regarde**. Le joueur, lui, a un pouvoir rare : il **déduit**. Ce qu'il prouve devient **vrai** dans le monde : le pont tient, la porte s'ouvre, le tir passe.
- C'est **exactement** la règle du contrôle : « on ne se fie jamais au dessin, on prouve avec ce qu'on sait ». Le pire défaut de l'élève (deviner à l'œil) devient **l'arme de l'ennemi**. Sa compétence (raisonner) devient **son super-pouvoir**.
- Les figures « pas à l'échelle » (décidé le 10 décembre) ne sont plus une contrainte d'école : c'est **l'effet Mirage** (la figure ondule, se tord : l'œil ne sert à rien, il faut prouver).

### 3.1 Le cœur du jeu : des pouvoirs qu'on combine (CD3)
Une mission = une figure du monde (une route, des rails, une grue, un terrain). Certains angles sont **connus** (lumineux). D'autres sont **cachés** (« ? »). Il y en a **plusieurs** (comme au contrôle).
Le joueur a des **pouvoirs**. Chaque pouvoir = une règle du cours, en geste :

| Pouvoir | Geste | Règle du cours | Débloqué dans |
|---|---|---|---|
| **Demi-tour** | faire tourner l'angle autour du croisement | opposés par le sommet → même mesure | Prologue (le Stade) |
| **Ligne droite** | poser l'angle sur la ligne : un demi-cercle de 180 | angle plat, adjacents, supplémentaires → 180 − | le Port |
| **Équerre** | poser l'angle dans le coin carré | angle droit codé, complémentaires → 90 − | le Chantier |
| **Glisse** | faire glisser l'angle le long de la sécante | correspondants → même mesure, **si** parallèles | les Rails |
| **Zigzag** | faire passer l'angle en Z | alternes-internes → même mesure, **si** parallèles | les Toits |
| **Moitié** | couper l'angle en 2 | bissectrice | le Miroir |
| **Triangle** | les 3 angles se posent bout à bout sur une ligne : 180 | somme des angles d'un triangle | le Canyon |
| **Démasquer** | comparer 2 angles en Z ou en F | égaux → parallèles ; différents → **pas** parallèles ; 179 ≠ 180 → pas alignés ; 2 perpendiculaires → parallèles | le Labo du Mirage |

- **Un pouvoir appris sert partout ensuite** (demande de l'adulte). Une figure des Toits se résout avec Zigzag **et** avec Demi-tour, Ligne droite… Le générateur ne fabrique que des figures faisables avec les pouvoirs que le joueur **a**.
- **Plusieurs chemins** pour chaque « ? » (vrai choix, Plant Picker) : 2 coups (Demi-tour puis Glisse) ou 3 coups (Ligne droite, Zigzag, Ligne droite). Le chemin court rapporte la médaille ; le chemin long marche aussi. Comme **Euclidea** (le jeu de géométrie à étoiles : chaque problème a son record de coups) et **DragonBox Elements** (des preuves d'Euclide en jeu, pour des enfants de 9 à 12 ans).
- Le **nombre** se calcule (la calculette est toujours là, section 3.3). Le **pouvoir** dit la relation ; le joueur la choisit. Un pouvoir qui ne marche pas là dit **pourquoi** (« Rien ne dit que ces rails sont parallèles. Le Mirage aimerait bien. »).
- **Combos** : un pouvoir maîtrisé peut s'enchaîner avec un autre en un seul geste (Demi-tour + Glisse = « Glisse retournée »). Moins de coups → médailles, rangs. C'est la flèche verte de la boucle (section 5).

### 3.2 La preuve s'écrit toute seule… puis c'est lui qui l'écrit (le contrôle)
- Chaque coup écrit sa ligne, comme le prof : « On sait que ^AOB^ = 62°. ^AOB^ et ^COD^ sont opposés par le sommet. Donc ^COD^ = 62°. »
- En fin de mission, le **replay** rejoue les coups **avec leurs lignes** (le replay de Rocket League, en preuve).
- Puis, par étapes (l'aide s'efface, Renkl) :
  1. il remet les lignes dans l'ordre (On sait que / le lien / Donc) ;
  2. il choisit le lien (le mot) ;
  3. il complète la phrase à trou (GT #5) ;
  4. au boss : il écrit la preuve d'un angle, seul.
- **OBJECTION !** (missions du Labo, et boss) : le Mirage montre **sa** preuve. Elle a l'air juste. Elle contient une erreur (exemples faux, McLaren). Le joueur touche la ligne fausse et dit pourquoi. Ce qu'on fait avec Bolt dans la v4 (juger une erreur), mais avec un enjeu : démasquer l'ennemi.
- Les **noms d'angles** (^AOB^) arrivent peu à peu : couleurs d'abord, puis lettres (du concret à l'abstrait, Fyfe 2014). Au boss final : que des lettres, comme au contrôle.

### 3.3 Corrections immédiates demandées par l'adulte
- **Calculette** : un bouton toujours là (icône dessinée). Touches 0-9, + − × ÷ ( ), et **180** et **90** en gros. Elle montre le calcul et le résultat ; on **glisse le résultat** dans le « ? ». Elle ne connaît pas la figure : elle calcule, elle ne répond pas. (Cachée en mode Hardcore, au choix.)
- **« Même mesure, ou 180 − ? »** (pas compris) : supprimé. On ne choisit plus une « sorte » abstraite : on **fait le geste** sur la figure (on prend l'angle connu, on l'emmène au « ? »). Le jeu montre la relation **là où elle est**.
- **Barre 180 | 80 | 100** (il manquait des éléments) : remplacée par le **demi-cercle sur la ligne** elle-même. La ligne droite s'allume, un demi-rapporteur de 180 s'y pose ; la part connue se remplit en orange (80), le reste en rose (?). Dessous, en 2 lignes, chaque nombre de la couleur de sa part : « 80 + ? = 180 » puis « ? = 180 − 80 = 100 ». Voix : « La ligne droite fait 180. 80 sont pris. Il reste 100. » L'explication est **sur la figure**, pas à côté.
- **Comment savoir que c'est parallèle ?** Chaque mission a sa carte **« On sait »** en haut (les données, comme l'énoncé du contrôle : « (d) // (d') », « ^AOB^ = 113° »). Les flèches sur les rails = le signe des parallèles, **appris par un geste** aux Rails : on essaie de faire glisser sur des rails sans flèches → refusé (« Rien ne le dit ») → la carte « On sait » arrive, les flèches s'allument, la glisse marche. Ce qui n'est pas dans « On sait » n'est **jamais** vrai, même si ça en a l'air (Mirage).

---

## 4. Les actions voulues, dans l'ordre (chacune finit sur une victoire)

| Phase | # | Action | La victoire (win-state) |
|---|---|---|---|
| Découverte | 1 | Voir la bande-annonce de 20 s (l'adulte la lance), toucher JOUER | Le Mirage tord le Stade ; « Toi, tu as vu le piège. » |
| Premiers pas | 2 | Choisir son pseudo et sa couleur (10 s) | Son nom sur le maillot, son véhicule |
| | 3 | 1er « ? » en moins de 30 s : Demi-tour (geste montré, pas lu) | Le tir passe, replay au ralenti |
| | 4 | 1er piège du Mirage : un angle « à l'œil » faux | « Il t'a eu ? Non : tu as prouvé. » La figure se « dé-tord » |
| | 5 | 1re figure à 2 « ? », 2 chemins possibles | 1re médaille, le **Stade** est libéré (1re grande victoire, moins de 5 min) |
| Tous les jours | 6 | Choisir son quartier sur la carte (ordre libre) | Un nouveau monde, un nouveau pouvoir |
| | 7 | Missions à plusieurs « ? », figures qui mélangent ses pouvoirs | Chaque « ? » prouvé = une pièce du monde qui se répare (le pont, la grue…) |
| | 8 | Remettre la preuve en ordre, puis l'écrire | La ligne s'allume, « preuve propre » = médaille |
| | 9 | Choisir 2 gadgets avant une mission | Un chemin plus court, une médaille plus haute |
| | 10 | Boss du quartier, quand il veut | **Couronnement** (5 à 10 s, tout s'efface, son trophée au QG) |
| | 11 | Défi du jour (1 par jour) | Une récompense rare |
| Fin de jeu | 12 | Mode **Classé** (au choix) | Monter de division |
| | 13 | Mode **Créatif** : construire sa map, la partager par un code | Un pote la joue ; « 4 coups ! Tu fais mieux ? » |
| | 14 | **La Tour du Mirage** = le contrôle blanc | Réussi seul : couronnement, « Prêt pour le vrai » |
| | 15 | Le vrai contrôle | (en vrai) — l'adulte note dans le carnet, le jeu fête |

---

## 5. Retours et récompenses (avec la boucle de jeu)

### 5.1 La boucle (les flèches vertes = ce qui fait mieux jouer)
```
 Mission ──► coups (pouvoirs combinés) ──► « ? » prouvés ──► le monde se répare (payoff : tir, pont, train…)
    ▲                                              │
    │                                              ▼
 gadgets choisis ◄── Éclats ◄── médailles ◄── preuve propre, peu de coups
    ▲                                              │
    └── COMBOS ◄── pouvoirs maîtrisés (sans aide) ◄┘   (flèche verte : maîtriser = jouer mieux)
```
- **Maîtrise d'un pouvoir** (3 niveaux, gagnés **sans aide** : la règle « pas de hasard ») :
  1. Appris (il sait le faire).
  2. Sûr : la ligne de preuve s'écrit toute seule pour ce pouvoir (**automatisation en récompense**, GT #108 ; il garde son attention pour le nouveau).
  3. Expert : le pouvoir peut faire des **combos** (moins de coups).
  Au boss final, l'automatisation s'éteint (comme au contrôle).
- **Médailles** par mission (comme Trackmania) : Bronze = trouvé ; Argent = sans aide ; Or = record de coups ; **Auteur** = mieux que le record du jeu (secret, Easter egg). Points **de performance**, jamais de travail.

### 5.2 Retours (feedback) : chacun déclenche une action, sinon on l'enlève
- Le geste : la pièce suit le doigt, s'aimante, « clac » sonore.
- Le « ? » prouvé : flash, son, le morceau du monde se répare (pas un simple ✓).
- Un coup qui ne marche pas : la figure **refuse** (petit rebond) et dit pourquoi en 6 mots ; jamais « faux ».
- La carte du monde : les quartiers libérés s'allument ; ceux du Mirage sont violets et ondulent.
- La barre du boss : combien de « ? » il reste.
- Le replay : les coups + leurs lignes de preuve.
- Le carnet de l'adulte (section 7).

### 5.3 Récompenses (Status, Access, Power, Stuff — du plus durable au moins durable)
| Type | Ce qu'il gagne | Pourquoi ça compte pour **lui** |
|---|---|---|
| **Status** | Rang (Classé), médailles Or et Auteur, titres rares (« Celui qui a vu le Mirage ») | Comme son rang Rocket League : ça se montre |
| **Access** | Nouveaux **façons de jouer**, pas juste des niveaux : Classé, Créatif, Duel, quartiers secrets | Un palier ouvre un **nouveau jeu** (GT #19), pas un chapitre de plus |
| **Power** | **Combos**, **gadgets** (voir dessous), automatisation des pouvoirs sûrs | Ça change sa stratégie : c'est la flèche verte |
| **Stuff** | Skins du véhicule et du perso, décor du **QG**, trophées de boss | Son monde à lui (CD4), comme un skin Fortnite |

**Gadgets** (on en prend 2 avant une mission ; on en gagne en jouant ; aucun ne donne une réponse) :
- **Drone** : montre **quel pouvoir** marche pour un « ? » (pas le nombre).
- **Écho** : refait le même pouvoir sur un 2e angle d'un coup.
- **Bouclier** : une erreur ne casse pas la série (Classé).
- **Chrono gelé** : +20 s (missions chronométrées).
- **Loupe** : zoom sur un croisement serré.

---

## 6. Les modes (le Black Hat est au choix)

| Mode | Pour qui | Ce qu'on peut perdre |
|---|---|---|
| **Histoire** (par défaut) | tout le monde | rien. L'aide s'adapte (v4 gardée : raison d'abord, geste montré ; une réussite aidée ne compte pas pour la maîtrise) |
| **Défi** (médailles) | celui qui veut l'Or | rien, sauf la médaille. Record de coups, sans aide |
| **Classé** | celui qui aime se mesurer (débloqué après 2 quartiers) | sa **division** (Bronze I → Argent → Or → Platine → Diamant → Mirage). Gagner = monter, perdre = descendre. **Palier sécurisé** : arrivé à Or, on ne redescend plus sous Or (Bootleg Quest, GT #107) |
| **Hardcore** (interrupteur) | les durs | pas de calculette, pas d'aide, une seule vie par mission. Médaille noire |
| **Chrono** (missions d'alarme) | celui qui aime la pression | la mission (on la retente) : « l'alarme sonne dans 60 s » |

Règle n° 2 tenue partout : même en Classé, une défaite montre **pourquoi** et propose **Revanche**. Jamais « nul », jamais d'étoiles vides.

---

## 7. Le social (CD5) : de vrais autres

1. **Codes de map** (comme les codes Fortnite Créatif) : en mode Créatif, il construit sa figure-piège ; le jeu vérifie qu'elle se prouve (et qu'on ne peut pas la deviner) ; il obtient un **code** (une vingtaine de caractères, ou un lien). Un pote tape le code et la joue. En retour, le pote obtient un code de résultat (« 4 coups, Or »). **Rien ne part sur internet** : le code contient la figure, c'est tout.
2. **Duel** (même tablette, 2 joueurs : un pote, un frère, l'adulte) : une grande figure, chacun son tour **un coup**. Celui qui prouve un « ? » le prend. Il faut choisir : prendre un « ? » maintenant ou préparer le suivant (vraie stratégie, comme un jeu de plateau).
3. **Duo** (élève + adulte) : l'adulte est **l'Informateur** : il tient les données (carte « On sait ») et 1 jeton d'aide ; l'élève joue. L'adulte a un vrai rôle, l'élève garde la main (GT #114).
4. **Le Mirage parle** : un vrai méchant, avec de l'humour (« Tu crois vraiment que ces rails sont parallèles ? ») — pas un compagnon gentil de plus.
5. **Bolt** reste comme **drone de l'équipe** (compagnon, GT #135) : il porte les gadgets, réagit, fête. Il n'est plus « celui qu'on aide ».

---

## 8. Le monde : une carte ouverte, des quartiers très différents

Chaque quartier = **un monde, un pouvoir, un payoff** (ce qui se passe quand c'est prouvé). Ordre **libre** après le Prologue (comme Mega Man : on choisit son boss), sauf le Labo (il faut Glisse et Zigzag).

| Quartier | Monde (modèles CC0) | Pouvoir | Payoff |
|---|---|---|---|
| **Prologue : le Stade** | l'arène de la v4 | Demi-tour, lire un angle | le tir au but, replay |
| **Le Port** | ville, quais, grues (KayKit City) | Ligne droite | la grue pose le conteneur, le pont se lève |
| **Le Chantier** | blocs façon Minecraft | Équerre | l'immeuble monte étage par étage |
| **Les Rails** | trains, aiguillages | Glisse (+ parallèles) | le train passe tous les aiguillages en rush |
| **Les Toits** | toits la nuit, tyroliennes | Zigzag | la tyrolienne en Z, la course sur les toits |
| **Le Miroir** | salle de lasers | Moitié (bissectrice) | le laser se coupe en 2 et ouvre la porte |
| **Le Labo du Mirage** | le repaire, violet, qui ondule | Démasquer, OBJECTION | les illusions éclatent |
| **La Tour du Mirage** | tout reprend | **boss final = contrôle blanc** | couronnement, « Prêt pour le vrai » |
| **QG** (à lui) | garage + salle des trophées | — | ses skins, ses trophées, ses maps |

- Chaque quartier a son **boss** : une grande figure (4 à 6 « ? »), le Mirage qui triche, choisi quand le joueur veut, sans perte, retentable, et un **couronnement**.
- **Défi du jour** : une mission spéciale par jour, dans un quartier tiré au sort (CD6, CD7 ; jamais de hasard dans la réponse).
- **Somme des angles du triangle = 180°** : vue en classe (l'adulte, 10 décembre, nuit). Pouvoir **Triangle** (les 3 angles se mettent bout à bout sur une ligne droite : 180), quartier **le Canyon** (3 falaises, 3 ponts), payoff : le pont en triangle tient. Il sert aussi en ceinture noire.

---

## 9. Ce qu'on garde de la v4
- Le moteur 3D (three.js, modèles CC0), l'arène (devient le Stade du Prologue), le tir et le replay.
- Les gestes : Demi-tour, Glisse, Ligne droite (ils deviennent des pouvoirs parmi d'autres).
- L'aide qui suit l'élève (raison d'abord, geste montré ; une réussite aidée ne compte pas pour la maîtrise).
- Les tests « aucune réussite au hasard » (stratégies bêtes qui ne finissent jamais).
- Bolt (rôle changé : drone de l'équipe).
- Les bulles de 6 mots, la voix.

Ce qu'on jette : la sorte tirée à pile ou face, « Même mesure ou 180 − ? », la barre de 180 abstraite, « 4 justes de suite », les niveaux à 1 seul angle, Bolt qu'on aide.

---

## 10. Brainstorm : 4 phases × 8 Core Drives (les meilleures idées en gras)

| CD | Découverte | Premiers pas | Tous les jours | Fin de jeu |
|---|---|---|---|---|
| **1 Sens** | **« Les plans mentent. Toi, tu prouves. »** ; titre et look de jeu, pas d'école | **« Toi, tu as vu le piège »** (chance du débutant) | chaque quartier libéré du Mirage ; le monde se répare | **la Tour = le vrai contrôle** ; « prêt pour le vrai » |
| **2 Accomplissement** | bande-annonce : un tir en replay | 1re grande victoire en moins de 5 min ; Desert Oasis (une seule chose qui brille) | **médailles Bronze/Argent/Or/Auteur** ; maîtrise des pouvoirs (3 niveaux) | **rangs Classé** ; titres rares |
| **3 Créativité** | « choisis ton style » (véhicule, couleur) | 2 chemins dès la 3e figure | **pouvoirs combinés, plusieurs chemins** ; gadgets choisis ; ordre des quartiers libre ; **combos** | **mode Créatif + codes** ; record Auteur |
| **4 Possession** | pseudo, couleur | son véhicule, Bolt à ses couleurs | **QG**, skins gagnés par la performance ; collection de trophées | ses maps ; sa salle des trophées complète |
| **5 Social** | l'adulte lance la bande-annonce comme un jeu | le Mirage qui parle (rival) | **Duel** et **Duo** sur la même tablette | **codes de map** entre potes ; défier un pote sur sa map |
| **6 Rareté** | quartiers violets fermés (on voit qu'il y a une suite) | — | **défi du jour** (1 par jour) ; gadgets rares | skins de division ; médaille Auteur |
| **7 Surprise** | le Mirage tord le Stade sans prévenir | le 1er piège | figures jamais pareilles ; **coffre après un boss** (skin ou gadget) ; quartier secret | événement « le Mirage attaque » (une mission spéciale) |
| **8 Perte** (au choix) | — | — (jamais au début) | **Chrono**, Hardcore (interrupteurs) | **Classé** avec palier sécurisé ; série de victoires |

---

## 11. Liste des fonctions, notées Power × Ease (1 à 5)

| Fonction | Power | Ease | P×E | Lot |
|---|---|---|---|---|
| Moteur de figures : lignes, croisements, parallèles données, angles droits codés, plusieurs « ? », chemins et record de coups calculés | 5 | 3 | 15 | L1 |
| Pouvoirs en gestes + refus expliqués | 5 | 3 | 15 | L1 |
| Carte « On sait » (les données toujours visibles) | 5 | 5 | 25 | L1 |
| Calculette (180, 90, glisser le résultat) | 4 | 5 | 20 | L1 |
| Demi-cercle de 180 sur la ligne (remplace la barre) | 4 | 4 | 16 | L1 |
| Preuve qui s'écrit à chaque coup + replay avec les lignes | 5 | 4 | 20 | L2 |
| Prologue (Stade, 5 min, 1re grande victoire) | 5 | 3 | 15 | L2 |
| Le Mirage (figure qui ondule, piège à l'œil, répliques) | 5 | 3 | 15 | L2 |
| Carte du monde + 2 quartiers (Port, Rails) | 5 | 2 | 10 | L3 |
| Médailles + maîtrise des pouvoirs | 4 | 4 | 16 | L3 |
| Remettre la preuve en ordre / phrase à trou / écrire | 5 | 3 | 15 | L4 |
| OBJECTION (trouver l'erreur du Mirage) | 4 | 4 | 16 | L4 |
| Boss de quartier + couronnement | 4 | 3 | 12 | L5 |
| Autres quartiers (Chantier, Toits, Miroir, Labo) | 4 | 2 | 8 | L5 |
| Tour du Mirage = contrôle blanc | 5 | 3 | 15 | L6 |
| Gadgets + combos | 4 | 3 | 12 | L6 |
| Classé, Hardcore, Chrono | 3 | 4 | 12 | L7 |
| Duel, Duo | 4 | 3 | 12 | L7 |
| Créatif + codes de map | 5 | 2 | 10 | L8 |
| QG, skins, coffre | 3 | 3 | 9 | L8 |
| Sons (bruitages faits par le code, CC0) et musique CC0 | 4 | 3 | 12 | L2 |
| Carnet de l'adulte (rien ne part de la tablette) | 4 | 4 | 16 | L3 |

---

## 12. Plan de bataille (l'ordre de construction pour la boucle autonome)

Chaque lot : coder → tests (dont « aucune réussite au hasard ») → captures regardées à 414, 320, 896 couché → regard d'élève dys/TDAH → publier sur la branche → noter dans ce fichier.

| Lot | Ce qu'on construit | Ce qu'un test vérifie |
|---|---|---|
| **L1** | Le moteur de figures (calculs purs) + pouvoirs + refus + carte « On sait » + calculette + demi-cercle 180 | chaque « ? » se prouve avec les pouvoirs du joueur ; record de coups juste ; aucune figure devinable à l'œil ; 1000 figures tirées refaites |
| **L2** | Prologue jouable (Stade) : Mirage, preuve écrite, replay, sons | 1re grande victoire en moins de 5 min ; jamais 4 s sans quoi faire ; 6 mots par bulle |
| **L3** | Carte du monde, Port, Rails, médailles, maîtrise, carnet de l'adulte | ordre libre ; un pouvoir appris marche partout ; carnet exact |
| — | **Essai avec l'élève (1)** : l'adulte le regarde jouer 15 min, note où il sourit, où il lâche | — |
| **L4** | Rédaction (ordre, lien, phrase à trou, écrire) + OBJECTION | chaque ligne refaite comme le prof (On sait que / le lien / Donc) |
| **L5** | Boss de quartier, couronnement, autres quartiers | boss retentable, aucune perte définitive |
| **L6** | Tour du Mirage (contrôle blanc), gadgets, combos | le contrôle blanc ressemble au vrai (type d'exercices du prof) |
| — | **Essai avec l'élève (2)** | — |
| **L7** | Classé, Hardcore, Chrono, Duel, Duo | palier sécurisé ; défaite = pourquoi + revanche |
| **L8** | Créatif + codes, QG, skins, coffre | un code rejoue la même figure ; une map impossible ou devinable est refusée |

Ce que je ne peux pas faire seul : **voir l'élève jouer**. Les tests disent si c'est juste ; seul l'élève dit si c'est fun. D'où les 2 essais.

---

## 13. Wireframes (les écrans, une action principale chacun)
- **Mission** : la figure au centre (en 3D, caméra fixe un peu inclinée) ; en haut la carte **« On sait »** (repliable) ; en bas les **pouvoirs** (icônes, 3 à 5) ; à droite la **calculette** ; le Mirage en petit, qui parle en 6 mots.
- **Coup** : on touche un angle connu, on le traîne vers le « ? » ; le pouvoir qui marche s'allume pendant le geste ; lâché, l'animation du pouvoir, puis la calculette s'ouvre si un calcul est à faire.
- **Fin de mission** : le payoff (le monde se répare), la médaille, le replay avec les lignes de preuve, « Mission suivante » / « Refaire pour l'Or ».
- **Carte** : quartiers en 3D vus de haut ; les libres brillent, ceux du Mirage ondulent en violet ; le QG au milieu.
- **Rédaction** : 3 cases (On sait que / *le lien* / Donc), les lignes à ranger en dessous, une à la fois.

---

## 14. Sources
- Yu-kai Chou, *Actionable Gamification* et ses cours (notes de l'adulte, pas dans le dépôt) : Strategy Dashboard, 4 phases, Plant Picker / Poison Picker (GT #11 / #89), boosters et boucle de jeu, Boss Fight (GT #14), Milestone Unlock (GT #19), Bootleg Quest (GT #107), Automation Booster (GT #108), Mode 2 joueurs (GT #114), Pet Companion (GT #135), High Five / Crowning (GT #17 / #18), Blank Fill (GT #5), points de performance contre points de travail, paradoxe du CD1.
- Euclidea (énigmes de géométrie, record de coups), DragonBox Elements (preuves en jeu pour les 9-12 ans), Trackmania (médailles, Auteur), Rocket League (rangs, replay), Fortnite Créatif (codes de map).
- Recherche déjà citée (conception.md) : Aleven & Koedinger 2002 (choisir la raison), Renkl / Salden (aide qui s'efface), McLaren (exemples faux), Fyfe 2014 (du concret à l'abstrait), Rohrer 2014 (mélanger les sortes).

---

## 15. Calé sur ce que la classe utilise (10 décembre, nuit : réponse de l'adulte)
Pas de sujet de contrôle. Deux sources à la place (rien n'est recopié dans le dépôt : on n'écrit que les **types** de questions) :

**A. Les exercices en ligne du manuel** (Mission Indigo 5e, chapitre 9, `ressources.hachette-education.com/26mi5/7956609_mi5_ei-0034.html`) : 3 ceintures.
| Ceinture | Types de questions | Dans MIRAGE |
|---|---|---|
| Jaune | nommer le couple de 2 angles coloriés (adjacents / supplémentaires / opposés / alternes-internes / correspondants, **plusieurs réponses possibles**) ; cocher toutes les paires d'un type sur une figure ; points alignés ou non ; la droite rouge est-elle la bissectrice ? ; mesure d'un angle avec 2 parallèles ; parallèles / pas parallèles / **on ne peut pas savoir** | mode **Scan** (section 16) ; pouvoirs ; Démasquer |
| Verte | compléter 8 phrases sur une même figure ; 3 droites concourantes : cocher les bissectrices exactes ; **4 angles à trouver** sur une figure avec parallèles | missions à plusieurs « ? » ; Miroir (3 droites concourantes) |
| Noire | les mêmes, plus durs ; prouver parallèles ou pas, avec rédaction ; 3 droites concourantes, trouver un angle en plusieurs étapes | boss ; Tour du Mirage |
- **Le boss final reprend les 3 ceintures** : la Tour du Mirage a 3 étages (jaune, verte, noire). Un étage réussi = la ceinture du jeu. Même mot que le manuel : ce qu'il gagne dans le jeu se dit en classe.
- La ceinture noire utilise la somme des angles du triangle (180°) : **vue en classe** (l'adulte l'a confirmé). Pouvoir Triangle, quartier le Canyon (section 8).

**B. Le diaporama du prof « mémorisation des couples »** (16 figures, montrées en classe) : à chaque figure, 2 angles coloriés, on dit leur nom. Ce qu'il apprend à **voir** :
- 2 droites qui se croisent : opposés par le sommet ; collés sur une ligne : adjacents **et** supplémentaires.
- 3 droites par un même point : des angles au même sommet qui **ne sont pas** adjacents (un trait entre eux).
- 3 droites qui forment un triangle (**pas de parallèles**) : alternes-internes et correspondants existent quand même (ce sont des **positions** ; l'égalité vient seulement avec des parallèles).
- **La sécante change** selon le couple : la droite qui passe par les 2 sommets coloriés est la sécante, les 2 autres sont « les droites » (une même droite joue 2 rôles, le point difficile du cours).
Dans MIRAGE : ce sont exactement les figures du mode **Scan** (16 types tirés de ces 4 familles, jamais les mêmes nombres ni les mêmes positions), et le Drone montre la sécante en surbrillance quand l'aide est active.

## 16. La surprise : le mode **Scan** (le réflexe, façon jeu de rythme)
Le diaporama du prof sert à **mémoriser par la vitesse**. Un jeu sait faire ça mieux que des diapos : Fruit Ninja, Beat Saber, Guitar Hero.
- Une figure arrive, 2 angles s'allument. Il **glisse** vers le bon nom (gauche, droite, haut, bas : 4 noms à l'écran). « Adjacents **et** supplémentaires » = un glissé en diagonale (combo à 2 noms).
- **Combo** : chaque bonne réponse accélère le tempo et monte le multiplicateur (x2, x3, x4), la musique monte avec. Une erreur casse le combo, montre **pourquoi** en 1 seconde (la sécante s'allume, « pas entre les droites »), et le tempo redescend. Rien d'autre n'est perdu.
- Figures qui **tournent, se retournent, se déforment** (le Mirage) : on apprend à reconnaître une position, pas un dessin.
- « **Aucun nom** » existe (2 angles au même sommet mais pas collés ; 2 angles sans sécante commune) : on ne peut pas répondre au hasard sans perdre son combo.
- Modes : **Entraînement** (lent, sans chrono), **Run** (90 s, meilleur score, son record), **Survie** (Hardcore : 3 erreurs, fin).
- Pourquoi ça sert le contrôle : nommer le couple est la 1re ligne de chaque rédaction (« … et … sont alternes-internes »). Le Scan rend ce nom **automatique**, comme un enchaînement de touches dans Rocket League.
- Il se débloque au Prologue (nom par nom : chaque pouvoir appris ajoute son nom au Scan) et sert d'**échauffement** du Défi du jour.

D'autres surprises gardées secrètes jusqu'au moment où il les trouve (CD7, Easter eggs) : le record Auteur ; le quartier caché sous le Stade ; le Mirage qui, au boss final, **joue contre lui en Duel** avec ses propres coups.

## 17. Décisions prises par défaut (l'adulte peut les changer à tout moment)
- Concept : **MIRAGE**.
- Son profil (pas encore dit) : on couvre les 3 envies dans l'ordre du plan (défi : médailles et Scan d'abord ; créer : Créatif en L8 ; potes : Duel sur la même tablette en L7, codes en L8).
- Social : **même tablette** d'abord (Duel, Duo), **codes de map** ensuite (rien ne part sur internet).
- Contrôle : calé sur le manuel (3 ceintures) et le diaporama du prof (section 15).
- Où il joue : fichier unique hors ligne, **publié sur GitHub Pages** (accord de l'adulte, 10 décembre, nuit) : `…/atelier-angles/jeu/` ; à chaque lot jouable, `bash source/jeu/publier.sh`, commit, push sur la branche **et** sur `main`.

## 17 bis. Réponses de l'adulte (11 décembre)
- **Revoir les étapes d'Octalysis 2 ou 3 fois avant de coder** (surtout le Dashboard) : les premières idées ne sont pas forcément les bonnes. Chaque passe = relire les notes de Yu-kai, chercher ailleurs (recherche, jeux connus), critiquer la passe d'avant (« idée juste cool » à jeter, être génial à quelques endroits plutôt que moyen partout, discipline 2-3-3, anti-Core Drives, boucle principale surchargée), réécrire ce fichier. Les passes sont notées dans `journal-boucle.md`.
- **Le testeur, c'est l'adulte** (un joueur), pas l'élève : l'adulte valide le jeu, puis le montre à l'élève. Les « essais avec l'élève » du plan deviennent des **essais de l'adulte**.
- Son profil de joueur : inconnu (l'adulte n'habite pas chez lui). Il a des copains et des parents : le Duel sur la même tablette et les codes de map ont du sens.
- Pas de sujet de contrôle : le manuel (3 ceintures) et le diaporama du prof (section 15). Somme du triangle vue en classe.
- Le jeu est publié sur GitHub Pages (`…/atelier-angles/jeu/`).
- But de la boucle : un jeu **achevé et fonctionnel**.

## 18. Règles de la boucle autonome
- **Avant tout code : les passes 2 et 3 du design** (section 17 bis). Le plan de bataille (section 12) peut changer après elles.
- À chaque tour : relire ce fichier (sections 12 et 15 à 17) et `journal-boucle.md`, prendre **le lot suivant** (ou la suite du lot en cours), le coder, le tester, regarder les captures (414, 320, 896 couché) avec les yeux d'un élève dys/TDAH **et** d'un joueur de 12 ans (« est-ce que je rejouerais ? »), puis écrire dans `journal-boucle.md` : fait, vérifié, ce qui cloche encore, la suite.
- Règles qui ne bougent jamais : aucune réussite au hasard (un test le prouve à chaque lot) ; jamais se sentir nul ; aucune brique ne manque ; 6 mots par bulle ; jamais 4 s sans quoi faire ; rien du prof ni de l'élève dans le dépôt.
- Commit et push sur la branche de la session à chaque lot ; à chaque lot jouable (L2, L3, L4…), publier (`publier.sh`, push sur `main`) et donner le lien à l'adulte.
- Arrêt et message à l'adulte : aux 2 essais avec l'élève (après L3 et après L6), ou si une décision n'appartient qu'à lui.
