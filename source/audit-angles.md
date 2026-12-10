# Audit de l'Atelier des angles — décembre 2026

Point de départ : ton PDF (10 écrans, parcours dans l'ordre du sommaire).
Méthode :
- toutes les pages passées au robot (Playwright), en écran d'ordinateur (1280 px) et de téléphone (414 px) ;
- les 13 pas à pas relus étape par étape (137 étapes) ;
- le moteur « Exercice sur la figure » lu ligne à ligne ;
- 200 exercices « Au hasard » par figure, pour voir quelles règles ils utilisent.

Légende :
- 🔴 bloque ou décourage l'élève ;
- 🟠 gêne, embrouille ;
- 🟢 confort.

---

## 1. Tes 9 constats : cause trouvée et correction proposée

### 1.1 🔴 Le rond cache la mesure du rapporteur (Nature, étape « Mesure avec le rapporteur »)
- **Reproduit.** Le rond bleu (la poignée qui fait tourner [OB)) est posé pile sur la graduation, au rayon du rapporteur.
- **Cause.** La poignée reste à la même place, rapporteur affiché ou non.
- **Correction.**
  - Rapporteur affiché : la poignée sort du rapporteur, au bout de [OB), au-delà des chiffres.
  - Le rond devient un anneau creux et fin, pour qu'on voie au travers.
- Même vérification pour « Construire au rapporteur ».

### 1.2 🟠 « Lire un angle » : pas moyen de changer les mesures
- **Constat.** Les 5 figures (2 droites, 3 droites, angle plat partagé, parallèles, étoile) sont figées. Aucune poignée.
- **Proposition (choix à faire, question A).**
  - Un bouton « Nouvelles mesures » : les demi-droites tournent au hasard, en mesures rondes (de 5° en 5°), sans jamais créer d'angle trop petit à lire.
  - Ou des points qu'on fait glisser à la main.

### 1.3 🔴 « Impossible de trouver ^AOB^, ^COD^ avec ces données », sans aide
- **Reproduit** sur « Angle plat partagé » : on donne ^BOC^ = 54° et ^DOE^ = 28°.
- **Cause.** 2 inconnues dans la même égalité : ^AOB^ + 54° + ^COD^ + 28° = 180°.
  - Image : une balance avec 2 paquets inconnus. On connaît leur total (98°), pas le poids de chacun.
  - La fonction qui propose quoi ajouter (`fxMissing`) ne regarde que les petits angles qui ne sont ni donnés ni cherchés. Ici, il n'en reste aucun, donc elle ne propose rien.
- **Correction.**
  - Dire pourquoi : « ^AOB^ et ^COD^ sont dans la même égalité. Une égalité ne donne qu'un seul nombre. »
  - Montrer l'égalité avec ses 2 « ? ».
  - Proposer : « Donne aussi ^AOB^ » (un des cherchés devient donné), ou un grand angle (« Donne ^AOC^ »).
  - Un bouton qui le fait d'un toucher.

### 1.4 🟠 Les pastilles « Angles qui en regroupent plusieurs » embrouillent
- **Constat.** Sur l'angle plat partagé : 5 pastilles (^COE^ ^BOE^ ^BOD^ ^AOD^ ^AOC^). Sur l'étoile : bien plus. Sans dessin, l'élève ne sait pas où elles sont.
- **Correction.**
  - Les cacher par défaut, derrière « + Angles plus grands ».
  - Quand on survole ou touche une pastille, son arc s'allume sur la figure.
  - Les cacher tout à fait pour les figures où ils ne servent à rien.

### 1.5 🔴 Des règles pas encore vues (« Lire un angle » est en Partie 1)
- **Mesuré.** Sur 200 exercices « Au hasard » par figure de « Lire un angle » :
  - opposés par le sommet (pas encore vu) ;
  - angle plat partagé, angles collés qui s'additionnent (Partie 2) ;
  - Z / F des parallèles (Partie 3).
- **Aussi en avance.**
  - Les « mauvaises » raisons proposées au choix (« Un Z », « Triangle : 180° ») ne sont pas encore vues non plus.
  - Le pas à pas « Lire un angle », étapes 10 et 11, demande « adjacents ? opposés ? supplémentaires ? complémentaires ? » : ce sont les 4 notions de la Partie 2.
  - Le pas à pas « Somme et alignement », étapes 4 et 5, parle de **bissectrice** : elle n'arrive que 2 notions plus loin.
- **Correction (question B).**
  - Chaque notion connaît ses règles « déjà vues » : celles de sa notion et des notions d'avant, dans l'ordre du sommaire.
  - L'exercice au hasard n'utilise qu'elles.
  - Les raisons proposées au choix aussi.
  - Les étapes 10-11 de « Lire un angle » partent dans la Partie 2, à la fin d'« Opposés ».
  - « Somme » ne dit plus « bissectrice » : « deux angles coupés en deux parts égales (codées pareil) ».

### 1.6 🔴 Message d'erreur obscur : « Pas ici. Il faut deux droites qui se croisent. Les angles sont face à face. »
- **Cause.** Le message récite la condition de la règle. Il ne dit pas ce qui manque **sur cette figure**.
- **Correction.** Des messages qui parlent de la figure :
  - « Opposés ? Non : ^AOB^ n'a pas de partenaire face à face, parce que [OB) n'est pas prolongée. »
  - « Ici, A, O et E sont alignés : regarde la ligne droite. »
- Phrase courte. Le mot-clé en gras. Un seul conseil.

### 1.7 🔴 « 180-52-54-28 » ou « 120-49 » → « Écris un nombre »
- **Reproduit** dans les étapes (pas à pas et exercice sur la figure).
- **Plus grave dans « Préparer le contrôle ».** « 120-49 » est lu comme **120** : la réponse est comptée fausse, sans un mot.
  - Le programme enlève tout ce qui n'est pas un chiffre puis lit le début, et s'arrête au signe −.
- **Correction (les deux endroits).**
  - Accepter un calcul : + − × ÷ ( ), avec x, *, / et : acceptés aussi.
  - L'appli calcule et répond, par exemple :
    - « 180 − 52 − 54 − 28 = 46 ✓ » ;
    - « Ton calcul fait 74. Il manque un angle : 28° ».
  - Repérer les pièges dans le calcul : « Tu as utilisé 90 au lieu de 180 » ; un nombre qui n'est pas sur la figure.

### 1.8 🟠 « Remets la rédaction dans l'ordre » : présentation pas assez « contrôle »
- **Constat.** Les lignes sont rangées en liste numérotée. Les lignes « opposés » disent « (face à face) » : ce n'est pas le style du prof.
- **Correction.**
  - Trois cases fixes, comme dans « Préparer le contrôle » : **On sait que** / **Or** / **Donc**. L'élève y range les phrases.
  - On sait que : les données de la figure (A, O, E alignés ; ^BOC^ = 54°…).
  - Or : la règle du cours, la phrase officielle (« Un angle plat mesure 180°. »).
  - Donc : l'égalité, puis le calcul.
  - Supprimer « (face à face) » des rédactions. Il reste dans les explications, pas dans ce qu'on copie.
- **Où s'entraîner (tu le demandais).**
  - Un mode « Rédiger » dans « Exercice sur la figure » : « Au hasard » → directement la rédaction à ranger. Sur la figure de la notion ou sur la figure que l'adulte a construite.
  - Dans « Préparer le contrôle », la compétence « Rédiger » prend une figure, au lieu d'un texte seul.

### 1.9 🔴 « Touche l'angle par lequel commencer » : toucher le point O compte comme un angle
- **Cause.** Les zones à toucher sont des parts de tarte qui partent du sommet. Le sommet appartient à toutes les parts.
- **Correction.**
  - Zones en anneau : on ne compte pas un toucher à moins de 10-12 px du sommet ni d'un point nommé.
  - Un toucher près du sommet affiche : « Touche à l'intérieur de l'angle, pas sur le point. »
- **Message « On peut le trouver, mais il ne sert pas ici » :** pas clair. Il devient : « ^BOD^, on peut le calculer, mais il n'aide pas à trouver ^AOB^. Cherche un angle qui est dans la même égalité que ^AOB^. »
- **Autre petit défaut.** Si l'élève touche un autre angle juste, on répond « On commence par… » et on part sur un autre. C'est déroutant. Il faut suivre l'angle qu'il a choisi quand il est juste.

### 1.10 🔴 Étoile : les mesures se chevauchent au centre (« 108°108°… »)
- **Reproduit.** Quand on donne beaucoup d'angles : **17 chevauchements**. Les 5 « 108° » sont au centre, les étiquettes couvrent les lettres H, F, D.
- **Correction.**
  - Un placement d'étiquettes qui évite les autres étiquettes, les lettres et les traits : il essaie plusieurs distances et plusieurs côtés.
  - Si ça ne rentre pas : une étiquette plus petite avec un petit trait de rappel.
  - Un test automatique « aucune étiquette ne se chevauche » sur toutes les figures, pour que ça ne revienne pas.

### 1.11 🔴 Adjacents, pas à pas : « Et ici, sont-ils adjacents ? » ne tient pas compte de la figure modifiée
- **Cause.** La réponse est écrite à l'avance (« Non »). Or la page invite à réparer (« bouge le rond qui clignote pour rendre les angles adjacents »). L'élève fait ce qu'on lui demande, et l'appli le corrige à tort.
- **Correction.**
  - La réponse se recalcule sur la figure telle qu'elle est maintenant.
  - Si l'élève a réparé : « ✓ Tu l'as réparée : maintenant ils sont adjacents. Sur la figure de départ, ils ne l'étaient pas, parce que… »
  - Règle générale : toute question oui/non sur une figure qu'on peut bouger est recalculée. Sinon, la figure est bloquée pendant la question, avec un cadenas visible.
- **Autre défaut ici.** Les 3 questions « Et ici ? » ont toutes la réponse « Non ». L'élève apprend vite à toujours dire Non. Il faut au moins un « Oui », dans un ordre mélangé.

---

## 2. Autres problèmes trouvés

### 2.1 🔴 Sur téléphone, la figure disparaît pendant le pas à pas
- La carte de l'étape est **sous** la figure. À l'étape 10 de « Lire un angle », la figure est hors de l'écran : l'élève lit une question sur un dessin qu'il ne voit pas.
- **Correction.** Sur téléphone, la figure reste collée en haut (réduite), l'étape défile dessous. C'est déjà fait dans l'appli fractions pour « Des tablettes au tableau ».

### 2.2 🔴 Trop de boutons à la fois (règle « un écran = une action principale »)
- Carte d'étape : 8 commandes (Cacher le texte, Quitter, Lire à voix haute, Remettre la figure, Précédent, Suivant, Exercice sur cette figure, Copier pour le modifier) + 11 pastilles.
- Barre d'outils : Parallèles **11 boutons**, Triangle 10, Somme 8, Opposés 7.
- « Démarrer le pas à pas » est en haut **et** dans la carte « Pas à pas » (choix + Démarrer + Créer mon parcours). C'est le même geste à deux endroits.
- « Cacher les mesures » est dans l'en-tête **et** au-dessus du résultat. C'est le même réglage, mais on croit qu'il y en a deux.
- **Correction.**
  - Carte d'étape : Précédent / **Suivant** visibles. Le reste dans un menu « ⋯ ». Les outils de l'adulte (Copier pour modifier, Exercice sur cette figure) dans « Pour l'adulte ».
  - Barres d'outils : 3 ou 4 boutons de figure visibles, le reste dans « Plus de figures ».
  - Une seule entrée vers le pas à pas.

### 2.3 🟠 Ordre du sommaire
- « Nature et mesure » passe avant « Lire un angle ». Or « Nature » emploie déjà ^AOB^, sommet, côtés.
- **Proposition.** « Lire un angle » en premier. Son pas à pas commence déjà au tout début (« un angle se nomme avec 3 lettres »).

### 2.4 🟠 Parallèles : « Égaux : (d) et (d') sont parallèles »
- Sur une figure où on **sait** que les droites sont parallèles, la phrase met la conséquence à l'envers. C'est la réciproque, la règle qui sert à prouver qu'elles sont parallèles.
- **Correction.**
  - Parallèles données : « (d) // (d') : les angles alternes-internes sont égaux. »
  - La réciproque seulement quand la figure ne dit pas si elles sont parallèles.

### 2.5 🟠 Messages « Pas encore » sans contenu
- Après une mauvaise réponse : « Pas encore. Regarde bien la figure. », ou « Ce n'est pas ça. » (Préparer le contrôle).
- **Correction.** Toujours une piste liée à la réponse donnée. Avec le calcul tapé (1.7), on peut dire exactement ce qui cloche.

### 2.6 🟠 Opposés : lettres a, b, c, d et noms à 3 lettres mélangés
- « a = EOF, b = FOG… » : deux façons de nommer en même temps.
- **Proposition.** Garder a, b, c, d dans le pas à pas de découverte, et passer aux noms à 3 lettres dès l'exercice et la rédaction, comme au contrôle.

### 2.7 🟢 Petites choses
- Le rond (poignée) de (∆) couvre en partie son nom « (∆) » et le point M.
- La fiche mémo a la même petite image que « Lire un angle » sur le sommaire.
- « Mon élève » est le nom par défaut : inviter à mettre des initiales au premier test.

---

## 3. Plan proposé (par lots, tests à chaque lot)

| Lot | Contenu | Pourquoi d'abord |
|---|---|---|
| 1 | Bugs bloquants : calcul tapé (étapes + Préparer le contrôle), toucher le sommet, rond du rapporteur, étiquettes de l'étoile (+ test anti-chevauchement), question Adjacents recalculée, 3 « Non » | Ce qui fait abandonner tout de suite |
| 2 | Prérequis : règles « déjà vues » par notion, étapes déplacées (Lire 10-11, Somme 4-5), ordre du sommaire | Ne jamais demander ce qui n'a pas été appris |
| 3 | Messages : erreurs liées à la figure, « impossible » expliqué avec bouton, pastilles des grands angles repliées | L'élève comprend pourquoi |
| 4 | Rédaction On sait que / Or / Donc + mode « Rédiger » sur n'importe quelle figure + Préparer le contrôle avec figure | Ce que tu as aimé, en mieux |
| 5 | Allègement : carte d'étape, barres d'outils, figure collée sur téléphone | Un écran = une action |
| 6 | « Lire un angle » : nouvelles mesures | Variété |
| 7 | Rédaction : séparer **ce qu'on écrit sur la copie** et **ce qui aide à comprendre** (ex. « le petit carré code un angle droit » : utile, mais pas à écrire au contrôle). Demande de l'utilisateur, 6 déc. | L'élève sait exactement quoi recopier |
| Ensuite | Même audit sur l'appli fractions | Tu l'as demandé dans l'ordre |

## 4. Avancement
- **P1 fait (9 décembre) : entrer et se repérer** (les 2 applis ; ordre et raisons : `diagnostic.md`). Accueil à 3 portes (21 mots, 6 choses à toucher), barre du haut avec un vrai retour (la page d'avant, il dit où il mène), plus de rangée de 15 onglets ni de bannière, papier crème. Code commun `commun/nav.js` / `nav.css`. Test `commun/tests/nav.js` (4 bugs remis exprès, tous vus). Vérification après le lot : doublon « ‹ Accueil » + maison trouvé sur les captures et corrigé.
- **P2, tranches 1 à 3 faites (9 décembre) : un exercice du livre, de la photo à la rédaction, dans un seul outil.** Porte 1 = le nouveau Tableau dans l'appli (iframe chargée à la demande, sous la barre, hors ligne, repli si le fichier est téléchargé). « Aide-moi à trouver » : le guide de l'appli (raison, calcul, rédaction comme le prof) s'affiche **sur la figure du nouveau Tableau** (pas de 2e dessin : l'ancien fouillis n'est plus montré). Tests `tests/livre.js`, `tests/guide.js`. Relecture à froid (captures 414, 320, 896 couché regardées) : 3 défauts trouvés et corrigés — boutons de la carte pas branchés (« Suivant » ne faisait rien), figure pas recadrée dans la place laissée par la carte (JSXGraph remettait `position:relative`), carte qui restait défilée d'une étape à l'autre. Tranche 4 faite : `tests/banc-livre.js`, 6 exercices types du livre de bout en bout ; il a trouvé un oubli (angle droit codé coupé par une demi-droite : le guide ne le voyait pas, le carré ne se dessinait pas), corrigé. **P2 fait côté code** ; son test qui tranche (photo → rédigé < 5 min, sur tablette) reste à faire avec l'utilisateur (`diagnostic.md` 11.1). Suite : `diagnostic.md` 11.6 (P2 bis sans rien de visible, puis refonte du Tableau en maquette). Ancienne liste P2 bis (`diagnostic.md` section 10) : guide gardé au rechargement, noms de droites (d), réglages de l'appli transmis au Tableau, « 45° » → « Mesures ».
- **Corrections du prof du 7 décembre 2026** (11, 12, 13 p. 203 et 67 p. 209 ; photos pas dans le dépôt). Test : `tests/lot9.js`.
  - Ce que le prof a écrit :
    - 67 : « On sait que ^LKJ^ = 137° et ^IJK^ = 43° / ^LKM^ est supplémentaire avec ^LKJ^ donc ^LKM^ = 180 − 137 = 43° / donc ^IJK^ = ^LKM^ = 43° et ils sont correspondants ». Il a prolongé les droites pendant la correction.
    - 11 : marquer en rouge les angles correspondants à ^LEJ^ (2 sécantes, 2 réponses, en J et en P).
    - 12 : « On sait que ^BUS^ = 56° et (BN) // (US). ^ABN^ et ^BUS^ sont des angles correspondants. donc ^ABN^ = ^BUS^ = 56° ».
    - 13 a : « … sont correspondants, donc (BA) // (FE) ».
    - 13 b : « ^BAE^ = 95°, ^FEC^ = 96° … ^BAE^ ≠ ^FEC^, donc (AB) et (EF) ne sont pas parallèles ».
  - **11** : nouveau type de question **à toucher** dans Préparer (`type:"tap"`, `pairesTap`, 30 % des « Paires d'angles ») : 4 droites, l'angle orange, l'élève touche **tous** les correspondants puis « Valider (N angles) ». Chaque mauvais angle dit pourquoi : opposé ou collé au même carrefour, « de l'autre côté de la sécante (EP) », « pas de sécante commune ». « C'est juste, mais il en manque un : chaque sécante qui passe par le sommet en donne un. » Après une erreur, seuls les bons angles restent marqués. Clavier : Entrée / Espace. Feuille papier : « Marque en couleur… », corrigé avec la figure.
  - **67** : variante `partrif` de `GENS.probleme` (2 droites qui se coupent en T, côtés prolongés en pointillés) : a) ^TRI^ = 180 − ^ARI^, b) parallèles ou pas par le F. Le pas à pas « Dans un triangle » finit par la rédaction du chemin du F.
  - **12** : `parcalc` rédige « On sait que a = w° et (d) // (d'). a et b sont … Donc b = a = w°. »
  - **13 b** : partout où on conclut « pas parallèles » (parprouv, partri, parvoisin, partrif, modèle de l'onglet Parallèles, `GENS.rediger` cas `parnon`) : « a et b sont correspondants, mais a ≠ b. Donc … ne sont pas parallèles. 💡 ≠ : pas égaux. »
  - « Or » enlevé de la dernière étape qui l'avait encore (b-par3).
  - Vérifié : 300 questions à toucher refaites en géométrie (réponses, nom de l'angle orange, explications) ; 500 exercices 67 ; 2100 conclusions « parallèles ou pas » ; 6 bugs remis exprès, tous attrapés par `tests/lot9.js` ; toute la batterie ; captures 320 et 414 px.
- **Vérification après le lot 8** :
  - Bug corrigé (règle n° 1) : dans « Nature », « Lire un angle » et « Adjacents », l'exercice sur la figure écrivait « … sont supplémentaires » ou « … complémentaires » : des mots pas encore appris. Maintenant, avant leur atelier, le lien s'écrit avec l'égalité des angles collés (« ^AOB^ = ^AOC^ + ^COB^. »), comme le prof le fait aussi. Après leur atelier : le mot.
  - La « Règle nouvelle » des angles collés dit maintenant leur nom : « des angles **adjacents** (collés : même sommet, un côté commun) ». Le mot de la rédaction n'arrive plus sans explication.
  - Nouveau contrôle automatique (`tests/lot2.js`) : dans les 10 notions, aucun mot d'un atelier plus loin (supplémentaires, complémentaires, opposés, alternes, correspondants, bissectrice, adjacents) sans explication avant. Vérifié qu'il attrapait bien le bug.
  - Préparer le contrôle, « Remets la rédaction dans l'ordre » : la bulle 💡 (le sens du mot) est maintenant sous les cases, et sur la feuille imprimée. Avant, l'élève ne l'avait qu'à la correction.
  - Code inutile retiré (l'ancienne liste des règles « Or »).
  - Comparé de nouveau avec les corrections du prof (52 p. 207 : « … sont alternes-internes mais n'ont pas la même mesure » ; 40 p. 206 : « On sait que … sont alternes-internes et de même mesure donc (AH) // (CF) ») : même forme dans l'appli.
- **Lot 8 fait** (publié) : la rédaction **comme le prof**. Test : `tests/lot4.js` (chaque lien vérifié par le calcul), `tests/lot7.js`.
  - Constat (cours et corrections du prof : 24 et 26 p. 205, 7-8 p. 201, 40 p. 206, 52 p. 207, ex. 16, 20, 21, 25) : le prof n'écrit jamais « Or » ni la règle du cours. Il écrit « On sait que… », puis **le lien entre les angles** (« ^AOM^ et ^MOB^ sont complémentaires », « … opposés par le sommet », « … alternes-internes », ou l'égalité « ^AOE^ = ^AOB^ + ^BOE^ »), puis « Donc » et le calcul.
  - Toute l'appli suit ce modèle : modèles des notions, fiche mémo, exercice sur la figure (« Rédiger », ranger dans l'ordre), Préparer le contrôle, lexique, programme.
  - Ta demande : « l'élève comprend ce que ça signifie ». Chaque mot du lien a son sens dans la bulle 💡, juste dessous : « **Complémentaires** : leur somme fait 90° », « **Opposés par le sommet** : face à face, ils ont la même mesure », « **Adjacents** : collés, avec un côté commun »… Chaque modèle en a une (testé).
  - Ranger la rédaction : 3 cases « On sait que / *le lien* / Donc » (2 quand il n'y a pas de lien : bissectrice, triangle isocèle). Message si l'élève se trompe : « Cette ligne dit le lien entre les angles : elle vient juste avant « Donc ». »
  - Préparer le contrôle : nouvelle question « Quel est le lien ? » (choisir « … sont supplémentaires », « … opposés par le sommet »…, chaque choix expliqué) ; l'ordre des phrases a 2 ou 3 phrases.
  - Vérifié en calcul : 551 liens tirés au hasard, tous justes (supplémentaires = 180°, complémentaires = 90°, opposés / alternes / correspondants égaux).
- **Lot 1 fait** (publié) : calcul tapé, toucher un point, rond du rapporteur, mesures sans chevauchement, question « adjacents » qui suit la figure + Oui/Non mélangés. Test : `tests/lot1.js`.
- **Lot 2 fait** (publié) : étape « Règle nouvelle » avant une règle pas encore vue, raisons proposées déjà vues (2 choix au début du sommaire), étapes « Quelle relation ? » retirées de Lire, « bissectrice » retirée de Somme. Test : `tests/lot2.js`.
  - Ordre du sommaire gardé (Nature avant Lire) : Nature explique déjà sommet, côtés et nom AOB à sa 1re étape ; Lire travaille les figures chargées.
- **Vérification après le lot 7** (publié) :
  - Somme : les petits carrés dessinés (une part de 90°, ou le tout quand il fait 90°) n'étaient pas connus de « Exercice sur la figure » : la figure disait 90°, l'exercice l'ignorait. Corrigé (`m.geom().right`), vérifié par `tests/lot7.js`.
  - Le bouton « Seulement ce que j'écris » devient « 💡 Remontrer les aides » une fois touché : l'élève sait comment revenir, même le lendemain. Caché à l'impression.
  - Téléphone : le « : » partait seul en début de ligne (« … angle droit / : AOB = 90° »). Espace insécable avant : ; ? ! » et après « dans les étapes et les modèles (`frP`). Les calculs des modèles restent coupables : sinon « = 40° + 40° + 60° + 40° = 180° » sortait du cadre à 320 px (vérifié sur 24 modèles).
  - Question ouverte : la phrase du « Or » pour des angles adjacents n'est pas la même partout. → **Tranchée au lot 8** (comme le prof).
- **Lot 7 fait** (publié) : rédaction, **à recopier** et **pour comprendre** séparés.
  - Lignes On sait que / Or / Donc = seulement ce qui s'écrit sur la copie. Ce qui aide passe dans une bulle 💡 en italique, en dessous (trait pointillé).
  - Légende en bas de chaque modèle : « ✏️ À recopier » / « 💡 Pour comprendre : pas besoin de l'écrire ». Bouton « Seulement ce que j'écris » (gardé : `angles-copie`).
  - Complémentaires : « ^AOB^ est un angle droit » sur la copie, « le petit carré code un angle droit » en bulle. Somme : idem quand le total fait 90° (le petit carré est maintenant dessiné). Alignement : « 180° pile, pas 179° » en bulle.
  - Exercices sur la figure : la bulle accompagne la consigne « Range la rédaction… », jamais une ligne à ranger.
  - Test : `tests/lot7.js`.
- **Lot 6 fait** (publié) : « Lire un angle » → bouton **« Nouvelles mesures »**. Test : `tests/lot6.js`.
  - Les 5 figures (2 droites, 3 droites, angle plat partagé, parallèles, étoile) prennent d'autres ouvertures d'un toucher. Mêmes lettres, même exercice : « Je nomme », « Trouve le nom », « Quelle relation ? » et l'exercice sur la figure suivent.
  - Mesures rondes (de 5° en 5° ; étoile : sommets de 10° en 10° sur un cercle, donc des angles de 5° en 5°). Jamais d'angle de moins de 20°, jamais de « presque droit » (80° à 100°) sans le petit carré : on ne confond pas « ça a l'air droit » et « c'est droit ». Avec 3 droites, une fois sur deux, un vrai angle droit codé.
  - Entre 90 et 220 figures différentes par type. Les pas à pas prêts gardent la figure du livre ; un pas à pas de l'adulte garde la figure tirée.
  - En vérifiant en masse (800 figures), trouvé et corrigé un défaut des mesures de l'exercice sur la figure : environ 4 % des parallèles tirées posaient une mesure sur une lettre (« 110° » sur A). Cause : la hauteur d'un texte comptée trop petite de 2 unités, et un dernier recours qui ne vérifiait pas la place. Les autres notions n'étaient pas touchées (vérifié avant et après).
- **Lot 5 fait** (publié) : écrans allégés, figure visible sur téléphone. Test : `tests/lot5.js` (iPhone XR, les 10 notions).
  - Téléphone (2.1) : pendant le pas à pas, la figure **reste collée sous les onglets**, en plus petit (un tiers de l'écran). L'élève lit la question en voyant le dessin. Téléphone couché (écran bas) : la figure reprend sa place normale.
  - Une seule entrée (2.2) : le bouton « ▶ Démarrer le pas à pas » en haut de la notion, avec le choix du parcours juste à côté quand il y en a plusieurs (Nature, Bissectrice, Parallèles, Triangle). La carte du bas ne garde que « Bravo », « Reprendre » et « + Créer mon parcours » (adulte). En vue élève, elle disparaît quand elle est vide.
  - Carte d'étape : Quitter, Lire à voix haute, Voir la réponse, Précédent / **Suivant**. Le reste (Cacher le texte, Remettre la figure, Exercice sur cette figure, Copier pour le modifier) sous « ⋯ Plus ». Texte caché : « Montrer le texte » est dans la consigne même, pas dans le menu (un seul chemin).
  - Barres d'outils : Somme, Parallèles, Triangle replient leurs outils rares sous « Plus… » (Piège, Cacher la somme, Tout voir, Tourner, Construire, Rédiger, Remettre à zéro). Si un outil replié est allumé (par un pas à pas par exemple), « Plus… » s'ouvre tout seul : on voit toujours ce qui est actif.
  - « Cacher les mesures » : un seul interrupteur à l'écran (au-dessus du résultat). Celui de l'en-tête va dans Réglages, les deux restent liés.
- **Vérification après le lot 5** (publiée) : test étendu à 6 tailles d'écran (petit Android 320 px, iPhone SE, iPhone XR, tablette debout et couchée, téléphone couché).
  - Bug corrigé : « Texte plus grand » agrandit les onglets, la figure collée mordait dessus (6 px). Elle suit maintenant la hauteur réelle des onglets.
  - Bug corrigé : « Plus… » refermé se rouvrait au moindre geste sur la figure quand un outil replié était allumé. Il reste fermé ; une pastille bleue dit « un outil est allumé ».
  - Bug corrigé (ancien, trouvé par le nouveau test) : sur petit téléphone (320 px, et 375 px pour Supplémentaires), le lien « Notion suivante → » dépassait de l'écran. Il se coupe proprement maintenant.
  - Téléphone, clavier ouvert : la figure rapetisse et la case tapée est ramenée entre la figure et le clavier (un zoom avec 2 doigts n'est pas pris pour le clavier).
  - Le navigateur fait défiler en tenant compte de la figure collée (après « Suivant », touche Tab, case qui prend le clavier) : rien ne se cache dessous.
  - En plus (règle n° 1, jamais perdu) : un onglet touché par erreur en plein pas à pas ne fait plus tout perdre. Au retour : « ▶ Reprendre à l'étape N » (ou « Depuis le début »). Après « Exercice sur cette figure », le même bouton, et la carte « Bravo » propose de reprendre le pas à pas laissé.
- **Vérification après les lots 3 et 4** (publiée) : relecture du code et audit automatique de la règle n° 1 (`tests/regle1.js`).
  - Bug corrigé : « Je ne l'ai pas encore appris » comptait comme une erreur (notion en rouge « À revoir » dans le bilan, « 13/15 réussies »). Maintenant : rien d'enregistré, « 13/13 réussies · 2 pas encore appris », et l'entraînement propose « Voir la leçon d'abord » pour ces notions.
  - « Prochaine étape : l'entraînement va reprendre… » nomme maintenant les notions que l'entraînement choisit vraiment.
  - Nature : les choix « Pile 90° », « Plus ouvert » n'avaient pas d'explication → ajoutée.
  - Ranger la rédaction : la dernière ligne rangée par l'appli ne dit plus « Continue ».
  - Éditeur de parcours : une rédaction à ranger n'est plus appelée « plusieurs nombres ».
  - « Méthodes et lexique » est appelée « la page », pas « l'atelier ».
  - En plus : fin de pas à pas « ⭐ Du premier coup : N · Avec un coup de pouce : M ».
- **Lot 4 fait** (publié) : la rédaction comme au contrôle. Test : `tests/lot4.js`.
  - Rédaction à ranger dans 3 cases **On sait que / Or / Donc** ; « Or » = la phrase officielle du cours ; plus de « (face à face) ».
  - Chaque ligne est vérifiée tout de suite : « C'est la règle du cours : elle va après « Or ». D'abord « On sait que » : ce qu'on voit sur la figure. » 2 erreurs → « Ce n'est pas grave », la ligne est rangée pour l'élève, il continue.
  - Bouton **« Rédiger »** dans l'exercice sur la figure (toutes les notions à figure, et la figure construite par l'adulte) : un calcul, la règle de l'onglet d'abord ; « Un autre exercice » en redonne une.
  - Préparer le contrôle : les questions « Rédiger » ont toutes une figure (7 cas).
  - Règle n° 1 appliquée au style : une réponse pas encore juste n'est plus barrée ni en rouge, juste entourée en orange.
- **Lot 3 fait** (publié) : « l'élève n'est jamais perdu ni nul ». Test : `tests/lot3.js`.
  - Aides graduées dans une étape : 1re erreur = le calcul à compléter, 2e = « Presque. Il reste ce calcul : … », 3e = « Ce n'est pas grave, ça arrive » + la réponse à recopier.
  - Raison : une **autre règle juste** est acceptée (« ✓ Ça marche aussi ! »), vérifiée par le calcul. Chaque mauvaise raison dit pourquoi (« n'est pas dans un Z… », « il manque encore ^x^ ») et où regarder.
  - Toucher l'angle de départ : un autre bon départ que celui prévu → la suite de l'exercice **suit le choix de l'élève**.
  - Il manque une donnée (1.3) : le calcul bloqué est écrit (« ^COD^ + 90° + ^AOB^ = 180° : 2 inconnus, un calcul ne trouve qu'un « ? » à la fois »), bouton « + Donner ^AOB^ » qui répare en un toucher.
  - Angles plus grands (1.4) : repliés derrière « + Angles plus grands (n) ».
  - Parallèles (2.4) : « (d) // (d') : ces angles sont égaux », puis la réciproque expliquée (« c'est ainsi qu'on le prouve »).
  - Fin d'un exercice sur la figure : « Un autre exercice » (mêmes figure, autres données).
  - Test de départ : bouton « Je ne l'ai pas encore appris » (pas de correction, pas d'échec : « on l'apprendra dans l'atelier X ») ; écran de fin « Pas encore appris : c'est normal ». Score compté sur les questions tentées.
  - Entraînement : une question ratée revient, une pareille, en fin de série (3 au plus) : l'élève finit sur une réussite.

- **Tableau et stylo faits** (7 décembre 2026, demande : « avoir tout ce qu'il faut pour expliquer sur la tablette, peu importe la figure ; rallonger les traits, dessiner sur la figure ; une figure à main levée mise au propre, ou gardée à main levée avec les mesures »). Test : `tests/tableau.js`.
  - ✏️ sur chaque figure (stylo, règle accrochée aux points, prolonger un trait jusqu'aux bords en pointillés, gomme, 4 couleurs, annuler). Le doigt ne bouge rien de la figure tant que le stylo est ouvert. ✏️ se pose dans un coin libre : il ne cache jamais un nom de point ni une mesure.
  - Onglet **Tableau** : construire n'importe quelle figure de 5e (points, segments, droites, demi-droites, parallèles, angle droit), prolonger, colorier les angles (donné / à trouver), régler une mesure, renommer un point, toutes les mesures, puis « Exercice sur la figure » → pas à pas et rédaction comme dans les autres onglets. Exemples : sécante, 2 droites, 67 p. 209, triangle.
  - Main levée : dessiner au stylo, « Mettre au propre » (triangle d'un seul trait ou en 3, droites qui se croisent, trait qui part d'un autre) ; « Garder mon tracé » laisse le dessin à main levée devant, avec les mesures. Les mesures d'un dessin à main levée sont approchées : « Régler une mesure » donne la vraie valeur. Pas de cercles (5e : pas besoin pour les angles).
  - Figure en cours gardée toute seule sur l'appareil (la page qui se recharge ne la perd pas) ; « Mes figures » : enregistrer avec un nom (« 67 p. 209 »), rouvrir.
  - Trouvé en vérifiant et corrigé : le stylo restait ouvert après « Mettre au propre » (le doigt dessinait au lieu de toucher les angles) ; sur téléphone, la figure collée en haut cachait le bouton « Mettre au propre » (il est aussi dans la barre du stylo) ; la figure du Tableau était perdue au rechargement ; ✏️ cachait des textes dans 2 dessins des fractions.

- **Proposition « Trousse »** (7 décembre 2026) : `source/vision-trousse.md`. Ce qu'on prend à OpenBoard et à Epson, amélioré ; plan en lots T1 à T8 ; 8 questions à l'utilisateur. Rien de codé avant ses réponses.

- **Réponses de l'utilisateur sur la Trousse** (7 décembre 2026) : appareils variés selon les collègues (rien de propre à Epson) ; surtout l'AESH explique, mais l'élève doit pouvoir manipuler ; compas d'accord ; photo des pages en classe permise (elle reste sur l'appareil) ; chapitres suivants du prof pas connus ; les élèves tiennent les instruments mais certains les posent mal, et ça change chaque année → outils réglables selon l'élève ; « priorise » ; ça deviendra un atelier complet ; outils pour AESH : oui ; les 2 liens sont déjà partagés à des collègues (→ ne jamais casser une adresse ni un identifiant). Ordre choisi : lot A (élèves allophones), puis T1 (trousse commune, le stylet écrit / le doigt déplace), T2 (rapporteur aimanté), T3 (photo de l'exercice). Détail : `vision-trousse.md` section 9.
- **Lot A fait : élèves allophones** (7 décembre 2026, idée de l'utilisateur : un élève qui ne parle pas français ouvre le lien et choisit « Traduire la page » dans le navigateur). Test : `node commun/tests/traduction.js angles` (et `fractions`), depuis `source/`.
  - Les notations ne se traduisent pas : ^AOB^, (d), 35°, les lettres des points, les fractions (`translate="no"`, `noTr`). Sans ça, le traducteur peut changer « (d) » ou coller les lettres de ^AOB^ au mot d'à côté.
  - La voix (« Écouter ») parle la langue de la page traduite : elle lit la carte déjà traduite, avec une voix de cette langue si l'appareil en a une. Page en français : rien ne change.
  - « pile » (« 90° pile », « Pile 90° ») → « exactement » partout (34 fois ici, 29 dans les fractions) : un traducteur peut le rendre par « batterie ». « Tombe pile » → « tombe juste ».
  - Vérifié : un faux traducteur (comme Google : il entoure chaque texte, change la langue de la page) ; les 3 outils, le stylo, chaque pas à pas en entier (10 parcours, 58 étapes), Préparer, les « ? » de « Cacher les mesures », la voix ; aucune erreur. Le test attrape les bugs remis exprès (notations sans `translate="no"`, voix restée en français).
  - Limite : on ne peut pas tester le vrai Google Traduction ici (pas d'internet dans les tests). À essayer une fois en classe sur une vraie tablette : Chrome → ⋮ → Traduire.

- **T1 fait : Trousse commune + « le stylet écrit, le doigt déplace »** (7 décembre 2026, `vision-trousse.md` section 7). Test : `node commun/tests/trousse.js angles` (et `fractions`).
  - Le code du stylo n'est plus copié à la main dans les 2 applis : il est écrit une fois dans `source/commun/trousse.js` (+ `.css`) et recopié par `node commun/sync.js --ecrire`. `publier.sh` refuse une appli dont la copie a divergé (essayé : il s'arrête avec le nom du fichier).
  - Avec un stylet (iPad + Apple Pencil, tablette Samsung + S Pen, écran Windows + stylet) : on écrit directement sur la figure, sans toucher ✏️. Le doigt, lui, bouge la figure (le point B de l'angle, une part de la tablette) même quand ✏️ est ouvert. La main posée sur l'écran pendant qu'on écrit ne trace rien et ne bouge rien.
  - « Le doigt dessine aussi » (lien dans la barre du stylo) si on préfère dessiner au doigt aussi ; un toucher pour revenir.
  - **✓ Fini** : le stylet arrête d'écrire tout seul et déplace la figure. Toucher ✏️ le refait écrire. Trouvé en vérifiant après : sans ça, un collègue qui n'a **qu'un stylet** (certains tableaux interactifs) ne pouvait plus bouger un point (chaque toucher rouvrait ✏️).
  - Sans stylet : rien ne change (✏️ reste l'interrupteur). Beaucoup de vidéoprojecteurs interactifs envoient leur stylet comme une souris ou un doigt : là aussi, ✏️ comme avant.
  - Trouvé en testant et corrigé : un trait du stylo posé sur une part de tablette empêchait le doigt de toucher cette part (le trait prenait le toucher). Les traits du stylo ne prennent plus aucun toucher.
  - Vérifié : test qui fabrique des gestes stylet / doigt / souris (Playwright n'a pas de vrai stylet) ; il attrape les 3 bugs remis exprès (doigt bloqué, main posée qui compte, stylet qui n'ouvre pas ✏️). Captures 320 et 414 px de la barre en mode stylet. Limite : pas essayé sur une vraie tablette avec stylet ; à essayer en classe.

- **T2 fait : 📐 rapporteur aimanté** (7 décembre 2026, `vision-trousse.md` 4.1). Test : `node tests/rapporteur.js`.
  - Dans la barre ✏️, sur toutes les figures (Tableau compris) : « 📐 Rapporteur ». On le fait glisser près du sommet : il s'accroche (centre sur le sommet, 0 sur le côté le plus proche), le côté du 0 s'allume, la mesure s'écrit au bord (Nature : 50°). Le rond ↻ le tourne ; « Retourner » ; « Enlever ».
  - Une seule rangée allumée (celle qui part du 0 posé sur le côté), l'autre en gris : on ne peut plus lire la mauvaise rangée par erreur.
  - On bouge la figure (✓ Fini, puis le point B) : le rapporteur reste et lit la nouvelle mesure.
  - Tracer un angle : toucher la rangée à 120°, « Tracer » → le côté est dessiné depuis le sommet.
  - **Réglages pour chaque style d'élève** (« Réglages du rapporteur », gardés sur la tablette) : « 2 rangées » (le vrai rapporteur, quand l'élève est prêt) ; « De 10 en 10 » (rapporteur simple, pour comprendre l'idée) ; « Lis toi-même » (« ? » au bord, l'élève tape ce qu'il lit ; « C'est l'autre rangée… », « Presque. Compte les petits traits… », au 3e essai « Ce n'est pas grave : c'est 50°… » ; les mesures de la figure se cachent pendant ce temps, puis reviennent) ; « Aimant fort » (par défaut : pour l'élève qui pose mal, il se cale et se tourne tout seul ; aimant faible : l'élève le place et le retourne lui-même).
  - Trouvé en testant et corrigé : un côté horizontal (0°) n'était pas reconnu (0 compté comme « rien ») ; un nom d'aide (`n360`) existait déjà dans l'appli et bloquait tout le chargement (les aides de la Trousse ont maintenant un nom à elles) ; en « Lis toi-même », la figure écrivait la réponse à côté ; à 320 px, chiffres trop petits et barre trop chargée (couleurs et « Tout effacer » retirés en mode rapporteur).
  - Vérifié : test à 414 et 320 px (aimant, aimant faible + Retourner, Lis toi-même et ses messages, Tracer à 120° mesuré, figure bougée, réglages gardés, rien ne déborde, posé sur les 14 points de toutes les figures) ; il attrape les bugs remis exprès. Captures 320, 414, 1024 px regardées. Les fractions n'ont pas de rapporteur.
- **T3 fait : 📷 photo de l'exercice dans le Tableau** (7 décembre 2026, `vision-trousse.md` 4.2). Test : `node tests/photo.js`.
  - Geste : « Plus… » → « 📷 Photo de l'exercice » → l'appareil photo (ou une photo déjà prise) → 4 ronds à glisser sur les coins de l'exercice → « Redresser ». La page prise de biais devient un rectangle, en fond du Tableau.
  - Dessus : points, traits, angles, ✏️, 📐. « Plus pâle » quand la photo gêne la lecture. « Enlever la photo » (« Annuler » la remet). « Mettre au propre » la garde.
  - Préparer à l'avance : une figure qui n'a que la photo s'enregistre (« Mes figures »).
  - Vie privée : la photo reste sur l'appareil (rangement du navigateur, IndexedDB), jamais dans le stockage local, jamais envoyée, jamais dans le dépôt. Effacée de l'appareil quand plus aucune figure ne l'utilise.
  - Trouvé en testant et corrigé : « Enregistrer » et « Nouvelle figure » étaient grisés avec une photo seule ; une figure ouverte sur un autre appareil perdait sa photo sans rien dire (maintenant : « La photo n'est pas sur cet appareil… ») ; des ronds croisés (posés sur le coin d'en face) donnaient une photo à l'envers (maintenant remis dans l'ordre).
  - Vérifié : fausse photo fabriquée dans la page (feuille de biais, une pastille de couleur par coin) → redressée, chaque pastille dans son coin ; rechargement ; rangement de l'appareil (1 photo, puis 0 quand elle est enlevée) ; ronds croisés ; figure « photo seule » enregistrée puis rouverte ; photo absente ; recadrage à 320 et 414 px ; 7 bugs remis exprès, tous attrapés. Batterie complète des 2 applis : 33 tests verts. Captures regardées.
  - Pas encore : l'échelle en vrais cm (avec la règle graduée, T4). Pas testé sur une vraie tablette avec l'appareil photo.
- **T4 fait : 📏 règle graduée et 📐 équerre** (7 décembre 2026, `vision-trousse.md` 4.3). Test : `node tests/regle.js`.
  - Règle (dans ✏️) : en glissant, une règle graduée suit le doigt et la longueur s'écrit (« 5,1 cm »), au millimètre. « Mettre à 6 cm » : le trait fait exactement 6 cm. Toucher un trait de la figure : sa longueur s'écrit dessus (« 6,5 cm », de point à point).
  - Échelle de la photo (reste de T3) : « Échelle (photo)… » → « ce trait mesure en vrai 13 cm » : toutes les longueurs suivent. Gardée avec la figure du Tableau ; « Annuler » la remet.
  - Équerre (📐 ; le rapporteur a maintenant son icône, un demi-disque) : posée près d'un trait, son bord se cale dessus ; glissée, elle reste sur le trait ; près d'un point, son coin va au pied du point. « Tracer la perpendiculaire ». « ↕ Retourner », le rond ↻.
  - Parallèle comme en classe : « ∥ Parallèle : glisser » pose une règle qui ne bouge plus, l'équerre glisse contre elle jusqu'au point, « Tracer la parallèle ». « ▶ Montre-moi » fait le glissement tout seul (animation, ou tout de suite si l'appareil demande moins de mouvement).
  - 2 doigts = tourner le rapporteur et l'équerre.
  - Premier tutoriel (T9 en avance) : un « ? » dans la barre de la règle, de l'équerre et du rapporteur. 3 étapes courtes, la zone éclairée, rien qui s'ouvre tout seul ; le « ? » brille une seule fois, à la 1re utilisation.
  - Vérifié : `tests/regle.js` à 414 et 320 px ; 7 bugs remis exprès (pas de millimètre, pas d'aimant au point, pas de 2 doigts, mauvaise direction tracée, échelle pas gardée, équerre qui quitte son trait, pas de mesure au toucher), tous attrapés ; batterie complète des 2 applis : 34 tests verts ; **vrais gestes** (toucher envoyé par Chrome, écran d'iPhone XR) : règle au doigt, toucher [AB] = mesure, équerre glissée jusqu'au pied de C, 2 vrais doigts = 30° de rotation sans zoom de la page, « ? » et « J'ai compris » au doigt. Captures regardées (320, 414 ; fractions inchangées).
  - Corrigé en regardant : icône du rapporteur qui passait à la ligne, « OK » seul sur une ligne, « ? » décentré, zone du tutoriel cachée sous les onglets, nom `trAt` déjà pris par la traduction (→ `trGo`), message « le bord du haut » faux si l'équerre est tournée (→ « le grand bord »).
  - Pas fait : zoom à 2 doigts (T6). Pas testé sur une vraie tablette.
  - Exemple, ce que l'élève voit : exemple « Un triangle », il touche [AB] avec la règle : « 6,5 cm » s'écrit sous le côté. Il prend l'équerre, la glisse vers C : elle s'arrête au pied de C. « Tracer la perpendiculaire » : la hauteur issue de C.
- **Vérification après T4** (7 décembre 2026, relecture de tout le code nouveau, cas « photo seule »). 1 manque, 1 effet de bord, 4 détails ; chacun a un test qui l'attrape (vérifié en remettant le bug) :
  - 🔴 **Photo seule** (Tableau sans figure, le cas pour lequel l'échelle est faite) : l'équerre ne pouvait se caler sur rien (elle ne voyait pas les traits faits à la règle), « Tracer » restait grisé ; toucher un trait fait à la règle ne le mesurait pas. Maintenant les traits faits à la règle ou à l'équerre comptent (`inkSegs`, `sqSegs`).
  - 🟠 Effet de bord de cette correction, trouvé par le test : posée près du croisement de [AB] et de la perpendiculaire déjà tracée, l'équerre prenait la perpendiculaire. Maintenant **la figure d'abord** (un trait à la règle seulement s'il n'y a rien de la figure aussi près).
  - 🟠 « Échelle (photo)… » proposé sur les 12 autres figures, où il n'y a jamais de photo (et l'échelle n'y était pas gardée) : maintenant seulement dans le Tableau. Une ligne de moins dans la barre.
  - 🟢 Échelle sur un trait de quelques pixels : la règle dessinait des milliers de graduations. Maintenant un message : « Trace un trait plus long… ».
  - 🟢 « Montre-moi » sans point sur le chemin : le message parlait d'un point. « Montre-moi » touché 2 fois : 2 animations l'une sur l'autre (l'équerre allait trop loin). Un doigt posé pendant l'animation : maintenant il reprend la main.
  - 🟢 Tutoriel de la règle, étape 2 : parlait de « Mettre à … cm » avant que la case existe (« Après un trait : … »). Le tutoriel se ferme si la page change (bouton retour).
  - Relu sans problème : textes (pas de « pile », pas de mot dur, une idée par phrase), notations `translate="no"` (longueurs, graduations), aucune donnée d'élève (`trousse-aide` ne garde que les outils déjà vus), anciennes figures du Tableau (sans `cm`) qui s'ouvrent, « Mettre au propre » qui laisse de côté les traits de mesure.
- **T4 bis fait : des instruments faciles à prendre en main + « Mettre au propre » partout** (7 décembre 2026). Retour de l'utilisateur sur sa tablette (Nature, triangle tracé à la règle, rapporteur posé) : « pas instinctif ni pratique… j'arrive pas à l'enlever… ni à modifier son emplacement… il sort de l'écran… pas de proposition pour mettre le dessin au propre ». Ce n'était pas une erreur d'utilisation : 9 défauts de conception.
  - 🔴 ✏️ fermé, le rapporteur et l'équerre étaient **figés** (on ne pouvait ni les bouger ni les enlever). Maintenant ce sont des objets posés sur la feuille : on les glisse, ✏️ ouvert ou fermé.
  - 🔴 **Enlever** était caché : ✏️ → choisir l'outil → « Enlever » en bas de la barre. Maintenant un **✕** dessiné sur l'instrument (et « Enlever » reste dans la barre). Un **↻** dessiné aussi (tourner), et 2 doigts.
  - 🔴 **Sortait de l'écran** (le rond ↻ aussi, impossible à reprendre). Maintenant, lâché, il revient dans le cadre (`prFit`, `sqFit`) : libre = ramené dedans, sans rétrécir ; accroché à un point près du bord = il garde le point et rétrécit (jusqu'à 56 unités ; revenu au milieu, il reprend sa taille). ✕ et ↻ toujours dans le cadre, jamais l'un sur l'autre (`prBtns`, `sqBtns` : plusieurs places essayées, aussi au bout du diamètre).
  - 🟠 Un toucher **à côté** de l'instrument le faisait sauter sous le doigt (✏️ ouvert, outil rapporteur) : on ne pouvait plus bouger la figure. Maintenant seul un toucher **sur** l'instrument le prend ; à côté, c'est la figure. Un rond de la figure sous l'instrument gagne (on peut toujours bouger B). Pas de clic qui passe à la figure juste après un geste sur l'instrument.
  - 🟠 Dans Nature, **2 rapporteurs** possibles (celui de la notion et celui de la Trousse). Maintenant un seul : l'un enlève l'autre (`m.inkInstr`, `m.inkRemove`).
  - 🟠 L'aimant du centre n'attrapait qu'à 22 unités (≈ 16 px sur un téléphone de 320 px) : 30 maintenant.
  - 🟠 Consigne : « ✕ l'enlève » disparaissait une fois le rapporteur accroché. Maintenant « Fini : ✕ l'enlève. » reste.
  - 🔴 **« Mettre au propre » seulement dans le Tableau**. Maintenant aussi dans la barre ✏️ de chaque figure, dès qu'il y a un trait (stylo ou règle) : la figure de la notion (ses lettres) + les traits deviennent une figure du Tableau (`inkPropre` : `m.geom()` ou, sans lui, les traits et lettres du dessin, `svgGeom`) ; on y arrive tout seul ; angles mesurables, réglables (« Régler une mesure »), Exercice sur la figure. L'ancienne figure du Tableau revient avec « ↶ » (le message le dit).
  - 🔴 Dans le Tableau, « Mettre au propre » **remplaçait** la figure (exemple ou photo + figure déjà faite). Maintenant il **ajoute** : un bout près d'un point = ce point, un bout sur un trait = un point de ce trait, un trait repassé n'est pas doublé ; message « Au propre : 1 point en plus, 4 traits en tout ».
  - Trouvé en relisant « Mettre au propre » : une droite qui passe par 3 points (A, O, B d'un angle plat, les 2 droites des Opposés) ne gardait que son 1er morceau [AO]. Maintenant du 1er au dernier point, les points du milieu posés dessus (sur 2 droites = au croisement), sans boucle possible. Le petit carré d'angle droit (`m.geom().right`) arrive aussi dans le Tableau.
  - Test : `node tests/instruments.js` (414 et 320 px ; Nature, Adjacents, Supplémentaires, Opposés, Complémentaires, Parallèles → Tableau). **13 bugs remis un par un, 13 attrapés** : instrument figé ✏️ fermé, pas de retour dans le cadre, ✕ sans effet, ✕ hors de l'écran au bord, clic qui passe à la figure, consigne sans ✕, aimant à 22, « Mettre au propre » qui remplace, trait doublé, 2 rapporteurs, droite à 3 points coupée, angle droit perdu (et ↻ au bord : mutation sans effet sur ce cas, le ↻ a déjà sa place).
  - **Vrais gestes** (Chrome, écran d'iPhone XR, toucher envoyé par le navigateur) : ✏️ fermé, rapporteur glissé au doigt (la page ne défile pas, la figure ne bouge pas), lâché près de O = accroché, 2 doigts = il tourne, le rond B à côté se bouge, ✕ au doigt = enlevé.
  - Captures regardées à 320, 414 et 1024 px : ✕ et ↻ visibles, rapporteur ramené dans le cadre, figure de Nature + triangle dans le Tableau.
  - `tests/regle.js` ajusté : son geste à 2 doigts commençait **à côté** de l'équerre (avant, elle sautait sous le doigt : c'est ce qui est corrigé) ; il part maintenant de dedans, et tourne loin de la perpendiculaire déjà tracée (sinon l'aimant la recale dessus, à 12° près, comme prévu).
  - Pas fait (à voir avec toi) : la règle (✏️ → 📏) reste un outil de tracé, pas un objet posé ; ton retour « même chose pour la règle » attend tes précisions.
- **Étiquettes lisibles fait** (7 décembre 2026). Retour de l'utilisateur avec une capture du Tableau (grand triangle + petite figure serrée : « 102° » sur « 106° », « 77° » sur « 73° », I sur 78°, H sous 28) : « des lettres se chevauchent ou chevauchent les constructions… elles devraient être auto-adaptatives… il y aura encore beaucoup d'erreurs de ce type ». Il a raison : rien ne vérifiait ça.
  - 🔴 Mesuré avant correction, par le nouveau détecteur (`tests/etiquettes.js`) : **173 figures du Tableau sur 203** avaient un texte sur un autre ou sur le rond d'un point. Causes : mesures posées à une distance fixe du sommet sans regarder autour ; lettres à 20 du point sans regarder les autres lettres ; une lettre au-dessus de son point décalée de 6 vers le bas (`y+6`, reste d'un texte aligné sur sa ligne de base) : à moitié sur le rond. Les notions, points poussés aux extrêmes : 4° sur 4° (Somme), 10,5° sur 10,5° (Bissectrice), C sur N sur F (Parallèles), lettre A sous son rond (Triangle).
  - Références suivies : la méthode des cartographes (Christensen, Marks, Shieber, *An empirical study of algorithms for point-feature label placement*, ACM TOG 1995) ; `autoPosition` des étiquettes de JSXGraph (logiciel de géométrie dynamique).
  - Fait : `labPlace` (Tableau : lettres et mesures placées ensemble ; une mesure reste dans son angle, vue depuis son sommet, sinon plus petite, sinon reliée à son angle par un trait de rappel) ; `labTidy` (toutes les figures, après chaque dessin : seul ce qui gêne bouge, à la place libre la plus proche).
  - Après : **0 chevauchement sur 395 figures** (notions au départ et points bougés au hasard 20 fois chacune, exemples du Tableau, 200 figures du Tableau au hasard) ; textes sur un trait : de 182 à 7 dans le Tableau. Captures regardées (figure de la capture refaite, Somme 4°, Parallèles, Triangle, Bissectrice), avant / après.
  - Le test attrape les bugs remis : **6 sur 6** (pas de rangement après dessin, rangement sans collision, Tableau sans collision, Tableau sur les points, et le Tableau qui laisserait du travail au rangement de secours : `m.tidy` doit valoir 0) ; la lettre décalée de 6 n'a plus d'effet (le placeur vérifie la vraie place). Batterie complète verte (37 tests).
  - Limite honnête : une figure minuscule (4 angles dans un carré de 40 unités) ne peut pas tout loger dedans : les mesures vont à côté, reliées par des pointillés courts. Agrandir la figure reste plus lisible (idée : un bouton « Agrandir la figure » dans le Tableau, lot T6).
  - Repéré pour le lot suivant (« instinctif », WCAG 2.2 : cibles d'au moins 24 px) : le ✕ des instruments ne se touche que sur 23 px environ à 320 px ; l'agrandir demande d'écarter ✕ et ↻.
- **Séance réelle du 8 décembre (ancien Tableau, tablette) et délégation de la conception.** Photo envoyée par l'utilisateur : figure refaite à côté d'un élève.
  - 🔴 Lettres différentes de l'exercice : l'adulte était perdu (la 📷 photo de l'exercice, cachée dans « Plus… », n'a jamais été essayée).
  - 🔴 Il voulait ^HJE^, l'appli a colorié ^CJE^ (99°) puis ^EJD^ (81°). Cause : J créé au croisement de (CD) et (EF) ; [HG] passait par J à l'œil, mais `onLine` ne connaissait pas J sur [HG] (`m.geom`, `fxModel` : les demi-droites viennent des points déclarés sur chaque trait). Les angles avec H et G en J n'existaient pas.
  - Décision de l'utilisateur : « je te délègue 100 % de la conception ». Tous supports, hors ligne, l'élève ou l'adulte manipule. Il veut un guide qui aide vraiment à trouver et justifier, comme un cerveau hors ligne. → `source/plan-produit.md` (étapes E1 à E6, gel des nouveaux outils).
- **Vérification après les v2 et v3 du proto** (8 décembre 2026, « Erreur, oubli, incohérence ou autre. »). Tout relu, tous les outils essayés au doigt dans les cas qu'on ne teste pas d'habitude.
  - 🔴 **Perpendiculaire à un segment dont le pied tombe au-delà du bout** : le pied n'existait pas pour le moteur (pas de croisement entre le segment et la droite) : ni point, ni petit carré, ni angles. Au collège, on prolonge le segment en pointillés. Corrigé : le moteur garde ce croisement (`alwaysIntersect`, seulement pour un pied), le segment est prolongé jusqu'au pied en pointillés, le carré est là.
  - 🔴 Trouvé en relisant ma correction : avec 2 pieds, un de chaque côté, le 2e était mesuré depuis le bout déjà déplacé : le segment pouvait être **raccourci**. Corrigé (tout est mesuré depuis les bouts d'origine).
  - 🟠 Toucher le pied (dans le coin du petit carré) donnait la voix « angle droit » au lieu de choisir le point. Le carré ne prend le doigt qu'à plus de 7 px du pied.
  - 🟠 Un croisement choisi disait « Glisse-le pour le bouger » (il ne bouge pas tout seul). Maintenant : « C'est un croisement : il suit ses droites. »
  - 🟠 La fenêtre Renommer restait ouverte après ↶ / ↷ (sur un point qui n'existait peut-être plus). Fermée.
  - 🟠 Panneau « Plus » ouvert : toucher la feuille posait un point derrière le panneau. Maintenant le toucher ferme le panneau, comme un menu, et ne fait rien d'autre. Le bouton dit s'il est ouvert (`aria-expanded`, lecteur d'écran) et se grise un peu.
  - 🔴 Trouvé par le test au hasard (figure n° 13, 414 px) après avoir élargi les marges : **la lettre E écrite sous la consigne**. Cause : une bascule. La consigne passait à 1 ligne, E sortait de dessous, ses mesures ne tenaient pas, une 🔍 apparaissait, la consigne repassait à 2 lignes (on ne replaçait qu'une fois). En plus, en déplaçant la feuille, la consigne sautait entre 1 et 2 lignes (mauvais pour l'attention). Corrigé : la consigne a toujours la hauteur de 2 lignes.
  - 🔴 Trouvé par le test à 320 px : **🔍 tournait en rond**. 4 touchers zoomaient de plus en plus près, au 5e la figure était « plus d'à moitié hors de l'écran », alors la 🔍 la remettait en entier au milieu, et on recommençait. Corrigé : la 🔍 ne recule que si les sommets où il manque des mesures sont hors de l'écran ; sinon elle s'en approche. 🟠 Il faut encore 7 touchers à 320 px pour voir les 16 mesures de EFGHDI : à améliorer (montrer plus de sommets à chaque toucher).
  - 🟠 Regardé à 320 et 414 px : « ⌂ toute la figure » collait les points D et F aux bords de l'écran ; leurs perpendiculaires ressemblaient au cadre de la page. Marges des côtés 28 → 44 px.
  - 🟢 Le message de « 45° » disait « Zoome pour voir les autres » : il dit aussi la 🔍.
- **Étape E1 « figure juste » (8 décembre 2026)** — `source/proto/tests/e1.js` (55 vérifications, 414 et 320 px) + `proto.js` + `installer.js`.
  - Fait : trait tracé à moins de 10 px d'un point = il passe par lui pour toujours (`thru`, `L.via` / `L.pin`) ; angle par 3 points (^HJE^), aussi un angle fait de plusieurs petits (`bigs`) ; « Autre lettre » après un point nouveau, lettres libres en boutons ; Lexend dans le fichier ; Tableau gardé hors ligne par le service worker des angles.
  - 🔴 Trouvé par l'ancienne batterie à 320 px : **clic fantôme**. Toucher C avec Renommer ouvrait la fenêtre sous le doigt, le « clic » qui suit le toucher tombait sur la lettre Q : C devenait Q tout seul. Corrigé (`ghost` : 400 ms sans toucher), test ajouté.
  - 🟠 Regardé à 320 px : la fenêtre des lettres cachait le point qu'on renomme. Corrigé (`renSpot`, rond pâle sur le point) ; trouvé ensuite par le test : la feuille restait décalée après la fermeture → elle revient (`renPan`).
  - 🟠 Le test hors ligne passait même sans la correction (le cache normal du navigateur rouvrait la page) : adresse avec `?hors-ligne`, il attrape maintenant l'ancien service worker.
  - Bugs remis exprès : 9 sur 10 attrapés par `e1.js` ; le 10e (clic fantôme) par `proto.js` à 320 px.
  - Limite : le Tableau est vérifié dans Chrome (Android, PC). Safari (iPad) n'existe pas ici : le « test de 2 minutes » de l'utilisateur le vérifie.
- **Vérification après E1** (8 décembre, « Vérifie si pas d'erreur… » ; test de 2 minutes réussi par l'utilisateur sur les 5 étapes).
  - 🔴 Perpendiculaire par J à (HG), quand (HG) passe par J grâce à E1 : un 2e point était créé sur J (`onL` ne connaissait pas `via`). Corrigé.
  - 🔴 Dans ce cas, pas de petit carré : d'autres droites passent entre la perpendiculaire et (HG), l'angle droit n'est pas un « petit » angle. Carré codé quand même dans son coin.
  - 🔴 (ancien) Une figure de plus de 200 objets n'était construite qu'en partie (limite de la boucle de `build`). Corrigé.
  - 🟠 Effacer un segment effaçait aussi un point qui existait avant lui (posé dessus parce que le segment passait par lui). Il reste maintenant (`was`).
  - 🟠 Un point déjà sur un trait, tout près d'un nouveau segment : le segment ne passait pas par lui. Il devient le croisement des deux.
  - 🟢 H, J, puis H de nouveau : « H et H sont du même côté » → « H est déjà touché ».
  - 🔴 Un segment dont les 2 bouts sont déjà sur d'autres traits, tracé près d'un croisement, ne passait pas par lui (le bug ^HJE^ en plus rare). Maintenant un bout va au croisement de son trait et de la droite qui passe par le croisement.
  - Reste : les 2 bouts du segment sont eux-mêmes des croisements (aucun ne peut bouger) : le segment ne passe pas par le 3e croisement. Très rare.
  - 🟢 Le test « un doigt qui glisse déplace la feuille » échouait 1 fois sur 3 environ (73, 46 au lieu de 80, 50 : toujours le 1er des 12 mouvements perdu au démarrage, selon la charge de la machine ; sur un téléphone, 7 px de retard, invisible). Le test demande maintenant que la feuille suive au moins 85 % du doigt, jamais plus.
  - 🟢 Pas encore de tutoriel pour les outils du proto (une phrase de consigne seulement) : la règle « chaque outil a son tutoriel » sera tenue au portage dans l'appli (`trTuto`).
  - Test `source/proto/tests/proto.js` : section 3 ter (pied au-delà de B, 2 pieds, toucher le pied, Renommer + ↶, « Plus » ouvert + toucher, aucun point à moins de 40 px des côtés) : 165 vérifications à 414, 320 et 896, 60 figures au hasard × 3 zooms. **11 bugs remis un par un, 11 attrapés** : pied invisible, pas de pointillés côté A, ancien calcul qui raccourcit le segment (attrapé seulement après l'ajout du cas « un pied dans le segment près de B » : le 1er test ne le voyait pas), toucher le pied = voix du carré, « glisse-le » pour un croisement, Renommer ouvert après ↶, point posé derrière « Plus », `aria-expanded` figé, consigne qui change de hauteur, 🔍 qui recule, marge de 28 px.
  - Captures regardées (320, 414, 896) : 2 pieds de part et d'autre de [AB] (pointillés, 2 carrés), le pied F choisi (« C'est un croisement : il suit ses droites. »), panneau « Plus » ouvert, ta figure après 🔍, G choisi, perpendiculaire + parallèle.
- **Proto du Tableau, v3 : les outils du collège** (8 décembre 2026, « Tu peux continuer », pendant que l'utilisateur teste la v2). Ce qui manquait pour refaire un exercice de 5e : pas de perpendiculaire, pas de parallèle, pas moyen de changer une lettre ni d'effacer (seulement ↶).
  - Butiné : Excalidraw / tldraw (les outils rares sous « plus », en grand avec leur nom), GeoGebra (perpendiculaire et parallèle = une droite + un point, dans n'importe quel ordre ; effacer emporte ce qui dépend de l'objet), collège (petit carré pour l'angle droit, flèches des parallèles comme dans l'ancien Tableau).
  - Fait : bouton **Plus** (Perpendiculaire, Parallèle, Renommer, Effacer) ; « Mesures » devient le rond **45°** en haut. Perpendiculaire et parallèle tenues par le moteur : vérifié en glissant C, toujours 90°.
  - Trouvé par le test au hasard : 🟠 la 2e ligne de la consigne (« 🔍 : voir les mesures cachées ») arrivait après le placement des lettres : la lettre D pouvait finir sous la consigne. Corrigé (on replace une fois).
  - Regardé à 320 et 414 : panneau Plus (2 × 2 gros boutons, lisibles), fenêtre « Nouvelle lettre pour C » (lettre prise : « Il y a déjà un point A. Choisis une autre lettre. »), perpendiculaire + parallèle (carré en D, une flèche par droite). 🟢 Le panneau ouvert cache le bas de la figure le temps de choisir (il se ferme dès qu'on choisit).
  - Test : 140 vérifications à 414, 320 et 896 ; **8 bugs remis, 8 attrapés** (pas de pied, perpendiculaire pas tenue, « 90° » en plus du carré, renommer sans les angles coloriés, effacer sans ce qui dépend, consigne qui grandit après le placement, pas de flèches, parallèle par un point de la droite).
- **Proto du Tableau, v2 : retours de l'utilisateur sur iPhone** (8 décembre 2026, 3 captures du proto en ligne : « pas mal, mais… tu rechercheras le reste »).
  - 🔴 « Un rectangle bleu apparaît » : le cadre que Safari dessine autour d'un élément « sélectionnable au clavier » ; JSXGraph en met sur chaque trait et chaque point (24 éléments). Corrigé : clavier JSXGraph coupé (`keyboard:{enabled:false}`), plus aucun élément sélectionnable ; en plus, pas de sélection de texte ni de menu « copier » au doigt long (iOS).
  - 🔴 « J'ai touché F sans le vouloir en voulant déplacer l'écran : la figure a changé ». Maintenant **un point se choisit d'abord** (le toucher : ses angles s'affichent, un rond pâle le montre), **puis se glisse** ; un doigt posé sur un point pas choisi déplace la feuille (vérifié : F ne bouge pas, la feuille glisse de 40, 30). ↶ répare toujours.
  - 🟠 « Voir les 11 mesures cachées apparaît même quand je suis sur une autre figure ». La pastille du bas devient une petite **« 🔍 N » à côté de chaque figure** où des mesures manquent (une figure = des points reliés par des traits). La toucher : petite figure ou hors de l'écran → elle vient au milieu, en grand ; déjà là → la feuille s'approche de ses mesures cachées.
  - 🟠 « Certaines mesures semblent éloignées de leur angle, on ne sait pas à quel angle ». **L'arc va maintenant jusqu'à son nombre** (même couleur) : on suit l'arc, on tombe sur le nombre. Un arc ne passe sur aucun autre texte ni tout près d'un autre point ; une mesure doit être 1,3 fois plus près de son sommet que de tout autre point (1,15 avant).
  - 🟠 « Si je touche la 2e figure, qu'elle vienne au milieu ; mais pas de fausses manips » : toucher une **petite** figure (moins de la moitié de l'écran) l'amène au milieu ; toucher une grande figure ne fait jamais sauter la vue (sinon chaque toucher dans une figure zoomée déplacerait tout).
  - Trouvé par moi : 🔴 les boutons du haut n'étaient pas comptés comme « à éviter » (un bouton fixé à l'écran n'a pas d'`offsetParent`) : un nom ou une mesure pouvait se poser dessous ; **le test avait le même angle mort**. Corrigés tous les deux. 🟠 Le nom de F (en haut de la figure) disparaissait après « au milieu » : marges pour les noms autour de la figure. 🟠 Téléphone couché : la phrase monte entre les boutons du haut (la hauteur manque), la place libre est lue sur la page. 🟠 Zoom sur des mesures cachées : la vue ne montre plus de vide au-delà de la figure. 🟠 Le bouton « Mesures » avait un dessin qu'on ne comprenait pas : il dit « 45° ». 🟢 La figure est gardée sur l'appareil (un rechargement de la page ne la perd pas) ; ⋯ → « Ta figure » la remet.
  - Le 💬 en bas des captures est celui du navigateur intégré à l'appli Claude, pas du proto : dans Safari, la page prend tout l'écran.
  - Test `source/proto/tests/proto.js` à 3 tailles (414, 320, 896 couché), 107 vérifications, 60 figures au hasard × 3 zooms par taille ; nouvelles vérifications : l'arc de chaque mesure va jusqu'à elle, aucun arc sur un autre texte, 🔍 à côté de la bonne figure, F pas choisi = la feuille bouge, choisir puis glisser, petite figure au milieu, grande figure immobile, aucun élément sélectionnable, figure gardée au rechargement. **13 bugs remis un par un, 13 attrapés** : rectangle bleu (clavier JSXGraph), point qui se glisse sans être choisi, 🔍 qui compte toute la page, arc court, arc sur un texte, toute figure touchée qui saute au milieu, boutons du haut oubliés, figure pas gardée, plus les 5 de la v1 (à qui est la mesure, vue depuis le sommet, texte sur un point, mesures arrondies une à une, trait du sommet pris pour obstacle). Le bug « arc sur un texte » remis : le test trouve un arc de H qui passe sur la lettre H.
  - 🟢 Consigne de Bouger raccourcie (« Touche un point, puis glisse-le. ») et, tant qu'il y a une 🔍 : « 🔍 : voir les mesures cachées. » (« 🔍 16 » seul ne se comprend pas). 2 lignes à 320 px.
  - Captures regardées à 414, 320 et 896 (couché) : départ, après 🔍, G choisi, triangle colorié. Sur ta figure à 414 px, après une 🔍 : les 16 mesures et les 6 noms, chaque nombre au bout de son arc.
- **Banc d'essai et proto du nouveau Tableau** (8 décembre 2026). Retour de l'utilisateur, capture de sa figure (petit quadrilatère EFHG + I + D à côté du grand triangle) : « illisible », pointillés partout. Puis : « tu es bloqué par des réflexes : le cadre est trop fixe ; tu réinventes des outils qui sortent de la préhistoire ; butine ce qui existe ».
  - 🔴 Constat honnête : « 0 chevauchement sur 395 figures » (lot Étiquettes lisibles) n'était pas « lisible ». Le test mesurait la mauvaise chose ; les traits de rappel faisaient des spaghettis.
  - Loupe dans le cadre (vue agrandie d'un coin) : essayée, **abandonnée** : sur sa figure, aucune place libre assez grande dans le cadre de 400 × 300 ; et l'œil fait l'aller-retour (attention partagée, mauvais pour un élève dys). Rien publié.
  - Banc d'essai (`source/banc-essai.md`) : GeoGebra, apigeom (Coopmaths), tldraw, Excalidraw, JSXGraph, PhET, Polypad, MathsMentales, Labomep, Math Learning Center ; licences lues à la source. **Test qui tranche : sa figure dans GeoGebra est illisible aussi**, même zoomée. Ajout de la dyscalculie (INS HEA) et du regard « élève dys » dans la vérification (CLAUDE.md, méthode, point 5).
  - Proto (`source/proto/`, publié à part : `proto/tableau.html`) : feuille infinie sur JSXGraph, outils en bas avec des mots, croix, mesures qui se cachent quand elles ne tiennent pas et reviennent au zoom, pastille « Voir les N mesures cachées », toucher un point = ses angles (zoom s'il le faut), voix, couleurs arc = nombre, directions arrondies (360 / 180 justes). Détails : CLAUDE.md, « Proto du nouveau Tableau ».
  - Trouvé en regardant les captures (le test passait) : toucher G posait sa mesure « 50° » à côté de E. Corrigé (même forcée, une mesure reste plus près de son sommet ; et la feuille s'approche du point touché).
  - Trouvé par le test : les mesures de I (au croisement) cachées au hasard (le trait qui passe par I pris pour un obstacle, à un arrondi près) ; la pastille posée après les étiquettes pouvait en couvrir une ; les mesures des points sortis de l'écran comptées « cachées ».
  - Test `source/proto/tests/proto.js` : tout vert (414 et 320 px, 200 figures au hasard × 3 zooms) ; **7 bugs remis sur 7 attrapés**.
  - Réseau de la session : passé en accès complet par l'utilisateur pour le banc d'essai (accord : repasser en accès limité une fois les outils choisis).
  - **Prochaine étape** : l'utilisateur teste le proto sur son iPhone ; ensuite seulement, porter stylo, instruments, photo, exercice sur la figure, Mettre au propre, enregistrer.
- **T4 ter fait : la 📏 règle devient un objet posé** (7 décembre 2026). Suite du retour « même chose pour la règle » (message « POURSUIT » : pas de précision, donc fait comme le rapporteur et l'équerre de T4 bis, vision 4.3). Avant, la règle n'était qu'une façon de tracer : rien sur la feuille, rien à poser contre un trait, et la consigne était en bas de la barre (sur téléphone, il fallait descendre).
  - 🔴 Pas de règle sur la feuille. Maintenant « Règle » la **pose** (en bas, en haut ou au milieu, là où elle cache le moins) ; on la glisse (✏️ ouvert ou fermé), **lâchée près d'un trait, son bord se cale dessus et le 0 sur le point le plus proche** ; ↻ la tourne autour du 0 et, le 0 sur un point, elle se cale sur un 2e point (à 6° près) ; ✕ l'enlève. Toujours dans le cadre.
  - 🔴 On ne pouvait pas « tracer le long de la règle ». Maintenant : glisser le long du bord = un trait sur le bord, au millimètre (ou jusqu'au point du bord) ; d'un point à un autre = un trait droit comme avant, et la règle vient se poser dessus (0 au départ) : on voit la longueur, on peut repartir de là.
  - 🟠 Le 0 sur un point : chaque point du bord a sa longueur écrite (« 6,5 cm »), jamais sur une lettre ni sur le rond d'un point.
  - 🟠 Partir du bout d'un trait déjà tracé (pas un point de la figure) : le trait ne s'y accrochait pas (`snapI` ajoute les bouts des traits). Un trait en train d'être tracé s'accrochait à lui-même : corrigé.
  - 🟠 La consigne de l'outil était en bas de la barre ✏️ : maintenant en haut (les 2 applis), juste sous la figure.
  - 🟠 ✕ et ↻ des instruments pouvaient se mettre sous ✏️ (impossible à toucher) : jamais maintenant (`trVB(svg).av`). Ceux de la règle évitent aussi les points et les lettres de la figure (sinon, prendre le point C pouvait enlever la règle).
  - Trouvé en regardant la capture des vrais gestes (règle posée sur [CB]) : « 6 cm » écrit sur le rond de B, et le ✕ juste à côté du point C (prendre C pouvait enlever la règle). Maintenant la longueur cherche une place hors du rond et des lettres, ✕ et ↻ évitent les points et les lettres. Le test fait ce trait de C à B.
  - Trouvé en relançant la batterie : `commun/sync.js` recopiait en plus, à chaque `--ecrire`, ce qui était écrit après le repère de fin de `trousse.css` (11 fois le même bloc dans chaque appli, sans erreur). Doublons enlevés ; `sync.js` refuse maintenant un texte après le repère (vérifié en en remettant un).
  - Tests : `tests/instruments.js` section 6 (Tableau « Un triangle », 414 et 320 px) ; `tests/regle.js` et `tests/instruments.js` sections 4 et 5 mettent la règle de côté avant de tracer (elle se pose là où leurs traits commencent : partir du corps d'une règle la déplace, comme une vraie). **17 bugs remis un par un, 17 attrapés** : règle pas posée, pas calée sur un trait, pas sur 2 points, pas de tracé le long du bord, pas posée sur le trait tracé, bout de trait ignoré, trait accroché à lui-même, ✕ sous ✏️, ✕ sur un point, ✕ / ↻ pas replacés quand la figure bouge, ✕ sans effet, consigne pas en haut, pas de longueurs, longueur sur une lettre, longueur sur le rond du point, sortie du cadre, corps sur les lettres. Le test « doigt levé un peu plus loin » a trouvé un vrai bug : au lâcher, le trait s'accrochait à son propre bout (corrigé : le trait en cours est exclu par sa classe `tr-cur`).
  - **Vrais gestes** (Chrome, écran d'iPhone XR, toucher envoyé par le navigateur) : règle posée, glissée au doigt et calée sur [AB] avec 0 sur A, trait le long du bord, trait de C à B et règle posée dessus, ✏️ fermé glissée sans bouger la page ni la figure, ✕ au doigt : 10 sur 10.
  - Captures regardées à 320 et 414 px (Tableau, Nature).
- **Vérification après le lot A, T1, T2 et T3** (7 décembre 2026, relecture de tout le code de la Trousse et des branchements). 4 bugs trouvés, corrigés, chacun avec un test qui l'attrape (vérifié en remettant le bug) :
  - 🔴 Rapporteur, « Lis toi-même » : il cochait « Cacher les mesures » **et l'enregistrait**. Rapporteur enlevé ou page fermée : les mesures restaient cachées aux visites suivantes. Maintenant le masquage est seulement le temps de lire (`trGuessTmp`), et « Enlever » remontre les mesures. Test : `tests/rapporteur.js`.
  - 🔴 Stylet posé sur la figure puis levé en dehors : l'appli le croyait encore posé ; ✏️ rouvert, le doigt traçait au lieu de bouger la figure. Maintenant le lever du stylet est écouté sur toute la page. Test : `commun/tests/trousse.js` (7 bis).
  - 🟠 Photo utilisée seulement dans un parcours (« + Créer mon parcours » depuis le Tableau) : effacée au chargement suivant. Maintenant le nettoyage cherche la clé dans tout le stockage local, et garde toujours une photo de moins d'une minute (2 onglets ouverts). Test : `tests/photo.js` (4 bis).
  - 🟢 Bouton photo : le champ « fichier » caché par `hidden` ; certains vieux iPhone n'ouvrent pas l'appareil photo sur un champ caché ainsi. Maintenant il est hors de l'écran.
  - Doc remise à jour : `m.T` avec `ph`, le geste à 2 doigts (pas encore fait : avec T4), l'échelle de la photo (→ T4).
  - Relu sans problème : textes nouveaux (pas de « pile », pas de mot dur, une idée par phrase), notations `translate="no"`, aucune donnée d'élève ni photo dans le dépôt, les 2 copies de la Trousse identiques.
- **À faire, ajouté le 7 décembre 2026 : T9, tutoriels** (« pas forcément maintenant ») : l'Aide de chaque page remise à jour avec les outils récents (✏️ et stylet, 📐 rapporteur, 📷 photo, Tableau), et un tutoriel par outil, lancé depuis l'outil. Visuel épuré, simple et agréable. Détail : `vision-trousse.md` 4.10.
- **Vérification n° 2** (7 décembre 2026, autres angles d'attaque) :
  - Site en ligne : la mise en ligne GitHub Pages du dernier commit a réussi (vérifié par l'API GitHub ; `github.io` n'est pas joignable depuis la session).
  - Clone neuf de `main` : copies de la Trousse identiques, `index.html` identique, tests photo, rapporteur, trousse, ink verts.
  - **Vrais gestes** (Chrome, écran d'iPhone XR, toucher et stylet envoyés par le navigateur lui-même, pas fabriqués) : le doigt bouge la figure ; ✏️ ouvert sans stylet, le doigt trace ; rapporteur glissé au doigt : accroché, bonne mesure ; vrai stylet reconnu, il écrit ; ensuite le doigt bouge la figure sans tracer ; stylet levé hors de la figure puis doigt : la figure bouge ; la page défile ; ronds du recadrage au doigt ; la page derrière le recadrage ne défile pas ; « Redresser » au doigt.
  - Fausse alerte écartée : un toucher **juste après** un glissé (150 ms) ne fait pas de clic. C'est Chrome partout (même sur une zone vide sans l'appli), avec une pause normale ça marche.
  - Photo en hauteur (téléphone tenu droit) : recadrage dans l'écran à 320, 414, 1024 px.
  - 🟠 Corrigé : navigateur sans rangement de photos (navigation privée) → avant, « Pas de place… » et la photo perdue ; maintenant elle sert pour la séance et le message le dit. Test : `tests/photo.js` (7), vérifié en remettant l'ancien code.

## 5. Tes réponses (décisions)
- **Appareil** : tous (PC, tablette, téléphone), selon ce qu'on a sous la main → mise en page qui s'adapte. Écran étroit (téléphone, tablette en portrait) : la figure reste visible pendant le pas à pas.
- **Règles dans l'exercice sur la figure** : toutes, mais une règle nouvelle s'explique en une étape quand elle arrive (« mini-leçon »), avec « tu la verras en détail dans l'atelier X ». Réorganiser les étapes des pas à pas si nécessaire.
- **Changer les mesures dans « Lire un angle »** : le plus efficace au quotidien → bouton « Nouvelles mesures » (un toucher, mesures rondes, toujours lisibles). Faire glisser des points demande de la précision au doigt et donne des mesures « tordues » : pas retenu.
- **Ordre** : lot par lot, testé, publié sur main à chaque lot.
- **Rédaction** : comme le prof (On sait que / le lien / Donc, sans « Or ») ; l'élève comprend chaque mot grâce à la bulle 💡.
- **Règle n° 1, pour tout le reste** (les 2 applis) : l'élève ne doit jamais se sentir nul ni perdu (notion pas vue → expliquée sur place ; erreur → pourquoi + quoi faire ; jamais bloqué). Sinon décrochage. Écrite en tête de CLAUDE.md : chaque lot suivant est relu avec cette grille.
- **Étape E2 « photo + décalque » (8 décembre 2026)** — `source/proto/tests/e2.js` (50 vérifications, 414 et 320 px) + `e1.js` + `proto.js`.
  - Fait : carte de départ « 📷 Photo de l'exercice » sur une feuille vide ; ⋯ commence par la photo ; recadrer / redresser ; photo en fond, dans la feuille (elle zoome avec la figure), qui ne prend pas le doigt ; décalque en bleu ; lettres en suite (E → F → G) ; Plus pâle, Enlever + ↶ ; IndexedDB seulement, ménage au chargement, photo absente dite.
  - Mesuré : de la feuille vide au triangle EFG avec les lettres du livre, 10 touchers ; chaque point à moins de 2 px du sommet de la photo.
  - 🟠 Regardé à 320 px : la consigne du décalque faisait 3 lignes, le message « photo absente » 4 lignes. Raccourcis à 2 lignes.
  - 🟢 La consigne « Nouvel exercice » redisait ce que dit la carte : « Nouvel exercice. » seulement.
  - 🟢 À 320 px, la photo fait 270 px de large : pincer pour s'approcher d'un point (les points se posent à 2 px près une fois zoomé). À revoir avec le test de 2 minutes.
  - 🔴 Retour de l'utilisateur (tablette Android, 8 décembre) : « 📷 Photo de l'exercice » ouvrait la galerie, pas l'appareil photo. Cause : sans `capture`, Android 14 et plus ouvre son sélecteur de photos, sans appareil photo. Corrigé : 2 boutons, « 📷 Prendre la photo » (`capture="environment"` : l'appareil photo s'ouvre directement) et « 🖼️ Photo déjà prise ». Le test ouvre le vrai choix de fichier et vérifie `capture` (bug remis : attrapé).
- **Étape E2 bis « décalque facile » (8 décembre 2026)** — `source/proto/tests/e2b.js` (54 vérifications, 414 et 320 px) + `e2.js`, `e1.js`, `proto.js`.
  - Retour de l'utilisateur après E2 (5 points) : 🔴 « je pensais que l'outil détectait les tracés » ; 🔴 « je n'ai pas réussi à mettre les traits exactement dessus » ; 🔴 « perdu entre segment et droite » ; 🟠 « je ne savais pas comment enlever l'image » ; 🔴 « j'aimerais ouvrir ou fermer l'angle de cette droite, je dois rajouter un point ? ».
  - Fait : `src/detect.js` (hors ligne : encre = plus sombre que son voisinage ; transformée de Hough ; on ne garde que les traits longs, pleins, fins, avec le même fond des 2 côtés : le texte, un quadrillage pâle, un Seyès, les arcs, le petit carré, le bord d'un encadré ne comptent pas) ; `segsToFig` (croisements, coins, bouts libres) ; `fromPhoto` dans `main.js` (un point au milieu d'un trait est posé dessus, sur 2 traits = croisement, 3e trait par un croisement = `via` : tout reste juste quand on bouge). Lettres : toucher le point, toucher la lettre ; lettre déjà prise = échange (pointillés). 📷 en haut (`#phb`, `#ph-list`). Bouger : toucher un trait = `focusL`, ses points glissent (une petite figure vient aussi au milieu). Consignes Segment / Droite sur 2 lignes (« Il s'arrête aux 2 points » / « Elle continue des 2 côtés »).
  - Mesuré : triangle de la photo nommé EFG en 8 touchers (à la main : 11) ; angles à 2° près ; repérage en moins d'une seconde sur ordinateur (photo de 1200 px réduite à 800).
  - 🟢 Pas repérés : pointillés, cercles, traits de moins de 7 % de la photo. Les lettres du livre ne sont pas lues (pas d'OCR hors ligne fiable).
  - 🟠 À vérifier sur de vraies photos (test de 2 minutes) : lumière, page courbée, crayon pâle. (« Pas ça ? À la main » est devenu ↶ + « + Un trait qui manque », voir plus bas.)
  - 🔴 Regardé à 320 px : le nouveau 📷 chevauchait ↷ (7 boutons ronds de 48 px dans 320 px). Corrigé : 44 px et écarts de 4 px sous 360 px ; téléphone couché, la consigne laisse la place du 📷.
  - 🟠 La consigne de Bouger ne disait pas qu'on peut toucher un trait : « Touche un point ou un trait, puis glisse. »
  - Bugs remis exprès (9) : tous attrapés (texte pris pour un trait, bord d'une bande grise, pas de croisement, pas de point posé sur un trait, lettre prise refusée, trait choisi qui ne tourne pas, photo pas cachée, pas de repérage, consigne Droite). Le test fait tourner un trait repéré et vérifie que la figure reste juste.
- **E2 bis, retour sur de vraies photos (8 décembre 2026, photos prises sur un écran)** — `e2b.js` passe à 82 vérifications, `e2.js` à 70.
  - 🔴 « Pas ça ? À la main » effaçait tous les traits bleus, sans retour visible ; l'adulte voulait seulement **ajouter un trait qui manque**. Corrigé : le bouton est remplacé par « + Un trait qui manque » (outil Segment, accroché aux points bleus) ; ↶ enlève le repassage (la photo reste) et ↷ le remet, et la consigne le dit (avant : après ↶, la consigne disait encore « J'ai repassé 3 traits »).
  - 🔴 « Je n'arrivais pas à bouger la droite (BG) » : son bout tenu (celui qui la fait passer par le croisement) était proposé au glisser, et il ne pouvait pas la faire tourner. Corrigé : seul le bout libre est proposé, la consigne dit autour de quoi elle tourne (« Glisse B : elle tourne autour de G »).
  - 🔴 « Je ne savais pas comment modifier les valeurs des angles » : les mesures du décalque sont approchées (43° au lieu de 45° sur le trapèze). Fait : **la mesure du livre** (début d'E3) : toucher une mesure (ou « Taper sa mesure » après avoir colorié un angle) ouvre une petite fenêtre avec le clavier de l'appli (1 à 9, 0, ?, ⌫ : pas le clavier du téléphone, qui cacherait la figure), « sur la figure : 44° » pour comparer ; OK = la mesure en orange (donnée), « ? » = à trouver, Enlever = la mesure lue revient ; 180° et plus : refusé avec la raison (« 180° = angle plat »). 90 sans couleur = le petit carré. Gardée dans la figure (`F.val`).
  - 🔴 Trapèze : 2 points en trop (C et A) là où les côtés dépassaient un peu des sommets, et l'angle droit codé n'était pas lu. Corrigé : un bout qui dépasse de moins de 6 % de la photo est coupé au sommet ; le petit carré d'un angle droit est repéré (2 côtés presque perpendiculaires, le carré tracé, l'intérieur vide) et donne un angle droit connu de la figure. Aussi : le quadrillage d'une fiche est enlevé (familles de traits régulièrement espacés et perpendiculaires) ; encre pesée par sa noirceur, trait recalé en 2 passes (droite noire précise à 1 px près sur un quadrillage gris).
  - 🔴 Trouvé par le nouveau test : la mesure tapée, un « ? » et un angle colorié n'étaient **pas gardés au rechargement** (pas de `save()` hors `build`). Corrigé (`valOk`, `valAsk`, `valDel`, `mark`, angle droit repéré).
  - 🟠 Une photo d'écran non recadrée (onglets, barre des tâches) : la figure n'est pas trouvée au milieu de tout le reste. Le recadrage le dit maintenant : « Glisse les 4 ronds autour de la figure : l'appli cherche ses traits dedans. »
  - 🟠 À revoir avec la vraie image : le segment [AB] manqué sur la 2e photo (floue). Une clé d'angle change si on ajoute un point sur un de ses côtés : la mesure tapée ne suit pas encore (à faire en E3).
  - Bugs remis exprès (10) : tous attrapés (mesure tapée pas gardée, mesure tapée sans effet, 180 accepté, petit carré pas lu, bout tenu proposé au glisser, « + Un trait qui manque » sans effet, ↶ sans consigne, bouts qui dépassent gardés, quadrillage gardé, ancien bouton « Pas ça ? »).
- **Retour du 9 décembre (étoile d'un site, photo d'écran ; figure décalquée à la main ; questions sur le recul et l'intégration)** — `e3.js` (28 vérifications), `e2b.js` 86, `e2.js` 70.
  - 🔴 L'étoile n'était pas reconnue (traits de 10 px et plus, fond en damier, angles coloriés, photo non recadrée). Causes : tout était réglé pour des traits de 3 px (épaisseur refusée) ; dans une étoile aux angles aigus, l'autre côté de l'angle était pris pour du texte ; un angle colorié d'un seul côté faisait prendre le trait pour un bord. Corrigé (épaisseur mesurée, bandes à sa mesure, médiane pour le bord, 40 % d'encre à côté). Sur la photo entière : 5 traits, 8 points, + 1 point dans l'icône 📷 de Google Lens (recadrer l'enlève).
  - 🔴 « Enlever la photo » : impossible de la remettre au même endroit (seul ↶ la remettait, en perdant les traits ajoutés depuis). Corrigé : elle est mise de côté, 📷 → « Remettre la photo ».
  - 🔴 Les mesures tapées (35°, 32°) restaient écrites quand on bougeait la figure, alors que les angles changeaient : un nombre faux à l'écran. Cause : la mesure tapée n'était qu'une étiquette (pas de recul : le chemin « et si on bouge ? » n'avait pas été pensé). Corrigé : la figure tient la mesure (un côté tourne) ; si elle ne peut pas, arc en pointillés et la consigne dit les 2 nombres.
  - 🟠 Après le repérage, les mesures de l'appli s'écrivaient par-dessus celles du livre (2 nombres par angle). Corrigé : seulement les angles coloriés ou tapés ; « 45° » montre tout.
  - 🟢 Les gros ronds bleus des sommets (ancien Tableau) : décision dans `plan-produit.md` (E6) : pas dans le nouveau Tableau, pas de réglage.
  - Bugs remis exprès (11) : 10 attrapés (mesure tapée pas tenue, un seul choix de côtés, pas de pointillés si impossible, photo enlevée perdue, mesures par-dessus le livre, effacer sans lâcher la mesure, traits épais ignorés, côté strict et bord en moyenne sur l'étoile — vus seulement après avoir rendu la fausse étoile plus réaliste : secteurs plus grands, nombres collés aux traits —, lettres épaisses pas coupées). 1 pas vu : `strokeW` sans son filtre de noirceur (bandes grises comptées) ; le seuil de 4,5 px suffit déjà, filtre gardé par sécurité.
- **Retour du 9 décembre, 2e photo (parallèles + 2 sécantes, Pinterest sur un écran ; iPhone XR)** — à faire, dans cet ordre (`plan-produit.md`, « Prochaines étapes ») :
  - 🟢 Les 4 droites et le petit carré de l'angle droit sont trouvés.
  - 🔴 « Photo gardée pour cette séance seulement » sur l'iPhone : `phPut` (IndexedDB) a échoué, la photo est perdue au rechargement. Cause à chercher (navigation privée ? Safari qui refuse un Blob ?) ; piste : ranger un ArrayBuffer + son type si le Blob est refusé, et le dire seulement si les deux échouent.
  - 🔴 Les lettres de l'appli se mélangent avec celles du livre : 11 points nommés A à K dans l'ordre de lecture, mais placés aux **bouts des traits** (le livre n'y a pas de point) ; les **croix × du livre** (A, B, C, D, Q, R, S, T posés sur les droites) ne sont pas des points. Le « D » de l'appli est sur le P du livre, son « A » en haut alors que le A du livre est à gauche : un élève dys ne s'y retrouve plus. À faire : repérer les croix × posées sur un trait (= points du livre) ; un trait qui traverse toute la figure avec des croix dessus = une **droite** (pas de point à ses bouts) ; lire la lettre imprimée à côté de chaque point (décision : lecteur maison des 26 capitales, voir `plan-produit.md`) ; pas sûr = point sans lettre, à toucher ; jamais une lettre inventée qui croise celles du livre.
  - 🔴 Le livre nomme ses angles par une lettre (â, b̂, ĉ, d̂, ê, f̂, ĝ) avec des secteurs colorés ; l'appli ne connaît que ^ABC^. À faire en E3 : un angle peut porter une lettre (â) ; « On sait » (34°, (AB) // (CD), angle droit) / « On cherche » (â, b̂… ). Idée pour plus tard : repérer les secteurs colorés de la photo comme angles à nommer.
  - 🟠 Message après le repérage : 8 lignes à 414 px, à côté d'un bouton qui prend la moitié de la largeur ; le ↶ du texte s'affiche mal sur iPhone (Lexend ne l'a pas). À faire : message de 2 lignes, bouton dessous, pas de ↶ dans le texte (« Annuler »).
  - **Fait (9 décembre)** — `e4.js` 42, `lettres.js` 26, `banc-photos.js` 9 (vraies photos, hors du dépôt), `e2.js` 70, `e2b.js` 86, `e3.js` 28 :
    1. Photo sur iPhone : cause = Safari refuse de ranger un **Blob** dans IndexedDB. Rangée en octets (ArrayBuffer + type), 2e essai ; aussi dans la Trousse (les 2 applis). Les tests font refuser tout Blob, comme Safari : la photo revient après rechargement. (Navigation privée : le message reste, c'est vrai.)
    2. Points du livre : croix × = points ; bouts sans lettre = poignées invisibles (une droite traversante n'a plus de point à ses bouts) ; lettre imprimée lue par un lecteur maison (choisi en mesurant : 0,1 % de lettres fausses sur 2106 lettres de 9 polices inconnues ; Tesseract.js aurait ajouté 7 Mo pour une lettre seule, pas mesuré meilleur sur des lettres isolées). Pas sûr = rond en pointillés à toucher. Vraies photos recadrées : parallèles 11/11 lettres, trapèze 5/5, étoile 3 lues + 2 entourées (C et E sont sous les icônes de Google Lens). 0 lettre fausse.
    3. Parallèles du livre tenues quand on bouge ; une mesure à un croisement aussi (la sécante garde son angle) ; angles â, b̂ ; résumé On sait / On cherche.
    4. Message de 2 lignes + boutons dessous, aucun ↶ dans les textes.
  - **Vérification après (9 décembre)** :
    - 🟠 Photo entière (pas recadrée) : la figure est petite dans l'image, moins de lettres lues (parallèles : 8 sur 11, trapèze 4 sur 5), toujours 0 fausse ; une 5e droite en trop sur la photo des parallèles (le trait du tableau de réponses sous la figure). Le recadrage le dit déjà (« recadre autour de la figure ») ; `readFig` recadre aussi tout seul autour des traits et relit. Une droite en trop s'efface (Effacer).
    - 🟠 Le chapeau du résumé était à l'envers (ˇ) : corrigé (dégradés), vu sur les captures 320 et 414.
    - 🟠 70° à un croisement n'était pas tenu (arc en pointillés) : c'est le cas le plus courant avec des parallèles. Corrigé (`dirLock`), la sécante tourne plutôt que la droite dite parallèle.
    - 🟢 « Une lettre fausse ? Touche son point. » s'affichait sur une photo sans aucune lettre : remplacé par « Touche un trait pour le bouger. »
    - 🟢 Figure serrée après une mesure tenue (la figure tourne beaucoup) : une mesure peut alors passer près d'une lettre ; ⌂ ou toucher le point écarte. À regarder au test de 2 minutes.
    - Pas encore : repérer les secteurs colorés de la photo comme angles à nommer ; noms de droites (d).
  - **2e vérification (9 décembre, demandée par l'utilisateur)** :
    - 🔴 Donner une lettre déjà prise à un croisement sans lettre (poignée invisible) rendait l'autre point **invisible** et sans lettre. Corrigé : il devient « sans lettre », entouré. Test `e4.js` section 12.
    - 🟠 Tenir 1 parallèle + 3 mesures dont une impossible : 4,2 s sur une tablette lente (processeur ralenti 4 fois). Corrigé : d'abord la 1re façon qui marche, puis 400 ms au plus pour les autres choix → 0,6 s, et le même résultat (parallèle + 70° tenus, les mesures impossibles en pointillés).
    - 🟠 Téléphone couché : le résumé On sait coupait un fait en 2 lignes (« GHC = / 33° »), prenait toute la hauteur du haut (figure plus petite) et touchait la consigne. Corrigé : un fait ne se coupe pas, la figure va à côté du résumé, il descend sous la consigne s'il la touche.
    - 🟠 Navigation privée : le message après le repérage repassait à 3 lignes. Corrigé (« 3 traits repassés (photo pas gardée). ») et testé (`e4.js` section 11 : IndexedDB refuse tout).
    - 🟢 Déclarer parallèles 2 droites déjà parallèles par une chaîne (parallèle d'une parallèle, ou 2 faits du livre) disait « la figure ne peut pas » : maintenant « Elles sont déjà parallèles ».
    - 🟢 La fenêtre Renommer d'un croisement sans lettre affichait « ~4 » : maintenant « ce point ».
    - 🟢 `tests/proto.js` touchait la feuille sous le résumé (téléphone couché) : il évite maintenant les éléments de l'interface.
    - 🟠 Oubli (noté « à faire en E3 » le 8 décembre) : un point posé sur un côté d'un angle changeait sa clé (sommet + point le plus proche de chaque côté) : la mesure du livre, la couleur et le nom â étaient perdus. Corrigé (`remapKeys` dans `build` : on retrouve chaque côté par sa direction). Test `e4.js` section 13 (et ↶).

## 6. Le manuel de l'élève comme banc d'entraînement (10 décembre)
L'utilisateur a repéré les automatismes du manuel de la classe (chapitre « Angles », 3 parcours de niveau). **Rien n'est recopié** (textes, figures : droits de l'éditeur, dépôt public) : on prend les **types** de questions et on fabrique nos propres figures, tirées au hasard.

Ce que le manuel demande, et ce que l'appli fait déjà :
| Type de question (manuel) | Dans l'appli | Manque |
|---|---|---|
| Deux angles coloriés : adjacents, supplémentaires, opposés, alternes-internes, correspondants (QCM, **plusieurs réponses justes**) | `GENS.paires`, `pairesTap` | 🟠 une seule réponse juste : « adjacents **et** supplémentaires » n'existe pas |
| Cocher toutes les paires opposées / alternes-internes / correspondantes d'une figure | `pairesTap` (toucher) | — |
| Points alignés ? (somme des angles) | `GENS.somme` | — |
| Cette droite est-elle la bissectrice ? (oui / non) | `GENS.bissectrice` = calculer seulement | 🟠 la question oui / non (codages, mesures 32° et 35° → non) |
| Parallèles + sécante : mesure d'un angle | `GENS.parcalc` | — |
| Parallèles ? oui / non / **on ne peut pas savoir** | `GENS.parprouv`, `probleme` | 🔴 « On ne peut pas savoir » n'est **jamais** la bonne réponse (piège seulement) ; le manuel l'utilise quand les angles donnés ne sont ni en Z ni en F, ou quand seule la figure « a l'air » |
| Une figure, 8 phrases à compléter avec le bon mot | « Quel est le lien ? » une phrase à la fois | 🟢 série de questions sur la **même** figure |
| 3 droites concourantes : quelles bissectrices ? | — | 🟢 à faire |
| Calculs en chaîne (parallèles + triangle, droites concourantes) | `GENS.probleme`, guide du livre | — |
| 3 niveaux (parcours) | Préparer : test, entraînement, contrôle blanc | 🟢 niveaux « pour démarrer / s'entraîner / aller plus loin », sans couleur qui juge |

Ordre prévu : G1 « On ne peut pas savoir » juste quand il manque une donnée (avec le pourquoi) → G2 plusieurs réponses justes → G3 bissectrice oui / non → G4 série sur une même figure → G5 niveaux.

**G1 fait (10 décembre)** : `GENS.parprouv`, 3 fois sur 10 : 2 angles au **même carrefour** (collés = 180° ensemble, ou face à face = même mesure), dessin parallèle ou presque. Bonne réponse : « On ne peut pas savoir avec ces mesures. » (`nsp:1`). « Oui » → « Le dessin en a l'air, mais on ne se fie jamais au dessin. Ces 2 angles sont collés au carrefour de (d) : ils ne disent rien de (d'). » ; « Non » → il faudrait un angle à chaque carrefour, en Z ou en F, pas égaux. Correction : « On sait que … â et b̂ sont adjacents (ou opposés par le sommet), au carrefour de (d) et (∆) : ils ne disent rien de (d'). Donc on ne peut pas savoir si (d) et (d') sont parallèles. 💡 Pour le prouver, il faut un angle à chaque carrefour… ». Test : `tests/manuel.js` (3000 questions, géométrie refaite, écran 414 et 320 ; variante coupée exprès : échec).

**G2 fait (10 décembre)** : « Un même couple d'angles peut avoir 2 noms », dans « Angles opposés par le sommet » (`pairesNoms`, 1 fois sur 4), pas dans « Reconnaître alternes-internes et correspondants » (son titre et le conseil de l'adulte parlent du Z et du F : incohérent, vu sur la capture). 4 choix, une seule bonne réponse qui peut contenir 2 mots (« Adjacents et supplémentaires ») : pas de cases à cocher (une nouvelle façon de répondre = un geste de plus à apprendre ; l'élève dys garde le même geste). « Adjacents seulement » → « Ils sont bien collés : adjacents. Regarde aussi leur somme : 101° + 79° = 180°. Ils sont aussi supplémentaires. » Test : `tests/manuel.js` (3000 questions, somme refaite ; bonne réponse changée exprès : échec).

**G3 fait (10 décembre)** : « La droite (OM) est-elle la bissectrice de ^AOB^ ? » (`bisOuiNon`, 3 fois sur 10 dans « Bissectrice : reconnaître et calculer », ancien nom « Calculer avec une bissectrice »). 4 cas : mesures égales (oui), mêmes petits traits (oui), mesures presque égales (non, ≠, comme le prof), ni mesure ni codage (on ne peut pas savoir). Se relire : la 1re capture montrait le conseil de l'adulte « multiplier au lieu de diviser » sous une question oui / non → conseil complété. Le codage (« le même petit signe ») est dit dans le pas à pas `b-bis1` et dans les notations. Test : `tests/manuel.js` (bonne réponse changée exprès : échec).

**G4 fait (10 décembre)** : « Même figure, 4 couples d'angles » (`pairesSerie`, dans « Reconnaître alternes-internes et correspondants ») : 4 questions qui gardent la figure, chacune colorie son couple ; « Déjà trouvé » rappelle les réponses d'avant. Se relire : la capture montrait le mauvais choix entouré de **rouge** dans Préparer (règle : orange en pointillés, comme dans les étapes) → corrigé pour toutes les questions de Préparer. Test : `tests/manuel.js` (bonne réponse changée exprès : échec).

**G5 fait (10 décembre)** : pas 3 parcours (le manuel a ses niveaux, Préparer choisit déjà ce qu'il faut travailler) mais ce que G5 visait : **aucune couleur qui juge**. Les niveaux de « Où en est … ? » étaient des pastilles **rouge** « À revoir » / orange / vert : maintenant un rond qui se remplit, une seule couleur, des mots de chemin (On commence, On avance, Acquis). La fin d'entraînement affichait en grand « 0/9 » possible : maintenant « 3 du premier coup », ou « 9 questions travaillées avec de l'aide. Ce n'est pas grave… » (comme les fractions). Test : `tests/manuel.js` (pastille rouge remise exprès : échec).

## 7. Relecture à froid des pas à pas (10 décembre) : aucune brique ne manque
Les 15 pas à pas prêts relus d'un trait (textes extraits de l'appli), en se demandant à chaque étape « mais pourquoi ? ».
- 🔴 `b-par1`, étape 5 : « Les droites sont parallèles et ^AEF^ = 62°. Combien mesure ^EFD^ ? » : la règle (même mesure) n'était dite que dans la réponse. → dite avant la question.
- 🟠 `b-par1`, étape 6 : correspondants égaux avec des parallèles jamais dit, alors que l'étape 7 dit « ne sont plus égaux ». → ajouté.
- 🟠 `b-bis1` : seulement « la moitié » ; Préparer demande aussi l'angle entier (le double). → étape ajoutée (50° × 2 = 100°).
- 🟠 `b-bis1` : « est-ce la bissectrice ? » (G3) demande de savoir que le dessin seul ne prouve rien. → dit avec le codage.
- 🟠 `b-tri1` : « les angles à la base » sans dire ce qu'est la base. → « La base, c'est le 3e côté : ici [AB]. » (aussi dans le lexique).
- Vu et gardé : `b-opp1` (prédire c avant le pourquoi : la réponse s'affiche, puis 3 étapes de preuve), `b-par3`, `b-som1`, `b-lire1`, `b-nat1`, `b-nat2`, `b-com1`, `b-sup1`, `b-tri2`, `b-tri3`, `b-bis2`, `b-adj1`, `b-par2`.
Test : `tests/briques.js` (7 briques ; la règle du Z remise après la question : échec).
