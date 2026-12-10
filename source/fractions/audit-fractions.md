# Audit de l'Atelier des fractions — plan de transfert depuis les angles

Ce fichier sert à **reprendre le travail dans n'importe quelle conversation**. Le lire en entier avant de toucher à l'appli fractions, avec `CLAUDE.md` (section « Comment on travaille »).

## 0. Où on en est (à tenir à jour à chaque étape)
- **P1 fait (9 décembre) : entrer et se repérer**, comme les angles (code commun `commun/nav.js`). Accueil à 3 portes : « Un exercice du cahier » ouvre « Les calculs du prof », « Une leçon à revoir », « Un contrôle qui arrive ». Plus de rangée de 16 onglets ni d'intro à 3 boutons (27 choses à toucher → 6). « Mode devinette » est passé dans Réglages. Suite : `diagnostic.md` (P2 à P6). Malfaçon vue à 320 px : le choix du pas à pas de « Fractions égales » est coupé (« … en haut ET e ») → P6.
- **Fait** : état des lieux ci-dessous (section 2), mesuré dans le code le 6 décembre 2026, après le lot 8 des angles.
- **Fait aussi** : les 2 pages d'automatismes du prof recopiées (section 3 bis).
- **Fait (6 décembre 2026)** : l'audit, étapes A à C. Constats en section 7, plan en lots en section 6.
  - A : 48 captures (16 onglets × 320, 414, 1024 px, page entière) + les 119 étapes des 15 pas à pas prêts à 414 px, regardées. Mesures : débordements, boutons visibles, part du dessin visible à chaque étape.
  - B : chaque étape relue ; chaque question d'étape ratée exprès 3 fois ; test de départ (11 questions) et entraînement joués avec des erreurs ; 200 questions générées par compétence (variété) ; exemples du prof refaits dans « Des tablettes au tableau » (3/5, 13/4, 9/6, 10/8, 14/7, 7/3, 4/8).
- **Questions 3, 5, 6 répondues** (section 5).
- **Lot 1 fait** (section 6).
- **Vérification après le lot 1 faite** (section 6).
- **Vérification approfondie après le lot 1 faite** (section 6) : 9 corrections, test élargi, question 7 posée.
- **Lot 2 fait** (section 6) : « Je ne l'ai pas encore appris », bilan ⭐ en fin de pas à pas, jamais deux fois la même question.
- **Vérification après le lot 2 faite** (section 6).
- **Fait (7 décembre 2026)** : les automatismes du jour (section 3 bis, page 3) : valeur approchée (≃), fraction non décimale simplifiée d'abord, chemin du prof dans « Résultat », dessins jusqu'à 10 tablettes. Test : `tests/approx.js`.
- **Fait (7 décembre 2026)** : le stylo des angles sur chaque dessin des fractions (✏️ : stylo, règle accrochée aux coins des tablettes, gomme, 4 couleurs, annuler). Pas de « Prolonger » ni de Tableau ici (pas de droites à prolonger ; les dessins des fractions se règlent déjà avec leurs boutons). ✏️ se pose dans un coin libre ; si aucun (« Mêmes quantités », « Le carré de 100 », « Une fraction d'une quantité » à 414 px), juste sous le dessin. Test : `tests/ink.js`.
- **Fait (7 décembre 2026) : élèves allophones** (même lot que les angles, `source/audit-angles.md` section 4 « Lot A ») : page traduite par le navigateur → les fractions et les nombres du dessin ne se traduisent pas (`translate="no"` sur `fr()`, `sfn` / `sfd` / `thd`, `noTr`), la voix parle la langue de la page traduite (et le bouton devient toujours « ■ Stop »), « pile » → « exactement » / « tombe juste » (« Jamais exact » dans « Des tablettes au tableau »). Test : `node commun/tests/traduction.js fractions` depuis `source/` (10 pas à pas, 56 étapes).
- **Fait (7 décembre 2026) : Trousse commune (T1)** : le stylo des fractions est maintenant le même code que celui des angles (`source/commun/trousse.js`, recopié par `node commun/sync.js --ecrire`), avec « le stylet écrit, le doigt déplace » (le doigt colorie les parts même ✏️ ouvert ; main posée ignorée ; « Le doigt dessine aussi »). Coins des tablettes pour la règle : `figPtsApp`. Test : `node commun/tests/trousse.js fractions` depuis `source/`.
- **À faire, ajouté le 7 décembre 2026 : T9, tutoriels** (les 2 applis) : l'Aide de chaque page remise à jour, et un tutoriel par outil lancé depuis l'outil. Exemple demandé : la 🔍 Loupe du carré de 100 (« le carreau entamé coupé en 10 : les millièmes… »). Aussi la règle en 10, ✏️ et le stylet. Détail : `vision-trousse.md` 4.10.
- **T3 (📷 photo de l'exercice, angles)** : le code est dans la Trousse commune (donc aussi dans le fichier des fractions, pas encore branché). Idée pour plus tard : photo d'un exercice du cahier en fond d'un dessin ; à décider avec l'utilisateur.
- **T4 (📏 règle graduée, 📐 équerre, angles)** : pas branché ici. La règle des fractions reste simple (pas de cm : les dessins des fractions ne se mesurent pas). Il suffirait de `const INKG=true;` (règle graduée) ou d'ajouter `q` à `INKT` (équerre). **Le tutoriel « ? » de la Trousse (`trTuto`, `trTutoSteps`) est prêt** : pour T9, la 🔍 Loupe et la règle en 10 des fractions peuvent l'utiliser (même calque épuré, 3 étapes, « ? » qui brille une fois). Le bouton du rapporteur n'est plus 📐 (c'est l'équerre) : un demi-disque dessiné.
- **T4 bis (angles, 7 décembre 2026 : instruments faciles à prendre en main)** : dans le code commun, donc déjà ici, mais sans effet tant que les fractions n'ont ni rapporteur ni équerre : ✕ et ↻ dessinés sur l'instrument, on le prend ✏️ fermé, il revient dans le cadre. **Leçon pour les 2 applis** : un objet posé sur la figure (instrument, futur compas, loupe…) doit se bouger et s'enlever **sur lui-même**, ✏️ ouvert ou fermé, et ne jamais sortir de l'écran. « Mettre au propre » depuis n'importe quelle figure : angles seulement (il n'y a pas de Tableau ici).
- **À faire : étiquettes toujours lisibles (angles, 7 décembre 2026)** : les angles ont maintenant un détecteur (`tests/etiquettes.js` : aucun texte d'un dessin sur un autre ni sur un rond, figures au hasard) et un rangement après chaque dessin (`labTidy`). Faire de même ici : un `tests/etiquettes.js` des fractions sur chaque dessin (tablettes, droite graduée zoomée, carré de 100 + loupe, tableau), puis brancher le rangement si besoin.
- **T4 ter (angles, 7 décembre 2026 : la 📏 règle devient un objet posé)** : pas ici (`TRG` faux : la règle des fractions reste simple). **Ce qui change ici aussi** (code commun) : la consigne de l'outil est en **haut** de la barre ✏️ (sur téléphone, juste sous le dessin, plus besoin de descendre) ; ✕ et ↻ des instruments ne se mettent jamais sous ✏️ (`trVB(svg).av`, `trFree`). Vérifié par `fractions/tests/ink.js` et `tests/instruments.js` (section fractions).
- **T2 (rapporteur aimanté, angles)** : pas dans les fractions (aucun angle à mesurer) ; le code est dans la Trousse commune, il suffirait d'ajouter `r` à `INKT` si un jour un dessin en a besoin. Réglages et aides de la Trousse : voir `CLAUDE.md`.
- **Banc d'essai (8 décembre 2026, les 2 applis)** : `source/banc-essai.md`. Pour les fractions, à butiner : PhET (« on manipule, le nombre suit », droite graduée qui suit), Polypad (superposer 2 barres pour comparer), MathsMentales (mode diaporama pour la classe). Le **regard d'élève dys** (dyscalculie d'abord : peu de nombres à la fois, chacun relié à ce qu'il mesure, la voix, pas de course contre la montre ; dyspraxie, dyslexie, TDAH) fait maintenant partie de chaque vérification (CLAUDE.md). Le minuteur des fractions est éteint par défaut : vérifié. Nouvelle façon de coder essayée sur le proto du Tableau des angles (petits fichiers assemblés en un seul) : à reprendre ici si elle est validée.
- **Prochaine étape** : lot 3 (réponse = un nombre ou un calcul ; autre écriture juste acceptée).
- **Décisions de l'utilisateur** : section 5 (à remplir au fur et à mesure).
- **Avancement des lots** : section 6.

- **Relecture à froid des pas à pas (10 décembre)** : les 16 pas à pas prêts relus d'un trait. 2 briques manquaient : « compare à 1 » (`b-cmp1`, étape 7) était donné comme astuce sans dire comment → « Le haut plus petit que le bas : moins d'une tablette. Le haut plus grand : plus d'une tablette. » ; [10/8] → 1,25 (`b-conv3`) ne disait pas que 1000 a 3 zéros (3 chiffres après la virgule). Et un « ? » seul en début de ligne à 320 px → `frP` dans `stepHTML` (espace insécable avant : ; ? ! », comme les angles). Test : `tests/briques.js` (brique enlevée exprès : échec).

- **Niveaux sans couleur qui juge (10 décembre, reporté des angles)** : « Où en est … ? » avait des pastilles rouges « À revoir » et « 3/5 réussis » : maintenant un rond qui se remplit, une seule couleur, « On commence / On avance / Acquis », « 3 du premier coup » ; Flash : « Pour la prochaine fois » au lieu de « À revoir ». Test : `tests/niveaux.js` (ancien mot remis : échec).

## 1. Pourquoi ce fichier
L'Atelier des angles a été audité et amélioré en 8 lots (`source/audit-angles.md`). Chaque lot a appris quelque chose qui vaut **pour les deux applis** (règle n° 1, écrans allégés, rédaction comme le prof…). L'utilisateur demande de reporter tout ça sur les fractions, puis d'auditer les fractions de la même façon.

Ce qui vient des angles se trouve à 3 endroits :
- `CLAUDE.md` : les règles (en haut : règle n° 1 ; « Règles de l'appli » : chaque règle dit « les deux applis » ou seulement les angles).
- `source/audit-angles.md` : les constats, les décisions de l'utilisateur, ce que chaque lot a fait et pourquoi.
- Ce fichier : la liste de ce qu'il faut reporter, et l'état actuel des fractions.

## 2. État des lieux : ce que les angles ont, ce que les fractions ont
Mesuré dans `source/fractions/atelier-fractions.html` (recherche des fonctions et des textes). ✅ = en place · 🟡 = en partie · ❌ = absent · ➖ = ne s'applique pas tel quel.

### 2.1 Règle n° 1 (l'élève ne se sent jamais nul ni perdu) — décidée par l'utilisateur pour les 2 applis
| Ce que les angles font | Où (angles) | Fractions | À faire |
|---|---|---|---|
| Aides graduées dans une étape : piste → « Presque, il reste… » → « Ce n'est pas grave » + la réponse à recopier | `tryAct`, lot 3 | ✅ lot 1 (`palier`) ; avant : 🟡 indices puis réponse après 3 erreurs, sans « Presque » ni « Ce n'est pas grave » | Mêmes 3 paliers, avec le calcul refait de l'élève |
| Jamais « faux » tout seul : chaque erreur dit pourquoi, liée à la réponse donnée | `tqWhy`, `calcDiag`, pièges | ✅ lot 1 (`whyNum`, `whyFrac`, `whyMix`, `whyOf`, `sigWhy`) ; avant : 🟡 pièges (`traps`) bien présents ; mais repli « Ce n'est pas ça. » / « Ce n'est pas la bonne réponse. » dans Préparer (`prepAnswer`), « Pas encore. Regarde bien le dessin. » dans les étapes | Remplacer chaque repli par une explication tirée de la réponse (fraction refaite en image, écart, haut/bas inversés…) |
| Une autre façon juste est acceptée et dite « ✓ Ça marche aussi » | `q.alt`, `fxOtherReasons` | 🟡 fraction égale acceptée si `q.eq` (« ✓ Juste : c'est égal à… ») ; pas de calcul tapé, pas de décimal à la place de la fraction | Accepter 3/4 ↔ 0,75 ↔ 75/100 quand la question le permet ; dire « ✓ Ça marche aussi » |
| Réponse tapée = un nombre **ou un calcul** (`calcParse`, « Ton calcul : … = … ») + touches − + × ÷ (`opKeys`) | lot 1 | ❌ `parseNum` : un nombre seulement | Accepter « 20 ÷ 4 × 3 », « 3 × 25 »… dans les cases ; touches à côté de la case |
| « Je ne l'ai pas encore appris » dans le test de départ : pas une erreur, rien d'enregistré, « 13/13 réussies · 2 pas encore appris », `p.todo`, « Voir la leçon d'abord » | lot 3 + vérification | ✅ lot 2 (« ⭐ 8/8 du premier coup (sur les 8 questions tentées) » + « Pas encore appris : 3 questions… ») ; avant : ❌ | Fait |
| Question ratée qui revient pour finir sur une réussite | `again` | ✅ `redoItem` (3 au plus), `p.err` avec graine | Garder ; vérifier le message |
| Fin de pas à pas : « ⭐ Du premier coup : N · Avec un coup de pouce : M », jamais « raté » | `LS.st` | ✅ lot 2 ; avant : ❌ « Bravo, pas à pas terminé ✓ » (fin d'**entraînement** déjà faite : « ⭐ N du premier coup · 💪 M avec de l'aide », jamais « 0/9 », vérification approfondie du lot 1) | Ajouter le bilan (lot 2) |
| Réponse pas encore juste : contour orange, jamais barrée ni en rouge vif | `.try .btn.bad`, lot 4 | ✅ lot 1 : surligneur jaune + pointillés (pas d'orange : couleur du haut) ; avant : ❌ barrée et rouge (`.try .btn.bad{…text-decoration:line-through}`, `.btn.choice.wrong`, `placeVis` « celle de l'élève en rouge ») | Même style que les angles ; garder le rouge seulement là où il code une couleur de notion ? (à vérifier : le rouge n'est pas une couleur du code fixe) |
| Pas de mot dur | `tests/regle1.js` | ✅ lot 1 (+ « raté » et « c'est pas » retirés, vérification approfondie) ; avant : 🟡 « Faux : … » dans les corrections de « Vrai ou faux ? » et dans 2 étapes (« moins de chocolat ! Faux. ») | Relire : « Faux » comme réponse à choisir est normal ; comme verdict sur l'élève, non |
| Jamais une notion pas encore vue sans explication (ordre du sommaire, « Règle nouvelle… tu la verras dans l'atelier X ») | `NOTION_ORDER`, `RULE_INTRO`, `ruleSeen`, lot 2 + vérification lot 8 | ❌ aucun système d'ordre | Audit : chaque pas à pas, « avec ton exemple » (`GENPS`), Explique-moi, Préparer : un mot ou une méthode d'une notion plus loin ? Ordre = `MODS` |
| Jamais bloqué : ce qui manque est dit, un bouton répare | `fxStuck`, `data-fxadd` | 🟡 messages « Colorie d'abord… » (`.cta-msg`) | Audit : chaque message « impossible » a-t-il un bouton qui répare ? |
| Un seul chemin clair à l'écran | lot 5 | 🟡 une ligne d'action par notion (`#cta-…`) | Audit visuel (section 3) |
| Un test garde-fou sur toute l'appli | `tests/regle1.js`, `tests/lot3.js` | ✅ `tests/regle1.js` (4160 questions de Préparer, 900 questions d'étapes, styles) + `tests/lot1.js` | Garder à jour à chaque lot |

### 2.2 Écrans (lot 5 des angles)
| Ce que les angles font | Fractions | À faire |
|---|---|---|
| Téléphone, pendant le pas à pas : la figure reste collée sous les onglets (`.in-lesson .stage`, `--tabs-h`, ResizeObserver) ; `html.in-ps` + `scroll-padding-top` ; `psIntoView` après Suivant | ❌ (le dessin est au-dessus, il sort de l'écran quand on lit l'étape ; seul « Des tablettes au tableau » garde le dessin) | Reporter tel quel |
| Clavier ouvert = `html.kb` : dessin plus petit, `fitInput` ramène la case | ❌ | Reporter |
| Carte d'étape : l'essentiel visible, le reste sous « ⋯ Plus » (`psMore`) ; barres d'outils longues sous « Plus… » (`MORE_TOOLS`, pastille `has-on`) | ❌ | Compter les boutons de chaque carte et barre, replier les rares |
| « Reprendre à l'étape N » après un autre onglet (`LS.resume`) | ❌ | Reporter |
| Test sur 6 tailles d'écran (320 × 568 … 896 × 414) : rien ne déborde, « Suivant » jamais sous le dessin | ❌ | Ajouter `tests/ecrans.js` aux fractions |

### 2.3 Texte et rédaction (lots 7 et 8 des angles)
| Ce que les angles font | Fractions | À faire |
|---|---|---|
| Ce qui s'écrit sur la copie ≠ ce qui aide à comprendre (bulle 💡, `redac`, « Seulement ce que j'écris ») | ❌ (pas de 💡) | Audit : où l'élève doit-il **écrire** (« Comme le prof », « Au tableau », conversions, comparer) ? Séparer la ligne à recopier et l'aide |
| Rédaction **comme le prof**, d'après ses corrections | ❌ pas de modèle du prof pour les fractions | Besoin des corrections du prof (question 1, section 4) |
| Ponctuation insécable : `frP` (espace avant : ; ? ! », après «) ; `nbOps` calcul insécable | 🟡 `nbOps` oui, `frP` non | Reporter `frP` (étapes, « À retenir », messages) |
| Étapes « cerveau fatigué » : 4 phrases, 32 mots, une idée | ✅ `tests/check.js` section 21 | Garder |
| Un mot nouveau s'explique quand il arrive | ✅ (règle commune) | Revérifier avec l'ordre des notions (2.1) |

### 2.4 Déjà commun aux 2 applis (rien à reporter, juste vérifier)
Stylo sur la figure (✏️, même code dans les 2 fichiers depuis le 7 décembre 2026 : une correction dans l'un se reporte dans l'autre). Cacher les mesures / résultats (`peekFr`), cacher le texte du pas à pas, l'élève répond dans l'étape (`#tryon`), « Écouter » → « ■ Stop », aucune donnée d'élève ne quitte l'appareil, vue élève, sauvegarde.

### 2.5 Dans l'autre sens : ce que les fractions ont et pas les angles
« Séance du jour », « Explique-moi avec ces nombres », « À toi d'être le prof », questions ratées gardées par élève avec leur graine (`p.err`), « Les calculs du prof » (l'adulte tape ses exercices), envoi des calculs par lien, Par cœur (Flash, Paires), correction en image (`visHTML`). **À proposer à l'utilisateur pour les angles plus tard** : ne rien faire sans son accord.

Ajouté après le lot 1 des fractions (mesuré dans `source/atelier-angles.html`, rien changé) :
- **Préparer, réponse tapée** : les angles disent encore « Ce n'est pas ça. Relis l'indice ou la figure. » quand la réponse ne tombe sur aucun piège. Mesure : 3986 erreurs sur 4196 (95 %) en tapant la réponse + 1, + 10, − 5 ou + 90 sur 150 questions par compétence. Les pièges classiques (supplémentaire, complémentaire…) restent bien expliqués ; c'est le repli qui est sec. Les fractions disent « 47, c'est trop grand, mais pas de beaucoup. » (`whyNum`).
- **Préparer, choix** : repli « Ce n'est pas la bonne réponse. » ; mesure : 0 choix sans explication sur 3039 (le repli ne sert jamais aujourd'hui).
- **La réponse tapée est effacée** après une erreur (`PS.draft=""`) ; les fractions la gardent dans la case.
- **2 essais** dans Préparer (les fractions : 3 paliers, comme les étapes des angles).
- **Fin d'entraînement « 0/9 réussies du premier coup »** possible aussi dans les angles (même code) ; les fractions montrent « ⭐ … · 💪 … avec de l'aide ».
- **Corrections du contrôle blanc** : les fractions disent pourquoi la réponse donnée n'allait pas (`whyOf`).
- **Messages de 40 mots au plus** (`palier`, `short`) et le test qui les compte.
- Ajouté après le lot 2 des fractions (mesuré, rien changé dans les angles) :
  - **La même question deux fois** : `buildSession` des angles ne vérifie pas les doublons (fractions : `noRepeat`, `qKey` ; avant correction, « Fraction → décimal » avait une question en double dans 99 entraînements sur 100). La question ratée qui revient peut aussi être identique.
  - **Après le test de départ, « Prochaine étape »** : les angles peuvent proposer l'entraînement sur une notion que l'élève vient de dire « pas encore apprise » (`nextComps` prend les notions grises). Les fractions disent « apprendre ce qui manque : Retour, puis Leçon ».
  - **« Pas encore appris » visible ensuite** : les fractions l'écrivent sur l'accueil de Préparer (« Pas encore appris (dit au test) ») et dans le bilan copié pour l'adulte.
  - **« Voir la réponse » sur le dessin** avant de répondre à une étape = un coup de pouce dans le bilan ⭐ des fractions ; à vérifier dans les angles.
- **À vérifier dans les angles** : « Cacher les mesures » + cartes « À retenir » : si une carte reprend la figure de départ avec sa mesure, elle donne la réponse (c'était le cas dans 10 onglets des fractions).

## 3. L'audit à faire (même méthode que pour les angles)
- **A. Parcours visuel de chaque notion** (tous les onglets de `MODS` : 12 notions, Préparer, Méthodes et mots, Fiche mémo) : captures à 320 px, 414 px (iPhone XR, l'appareil de l'utilisateur) et 1024 px, **en regardant les images** : pas à pas en entier, « avec ton exemple », outils, Préparer (test de départ, entraînement, contrôle blanc), fiche mémo. Noter ce qui déborde, ce qui se cache, le nombre de boutons, où l'œil va.
- **B. Contenu** : chaque étape, message d'erreur, indice, correction, avec la grille de la règle n° 1 (section 2.1) et l'ordre des notions. Refaire les calculs (exactitude mathématique).
- **C. Écrire les constats** dans ce fichier, section 7, comme `source/audit-angles.md` : 🔴 bloque ou fait se sentir nul / 🟠 gêne / 🟢 détail ; pour chacun : constat, cause, proposition.
- **D. Plan en lots** (section 6) : d'abord les 🔴, puis ce que l'utilisateur a aimé. Poser les questions de la section 4 **avant** de coder ce qui en dépend. La règle n° 1 et les écrans (2.1, 2.2) sont déjà décidés : pas besoin de redemander.

## 3 bis. Ce que le prof écrit (recopié de ses 2 pages d'automatismes, photos du 6 décembre 2026)
Pas encore de cours complet du prof (réponse de l'utilisateur : « il commence à voir avec eux » ; le cours viendra). Les photos ne sont pas dans le dépôt (public) : voici leur contenu exact.

**Page 1 — « Automatismes · Fractions simples et écriture décimale »** (cahier à carreaux)
- [1/2] avec un rectangle coupé en 2, une part coloriée.
- [5/2] : trois rectangles coupés en 2 (2 pleins, notés 1 et 2, puis un demi noté [1/2]) ; puis [5/2] = [4/2] + [1/2] = 2 + [1/2].
- [1/2] = [5/10] = 0,5 avec une flèche « ×5 » en haut et une en bas.
- En rouge : [1/4] = [25/100] = 0,25 ; [6/2] = 3 ; [3/4] = [75/100] = 0,75 ; [6/3] = 2 ; [8/8] = 1 ; [14/14] = 1 ; [10/8] = [1250/1000] = 1,250 (le prof écrit **1,250**, avec le zéro).

**Page 2 — « Fractions et écritures »** (cahier à lignes)
- [3/5] = [30/50] = [6/10] = 0,6 : flèches « ×10 » (3 → 30, 5 → 50) et « ×2 » (3 → 6, 5 → 10), en haut **et** en bas.
- [13/4] = [65/20] = [325/100] = 3,25 : « ×5 » écrit en petit à côté du haut et du bas, deux fois (4 × 5 = 20, 20 × 5 = 100).
- [9/6] = [6/6] + [3/6] = 1 + [3/6] = 1 + [1/2] = 1,5 (il simplifie le reste avant d'écrire le décimal).
- [4/8] = [1/2] = 0,5 = [5/10].
- [14/7] = 14 : 7 = 2 (le prof écrit la division avec **« : »**).
- [7/3] = [6/3] + [1/3] = 2 + [1/3] (pas d'écriture décimale exacte : on s'arrête là).
- Bulle « Tables utiles » : 5 × 2 = 10 ; 25 × 4 = 100 ; 125 × 8 = 1000.
- Tableau de numération : c | d | u , [1/10] | [1/100] (double trait pour la virgule), lignes « 0 , 6 » et « 3 , 2 5 ».

**Page 3 — automatismes du 7 décembre 2026** (photo)
- [17/3] = [15/3] + [2/3] = 5 + [2/3] (encadré).
- [20/5] = 4 (20 ÷ 5).
- [5/15] = [1/3] avec « ÷5 » en haut et en bas, puis ≃ 0,33 (le prof écrit **≃**).
- [13/2] = [12/2] + [1/2] = 6 + [1/2] = 6,5.
- 13 ÷ 2 = 6,5 (ici le prof écrit **÷**, pas « : »).

Ce que l'appli fait maintenant (7 décembre) :
- Fraction ⇄ décimal : une fraction non décimale qui se simplifie est **simplifiée d'abord** ([5/15] = [1/3], flèches ÷5), puis « Pas d'écriture décimale exacte », puis **« Une valeur approchée »** : unités pleines (17/3 = 15/3 + 2/3 = 5 + 2/3), la division (17 ÷ 3 = 5,66666…), le 3e chiffre décide (5 ou plus : au-dessus), [17/3] ≃ 5,67, « 💡 ≃ veut dire « à peu près égal ». La valeur exacte reste [17/3]. »
- « Résultat » d'une fraction décimale plus grande que 1 : « Autre chemin, comme le prof : [13/2] = [12/2] + [1/2] = 6 + [1/2] = 6,5 » et « 💡 [13/2], c'est aussi 13 ÷ 2 = 6,5 ».
- Les dessins prenaient 3 ou 4 tablettes au plus : 17/3 et 13/2 étaient **refusés**. Maintenant 10 (« Plus grand que 1 » : le dessin s'allonge, tablettes de même hauteur ; « Fraction ⇄ décimal » : carrés sur 2 rangées).
- Préparer : `MK.approx` (« Valeur approchée au centième : [5/15] ≃ ? ») dans l'entraînement « Fraction → décimal » (12 %, 25 % en difficile) et dans « Les calculs du prof » (`5/15 ≃ ?`, `2/3 ≈ ? au dixième`, `valeur approchée de 25/7`). La réponse **en coupant** (0,66 pour [2/3]) est juste aussi : « ✓ Ça marche aussi. 0,66 marche aussi : c'est en coupant. Au plus près, c'est 0,67… » (`alts`). « 5/15 = ? » propose « écris : 5/15 ≃ ? ».
- Le signe ≈ de l'appli est devenu ≃, celui du prof.
- Pas encore : « Des tablettes au tableau » reste à 4 tablettes (17/3 refusé là ; il passe dans « Plus grand que 1 » et « Fraction ⇄ décimal »).
- « ÷ » ou « : » : le prof a écrit les deux (« : » le 6, « ÷ » le 7). La décision Q5 (« : » affiché) attend le lot 6 : à redemander à l'utilisateur à ce moment-là.

**À vérifier pendant l'audit** (l'appli les fait-elle comme le prof ?) :
- La division : l'appli écrit « ÷ » partout (91 fois), le prof « : ». Proposer d'accepter les deux et de montrer celui du prof ?
- 1,250 : le prof garde le zéro de [1250/1000] ; l'appli écrit 1,25 (et a une notion « zéros inutiles »). Montrer le lien : 1,250 = 1,25.
- Deux chemins pour [3/5] (×10 puis… ou ×2 direct) et ×5 puis ×5 pour [13/4] : l'appli accepte-t-elle chaque chemin juste (« ✓ Ça marche aussi ») ?
- [9/6] : décomposer, **puis simplifier le reste**, puis le décimal : le pas à pas le fait-il dans cet ordre ?
- Flèches « ×k » en haut et en bas, comme sur le cahier : la rédaction « à recopier » doit les montrer (lot 7 des angles : ce qui s'écrit sur la copie ≠ ce qui aide).

## 4. Questions pour l'utilisateur
1. ~~Le cours du prof de fractions~~ → **réponse** : pas encore, seulement ses 2 pages d'automatismes (section 3 bis). Redemander le cours quand il arrivera.
2. **Les documents du prof ne sont pas dans le dépôt** : il est public (GitHub Pages publie tout). Une nouvelle conversation ne les a pas : il faut les renvoyer dans la conversation quand on en a besoin. Ce qui en a été tiré est écrit dans `CLAUDE.md` et les fichiers d'audit.
3. **Artifact claude.ai pour les fractions** : les angles en ont un (même lien à chaque version). Faut-il en créer un pour les fractions aussi ?
4. (Après l'audit) les choix que les constats feront apparaître : questions 5 et 6.
5. **La division** : le prof écrit [14/7] = 14 : 7 = 2 ; l'appli écrit « ÷ » partout. Montrer « : » comme le prof (et accepter les deux quand l'élève tape) ?
6. **[10/8] « Comme le prof »** : l'étape de l'appli simplifie d'abord ([5/4] = [125/100] = 1,25) ; le prof fait ×125 tout de suite ([1250/1000] = 1,250). Montrer le chemin du prof dans cette étape (avec « 1,250 = 1,25 : le 0 à la fin ne change rien »), et garder « simplifier d'abord » comme une autre façon juste ?

7. ~~Les pastilles rouges « À revoir »~~ → **réponse : option A, on les garde** (section 5). Question d'origine : (feu tricolore vert / orange / rouge, avec sa légende) : l'élève les voit à la fin d'un entraînement et sur la page Préparer. Les garder (code compris de tous, et utile à l'adulte) ou les passer en surligneur jaune pointillé pour l'élève, comme les erreurs ? Rien changé en attendant (même choix que pour le tableau de suivi des angles).

## 5. Décisions de l'utilisateur
- Règle n° 1 : pour les 2 applis, toute nouveauté (déjà décidé).
- Pas encore d'intégration aux angles : aucun lien depuis l'appli angles (déjà décidé).
- Méthode : audit d'abord, puis lot par lot, testé, publié sur `main` à chaque lot, puis une vérification « va au-delà » (comme pour les angles).
- **Division (question 5)** : montrer « : » comme le prof ; accepter « : » et « ÷ » quand l'élève tape (6 décembre 2026).
- **[10/8] (question 6)** : d'accord pour le chemin du prof ([1250/1000] = 1,250 = 1,25) et « simplifier d'abord » accepté comme autre façon juste, **à condition que l'élève comprenne tout, clairement** : chaque passage expliqué avec le dessin (pourquoi ×125, pourquoi le 0 de 1,250 ne change rien).
- **Pastilles « À revoir » (question 7)** : option A, on garde le feu vert / orange / rouge (6 décembre 2026).
- **Avant → après contrôlé** (demande du 6 décembre 2026, onglet Multiplier, exemple 3 × [2/5]) : l'animation allait trop vite (0,7 s pour voir le départ, 1,1 s de mouvement) ; l'utilisateur veut contrôler le défilement, laisser l'élève regarder l'image de gauche avant celle de droite, et faire des allers-retours. Fait : section 6, « Avant → après contrôlé ».
- **Artifact claude.ai (question 3)** : « si c'est utile ». Pas utile pour l'instant : GitHub Pages sert déjà les tablettes, un artifact serait une 2e copie à republier à chaque lot. À reproposer si l'utilisateur veut montrer l'appli dans claude.ai.

## 6. Plan en lots et avancement (un point par lot, comme `source/audit-angles.md` section 4)
Ordre : d'abord les 🔴 (règle n° 1), puis les écrans, puis le « comme le prof ». Chaque lot : test `tests/lotN.js` qui attrape le bug, toute la batterie, captures 320 et 414, publié sur `main`, puis vérification.

| Lot | Contenu | Constats |
|---|---|---|
| 1 | Erreurs expliquées et aides graduées : Préparer (plus de « Ce n'est pas ça. » seul, la réponse de l'élève reste dans la case, 3 paliers) et étapes (piste → « Presque… » → « Ce n'est pas grave » + réponse) ; orange au lieu de rouge, jamais barré ; garde-fou `tests/regle1.js` | 7.1, 7.2, 7.3 |
| 2 | « Je ne l'ai pas encore appris » dans le test de départ ; bilan « ⭐ Du premier coup / Avec un coup de pouce » en fin de pas à pas ; pas deux fois la même question de suite | 7.4, 7.5, 7.12 |
| 3 | Réponse tapée = un nombre **ou un calcul** (+ touches − + × ÷) ; une autre écriture juste acceptée (0,75 ↔ [3/4] ↔ [75/100]) et dite « ✓ Ça marche aussi » | 7.6 |
| 4 | Téléphone : dessin collé pendant le pas à pas, clavier, « Reprendre à l'étape N », « ⋯ Plus » ; test sur 6 tailles d'écran ; débordements à 320 px ; `frP` | 7.7, 7.8, 7.11 |
| 5 | Un seul chemin à l'écran : deux « pas à pas » sur la même page (Fraction ⇄ décimal, Tablettes, Droite), deux réglages « cacher », page Préparer (70 boutons) repliée | 7.9, 7.10 |
| 6 | Comme le prof : « : » (question 5), [10/8] = [1250/1000] = 1,250 (question 6), ce qui s'écrit sur la copie ≠ l'aide 💡 | 7.13 |

- **Vérification après le lot 2** (publiée) :
  - « Mes erreurs à refaire » et « Séance du jour » : deux erreurs gardées (graines différentes) pouvaient redonner **exactement** la même question (« Fraction → décimal » n'a que 16 questions possibles). Maintenant, une seule fois ; l'autre reste dans « Mes erreurs » pour une prochaine fois. Ajouté à `tests/lot2.js` (bug remis : 2 échecs).
  - Relu : « pas encore appris » + « Explique-moi avec ces nombres » (reste proposé : c'est une façon d'apprendre tout de suite) ; « Écouter la correction » ne lit pas de message d'erreur vide ; contrôle blanc et calculs du prof sans le bouton ; ancienne sauvegarde sans `todo` ni `sk` : rien ne change ; `todo` d'une notion déjà travaillée enlevé à l'import.
  - Pas à pas « avec ton exemple » : le bilan ⭐ marche aussi ; sans « L'élève répond dans l'appli », pas de questions, donc pas de bilan (seulement « Bravo, pas à pas terminé ✓ »).
- **Lot 2 fait** (publié) : test `tests/lot2.js` (8 bugs remis un par un : tous attrapés).
  - **« Je ne l'ai pas encore appris »** (test de départ, sous les cases) : « D'accord, c'est noté. On l'apprendra dans l'atelier « Couper et prendre ». Pas de souci : le test sert à trouver ce qu'on va travailler. » Rien d'enregistré (`record` pas appelé, pas dans « Mes erreurs »), `p.todo` retient la notion, « Voir la correction » reste là pour qui veut.
    - Bilan : « ⭐ 8/8 du premier coup (sur les 8 questions tentées) » + « Pas encore appris : 3 questions. C'est normal : on les apprendra dans… » ; par notion « pas encore appris » (rond gris). Tout passé : ni ⭐, ni 💪, ni « 0/… ». « Prochaine étape » : la leçon d'abord (« Retour », puis « Leçon »), pas l'entraînement sur une notion jamais vue.
    - Ensuite : accueil de Préparer « Pas encore appris (dit au test) » ; entraînement sur cette notion : « Au test, tu as dit : « pas encore appris ». Pas de souci. » + « Voir la leçon d'abord » ; une vraie réponse l'enlève de `p.todo`. Historique `sk` à part, bilan pour l'adulte « · 2 pas encore appris » + la liste.
  - **Fin de pas à pas** : « ⭐ Du premier coup : 3 · Avec un coup de pouce : 1 » + « Un coup de pouce, c'est comme ça qu'on apprend. Recommence plus tard : tu verras la différence. » (ou « Tout du premier coup : bravo ! »). Coup de pouce = une erreur, ou la réponse regardée avant (bouton de l'étape ou « Voir la réponse » sous le dessin). Chaque question compte une fois (revenir en arrière ne change rien).
  - **Jamais deux fois la même question** (même énoncé, même dessin, même réponse : `qKey`). Mesuré sur 100 entraînements de 10 questions par notion, avant → après : « Fraction → décimal » 99 séances avec un doublon (60 fois deux de suite) → 0 ; « Décomposer » 89 → 0 ; « par cœur » 90 → 0 ; séance du jour 22 sur 100 → 0. La question ratée qui revient à la fin : jusqu'à 6 sur 100 identiques → 0 (si un calcul du prof ne peut pas changer, il n'est pas reposé : il reste dans « Mes erreurs »).
  - Captures 320 et 414 regardées (test, « pas encore appris », bilan, entraînement avec la note, fin de pas à pas) : « l'atelier « » plus coupé en fin de ligne, « coup de pouce » plus coupé en deux.
- **Vérification après le lot 1** (publiée) :
  - En plus : les corrections du **contrôle blanc** disent maintenant pourquoi la réponse donnée n'allait pas (avant : seulement la bonne réponse). Exemples : « Tu as choisi « < ». « < » voudrait dire… », « 7, c'est trop grand. », « [8/3] n'est pas entre 7 et 3. » (`whyOf`, vérifié par `tests/lot1.js` section 7 : chaque correction a son pourquoi, sur 12 questions ratées).
  - Encadrer : « Ce n'est pas vrai : … » → « [8/3] n'est pas entre 7 et 3. »
  - Relu : Par cœur (Flash : `flashWhy` déjà juste, encadré passé en surligneur), Paires (carte ratée en pointillés jaunes), « À toi d'être le prof » (« Ta question est bien posée, mais la réponse est… ») : rien de dur.
  - Gardé exprès : les pastilles « À revoir » (rouge) du tableau de suivi « Où en est … ? », comme dans les angles : c'est le bilan pour l'adulte. À reparler si l'élève le regarde seul.
  - Vu, pour le lot 4 (écrans) : à 320 px, le bouton flottant « ↩ Revenir au contrôle » (quand une série de Préparer est en cours et qu'on ouvre une notion) couvre « ← Précédent » de la carte d'étape. Et « : » en début de ligne (« En bas / : le nombre… ») dans les messages : `frP` manque (déjà en 7.8).
- **Avant → après contrôlé** (publié, demande de l'utilisateur) :
  - Trouvé : 3 onglets lançaient le mouvement tout seul après un clic sur un exemple, trop vite pour voir le départ. Multiplier (0,7 s puis 1,1 s), Fractions et entiers (0,65 s puis 0,9 s), Une quantité (0,5 s). Et un bug : deux exemples cliqués vite → le minuteur du 1er lançait le 2e trop tôt.
  - Fait : plus rien ne bouge tout seul. Un exemple montre le départ. Deux boutons : « ① Départ / ② Rassemblé » (Multiplier ; « ② La part d'un seul » pour n × ? = nombre), « ① En morceaux / ② Rangés » (Entiers), « ① En tas / ② Partagé » (Quantité). Chaque clic glisse lentement (1,8 s ; le partage garde son rythme d'une part à la fois) ; demi-tour en route sans saut.
  - Trouvé en vérifiant : sur iPhone, les boutons étaient **750 px sous le dessin** (la carte des résultats se met entre les deux) : impossible de regarder en appuyant. Ils sont maintenant dans une rangée collée sous le dessin (20 px), à 414 et 320 px.
  - Aussi ralenti, par cohérence : « ranger en colonnes » du carré (1,1 s → 1,8 s) et le glissement de « Suivant » dans Des tablettes au tableau (1,3 s → 1,8 s).
  - Test : `tests/anim.js` (rien ne bouge seul pendant 3 s, ② lent puis arrivée, ① retour, 2e aller, demi-tour sans saut, boutons à moins de 40 px du dessin à 414 et 320 px). Il échoue sur l'ancienne version et si on remet le saut au demi-tour.
  - Angles : aucune animation qui part toute seule (vérifié), rien à proposer.
- **Installer les 2 applis** (publié ; demande de l'utilisateur, 7 décembre 2026) :
  - Constat : sur la tablette, « l'application est déjà installée » sur la page des fractions, et aucune appli « Fractions » nulle part. Cause, confirmée par Chrome (site servi comme sur GitHub Pages) : le territoire (`scope`) de l'appli Angles était `/atelier-angles/`, qui englobe `/atelier-angles/fractions/`.
  - Fait (accord de l'utilisateur pour toucher aux angles) : territoire des angles = `./index.html`, identifiant gardé (`/atelier-angles/`) → l'appli Angles déjà installée reste la même, progrès gardés. Page des angles inchangée.
  - Identifiant des fractions : Chrome lit `"./"` comme `/` (la racine du site). Bizarre mais unique ; **gardé**, car les liens sont déjà partagés (le changer = une 2e icône chez qui l'a installée).
  - Hors ligne : déjà bon pour les deux (chacune son service worker) ; revérifié réseau coupé, depuis les liens partagés.
  - Pour les tablettes où Angles est déjà installée : la correction arrive quand on ouvre Angles avec internet (Chrome relit le manifeste, souvent sous 24 h) ; ensuite la page des fractions propose « Installer ».
  - Test : `tests/installer.js` ; il échoue avec l'ancien manifeste des angles.
- **Vérification après l'avant → après** (publiée), dans la peau de l'élève et de l'adulte :
  - Élève : les leçons pas à pas de Multiplier, Fractions et entiers, Une quantité rejouées à 414 px : à chaque étape, le bouton allumé (① / ②) correspond au dessin ; la leçon peut toujours régler le dessin elle-même en passant d'une étape à l'autre.
  - Adulte : calcul tapé (« 4 × 2/3 », « 11/4 », « 2/3 de 12 ») et exemple gardé rouvert depuis ② → on revient au départ, rien ne bouge seul.
  - **Trouvé : « Cacher les résultats » laissait filer la réponse dans 10 onglets sur 11.** « À retenir » reprend l'exemple affiché au départ avec sa réponse : « 1/4 + 2/4 = 3/4 » sous « 1/4 + 2/4 = ? » (Additionner), « 3 × 5 = 15 » sous « 3/4 de 20 = ? » (Une quantité), « 5 × 3/5 = 15/5 = 3 » (Multiplier), « 5/2 = 2,5 » (Entiers, Droite)… Corrigé : « À retenir » se replie tant que l'élève cherche (aussi pendant une question de leçon) et revient avec « Voir la réponse » ou « Montrer les résultats ».
  - Trouvé aussi : Fractions et entiers, ② Rangés, résultats cachés → le dessin écrivait « = 1, = 1, = 3/4 » alors que la carte demande « Combien de tablettes entières ? ». Une quantité : le titre du dessin disait « 4 par part » alors que la carte cache « 20 : 4 = ? » → « combien par part ? ».
  - Clavier : après ① / ② au clavier, le curseur restait perdu (la rangée est redessinée) → il revient sur le bouton.
  - Bulle d'aide (bouton « Aide ») de ces 3 onglets : « ① avant, ② après : rien ne bouge tout seul. Fais regarder ①, demande ce qui va se passer, puis touche ②. »
  - Test : `tests/cacher.js` (11 onglets : « À retenir » replié puis rouvert ; pas de « = … » ni « … par part » cachés sur le dessin) ; 13 échecs sur l'ancienne version.
  - Vu, gardé : en mode caché, Droite et zoom montre les graduations (0/2, 2/2…) ; c'est l'outil pour placer le point, pas la réponse.
- **Vérification approfondie après le lot 1** (publiée) : `tests/regle1.js` élargi, puis tout ce qu'il a trouvé corrigé.
  - Test élargi : + les 29 exemples de « Les calculs du prof » × 40 tirages (1160 questions écrites par l'adulte) ; + 60 dessins au hasard par pas à pas « avec ton exemple » (avant : 2 ou 3 dessins fixes) ; + une erreur « en dessous » (haut trop petit) ; + longueur des messages (45 mots au plus) ; + « le 2e essai ne redit pas mot pour mot le 1er » ; + « c'est pas » interdit.
  - Trouvé et corrigé :
    1. « En haut, 2, c'est pas assez. » → « ce n'est pas assez » (`whyFrac`, `whyMix`).
    2. « Raté » encore dans le pas à pas [10/8] (« On saute 10 : **raté** ») → « ça ne tombe pas juste ». Le test ne le voyait pas : `\bRaté\b` ne marche pas après un « é » en JavaScript. Regex corrigée.
    3. « Séance du jour » : « 3 questions ratées les autres fois » → « 3 questions des autres fois, à retenter ».
    4. « 30, c'est 10 fois trop grand : la virgule n'est pas à la bonne place » pour un nombre **entier** (pas de virgule à l'écran) → « Regarde le chiffre des unités : il n'est pas dans la bonne colonne. »
    5. Pas à pas « Comparer » avec ton exemple : « Ce n'est pas grave » écrit 2 fois de suite au 3e essai → retiré du texte de la question.
    6. « Vrai ou faux ? » écrit par l'adulte : pas d'explication du mauvais choix → la correction (`wrong`).
    7. Fraction → décimal ([3/16], [5/8]) : 1re erreur de **58 mots** (la piste contenait tout le calcul 16 = 2 × 2 × 2 × 2…) → piste coupée en 2 indices ; `palier` n'ajoute plus une piste qui ferait dépasser 40 mots ; 3e essai : 1re phrase + « La correction est juste en dessous. ». Maximum mesuré : 42 mots, 23 en moyenne.
    8. Mon compteur de mots enlevait les balises avec `/<[^>]+>/` : le « < » de « « < » voudrait dire » avalait la moitié du message. Corrigé (et noté dans `CLAUDE.md`).
    9. **Fin d'entraînement d'un élève en difficulté** (simulé : tout faux, 3 fois, 9 questions) : « 0/9 réussies du premier coup » en grand → « 💪 9 questions travaillées avec de l'aide. Ce n'est pas grave : c'est en lisant les corrections qu'on apprend. » ; par notion « 4 questions · À revoir » au lieu de « 0/4 ». Avec des réussites : « ⭐ 5 du premier coup » + « 💪 4 avec de l'aide : tu as lu la correction, ça compte aussi. » ; tout juste : « ⭐ 7/7 ». Test : `tests/lot1.js` section 8.
  - Chaque correction attrapée par un test, vérifié en remettant le bug : « raté » (1 échec), ancien compteur (42 échecs), « c'est pas assez » (2415 échecs), « 0/9 » (2 échecs).
  - Mode sombre regardé (erreur tapée, choix, étape) : surligneur lisible, pas de rouge.
  - Question 7 posée (pastilles rouges « À revoir »). Angles : 7 propositions en 2.5, rien changé.
- **Lot 1 fait** (publié) : une erreur dit pourquoi, 3 paliers, pas de rouge. Tests : `tests/regle1.js` (garde-fou de toute l'appli), `tests/lot1.js` (ce que l'élève voit).
  - Préparer : « Ce n'est pas ça. » remplacé par un message tiré de la réponse. Exemple : l'élève tape [6/6] au lieu de [5/6] → « Le bas (6) est juste. En haut, 6, c'est trop. Piste : compte les parts coloriées… ». 2e erreur : « Presque. … Coup de pouce : … ». 3e : « Ce n'est pas grave, ça arrive. » + la bonne réponse, la correction en image, la correction écrite. La réponse tapée reste dans les cases.
  - Test de départ : « … Ce n'est pas grave : ce test sert à voir ce qu'on va travailler. »
  - Étapes : même chose (avant : le même indice 3 fois). 3e erreur : la réponse est en dessous, l'élève la recopie et finit sur « ✓ ».
  - Choix : chaque mauvais choix explique le sien. Ajouté là où il n'y en avait pas : comparer (< = >, « « < » voudrait dire : [3/4] est plus petit que [5/8]. Avec le même bas (8) : [6/8] > [5/8]. »), quel point sur la droite (« Le point B est à 5 sauts de 0 : c'est [5/4], pas [7/4]. »), comment se lit une fraction, zéros inutiles, = ou ≠, rang d'un chiffre, et les choix des pas à pas (prêts et « avec ton exemple »).
  - Tableau à remplir : mêmes 3 paliers.
  - Couleurs : surligneur jaune + pointillés au lieu du rouge et du barré (l'orange est déjà la couleur du haut). Les dessins de piège (« moins de chocolat ») gardent leur couleur : c'est le piège qui est montré, pas l'élève.
  - Mots : « Faux. » et « Raté. » retirés des étapes (« Ce n'est pas la bonne façon. », « ça ne tombe pas juste »). « Faux » reste seulement comme réponse à choisir (Vrai ou faux ?).
  - Vérifié : `tests/regle1.js` sur 3000 questions générées avec des erreurs plausibles + les 60 questions d'étapes ; il attrape le bug quand on remet « Ce n'est pas ça. » (2 000 échecs) ; `tests/lot1.js` attrape la réponse effacée et l'ancien message des étapes. Toute la batterie passe (`check.js` adapté : 3 essais avant la correction). Captures à 320 et 414 px regardées.

## 7. Constats de l'audit (6 décembre 2026)
Légende : 🔴 bloque ou fait se sentir nul · 🟠 gêne · 🟢 détail.

### 7.1 🔴 Préparer le contrôle : « Ce n'est pas ça. Essaie encore. », en rouge, et la réponse effacée
- **Vu** (entraînement, 414 px) : l'élève tape une fraction fausse → bandeau rouge « Ce n'est pas ça. Essaie encore. », et ses deux cases se vident.
- **Mesuré** : 8 questions ratées sur 8 dans l'entraînement, 9 sur 11 dans le test de départ → « Ce n'est pas ça. » ou « Ce n'est pas la bonne réponse. ». Les pièges (`traps`) n'attrapent que quelques erreurs prévues ; une erreur d'un cran (6/6 au lieu de 5/6, 1,02 au lieu de 0,02) n'en fait pas partie.
- **Cause** : repli `"Ce n'est pas ça."` dans `prepAnswer` (num, frac, mix) et `"Ce n'est pas la bonne réponse."` (choice) ; `PS.draft=["",""]` vide les cases ; style `.fb` rouge.
- **Ce qui marche déjà** : après la 2e erreur, la correction en image (`visHTML` : « Ta barre est plus longue : ta réponse est trop grande ») est très parlante. Elle arrive trop tard.
- **Proposition** : dès la 1re erreur, un message tiré de la réponse (« Ta réponse : [6/6], c'est toute la pizza. Compte les parts coloriées. » ; écart, haut et bas inversés, virgule mal placée, trop grand / trop petit avec la barre) ; la réponse reste dans les cases ; 3 paliers comme les angles ; orange, jamais rouge.

### 7.2 🔴 Questions dans les étapes : le même indice 3 fois, sans lien avec la réponse
- **Mesuré** (les 33 questions des pas à pas prêts, ratées exprès) : « Pas encore. Indice : … » répète **le même indice** aux 3 essais quand la question n'en a qu'un (presque toutes), puis « La réponse est en dessous. ». Choix : « Pas tout à fait. Regarde encore le dessin. ».
- **Cause** : `tryAct`, `wrong()` : `q.hints[min(n, longueur) − 1]`, repli « Pas encore. Regarde bien le dessin. ».
- **Proposition** : les 3 paliers des angles (piste → « Presque, il reste… » avec le calcul de l'élève refait → « Ce n'est pas grave » + la réponse à recopier) ; chaque mauvais choix explique le sien (`q.why`).

### 7.3 🔴 Rouge vif et réponses barrées
- `.try .btn.bad` : rouge et **barré** ; `.btn.choice.wrong` rouge ; bandeau `.fb` rouge. Règle (les 2 applis) : contour orange, jamais barré ni rouge vif.
- `placeVis` (rang d'un chiffre) entoure la colonne de l'élève « en rouge » : à passer en orange aussi.

### 7.4 🔴 Test de départ : pas de « Je ne l'ai pas encore appris »
- Le test pose 11 compétences, dont la droite graduée, les décimaux, « par cœur », qui arrivent en Partie 2 et 3. Un élève qui ne les a pas vues enchaîne les « Ce n'est pas ça. ».
- **Proposition** : le bouton des angles, même logique (rien d'enregistré, « 8/8 réussies · 3 pas encore appris », `p.todo`, « Voir la leçon d'abord »).

### 7.5 🟠 Fin de pas à pas : « Bravo, pas à pas terminé ✓ » sans bilan
- Les questions répondues ne servent pas au bilan. **Proposition** : « ⭐ Du premier coup : N · Avec un coup de pouce : M » (jamais « raté »).

### 7.6 🟠 Une seule écriture acceptée, pas de calcul
- `parseNum` : un nombre seulement. « 20 ÷ 4 × 3 » ou « 3 × 25 » → « Écris un nombre ». Une case « nombre décimal » refuse [3/4], une case fraction refuse 0,75.
- **Proposition** : `calcParse` des angles (« Ton calcul : 3 × 25 = 75 ✓ »), touches − + × ÷ à côté de la case ; écriture égale acceptée et dite « ✓ Ça marche aussi » quand la question ne demande pas une forme précise.

### 7.7 🔴 Téléphone : le dessin sort de l'écran pendant le pas à pas
- **Mesuré** (414 × 896, 119 étapes) : après « Suivant », moins de la moitié du dessin est visible dans 70 étapes sur 119 ; quand l'élève lit la carte d'étape (sous le dessin), le dessin est **entièrement** hors de l'écran à toutes les étapes. Exemple : Carré de 100, « La loupe », étape 5 : 6 % du dessin visible.
- Même défaut que les angles avant leur lot 5. **Proposition** : le report décidé (section 2.2).

### 7.8 🟠 Débordements à 320 px
- Fiche mémo : le bouton « S'entraîner » sort de l'écran (jusqu'à 351 px), et le titre de la carte s'écrase sur 4 lignes (« Le / nom / des / parts »).
- Méthodes et mots : les cartes dépassent de 3 px.
- Fiche mémo : « : [8/8] = 1 » commence une ligne par « : » (pas de `frP`).

### 7.9 🟠 Deux « pas à pas » sur la même page
- Fraction ⇄ décimal (et Tablettes au tableau, Droite) : « ▶ Pas à pas » en haut **et** la carte de méthode « Étape précédente / Étape suivante · Étape 1 sur 5 » à côté du dessin. Deux boutons « suivant », deux numéros d'étape : on ne sait pas lequel suivre.
- **Proposition** : la carte de méthode devient le contenu du pas à pas (ou se cache pendant le pas à pas) : un seul « Suivant ».

### 7.10 🟠 Trop de boutons, deux réglages « cacher »
- **Mesuré** (414 px, boutons visibles) : Préparer 70, Fraction ⇄ décimal 35, Tablettes 31, Fiche mémo 30, Carré 28, les autres notions 19 à 27.
- « Mode devinette » (en-tête, « cache les résultats ») et « Cacher les résultats » (sous chaque dessin) : le même réglage, on croit qu'il y en a deux (même constat que « Cacher les mesures » aux angles).
- Préparer : séance du jour, 3 parcours, « À toi d'être le prof », calculs du prof, « Sans écran », « Où en est » (11 compétences × 2 boutons), sauvegarde… sur une seule page. **Proposition** : en vue élève, la séance du jour d'abord, le reste replié.
- Carte d'étape : Cacher le texte, Quitter, Écouter, Voir la réponse, Précédent, Suivant, Remettre le dessin, Copier pour le modifier, + 8 à 14 pastilles : « ⋯ Plus » comme les angles.

### 7.11 🟢 Petites choses vues sur les captures
- Tablettes au tableau : la carte adulte « Feuille à imprimer » est entre le titre et le dessin (l'œil tombe dessus en premier).
- Couper et prendre, étape 2 : la carte résultat affiche « [0/4] · 0 en haut : on en prend 0 » pendant qu'on explique le bas : correct, mais vide.

### 7.12 🟢 La même question deux fois de suite
- **Mesuré** (200 questions par compétence) : peu de variété pour « Fraction → décimal » (16 questions différentes), « par cœur » (24), « Fractions égales à un entier » (30) ; la même question sort deux fois de suite 11 à 16 fois sur 200. Vu en entraînement : « [14/14] = ? » deux fois d'affilée.
- **Proposition** : ne jamais tirer deux fois de suite la même question (ni la même que la question ratée qu'on refait).

### 7.13 🟠 « Comme le prof » ne fait pas toujours comme le prof
- [10/8] : l'étape « Comme le prof, en une fois » simplifie d'abord ([5/4] × 25 = [125/100] = 1,25). Le prof écrit [10/8] = [1250/1000] = 1,250 (×125, la table utile 125 × 8 = 1000). Question 6.
- [14/7] : l'appli écrit 14 ÷ 7, le prof 14 : 7. Question 5.
- ✅ Comme le prof : [9/6] = [6/6] + [3/6] = 1 + [3/6] = 1 + [1/2] = 1,5 (décomposer, simplifier le reste, puis le décimal) ; [13/4] ×5 puis ×5 (« Au tableau ») ; [3/5] = [6/10] = 0,6 ; [7/3] = 2 + [1/3] sans décimal ; tables utiles.
- Pas encore de « à recopier » / 💡 séparés : à faire avec le cours du prof quand il arrivera (question 1).

### 7.14 ✅ Ce qui va bien (à garder)
- Les 119 étapes respectent « cerveau fatigué » ; chaque mot nouveau s'explique sur place (unité, dénominateur, dixième, centième « comme les centimes », irréductible, quotient, < et >). Pas de notion d'un atelier plus loin sans explication dans les pas à pas prêts.
- Calculs refaits : tous justes (les 7 exemples du prof, les étapes des pas à pas).
- Correction en image (barres « ta réponse / la bonne réponse »), « Explique-moi avec ces nombres », pièges reconnus quand ils sont prévus (« 2, c'est le nombre de demis dans les unités pleines »).
- Dessins lisibles à 320 px, code couleur haut / bas constant.
