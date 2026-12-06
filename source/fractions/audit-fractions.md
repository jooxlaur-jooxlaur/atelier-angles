# Audit de l'Atelier des fractions — plan de transfert depuis les angles

Ce fichier sert à **reprendre le travail dans n'importe quelle conversation**. Le lire en entier avant de toucher à l'appli fractions, avec `CLAUDE.md` (section « Comment on travaille »).

## 0. Où on en est (à tenir à jour à chaque étape)
- **Fait** : état des lieux ci-dessous (section 2), mesuré dans le code le 6 décembre 2026, après le lot 8 des angles.
- **Fait aussi** : les 2 pages d'automatismes du prof recopiées (section 3 bis).
- **Prochaine étape** : l'audit lui-même (section 3, étapes A à D), puis les questions à l'utilisateur, puis les lots.
- **Décisions de l'utilisateur** : section 5 (à remplir au fur et à mesure).
- **Avancement des lots** : section 6.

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
| Aides graduées dans une étape : piste → « Presque, il reste… » → « Ce n'est pas grave » + la réponse à recopier | `tryAct`, lot 3 | 🟡 indices puis réponse après 3 erreurs (`wrong`), sans « Presque » ni « Ce n'est pas grave » | Mêmes 3 paliers, avec le calcul refait de l'élève |
| Jamais « faux » tout seul : chaque erreur dit pourquoi, liée à la réponse donnée | `tqWhy`, `calcDiag`, pièges | 🟡 pièges (`traps`) bien présents ; mais repli « Ce n'est pas ça. » / « Ce n'est pas la bonne réponse. » dans Préparer (`prepAnswer`), « Pas encore. Regarde bien le dessin. » dans les étapes | Remplacer chaque repli par une explication tirée de la réponse (fraction refaite en image, écart, haut/bas inversés…) |
| Une autre façon juste est acceptée et dite « ✓ Ça marche aussi » | `q.alt`, `fxOtherReasons` | 🟡 fraction égale acceptée si `q.eq` (« ✓ Juste : c'est égal à… ») ; pas de calcul tapé, pas de décimal à la place de la fraction | Accepter 3/4 ↔ 0,75 ↔ 75/100 quand la question le permet ; dire « ✓ Ça marche aussi » |
| Réponse tapée = un nombre **ou un calcul** (`calcParse`, « Ton calcul : … = … ») + touches − + × ÷ (`opKeys`) | lot 1 | ❌ `parseNum` : un nombre seulement | Accepter « 20 ÷ 4 × 3 », « 3 × 25 »… dans les cases ; touches à côté de la case |
| « Je ne l'ai pas encore appris » dans le test de départ : pas une erreur, rien d'enregistré, « 13/13 réussies · 2 pas encore appris », `p.todo`, « Voir la leçon d'abord » | lot 3 + vérification | ❌ | À reprendre tel quel (même logique `record` pas appelé, `whereT`) |
| Question ratée qui revient pour finir sur une réussite | `again` | ✅ `redoItem` (3 au plus), `p.err` avec graine | Garder ; vérifier le message |
| Fin de pas à pas : « ⭐ Du premier coup : N · Avec un coup de pouce : M », jamais « raté » | `LS.st` | ❌ « Bravo, pas à pas terminé ✓ » | Ajouter le bilan |
| Réponse pas encore juste : contour orange, jamais barrée ni en rouge vif | `.try .btn.bad`, lot 4 | ❌ barrée et rouge (`.try .btn.bad{…text-decoration:line-through}`, `.btn.choice.wrong`, `placeVis` « celle de l'élève en rouge ») | Même style que les angles ; garder le rouge seulement là où il code une couleur de notion ? (à vérifier : le rouge n'est pas une couleur du code fixe) |
| Pas de mot dur | `tests/regle1.js` | 🟡 « Faux : … » dans les corrections de « Vrai ou faux ? » et dans 2 étapes (« moins de chocolat ! Faux. ») | Relire : « Faux » comme réponse à choisir est normal ; comme verdict sur l'élève, non |
| Jamais une notion pas encore vue sans explication (ordre du sommaire, « Règle nouvelle… tu la verras dans l'atelier X ») | `NOTION_ORDER`, `RULE_INTRO`, `ruleSeen`, lot 2 + vérification lot 8 | ❌ aucun système d'ordre | Audit : chaque pas à pas, « avec ton exemple » (`GENPS`), Explique-moi, Préparer : un mot ou une méthode d'une notion plus loin ? Ordre = `MODS` |
| Jamais bloqué : ce qui manque est dit, un bouton répare | `fxStuck`, `data-fxadd` | 🟡 messages « Colorie d'abord… » (`.cta-msg`) | Audit : chaque message « impossible » a-t-il un bouton qui répare ? |
| Un seul chemin clair à l'écran | lot 5 | 🟡 une ligne d'action par notion (`#cta-…`) | Audit visuel (section 3) |
| Un test garde-fou sur toute l'appli | `tests/regle1.js`, `tests/lot3.js` | ❌ | Ajouter `tests/regle1.js` aux fractions (mots durs, chaque erreur expliquée, bilans) |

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
Cacher les mesures / résultats (`peekFr`), cacher le texte du pas à pas, l'élève répond dans l'étape (`#tryon`), « Écouter » → « ■ Stop », aucune donnée d'élève ne quitte l'appareil, vue élève, sauvegarde.

### 2.5 Dans l'autre sens : ce que les fractions ont et pas les angles
« Séance du jour », « Explique-moi avec ces nombres », « À toi d'être le prof », questions ratées gardées par élève avec leur graine (`p.err`), « Les calculs du prof » (l'adulte tape ses exercices), envoi des calculs par lien, Par cœur (Flash, Paires), correction en image (`visHTML`). **À proposer à l'utilisateur pour les angles plus tard** : ne rien faire sans son accord.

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
4. (Après l'audit) les choix que les constats feront apparaître.

## 5. Décisions de l'utilisateur
- Règle n° 1 : pour les 2 applis, toute nouveauté (déjà décidé).
- Pas encore d'intégration aux angles : aucun lien depuis l'appli angles (déjà décidé).
- Méthode : audit d'abord, puis lot par lot, testé, publié sur `main` à chaque lot, puis une vérification « va au-delà » (comme pour les angles).

## 6. Avancement (un point par lot, comme `source/audit-angles.md` section 4)
- (rien encore)

## 7. Constats de l'audit
- (à écrire pendant l'étape C)
