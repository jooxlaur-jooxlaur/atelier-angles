# Jeu des angles : conception (10 décembre 2026)

> **11 décembre** : pour la façon de concevoir, `methode.md` passe avant ce fichier ; pour le joueur, `joueur-au-centre.md` ; le registre des éléments : `fonctions.md`. Les sections 0 et 3 sont en partie dépassées (`cahier-des-charges.md`, section 14.4).

Ce fichier est **la mémoire du jeu**. Il sert à l'adulte (choisir) et au Claude qui construira le vrai jeu (reprendre sans rien perdre). Le tenir à jour à chaque étape.

Statut (10 décembre, soir) : **cahier des charges validé** (`cahier-des-charges.md` : c'est lui que suit le vrai jeu) ; **maquettes visuelles** (`maquettes.html`, 9 écrans) à montrer à l'élève pour choisir son monde. Rien n'est publié sur `main`.

**Règle ajoutée par l'adulte (10 décembre) : aucune réussite au hasard.** Ce jour-là, l'élève a réussi un QCM (4/5 exigé) en cochant au hasard plusieurs fois, sans rien savoir. « Il devra faire marcher sa réflexion pour réussir. Assez facile au début, mais à la longue il ne doit plus y avoir aucun hasard. » (Recherche : « jouer avec le système » = deviner ou abuser de l'aide ; lié à un apprentissage bien plus faible, Baker, Corbett, Koedinger 2004.)
- **A ne passe pas** (2 à 4 paniers = 25 à 50 % au hasard, deviner rapporte des points).
- **B à moitié** : la mesure tapée est sûre (1 chance sur 170) ; mais « Ça tient / Ça roule » = 1 chance sur 2, 3 ratés exprès font passer le niveau, et « Explique au chef » se range tout seul après 2 erreurs.
- Pistes : produire au lieu de choisir ; la raison ET le nombre ; l'aide n'est jamais une réussite (ni points ni niveau) ; pas de réessai sur la même question (nouveaux nombres) ; un niveau = 3 réussites de suite, du 1er coup, sans aide, sur 3 figures différentes ; niveaux fabriqués (jamais 2 fois pareils).
- Mesure du succès proposée : un exercice-témoin sur papier (3 exercices du cours, sans aide) avant le jeu et avant le contrôle ; puis la note du contrôle. Indicateurs : parties lancées seul chez lui, réussites prouvées par notion ; garde-fous : réponses au hasard, abandons après un échec.
- Réponses de l'adulte (10 décembre) : contrôle **pas encore fixé, sans doute la semaine prochaine** ; garder les prototypes s'il y a du bon dedans (gardés comme **référence**, voir section 4 : à garder de A = le pourquoi lié au panier choisi, le lien de défi ; de B = la mesure tapée, la conséquence visible, le générateur de niveaux ; à jeter = tout choix à 2 ou 4 réponses comme preuve de réussite). Puis : **pour lui d'abord**, sans doute d'autres plus tard (rien de personnel dans le code) ; il **n'a pas appris ses leçons** : on part du principe qu'il **ne sait rien** (le jeu apprend avant de demander : palier 1 « Découvrir ») ; pas d'exercice-témoin de départ.
Adresse : `https://jooxlaur-jooxlaur.github.io/atelier-angles/jeu/` (après publication).

---

## 0. Pour le Claude qui reprend (autre compte)

> **À jour (11 décembre, nuit) : lis d'abord `source/jeu/REPRISE.md`** (où on en est, essai n° 4 de `chantier2.html`, commandes, quoi faire des retours). La liste ci-dessous date des prototypes A et B.

- **Lis d'abord** : ce fichier en entier, puis `CLAUDE.md` à la racine (section « Les 2 points à garder absolument » et « Règle n° 1 » : elles valent aussi pour le jeu).
- **Les fichiers** :
  - `source/jeu/cahier-des-charges.md` : **ce qu'il faut construire** (validé par l'adulte).
  - `source/jeu/arene.html` : **essai de style en 3D** (three.js + pack libre KayKit), jouable ; source dans `source/jeu/arene/` (`node build.mjs`), test `tests/arene.js`. Voir cahier des charges, sections 11 à 13 (v3 : un débutant apprend en jouant ; v4 : Bolt, l'aide qui s'adapte) et `dashboard.md` (Strategy Dashboard Octalysis).
  - `source/jeu/maquettes.html` : 9 écrans du futur jeu (choisir son monde, carte, découvrir, repérer, calculer, prouver, aide, défi, carnet) ; barre du bas = navigation des maquettes (« ? » = pourquoi cet écran) ; `maquettes.html#5` ouvre l'écran 5. Écrans 3 à 6 jouables en partie. Dessins dans le code (SVG), sans bibliothèque.
  - `source/jeu/index.html` : la page qui propose les jeux.
  - `source/jeu/panier.html` : prototype A (un seul fichier, sans bibliothèque).
  - `source/jeu/chantier.html` : prototype B (pareil).
  - `source/jeu/tests/jeux.js` : test qui joue vraiment (Playwright, au doigt), 4 tailles d'écran, captures.
  - `source/jeu/publier.sh` : copie vers `jeu/` à la racine (fichiers publiés par GitHub Pages, **ne jamais les modifier à la main**).
- **Le jeu ne dépend de rien d'autre dans le dépôt.** On peut copier `source/jeu/` dans un autre dépôt et il marche.
- **Tester** : `cd source/jeu && NODE_PATH=$(npm root -g) node tests/jeux.js [dossier-captures]`. Regarder les captures (320, 414, 896 couché, 1280), pas seulement « ok ».
- **Publier** : `bash source/jeu/publier.sh`, puis commit et push sur `main`.
- **Stockage** (navigateur seulement, rien n'est envoyé) : `jeu-panier-v1` = {best, stage, snd, runs} ; `jeu-chantier-v1` = {lv, coins, seen}.
- **Pour un test** : `window.__panier` (game, makeFig, shoot, STAGES) et `window.__chantier` (G, S, startLevel, setVal, pose, bet, levelDef, answerOf, redOf).
- **Ce qui est interdit** (dépôt public) : le cours du prof, une photo, un prénom, une donnée d'élève. Ce qu'on a tiré du cours est écrit en section 5, c'est tout.

---

## 1. Le besoin (ce que l'adulte a dit)

- Élève de 5e, peu motivé : « il n'apprend pas ses cours ». L'adulte pense qu'il **n'y voit pas l'intérêt**.
- Il aime : **Rocket League, Minecraft, Roblox, Fortnite** ; en sport, **foot et basket**.
- En classe, il est là mais pas dans sa tête. Il joue avec ce qu'il a sous la main :
  - il dessine des **visages sur ses gommes** et les fait **se battre** ;
  - il met ses **fluos debout** pour **construire des tours** ;
  - il fait **tourner sa règle pliable** sur la table ;
  - il joue avec son **taille-crayon**.
- Il copie la correction (ou l'adulte écrit pour lui).
- Prochain contrôle : **les angles** (tout le cours de la section 5 a été vu en classe).
- Le jeu doit :
  - **mettre le cours en pratique** (exemple de l'adulte : des meubles sous un rampant) ;
  - être **agréable à regarder**, pas forcément réaliste (comme un style cubique) ;
  - avoir des **niveaux**, sauvegardés, de **plus en plus durs** ;
  - permettre des **défis avec l'adulte** (« je suis au niveau 120, bats-moi ») ;
  - tenir compte du fait que **les ados ne lisent pas les tutoriels** ;
  - faire **comprendre** (pourquoi c'est parallèle ou pas, donc bancal ou pas), puis laisser l'élève faire ses stratégies ;
  - faire **argumenter** comme au contrôle (« On sait que », « Donc »), sans le faire lâcher ;
  - se jouer **chez lui**, seul (sur quoi ? **on ne sait pas** : téléphone, PC, tablette → tout doit marcher, doigt, souris, clavier).
- Organisation : l'adulte réfléchit avec Claude (ce compte) et reçoit les prototypes. (Dépassé : le jeu a été fait ici jusqu'à la version 4, `chantier2.html`. La suite peut se faire sur un autre compte : `REPRISE.md`.)

---

## 2. Ce que dit la recherche (sources)

| Idée | Ce qui est montré | Source |
|---|---|---|
| La motivation, c'est **« j'y crois » × « ça sert »** | Écrire en quoi la matière sert dans sa vie a fait monter l'intérêt et les notes, **surtout chez ceux qui doutaient d'eux**. Mais une étude de 2025 au collège n'a pas vu d'effet à court terme : un discours ne suffit pas, il faut le **vivre**. | Hulleman et Harackiewicz, *Science*, 2009 ([résumé](https://pmc.ncbi.nlm.nih.gov/articles/PMC5589190)) ; 2025 ([Springer](https://link.springer.com/article/10.1007/s12144-025-07953-2)) |
| Pourquoi les jeux accrochent | Ils nourrissent 3 besoins : **se sentir capable** (compétence), **choisir** (autonomie), **être relié aux autres**. | Ryan, Rigby, Przybylski, 2006 ([PDF](https://link.springer.com/content/pdf/10.1007%2Fs11031-006-9051-8.pdf)) |
| **Les maths doivent être le geste du jeu** | Version où les maths sont le geste : les enfants ont appris plus et ont joué **7 fois plus longtemps** de leur plein gré. Nuance : une reprise de l'étude a trouvé la même motivation dans les 2 versions ; une étude de 2022 dit que le gain vient de **l'attention** (on regarde les maths parce qu'il le faut pour jouer). | Habgood et Ainsworth, 2011 ([notice](https://shura.shu.ac.uk/3556)) ; Cutting et Iacovides, 2022 ([PDF](https://eprints.whiterose.ac.uk/189921/1/LearningByDoingCuttingAndIacovides090822.pdf)) |
| Le piège des récompenses | Une récompense **promise pour faire la tâche** fait baisser l'envie de la faire pour elle-même (128 études). Un retour qui **dit ce qu'on sait faire** (compliment, information) n'a pas cet effet dans la même étude : les points doivent informer, pas payer. | Deci, Koestner, Ryan, 1999 ([PubMed](https://pubmed.ncbi.nlm.nih.gov/10589297/)) |
| La gamification marche peu, sauf… | Effets petits mais réels. Ce qui aide : **une histoire** (fiction) et **les autres** (compétition **et** coopération ensemble). | Sailer et Homner, 2020 ([PDF](https://opus.bibliothek.uni-augsburg.de/opus4/files/109056/109056.pdf)) |
| Le bon niveau de difficulté | Calcul théorique : on apprend le mieux en réussissant **environ 85 %** du temps. Pas testé dans des jeux : c'est une **cible de départ**, pas une loi. | Wilson et coll., 2019 ([résumé](https://news.arizona.edu/news/learning-optimized-when-we-fail-15-time)) |
| Essayer avant l'explication | Chercher d'abord, puis recevoir l'explication, fait mieux comprendre (53 études), **si l'élève a quelques bases**. | Sinha et Kapur, 2021 ([résumé](https://phys.org/news/2021-09-productively-wiser.html)) |
| L'explication au bon moment | Les bons jeux ne donnent pas l'info avant : **au moment où on en a besoin**, dans le monde du jeu. | Gee, 2003 ([texte](https://blogs.ubc.ca/jenniferlazareck/files/2013/07/James-Gee-Article-learn-from-games-LIBE447B.pdf)) |
| Tutoriel sans texte | Le 1er niveau d'un jeu de plateforme célèbre apprend tout **sans une phrase** : chaque chose arrive seule, l'échec ne coûte rien. | Analyse de conception ([Medium](https://medium.com/swlh/the-perfect-game-tutorial-analyzing-super-marios-level-design-92f08c28bdf7)) |
| TDAH | Les jeux donnent un endroit **sans danger pour se tromper**. Les preuves pour les maths chez les ados TDAH sont **minces** : on regardera sur lui. | Revue 2025 ([Springer](https://link.springer.com/article/10.1007/s00787-025-02788-5)) |

**Ce que j'en tire pour lui** : son « je n'apprends pas » est sans doute autant « de toute façon je rate » que « ça ne sert à rien ». Le jeu doit donc donner **des réussites rapides** (j'y crois) **et** montrer l'angle **qui fait tenir quelque chose** (ça sert).

---

## 3. Les 10 règles du jeu (déduites de la section 2)

1. **Le cours est le geste** : on règle une scie, on tire dans un panier ; on ne répond pas à un quiz pour avoir le droit de jouer.
2. **Calculer doit battre deviner** : la mesure exacte rapporte plus ; deviner marche parfois, jamais aussi bien.
3. **L'échec est drôle et montre pourquoi** : la planche penche, le ballon roule ; jamais « Faux ».
4. **3 paliers d'aide** (comme l'appli) : piste → « presque » + le dessin (F, Z, angle plat) → « Ce n'est pas grave » + la réponse réglée pour lui. On finit **toujours sur une réussite**.
5. **Pas de tutoriel à lire** : une main dessinée montre le geste (2 fois, puis plus jamais) ; une phrase de 6 mots au plus en haut.
6. **L'explication arrive après l'essai**, pas avant (essayer d'abord).
7. **La difficulté suit le joueur** : vise environ 85 % de réussite ; 2 ratés de suite = un cran plus facile, **sans le dire**.
8. **Des points qui informent**, jamais un salaire pour avoir joué ; un record à battre ; **pas d'étoiles vides**, pas de « 3/10 ».
9. **Le défi avec l'adulte** : un lien contient le score et le tirage (même partie pour les deux). Pas de compte, pas de serveur.
10. **Argumenter = ranger des tuiles** (On sait que / le lien / Donc), comme au contrôle ; bonus, pas obligatoire au début ; une tuile piège expliquée.

---

## 4. Les concepts

### A. « Panier des couples » (fait : `panier.html`)
- **Quoi** : un tableau à la craie montre 2 angles en jaune. Il **glisse le ballon** vers le panier du bon couple : opposés par le sommet, adjacents, alternes-internes, correspondants. 60 secondes, séries (×2, ×3, ×4), bonus si rapide.
- **Le cours** : **reconnaître** les couples (la « mémorisation des couples » du prof, le parcours ceinture jaune).
- **Montée** : niveau 1 = 2 paniers (opposés, adjacents) sur un X ; 2 = + alternes-internes ; 3 = + correspondants ; 4-5 = figure tournée, droites **pas toujours parallèles** (le nom ne dépend pas des parallèles : piège du cours). 4 de suite = niveau +1 ; 2 ratés de suite = niveau −1. Un nouveau panier arrive avec l'étiquette « NOUVEAU ».
- **Erreur** : le bon panier s'allume, le dessin (Z ou F) apparaît en rose, et une carte dit **pourquoi pas celui choisi** (« Ici, les 2 angles n'ont pas le même sommet. ») puis pourquoi le bon.
- **Défi** : « Défier quelqu'un » → lien `panier.html#defi=<score>-<graine>` ; l'autre a le même tirage et voit « 1240 points à battre ».
- **Limite honnête** : c'est un quiz avec un habillage (le tir ne demande pas de maths). Utile pour **les automatismes**, pas pour comprendre.

### B. « Le chantier sous le toit » (fait : `chantier.html`)
- **Quoi** : vue de côté, style cubique. Il règle **l'angle de la scie** (glisser, ou − / +), puis « Couper et poser ». Juste : « Clac ! Ça tient. » Pas juste : **la planche penche et le ballon de basket roule et tombe**.
- **Le cours** : **calculer un angle** avec une raison, et **savoir si c'est parallèle** (sinon c'est bancal) :
  - niveau 1 : étagère sous le toit, le sol // l'étagère → **correspondants** ;
  - niveau 2 : renfort en Z entre 2 étagères → **alternes-internes** ;
  - niveau 3 : l'autre coin du renfort, sur l'étagère droite → **supplémentaires** (angle plat) ;
  - niveau 4 : « Ça va rouler ? » : â = 58°, b̂ = 62° → il parie ; **58 ≠ 62, pas parallèles, ça roule** (exercice 13 b du cours) ;
  - niveaux 5 à 8 : les mêmes, retournés, avec d'autres mesures ; « Ça tient » quand â = b̂ ; un coin en **2 étapes** (Z puis angle plat) ;
  - niveau 9 et plus : fabriqués, de plus en plus durs (2 étapes plus souvent ; à partir du 14, mesures au degré près).
- **Aide** : 1er essai = la piste, l'angle orange clignote ; 2e = « Presque : 3° de trop » + le F ou le Z dessiné en bleu ; 3e = « Ce n'est pas grave. Il fallait 35°. » et la scie est **réglée pour lui** : il pose, ça tient.
- **Pièces** : 300 du 1er coup, 200 du 2e, 100 ensuite ; « Explique au chef » +100.
- **Explique au chef** : 3 tuiles à ranger (On sait que / Le lien / Donc). Une mauvaise tuile dit pourquoi ; 2 erreurs de suite = l'appli range la bonne. Dès le niveau 6, une **tuile piège** (« opposés par le sommet », avec sa raison).
- **Sauvegarde** : le niveau atteint et les pièces (« Reprendre au niveau 4 »).

### C. Idée pas encore faite : « Le monde du bureau » (son univers à lui)
- Tout se passe **sur une table d'élève, en géant** : les personnages sont **des gommes à visages** (il les dessine lui-même : c'est à lui), on construit avec **des fluos et des règles**, une **règle qui tourne** sur une punaise fait des angles.
- Ce que ça donne : la règle qui tourne autour d'un point = **2 bouts toujours opposés par le sommet** et des angles **supplémentaires** à côté ; une tour de fluos tient si les étages sont **parallèles**.
- Pourquoi : ce qu'il fait déjà de ses mains en classe devient le jeu. **À valider avec lui** : il peut trouver ça « bébé » ; Minecraft et Roblox disent plutôt « je construis mon monde ».
- Peut être **l'habillage** de B (le chantier) au lieu du grenier.

### D. Le défi avec l'adulte (dans A, à mettre dans le jeu choisi)
- Lien de défi (fait dans A). Pour B : « bats mon niveau 12 avec plus de pièces », même suite de niveaux (ils sont fabriqués à partir du numéro : `levelDef(n)` donne toujours le même niveau).
- Idée de coopération (Sailer et Homner : compétition **et** collaboration) : un chantier à 2, chacun coupe une pièce.

---

## 5. Le cours couvert (tiré du cours du prof, 5e, sans le recopier)

Notions vues en classe, et où elles sont dans les prototypes :

| Notion | A Panier | B Chantier |
|---|---|---|
| Nommer un angle (sommet, 2 côtés) ; aigu, droit, obtus, plat (= points alignés), nul | — | (les angles â, b̂) |
| Complémentaires (somme 90°), supplémentaires (somme 180°) | — | supplémentaires (niv. 3) |
| Adjacents | oui | — |
| Opposés par le sommet | oui | tuile piège |
| Bissectrice | — | à faire |
| Points alignés ⇔ angle plat (ex. 25, 26 : 179° ≠ 180°) | — | à faire (« pas alignés : ça ne tient pas ») |
| Alternes-internes (définition, et les 2 propriétés : égaux ⇔ parallèles) | oui | oui (niv. 2, 8) |
| Correspondants (définition, et les 2 propriétés) | oui | oui (niv. 1, 4, 7) |
| Conclure « pas parallèles » : a ≠ b (ex. 13 b, 52) | — | oui (niv. 4) |
| Rédiger : On sait que / le lien / Donc | — | oui (Explique au chef) |
| 2 droites perpendiculaires à une même droite sont parallèles (ceinture jaune 5) | — | à faire |

**Somme des angles d'un triangle (180°)** : pas dans le cours reçu, mais **vue en classe** (l'adulte, 10 décembre, nuit) : elle entre dans le jeu (pouvoir Triangle, `dashboard.md`).

**2e document du prof (le cours tapé, « Chapitre 5 », reçu le 10 décembre)** : mêmes notions, avec des précisions à respecter dans le jeu :
- **Adjacents** : même sommet, un côté commun, **et de part et d'autre** de ce côté. Le cours montre 2 contre-exemples (même sommet, mais un angle par-dessus l'autre) : bon piège pour le jeu.
- **Opposés par le sommet** : côtés dans le prolongement l'un de l'autre ; symétriques par rapport au sommet, **donc même mesure**.
- **Correspondants** : non adjacents, **du même côté** de la sécante, **l'un entre les droites, l'autre non**. **Alternes-internes** : non adjacents, **de part et d'autre** de la sécante, **tous les 2 entre** les droites. Notation du cours : (d), (d'), sécante (∆) ; angles numérotés 1, 2, 3.
- Propriétés dans les 2 sens : parallèles ⇒ même mesure ; même mesure ⇒ parallèles.
- **Une même droite peut jouer 2 rôles** : dans une figure à 4 droites, (d') est une des 2 droites pour la sécante (f), et c'est la **sécante** de (e) et (f). Notion difficile : pour les derniers niveaux.
- Rédaction du cours : « Les angles 1 et 2 sont alternes-internes par rapport à la droite (e) et sont de même mesure. Donc les droites (d) et (d'), coupées par la sécante (e), sont parallèles. »

---

## 5 bis. Ce que l'adulte a partagé sur la gamification (cours Octalysis de Yu-kai Chou, ses notes ; pas dans le dépôt)

Ce qui sert au jeu (et où c'est appliqué : cahier des charges, section 11) :
- **Personne n'est obligé de jouer** : partir de ce que le joueur doit ressentir, pas des points et des badges.
- **4 moments** : découverte, premiers pas, tous les jours, fin de jeu ; chacun a besoin de sa raison de rester.
- **8 moteurs de motivation** (« Core Drives »). Les plus durables sont la **créativité avec un retour immédiat** (on combine des briques et on voit le résultat : échecs, Minecraft), **les autres**, **la surprise**. Les récompenses seules (points, badges) font agir pour la récompense et s'arrêtent avec elle.
- Premiers pas : **ne jamais laisser plus de 4 secondes sans savoir quoi faire** ; mener vite à la 1re grande victoire.
- **Boss** = un défi dur et juste, qu'on choisit d'affronter, qui reprend tout, sans perte définitive, qu'on peut retenter. Le contrôle classique enfreint ces 3 dernières règles.
- **Déblocage** : un palier ouvre une nouvelle façon de jouer, pas un simple badge.
- Des points pour **bien faire**, pas pour beaucoup faire.
- **Vrais choix** (plusieurs stratégies gagnantes) plutôt qu'une illusion de choix.
- **Phrase à trou** : faire produire le mot plutôt que le faire lire.
- Petit bravo pour les petites réussites, vraie fête pour les grandes.

## 6. Ce qui reste à décider (questions à l'adulte)

1. **Lequel l'élève préfère** (A, B, ou C à faire) ? Le faire essayer 5 minutes chacun et **regarder** : où il sourit, où il décroche, ce qu'il dit. C'est la meilleure donnée qu'on puisse avoir.
2. **L'univers** : grenier réaliste (B), monde du bureau (C), ou un monde à lui (stade, Minecraft-like) ?
3. **Sur quoi il joue chez lui** : à lui demander (téléphone ? PC ? console ?).
4. Le défi : on garde le lien (rien d'envoyé) ou il faut un classement entre plusieurs élèves (il faudrait un serveur : **pas maintenant**, vie privée).

## 7. La suite (pour le vrai jeu)

- **Technique conseillée** : petits fichiers (`src/angles.js` = calculs purs et testables, `src/niveaux.js`, `src/rendu.js`, `src/sons.js`) assemblés en **un seul fichier hors ligne** par esbuild, comme `source/proto/` (voir `CLAUDE.md`). Canvas 2D, **sans moteur de jeu** tant qu'il n'y a pas de vraie physique (un moteur comme Phaser pèse environ 1 Mo : trop pour une vieille tablette, et inutile ici). Matter.js (MIT, environ 80 ko) seulement si on veut que les choses tombent pour de vrai.
- **Installable et hors ligne** (manifest + service worker à lui, territoire `jeu/` : ne pas toucher au service worker des angles).
- **Un test qui refait chaque calcul** (comme `tests/jeux.js` : 40 niveaux, 2000 figures) et des **captures regardées**.
- Le **regard d'élève dys / TDAH** de `CLAUDE.md` : en 2 secondes je sais quoi toucher ? peu de nombres à la fois, chacun de la couleur de son arc ? une seule action principale ?
- Ce qui manque dans B : bissectrice, points alignés, perpendiculaires, mode « chrono » pour les forts, le défi par lien, des sons coupables (bouton « Son »), un vrai décor qui change (grenier, cabane, stade).

## 8. Journal

- **10 décembre 2026** : analyse, recherche, prototypes A et B, test `tests/jeux.js`, ce fichier.
- **10 décembre 2026 (nuit, 4)** : retour de l'adulte (pièce de la preuve pas à sa place, deux « 118° », « pourquoi 180 − 62 ? », rien ne s'adapte aux ratés, « parallèles : même direction » pas juste, que des tutoriels, pas d'histoire, Dashboard Octalysis pas suivi). `dashboard.md` écrit **avant** de coder (5 éléments du Strategy Dashboard, 8 Core Drives × 4 phases, structure, audit, recherche citée). Essai v4 : Bolt (robot qui fait les vraies erreurs, l'élève le juge puis le corrige), 3 activités qui alternent (geste → Bolt → seul), l'aide qui suit l'élève (0 seul, 1 la raison d'abord, 2 le geste montré ; une réussite aidée ne compte pas), la barre de 180 et « on avance » (118 → 120 → 180), les rails prolongés (ils se croisent / jamais), pièce de la preuve posée exactement. Test `tests/arene.js` sections 7 à 9. Détail : cahier des charges, section 13.
- **10 décembre 2026 (nuit, 3)** : retour de l'adulte (trop de texte, schémas décoratifs, « 51 recopié sans comprendre », ennui, débutant total). Essai `arene.html` refait (v3) : un angle = une pièce ; 3 gestes = 3 propriétés (glisser = correspondants, demi-tour = opposés, demi-tour posé sur la ligne = 180 −) ; bulles de 6 mots, main fantôme, cartes de mots, « Devine d'abord », ▶ Revoir. Test `tests/arene.js` refait (maths refaites depuis les droites, 3 façons de tricher → jamais un chapitre, chaque niveau au doigt). Détail : cahier des charges, section 12.
- **10 décembre 2026 (nuit, 2)** : vérification « tout doit être juste » : règle manquante (correspondants ⇒ même mesure), ĉ jamais montré, rédaction en 2 étapes, pourquoi d'un raté, tampon qui cachait le nombre, parallèles non dites dans 2 maquettes, niveau 12 rejouable en rechargeant. Détail : cahier des charges, section 11.7.
- **10 décembre 2026 (nuit)** : retours de l'adulte (il choisit de jouer ; outil de calcul ; pas de look éducatif, outils faits pour le jeu ; mode créatif et stratégies ; justifications en phrases puis en code ; « ça se voit sur le dessin »). Notes Octalysis lues. Essai 3D `arene.html` (three.js + KayKit CC0), testé à 414, 320, 896 couché (`tests/arene.js`, qui attrape une porte qui bougerait avant le tir).
- **10 décembre 2026 (soir)** : règle « aucune réussite au hasard » ; audit de A et B ; cahier des charges validé ; maquettes visuelles (3 mondes, 5 paliers, regardées à 320, 414 et 896 couché). À 320 × 568, l'écran « Calculer » laisse une petite figure (raison + clavier prennent la place) : dans le vrai jeu, replier les raisons en une pastille une fois choisie.

### 10 décembre 2026 (nuit, 5) : tout repenser (retour de l'adulte sur la v4)
- Retour : « grave répétitif », pas de défis qui ont du sens, pas de stratégies, « pas l'âme d'un jeu » ; CD1, CD3, CD5 trop faibles ; Black Hat au choix demandé ; calculette ; « Même mesure, ou 180 − ? » pas compris ; barre de 180 incomplète ; rien ne dit que les rails sont parallèles ; préparer le contrôle (rédaction, plusieurs angles).
- Réponse : `dashboard.md` réécrit en entier (v5, « MIRAGE : les plans mentent, toi tu prouves ») : pourquoi la v4 lasse, le joueur, métriques, actions, boucle de jeu avec boosters, récompenses, modes au choix, social, monde ouvert à quartiers, brainstorm 4 × 8, liste Power × Ease, plan de bataille L1 à L8. Rien n'est codé avant l'accord de l'adulte.
