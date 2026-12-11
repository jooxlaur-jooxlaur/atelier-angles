# Jeu des angles : cahier des charges (10 décembre 2026)

> **11 décembre** : pour la façon de concevoir, `methode.md` passe avant ce fichier ; pour le joueur, `joueur-au-centre.md`. Les contradictions relevées : section 14.

Validé par l'adulte (« OK pour le cahier des charges »). À lire avec `conception.md` (le pourquoi, la recherche, le cours) et `maquettes.html` (à quoi ça ressemble). **C'est ce document que suit le Claude qui construit le vrai jeu.** Il peut le contredire s'il a une meilleure idée, en écrivant pourquoi ; les règles marquées ⛔ ne se discutent pas.

---

## 1. Pour qui, pour quoi

- **Pour lui d'abord** : un élève de 5e qui n'a **pas appris sa leçon** (on part du principe qu'il **ne sait rien**), qui aime Rocket League, Minecraft, Roblox, Fortnite, le foot et le basket.
- **D'autres élèves plus tard** : rien de personnel dans le code (pas de prénom, pas de photo) ; l'univers se choisit au début.
- **L'adulte (AESH)** : il lance un défi, il voit ce qui est **vraiment su** (pas un score).
- **But** : qu'il sache faire, **sur papier, sans aide**, les exercices du cours (calculer un angle avec sa raison ; dire si 2 droites sont parallèles ; rédiger « On sait que / Donc »).

## 2. Comment on saura que ça marche (la mesure)

- **Pas le score du jeu.** Un score se gagne en jouant longtemps ; on veut savoir s'il **sait**.
- Mesure principale : **le contrôle** (et, avant, un exercice du cours fait sur papier sans aide, quand l'adulte veut).
- Ce que le jeu montre à l'adulte (écran « Carnet ») :
  - les **notions prouvées** : 3 réussites de suite, du 1er coup, sans aide, sur 3 figures différentes ;
  - s'il a **lancé le jeu seul** chez lui (nombre de parties, en local) ;
  - 2 signaux d'alerte : des réponses **trop rapides** (moins de 2 s sur une figure neuve = il devine) ; un **abandon** juste après un échec.
- Rien n'est envoyé : tout est sur l'appareil.

## 3. ⛔ Aucune réussite au hasard (règle de l'adulte)

Le jour où il a réussi un QCM en cochant au hasard : c'est **ce que le jeu ne doit jamais permettre**. « Assez facile au début, mais à la longue, plus aucun hasard. »

| Palier | Ce qu'il fait | Chance au hasard | Compte comme preuve ? |
|---|---|---|---|
| 1. Découvrir | Il bouge (règle qui tourne, poutre) et **voit** la règle. Rien à répondre. | — | Non (c'est la leçon) |
| 2. Repérer | « Touche **tous les autres** angles de 62° » (8 angles sur la figure, il ne sait pas combien) | 1 sur 127 | Oui |
| 3. Calculer | **La raison** (4 choix) **puis la mesure tapée** au clavier du jeu | 1 sur 720 | Oui |
| 4. Prouver | Ranger « On sait que / le lien / Donc » avec des **tuiles pièges** (7 tuiles, 3 places) | 1 sur 210 | Oui |
| 5. Parallèles ou pas | **Taper les 2 mesures** puis conclure (= ou ≠) ; jamais un pari « ça tient / ça roule » | 1 sur 64 800 | Oui |

- **Une preuve = 3 de suite** : au palier 2, 3 au hasard = 1 chance sur 2 millions.
- **L'aide ne fait jamais gagner** : après une aide, la même **sorte** de figure revient, **avec d'autres nombres**, à faire seul. Pas de points, pas de niveau avec l'aide.
- **Pas de nouvel essai sur la même figure** une fois la réponse montrée.
- **Rien ne se range tout seul** dans « Prouver » (le prototype B le faisait : à jeter).
- **Réponse trop rapide** (moins de 2 s sur une figure neuve) : « Prends le temps de regarder la figure. » ; pas de points pour celle-là. Jamais de reproche.
- Le jeu **ne propose jamais 2 choix seulement** comme preuve (oui / non, tient / roule).

## 4. ⛔ Jamais se sentir nul (règle de toute l'appli)

- Jamais « Faux ». Une erreur **montre** (la planche penche, le ballon sort) et **dit pourquoi**, d'après ce qu'il a fait (« 38° : 3° de trop. »).
- 3 paliers d'aide : piste → « Presque » + le dessin (F, Z, ligne droite) → « Ce n'est pas grave » + la réponse. Puis une figure du même genre, **à sa portée**, pour finir sur une réussite.
- Pas d'étoiles vides, pas de « 3/10 ». Les points disent ce qu'il sait faire.
- La difficulté suit le joueur (viser environ 85 % de réussite) : 2 échecs de suite = un cran plus facile, **sans le dire**.

## 5. Il ne sait rien : le jeu apprend avant de demander

- Chaque notion arrive par **une découverte jouée, sans texte** : il bouge, il voit (la règle tourne : les 2 angles orange restent pareils). **Puis le mot arrive** (« Ces deux-là : opposés par le sommet ») et va dans son **Carnet**.
- Le **Carnet** = le cours, avec les mots du prof et une petite figure par notion. Il sert aussi à réviser le contrôle (à relire, à imprimer).
- Une phrase de 6 mots au plus pour la consigne ; une main dessinée montre le geste 2 fois, puis plus jamais.
- Ordre des notions (celui du cours, voir `conception.md` section 5) :
  1. Nommer un angle ; aigu, droit, obtus, plat, nul.
  2. Adjacents (avec les contre-exemples du cours) ; complémentaires, supplémentaires.
  3. Opposés par le sommet.
  4. Points alignés = angle plat (179° ≠ 180° : pas alignés).
  5. Bissectrice.
  6. Correspondants, alternes-internes (définition).
  7. Parallèles ⇒ même mesure ; même mesure ⇒ parallèles ; a ≠ b ⇒ pas parallèles.
  8. 2 perpendiculaires à une même droite ⇒ parallèles.
  9. Derniers niveaux : une droite qui joue 2 rôles ; calculs en 2 étapes.
- **Pas la somme des angles d'un triangle** (pas dans ce cours).
- Notation du cours : (d), (d'), sécante (∆) ; â, b̂.

## 6. Le jeu

- **Univers au choix** (l'élève choisit au 1er lancement, il peut changer) : **Chantier cubique** (grenier, poutres, étagères), **Stade** (passes, tirs, lignes du terrain), **Bureau géant** (gommes à visages, tours de fluos, règle qui tourne). **Même moteur, même niveaux** : seul le décor change. Le vrai jeu peut commencer par un seul univers (celui qu'il choisit sur les maquettes).
- **Niveaux** : numérotés à l'infini (« je suis au niveau 120 ») ; les 30 premiers écrits à la main, ensuite **fabriqués** à partir du numéro (le même numéro donne toujours le même niveau : c'est ce qui rend le défi juste).
- **Carte** des niveaux, par zones (une zone = une notion) ; sauvegarde automatique (stockage du navigateur) ; **code de sauvegarde** à recopier pour passer sur un autre appareil (rien d'envoyé).
- **Défi** : un lien contient le niveau, le tirage et le score. L'autre joue **les mêmes figures**. On compare « du premier coup » et le temps. Pas de compte, pas de serveur, pas de classement public.
- **Coopération** (plus tard) : à 2 sur la même tablette, chacun coupe une pièce.
- Sons courts et coupables ; vibration courte au doigt (si l'appareil sait).

## 7. Ce qu'on garde des 2 prototypes (référence : `panier.html`, `chantier.html`)

- De A : « pourquoi pas celui que tu as choisi » ; le lien de défi (`#defi=score-graine`).
- De B : la mesure tapée ; la conséquence visible (la planche penche, le ballon roule) ; le générateur de niveaux (`levelDef(n)`) ; « Explique au chef ».
- À jeter : tout choix à 2 ou 4 réponses compté comme réussite ; le pari « ça tient / ça roule » ; la tuile rangée par le jeu.

## 8. Technique

- Doit marcher **partout** : téléphone, tablette, PC ; doigt, souris, clavier ; **hors ligne** (installable).
- Code en petits fichiers, assemblés en **un seul fichier** par esbuild (comme `source/proto/`) :
  - `src/angles.js` : les calculs, purs, testés (figures, mesures, couples, rédaction) ;
  - `src/niveaux.js` : niveaux écrits + générateur ;
  - `src/rendu.js` : le dessin (Canvas 2D ou SVG) ;
  - `src/ui.js`, `src/sons.js`, `src/sauvegarde.js`.
- **Pas de moteur de jeu lourd** tant qu'il n'y a pas de vraie physique (Phaser ≈ 400 à 500 ko compressé, Godot web ≥ 9 Mo : trop pour une vieille tablette). Matter.js (MIT, ≈ 80 ko) seulement si des choses tombent pour de vrai.
- Images : dessinées dans le code (les maquettes le font) ; ou des lots libres **CC0** (Kenney : packs « Sports », « Voxel », interface, sons). Licence notée dans un fichier `CREDITS.md`. (Le site Kenney a refusé l'accès automatique depuis ce compte le 10 décembre : télécharger à la main si besoin.)
- Son propre service worker, territoire `jeu/` : **ne pas toucher** à celui des angles.
- Tests (Playwright, au doigt, 320, 414, 896 couché, 1280) :
  - chaque niveau écrit + 500 niveaux fabriqués : **le test refait chaque calcul** ;
  - **le hasard perd** : un joueur qui tape au hasard ne prouve aucune notion en 1000 parties ;
  - l'aide ne fait jamais passer un niveau ;
  - captures **regardées** (regard d'élève dys / TDAH : en 2 s je sais quoi toucher ? peu de nombres à la fois ? chaque nombre de la couleur de son arc ?).

## 9. Vie privée (dépôt public)

- Jamais le cours du prof, une photo, un prénom, une donnée d'élève dans le dépôt.
- Rien n'est envoyé ; le lien de défi ne contient que des nombres.

## 10. L'ordre pour construire (proposition)

1. **Le moteur des angles** (`angles.js`) + son test (figures justes, raisons, rédaction).
2. **Un univers** (celui qu'il a choisi), paliers 1 à 3, zones Opposés puis Parallèles.
3. Carnet + carte + sauvegarde.
4. Palier 4 (prouver) et 5 (parallèles ou pas).
5. Défi par lien.
6. Les autres notions (bissectrice, alignés, perpendiculaires, 2 rôles).
7. Installable, hors ligne ; les autres univers.

À chaque étape : le faire essayer 5 minutes à l'élève, **regarder** où il sourit et où il décroche, l'écrire dans `conception.md` (Journal).

---

## 11. Retours de l'adulte (10 décembre, soir) : ce qui change

Ces décisions **passent avant** les sections 1 à 10 quand elles se contredisent.

### 11.1 Il choisit de jouer : il doit **vouloir** y jouer
- Personne n'est obligé de jouer : dès que ce n'est plus amusant, on part (Octalysis, « design centré sur l'humain »). Ce n'est donc pas « un exercice habillé » : c'est un jeu qu'on ouvre pour le plaisir, où le cours est **le geste** (`conception.md`, section 2).
- On pense les **4 moments** du joueur, chacun avec sa raison de rester :
  - **Découverte** (pourquoi il l'ouvre) : un vrai nom et un logo de jeu, jamais « Atelier des angles » ; un défi de l'adulte reçu par lien (« bats mon tir »).
  - **Premiers pas** : une **première grande victoire en moins d'une minute** (un tir parfait spectaculaire) ; jamais 4 secondes sans savoir quoi toucher (un « choix qui brille », qui disparaît après).
  - **Tous les jours** : des tirs courts, des séries, une nouvelle façon de jouer débloquée de temps en temps (pas un badge).
  - **Fin de jeu** : le **mode créatif** (11.4) et les défis.
- Ce qui accroche longtemps (Octalysis, « côté droit ») : **créer et voir le résultat**, **les autres** (défi, coopération), **la surprise**. Les points et les badges seuls ne suffisent pas et peuvent tuer l'envie (sur-justification).
- Le **contrôle blanc** devient un **boss** : il le lance quand il se sent prêt, il reprend tout ce qu'il a fait, il peut le retenter, rien n'est perdu ; une vraie fête (« couronnement ») quand il le passe.
- Une série qui casse n'enlève jamais une notion déjà prouvée (pas de peur de perdre).

### 11.2 Un outil pour faire ses calculs
- La case de réponse accepte **un calcul** (180 − 118) et affiche le résultat (« = 62 ») avant le tir.
- On touche un nombre du croquis : il s'écrit dans le calcul.
- Le hasard reste exclu : la calculette calcule, elle ne choisit pas l'opération.

### 11.3 Pas de look « jeu éducatif »
- Constat : les maquettes SVG (`maquettes.html`) ont le look « appli scolaire » (papier crème, cartes de texte, couleurs pastel). C'est le piège du « brocoli trempé dans le chocolat » (Bruckman, 1999 : le fun ajouté comme un enrobage sur un cœur scolaire).
- Codes d'un vrai jeu : 3D, lumière et ombres, effets (ralenti, secousse, éclats), **très peu de texte**, un vrai nom.
- **Outils retenus** (essai : `arene.html`, voir 11.7) :
  - **Images du jeu** : des **packs faits par des graphistes de jeu**, libres (CC0) et cohérents : KayKit (Kay Lousberg), Kenney, Quaternius. Ils ont des personnages animés, des décors, des objets, dans un même style. Ils marchent hors ligne et sans abonnement.
  - **Moteur** : three.js (MIT), en un seul fichier hors ligne (esbuild), comme le Tableau.
  - **Outils d'images par IA** (Higgsfield, Canva Pro de l'adulte, Scenario) : pour **l'affiche, le logo, une bande-annonce** (le moment « Découverte »), pas pour les images du jeu : la cohérence entre images et l'animation sont leur point faible (leurs promesses sur les sprites sont celles des vendeurs). **Pas d'abonnement Higgsfield pour l'instant.**

### 11.4 Mode créatif et stratégies
- **Plusieurs chemins justes** dans un même niveau (l'essai le montre : « Un autre chemin marche aussi »). Un vrai choix, pas une illusion de choix (Octalysis : Plant Picker).
- **Chaque notion prouvée débloque un pouvoir**, c'est-à-dire une nouvelle façon de jouer (Octalysis : Milestone Unlock). Exemples : « Ligne droite » (supplémentaires), « Miroir » (opposés par le sommet), « Glisse » (correspondants), « Z » (alternes-internes). Dans les niveaux à plusieurs portes ou rebonds, **c'est lui qui choisit l'enchaînement** ; le moins de coups = « coup de maître » (des points pour la qualité, pas pour la quantité). **Chaque pouvoir utilisé = une ligne de la rédaction** : la preuve se construit en jouant.
- **L'atelier** (fin de jeu) : il construit son propre trick shot (lignes, portes, rampes, angles donnés). Le jeu vérifie qu'on peut le résoudre **par le calcul**, puis il l'envoie à l'adulte en défi (un lien, rien d'envoyé à un serveur).

### 11.5 Des justifications qu'il comprend
- **D'abord en phrases** : « (d) est parallèle à (d') », « ils sont à la même place, chacun à son croisement ».
- **Ensuite le code du contrôle**, comme un **raccourci gagné** : « // veut dire « est parallèle à » » s'affiche avec la phrase (bouton « Écrire comme au contrôle » dans l'essai). Après quelques usages, le code passe devant et la phrase reste à un toucher.
- **Phrase à trou** (Octalysis, Blank Fill) : il écrit lui-même le dernier mot (« ils sont … »). Produire le mot fait mieux retenir que le lire.
- Jamais un code qu'on ne lui a pas montré avec sa phrase.

### 11.6 « Ça se voit sur le dessin » : la figure ne doit jamais donner la réponse
- Le retour de l'adulte : sur l'écran « Niveau 12 » des maquettes, on voit que l'étagère penche. Ce dessin était **la conséquence après la réponse** (38° tapé), et c'est voulu. **Mais le risque est réel** : une figure qui montre la réponse **avant** le calcul fait sauter la réflexion. Une conséquence **proportionnelle à l'erreur** permet aussi de corriger à l'œil, essai après essai.
- Règles :
  - On raisonne sur un **croquis pas à l'échelle, exprès** : il ment de 11 à 18°, dans un sens ou dans l'autre. Se fier à l'œil donne une mauvaise réponse ; c'est la règle du cours (« on ne se fie pas au dessin »), vécue.
  - **Rien ne bouge avant le tir** : la porte ne tourne qu'au moment du tir. Sinon il l'alignerait à l'œil (et l'alignement se voit même en perspective).
  - Niveaux « parallèles ou pas » : en 3D, la perspective déforme les angles ; et les droites pas parallèles ne le sont que de 1 à 3° (invisible). Seules les mesures tranchent.
  - **Seul le 1er tir compte** ; après un raté, le tir suivant a **d'autres nombres** : regarder la conséquence n'aide pas à deviner le suivant.
  - Exiger la mesure exacte (au degré près) : 1° d'écart = ricochet.

### 11.7 L'essai de style : `arene.html` (« Angleshot », nom provisoire)
- Une scène 3D jouable : une arène, une balle, une **porte à mettre dans l'axe du tir**, une cible qui explose. (d) // (d') sur le sol, la trajectoire (∆), l'angle donné en orange, la porte en « ? » rose.
- 3 sortes de niveaux : correspondants ; collé sur la ligne droite puis correspondants (calcul 180 − …) ; opposés puis correspondants. Les 2 derniers ont 2 chemins.
- Ce qu'il montre du cahier des charges : un seul tir, croquis faux exprès, rien ne bouge avant le tir, calculette, tir trop rapide refusé (« Prends le temps de regarder le croquis. »), rédaction en phrases puis « comme au contrôle », série de 3 = notion prouvée.
- Construit par `cd source/jeu/arene && npm install && node build.mjs` → `source/jeu/arene.html` (fichier généré, 1 Mo). Modèles : `arene/assets/kaykit/` (KayKit Prototype Bits, CC0, Kay Lousberg). Test : `cd source/jeu && NODE_PATH=$(npm root -g) node tests/arene.js`.
- **Vérification du 10 décembre (nuit)**, sur demande de l'adulte (« tout doit être juste ») :
  - **Corrigé dans l'essai** :
    - une **règle manquait** : « correspondants, donc même mesure » n'était jamais dit (seulement « ils sont correspondants ») ;
    - l'angle **ĉ** apparaissait dans la rédaction sans être montré : un croquis de correction montre maintenant â, ĉ, b̂ ;
    - 2 calculs dans une seule ligne : maintenant **une étape par angle trouvé** (1. on trouve ĉ, 2. on en déduit b̂), comme le prof, avec les degrés (« ĉ = 180° − 118° = 62° ») ;
    - un raté disait seulement la bonne réponse : il dit maintenant **pourquoi**, d'après le nombre tapé (orange recopié, angle collé = 180° − …, presque, croquis lu à l'œil) ;
    - le tampon « PAS À L'ÉCHELLE » **cachait le nombre orange** sur 1 croquis sur 3 : il est maintenant dans le coin toujours vide ;
    - « (∆) » touchait le « ? » (3D) et le nombre orange (croquis, écran de 320 px) ;
    - « Les lignes » → « Les droites » (le mot du cours) ;
    - définitions alignées sur le cours du prof (correspondants : même côté de la sécante, l'un entre les droites, l'autre dehors ; opposés : leurs côtés se prolongent) ;
    - **recharger la page redonnait le niveau 12** (réponse déjà vue, série gagnée sans réfléchir) : le niveau est gardé dès le tir (`arene-niv`).
  - **Corrigé dans les maquettes** : les écrans « Stade » et « Étagère » faisaient trouver des angles égaux **sans dire que les droites sont parallèles** (la condition du cours).
  - **Vérifié juste** : les chances au hasard (127, 720, 210, 64 800, 2 millions) ; Panier (définitions par la position, aussi quand les droites ne sont pas parallèles : c'est juste, le nom ne dépend pas de la mesure) ; Chantier (calculs, rédactions, réciproque « â = b̂ donc parallèles »).
  - **À ne pas reprendre du Chantier** : la scie réglée en glissant et l'étagère qui penche plus ou moins selon l'écart = un réglage à l'œil (section 11.6).
  - **Manque encore dans l'essai (pour le vrai jeu)** : les 3 paliers d'aide **avant** le tir (section 4 ; un tir après une aide ne compte pas pour la série) ; après un raté, une figure **du même genre** (l'essai en tire une au hasard) ; tir trop rapide : 2,5 s ici, 2 s en section 3.
  - Le test `tests/arene.js` refait les maths **à partir de la figure dessinée** : 300 niveaux, chaque relation (correspondants selon la définition du cours, supplémentaires, opposés), chaque calcul, la conclusion, la règle dite, les mots du cours, les lettres du croquis, le pourquoi d'un raté ; aucun texte sur un autre (croquis et 3D). Il attrape un angle orange dessiné au mauvais endroit (essayé).
- **Ce n'est pas le jeu** : c'est pour juger le style. Le décor « salle d'entraînement » peut devenir un stade, un skatepark ou une ville avec d'autres packs du même auteur.

---

## 12. Version 3 : un débutant total apprend en jouant (retours du 10 décembre, nuit)

Ces décisions **passent avant** les sections 1 à 11.

### 12.1 Ce que l'adulte a vu en jouant à l'essai 3D
- « On ne sait pas quoi faire au début » : rien ne montrait le geste.
- Le croquis : « l'utilisateur en fait quoi ? » Il ne servait à rien qu'on puisse faire : de la déco.
- La correction : **beaucoup trop de texte d'un coup**, avec des mots qu'un débutant ne comprend pas. Elle ne sera ni lue ni comprise.
- **Hasard** : « j'ai vu 51 sur un angle, j'ai noté 51 sur l'autre, ça a marché, mais je n'ai pas compris pourquoi ». Recopier marchait souvent (2 niveaux sur 3) : **la tâche ne forçait pas à comprendre**.
- La même tâche répétée : « quand est-ce que ça s'arrête ? », « j'en ai marre ».
- Il faut pouvoir **revoir le tir** et **comprendre** pourquoi ça a marché (le faire comprendre, pas l'écrire).
- Nouvelle cible pour l'essai : **un élève de primaire qui n'a jamais entendu parler de ces angles**. C'est le jeu qui doit tout lui apprendre.

### 12.2 L'idée : un angle est une **pièce** qu'on déplace
- Un angle = une **pièce** en forme de part de pizza (son ouverture). On la prend, on la pose. **Le nombre suit la pièce** : si la pièce va exactement sur le « ? », le « ? » a le même nombre. On ne recopie plus un nombre : on **voit** que c'est la même pièce.
- Les 3 propriétés du cours sont **3 gestes** sur la pièce :
  - **Glisser** le long de la ligne de tir (la sécante) jusqu'à l'autre croisement = **correspondants**. Ça ne tombe juste **que si les rails sont parallèles** : sinon, l'élève voit le trou et redresse le rail lui-même.
  - **Toucher la pièce** = elle fait un **demi-tour** sur sa pointe = **opposés par le sommet**.
  - Poser le **demi-tour** (une demi-pizza de 180°) sur la ligne droite : ce qui reste à côté de la pièce = **180 − …** = **supplémentaires** (angle plat).
- But du jeu, toujours le même : **régler la porte**. La porte tourne exactement de la taille du « ? » : l'angle est aussi **un tour**.
- Recherche :
  - les enfants voient l'angle dans des coins, des pentes et des tours, mais relient mal le tour aux autres : moins de 10 % pensent à « tourner » en CM1 (Mitchelmore et White, [cadre de recherche, 1998](https://researchers.mq.edu.au/en/publications/development-of-angle-concepts-a-framework-for-research/) ; [études MERGA](https://merga.net.au/wp-content/uploads/DOCS/common/Uploaded%20files/Annual%20Conference%20Proceedings/2002%20Annual%20Conference%20Proceedings/RP_Prescott_Mitchelmore_White_2002.pdf)). Ici, la pièce (ouverture) **est** le tour de la porte.
  - Erreur classique : des côtés longs = un grand angle ([Xu et al., 2020](https://www.frontiersin.org/articles/10.3389/fpsyg.2020.568388/text)). Le niveau 1-2 la provoque exprès.
  - **Mélanger les sortes d'exercices** oblige à choisir la méthode : 72 % contre 38 % au test (Rohrer, Dedrick et Burgess, [2014](https://link.springer.com/article/10.3758/s13423-014-0588-3)). C'est la réponse au « j'ai recopié 51 ».

### 12.3 Le parcours, étape par étape (mots d'un enfant de 10 ans)
Chaque chapitre : 2 ou 3 niveaux, **chacun différent**, et une fin visible (des points : « il en reste 1 »).

| Chapitre | Ce qu'il fait (sans lire) | Ce qu'il comprend | Le mot qui arrive **après** |
|---|---|---|---|
| 1. L'ouverture | 1-1 : glisser la pièce sur le « ? » → la porte tourne, le ballon passe. 1-2 : 2 pièces, la plus longue n'est **pas** la bonne. | Un angle = une ouverture. La longueur des côtés ne compte pas. | **Angle** ; « seule l'ouverture compte » |
| 2. La ligne droite | 2-1 : poser le demi-tour sur la ligne : il couvre la pièce et le « ? » ; la pièce s'en va, ce qui reste = le « ? » (« 180 − 62 = 118 » s'écrit en grand). 2-2, 2-3 : il tape le nombre d'abord. | Une ligne droite = un demi-tour = 180°. Deux angles collés sur une ligne droite font 180°. | **Angle plat** ; **supplémentaires** |
| 3. Le X | 3-1 : toucher la pièce : demi-tour sur sa pointe, elle tombe sur le « ? » d'en face. Puis « devine d'abord », **mélangé** : en face (même nombre) ou à côté (180 − …). | Face à face = même mesure. À côté = 180 − … | **Opposés par le sommet** |
| 4. Les rails | 4-1 : faire glisser la pièce le long du tir jusqu'à l'autre croisement. 4-2 : les rails ne sont pas parallèles : la pièce ne tombe pas juste, il **redresse le rail**, et elle tombe juste. Puis « devine d'abord », mélangé (même place, à côté, en face, en face à l'autre croisement). | Même place à chaque croisement = même mesure, **seulement avec des parallèles**. | **Correspondants** ; **parallèles** |

- **Devine d'abord** : la pièce ne bouge plus. Il tape le nombre (une calculette avec − et +), la porte tourne de ce qu'il a tapé, **un seul tir**. Puis la preuve se joue (glisser, demi-tour, ligne droite) : c'est la correction, sans texte.
- **Chapitre prouvé = 4 justes de suite, avec les 2 sortes** (recopier / 180 − …). La sorte est tirée **à pile ou face**, jamais d'après ce qui s'est passé avant : seule la figure dit laquelle c'est.
  - Corrigé en construisant (10 décembre, nuit) : la 1re idée (« jamais 3 fois la même sorte », « après un raté, la même sorte revient ») se devinait sans regarder : après un raté, il suffisait de changer de sorte. Mesuré par le test : recopier, toujours 180 −, alterner → jamais un chapitre (meilleure série : 2).
  - Celui qui devine la sorte au hasard : 1 chance sur 16 de faire 4 de suite. Le chapitre d'après remélange tout.
- Après un raté : **« ▶ Voir pourquoi »** rejoue la preuve (la pièce bouge), puis le tir juste.
- Les mesures vont de 55° à 125° : à l'œil, « aigu ou obtus » ne suffit pas toujours.

### 12.4 Moins de texte, plus d'images qui bougent
- Une **bulle de 6 mots au plus**, une à la fois, avec 🔊 (la voix la lit).
- **Une main fantôme montre le geste** au début de chaque nouveau geste, puis **après 4 secondes sans rien faire** (Octalysis : « choix qui brille », jamais 4 s sans savoir quoi faire). La pièce à prendre pulse.
- Un mot nouveau = **une carte** : le mot en grand, une phrase de 6 mots, 🔊. Elle va dans le **Carnet** (le cours, pour réviser).
- La correction n'est **plus du texte** : c'est la pièce qui bouge (glisse, demi-tour, demi-pizza), avec au plus une étiquette de 4 mots (« Glisse : même place », « 180 − 62 = 118 »).
- **▶ Revoir** sur chaque carte de fin : la preuve rejoue, puis le tir.
- La rédaction « On sait que / Donc » viendra **plus tard**, quand les gestes sont acquis : chaque geste deviendra une ligne (section 11.4). Pas dans cet essai.

### 12.5 Contre l'ennui (Octalysis)
- **Une fin visible** : des points par chapitre, « Chapitre fini », la suite cachée en silhouette (curiosité).
- **Chaque niveau change quelque chose** (nouveau geste, piège, rail tordu, figure tournée), jamais 2 fois la même chose sans raison.
- **L'automatisation se gagne** (Octalysis, Automation Booster) : une fois le geste compris, il n'a plus à le faire, la pièce bouge toute seule dans la preuve ; lui, il prévoit (« devine d'abord »).
- Des points pour **bien faire** (4 de suite, les 2 sortes), jamais pour répéter.
- Les chapitres sont accessibles à l'adulte depuis l'écran titre (pour tester).

## 13. Version 4 : Bolt, l'aide qui s'adapte, des explications justes (10 décembre, nuit, 4)

Le pourquoi, la recherche et la structure : **`dashboard.md`** (écrit avant de coder). Ces décisions passent avant la section 12.

### 13.1 Un chapitre = 3 activités qui alternent
| Chapitre | Le geste | Bolt se trompe | Seul |
|---|---|---|---|
| 1. L'ouverture | 1-1, 1-2 | — | — |
| 2. La ligne droite | 2-1 (le demi-tour + **la barre de 180**) | 2-2 | 2-3, 2-4 |
| 3. Le X | 3-1 | 3-2 | série de 4 |
| 4. Les rails | 4-1, 4-2 (les rails **se croisent**, puis **ne se croisent jamais**) | 4-3 | série de 4 |

- **Bolt** (robot régleur de l'arène, écran titre : « Bolt règle les portes de l'arène. Il se trompe souvent : aide-le ! ») tape un calcul, touche par touche. L'élève dit « Il a raison » / « Il se trompe », Bolt tire. 2 fois sur 3, Bolt fait une **vraie erreur d'élève** : il recopie quand il fallait 180 −, ou fait 180 − quand c'était la même mesure. Ricochet → « Aide Bolt » : la même figure, son calcul barré en haut, l'élève tape et tire. Bolt ne compte pas dans la série.

### 13.2 L'aide qui suit l'élève (et qui s'en va)
- 0 : seul. 1 : « Même mesure, ou 180 − ? » (2 gros boutons) ; la bonne raison s'écrit et la calculette commence « 180− » ; la mauvaise → le jeu montre le geste. 2 : le jeu fait le geste sur la figure (sans le résultat), puis « Tape le nombre orange ».
- Au début de chaque chapitre : 1. Raté : un cran de plus (la carte le dit : « Prochain tir : un coup de pouce »). Réussi avec l'aide : un cran de moins, « RÉUSSI ! Avec un coup de pouce », **aucun point de série**.
- Le calcul n'est plus un mur : la calculette fait 180 − 118. Ce qu'on apprend : **quand** faire 180 −.

### 13.3 Pourquoi 180 − … (la barre)
Demi-tour bleu posé → « Ligne droite : 180° » → la pièce orange s'en va → une **barre de 180** : orange 118, rose « ? » → on avance : 118 → 120 (+2) → 180 (+60) → « 2 + 60 = 62 » → « 180 − 118 = 62 ». Dans 2-1, « Voir pourquoi » et « Revoir ».

### 13.4 Juste, étape par étape
- Parallèles : « Ne se croisent jamais, même loin. » Rail tordu (17° à 22°) : « Il reste un trou. » → les 2 rails prolongés en pointillés, la caméra recule : « Ces 2 rails se croisent, là-bas. » (croix rouge) → « Redresse le rail. » → « Ils ne se croisent jamais. » → 3 traits jaunes de même longueur : « Même écart partout : parallèles ! » → la pièce tombe juste.
- Correspondants : « Même place, même mesure si parallèles. »

### 13.5 Corrigé
- La copie de la preuve montait un peu à chaque image (1,4 à la fin) : vue penchée, elle avait l'air à côté du « ? ». Elle se pose maintenant exactement (testé : même sommet, même côté, à plat, 7 niveaux × 6 figures).
- Deux « 118° » pendant la preuve : l'étiquette de la pièce se cache, celle de la copie seule reste.
- Pendant une preuve, la calculette s'efface (toute la place pour la figure) ; les étiquettes de preuve vont en haut (debout) ou à gauche (couché), la caméra laisse leur place.

### 13.6 Test (`tests/arene.js`, environ 8 min)
Sections 1 à 6 (v3) + Bolt (son calcul est vrai, son erreur est recopier ou 180 −, 2 fois sur 3), la barre (les sauts font le « ? »), l'aide (monte, raison d'abord, calculette commencée, réussite aidée hors série, un seul nombre par pièce après la démonstration), Bolt (juger avant de taper, la correction rappelle son calcul, le niveau avance), la copie posée exactement.


---

## 14. Contradictions et zones floues (relecture du 11 décembre, demandée par l'adulte)

Relu : ce fichier (sections 1 à 13), `conception.md`, `dashboard.md` (MIRAGE), `passes-octalysis.md`, et le code de MIRAGE. Chaque ligne = 2 textes qui disent le contraire, ou un texte que le jeu ne respecte pas. « Qui tranche » : **l'adulte** quand ça touche à ce qu'il a demandé ou à une règle ⛔ ; sinon je propose.

### 14.1 🔴 Ce qui touche une règle ⛔ ou un retour de l'adulte
| # | Ce qui se contredit | Ce que fait MIRAGE aujourd'hui | Proposition | Qui tranche |
|---|---|---|---|---|
| 1 | ⛔ « Aucune réussite au hasard », « jamais 2 choix seulement » (§3) ; « pas de nouvel essai sur la même figure » (§3) ; « seul le 1er tir compte » (§11.6) | Au monde 1, le lien se choisit entre 2 ou 3 icônes ; pour « Opposés », le nombre se recopie tout seul ; un lien faux coûte 1 éclair et on réessaie **le même terrain**. On peut gagner une carte en essayant les icônes une par une. Seule la maîtrise est protégée. | Le nombre se tape toujours (même pour « même mesure ») ; après un lien faux, le pourquoi, puis l'aide (raison d'abord) prend la main : la tour est posée « aidée ». | **l'adulte** |
| 2 | « Découverte jouée, sans texte, puis le mot » (§5) ; « 6 mots par bulle » (§12.4, dashboard §9) ; « pas de tutoriel à lire », « l'explication arrive après l'essai » (conception, règles 5 et 6) | Après « je ne comprends rien », le départ guidé a 21 bulles, jusqu'à 24 mots, et explique **avant** de faire faire. | Garder le guide (ton retour passe avant), mais inverser là où c'est possible : faire d'abord, le mot après. | **l'adulte** |
| 3 | « Jamais un code qu'on ne lui a pas montré avec sa phrase » (§11.5) ; règle n° 1 (jamais une notion pas vue) | « Ta copie » écrit « supplémentaires », « angle plat », « O ∈ (AB) » : le jeu ne les explique jamais. | Chaque mot arrive en carte (§12.4) au 1er usage ; la copie ne l'écrit qu'après. | moi |
| 4 | Après une aide : « la même sorte revient, avec d'autres nombres », « finir sur une réussite » (§3, §4) | Indice 3 = le calcul à recopier, sur **le même** terrain. Rien ne revient ensuite. | Après une tour aidée : une mini-carte du même lien, d'autres nombres, à faire seul. | moi |
| 5 | « Une conséquence proportionnelle à l'erreur permet de corriger à l'œil, essai après essai » : à éviter (§11.6) | Nombre faux : la pièce dépasse ou laisse un trou, et on retape. On peut viser au trou. | Le pourquoi d'après le calcul tapé (« 180 − 60, pas 60 »), et la pièce ne montre pas de combien. | moi |

### 14.2 🟠 Deux documents qui disent le contraire
| # | Ce qui se contredit | Proposition |
|---|---|---|
| 6 | Qui commande ? Ce fichier dit « c'est ce document que suit le Claude » ; `dashboard.md` dit « le plan à suivre ». Et §13 renvoie à `dashboard.md` pour Bolt, mais ce fichier parle maintenant de MIRAGE. | Une ligne en tête : pour MIRAGE, `dashboard.md` passe avant, sauf les ⛔ et les sections 11 à 14 (retours de l'adulte). |
| 7 | 3D : §11.3 (« 3D », three.js retenu), dashboard §1 (« en 3D, three.js ») et §12 (« on garde three.js ») ; mais dashboard §11 : « 2D canvas, décidé au L1 ». | Écrire 2D partout. |
| 8 | Triangle : §5 « pas la somme des angles d'un triangle » ; conception (« vue en classe ») et dashboard (monde 6, Prisme) la mettent. | Corriger §5 : elle y est. |
| 9 | Bolt : §13, il se trompe et l'élève le juge (la parade au « 51 recopié ») ; dashboard : Bolt = le drone qui donne l'indice. L'activité « juger une erreur » a disparu. | Lui rendre ce rôle (une preuve de Bolt à juger, de temps en temps). |
| 10 | Ordre du cours (§5) ≠ ordre des mondes. Absents de MIRAGE : nommer un angle ; aigu / droit / obtus / plat / nul ; adjacents et leurs contre-exemples ; « 2 perpendiculaires à une même droite ⇒ parallèles ». La bissectrice vient après les parallèles (le cours la met avant). | Les ajouter (Scan et cartes) ; garder l'ordre du jeu, mais vérifier qu'aucun monde n'a besoin d'une notion pas encore vue. |
| 11 | Une notion prouvée = « 3 de suite, du 1er coup, sans aide, sur 3 figures différentes » (§2, §3) ; le code compte « sûr » = 3 au total (`cran`). | Aligner le code : 3 **de suite**. |
| 12 | « 2 échecs = un cran plus facile, sans le dire » (§4, conception règle 7) ; MIRAGE : aucun hasard, même code = même carte (défis). | Adapter seulement hors défi (ex. 1 éclair de plus après 2 vagues perdues), et le dire dans le Carnet de l'adulte. |
| 13 | « Réponse trop rapide (moins de 2 s) : pas de points » (§2, §3 ; 2,5 s dans l'arène) | Absent de MIRAGE. À ajouter au calcul. |
| 14 | Croquis faux de 11 à 18° (§11.6) ; dashboard : 3 à 8° par route. | Garder 3 à 8° (mesuré : la moitié des « ? » à 5° ou plus) et corriger §11.6. |
| 15 | Mesures de 55° à 125° « pour que l'œil ne suffise pas » (§12.3) ; demande de l'adulte : nombres ronds au début. | Ta demande passe avant : dizaines au monde 1, multiples de 5 au monde 2, puis au degré. |
| 16 | Univers au choix (chantier, stade, bureau), niveaux numérotés à l'infini (« je suis au niveau 120, bats-moi » : ton besoin, conception §1) ; MIRAGE : une ville, 6 mondes, codes de 5 lettres. | Après la campagne, des cartes numérotées à l'infini : le numéro sert de code de défi. |
| 17 | Le Carnet de l'élève (le cours, les cartes de mots, à relire et imprimer, §5, §12.4) : absent du plan MIRAGE (seul le carnet de l'adulte, L6). | L'ajouter (il répare aussi le n° 3). |
| 18 | « Rien ne se range tout seul » (§3) ; « la rédaction plus tard, quand les gestes sont acquis » (§12.4) ; MIRAGE écrit la copie tout seul dès 1-1 (il la lit, il ne la produit pas). | La copie = une récompense à lire ; la vraie rédaction = « Certifier » (monde 3). Écrire que la copie automatique ne compte pas comme preuve. |
| 19 | Un lien faux coûte 1 éclair ; or « l'échec ne coûte rien » (conception) et ton retour v4 : « Black Hat **au choix** » (Cauchemar). | Garder 1 éclair (c'est ce qui rend le choix réel), ou le réserver au Cauchemar : **l'adulte**. |
| 20 | « 1re grande victoire en moins d'une minute » (§11.1), « 1re tour en moins de 20 s » (L2) ; le guide pose la 1re tour après 5 bulles. | Mesurer le temps réel ; raccourcir les bulles d'avant la 1re tour. |
| 21 | « À chaque étape : 5 minutes à l'élève » (§10) ; dashboard : l'adulte teste, l'élève voit le jeu fini (ta consigne de la boucle). | Ta consigne la plus récente passe avant : rien à changer, sauf le §10. |
| 22 | « Sons courts et coupables » (§6) : à lire « qu'on peut couper ». | Corriger le mot. |

### 14.3 Ma propre erreur relevée en relisant
- J'ai écrit que tu jugeais Angleshot « sans âme ». Tes mots (conception, journal du 10 décembre, nuit 5) : « **pas l'âme d'un jeu** », avec « grave répétitif », « pas de défis qui ont du sens », « pas de stratégies », « on dirait un jeu fait par un prof de math pour un enfant ». Je n'ai jamais demandé ce que tu mettais dans « l'âme d'un jeu » : la question est posée.

### 14.4 Les autres documents (relus à la demande de l'adulte)
| # | Document | Ce qui ne va plus | Proposition |
|---|---|---|---|
| 23 | `passes-octalysis.md` 3.4 (le 1er quart d'heure) | « rien à lire », « 62° », « la ville en 3D », 1re tour à 0:12 : remplacé par le départ guidé (60° / 120°, 2D, bulles). | Le réécrire d'après le guide réel, avec les temps mesurés. |
| 24 | `conception.md` (tête et §0) | « Rien n'est publié sur main » ; « le vrai jeu sera fait par un autre Claude, sur un autre compte » ; fichiers listés sans MIRAGE. | Mettre à jour : MIRAGE publié, fait ici. |
| 25 | `conception.md` §3 (les 10 règles) | Règle 2 « deviner marche parfois » contre la règle ⛔ « aucune réussite au hasard » (venue après) ; règle 10 « argumenter = ranger des tuiles, bonus, pas obligatoire » contre la Tour (tout écrire). | Réécrire les 10 règles d'après les décisions récentes. |
| 26 | `CLAUDE.md` (ligne du jeu) | Décrit encore v3 et v4 comme si c'était le jeu ; « Les 3 premières fois, chaque lien se fait au doigt » sans le départ guidé. | La raccourcir : MIRAGE + où lire. |
| 27 | `CLAUDE.md`, règle n° 1 et « 2 points absolus » | Valent pour le jeu (conception §0). Mais « 32 mots par étape, 20 par phrase » (appli) contre « 6 mots par bulle » (jeu) : 2 règles de texte. | Écrire laquelle vaut dans le jeu. |
| 28 | `diagnostic.md` | « Aucun emoji (ni ⭐ ni 💪 : on ne fait pas un jeu) » : vrai pour l'appli ; le jeu, lui, affiche des étoiles. | Préciser « dans l'appli ». Les étoiles du jeu restent (jamais en creux, dashboard §9). |
| 29 | `source/jeu/index.html` | Disait « Monde 1 jouable » (2 mondes le sont). | **Corrigé.** |
| 30 | `maquettes.html` | Look « appli scolaire » jugé à jeter (§11.3), 3 univers, 5 paliers : plus le jeu. | Marquer « ancienne idée » en tête. |
| 31 | Les tests (`mirage-jeu.js`) | Le test du guide accepte 24 mots par bulle : il valide ce que la règle des 6 mots interdit. | Le régler sur la décision du n° 2. |
| 32 | §1 « un 5e qui n'a pas appris sa leçon » ; §12.1 « un élève de primaire qui n'a jamais entendu parler de ces angles » ; dashboard §2 « 5e, a décroché ». | Séparer « qui doit comprendre » (un enfant de 9 ans) et « qui doit avoir envie » (un ado de 13 ans) : `joueur-au-centre.md`, section 3. En attente de l'adulte. |


### 14.5 Tranché le 11 décembre (porte 4, `fiches/porte-4.md`, section 3)

Les contradictions 1, 2, 4, 5, 10, 11, 12, 14, 15, 19 et 20 sont tranchées par les stratégies S1 à S12 (`fonctions.md`). Ce qui est écrit plus haut et les contredit ne vaut plus.
