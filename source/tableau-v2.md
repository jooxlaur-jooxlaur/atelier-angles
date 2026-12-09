# Le Tableau vivant — le plan avant de dessiner (9 décembre 2026, soir)

Demande de l'utilisateur : un tableau qu'on « rend vivant et interactif » pour **expliquer** une notion (comme au tableau à craie, mais la figure bouge) et pour **l'exercice du livre** ; « tout doit être vraiment simple et enfantin » ; une version **essentielle** et une version **complète** (tous les gestes, comme sketchometry) ; un **tutoriel guidé** pour chaque fonction ; un design soigné, « mieux que sketchometry » ; **wireframes d'abord**, puis le style petit à petit ; « ne fonce jamais tête baissée ».
Ce fichier est le plan. Le pourquoi des choix précédents : `diagnostic.md` section 11.

## 1. Pour qui, pour quoi
- **L'adulte** (AESH, prof) avec un élève, sur **tablette** ; un prof peut aussi s'en servir **projeté au mur** (VPI). L'élève s'en sert parfois lui-même pour s'expliquer une notion.
- **2 usages sur la même feuille** :
  1. **Expliquer** : poser des droites, des points, montrer ou cacher des angles, bouger, comparer. Aucune étape imposée.
  2. **L'exercice du livre** : la figure (photo), l'énoncé (On sait / On cherche), chercher (le guide). C'est l'usage 1 plus un fil de 3 temps (`diagnostic.md` 11.3).
- Pas de nom d'élève (décision du 9 décembre au soir).

## 2. Décisions de l'utilisateur (9 décembre)
- Tablette d'abord ; utilisable aussi au mur. Mêmes outils, même ordre ; la place s'adapte.
- Un point lâché sur un trait **s'accroche tout seul** (l'utilisateur décide en lâchant ou non) ; il peut s'en décrocher. Les traits tracés par lui : droite, demi-droite, segment, dans les 2 sens.
- **Toucher l'intérieur d'un angle** = il apparaît avec sa mesure ; toucher encore = il part.
- Capture d'une zone : **copie vivante ou image figée**, au choix.
- **Des pages, chacune grande comme une feuille infinie** ; surtout : ne jamais être limité, ne jamais avoir une figure à moitié hors du cadre.
- **Tourner les figures créées** (pas seulement un trait) : une figure entière se déplace et se tourne.
- Deux versions : **essentielle** et **complète**, réglables dans le Tableau et dans les Réglages.
- Un **tutoriel guidé** par fonction.
- Garder seulement quelques idées de sketchometry dans la version essentielle ; tous ses gestes dans la version complète.

## 3. Principes (d'où ils viennent)
1. **Reconnaître plutôt que se souvenir** (Nielsen) : dans la version essentielle, tout ce qu'on peut faire se voit (un bouton, une bulle) ; aucun geste caché obligatoire. Les gestes à main levée sont un **raccourci** de la version complète, jamais le seul chemin.
2. **Pas de mode caché** (NN/g, Raskin) : un même toucher fait la même chose ; quand un outil change ce que fait le doigt, il le dit **à côté du doigt** et se ferme tout seul après usage.
3. **Toucher l'objet, puis agir** : la bulle d'actions s'ouvre **à côté** de l'objet touché (Material, SAP : 2 à 8 actions) ; la consigne aussi (contiguïté spatiale, Mayer).
4. **Rien ne se perd hors du cadre** : la feuille suit, et ce qui sort se signale au bord (section 7).
5. **Un geste raté se répare** : ↶ / ↷ toujours au même endroit ; ce qui est donné par le livre ne s'efface pas par erreur.
6. **Apparence** : une police, icônes dessinées d'un même trait (pas d'emoji), couleur qui veut dire quelque chose + forme + mot (jamais la couleur seule), 44 px au moins (60 au mur).

## 4. Deux versions
Nom à l'écran (à essayer) : **« L'essentiel »** et **« Tous les outils »**. Bascule : dans le Tableau (menu ⋯, interrupteur « Tous les outils ») et dans les Réglages. Gardée sur l'appareil. Passer de l'une à l'autre ne change **rien** à la figure.

| Fonction | L'essentiel (bouton ou bulle) | Tous les outils (en plus) | Geste (Tous les outils) |
|---|---|---|---|
| Déplacer la feuille, zoomer | 1 doigt dans le vide, 2 doigts | — | — |
| Point | bouton Point ; toucher la feuille | — | toucher long dans le vide |
| Point accroché / décroché | lâché sur un trait = accroché (le trait s'allume) ; bulle « Décrocher » | — | — |
| Croisement | automatique quand 2 traits se coupent sous le doigt | — | — |
| Trait (segment, droite, demi-droite) | bouton Trait ; bulle du trait : « Segment / Demi-droite / Droite » | — | trait à main levée (reconnu, montré pendant le geste) |
| Déplacer / tourner un trait | le prendre par le milieu ; 2 doigts = tourner | — | — |
| **Déplacer / tourner une figure entière** (demande du 9 décembre au soir) | toucher la figure (un de ses traits, longuement ou par la bulle « Toute la figure ») : elle est entourée ; la glisser = la déplacer ; 2 doigts ou la poignée ↻ = la tourner (autour de son milieu) ; ce qui est accroché suit, les mesures restent justes | lasso autour de plusieurs figures | 2 doigts sur la figure |
| Accrocher un trait à un point | lâché sur un point = il passe par lui | — | — |
| Perpendiculaire, parallèle | bulle du trait : « Perpendiculaire par… », « Parallèle par… » | — | L à travers le trait ; Z |
| Montrer / cacher un angle | toucher dans son ouverture | — | — |
| Toutes les mesures | bouton « Mesures » | — | — |
| Angle donné, « ? » à trouver | bulle de l'angle : clavier « 35 », « ? » | nom â, b̂ | — |
| Réponse de l'élève | bulle de l'angle : « Ma réponse » (section 6) | — | — |
| Renommer, effacer | bulle de l'objet | — | gommer en frottant |
| Stylo, surligneur, gomme | bouton Stylo (3 couleurs) | couleurs, épaisseur | stylet = écrit tout seul (déjà) |
| Photo de l'exercice | bouton Photo (repérage des traits, lettres lues) | — | — |
| Pages | « + Page » et flèches | bande des pages (glisser pour ranger) | — |
| Capture d'une zone | — | lasso : « Copie vivante », « Image », « Vers une nouvelle page » | — |
| Instruments | — | rapporteur, règle, équerre, compas (Trousse) | — |
| Bissectrice, milieu, médiatrice | — | bulle de l'angle / du segment | gestes sketchometry |
| Triangle, quadrilatère, polygone | — | bouton Formes | tracé à main levée |
| Cercle | — | bouton Cercle | rond à main levée |
| Symétries, copier un objet | — | bulle de l'objet | — |
| Texte | — | bouton Texte | — |
| Longueurs | — | bulle du segment : « Sa longueur » | — |

La version essentielle tient en **6 boutons** : Point, Trait, Mesures, Stylo, Photo, Plus (⋯). La version complète ajoute une 2e rangée qui se déplie (Formes, Cercle, Instruments, Capture, Texte), jamais plus de 8 à la fois.

## 5. Le modèle des gestes (à trancher dans le labo, section 10)
- **1 doigt dans le vide** = la feuille glisse ; **2 doigts** = zoom.
- **Toucher un objet** = il est choisi (rond pâle), sa bulle s'ouvre à côté.
- **Le conflit vu dans sketchometry** (partir d'un point pour tracer l'a déplacé) : 2 façons à comparer.
  - A. Partir d'un point = tracer un trait ; un point se déplace par sa bulle (« choisir puis glisser », comme aujourd'hui).
  - B. Partir d'un point = le déplacer ; on trace avec le bouton Trait (outil qui se ferme tout seul après un trait).
- **Un trait pris par le milieu** = déplacé ; 2 doigts sur lui = tourné ; lâché sur un point = il passe par lui.
- **Un point lâché sur un trait** = accroché ; ses angles se partagent ; il glisse sur le trait.
- **Toucher dans l'ouverture d'un angle** = montré / caché.

## 6. Les angles : 4 états (question de l'utilisateur : distinguer la réponse de l'élève des données ?)
**Oui, il faut les distinguer** : c'est exactement « On sait que » (les données) contre « Donc » (ce que l'élève trouve). Si l'élève s'est trompé, il efface **seulement ses réponses**, jamais les données (point absolu n° 2 : on répare sans tout perdre).
| État | Ce qu'on voit | Effacer |
|---|---|---|
| **Donné** (livre ou adulte) | mesure orange, pleine, petit livre dessiné à côté au toucher | protégé : seulement par l'adulte, dans la bulle |
| **À trouver** | « ? » rose | — |
| **Ma réponse** (l'élève l'a écrite, pas encore vérifiée) | mesure dans **sa** couleur (graphite), soulignée d'un trait de crayon : « c'est moi qui l'ai trouvée » | **une par une, celles qu'il choisit** : toucher sa réponse → « Effacer cette réponse » dans la bulle (décision de l'utilisateur, 9 décembre : « juste les réponses qu'il souhaite effacer ») ; pas de bouton qui efface tout |
| **Vérifiée** | la même, avec une coche et le mot « juste » ; ou « pas encore juste » + pourquoi (le calcul refait, jamais rouge) | — |
- La vérification n'est **jamais automatique** : bouton « Vérifier » dans la bulle (l'élève décide quand). Elle compare au calcul fait à partir des données (`fxSolve`), pas à la mesure lue (la mesure n'est pas une preuve) ; sans données, elle compare à la figure et le dit (« d'après la figure »).
- Effacer une réponse ne touche ni aux données, ni aux autres réponses ; « Annuler » la remet. Une réponse vérifiée « pas encore juste » propose elle-même « Effacer cette réponse » à côté de son pourquoi (on répare là où on regarde).
- Dans l'usage « expliquer », la même chose sert à l'adulte qui écrit une mesure pour l'exemple : elle est « donnée ».

## 7. Pages, place, jamais à moitié hors du cadre
- **Chaque page est une feuille infinie** ; « + Page » en ajoute une ; on passe de l'une à l'autre par des flèches (essentiel) ou la bande des pages (complet).
- **Rien ne sort sans le dire** : un objet hors de la vue est signalé au bord le plus proche par une flèche et un nombre (« → 2 ») ; la toucher y amène. **⌂** (« tout voir ») cadre toute la page en gardant 44 px de marge.
- **Pendant un geste près du bord**, la feuille glisse doucement pour suivre le doigt (comme quand on fait glisser un fichier au bord d'une fenêtre).
- **Une figure qui grandit** (on ajoute un trait) ne recadre jamais tout seul la vue pendant qu'on travaille (rien ne saute) ; la flèche du bord suffit.
- La capture « Vers une nouvelle page » crée la page et y pose la copie au milieu.

## 8. La barre aimantée (démonstration : `maquette/barre.html`)
- Une poignée (⠿ dessinée) au bout de la barre. On la tire : la barre suit le doigt, les 3 bords possibles s'éclairent (gauche, droite, bas) ; lâchée, elle se colle au **plus proche**. Sur un côté elle est verticale ; en bas, horizontale.
- La feuille se recentre dans la place qui reste ; la place est gardée sur l'appareil.
- **Pas en haut** : sur la tablette c'est loin du pouce, au mur c'est hors de portée.
- **Seule la poignée** déplace la barre (sinon on la déplace en voulant toucher un outil : dyspraxie).
- Par défaut : en bas sur tablette et téléphone ; sur un grand écran couché (mur), à droite.
- **Retour de l'utilisateur sur la 1re démonstration (9 décembre)** : « Tire la barre : mais quelle barre ??? », la consigne était en haut et la barre en bas ; les outils s'allumaient en bleu mais ne faisaient rien. **Mes 2 erreurs** : (1) j'ai écrit le principe de contiguïté (section 3 : l'aide à côté de ce dont elle parle) et je ne l'ai pas appliqué à ma propre consigne ; (2) des boutons qui réagissent sans rien faire = « je ne sais pas m'en servir » (point absolu n° 2). Corrigé dans la démonstration :
  - la consigne est une **bulle collée à la languette**, avec une pointe vers elle, qui nomme « la **barre d'outils** » et « sa **languette** ⠿ » ; un doigt dessiné montre le geste 3 fois (rien si l'appareil demande moins de mouvement) ;
  - la carte du haut n'est plus une consigne : c'est le **titre de l'essai** (« Essai : la place de la barre d'outils. Les outils marcheront à l'étape suivante. ») ;
  - toucher un outil : il **ne s'allume pas** ; une bulle **à côté de lui** dit « Trait marchera à l'étape suivante. Ici, on essaie seulement de déplacer la barre. » ;
  - après le déplacement : « C'est fait : la barre d'outils est à gauche. », à côté de la languette, puis la bulle s'en va.
  - **Règle pour la suite (wireframes, tutoriels, Tableau)** : une consigne est toujours **à côté** de ce qu'elle fait toucher (pointe vers lui, mesuré par le test : 30 px au plus) ; un bouton qu'on montre et qui ne marche pas encore le dit au toucher, sans s'allumer. `tests/barre.js` le vérifie (les 2 défauts remis exprès : 26 échecs).

## 9. Les tutoriels : des **visites guidées interactives**
Nom vérifié : un *product tour* montre (on regarde, on clique « Suivant ») ; une **visite guidée interactive** (*interactive walkthrough*) **fait faire** : chaque étape attend le vrai geste. Les bulles qui pointent un bouton s'appellent des *coach marks*. Les tutoriels qu'on impose au démarrage sont **souvent sautés**, et ceux qui sont **dans le contexte** sont lus (NN/g ; une étude de cas Livefront : 6 sur 8 les lisent une fois placés au bon endroit).
- **Un tutoriel par fonction**, ouvert par un « ? » à côté de l'outil, ou par la liste « Apprendre » (⋯). **Jamais tout seul** ; le « ? » brille une fois à la 1re utilisation (comme la Trousse aujourd'hui, `trTuto`).
- **3 étapes au plus, une phrase courte chacune, et le vrai geste** : « Pose ton doigt sur la droite, au milieu. » → l'appli attend ce geste → « Glisse. » → « Bravo. » Une main dessinée montre le geste (animation de 1 s, arrêtée si l'appareil demande moins de mouvement).
- Sur une **petite figure d'essai** posée à côté (jamais sur la figure de l'adulte) ; « Fermer » toujours visible ; rien n'est gardé de l'essai.
- Chaque nouvelle fonction arrive **avec** son tutoriel (règle déjà écrite dans `CLAUDE.md`).

## 10. L'ordre de travail (chaque étape est vue par l'utilisateur avant la suivante)
1. **Ce plan** (fait) et la **démonstration de la barre aimantée** (`maquette/barre.html`, à essayer sur la tablette).
2. **Labo des gestes** (plan et construction : `source/labo-gestes.md` ; construit le 9 décembre au soir : `proto/labo.html`, en SVG simple, la raison est écrite là ; 1er essai de l'utilisateur le soir même : B 2 fois plus rapide, mais 7 objets bougés sans le vouloir sur la figure chargée contre 2 en A ; corrigé (textes, angle dans les coins, côté = figure entière) et ajout d'une façon C à essayer, `labo-gestes.md` section 11 ; 3e essai : l'utilisateur juge A et B acceptables, **le geste sera un réglage** du Tableau, façon D (court appui) ajoutée, liste des réglages prévus : section 13) : choisir le réglage de départ parmi A / B / C / D (section 5), l'accrochage, montrer / cacher un angle, la droite prise par le milieu. Mesure : gestes ratés sur 10 figures, touchers pour chaque tâche.
3. **Wireframes** (gris, sans style) de **tous** les écrans, des 2 versions : feuille vide, une figure, bulle d'un point / d'un trait / d'un angle, 4 états d'angle, pages, capture, photo, exercice du livre (3 temps), tutoriel, tablette / téléphone / mur. Test : `budget.js` (5 à 6 choses à toucher pour l'essentiel), rien sous un doigt, rien hors du cadre.
4. L'utilisateur juge les wireframes ; on corrige.
5. **Le style**, petit à petit (police à trancher : Andika de la maquette ou Lexend des applis), écran par écran, sur les wireframes validés.
6. **Construit** dans le Tableau, par tranches testées (les tests `e1` à `e4`, `guide`, `banc-livre` rejoués à chaque tranche), chaque fonction avec son tutoriel.

## 11. Les chemins (à tenir pour chaque fonction)
- **Bouger** la figure : les points accrochés glissent sur leur trait, les angles montrés suivent, les réponses de l'élève restent attachées à leur angle (clé de l'angle qui suit ses côtés, déjà en place).
- **Enlever** un trait : les points accrochés redeviennent libres là où ils sont (déjà en place : `was`).
- **Annuler** : tout geste s'annule en un toucher, y compris accrocher, montrer un angle, changer de version.
- **Se tromper** de geste : rien d'irréparable ; le tutoriel est à un « ? ».
- **Recharger, mettre la tablette en veille** : pages, figure, réponses de l'élève et place de la barre reviennent.
- **Changer d'appareil** (tablette → mur) : même figure (fichier ou lien), barre à la place par défaut du nouvel écran.
- **Stylet du VPI qui se dit « souris »** : tout marche sans 2 doigts (tourner a aussi une poignée ↻ dans la bulle du trait).

## 12. Ce que je ne fais pas
- Recopier le code ou les dessins de sketchometry (gratuit, mais pas libre) : on reprend des idées, pas du code.
- Ajouter une bibliothèque qui n'est pas indispensable (JSXGraph reste le moteur).
- Coder un écran avant que son wireframe soit vu.

## Sources
- sketchometry : [dépliant des gestes (fr)](https://sketchometry.org/media/pdf/gestures/gestures-fr.pdf), [l'appli](https://start.sketchometry.org), essayée le 9 décembre.
- Visite guidée interactive / visite produit : [Userpilot](https://userpilot.com/blog/interactive-walkthrough-vs-product-tour), [Navattic](https://www.navattic.com/blog/product-walkthroughs-vs-interactive-product-tours) (éditeurs de ces outils : à lire comme du vocabulaire, pas comme une preuve).
- Tutoriels sur mobile, souvent sautés : [NN/g, mobile tutorials](https://www.nngroup.com/articles/mobile-tutorials/) ; coach marks placés dans le contexte : [Livefront](https://medium.com/livefront/put-me-in-coach-marks-8146c61ca875).
- Modes : [NN/g](https://nngroup.com/articles/modes/), [Raskin](https://www.raskincenter.org/ideas/modes-are-harmful/). Actions à côté de l'objet : [Material](https://m2.material.io/design/interaction/selection), [SAP](https://www.sap.com/design-system/dna-design/components/context-toolbar/guidelines). Contiguïté : [Mayer](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf).
- VPI Epson, capture d'une zone en image : [guide Epson](https://files.support.epson.com/docid/cpd4/cpd40468/source/interactive/reference/pen_annotation_tools_bl575wi_595wi_table.html).
