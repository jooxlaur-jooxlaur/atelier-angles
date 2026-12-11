# Les passes Octalysis (avant de coder)

Demande de l'adulte (11 décembre) : revoir les étapes d'Octalysis 2 ou 3 fois avant de créer, parce que les premières idées ne sont pas forcément les bonnes. Passe 1 = `dashboard.md` v5 (MIRAGE, 10 décembre). Ce fichier garde les passes 2 et 3. Le résultat final remplace `dashboard.md`.

---

## Passe 2 (11 décembre) : critique de la v5, puis un nouveau cœur

### 2.1 Ce que j'ai relu et cherché
- **Notes de Yu-kai, Dashboard** :
  - « Le win state est neutre par défaut » : s'il ne fait rien ressentir, c'est un défaut de design.
  - Discipline **2-3-3** : 2 ou 3 Core Drives au maximum par type de joueur, jamais un octogone plein.
  - **Matrice 2 × 2** des joueurs, et choisir **qui servir d'abord**.
  - **Anti-Core Drives** : on ramène avec le même Core Drive qui éloigne.
  - « Il vaut mieux être **génial à quelques endroits** que nul partout. »
  - **Une boucle principale**, puis on la « surcharge » de motivation.
  - « L'idée juste cool » qui ne sert aucune métrique : à jeter.
  - Onboarding : il ne tombe **jamais** sur un écran vide ou décevant ; il doit se sentir **intelligent**.
  - Récompense **fixe** pour lancer une action que personne ne fait encore ; **Easter egg** pour ceux qui la font déjà.
- **Recherche** :
  - **Habgood et Ainsworth 2011**, *Journal of the Learning Sciences*, jeu Zombie Division. Quand les maths sont **dans le geste principal du jeu** (intégration intrinsèque), les enfants apprennent mieux. En jeu libre, ils y jouent **environ 7 fois plus longtemps** que sur la version où le jeu et les maths sont séparés. En 2022, Cutting et Iacovides expliquent plutôt l'effet par **l'attention** que par la motivation : les deux vont dans le même sens pour nous (un élève TDAH).
  - **« Chocolate-covered broccoli »** (Amy Bruckman) : le jeu s'arrête pour que l'apprentissage commence, puis le jeu revient en récompense. Les enfants le voient tout de suite.
  - **Into the Breach** : aucun hasard, chaque attaque ennemie est **annoncée** un tour avant. Chaque tour devient une énigme juste ; quand on perd, c'est « de sa faute », jamais de la malchance.
  - **Nintendo, kishōtenketsu** : un niveau = **une** mécanique, en 4 temps (on la présente sans danger, on la développe, un retournement, un défi final).
  - **Baba Is You** : les règles sont des objets qu'on déplace, d'où des solutions qu'on invente.
  - **Euclidea** : des étoiles pour le moins de coups, et pour une 2e façon de résoudre.
  - **Rocket League** : les codes d'entraînement faits par les joueurs.
  - **Slice Fractions** : les fractions enseignées sans un seul mot, par la suite des niveaux.

### 2.2 Ce qui ne va pas dans la v5 (critique honnête)
| # | Défaut de la v5 | Pourquoi c'est grave |
|---|---|---|
| 1 | **Le fun est une récompense après les maths** : on prouve, *puis* le pont se lève, *puis* le tir part. | C'est exactement le brocoli au chocolat. Habgood : le cœur du jeu doit **être** le geste mathématique. La v4 avait le même défaut (calculer, puis tirer). |
| 2 | **La mesure d'un angle ne sert à rien dans le jeu** : 62 ou 118, le pont se lève pareil. | Le nombre reste « une réponse d'école ». Dans un vrai jeu, une valeur change ce qui se passe (dégâts, portée, place). |
| 3 | **Trop large** : 8 quartiers, 5 modes, Créatif, Duel, Scan, QG, gadgets, combos. | Construit par une seule IA, chaque morceau serait moyen. Yu-kai : génial à quelques endroits plutôt que nul partout. |
| 4 | **Pas d'adversaire qui agit** : le Mirage « parle », mais ne fait rien. | Pas de tension, pas de décision sous contrainte. Une énigme seule, c'est un exercice. |
| 5 | **Les stratégies sont faibles** : le chemin le plus court, c'est tout. | Le joueur n'a qu'un seul critère, donc pas de vrai choix (Plant Picker raté). |
| 6 | **La preuve écrite est un exercice à côté** (« remets les lignes en ordre »). | Encore une étape d'école collée au jeu. |
| 7 | **Le genre n'est pas celui de son âge** : un puzzle à la Euclidea plaît aux amateurs d'énigmes. | Un joueur de Roblox et de Fortnite à 12 ans joue à autre chose. |

### 2.3 Une idée tirée de sa culture : le Tower Defense
- Sur **Roblox**, le Tower Defense est un genre très joué et en plein essor : Tower Defense Simulator, Toilet Tower Defense ; un site de suivi compte environ 950 millions de visites pour All Star Tower Defense X (rotrends.com, chiffre d'un site de suivi, pas de Roblox). Les classiques du genre : Kingdom Rush, Bloons TD. (Je n'ai pas de chiffre sur l'âge des joueurs : ne pas l'affirmer.)
- Ce que le genre donne déjà, sans qu'on l'invente :
  - **CD3** : poser ses tours où on veut, des types qui se combinent. Les guides de stratégie existent, c'est la preuve qu'il y a de vrais choix.
  - **CD2** : 3 étoiles par carte.
  - **CD8** : les vies de la base.
  - **CD7** : la composition des vagues.
  - **CD4** : améliorer ses tours.
  - **CD5** : le jeu à 2.
- Et surtout, **une tour posée est une décision à soi qu'on regarde agir** : c'est le « replay » qu'il aime, mais pendant le jeu.

### 2.4 Le nouveau cœur : **chaque tour est une preuve**
> **MIRAGE TD — « Le Mirage envoie ses illusions. Seul ce qui est prouvé tient. »**

- **La carte** = une figure du cours. Les **droites sont des routes** où avancent les illusions du Mirage. Les **croisements** sont des carrefours. Chaque **angle** autour d'un carrefour est un **terrain** à bâtir.
- **On ne bâtit que sur un terrain dont on connaît la mesure exacte.**
  - La base d'une tour est une **pièce en forme d'angle** (la pièce de la v3) : elle doit remplir le terrain **exactement**.
  - Un nombre faux, et la pièce dépasse ou laisse un trou, sous les yeux du joueur. Le jeu dit pourquoi.
  - Le Mirage rend la carte **pas à l'échelle** : à l'œil, on se trompe toujours.
- **Bâtir = prouver.** On prend un angle connu, on l'emmène vers le terrain « ? ». Puis on choisit **le lien** : Opposés, Correspondants, Alternes-internes, Ligne droite (180), Coin (90), Triangle (180), Moitié.
  - Si c'est 180 − ou 90 −, on calcule avec la calculette.
  - La tour se pose. Sa ligne s'écrit : **« On sait que ^AOB^ = 62°. ^AOB^ et ^COD^ sont opposés par le sommet. Donc ^COD^ = 62°. »**
  - **La liste des tours de la carte = la copie du contrôle.** On sait que / le lien / Donc, pour chaque angle : c'est l'exercice « trouver plusieurs angles et justifier ».
- **La mesure compte dans le jeu** (défaut 2 réglé) : une tour tire **dans son angle**. Un terrain de 118° couvre un grand secteur mais tire moins loin ; un terrain de 62° est plus étroit mais tire plus loin. Savoir la mesure = savoir ce que la tour va couvrir.
- **Le type de tour dépend du lien qui l'a prouvée** (CD3, de vrais choix) :
  | Lien | Tour | Ce qu'elle fait |
  |---|---|---|
  | Opposés par le sommet | **Miroir** | tire dans son angle **et** dans l'angle opposé |
  | Ligne droite (supplémentaires) | **Rempart** | ralentit tout le long de sa ligne |
  | Coin (complémentaires) | **Équerre** | tire très vite, de près |
  | Correspondants (parallèles) | **Rail** | tire le long de la sécante, jusqu'à l'autre carrefour |
  | Alternes-internes (parallèles) | **Zigzag** | le tir rebondit entre les 2 parallèles |
  | Triangle (180) | **Prisme** | touche tout ce qui est dans le triangle |
  | Moitié (bissectrice) | **Lance** | un tir très long, au milieu de l'angle |
  - Un même terrain peut souvent se prouver par 2 liens différents, donc devenir 2 tours différentes : **le joueur choisit sa preuve selon la tour qu'il veut**. La preuve devient une décision de jeu.
- **L'adversaire agit, mais il est annoncé** (comme Into the Breach) :
  - Avant chaque vague, on voit **par quelles routes** les illusions vont passer et combien il y en a.
  - On prépare, puis on lance la vague soi-même (« Lancer la vague »). Aucun hasard.
- **L'énergie limite les tours par vague** : on ne peut pas tout prouver d'un coup. Il faut choisir quels terrains et dans quel ordre (une tour prouvée en aide une autre : c'est la chaîne de la preuve).
- **Les parallèles se gagnent** :
  - Une tour Rail ou Zigzag n'existe que si la carte **dit** que les routes sont parallèles (carte « On sait »).
  - Ou si le joueur l'a **prouvé** : 2 angles correspondants égaux → parallèles (la réciproque du cours, débloquée comme un pouvoir).
  - Le Mirage montre des routes qui **ont l'air** parallèles. Le joueur qui pose un Rail dessus voit la tour refuser : « Rien ne dit qu'elles sont parallèles ». C'est la case **« On ne peut pas savoir »** du manuel.
- **La preuve écrite devient une défense** (défaut 6 réglé) : au milieu du jeu arrivent les **Doutes**, des illusions qui effacent une tour **dont la preuve n'est pas écrite**. Écrire la preuve d'une tour (remettre On sait / le lien / Donc dans l'ordre, puis l'écrire seul) la rend **certifiée** : un Doute ne peut plus rien contre elle. Écrire sert à gagner, pas à faire plaisir au prof.

### 2.5 Le joueur, en 2 × 2 (discipline de Yu-kai)
Son profil est inconnu (l'adulte n'habite pas chez lui). On croise **ce qui le fait jouer** et **sa peur d'échouer** :
| | Peur d'échouer forte (a décroché) | Peur d'échouer faible |
|---|---|---|
| **Joue pour gagner, monter** | **« Le Revanchard »** (prioritaire) : CD2, CD8, CD5 | « Le Compétiteur » : CD2, CD6, CD5 |
| **Joue pour construire, essayer** | « Le Bâtisseur discret » : CD3, CD4, CD2 | « Le Créatif » : CD3, CD7, CD4 |

- **Le prioritaire est le Revanchard** : un élève qui a décroché en maths mais qui joue pour gagner. Il sert le plus la métrique n° 1, et c'est le plus fragile.
- Le **Tower Defense** sert les 4 cases : poser et regarder agir (Bâtisseur, Créatif), gagner ses 3 étoiles (Compétiteur, Revanchard).
- Pour le Revanchard (2-3-3) : **haut** CD2 (gagner, voir qu'il progresse), CD3 (sa stratégie à lui) ; **milieu** CD5 (le montrer, battre quelqu'un), CD8 (au choix), CD7 ; **bas** CD1, CD4, CD6.
- **L'adulte testeur** (un joueur) juge si c'est fun : c'est **lui** qui valide avant l'élève.

### 2.6 Anti-Core Drives (ce qui le fait partir) et la parade
| Ce qui l'éloigne | Core Drive | La parade (même Core Drive) |
|---|---|---|
| « Je suis nul en maths » | CD2 à l'envers | la 1re tour posée en 20 s **sans calcul** (terrain déjà connu) ; chaque erreur montre la pièce qui dépasse et pourquoi ; la tour se pose quand même dès qu'il a compris (avec l'aide, la tour est posée mais ne compte pas pour la maîtrise) |
| « C'est un jeu de l'école » | CD1 à l'envers (« ce n'est pas mon monde ») | un genre qu'il connaît (Tower Defense de Roblox), aucun mot d'école à l'écran pendant le jeu (« preuve », « liens » : oui ; « exercice », « leçon » : jamais) |
| Fortnite, Roblox, ses potes (le jeu d'à côté est plus fun) | CD3, CD5, CD7 | des choix de stratégie, une vague qui surprend, un Duel à 2 sur la tablette |
| Lire | CD2 (se sentir bête) | 6 mots par bulle, la voix, des gestes montrés |
| Refaire pareil | CD7 | cartes et vagues jamais pareilles ; un nouveau type d'illusion à chaque monde |

### 2.7 Les métriques, revues
1. **Prêt pour le contrôle** : sur une carte du type contrôle (4 à 6 angles, plusieurs liens, des parallèles à démasquer), il prouve tout **sans aide** et **écrit** les preuves (certifiées). Le boss final le mesure ; la copie imprimable le montre.
2. **Il revient de lui-même** : cartes lancées sans qu'on le demande.
3. **Aucune réussite au hasard** : une tour ne compte pour la maîtrise que si elle est posée sans aide, avec le bon lien choisi avant le nombre.
4. **L'adulte testeur dit « je rejouerais »** (nouveau : c'est lui qui valide).
- Test de Yu-kai pour la n° 1 : « si elle va bien et que le reste est moyen, ai-je réussi ? » Oui : il saura faire le contrôle.

### 2.8 Ce qu'on coupe (génial à quelques endroits)
- **On garde** : le Tower Defense de preuves (le cœur, très soigné), le mode **Scan** (court, l'échauffement), le **Duel** à 2 sur la tablette (même carte, chacun ses tours), le boss « contrôle » et la **copie imprimable**.
- **On coupe pour l'instant** : les 8 quartiers à mécaniques différentes (ce sont maintenant des **mondes** de la même mécanique : la variété vient des cartes et des illusions), le mode Créatif avec codes (peut-être à la fin), le QG, les gadgets (remplacés par les types de tours), le mode Classé (remplacé par le mode **Cauchemar** de chaque carte : moins d'énergie, vagues qui partent seules).

### 2.9 Ce qui reste à vérifier en passe 3
- Les 4 phases × 8 Core Drives, refaites pour le Tower Defense.
- La boucle principale dessinée, avec ses flèches vertes.
- Les desired actions découpées finement (le 1er quart d'heure, geste par geste).
- La **lisibilité** pour un élève dys/TDAH : un Tower Defense peut vite devenir chargé (beaucoup d'ennemis, de tirs). Règle à fixer : peu d'ennemis, gros et lents ; les tirs se voient ; une seule chose qui clignote.
- **Le temps** : une vague doit être courte (20 à 40 s). Sinon on regarde plus qu'on ne prouve.
- **Le hasard** : peut-on gagner une vague sans prouver ? (Non : les terrains donnés ne suffisent jamais ; le test le vérifiera.) Peut-on prouver en essayant tous les liens ? (Chaque essai faux coûte de l'énergie, et la maîtrise exige le bon lien du premier coup.)
- Est-ce qu'on garde la 3D ? (Vue de dessus inclinée : lisible, les modèles CC0 suffisent.)

---

## Passe 3 (11 décembre) : critique de la passe 2, puis le plan final

### 3.1 Ce qui cloche encore dans la passe 2, et la décision
| # | Doute sur la passe 2 | Décision |
|---|---|---|
| 1 | « Un angle étroit tire plus loin » : une règle inventée, pas lisible. | **La zone de tir d'une tour = son angle, dessiné en couleur** (le secteur colorié de la v4). Portée égale pour toutes. Un grand angle couvre plus. La mesure se **voit** et **sert**. |
| 2 | Un Tower Defense devient vite un fouillis (dys, TDAH). | **2 temps qui ne se mélangent jamais** (Into the Breach) : **Préparer** (le temps est arrêté, on prouve, on bâtit) puis **Vague** (20 à 40 s, on regarde, on ne fait rien). 8 illusions à l'écran au plus, grosses et lentes ; un tir = un trait lumineux ; une seule chose qui brille. |
| 3 | On peut essayer les 7 liens un par un jusqu'à ce que ça marche. | Un lien faux **coûte 1 énergie** et montre pourquoi (la pièce ne va pas) ; la tour aidée ou après erreur se pose mais **ne compte pas** pour la maîtrise ni pour la 3e étoile. Points de performance, jamais de travail. |
| 4 | Peut-on gagner sans prouver ? | Règle du générateur, vérifiée par un test : les tours sur terrains **donnés** n'arrêtent jamais plus de la moitié d'une vague. |
| 5 | Les « Doutes » qui effacent une tour : du Black Hat qui punit. | Ils sont **annoncés** une vague avant (« Vague 4 : 2 Doutes visent la tour Miroir »). Le joueur a le temps de **certifier** (écrire la preuve). Jamais de surprise punitive. |
| 6 | 8 quartiers non linéaires : coûteux, et l'ordre du cours compte. | **Une campagne linéaire de 6 mondes**, chacun = **une** nouvelle tour (kishōtenketsu : présenter, développer, retourner, défi). Le choix (CD3) est **dans** la carte (où, quoi, quel lien), pas dans l'ordre des mondes. Des **cartes défi** à côté. |
| 7 | Le Duel à 2 sur une tablette en portrait : écran coupé en 2, illisible. | **Codes de carte** : chaque carte générée a un code court (5 caractères = la graine). Un pote, un parent tape le code, joue **la même carte**, compare ses étoiles et son score. Aucun réseau, aucune donnée. Le **Duo** (chacun son tour, même carte) reste pour la séance. |
| 8 | 3D ou 2D ? | **3D vue de dessus inclinée** (three.js, déjà maîtrisé) : routes plates, tours en volume, illusions qui flottent. Lisible comme une figure, avec l'allure d'un jeu. |
| 9 | Le nom des angles (^AOB^) du contrôle. | Les points ont leurs **lettres dès le 1er monde** ; la voix les lit ; chaque ligne de preuve les utilise. Les couleurs aident, les lettres restent. |
| 10 | Le geste de la v3 (glisser, demi-tour) aidait à comprendre. | Gardé : après le lien choisi, **la pièce fait le mouvement** (demi-tour, glisse, Z, pli sur la ligne). Les 3 premières fois, c'est **le joueur** qui fait le geste ; ensuite c'est automatique. |

### 3.2 4 phases × 8 Core Drives, pour MIRAGE TD (gras = gardé)
| CD | Découverte | Premiers pas (15 min) | Tous les jours | Fin de jeu |
|---|---|---|---|---|
| 1 Sens | **« Seul ce qui est prouvé tient. »** | la ville redevient réelle là où il bâtit | chaque monde libéré du Mirage | **la Tour = le contrôle** ; « tu l'as déjà battue ici » |
| 2 Accomplissement | une vague arrêtée en 20 s | **1re tour en 20 s, sans calcul** ; 1re victoire de carte en moins de 5 min | **3 étoiles par carte** ; maîtrise de chaque tour (3 crans) | **ceintures jaune, verte, noire** (comme le manuel) ; Cauchemar réussi |
| 3 Créativité | « tu poses tes tours où tu veux » | 2 façons de prouver le même terrain → 2 tours différentes | **choisir sa preuve selon la tour voulue** ; placer ; enchaîner les preuves | cartes défi : record d'énergie, solutions à lui |
| 4 Possession | — | ses tours, ses couleurs | améliorer une tour (certifiée = niveau 2) ; skins de tours gagnés par les étoiles | sa **copie** (toutes ses preuves, imprimable) |
| 5 Social | l'adulte lance la 1re carte avec lui | — | **Duo** en séance (chacun son tour) | **codes de carte** : un pote ou un parent joue la même carte, on compare |
| 6 Rareté | les mondes à venir, en violet, sur la carte | — | l'énergie limitée par vague ; une carte défi par jour | skins rares (Cauchemar) |
| 7 Surprise | le Mirage tord la carte quand on regarde « à l'œil » | une illusion nouvelle à chaque monde | **vagues jamais pareilles** (annoncées, jamais au hasard pendant) ; le Mirage qui ment sur les parallèles | le boss qui retourne une de ses tours |
| 8 Perte (au choix) | — | jamais | **vies de la base** (on retente sans rien perdre) ; Doutes annoncés | **mode Cauchemar** : moins d'énergie, vagues qui partent seules, pas d'aide |

### 3.3 La boucle principale (ce qu'il répète) et ses flèches vertes
```
PRÉPARER (temps arrêté)                       VAGUE (20-40 s, il regarde)
 lire la vague annoncée ──► choisir un terrain « ? » ──► prendre un angle connu
        ▲                                                       │
        │                                        choisir LE LIEN (= le type de tour)
        │                                                       │
        │                              la pièce fait le mouvement, calcul si 180 − / 90 −
        │                                                       │
        │                                   la tour se pose, sa preuve s'écrit
        │                                                       ▼
  étoiles, maîtrise ◄── la vague se brise sur SES tours ◄── « Lancer la vague »
        │
        └──► (flèches vertes) une tour prouvée sert de source pour la suivante (la chaîne de la preuve) ;
             une tour certifiée monte au niveau 2 ; un lien maîtrisé fait son mouvement tout seul (plus rapide)
```

### 3.4 Le 1er quart d'heure, geste par geste (aucune étape n'est trop petite)
| # | Il fait | Ce qu'il voit (win-state) | Temps |
|---|---|---|---|
| 1 | Ouvre le lien, touche JOUER | la ville en 3D, une illusion violette qui flotte au loin | 0:05 |
| 2 | (rien à lire) un doigt dessiné montre le terrain orange « 62° » | le terrain brille | 0:08 |
| 3 | Touche le terrain | une tour sort du sol, sa zone de tir = l'angle orange | 0:12 |
| 4 | Touche « Lancer la vague » (qui brille) | 3 illusions arrivent, la tour les brise | 0:35 |
| 5 | Vague 2 annoncée : elles passent de l'autre côté. Le terrain en face est « ? » | le doigt dessiné montre : prendre 62°, le tourner d'un demi-tour | 0:45 |
| 6 | Fait le demi-tour au doigt | la pièce tombe pile, « Opposés : même mesure », tour **Miroir** | 1:00 |
| 7 | Lance la vague 2 | la Miroir tire des 2 côtés | 1:25 |
| 8 | Vague 3 annoncée : une route sans tour. Terrain « ? » collé au 62° sur la ligne | le demi-tour ne va pas : la pièce dépasse (« pas en face ») | 1:40 |
| 9 | Pose la pièce sur la ligne | un demi-cercle de 180 s'allume, 62 orange, le reste rose « ? » | 1:50 |
| 10 | Calculette : 180 − 62 = 118, glisse 118 dans le « ? » | la pièce de 118 remplit le terrain, tour **Rempart**, « Ligne droite : 180 − 62 = 118 » | 2:20 |
| 11 | Vague 3, puis vague 4 (il choisit seul) | 1re carte gagnée, étoiles, sa preuve en 3 lignes, comme le prof | 4:30 |
| 12 | Carte 2 : 2 carrefours, 2 façons de prouver le même terrain | il choisit Miroir **ou** Rempart : vrai choix | 10:00 |
| 13 | Fin de carte 2 : « Ta copie » (les preuves de ses tours) | elle ressemble au contrôle ; l'adulte voit ce qu'il sait | 15:00 |

### 3.5 Ce que la passe 3 a corrigé en se relisant
- Passe 2 : « la tour Rail tire jusqu'à l'autre carrefour », « Zigzag rebondit » : bien, mais il faut que **chaque type de tour** soit compris **sans texte** : son effet se voit la 1re fois qu'elle tire (le doigt dessiné ne sert que pour les gestes).
- Passe 2 : le Revanchard « a peur d'échouer » : déduit, pas observé (l'adulte ne connaît pas son profil). Le jeu doit marcher pour les 4 cases ; l'adulte testeur juge.
- Passe 1 et 2 : « 6 mots par bulle » gardé ; « jamais 4 s sans savoir quoi faire » : le doigt dessiné arrive après 4 s sans geste.
