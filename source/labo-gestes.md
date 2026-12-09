# Le labo des gestes — le plan avant de coder (9 décembre 2026, soir)

Étape 2 de `tableau-v2.md` (section 10). L'utilisateur a validé la barre aimantée (« ça fonctionne pour la barre ») et dit « ok » pour passer au labo.
Plan lu et accepté par l'utilisateur (« oui », 9 décembre) : construit le même soir, voir section 10.

## 1. Pourquoi maintenant (prise de recul n° 1)
- **Top 1** : l'élève arrive à la réponse justifiée, en comprenant. Le Tableau est l'outil de l'adulte pour **montrer** (une figure qui bouge) et pour poser l'exercice du livre. Un geste qui rate pendant la séance, c'est l'élève qui attend et l'adulte qui se sent maladroit (point absolu n° 2).
- Les gestes sont la **fondation** : les wireframes, le style et les tutoriels se posent dessus. Changer un geste après coup = refaire les écrans et les tutoriels (« plusieurs étapes pour rattraper »).
- Donc on tranche les gestes **avant** de dessiner les écrans, en mesurant, pas à l'impression.

## 2. Ce que fait le Tableau aujourd'hui (regardé à froid)
Compté **en lisant le code** du proto (`source/proto/src/main.js`). Ce n'est pas une mesure au doigt : le labo la refait.

| Tâche | Aujourd'hui | Touchers |
|---|---|---|
| Tracer 2 droites qui se coupent | outil Droite, 2 touchers, 2 touchers, revenir à Bouger | 6 |
| Montrer un angle avec sa mesure | outil Angle, toucher l'angle, revenir à Bouger | 3 |
| Le cacher | à mesurer (l'outil Angle change sa couleur à chaque toucher) | ? |
| Bouger un point | le toucher (choisi), puis le glisser | 2 |
| Accrocher un point **déjà posé** sur une droite | **impossible** (un point ne s'accroche qu'au moment où on le pose) | — |
| Déplacer une droite **sans la tourner** | **impossible** (on glisse un bout : elle tourne autour de l'autre) | — |
| Tourner une droite | la toucher, puis glisser un bout | 2 |
| Déplacer ou tourner une **figure entière** | **impossible** | — |

Ce que ça dit :
- **Des outils qui restent allumés** (comme GeoGebra) : il faut penser à revenir à Bouger. C'était le constat de l'audit à froid (11.2 de `diagnostic.md`).
- 3 demandes de l'utilisateur n'ont **aucun chemin** aujourd'hui : accrocher un point déjà posé, déplacer une droite sans la tourner, déplacer et tourner une figure entière.

## 3. Comment les autres font (sources)
- **sketchometry** (essayé le 9 décembre) : un trait à main levée devient une droite ; prendre une droite par le milieu la déplace, 2 doigts la tournent. Mais partir d'un point pour tracer a **déplacé le point** (conflit), et « fusionner / scinder » demande d'appuyer 3 s (geste caché).
- **TI-Nspire** (guide officiel) : glisser un segment **par le milieu** le déplace ; glisser un **bout** change sa direction ou sa longueur. → Même idée que la demande de l'utilisateur.
- **GeoGebra** (manuel, outil Droite) : on choisit l'outil, puis on touche 2 points. L'outil reste allumé ensuite (c'est le défaut constaté).
- **Desmos Geometry** (aide officielle) : un outil Sélection à part ; plusieurs objets se choisissent avec Maj ou en dessinant un cadre.
- **Microsoft, guide du toucher** : un toucher ne compte comme toucher que si le doigt bouge de **moins de 2,7 mm** ; les tailles se règlent en **millimètres**, pas en pixels ; éviter les changements de mode **au temps** (« appuyer longtemps pour… »).
- **Enfants et toucher** (Anthony, Brown et coll., ITS 2012) : les enfants touchent **plus souvent à côté** des cibles que les adultes, et leurs gestes dessinés sont **moins bien reconnus**. → Zones de toucher larges ; un geste dessiné n'est jamais le seul chemin.

## 4. Les questions à trancher, et ce que je pense avant de tester (hypothèses)
### Q1. Le doigt posé sur un point : il le déplace, ou il trace ?
- **A (aujourd'hui)** : toucher un point le choisit, puis on le glisse (2 gestes). Partir d'un point avec l'outil Trait = tracer.
- **B** : glisser un point le déplace **tout de suite** (1 geste). On trace seulement avec le bouton Trait, qui **s'éteint tout seul** après un trait.
- **Ce que je pense** : B est plus direct pour **expliquer** (on bouge beaucoup plus qu'on ne trace). Mais le 8 décembre, A est né d'un vrai problème : on voulait déplacer la feuille et on bougeait un point. B ne marche que si les points ne prennent le doigt que **tout près de la croix** (environ 5 mm) et si le reste de la feuille glisse.
- **Test** : sur ta figure EFHG (la plus chargée), « déplace la feuille 10 fois sans rien bouger » et « bouge 5 points », en A puis en B. On compte les gestes ratés et les touchers.

### Q2. Un point lâché sur un trait (décidé : il s'accroche)
- À tester : à **quelle distance** il s'accroche (3 mm ? 5 mm ?), et comment on le **voit avant de lâcher** (le trait s'allume sous le doigt).
- Le **décrocher** : par sa bulle (« Décrocher »). Je pense qu'un geste caché (secouer, appuyer longtemps) serait raté par les enfants.

### Q3. Toucher dans un angle pour le montrer (décidé)
- À tester : jusqu'où on peut toucher dans l'angle (près du sommet seulement, ou toute l'ouverture ?) ; un **petit angle** (10°) se touche-t-il encore ?
- **Angle fait de plusieurs petits** (une demi-droite au milieu) : je pense que le 1er toucher montre le petit angle touché, et que sa bulle propose « Le grand angle ». À vérifier : est-ce que l'adulte s'y retrouve ?
- Toucher encore = il se cache (décidé).

### Q4. Une droite prise par le milieu
- Glisser le milieu = **déplacer sans tourner** ; glisser un bout = tourner autour de l'autre bout ; 2 doigts = tourner autour de son milieu ; lâchée près d'un point = elle passe par lui.
- **Souris du tableau au mur** (pas de 2 doigts) : un rond ↻ dans la bulle de la droite.
- À tester : la droite qui **porte une mesure du livre** ou **une parallèle** : le déplacement garde la mesure (déjà vrai quand on bouge un point), la rotation est refusée **avec la raison**.

### Q5. Déplacer et tourner une figure entière
- Comment la choisir ? 3 façons à comparer :
  - a. bulle d'un trait : « **Toute la figure** » (se voit, 2 touchers) ;
  - b. appuyer longtemps sur un trait (rapide, mais caché : contre le principe 1) ;
  - c. 2 doigts posés sur la figure : elle glisse et tourne d'un coup (comme une photo sur une tablette), mais le même geste dans le vide **zoome** la feuille.
- **Ce que je pense** : a. dans « L'essentiel » (on le voit), c. en plus dans « Tous les outils ». À tester : est-ce que c. se confond avec le zoom ?
- La figure choisie est entourée d'un cadre, avec ↻ et ✕ dessus (comme la règle et l'équerre de la Trousse : même façon de faire, déjà apprise).

### Q6. La bulle d'actions (à côté de l'objet touché)
- Point : Renommer · Décrocher · Effacer.
- Trait : Segment / Demi-droite / Droite · Perpendiculaire · Parallèle · Toute la figure · Effacer.
- Angle : sa mesure (35, ?) · Ma réponse · Le grand angle · Cacher.
- 5 boutons au plus, le reste sous « ⋯ ». Jamais sur l'objet ni sur ses lettres.
- À tester : où elle se met pour ne cacher ni le doigt ni la figure (au-dessus du doigt sur tablette ; à côté au mur).

### Q7. Les seuils (réglés en mm, pas en pixels)
- Toucher ou glisser : 2,7 mm (guide Microsoft) ; prendre un point : 5 mm ; accrocher : à tester (3 ou 5 mm) ; ces valeurs changent d'un écran à l'autre (tablette, iPhone, mur).

## 5. Le labo lui-même (ce que je construirai si le plan te va)
- **Une page à part**, `proto/labo.html`, faite avec le même moteur que le Tableau (JSXGraph, le code de `source/proto`). Rien ne change dans l'appli.
- **En haut, un interrupteur visible** « Façon A / Façon B » (pour Q1 ; même chose pour Q5). On essaie l'un puis l'autre sur la même figure.
- **8 défis**, un à la fois, chacun avec sa consigne **à côté de l'objet** (la règle de la barre aimantée) :
  1. Trace 2 droites qui se coupent.
  2. Montre un angle, puis cache-le.
  3. Pose un point sur une droite, puis fais-le glisser dessus.
  4. Décroche-le.
  5. Déplace une droite sans la tourner, puis tourne-la.
  6. Pose une droite pour qu'elle passe par un point.
  7. Déplace, puis tourne une figure entière.
  8. Sur une figure chargée : déplace la feuille sans rien bouger, puis zoome.
- **Le labo compte tout seul** : touchers, retours en arrière (↶), temps, gestes qui ont bougé autre chose que prévu. À la fin, un petit texte « Résultats » à copier et me renvoyer (aucune donnée personnelle, rien n'est envoyé tout seul).
- **Mes propres essais avant toi** : un test qui fait les 8 défis avec de vrais touchers, dans les 2 façons, à 414, 320, 1024 et 1920 px ; captures regardées.

## 6. Les chemins (à tenir pour chaque geste)
- **Bouger** : un point accroché glisse sur son trait ; un angle montré suit ; une mesure du livre reste tenue.
- **Enlever** un trait : les points accrochés redeviennent libres là où ils sont (déjà en place).
- **Annuler** : chaque geste s'annule en un toucher, y compris accrocher, décrocher, montrer un angle, tourner une figure.
- **Se tromper** : un point bougé par erreur se répare par ↶ ; rien d'irréparable.
- **Recharger** : la figure revient, et l'interrupteur A / B aussi.
- **Changer d'appareil** : les seuils sont en mm, donc les mêmes sur tablette, iPhone et au mur.
- **Souris ou stylet du tableau au mur** : tout marche sans 2 doigts (↻ dans les bulles).

## 7. Ce que ça peut casser ailleurs
- **Le guide « Aide-moi à trouver »** : pendant le guide, la figure ne bouge pas. On garde.
- **Les mesures et parallèles tenues** (`F.lk`) : déplacer une droite entière doit les garder ; tourner peut être refusé, avec la raison.
- **Le décalque d'une photo** : les points posés sur la photo ne doivent pas bouger quand on veut déplacer la feuille (c'est tout l'enjeu de Q1).
- **Les tests existants** (`proto.js`, `e1` à `e4`, `guide.js`, `banc-livre.js`) : le labo est une page à part, il ne les touche pas. Le portage dans le vrai Tableau viendra après les wireframes, et les rejouera.

## 8. Évaluation (les 4 mots)
- **Utile** : répond aux 3 demandes sans chemin aujourd'hui (accrocher un point déjà posé, déplacer une droite sans la tourner, tourner une figure entière) et au conflit vu dans sketchometry.
- **Utilisable** : c'est ce que le labo mesure.
- **Fiable** : test au doigt dans les 2 façons, 4 tailles d'écran.
- **Acceptée** : c'est toi qui choisis, après avoir essayé.

## 9. Relecture (mes erreurs possibles, écrites)
- Les touchers de la section 2 sont **comptés dans le code**, pas mesurés au doigt : le labo les remesure.
- L'étude d'Anthony et coll. porte sur des enfants de 7 à 10 ans et des adultes, pas sur des collégiens dys : elle donne une **direction** (zones larges, pas de geste dessiné obligatoire), pas un chiffre.
- Le seuil de 2,7 mm vient du guide de Windows : c'est un point de départ, à vérifier sur ta tablette Android et sur l'iPad.
- Je n'ai pas pu vérifier sur leurs pages comment Desmos et Euclidea gèrent « bouger ou tracer » au doigt : je ne m'appuie pas sur eux pour Q1.
- Q5 b (appuyer longtemps) est proposé seulement pour le comparer : il va contre le principe « rien de caché ».

## 10. Construit (9 décembre, soir)
- **Où** : `proto/labo.html` (page à part, sans lien depuis l'appli), fait par `node source/proto/build.mjs` depuis `source/proto/labo.html` + `source/proto/src/labo.js`. Pas gardée hors ligne (le service worker ne sert que ses fichiers).
- **Écart avec le plan, et pourquoi** : le plan disait « avec le même moteur que le Tableau (JSXGraph) ». Construit **en SVG simple, sans JSXGraph** : JSXGraph décide lui-même qui prend le doigt (point, trait, feuille) ; on aurait mesuré son comportement à lui, pas les 2 façons. Ici chaque seuil est à nous, en mm. Même police (Lexend), même croix ×, mêmes couleurs. Le portage dans le vrai Tableau viendra après les wireframes.
- **Ce qu'on y fait** :
  - En haut : « Façon A | Façon B » (changer de façon recommence le défi), « Résultats », Réglages (prendre à 3 / 4 / 5 / 6 mm, accrocher à 3 / 4 / 5 / 6 mm, « figure entière aussi à 2 doigts » = Q5 c).
  - En bas : Point, Droite (ils s'éteignent tout seuls après usage), Annuler, Remettre, Tout voir.
  - Les gestes, dans les 2 façons : un point lâché à moins de 4 mm d'un trait s'y accroche (le trait s'allume avant de lâcher), il glisse dessus ; décrocher par sa bulle ou en le tirant à plus de 12 mm (le labo note lequel) ; une droite prise par le milieu se déplace sans tourner, 2 doigts dessus la tournent, ou le rond ↻ (souris, tableau au mur) ; lâchée à moins de 4 mm d'un point, elle passe par lui (il s'accroche) ; toucher dans un angle (près du sommet, jusqu'à 15 mm) le montre, le toucher encore le cache, sa bulle propose « Le grand angle » ; « Toute la figure » dans la bulle d'un trait = un cadre, glisser dedans la déplace, ↻ la tourne (sans la déformer).
  - La bulle d'un objet vient **au toucher**, pas après un glissé (elle cachait la suite du geste : vu au test à 320 px).
  - **La carte du défi** est posée à côté de ce dont elle parle (jamais dessus, ni sur un point ; un anneau bat 3 fois sur l'objet) ; elle **se replie** dès qu'on agit (titre + où on en est + « Consigne » pour la rouvrir) : à 320 px, ouverte, elle prenait la moitié de l'écran.
  - Défi 8 : un objet bougé alors qu'on voulait la feuille = un mot neutre à côté (« Le point G a bougé. « Annuler » le remet. Ce n'est pas grave : c'est ce que le labo mesure. »).
  - **Compté tout seul**, par façon et par défi : touchers (doigts posés et boutons), temps depuis le 1er toucher, annulations, objets bougés sans le vouloir (défi 8), comment on a décroché, tourné, bougé la figure. « Résultats » : un tableau et un texte à copier (écran, réglages, rien de personnel ; rien n'est envoyé). Tout est gardé sur l'appareil (`labo-gestes` : façon, défi, figure, résultats).
- **Test** : `cd source/proto && NODE_PATH=$(npm root -g) node tests/labo.js [dossier des captures]` (les 8 défis au doigt, façons A et B, 414, 320, 1024, 1920 ; 1920 à la souris : ↻ et molette ; la carte ne cache ni son objet ni un point ; la bulle ne cache pas son objet ; A ne bouge rien sans toucher d'abord ; B bouge tout de suite ; P accroché qui glisse sans quitter sa droite ; droite déplacée sans tourner ; M qui ne bouge pas quand la droite vient à lui ; triangle déplacé et tourné sans se déformer ; défi 8 : 5 glissés = 0 objet bougé, un point bougé exprès = compté + mot neutre + Annuler ; rechargement ; texte des résultats).
- **Ce que le test a attrapé** : la feuille perdait le début du geste (sous le seuil de 2,7 mm, le glissé était perdu : un glissé court ne comptait pas comme « feuille ») ; « montrer un angle » ne se cachait pas au 2e toucher (clé mal faite) ; la bulle d'une droite cachait l'endroit du toucher à 320 px ; la carte ouverte écrasait la figure à 320 px (d'où le repli).
- Le test attrape vraiment un bug : remis exprès « en façon A, glisser un point pas choisi le bouge », 3 échecs ; enlevé, tout passe (295 vérifications).
- Aussi corrigé après les captures : le petit mot (« P est accroché ») se posait sur la carte « C'est fait » qui venait de grandir ; la carte se posait sur le rond ↻ (il apparaît après le toucher) ; le bouton « Copier » des résultats était tout en bas à 320 px (il est en haut).
- **Limites (relecture)** : les lettres des points sont placées simplement (le plus grand espace entre les traits), sans le placeur du Tableau : sur la figure chargée à 414 px, G et H peuvent se toucher quand on les rapproche ; 1 mm ≈ 6,3 px au toucher et 3,8 px à la souris : une estimation, pas une mesure de l'écran (le navigateur ne donne pas la vraie taille) ; le temps compte aussi la lecture de la carte rouverte ; les touchers comptent chaque doigt (2 doigts = 2).

## 11. 1er essai sur ta tablette (9 décembre, soir) et ce qui a changé
- **Tes chiffres** (écran 640 × 889, tactile, réglages de départ) :

| | Façon A | Façon B |
|---|---|---|
| Défis 1 à 7 | 40 touchers, 89 s | 25 touchers, 42 s |
| Défi 8 (ta figure chargée) | 33 touchers, 57 s, **2** objets bougés sans le vouloir | 24 touchers, 18 s, **7** objets bougés |

- **Ce que j'en lis** :
  - B va 2 fois plus vite, sur tous les défis.
  - Mais sur une figure chargée, B bouge des objets sans le vouloir (7 contre 2) : le doigt qui glisse tombe presque toujours à moins de 4 mm d'un point ou d'un trait.
  - **Attention, biais** : tu as fait A puis B. En B, tu connaissais déjà les défis. Une part de l'écart vient de là (pas mesurable avec un seul essai).
  - Les 2 objets bougés en A : le labo ne disait pas par quel geste. Mon hypothèse : 2 doigts pour zoomer, l'un posé sur un trait, qui l'ont tourné (le conflit prévu en Q5 c).
- **Tes 3 remarques, et ce que j'ai changé** :
  1. « Les lettres se confondent avec les mesures » (58° sur D et A, photo) : un **placeur de textes** (méthode des cartographes : une liste de places, la moins coûteuse). Une mesure : dans l'ouverture de son angle, **vue depuis son sommet** (aucun trait entre les deux), 1,3 fois plus près de son sommet que de tout autre point, jusqu'à 106 px ; plus petite (14 ou 12 px) s'il le faut. Une lettre : 16 directions, 6 distances, dans un espace entre les traits. Les noms de droites : le long de la droite. Tous les textes ensemble, en 3 tours (chacun replacé, les autres posés : l'ordre ne décide plus). Jamais un texte sur un autre ni sur un point ; un trait ou un arc sous un texte coûte, sans être interdit. **Une mesure sans place sûre ne s'écrit pas** (son arc reste, sa bulle dit le nombre), comme le Tableau : une mesure qu'on attribuerait à un autre angle est pire qu'une mesure absente.
  - Mesuré : croix et triangle, chaque mesure écrite à 414, 1024, 1920 et sur ta tablette (640 px). Sur ta figure chargée à 640 px : 3 sommets montrés = 7 mesures écrites sur 9 ; 6 sommets = 9 sur 13. À 320 px, le petit triangle (80 px de haut, l'écran montre aussi (d)) n'en garde que 2 sur 3.
  - Limite : des mesures en 12 px, petites pour un élève dys. La vraie réponse est de zoomer (dans le Tableau : 🔍 à côté de la figure). Le labo ne l'a pas.
  2. « Difficile de faire apparaître l'angle sans sélectionner la droite, dans les coins » : avant, à moins de 3,2 mm du sommet, le toucher allait au trait ou au point. Maintenant : un toucher dans l'ouverture d'un angle (jusqu'à 18 mm du sommet) montre l'angle, sauf **tout près d'un trait** (1,2 mm, ou 0,35 fois la distance au sommet quand on est tout près de lui) ; le point seulement si le doigt est à moins de 2,5 mm de la croix.
  3. « J'avais cliqué sur un segment et mis la flèche pour rotation : ça a modifié la figure » : **un côté d'une figure = toute la figure** (c'est ce que tu attendais ; pas vérifié chez les autres logiciels). Toucher un côté choisit le triangle (fond bleu pâle, ses côtés surlignés, son ↻) ; glisser un côté le déplace ; ↻ ou 2 doigts le tournent, sans le déformer. Glisser un sommet déforme (B et C ; en A, le sommet d'une figure choisie la déplace). « Ce côté seul » dans la bulle, pour l'ancien geste. Une droite seule (pas reliée à une autre) reste seule. Le réglage « figure à 2 doigts » est enlevé (inutile).
- **2 doigts = la feuille** (zoom), sauf s'ils partent de l'objet choisi (droite ou figure). Avant, 2 doigts dont l'un sur un trait tournaient ce trait.
- **Objets bougés : le détail** dans les résultats (« 2 point glissé, 1 trait glissé », « 2 doigts »…).
- **Façon C (nouvelle, à essayer)** : un compromis entre A et B. Glisser un objet le déplace tout de suite **seulement si le doigt est posé exactement dessus** (2,5 mm d'un point, 1,5 mm d'un trait ; réglable : 2 / 2,5 / 3 mm) ; un objet touché d'abord se glisse comme en A ; ailleurs, la feuille glisse. Hypothèse : presque aussi rapide que B, presque aussi sûr que A sur la figure chargée.
- **À faire pour comparer** : refaire les 8 défis en **C**, puis la figure chargée (défi 8) encore une fois en A et en B (l'ordre compte : l'idéal serait C d'abord, mais tu connais déjà les défis).
- **Test** : `tests/labo.js` fait maintenant les 3 façons, et vérifie : angle à 2 mm du sommet (croix) et à 3,5 mm dans le coin A du triangle ; textes sans chevauchement (4 angles de la croix, 3 du triangle, 6 sommets de ta figure, aussi dézoomée) ; côté = triangle entier, « Ce côté seul », sommet qui déforme ; 2 doigts partis d'un trait pas choisi = zoom ; façon C : 5 glissés partis à 3,6 mm des points = la feuille, un glissé exactement sur G = G bouge (compté « point glissé »).
- Le test attrape vraiment les bugs : remis exprès « 2 doigts sur un trait pas choisi le tournent » et « pas d'angle à moins de 3,2 mm du sommet » : 6 échecs (dont « 1 objet bougé » au défi 8 en façon A : ce qui t'est sans doute arrivé) ; enlevés, tout passe.

## 12. 2e essai (9 décembre, nuit) : la façon C, seulement le défi 8
- **Pourquoi un seul défi** : en changeant de façon, le labo reprenait le défi en cours (le 8), pas le défi 1. Corrigé : changer de façon (ou « Faire en façon … ») ouvre le **1er défi pas encore fait** dans cette façon. Le test le vérifie (bug remis exprès : 2 échecs).
- **Le chiffre** (défi 8, ta figure chargée) :

| | Façon A | Façon B | Façon C |
|---|---|---|---|
| Défi 8 | 33 touchers, 57 s, 2 bougés | 24 touchers, 18 s, 7 bougés | 18 touchers, 17 s, **7 bougés** (6 points glissés, 1 trait glissé) |

- **Ce que j'en lis (avec prudence : un seul essai, C fait en dernier)** :
  - C est aussi rapide que B, mais n'a pas bougé moins d'objets : mon hypothèse (« presque aussi sûr que A ») ne tient pas sur ce chiffre.
  - 6 points glissés : le doigt est tombé 6 fois à moins de 2,5 mm d'une croix. Sur ta figure, les points E, F, G, H sont serrés : pour faire glisser la feuille, on pose naturellement le doigt **sur le dessin**.
  - Question ouverte (seul toi as la réponse) : tu partais exprès des points (comme la consigne de A le demandait), ou tu visais le vide ?
  - Piste suivante, si la réponse est « je visais le vide » : un objet ne se glisse qu'après un **court appui** (environ 0,2 s, comme les icônes d'une tablette) ; un glissé rapide = toujours la feuille. À mesurer avant de l'adopter.
- Aussi corrigé : « 6 point glissé » → « 6 points glissés ».

## 13. 3e essai (9 décembre, nuit) : C complète, tes réponses, la façon D
- **Tes résultats** (1024 × 489, autre navigateur) : C, les 8 défis faits (défi 8 : 21 touchers, 18 s, 9 bougés). A : défi 7 seulement (7 touchers, 5 s).
- **À ne pas lire comme une erreur** : au défi 8, tu visais **exprès** tantôt un point, tantôt le vide, « pour voir ce qui bougeait vraiment ». Les 9 « bougés » de C mélangent les deux : ce chiffre ne dit rien sur les gestes ratés. Il dit seulement que C fait ce qu'elle annonce (sur le point = il bouge).
- « 8 point glissé » sur ta capture : ce navigateur avait encore la version d'avant la correction du pluriel (il se met à jour à sa prochaine ouverture avec internet).
- **Ta décision** : les 2 comportements sont acceptables (« la feuille défile, aucun point ne bouge si je le touche par accident » = A ; « la feuille défile, et un point bouge si je le touche et le déplace » = B / C), le court appui aussi peut-être. **Donc ce sera un réglage**, pas un choix imposé. Mon rôle : choisir le réglage **de départ** (celui qu'un collègue qui n'ouvre jamais les réglages aura) et le mesurer.
- **Façon D ajoutée (le court appui)** : le doigt reste posé un instant sur un objet (0,25 s ; 0,15 / 0,25 / 0,4 s dans les réglages du labo) → l'objet s'entoure (et la tablette vibre un peu si elle sait) → il se glisse. Un glissé tout de suite = la feuille, même parti d'un point. Un objet touché d'abord se glisse comme en A. Le doigt qui bouge de plus de 1,2 mm pendant l'appui l'annule (sinon un glissé lent comptait comme un appui : bug trouvé par le test).
  - Pourquoi 0,25 s : plus court que l'« appui long » des tablettes (0,5 s par défaut sur iPad, `UILongPressGestureRecognizer` ; 0,4 à 0,5 s sur Android, `ViewConfiguration`), qui ouvre des menus : on ne veut pas qu'il ressemble à un menu. À régler d'après ton essai.
  - Ce que D promet : la feuille ne bouge jamais un point par accident (comme A), et on n'a pas besoin de toucher avant de glisser (presque comme B). Ce qu'elle coûte : un temps d'attente à chaque objet, et il faut le découvrir (la consigne le dit, le rond qui apparaît le montre).
- **Test** : façon D dans la boucle (414 / 320 / 1024 / 1920) : glisser P tout de suite = la feuille ; appui = P entouré, lâché = le rond s'en va ; appui trop court (0,12 s) puis glissé = la feuille ; défi 8 : 5 glissés rapides partis des points E, F, G, H, A = la feuille, rien n'a bougé ; appui puis glissé sur G = G bouge. Bug remis exprès (D qui prend l'objet sans appui) : 5 échecs.
- **Les réglages prévus pour le Tableau** (« Réglages » → « Les gestes », pour l'adulte ; chaque réglage dit ce qu'il change avec une phrase et un petit dessin animé) :
  1. **Glisser un point ou un trait** : « Le toucher d'abord » (A) / « Tout de suite » (B) / « Exactement dessus » (C) / « Après un court appui » (D). Départ : choisi après ton essai de D (mon pari : D ou A, les 2 qui ne bougent rien par accident).
  2. **Taille de prise** (le doigt prend un objet à … mm) et **distance d'accroche** (un point s'accroche à une droite à … mm) : déjà dans le labo (4 mm).
  3. **Durée de l'appui** (façon D) : 0,15 / 0,25 / 0,4 s.
  4. **2 doigts sur l'objet choisi** : le tourner / toujours zoomer.
  5. **Taille des lettres et des mesures** : normale / grande (une vue de près sur la tablette du collège, un TNI vu du fond de la classe).
  6. **La voix** : lire ce qu'on touche (« angle A, 35 degrés ») oui / non.
  7. **Vibration** quand un objet est pris ou accroché : oui / non (les tablettes qui ne savent pas l'ignorent ; l'iPad ne vibre pas).
  8. **Le stylet écrit, le doigt déplace** : déjà dans la Trousse (`INKP`), à reprendre ici tel quel.
  - Règle pour ces réglages : chacun a un bouton « Essayer » sur une petite figure (on sent la différence avant de choisir), un « Remettre comme au départ », et rien n'est perdu en changeant (règle n° 2 : l'adulte ne doit jamais croire qu'il a « cassé » quelque chose). Gardés sur l'appareil, sans donnée d'élève.
- **Ce que je te demande** : refaire les défis en **D** (« Faire en façon D » ou le bouton D en haut), en visant cette fois **comme en vrai** (le vide pour la feuille, un point quand tu veux le bouger). Puis me dire si l'appui te paraît trop long, trop court, ou naturel.

## Sources
- TI-Nspire, « Creating Points and Lines » : https://education.ti.com/html/eguides/nspire/EG_Nspire/EN/content/m_graphs/gra_creating_points_and_lines.HTML
- GeoGebra, outil Droite : https://geogebra.github.io/docs/manual/en/tools/Line
- Desmos, « Getting Started: Desmos Geometry » : https://help.desmos.com/hc/en-us/articles/15316366009997
- Microsoft, guide du toucher : https://learn.microsoft.com/en-us/windows/apps/design/input/touch-developer-guide
- Anthony, Brown et coll., ITS 2012 (DOI 10.1145/2396636.2396671) ; suite : Woodward et coll., CHI 2016 : https://init.cise.ufl.edu/wp-content/uploads/sites/378/2017/05/Woodward-et-al-CHI2016_0.pdf
- sketchometry : essai du 9 décembre (`diagnostic.md`, 11.7).
- Appui long des systèmes : Apple, `UILongPressGestureRecognizer.minimumPressDuration` (0,5 s par défaut) : https://developer.apple.com/documentation/uikit/uilongpressgesturerecognizer/minimumpressduration ; Android, `ViewConfiguration.getLongPressTimeout` : https://developer.android.com/reference/android/view/ViewConfiguration
- Placement des textes : Christensen, Marks et Shieber, « An empirical study of algorithms for point-feature label placement », ACM Transactions on Graphics, 1995 (déjà la méthode de `labPlace` dans l'appli).
