# Atelier des angles (5e)

Appli pour expliquer le chapitre des angles en 5e, utilisée par des AESH avec un élève : figures à manipuler, parcours pas à pas, « Préparer le contrôle » (test, entraînement, contrôle blanc), fiche mémo.

## Où est quoi
- `source/atelier-angles.html` : LE fichier source (HTML, CSS et JS dans un seul fichier). C'est le seul à modifier.
- Racine du dépôt (`index.html`, `sw.js`, `manifest.webmanifest`, icônes, `fiche-memo-angles.pdf`) : fichiers générés, publiés par GitHub Pages. Ne pas les modifier à la main.
- La même appli est aussi publiée comme artifact claude.ai : https://claude.ai/artifact/BnXbfbiffG1fWMC371cFCg (republier `source/atelier-angles.html` avec l'outil Artifact, même URL).

## Reconstruire et publier
1. Modifier `source/atelier-angles.html`.
2. Tester depuis `source/` : `node tests/prep1.js` (crée test.html et vérifie les exercices), puis `node tests/prep9.js`, `node tests/prep4.js`, `node tests/touch.js`, `node tests/check3.js` (après `publier.sh` : il lit la version hors ligne), `node tests/coherence.js`.
3. `bash source/publier.sh` : version hors ligne, PDF (2 pages A4), app installable, copiés à la racine.
4. Commit et push sur `main` : GitHub Pages publie en 1 à 2 minutes. Les tablettes prennent la nouvelle version à leur prochaine ouverture avec internet.

## Règles de l'appli
- Tout doit rester épuré et clair, pour l'adulte comme pour l'élève : un écran = une action principale.
- Pas à pas « cerveau fatigué » (les deux applis) : une étape = une idée, 4 phrases et 32 mots au plus (20 mots par phrase). Affichage une phrase par ligne (`sentLines` / `stepHTML`), calcul jamais coupé en fin de ligne. Un mot nouveau s'explique quand il arrive, avec une image concrète ([OA), sécante, alignés, dixième…). Une seule question à la fois. **mot** = gras. Vérifié par `tests/coherence.js` (angles) et `tests/check.js` section 21 (fractions).
- Notation du cours : (d), (d'), (∆) ; la bissectrice est une droite.
- Aucune donnée d'élève ne quitte l'appareil (prénom ou initiales seulement, en local).
- Nommer un angle : un point posé sur le même côté donne le même angle (^CBA^ = ^CBH^). « Lire un angle » liste tous les noms (`allNames` / `otherNames`) ; `GENS.nommer` a la variante « Quel autre nom lui va aussi ? » (pièges : point de l'autre côté du sommet, angle nul ou plat, sommet pas au milieu).
- Mesurer : estimer d'abord (repères 45°, 90°, 135°, 180°) ; `GENS.mesurer` a la variante « à vue d'œil » (choix).
- Parallèles cachées dans un triangle (exercice 52 p. 207) : mode `tri` de l'onglet Parallèles (bouton « Dans un triangle »). Triangle TAN, R sur [AT], I sur [TN] ; `tA` = ^TAN^, `dd` = pente de (RI) par rapport à (AN) (0 = parallèles), `ext` = côtés prolongés en pointillés (point O), `meth` = "z" (^RAO^ = 180 − ^TAN^, alternes-internes avec ^ARI^) ou "f" (^TRI^ = 180 − ^ARI^, correspondant à ^TAN^, sans prolonger), `qv` = ne cacher que la conclusion. Rotations propres `TROTS` (15° = comme le livre). Pas à pas `b-par3`. `GENS.probleme` a les variantes `partri` (type 52) et `parvoisin` (type 40 p. 206 : le voisin à 180° d'abord, puis le Z). Le PDF de la fiche mémo doit rester à 2 pages (vérifier avec `pdfinfo fiche-memo-angles.pdf`).

# Atelier des fractions (5e) — appli séparée

Fractions simples et écriture décimale (automatismes du cahier : [1/2] = [5/10] = 0,5 ; [5/2] = 2 + [1/2] ; [10/8] = [1250/1000] = 1,25…). Mêmes outils prof / AESH / élève que les angles.

- **Pas encore intégrée à l'Atelier des angles** (choix de l'utilisateur) : aucun lien depuis l'appli angles. Elle vit à part, à l'adresse `…/atelier-angles/fractions/`. L'intégrer seulement quand l'utilisateur le demandera.
- `source/fractions/atelier-fractions.html` : LE fichier source. Dossier `fractions/` à la racine : fichiers générés, ne pas les modifier à la main.
- Tester depuis `source/fractions/` : `node tests/check.js` (calculs, exercices générés, tous les boutons, parcours, contrôle blanc à 20/20, fiche papier, sauvegarde).
- Publier : `bash source/fractions/publier.sh` (hors ligne, PDF 2 pages A4, app installable, copiés dans `fractions/`), puis commit et push sur `main`.
- Les deux applis partagent le même site : chaque service worker ne vide que ses propres caches (`angles-…`, `fractions-…`), et celui des angles ignore `/fractions/`. Les clés de stockage local sont séparées (`angles-…` / `fr-…`, `fractions-…`).
- Code couleur fixe : haut (numérateur) orange, bas (dénominateur) bleu, × et ÷ violet, dixièmes rose, centièmes vert, millièmes sarcelle, dix-millièmes ocre (`--d10000`).
- Tout est paramétrable par l'adulte, sans toucher au code :
  - « Les calculs du prof » (Préparer le contrôle) : un calcul par ligne, `?` là où l'élève répond (`1/2 = ?/10`, `5/2 = ? + ?/2`, `3/4 de 20`, `comparer 3/4 et 5/8`, question libre `… | réponse`). Lu par `parseCalc` ; ajouter un format = l'ajouter là, dans `CALC_EX` et dans `tests/check.js` (section 20).
    - Formats du cahier de 6e : comparer avec `<`, `=`, `>` (`18/3 ? 1`, `8,74 ? 847/100`, `MK.cmpN`) ; encadrer (`? < 59/4 < ?`, `encadrer 7,382 au dixieme`, type de réponse `enc` : deux cases autour du nombre, `MK.encadrer`) ; sommes et différences de 2 à 6 termes avec parenthèses (`3/7 - 1/7 = ?`, `3 + 5/10 + 2/100 = ?/100`, `MK.somme`, jamais de résultat négatif) ; multiplications (`6 × 5/6 = ?`, `5 × ?/5 = 3`, `5 × ? = 3`, `MK.fois` / `MK.foisQ`, compétence `quotient`) ; pourcentages (`75 % de 40`, `MK.pct`) ; rang d'un chiffre (`7 dans 47,125`, `chiffre des dixiemes de 47,125`, `MK.chiffre`, noms `PLACE_PL` / `PLACE_SG`) ; zéros inutiles (`sans zéros 017,200`, `MK.zeros`) ; droite sans unité (`sans unité 3/4`, `MK.droite(…,{lab:1})` : seuls les entiers sont écrits) ; `lire` accepte aussi `grille` / `rectangle`.
    - Les messages d'erreur sont du texte simple (`plainT`), échappés à l'affichage.
  - Saisie libre dans chaque notion (« Ta fraction ») + « Garder comme exemple » : `FREEDEF`, exemples dans `STORE[id].ex`. Une fraction se lit avec `getF` / `getFs` (5 chiffres en haut et en bas, pour 1/10000) ; un nombre trop long a son message (`decLong` : « 4 chiffres au plus après la virgule » / « Nombre trop grand : 4 chiffres au plus avant la virgule »).
  - Réglages des exercices (longueur du contrôle blanc et de l'entraînement, niveau, indices) et liste « par cœur » modifiable : clé `fractions-reglages-v1`, exportée/importée avec la sauvegarde.
  - Envoyer les calculs par un lien (`…#calculs=` + base64url) : seulement les calculs, jamais de donnée d'élève.
- Aides à la compréhension et au suivi :
  - « Séance du jour » (en tête de Préparer le contrôle) : échauffement par cœur, erreurs d'avant, notion la plus faible.
  - Chaque question a une graine (`seed`) : une question ratée est gardée par élève (`p.err`, 20 max, en local) et reposée à l'identique. Une question ratée en séance revient (une nouvelle, du même type) en fin de série.
  - Correction en image (`visHTML`) : barres « ta réponse / la bonne réponse ». Toute nouvelle question à réponse numérique doit avoir `vis` (voir les fabriques `MK`). Pour le rang d'un chiffre, `vis:{k:"pl"}` : le tableau de numération, la bonne colonne entourée, celle de l'élève en rouge (`placeVis`).
  - Jeu « Place-la sur la droite » (page Par cœur) et minuteur visuel (Réglages, clé `fr-timer`).
  - « Acquis » = au moins 3 réponses et 80 % de réussite sur les 5 dernières.
  - Notion « Des tablettes au tableau » (`tableau`, Partie 2, avant le carré de 100) : le pont entre le coloriage (ce que l'élève sait faire) et l'écriture décimale. L'élève colorie, puis tablettes pleines → colonne u, le morceau mesuré avec une règle en 10 → dixièmes, le bout qui dépasse à la loupe → centièmes, 2e loupe → millièmes puis dix-millièmes (bas jusqu'à 16 : 1/16 = 0,0625), lecture du tableau c | d | u , 1/10 | 1/100 du cahier (virgule sur le trait), puis une étape par façon d'écrire : « Pleines + morceau » ([13/4] = 3 + [1/4] = 3,25), « Comme le prof » (×k = recouper chaque part en k, tables utiles 5×2, 25×4, 125×8, 625×16), « Au tableau » (×5 puis ×5… quand k = 25, 125, 625). Fractions non décimales (7/3) : étape « Jamais pile », on garde q + r/d. Étapes : `tabSteps(n,d)` ; frise de pastilles, seule l'étape en cours est ouverte (le dessin reste à l'écran sur téléphone).
  - Feuille à imprimer « tablettes + tableau » (carte adulte sous la notion `tableau`, `setupTabPrint`) : liste de fractions (10 max, bas 2 à 16, 4 tablettes max), aides règle/loupe, ligne « comme le prof », corrigé à la fin. Réglages `tabSheet`, `tabAid`, `tabProf`, `tabCorr` dans `fractions-reglages-v1` (une sauvegarde sans ces clés ne les écrase pas). Imprimer = `#tab-print` + `body.print-tab` ; Enregistrer = fichier HTML autonome avec bouton Imprimer.
- Lisibilité des pages (« où regarder ») :
  - En tête de chaque notion, une seule ligne d'action (`#cta-${id}`) : « ▶ Pas à pas » (+ choix du pas à pas) et « S'entraîner » (série sur les compétences de la notion, `trainOf(id)`, `buildSession("train","a,b")`). Pendant un pas à pas, la carte `#ps-${id}` s'ouvre : fine barre de progression, consigne, Précédent / Suivant.
  - « Pas à pas avec ton exemple » (option `me` du choix, en tête) : fabriqué à partir du dessin actuel par `GENPS[id]` (Couper, Plus grand que 1, Égales, Carré, Droite, Comparer, Quantité, Additionner ; Fraction ⇄ décimal et Tablettes au tableau le font déjà). Renvoie `{name,steps}` ou un message (« Colorie d'abord… », `.cta-msg`). Gardé dans `TMPP` (jamais sauvegardé, pas de ✓) ; « Quitter » remet le dessin de l'élève ; « Copier pour le modifier » en fait un pas à pas de l'adulte (« Pas à pas 2/5 »).
  - « Pour l'adulte » (`#ask-${id}`, fermé par défaut) regroupe erreurs à surveiller, questions, remarques et « Créer un pas à pas ». Dans Préparer le contrôle, la boîte adulte et « Les calculs du prof » sont aussi fermées par défaut. La carte Sauvegarde n'apparaît que sur le Sommaire et Préparer le contrôle.
  - Pas à pas : une idée par étape (règle « cerveau fatigué » ci-dessus, aussi pour `GENPS` et les étapes de `tabSteps`), aucune étape sautée. Chaque passage dit pourquoi, avec le dessin qui suit : le morceau qui reste → dixièmes (5/2 : recoupé en 10, 25/10, 1/2 = 5/10 = 0,5), pourquoi 10, 100 ou 1000 (4 × ? = 10 ne tombe pas juste), pourquoi ×2 en haut et en bas (chaque quart recoupé en 2), 10 dixièmes = 1 unité. Les pas à pas « avec ton exemple » (`GENPS`) suivent la même règle.
  - Textes « À retenir » : 4 lignes maximum, courtes. Tout bouton « Écouter » devient « ■ Stop » pendant la lecture (`say` / `sayStop`).
  - « Cacher les résultats » sur chaque dessin (`m.cache`) : l'élève cherche, « Voir la réponse » montre.
- Notions :
  - Jusqu'à 10 000 : bas des fractions jusqu'à 10 000, nombres jusqu'à 4 chiffres après la virgule (dix-millièmes, couleur `--d10000`), grands nombres écrits 10 000 (`nb`, espace insécable fine : ne se coupe pas en fin de ligne). Nom d'une colonne au singulier ou au pluriel : `colN(p,N)` (« 1 dix-millième », « 625 dix-millièmes »). Un bas qui ne mène pas à 10 000 (1/32) : on explique « plus loin que les dix-millièmes », on garde la fraction. `why25` : le bas décomposé en 2 et 5 (« il manque… »).
  - Carré de 100 : légende vivante à côté du dessin (fraction /100, décimal, tableau u | 1/10 | 1/100, colonnes + carreaux). Le découpage choisi (1/4…) reste dessiné quand on colorie à la main. « Loupe » (`lp`) : le carreau entamé coupé en 10 millièmes, puis un millième en 10 dix-millièmes (`z` = dix-millièmes du carreau entamé, valeur `carreV` = c × 100 + z) ; 1/8 = 12 carreaux + 5 millièmes. Le dessin s'agrandit avec le hook `vh` de `Mod` (viewBox dynamique).
  - Droite graduée : zoom jusqu'au millième (traits des dix-millièmes).
  - Fraction ⇄ décimal : l'étape « le bas doit devenir 10, 100, 1000… » (jusqu'à 10 000) montre pourquoi, puis cherche b × ? (on compte de b en b, ou les deux voisins « on saute 100 », ou le fait à connaître `AMIS`). Changer de sens garde le nombre (3/4 → 0,75).
  - Couper et prendre : après « Couper en », encart « Qu'est-ce qui a changé ? » (barres Avant / Maintenant, `partsChange`), l'« avant » = point de départ de la suite de clics.
  - Fractions égales : jusqu'à 3 unités (3/2 = 12/8, tablettes côte à côte, `units` / `unitX`), bas jusqu'à 24.
  - Fraction d'une quantité : le tas en haut, distribution tour par tour (`share`, `m.deal`) ; aussi dans le pas à pas (`onStep`). Sans part prise, pas de « 0/4 de 20 = 0 ». Saisie : « 3/4 de 20 », « 3/4 × 20 » ou « 3/4 20 » (il faut « de », « × » ou un espace : « 1/100 » n'est pas « 1/10 de 0 »).
  - Additionner : trois lignes séparées, le recoupage écrit sous la tablette. Compétence « Additionner, soustraire des fractions » : aussi des soustractions et le petit problème « il reste quelle fraction ? » (`MK.reste`, histoires `PB_RESTE` sans prénom, piège « ce qui est mangé »).
  - Couper et prendre : forme « grille » (`gridRC(d)` : 12 = 3 × 4), on touche les parts où on veut ; pas de « parts pas égales » sur la grille.
  - Comparer : jusqu'à 2 tablettes par fraction (7/12 et 9/8), repère « 1 » ; si l'une est plus petite que 1 et l'autre plus grande, on explique d'abord « Compare à 1 » (`cmpWhy`, pas à pas, questions générées).
  - Fraction d'une quantité : aussi les pourcentages (`MK.pct`) et « Lequel est le plus grand : 3/4 de 8 ou 1/2 de 20 ? » (`MK.plusGrand` : la plus grande fraction ne suffit pas).
  - « La fraction et la multiplication » (`quotient`, sans notion à dessin) : 5 × [3/5] = 3, 5 × ? = 3, n × a/b.
- Par cœur :
  - Flash : une erreur s'explique sur place (`flashWhy` : piège reconnu ou valeur du choix, barres `barsSVG`, chemin 3/4 = 75/100 = 0,75, lien vers la méthode), « Refaire mes erreurs » en fin de série, erreurs gardées par élève (`p.fl`) et reposées en premier.
  - Paires : cartes cachées → « Elles valent la même chose ? Oui / Non » avant de vérifier, avec explication ; ou cartes visibles (on associe en touchant).
  - Liste par défaut `KT0` = celle de la fiche mémo (avec 10/8 = 1,25). Titres de la fiche mémo → la notion ; « S'entraîner » → une série (masqués à l'impression).
