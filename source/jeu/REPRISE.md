# Reprise du jeu des angles par un autre compte Claude (11 décembre 2026)

> **Pour le Claude qui reprend.** Lis d'abord **`CLAUDE.md` du jeu** (`source/jeu/CLAUDE.md`) : il commande. Ce fichier-ci est l'histoire.
> **À jour le 12 décembre** : essai n° 4 = signal « mauvaise direction » ; nouvelle direction décidée (`plan-decoupe.md`, section 8) et morceau de 2 minutes codé : **`atelier.html`**. L'adulte le joue puis décide. Ci-dessous, l'état du 11 décembre (nuit), gardé pour l'histoire.
> **État du 11 décembre (nuit)** : plan de la boucle longue validé par l'adulte ; **lot 1 codé** dans `chantier2.html` (ma cabane, commandes enchaînées, épreuve, outils qui s'ouvrent, planches ; `plan-boucle-longue.md`, section 9). L'adulte est le testeur, l'élève ne teste pas. La suite : l'essai n° 4 de l'adulte, puis les lots 2 et 3.

---

## 1. Le projet, en 10 lignes

- **L'adulte** est AESH (accompagnant d'élève en situation de handicap) en collège. C'est ton utilisateur.
- **L'élève** est en 5e. Il est peu motivé et n'apprend pas ses leçons, mais il « n'est pas bête ». Il a déjà lâché après un échec.
- Il aime : Rocket League, Minecraft, Roblox, Fortnite, le foot, le basket. En classe, il joue avec ses gommes, ses fluos, sa règle pliable.
- **Le but** : un jeu sur **le chapitre des angles de 5e**. L'élève doit :
  1. **comprendre** tous les angles du cours ;
  2. **les calculer** ;
  3. **justifier** pourquoi, comme au contrôle (« On sait que… / le lien / Donc… ») ;
  4. **les relier à la vraie vie**.
- Le jeu se joue **chez lui, seul**, sur un appareil inconnu (téléphone, tablette, PC) : doigt, souris, clavier, hors ligne.
- Le reste du dépôt est **l'Atelier des angles** (une appli pour l'AESH). Le jeu est **à part** : `source/jeu/` ne dépend de rien d'autre.

## 2. Ce qui est interdit ou déjà décidé (ne pas rediscuter)

**Vie privée** (le dépôt est public, GitHub Pages publie tout) :
- Jamais de donnée d'élève (prénom, photo, résultats) dans le dépôt.
- Jamais le cours ni les corrections du prof dans le dépôt. Seule la liste des notions est écrite (`conception.md`, section 5).
- Rien ne quitte l'appareil. La sauvegarde reste dans le navigateur (`localStorage`).
- N'envoie jamais le nom ni l'e-mail de l'adulte à un service extérieur.

**Décisions de l'adulte** (ses mots) :
- « Je ne vais pas créer un jeu où il peut se connecter en ligne avec d'autres (peut être dangereux, pas fait pour…) » → **jamais de jeu en ligne**.
- « Je donne le lien de mon appli des angles à aucun élève. » → le jeu ne renvoie jamais vers l'appli.
- « Kahoot essayé, ce n'est pas ce qui est recherché. »
- « Quand tu crées des jeux, notamment ce type de jeu avec plusieurs mini-jeux, soigne le menu pour qu'on puisse naviguer dedans. »
- **Aucune réussite au hasard** : pas de choix Oui / Non comme preuve de réussite. On fabrique la réponse.
- Après l'essai n° 3 : **on garde les planches (Le chantier) avec ce qui marche dans Tir** (quelques nombres à choisir, mesure exacte). MIRAGE, le basket et Tir sont **en pause**.

**Les 2 points qui ne se discutent pas** (dans `CLAUDE.md`, ils valent pour le jeu) :
1. **Il ne manque aucune étape** : chaque étape répond d'avance au « mais pourquoi ? ».
2. **Jamais se sentir nul** : jamais « faux » tout seul. L'aide est graduée et l'élève n'est jamais bloqué. Pas d'étoiles vides ni de score qui juge.

**Règles de forme** (`CLAUDE.md`) :
- Police Lexend.
- Pas d'emoji dans ce qu'on ajoute : les icônes sont dessinées en SVG.
- Erreur = orange ou pointillés, jamais rouge. La réponse juste ne se dit jamais par la couleur seule (forme + mot).
- Boutons de 44 px au moins.
- Une étape tient en 4 phrases et 32 mots au plus. Une bulle d'erreur fait 6 mots au plus.
- Les symboles s'expliquent en vraies phrases : // = « parallèle à », ≠ = « n'est pas égal à », â = « angle a ».

## 3. Comment parler à l'adulte

- En français, en le tutoyant.
- Phrases courtes, en listes, pas de pavés. L'adulte est TDAH et multi-dys.
- Style Feynman : garde le mot technique, explique-le avec une image concrète.
- Si l'adulte demande une vérification : une **synthèse courte** (ce qui était faux, ce qui est corrigé, ce qui reste).
- Pose une question seulement si la demande est ambiguë. Sinon, avance.
- Montre ce que l'élève voit (un exemple concret, une capture).

## 4. L'histoire des essais (le plus important)

| Essai | Ce qu'on a montré | Verdict de l'adulte | Ce qu'on a fait après |
|---|---|---|---|
| avant | MIRAGE (Tower Defense, mondes 1 et 2), après les prototypes `panier.html` et `chantier.html` | « Je ne comprends rien dès le 1er écran » | Départ guidé ajouté, puis **arrêt** : l'adulte a demandé une méthode d'abord (`methode.md`, `joueur-au-centre.md`, `fonctions.md`, portes 1 à 6) |
| n° 1 | `brouillon.html` v1 (« Brouillard », les opposés) | « Perdu. J'ai vraiment eu du mal à comprendre ce qu'il fallait faire. » (but invisible, rien ne dit ce qui se prend, trop d'essais-erreurs) | Grille des 4 secondes ajoutée à la méthode ; brouillon v2 : les opposés de bout en bout |
| n° 2 | `brouillon.html` v2 | « Je valide ce type de visuel », mais : trop répétitif, ne parle que des opposés ; pièce acceptée même avec plusieurs degrés d'écart ; on la fait entrer par la forme ; texte du bas pas lu | `tir.html` « Tir cadré » : tout le chapitre, but au degré exact dans le brouillard, on fabrique le nombre (180 − 43) |
| n° 3 | Tir, MIRAGE, le basket (`panier.html`), les planches (`chantier.html`) | **Planches + nombres de Tir** (choix « Planches + Tir ») | `chantier2.html` « Le chantier », 11 chapitres |
| diagnostic (11 déc., soir) | l'analyse « pourquoi c'est répétitif » | « ok » : jeu à part, sans date limite ; l'adulte est le testeur | `CLAUDE.md` du jeu, chantier figé, `plan-boucle-longue.md` à valider |
| **n° 4** | **`chantier2.html` + lot 1 de la boucle longue** | à venir | — |

Le détail de chaque essai (ses mots, puis ce qui a changé) est dans `fiches/porte-7.md`. Le tableau de l'essai n° 3 y est complet (12 lignes).

**Ce que l'adulte a dit à l'essai n° 3**, en résumé :
- Tir : « On sait que » arrivait trop vite. « 180 − … » était incompréhensible à ce stade. On ne savait pas où était le joueur ni où il regardait. Après une erreur : « trop de texte, montre-le ». Avec une mauvaise réponse, on ne pouvait plus tirer. On pouvait répondre par chance.
- Tir, ce qui marche : « il y a de l'idée pour le visuel, pour les calculs. Et c'est une bonne idée d'avoir des choix limités de chiffres. »
- Planches : il manquait des étapes, il y avait trop de texte. Il voulait du visuel, du dynamique, des étapes qui expliquent. Il remarquait : « on voit quand la planche n'est pas parallèle, trop facile ». Et : « La fenêtre "Explique au chef" risque d'être ouverte une seule fois. » Il faudra d'autres niveaux pour les autres notions.
- Basket : « adjacent, c'est un demi-cercle ? » (non : 2 parts collées, de 2 couleurs).
- MIRAGE : « Est-ce que tous les jeux sont déjà créés ? » et « l'explication des calculs serait à revoir ».

**Réponses déjà données à l'adulte** (ne pas les redonner comme si elles étaient nouvelles) :
- **MIRAGE** : seuls les mondes 1 et 2 sur 6 sont construits, la Tour ne l'est pas. Il est en pause (`OUVERTS = 2` dans `mirage/src/ui/main.js`), mais toujours ouvert depuis la page des jeux.
- **L'épaisseur de la planche** (« planche de 6 cm, 60° → 120° ? ») : l'épaisseur change les longueurs, jamais les angles. Les 2 bords d'une planche sont parallèles, donc la coupe a le même angle en haut et en bas (correspondants). 60° donne toujours 120° de l'autre côté.

## 5. Où on en est : `chantier2.html`, « Le chantier » (version 4)

- **Adresse à jouer** : https://jooxlaur-jooxlaur.github.io/atelier-angles/jeu/chantier2.html
- Page des jeux : https://jooxlaur-jooxlaur.github.io/atelier-angles/jeu/ (Le chantier en 1er, puis « Les essais d'avant »).
- **Source** : `source/jeu/chantier2.html`, un seul fichier (HTML + CSS + JS + SVG), sans bibliothèque, environ 750 lignes.
- **Dernier changement du jeu** : commit 947cc67 (ensuite, seulement ce fichier de reprise), sur `main` et sur `claude/friendly-fermat-5aj5n3`.

### Ce que voit l'élève

- **Il est le menuisier.** Une figure de planches, avec un coin vide (b̂ = « ? »). Il fabrique la pièce à couper avec des **tuiles de nombres** :
  - en orange, les mesures de la figure ;
  - 180, 90 et 360 arrivent après leur démonstration ;
  - puis « − » et « ÷ 2 ».
- La pièce se dessine dans sa main (en bas à gauche) pendant qu'il calcule. « Couper » la pose dans le coin.
- **La pièce n'entre qu'au degré près.** Une pièce fausse montre ce qui ne va pas :
  - un **trou rose** : « il manque 7° », l'air passe ;
  - ou une pièce qui **dépasse**, hachurée : « 7° de trop ».
  - Puis la figure change et la démonstration rejoue (6 mots au plus).
- Aide graduée :
  - 2 ratés : les tuiles utiles brillent ;
  - 3 ratés : le calcul est écrit, il ne reste qu'à couper. C'est compté « avec de l'aide », jamais « raté ».
- **Le carnet du chef**, dans chaque niveau, se remplit en touchant la figure :
  1. On touche ce qu'on sait (la planche droite, le petit carré, les flèches des parallèles, les petits traits, les mesures) → « On sait que… ».
  2. On choisit le lien parmi 3. Un mauvais lien rejoue sa preuve : on voit qu'elle ne tombe pas sur b̂.
  3. On touche b̂ → « Donc… ».
- **Bolt**, un robot qui fait les vraies erreurs des élèves, pose une pièce fausse. L'élève la **recoupe**.
- **Les croquis sont toujours dessinés parallèles** : seuls les nombres disent la vérité.
- **La carte du chantier** : un bouton par chapitre, avec son dessin et ses niveaux faits. Tout est ouvert. Elle contient aussi « Pour l'adulte » : explication, chiffres, « Tout effacer ».

### Les 11 chapitres (4 niveaux chacun, 8 pour le grand chantier)

| # | Chapitre | Notion |
|---|---|---|
| 1 | Les coins | aigu, droit, obtus, plat (on choisit le type) |
| 2 | La planche droite | supplémentaires (180) |
| 3 | Le coin du mur | complémentaires (90) |
| 4 | Le tréteau en X | opposés par le sommet (au niveau 4 : une fois sur 2, l'angle collé, 180 −) |
| 5 | La roue | tour complet (360) |
| 6 | L'étagère sous le toit | correspondants |
| 7 | Le renfort en Z | alternes-internes |
| 8 | La cale | parallèles ou pas : la cale = â − b̂, ou 0 |
| 9 | La ferme du toit | somme des angles du triangle |
| 10 | Le cadre photo | bissectrice (coupe d'onglet, ÷ 2) |
| 11 | Le grand chantier | mélange |

Les 4 niveaux d'un chapitre (chapitres 2 à 10) :
1. découverte ;
2. encore ;
3. Bolt ;
4. une tuile de trop (un étalon 180, 90 ou 360 déjà vu, en plus).

Exceptions :
- **Chapitre 1 (les coins)** : pas de Bolt ni de tuile de trop. Les 4 tuiles sont les 4 types (aigu, droit, obtus, plat), et l'élève choisit le bon.
- **Grand chantier** : une relation déjà vue au hasard à chaque niveau, Bolt aux niveaux 3 et 6, une tuile de trop à chaque fois.

Aux chapitres « même mesure » (opposés, correspondants, alternes), 180 est proposé dès que la planche droite a été vue : c'est le piège des élèves.

### Pas fait (idées notées, à décider avec l'adulte)

- La bille qui roule sur l'étagère après la coupe : seul le niveau à bulle existe.
- Avatar, maillot, récompenses entre les chapitres (la « cabane » d'Angle Jungle).
- Nommer les angles soi-même (lettres à toucher).
- Plus de niveaux et des figures plus variées (l'adulte l'avait demandé pour les autres notions : c'est fait par les 11 chapitres, mais chaque chapitre n'a que 4 niveaux tirés au hasard).
- **Police : Lexend n'est pas dans le fichier** (`chantier2.html`, `tir.html`, `brouillon.html` : seul `mirage.html` l'embarque). Sans Lexend installée, l'appareil prend sa police à lui. La règle du projet est « une seule police, Lexend ». Pas changé avant l'essai n° 4, pour que l'adulte juge la version qu'il a reçue. À faire ensuite : l'embarquer en base64 (la police est dans `source/fonts/` après `bash source/publier.sh`, ou comme `mirage/build.mjs`), puis relancer le test (les textes s'élargissent un peu).
- **Défauts vus à froid après publication** (grille des 4 secondes, `fiches/porte-7.md`, fin de la section du chantier v2), pas corrigés pour que l'adulte juge la version qu'il a reçue :
  - **la cale** : l'étiquette « cale = ? » peut partir loin de la jonction, sans trait de rappel (`caleDraw`) ;
  - **la démonstration de la planche droite** : l'arc bleu de 180° passe sur « b̂ = ? » ;
  - **Bolt** : sa bulle fait 3 lignes (19 mots), au-delà des 6 mots des bulles.
- Petits défauts vus et laissés :
  - la bulle du niveau peut toucher le haut de la planche (∆) ;
  - le triangle reste petit à 320 px ;
  - téléphone couché : « Touche les nombres pour fabriquer la mesure » tient sur 2 lignes.

## 6. Le code de `chantier2.html` (pour le changer sans tout relire)

| Quoi | Où (nom dans le fichier) |
|---|---|
| Sauvegarde | `KEY = "jeu-chantier-v2"`, `fresh()` = {ch, lv, seen, done, son, seed, sym, st} |
| Chapitres | `CH` (r = la relation, nom, niveaux) ; `relOfLevel` (au grand chantier, Bolt quand lv % 3 === 2) |
| Mots du carnet | `SHORT` (lien court), `WORD` (le mot du cours, une fois vu), `CONF` (les 2 liens qui embrouillent) |
| Bulles d'erreur | `HCAP` (6 mots au plus) |
| Figures | `gen(rel, o)` : angles en degrés entiers. Secteurs `{V, a, s, val, n}` avec n = "a", "b", "c" (chapeau dessiné). Planches `{p, q, k, nm}`. Codages : `F.par`, `F.sq`, `F.ticks`, `F.joint`. Miroir au hasard : `F.mir`. La cale : `F.T.cale` |
| Calcul | `useful()` (tuiles utiles), `answerX()` (la bonne pièce), `boltX()` (l'erreur de Bolt et ce qu'il croit), `val()` (de gauche à droite, − et ÷ 2), `okVal`, `why()` (piste : nombre négatif, 360, plus de 180, cale de 90 ou plus) |
| Jouer | `startLevel` (tuiles, Bolt, aide), `tapNum` (un nombre après un nombre le remplace), `tapOp`, `cut()` (bouton Couper : pièce juste, trou ou dépassement, ratés), `next` |
| Dessin | `draw`, `labelAt` + `spot` (place libre, sinon trait de rappel), `gapLabel`, `airFx`, `caleDraw`, `layout` (panneau en bas, ou à droite si l'écran est couché) |
| Démonstrations | `demo(rel)` joue `DEMO[rel]` (étapes rythmées par ▶) ; animations `claim(rel)` : `copyOv`, `wholeOv`, `refOv`, `rotP` |
| Carnet | `redac()`, `openCarnet`, `carnetUI`, `nextCarnetHint`, `lienChoices`, `tapFig` |
| Toucher | `hitAt(x, y)` : on calcule nous-mêmes ce qui est touché (étiquettes d'abord), car Chrome « aimantait » le doigt vers une planche |
| Son, voix | `tone` (WebAudio), `voice` (synthèse vocale fr-FR, â lu « angle a »), `say` |
| Carte | `mapUI` ; au 1er lancement, la carte s'ouvre |
| Pour les tests | `window.__c` = { hitAt, S, F, X, mode, busy, miss, bolt, CN, val, gen, answerX, tiles, go(ch, lv, sk), claim, redac, seed } |

**Ajouter un chapitre** :
1. une ligne dans `CH` ;
2. sa figure dans `gen` ;
3. ses cas dans `useful`, `answerX`, `boltX`, `okVal` ;
4. sa démonstration `DEMO` et son animation dans `claim` ;
5. ses mots `SHORT`, `WORD`, `CONF`, `HCAP` ;
6. sa rédaction dans `redac` ;
7. son dessin dans `relIcon` ;
8. son cas dans `tests/chantier2.js` (figures refaites et chapitre joué au doigt).

## 7. Tester et publier (commandes exactes)

Depuis la racine du dépôt :

```bash
cd source/jeu
NODE_PATH=$(npm root -g) node tests/chantier2.js /tmp/captures   # environ 3 à 5 min
node tests/strategie.js                                          # le registre fonctions.md doit tenir
cd ../.. && bash source/jeu/publier.sh                           # copie dans jeu/ (racine)
git add -A && git commit -m "Jeu : …" && git push -u origin <ta-branche> && git push origin HEAD:main
```

- Playwright est installé globalement : d'où `NODE_PATH=$(npm root -g)`. Ne réinstalle pas Playwright.
- **`tests/chantier2.js`** :
  - 3 000 figures refaites depuis les planches ;
  - chaque chapitre joué au vrai doigt (`touchscreen.tap`) à 414 px, 5 chapitres à 320 px, 4 à 896 × 414 couché ;
  - démonstration, pièce fausse vue, carnet, mauvais lien, 3 erreurs, nombre remplacé, Bolt, cale, carte, rechargement ;
  - 44 px, rien qui dépasse, textes l'un sur l'autre.
  - Il doit finir par « CHANTIER 2 : TOUT VA BIEN ».
- **Regarde les captures** (320, 414, 896 couché), pas seulement « ok ». Pour chaque écran, demande-toi avec un regard d'élève dys et TDAH : je sais quoi toucher en 2 secondes ? Rien n'est empilé ? Peu de nombres à la fois ?
- `publier.sh` lance `tests/strategie.js` et refuse de publier s'il échoue. Il copie `index.html chantier2.html tir.html brouillon.html panier.html chantier.html arene.html mirage.html` dans `jeu/`.
- **`jeu/` à la racine = fichiers générés** : ne les modifie jamais à la main. Pareil pour `source/jeu/mirage.html` et `source/jeu/arene.html` (construits par `node build.mjs` dans `mirage/` et `arene/`).
- GitHub Pages publie en 1 à 2 minutes après le push sur `main`. Le push sur `main` est autorisé par l'adulte.
- Les commits se terminent par les lignes d'attribution que donne ta session. Ne mets jamais de nom de modèle dans un commit ou un fichier.

## 8. Quand l'adulte t'envoie ses retours (essai n° 4 et suivants)

> Depuis le 11 décembre (soir) : avant de publier, joue toi-même la version et remplis la grille « Envie » (`CLAUDE.md` du jeu), en plus de la grille des 4 secondes. Ne propose jamais de faire tester l'élève.

1. **Écris ses mots** dans `fiches/porte-7.md`, nouvelle section « Essai de l'adulte n° 4 », avec un tableau **« Retour (ses mots) | Ce qui change »**, comme pour l'essai n° 3.
2. Si un retour est ambigu, **une** question (AskUserQuestion), avec ta recommandation en 1er. Sinon, avance.
3. **Avant de coder** (`CLAUDE.md`, « prise de recul ») :
   - est-ce que ça sert le but (comprendre, calculer, justifier, vraie vie) ?
   - regarde l'écran à froid (captures), compte les choses à toucher ;
   - écris les chemins : se tromper, recharger, changer d'appareil.
4. Pour chaque écran que tu changes, la **grille des 4 secondes** (`methode.md`, porte 7), avant de publier : le but se voit-il ? ce qui se prend se voit-il ? chaque retour se comprend-il sans mot ? une seule chose nouvelle à la fois ? Une case « non » = pas publié.
5. Change `chantier2.html`. Garde ce qui a été validé ; si tu enlèves quelque chose, dis-le.
6. Mets à jour `tests/chantier2.js`. Un test doit attraper vraiment le bug : remets le bug une fois pour vérifier.
7. Lance les tests et **regarde les captures**.
8. Ajoute une entrée dans `journal-boucle.md` (décisions, ce qui est fait, défauts vus et corrigés, « Arrêt : essai n° 5 »).
9. Mets à jour la ligne du jeu dans `CLAUDE.md` et ce fichier (section 4 et 5).
10. Publie, commit, push sur ta branche et sur `main`.
11. Réponds à l'adulte : court, en liste, ce que l'élève voit maintenant, ce qui a été vérifié et comment, l'adresse à jouer.

Méthode allégée (depuis l'essai n° 2, `methode.md` section 0 bis) : **une version jouable d'abord**, puis le tableau des retours, un test, des captures regardées. Les « portes » et le registre servent à vérifier, pas à retarder.

## 9. Ce qui existe d'autre dans `source/jeu/` (en pause, gardé)

| Fichier | Quoi | État |
|---|---|---|
| `chantier2.html` | **Le chantier v2** (version 4) | **en cours, essai n° 4** |
| `tir.html` | Tir cadré (version 3), 9 chapitres | en pause ; test `tests/tir.js` |
| `brouillon.html` | Brouillard (version 2), les opposés | en pause ; test `tests/brouillon.js` |
| `mirage.html` (← `mirage/`) | MIRAGE, Tower Defense où chaque tour est une preuve | en pause, mondes 1 et 2 sur 6 ; tests `mirage-moteur.js`, `mirage-jeu.js` |
| `panier.html` | Panier des couples (basket), prototype A | en pause ; `tests/jeux.js` |
| `chantier.html` | Le chantier sous le toit (version 1), prototype B | en pause ; `tests/jeux.js` |
| `arene.html` (← `arene/`) | Essai de style 3D (three.js, KayKit CC0) | en pause ; `tests/arene.js` |
| `maquettes.html` | 9 écrans de maquette | archive |
| `index.html` | La page qui propose les jeux | à jour |

## 10. Les documents, dans l'ordre de lecture

1. **Ce fichier.**
2. `CLAUDE.md` (racine) : « Les 2 points à garder absolument », « Règle n° 1 », la ligne « Jeu des angles ».
3. `fiches/porte-7.md` : tous les essais de l'adulte et ce qui a changé (**le plus utile**).
4. `journal-boucle.md` : le journal, tour par tour.
5. `methode.md` : la méthode (portes 0 à 8, les 22 pièges, section 0 bis = allègement).
6. `joueur-au-centre.md` : ce que l'adulte entend par « l'âme d'un jeu » (Yu-kai Chou vérifié, avatars, vraie vie).
7. `fonctions.md` : le registre (portes, stratégies, éléments ; les 16 compétences du cours × 6 temps). Vérifié par `tests/strategie.js`.
8. `conception.md` : le besoin (section 1), la recherche citée (section 2), le cours couvert (section 5), les notes Octalysis de l'adulte (section 5 bis).
9. Pour l'histoire seulement : `cahier-des-charges.md`, `dashboard.md`, `passes-octalysis.md`, `fiches/porte-1.md` à `porte-6.md`.

## 11. Si l'adulte parle de l'appli, pas du jeu

Le dépôt contient aussi l'Atelier des angles (l'appli de l'AESH, le Tableau) et l'Atelier des fractions. Pour eux : `CLAUDE.md` en entier, puis `source/diagnostic.md` (l'ordre P1 à P6), `source/plan-produit.md`, `source/tableau-v2.md`, `source/audit-angles.md` (section 4, « Avancement ») et `source/fractions/audit-fractions.md` (section 0). La dernière étape faite dans l'appli est notée dans ces fichiers et dans `source/journal-nuit.md`.

## 12. Ce qui ne passe pas d'un compte à l'autre

- **L'artifact claude.ai** de l'Atelier des angles appartient au compte qui l'a créé : depuis un autre compte, la republication est refusée. N'en crée pas un autre sans l'accord de l'adulte. Le jeu n'a pas d'artifact : GitHub Pages suffit.
- **Les conversations d'avant** ne sont pas lisibles : tout ce qui compte est dans les fichiers ci-dessus.
- **Les captures et photos de l'adulte** ne sont pas dans le dépôt (vie privée). S'il en faut, demande-les-lui.
- **Les préférences de l'adulte** (sa façon d'écrire, section 3) sont réglées dans son compte Claude, pas dans le dépôt. S'il ne les a pas recopiées dans le nouveau compte, suis quand même la section 3.
- **L'accès GitHub** : le nouveau compte doit être relié au même compte GitHub (propriétaire du dépôt `jooxlaur-jooxlaur/atelier-angles`), avec l'application Claude installée sur ce dépôt. Sinon : pas de clone ni de push. Ta session aura sa propre branche : travaille dessus, puis pousse aussi sur `main` (accord de l'adulte).
- **Les outils** : dans une session Claude Code dans le cloud, Chromium et Playwright sont déjà installés (`require('playwright')`). Ailleurs : `npm i -g playwright && npx playwright install chromium`.
