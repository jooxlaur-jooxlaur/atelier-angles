# Journal du travail autonome (nuit du 9 au 10 décembre 2026)

Décision de l'utilisateur (9 décembre, nuit) : « enchaîne sans attendre mon avis » (wireframes → style → construction du nouveau Tableau).
Ses conditions : vérifier après chaque création (oubli, erreur, incohérence) ; ne jamais foncer tête baissée ; tester de mon côté et choisir le plus cohérent.

Ce qui ne bouge pas : les 2 points absolus (aucune étape manquante ; jamais se sentir nul), rien de l'élève ni du prof dans le dépôt, pas de nouvel artifact, fichiers générés jamais modifiés à la main.

Le geste du labo n'est pas encore tranché (essai de D pas fait) : le Tableau garde les 4 façons en réglage, départ provisoire A (rien ne bouge par accident) jusqu'à l'essai.

Précision de l'utilisateur (même soir) : « Tu peux bien sûr modifier directement les applications. » → les wireframes ne sont plus un passage obligé : je construis dans le Tableau (`proto/`) et l'appli, par tranches testées ; un croquis seulement quand un écran est vraiment nouveau.

## Tours
(une entrée par tour : ce qui est fait, vérifié comment, ce qui reste, ce que l'utilisateur doit regarder sur sa tablette)

### Tour 1 (nuit du 9 au 10) : P2 bis, ce qui ne se voit pas
- **Guide du livre gardé au rechargement** (une tablette en veille recharge souvent la page) : « Reprendre à l'étape N » revient, sur la même étape, seulement si la figure est la même. Quitter / Terminer / « Plus tard » l'oublient ; figure changée, sauvegarde abîmée ou de plus de 7 jours : rien.
  - Erreur trouvée par le test : ma 1re « signature » de figure était en pixels de l'écran (elle change avec la vue) → jamais de reprise. Prise sur la figure elle-même.
  - Test `tests/guide-garde.js` (414, 320) ; bug remis (pas de restauration) : attrapé.
- **« Texte plus grand » de l'appli passe dans le Tableau** (lettres, mesures, consigne), en direct et au rechargement ; les boîtes de placement grandissent avec (aucun chevauchement : tout le détecteur `proto.js` repassé en grand, 170 vérifications).
  - Constat trouvé : en grand, téléphone couché, la consigne faisait 4 lignes et mangeait la figure → plus large, 2 lignes.
  - Bug remis (pas de suivi en direct) : attrapé.
- Tests voisins rejoués : guide, livre, banc du livre, navigation, prep1 : OK.
- Reste de P2 bis : noms de droites (d) compris par le guide (tour suivant).

### Tour 2 : noms de droites (d), (d'), (∆)
- **Pourquoi** (top 1) : beaucoup d'exercices du livre disent « (d) et (d') sont parallèles » sans lettre aux bouts des droites ; le guide refusait (« un point utile n'a pas de lettre »).
- **Fait** : Renommer → toucher une droite → (d), (d'), (d''), (d1)… (∆) en boutons ; nom écrit à côté de sa droite ; échange si pris ; « Sans nom » ; « On sait : (d) // (d') » ; le guide l'utilise.
- **Vérifié** : `tests/e5.js` 30/30 (414, 320, au doigt : nommer, échanger, Sans nom, Annuler, rechargement, effacer, toucher un point, figure plus petite) ; bug remis (résumé qui ignore le nom) : attrapé. Banc du livre : 7e exercice « (d) // (d'), sécante (∆), â, b̂ » de bout en bout, rédaction « (d) // (d'). / b̂ et â sont alternes-internes. / b̂ = â = 64°. ».
- Défauts trouvés en regardant les captures : « ou tape-la : » restait affiché pour une droite (rien à taper) → caché.
- **Constat pour plus tard (rédaction, pas de ce tour)** : partout, la mesure donnée n'est pas dans « On sait que » mais dans « Donc » (« (AB) // (CD). … Donc ^CJE^ = ^BIF^ = 62°. »). Le prof écrit « On sait que â = 64° et (d) // (d'). » (CLAUDE.md, corrections du 7 décembre). À regarder avec `tests/lot4.js` avant de toucher `fxText`.

### Tour 3 : plan des tranches + T1 « arriver et être aidé au bon moment »
- Plan de construction écrit : `tableau-v2.md` section 10 bis (T1 à T10, chacune testée et publiée).
- **T1** :
  - 1er lancement = feuille vide + carte de départ (photo, galerie, dessiner), plus jamais la figure d'exemple de quelqu'un d'autre ; tant que la carte est là, c'est la seule consigne (celle du bas attend).
  - « Aide-moi à trouver » n'apparaît que quand un « ? » existe (avant, il était là et refusait : « je n'ai pas su faire ») ; avant, le résumé dit « On cherche : Montrer l'angle cherché » (outil Angle pris, la consigne dit : 3 fois, « ? » rose).
  - « 45° » → « Mesures » (un mot, pas un nombre qu'on prend pour une mesure de la figure) ; son message rappelle que mesurer n'est pas une preuve.
  - ⋯ : plus de texte de développeur ; « Ta figure (E, F…) » → « Exemple : la figure E, F, G, H ».
- Constat trouvé sur la capture : 2 consignes à la fois au départ (la carte + « Touche un point… ») → corrigé.
- **Vérifié** : proto.js 171 OK (414, 320, 896 couché ; nouvelle section 0 = 1er lancement), `BIG=1` OK, e1 à e5 OK, guide, guide-garde, livre, banc-livre, nav OK. Bug remis (bouton du guide montré sans « ? ») : `guide.js` attrape (4 échecs).
- Faux échec trouvé à 896 px : le « point vide » du test tombait sur la 🔍 (le bouton « Mesures », plus large, l'a poussée). Le test cherche maintenant un point sans 🔍 ni bouton dessous. Pas un bug de l'appli.
- Captures 320 et 414 regardées : au départ, une seule consigne, un seul bouton principal (« Prendre la photo »).
- **T1 fait, publié.**

### Tour 4 : T2 « toucher, puis agir » (la bulle à côté de l'objet)
- **Pourquoi** (top 1, H2) : pour nommer une droite, tracer une perpendiculaire, dire « parallèles (le livre) » ou effacer, il fallait passer par « Plus » puis un outil qui restait allumé (mode caché : le toucher d'après faisait encore une perpendiculaire). On agit maintenant **là où on regarde**.
- **Fait** (outil Bouger) :
  - toucher un point : bulle **Lettre · Décrocher** (s'il est posé sur un trait) **· Effacer** ;
  - toucher un trait : bulle **Nom · Prolonger** (segment ou demi-droite) **· Perpendiculaire · Parallèle · Effacer** ;
  - icône dessinée + mot (même trait que la barre du bas), boutons de 52 × 54 px ;
  - « Perpendiculaire » / « Parallèle » : la consigne dit quoi toucher, puis **l'outil revient tout seul à Bouger** ; Annuler à ce moment-là annule seulement ce choix (rien n'était tracé) ;
  - la bulle se place là où elle cache le moins (un point ou sa lettre compte beaucoup, le trait choisi aussi, puis les mesures), jamais sur l'objet ; elle suit la feuille, se cache pendant un glissé, se range quand un menu, une fenêtre ou un autre outil s'ouvre ;
  - changer d'outil oublie le point choisi (avant : en revenant à Bouger, toucher ce point le dé-choisissait).
- **Mesuré** : perpendiculaire par un point 4 → 3 touchers ; « parallèles (le livre) » 4 → 3 ; effacer un trait 4 → 2 (avant, il fallait aussi revenir à Bouger) ; 0 erreur de mode (le toucher d'après choisit, il ne trace plus).
- **Vérifié** : `tests/e6.js` 57/57 (414 et 320, au doigt) ; bug remis (l'outil ne revient plus à Bouger) : 4 échecs. Batterie complète rejouée.
- **Défauts trouvés en regardant les captures** (et corrigés) : à 320 px la bulle du trait faisait 3 rangées et cachait B et le bas du triangle → icônes + petits mots ; à 414 px elle cachait C → les points et lettres comptent 30 fois plus qu'une mesure et elle peut s'écarter (≈ 100 px au plus) ; le menu ⋯ s'ouvrait **sous** la bulle (e2b l'a attrapé) → la bulle passe sous les menus et se range quand l'un d'eux s'ouvre.
- **Pas fait, et pourquoi** : « Plus » garde ses 4 outils (c'est la version « Tous les outils » de la section 4, T9) ; toucher l'ouverture d'un angle n'ouvre pas sa bulle (près d'un sommet, tout toucher est dans un angle : la fenêtre s'ouvrirait sans le vouloir) : l'angle garde sa fenêtre au toucher de sa mesure, et l'outil Angle.
- **Défaut grave trouvé en route (pas lié à la bulle)** : `BIG=1 proto.js` plantait 2 fois sur 3 après un rechargement. Mesuré : avant le rechargement la figure était gardée (777 caractères), après, une feuille vide (35). Cause : le navigateur écrit le stockage local en différé ; une page rechargée dans la seconde lit encore « rien », part sur une feuille vide **et l'enregistre par-dessus la figure**. Corrigé : au démarrage, le Tableau n'écrit rien tant que personne n'a rien changé (`booted`). Test : `e6.js` (ouvert sans figure : rien d'écrit ; après un geste : gardée) ; bug remis : 3 échecs. Le test du rechargement attend 1,2 s, comme une vraie personne.
  - Suite de l'enquête : même avec cette correction, `BIG=1` en `file://` perdait encore la figure 1 fois sur 4 (après rechargement, le stockage ne contenait plus la figure, alors que rien dans le code ne l'efface). Servi en http comme le vrai site : 6 sur 6 justes, puis `BIG=1 proto.js` 2 fois de suite sans échec. C'est un défaut de Chromium avec les pages `file://`. `proto.js` accepte `URL=http://…` ; le passage « textes agrandis » se lance ainsi.

### Tour 5 : la rédaction comme le prof : la mesure connue dans « On sait que »
- **Pourquoi d'abord** (avant T3, les gestes) : le top 1 dit « réponse **justifiée** » ; le constat du tour 2 touchait chaque rédaction du guide. Les modèles de Préparer (faits sur les corrections du prof) écrivaient déjà « (d) // (d') et ^AEF^ = 64°. » ; le guide et l'exercice sur la figure écrivaient « (d) // (d'). » et la mesure n'arrivait que dans « Donc ». Incohérence entre 2 endroits de la même appli.
- **Fait** (`fxText`, toutes les relations) : « On sait que » donne les mesures connues : « (AB) et (CD) se coupent en O, et ^AOC^ = 40°. », « Dans le triangle RST, ^SRT^ = 59° et ^RST^ = 43°. », « ^AOB^ = 180° car O ∈ (AB), et ^a^ = 55°. », « ^XOY^ = 90° et ^MOX^ = 28°. », bissectrice, angles collés. Code mort enlevé (`adjS`).
- **Vérifié** : `lot4.js` refait 585 rédactions et exige une mesure dans « On sait que » ; bug remis (parallèles sans la mesure) : attrapé. `banc-livre.js` : les 7 exercices du livre l'exigent aussi. Les 30 tests de l'appli passent. Capture 320 de la rédaction à ranger regardée.
- Artifact claude.ai : pas trouvé depuis ce compte (il appartient au compte qui l'a créé) : pas republié. Le site des tablettes (GitHub Pages) est à jour.

### Tour 6 : T4 « les 3 temps » (1 Figure · 2 Énoncé · 3 Chercher)
- **Pourquoi** (top 1, H1) : dans l'appli, rien ne disait à l'adulte comment entrer **ce que dit le livre** (après la photo, les mesures du livre ne sont pas lues : il faut les dire). Les outils pour le faire existaient (outil Angle, fenêtre de la mesure, Parallèle « le livre le dit »), mais cachés derrière 3 ou 4 gestes qu'il fallait connaître.
- **Fait** (dans l'appli seulement ; le Tableau seul garde son résumé) : un panneau en haut, 3 pastilles :
  - **1 Figure** : « Repasse la figure du livre : traits, points, lettres. » + « Figure finie » ;
  - **2 Énoncé** : « Une mesure » (toucher l'angle → le clavier de l'appli → 35 → OK), « Parallèles » (toucher les 2 droites ; un point est refusé avec la raison), « L'angle cherché » (un toucher → « ? » rose) ;
  - **3 Chercher** : On sait / On cherche, et « Aide-moi à trouver » arrive.
  - Le temps se devine tout seul (pas de trait → 1 ; un « ? » → 3 ; sinon 2) ; toucher une pastille y va ; toucher celle en cours replie le panneau. Gardé au rechargement.
  - Chaque action prend l'outil le temps d'**un** geste, puis revient à Bouger ; Annuler à ce moment-là annule seulement le choix.
  - Pendant ce geste, le panneau se réduit aux 3 pastilles : la figure a la place, la consigne est en bas.
  - Le panneau grandit (une donnée de plus) et cache un point : la figure va dans la place qui reste.
  - La carte de départ (photo / dessiner) reste la seule consigne tant qu'elle est là.
- **Défauts trouvés en regardant les captures et le test** (corrigés) :
  - à 320 px, le panneau cachait H → la figure se recale sous le panneau ;
  - à 320 px, la consigne de l'outil faisait 4 lignes et cachait l'angle en G → consigne courte (« Touche l'angle que cherche le livre, près de son sommet. ») + panneau réduit pendant le geste ;
  - le panneau des 3 temps se posait sur la carte de départ → caché tant qu'elle est là ;
  - **vieux défaut** : un angle dont un côté n'a pas de lettre (droite du livre sans point) se disait « Angle ~3H » dans la consigne et la fenêtre de la mesure → « Angle en H » (`angSay`) ;
  - pastilles de 40 px → 44 px.
- **Vérifié** : `tests/e7.js` 44/44 (414 et 320, au doigt) ; bug remis (l'angle touché est colorié au lieu d'aller au choix) : attrapé. `guide.js` suit le nouveau chemin (« L'angle cherché » au lieu de « Montrer l'angle cherché »).
- **Attrapé par `guide.js` à 320 px, dans l'appli** (défaut réel) : « Aide-moi à trouver » arrive **sous le doigt** qui vient de toucher l'angle cherché ; le clic qui suit le toucher le déclenchait (le guide démarrait tout seul et refusait). Corrigé : le bouton ignore les clics pendant 400 ms après son arrivée (comme la fenêtre Renommer). Et la figure se recale aussi quand ce bouton ou une consigne plus longue arrive par-dessus un point (`sumFit` regarde le panneau, le bouton et la consigne). Le test touchait à 45 px du sommet d'un petit triangle (plus près d'un autre sommet) : il touche à 28 px.
  - 1er essai du garde-fou trop large : il bloquait aussi un toucher voulu juste après l'arrivée du bouton (figure rechargée, ouverte dans l'appli : `guide-garde.js` et `banc-livre.js` l'ont attrapé). Il ne joue plus que si le bouton arrive dans les 0,6 s après un toucher. `e7.js` le vérifie (clic fantôme ignoré, toucher d'après pris, arrivé sans toucher : tout de suite) ; garde-fou enlevé : 2 échecs.
- **Batterie** (sur la dernière version) : e1, e6, e7 (46), proto, proto en textes agrandis (http), guide, guide-garde, livre, banc-livre : tout OK. e2, e2b, e3, e4, e5, lettres, nav : OK sur la version d'avant le garde-fou (ils ne passent pas par le guide).
- **T4 fait, publié.**

### Tour 7 : T5 « les 4 états d'un angle » (donné, à trouver, ma réponse, vérifiée)
- **Pourquoi** (top 1 : « un jour seul ») : jusqu'ici l'élève ne pouvait répondre que dans la carte du guide. Sur la figure, il n'avait aucun moyen d'écrire **sa** réponse et de savoir si elle est juste, sans tout le pas à pas. Et le livre et l'élève écrivaient de la même couleur.
- **Fait** :
  - toucher le « ? » rose : la fenêtre dit « Angle en H : ta réponse » ; elle **ne montre pas** la mesure lue sur la figure (ce n'est pas une preuve), ni « ? », ni le nom ;
  - « Écrire » : la réponse s'écrit **au crayon** (gris graphite, trait ondulé dessous), l'angle reste à trouver ;
  - « Vérifier » (jamais tout seul) : l'appli **calcule** avec les données du livre (`livre.check`, `fxSolve`), pas avec la mesure lue ; le Tableau seul compare à la figure **et le dit** (« D'après la figure. Au contrôle, on le calcule. ») ;
  - juste : « 67° ✓ », trait plein vert, « ✓ Juste : 67°. Bravo, tu l'as trouvé. » ;
  - pas encore juste : pointillés orange (jamais rouge, jamais barré) ; le pourquoi d'après la réponse : trop grande / trop petite, « ta réponse et l'angle cherché font 180° (ou 90°) ensemble : l'angle d'à côté ? », « c'est une mesure donnée par le livre » ; 1er essai : piste, 2e : coup de pouce (« Aide-moi à trouver »), 3e : « Ce n'est pas grave, ça arrive » + la mesure ;
  - « Effacer ma réponse » : seulement elle (les données du livre ne bougent pas), Annuler la remet ; pas de bouton qui efface tout ;
  - l'adulte change une donnée du livre : la réponse reste, la coche s'en va (à revérifier) ; elle revient si la donnée revient ;
  - « On cherche : l'angle en H (ta réponse : 67° ✓) » ;
  - la réponse suit son angle (point posé sur un côté, Renommer, Effacer un point), et revient au rechargement ;
  - l'adulte qui veut donner la mesure du livre passe par « 2 Énoncé » → « Une mesure » (la fenêtre dit alors « la mesure du livre »).
- **Corrigé en route** : le message de l'appli quand aucun angle n'est « ? » disait encore « outil Angle, touche 3 fois » → « 2 Énoncé », puis « L'angle cherché » (T4) ; le chapeau â se dessinait sur toute mesure ayant un texte à elle (il se serait posé sur le « 6 » de « 67° ») → seulement sur un nom â.
- **Vérifié** : `tests/e8.js` 40/40 (414 et 320, au doigt) ; bug remis (la coche reste quand une donnée change) : 2 échecs. `guide.js` : l'appli calcule 72° = 180 − 43 − 65 ; une seule donnée : pas de verdict.
- **Changement pour l'adulte** (vu par `e2b.js`) : toucher le « ? » n'ouvre plus « Enlever » (c'est la fenêtre de l'élève). Pour enlever un « ? » : outil Angle (toucher l'angle le fait tourner : orange, bleu, « ? », rien) ou « 2 Énoncé » → « Une mesure ». `e2b.js` suit ce chemin.
- **Batterie complète** (les 30 tests de l'appli, e1 à e8, lettres, proto, proto en textes agrandis) : tout OK. **T5 fait, publié.**
- **Reste** : à 320 px, la fenêtre de la réponse cache presque toute la figure (clavier de 12 touches) → fait au tour 8.

### Tour 8 : T5 bis, la fenêtre de la réponse ne cache plus la figure
- **Pourquoi** : à 320 px, la fenêtre (12 touches sur 4 rangées + 2 rangées de boutons) cachait presque toute la figure. L'élève qui lit « Ta réponse est trop petite » doit pouvoir regarder la figure pour refaire son calcul.
- **Fait** :
  - écran de moins de 700 px de haut (petit téléphone, téléphone couché, tablette dans l'appli) : fenêtre **compacte** : chiffres sur 2 rangées, la réponse et ✕ sur la ligne du titre, « Effacer » court (la voix dit « Effacer ma réponse ») ;
  - debout : fenêtre **en bas**, sur la barre d'outils et la consigne (elles ne servent pas pendant qu'on écrit) ; couché : **à droite** ;
  - partout : la **figure entière** se met dans la place qui reste (au-dessus, à gauche ou en dessous de la fenêtre), et revient comme avant à la fermeture ; un message plus long fait grandir la fenêtre : la figure se replace ;
  - le résumé « On sait / On cherche » se cache pendant que la fenêtre est ouverte (il dépassait derrière, à 414 px ; les mesures du livre sont écrites sur la figure).
- **Mesuré** : 320 × 568 : fenêtre de 254 px (avant : presque tout l'écran) ; H, G, le « ? » et 67° visibles, aussi après « Pas encore juste… ». 414 : avant, 67° finissait sous la consigne quand le message s'allongeait → corrigé.
- **Vérifié** : `tests/e8.js` passe aussi en téléphone couché (896 × 414) : 66/66 ; bug remis (pas de placement) : 5 échecs. Fenêtre de l'adulte (mesure du livre, noms â) regardée à 320 et 896.
- **Batterie** : e1 à e8, lettres, proto, proto en textes agrandis (http), guide, guide-garde, livre, banc-livre : tout OK. **T5 bis fait, publié.**

### Tour 9 : regard à froid de l'arrivée (porte « exercice du livre »)
- **Fait comme un adulte qui ne l'a jamais vu** (414 et 320, dans l'appli) : accueil → porte 1 → carte de départ → « Dessiner sans photo » → outils.
- **Défauts trouvés** (corrigés) :
  - à l'arrivée, le panneau « 1 Figure · 2 Énoncé · 3 Chercher » se voyait **en même temps** que la carte de départ (2 choses à lire, 2 boutons bleus). Le code le cachait (attribut `hidden`), mais la règle `#sum.tp{display:flex}` passait devant. **Le test e7 lisait l'attribut, pas l'écran** : il passait. Il regarde maintenant ce qui se voit (avant la correction : 2 échecs) ;
  - feuille vide : le grand bouton bleu était « Figure finie », alors que rien n'est dessiné → il arrive après le 1er trait (bug remis : 2 échecs) ;
  - feuille vide : « Touche 2 points : un segment. » alors qu'il n'y a aucun point → « Touche la feuille 2 fois : un segment. »
- **Filet ajouté** : e7 et e8 vérifient à chaque capture qu'**aucun élément caché ne se voit quand même** (tous les éléments `[hidden]` de la page) ; vérifié en enlevant `#val[hidden]{display:none}` : le test échoue. Les autres éléments ont été passés au crible (règle `display` sans `[hidden]`) : seul `#sum` avait le défaut.

### Tour 10 : retour de l'utilisateur sur la tablette (10 décembre, matin, 5 photos)
- **Ce qu'il a dit** : les boutons cachent le texte ; « Aide-moi à trouver » → « Une donnée du livre ne tient pas… touche-la » : il ne sait pas quoi faire ; pas d'aide ni de tutoriel (idée : un bouton « ? », on touche un élément, on a son tutoriel) ; une photo prise sur une figure déjà là : traits bleus impossibles à enlever, figure pas reproduite ; cartes des leçons écrasées ; « ça commence à puer l'app faite par l'IA » (le style : plus tard) ; revoir les leçons des 2 applis (visuel, pas à pas complets, tableaux).
- **T8, les visites guidées** (déjà en route) : chaque outil a son essai, sur une petite figure à part (celle de l'adulte mise de côté, rien d'écrit dans le stockage, Annuler s'arrête au début de l'essai), un rond qui pulse là où toucher, « Bravo », « J'ai compris » remet tout.
- **Le bouton « ? »** (son idée, à la place de « Montre-moi » dans les consignes) : « ? » en haut à gauche → « Touche ce que tu veux comprendre : un outil, un bouton, la figure. » ; un outil → son essai ; un bouton, un temps, la figure (point, trait, mesure, 🔍, feuille) → 2 lignes, avec un rond autour ; rien ne se fait à la place (aucun point posé, aucun outil allumé). Le « ? » brille une fois au 1er lancement. Sur téléphone, avec une photo, 📷 passe dans ⋯ (« La photo… ») : la barre du haut ne se chevauche plus.
- **Bug trouvé par le test** : « ? » puis Segment (déjà l'outil choisi) n'ouvrait pas l'essai. L'essai cache la barre, la consigne descend sous le doigt, et le « clic » qui suit le toucher tombait sur « Fermer l'essai ». Le clic qui suit un toucher en mode « ? » est maintenant avalé (un seul, et seulement s'il n'y a pas eu d'autre toucher).
- **#15 « une donnée ne tient pas »** : le guide ne bloque plus. Il calcule toujours avec les nombres du livre (chaque angle trouvé est recalculé de proche en proche avec les données, jamais lu sur la figure). Écart de 20° et plus : « Le livre dit : BAC = 90°. Sur ta figure, cet angle fait 47° : est-ce le bon angle ? » (exemple) + « Corriger » (la fenêtre de la mesure s'ouvre) / « Calculer avec le livre ». Données qui se contredisent : « Les mesures du livre ne vont pas ensemble (…) ».
- **#16 photo** : une nouvelle photo sur une figure = un nouvel exercice (l'ancienne figure rangée, Annuler la remet) ; « Repérer les traits » une 2e fois remplace les traits (avant : 2 fois les mêmes, l'un sur l'autre) ; 📷 → « Effacer les traits » (la photo seule, « Les remettre »).
- **#17 boutons sur la figure** : à 1024 × 600, la consigne de 2 lignes + « Remettre » faisait remonter « Aide-moi à trouver » sur le côté AB et la mesure 60° (reproduit). Le bas de l'écran grandit → la figure va dans la place qui reste (même règle que le panneau des 3 temps).
- **#18 cartes des leçons** (les 2 applis) : à 800 px, 3 cartes par rangée de 249 px → « Complémentaire » coupé, un mot par ligne. Cartes de 330 px au moins (2 par rangée à 800, 1 sur téléphone), dessin un peu plus petit si la carte est étroite. Test `commun/tests/lecons.js` (2 applis, sommaire et lexique, 6 largeurs) : 8 échecs avec l'ancien CSS.

### Tour 11 : « les outils ne sont plus utilisables » + fond vierge
- **Outils** : sur le site (version du matin), essayé en imitant une tablette Android (Galaxy Tab S4, debout et couchée), Tableau seul et dans l'appli : Segment et Point marchent, aucune erreur. L'utilisateur a réessayé sur son iPhone : « ça semble refonctionner » (probablement l'ancienne version encore en mémoire sur l'appareil). À surveiller.
- **Fond sans quadrillage** : ⋯ → « Fond sans quadrillage » (et « Fond quadrillé » pour le remettre), gardé sur l'appareil. Test `e10-fond.js` (414, 320 : caché, rechargement, remis).

### Tour 12 : vérification après les correctifs du matin
- **Batteries complètes** relancées sur la nouvelle version : 2 rouges trouvés, corrigés.
- **« ? » puis « J'ai compris » à 320 px** : la vue de l'adulte ne revenait pas telle quelle (4 outils de « Plus »). Cause : le correctif #17 (le bas grandit → la figure se recadre) se déclenchait déjà en mode « ? » (la consigne passe à 2 lignes). Corrigé : rien ne bouge en mode « ? », pendant un essai ni juste après. e9 le dit maintenant (points, stockage ou vue, avec les 2 vues).
- **Guide, « Corriger »** : l'appli était juste, le test se trompait (clé B|A|C = sommet B = angle ABC). Test corrigé ; il vérifie que la fenêtre ouverte est bien celle de ABC.
- Résultats : Tableau (e1 à e10, proto, proto texte agrandi, lettres) et appli (33 tests, dont livre, guide, banc-livre) verts.

### Tour 13 : l'exercice 71 p. 209 sur la tablette (retour de l'utilisateur, 2 photos : « je suis perdu »)
- **Constats** (photos regardées) : au temps « 3 Chercher », la consigne disait « Touche un point ou un trait, puis glisse » (rien sur la suite) ; « Aide-moi à trouver » demandait « l'angle BDC », que le livre ne donne pas ; les parallèles (AC) // (BD) et le 49° n'étaient pas dits ; le panneau des 3 temps cachait le haut de la figure.
- **Cause 1 (le moteur)** : les correspondants n'étaient cherchés qu'entre « petits » angles. ^BDE^ est coupé par (FG) : le chemin passait par un angle sans lettre, et le guide refusait (« un point utile n'a pas de lettre ») même avec tout bien dit. Corrigé dans `fxModel`.
- **Cause 2 (ce qui manque)** : le guide propose maintenant de dire les parallèles que la figure montre : « Le livre dit-il que (BD) // (AC) ? » + Oui / Non.
- **Le livre demande « Justifier » pour chaque question** : une rédaction à ranger après chaque angle trouvé (BDE : correspondants ; BDF : 90° − 49°).
- **Mêmes noms partout** : le guide disait ACE, le Tableau ACD : il dit ACD.
- **Consigne du temps 3** : « Touche le « ? » pour écrire ta réponse. Bloqué ? « Aide-moi à trouver ». »
- **Panneau des 3 temps** : 340 px de large au lieu de 400 (boutons toujours de 44 px).
- **Outils qui ratent leurs touchers (peut-être le « les outils ne sont plus utilisables » du matin)** : le correctif #17 (la figure se range quand la consigne grandit) recadrait la vue **entre 2 touchers d'un outil** ; à 320 px, Parallèle : le 2e toucher tombait à côté de la droite (`proto.js` plantait depuis ce matin, je ne l'avais pas vu : je ne comptais que les lignes « ÉCHEC »). Maintenant : seulement avec Bouger, rien de choisi, et 0,9 s après le dernier toucher (`botFit`). Leçon : lire la dernière ligne de chaque test, pas seulement compter les échecs.
- Test : `banc-livre.js` refait l'exercice 71 de bout en bout (90°, puis 41°, 2 rédactions) et les 2 chemins (Oui, Non).

### Tour 14 : photo prise de biais (retour de l'utilisateur : « tablette en paysage, photo de l'exercice, il me fait les traits, ça donne ça »)
- **Reproduit** (fausse photo de l'exercice 71 faite par le test, jamais la vraie) : tablette couchée 1280 × 800, dans l'appli. Page droite : lettres lues. Page penchée de 6° ou plus : presque aucune lettre (des ronds en pointillés partout), parfois une **fausse** (G au lieu d'une autre). Mesuré sur le banc des lettres : 95 % lues droites, 63 % à 10°, 39 % à 14°.
- **Cause** : le lecteur compare la lettre à des modèles droits. Une photo prise à la main penche toujours un peu.
- **Corrigé** (`book.js`) : il essaie la page redressée de 2° en 2° jusqu'à 16° et garde l'angle qui lit le mieux (toute la page penche pareil). Exercice 71 penché de −15° à +15° : C, A, B, E, F, D lus, aucune fausse.
- **Limite dite** : petite photo (lettres de 17 px) et penchée : des « pas sûr » (rond à toucher), jamais de fausse lettre.
- Test : `lettres.js` refait ses fausses pages penchées de 8° et −12° (68 vérifications). Redressement coupé exprès : 5 échecs, dont une lettre fausse.

### Tour 15 : le panneau des 3 temps replié (retour de l'utilisateur, photo de la tablette : « je n'ai pas ce gros bloc Figure Énoncé Chercher qui apparaît en permanence »)
- **Constat** (photo regardée) : tablette couchée, le panneau prend le haut du milieu (3 pastilles + une phrase + « Figure finie ») pendant tout le dessin.
- **Fait** : replié par défaut, seulement les 3 pastilles. Une pastille touchée l'ouvre ; un toucher sur la figure ou une action le referme.
- **Jamais perdu** : quand la suite est prête, sa pastille est entourée (« 2 Énoncé » après le 1er trait) et la consigne de Bouger le dit : « Figure finie ? Touche « 2 Énoncé » en haut. ».
- Test : `e7.js` (61 vérifications ; panneau ouvert par défaut remis exprès : 2 échecs) ; `guide.js` ouvre « 2 Énoncé » avant « L'angle cherché ».

### Tour 16 : « On ne peut pas savoir », vraie bonne réponse (G1, piochée dans le manuel de la classe : seulement le type de question)
- **Avant** : « On ne peut pas savoir » n'était qu'un piège. Le manuel le demande quand les mesures ne suffisent pas.
- **Fait** : « Prouver que deux droites sont (ou non) parallèles », 3 fois sur 10 : 2 angles au même carrefour (collés, ou face à face), dessin qui a l'air parallèle. Bonne réponse : « On ne peut pas savoir avec ces mesures. »
- **Jamais nul** : « Oui » → « Le dessin en a l'air, mais on ne se fie jamais au dessin. Ces 2 angles sont collés au carrefour de (d) : ils ne disent rien de (d'). » ; correction rédigée On sait que / le lien / Donc + 💡.
- Test : `tests/manuel.js` (3000 questions, géométrie refaite, 414 et 320 px). Variante coupée exprès : 4 échecs.

### Tour 17 : publié, puis « un même couple d'angles peut avoir 2 noms » (G2, type de question du manuel)
- **Publié sur `main`** : lettres sur photo de biais, 3 temps repliés, G1. Avant : 30 tests de l'appli + 12 du Tableau, tous verts ; fiche mémo à 2 pages.
- **G2 fait** : dans « Angles opposés par le sommet », 1 fois sur 4. Choix : « Adjacents seulement / Supplémentaires seulement / Adjacents et supplémentaires / Opposés par le sommet ». Les 2 mesures sont sur la figure : la somme se lit.
- **Se relire** : 1re version rangée dans « Reconnaître alternes-internes et correspondants » ; la capture montrait ce titre et le conseil du Z et du F au-dessus d'une question sur adjacents : incohérent. Déplacée.
- **Pas de cases à cocher** : une seule bonne réponse qui contient 2 mots. Même geste que les autres questions (élève dys : rien de nouveau à apprendre).
- Test : `tests/manuel.js` (somme refaite sur 3000 questions, écran 414 et 320). Bonne réponse changée exprès : échec.

### Tour 18 : « (OM) est-elle la bissectrice ? » (G3, type de question du manuel)
- **Fait** : 3 fois sur 10 dans la notion bissectrice. Oui (mesures égales, ou mêmes petits traits), Non (43° et 46° : le dessin a l'air coupé en deux), On ne peut pas savoir (ni mesure ni petits traits).
- **Jamais nul** : « Oui » sur 43° et 46° → « Le dessin en a l'air, mais regarde les mesures : 43° et 46°. Elles ne sont pas égales. » Correction comme le prof : « Mais 43° ≠ 46°. Donc (MB) n'est pas la bissectrice de ^GMJ^. »
- **Se relire** : sous la question, le conseil de l'adulte ne parlait que de « multiplier ou diviser » : complété, et la notion s'appelle « Bissectrice : reconnaître et calculer ».
- Test : `tests/manuel.js` (3000 questions, figure relue). Bonne réponse changée exprès : échec.

### Tour 19 : une série sur la même figure (G4, type de question du manuel) + plus de rouge dans Préparer
- **Fait** : « Même figure, 4 couples d'angles : choisis le bon mot pour chacun. » Une question par couple (Z, F, face à face, collés), la figure ne change pas, seul le couple colorié change. Une question ratée revient seule, jamais toute la série.
- **Se relire** : sur la capture, le mauvais choix était entouré de rouge. Règle de l'appli : orange en pointillés (comme dans les étapes). Corrigé pour toutes les questions de Préparer.
- Test : `tests/manuel.js` (relation de chaque couple refaite, même figure). Bonne réponse changée exprès : échec.

### Tour 20 : relecture à froid des pas à pas (point n° 1 : aucune étape manquante)
- **Fait** : les 15 pas à pas prêts relus d'un trait. 5 briques manquaient :
  - Parallèles : « Combien mesure ^EFD^ ? » arrivait **avant** la règle (même mesure avec un Z). Règle dite avant ; même chose pour le F.
  - Bissectrice : l'angle entier = le double d'une moitié (Préparer le demandait, la leçon ne le disait pas) ; le dessin seul ne prouve rien.
  - Triangle isocèle : « la base » n'était jamais expliquée → « La base, c'est le 3e côté : ici [AB]. »
- Test : `tests/briques.js` (chaque brique dite avant l'étape qui la demande). Règle du Z remise après la question : échec.
- Captures 320 et 414 regardées (étape « double » de la bissectrice, isocèle).

### Tour 21 : relecture à froid des pas à pas des fractions
- **Fait** : les 16 pas à pas relus. 2 briques manquaient :
  - « Qui a le plus : [7/12] ou [9/8] ? Astuce : compare à 1. » sans dire comment → « Le haut plus petit que le bas : moins d'une tablette. Le haut plus grand : plus d'une tablette. »
  - [10/8] → 1,25 : « 1000 a 3 zéros : 3 chiffres après la virgule » (dit pour 100, jamais pour 1000).
- **Vu sur la capture à 320 px** : un « ? » tout seul en début de ligne → espace insécable avant ? : ! dans toutes les étapes des fractions.
- Test : `fractions/tests/briques.js` (brique enlevée exprès : échec) ; toute la batterie des fractions verte.

### Tour 22 : plus de couleur qui juge dans Préparer (G5)
- **Constat** : « Où en est … ? » montrait des pastilles **rouges** « À revoir » ; la fin d'entraînement pouvait afficher en grand « 0/9 ». Contraire au point n° 2 (jamais se sentir nul).
- **Fait** : un rond qui se remplit (vide → un quart → moitié → plein), une seule couleur ; mots : Pas encore travaillé · On commence · On avance · Acquis. Fin : « 3 du premier coup · 6 avec de l'aide. C'est comme ça qu'on apprend. » ; sans réussite : « 9 questions travaillées avec de l'aide. Ce n'est pas grave… ».
- Gardé : la note sur 20 du contrôle blanc (c'est son but), les chiffres du bilan copié pour l'adulte.
- Test : `tests/manuel.js` (pastille rouge remise exprès : échec) ; lot 1, 2, 3, règle n° 1, prep4, prep9 verts. Captures 320 et 414 regardées.
- **Aussi dans les fractions** (règle des 2 applis) : mêmes pastilles rouges « À revoir » → même rond ; test `fractions/tests/niveaux.js`.

### Tour 23 : ta vidéo de la tablette (« ça ne fonctionne plus », « comment enlever la barre ? »)
- Regardé image par image (22 images) : outils Point, Segment, Droite ; plusieurs touchers ; rien ne se pose ; une main tient la tablette, des doigts près de l'écran.
- Reproduit : un doigt posé et immobile sur la figure (le pouce qui tient la tablette) bloquait **tous** les touchers suivants (on comptait les doigts : 2 = un geste). 0 point sur 3 touchers.
- Corrigé : chaque doigt suivi par son numéro ; un doigt posé depuis plus de 0,6 s et immobile ne compte pas ; pincer, 2 doigts ensemble, glisser = toujours un geste (aucun point).
- La barre « Figure · Énoncé · Chercher » se cache : ✕ au bout, ou ⋯ ; gardé sur la tablette ; ⋯ → « Montrer… » la remet.
- Test `proto/tests/e11-pouce.js` (vrais doigts simulés, 1280 et 414 px) : il échoue avec l'ancien code (0 point), passe avec le nouveau.
- Le ✕ n'est là que quand la barre est repliée (ouverte, elle a déjà 6 boutons : e7 l'a vu). Pastilles resserrées sous 360 px (« Énoncé » touchait le bord).
- Batterie du Tableau verte (e1 à e11, lettres, proto ; livre, guide, guide-garde, banc-livre, check3, installer). Publié sur main.
- **Vérification demandée après le tour** (« vérifie oublis, incohérences ») :
  - Oubli : pouce posé, le 1er geste qui suit (glisser la feuille) **zoomait** au lieu de déplacer (JSXGraph voyait 2 doigts : largeur de la vue 9 → 10,9). Corrigé : le moteur oublie le pouce. Le test le refait (échoue sans la correction).
  - Oubli : barre cachée, rien ne disait comment marquer l'angle cherché (donc « Aide-moi à trouver » n'arrivait jamais). La consigne le dit : « L'angle cherché : outil Angle, touche-le 3 fois. »
  - Message « il manque une donnée » barre cachée : il dit le vrai chemin (outil Angle, puis « Sa mesure, son nom »).
  - Vérifié sans rien changer : glisser un point avec le pouce posé marchait déjà (ma 1re mesure était fausse : mon test touchait le point 2 fois, ce qui le désélectionne).

### Tour 24 : 2 traits presque l'un sur l'autre (vu dans ta vidéo)
- Dans la vidéo, une 2e droite était tracée juste à côté d'une droite déjà là (2 traits collés).
- Reproduit : 2 touchers à 14-16 px d'une droite posaient 2 points libres et une 2e droite presque dessus. Cause : au doigt, un trait ne « prenait » le toucher qu'à 14 px ; le labo des gestes avait décidé 4 mm (≈ 25 px).
- Corrigé : au doigt, un toucher à 24 px d'un trait pose le point **sur** ce trait (souris : 14 px, comme avant).
- Corrigé : 2 points déjà sur un même trait ne font plus de 2e trait. La consigne dit « D et E sont déjà sur (AB) : pas besoin d'un 2e trait. » + « Annuler ». Outil Droite sur les 2 points d'un segment : le segment devient la droite (avant : rien ne se passait).
- Test : `e11-pouce.js` (1280 et 414) ; il échoue avec l'ancien code (2 traits), passe avec le nouveau. Capture 320 regardée : une seule droite, message sur 2 lignes.

## Compte rendu du matin (10 décembre) — mis à jour à chaque tour

**Après ta vidéo (10 décembre, 13 h)** :
- Le bug : ton pouce (ou ta paume) posé sur l'écran bloquait tous les touchers. Corrigé.
- La barre « Figure · Énoncé · Chercher » : ✕ au bout pour la cacher ; ⋯ en haut à droite pour la remettre.
- Publié : rouvre l'appli avec internet, puis dessine en gardant la main posée sur la tablette.
- Les 2 traits collés de ta vidéo : un toucher près d'un trait pose le point dessus ; jamais un 2e trait sur le même.

**Fait cette nuit** (tout publié, sur `main`) :
- Le guide se souvient de l'étape si la tablette se met en veille (« Reprendre à l'étape 3 »).
- « Texte plus grand » de l'appli marche aussi dans le Tableau.
- Noms de droites (d), (d'), (∆) : outil Renommer, toucher une droite.
- Premier lancement = feuille vide + carte de départ, plus la figure d'exemple.
- Toucher un point ou un trait → une petite bulle à côté : Lettre, Effacer, Prolonger, Perpendiculaire…
- Rédaction comme le prof : « On sait que » donne les mesures connues (« ^SRT^ = 59° et ^RST^ = 43° »).
- Les 3 temps en haut : **1 Figure · 2 Énoncé · 3 Chercher** (dans l'appli seulement).
- Les 4 états d'un angle : donné (orange), à trouver (« ? » rose), **ta réponse** (au crayon gris), **vérifiée** (✓ vert, ou pointillés orange avec le pourquoi).

**Exemple de ce que l'élève voit** :
- Il touche le « ? » → « Angle en H : ta réponse ».
- Il tape 113 → « Vérifier » → « Pas encore juste. Ta réponse et l'angle cherché font 180° ensemble : tu as peut-être calculé l'angle d'à côté. »
- Il tape 67 → « 67° ✓ » en vert, « Bravo, tu l'as trouvé. »

**Vérifié** :
- Les 30 tests de l'appli + les 8 tests du Tableau (e1 à e8) + proto (aussi en texte agrandi) : tout passe.
- Chaque nouveauté a un test qui attrape le bug quand je le remets exprès.
- Captures regardées à 320, 414 et 896 px.

**À regarder sur la tablette** :
1. Accueil → porte « exercice du livre ».
2. « Dessiner sans photo » (ou une photo) → repasse la figure → « Figure finie ».
3. « 2 Énoncé » : « Une mesure », « Parallèles », « L'angle cherché ».
4. Toucher le « ? » → écrire une réponse fausse, puis la bonne → « Vérifier ».
5. « Aide-moi à trouver ».
- **Changé pour toi** : toucher le « ? » ouvre la fenêtre de l'élève. Pour enlever un « ? » : outil Angle (toucher l'angle fait tourner les couleurs) ou « 2 Énoncé » → « Une mesure ».

**Corrigé ce matin** : à 320 px, la fenêtre de la réponse cachait la figure → compacte, en bas, la figure entière au-dessus.

**Après tes photos de l'exercice 71 (10 décembre, midi)** :
- **Photo prise de biais** : les lettres sont lues même si la page penche (jusqu'à 16°). Pas sûr = un rond à toucher, jamais une fausse lettre.
- **Le gros bloc « Figure / Énoncé / Chercher »** : replié, seulement les 3 pastilles. La pastille de la suite s'entoure quand c'est prêt. Toucher la figure le replie.
- **Préparer le contrôle**, 2 types de questions du manuel (refaits, rien recopié) : « On ne peut pas savoir » est parfois la bonne réponse ; un couple d'angles peut avoir 2 noms (« Adjacents et supplémentaires ») ; « (OM) est-elle la bissectrice ? » (43° et 46° : non) ; une série de 4 questions sur la même figure.
- **Préparer** : un choix pas encore juste est entouré d'orange en pointillés (avant : rouge).
- **Leçons** : 5 briques qui manquaient, ajoutées (Parallèles, Bissectrice, Triangle isocèle). Fractions : 2 (« compare à 1 », 3 chiffres après la virgule pour 1000).
- **Préparer** : plus de pastille rouge « À revoir » ni de « 0/9 » : un rond qui se remplit (On commence, On avance, Acquis) et « 3 du premier coup, 6 avec de l'aide » (angles et fractions).

**Après tes photos (10 décembre, matin)** :
- **Bouton « ? »** (ton idée) en haut à gauche : touche-le, puis ce que tu veux comprendre. Un outil → un petit essai guidé sur une figure à part (ta figure revient telle quelle). Un bouton ou la figure → 2 lignes d'explication.
- **« Aide-moi à trouver »** ne bloque plus sur les pointillés : il calcule avec les nombres du livre. Si l'écart est grand : par exemple « Le livre dit BAC = 90°, ta figure fait 47° : est-ce le bon angle ? » + « Corriger » / « Calculer avec le livre ».
- **Photo** : une nouvelle photo = un nouvel exercice (Annuler remet l'ancien) ; 📷 → « Effacer les traits » ; « Repérer les traits » ne double plus les traits.
- **Boutons sur la figure** : quand la consigne grandit, la figure se range au-dessus.
- **Leçons** : cartes plus larges, plus de mot coupé (angles et fractions).
- **Fond sans quadrillage** : ⋯ → « Fond sans quadrillage » (tableau blanc).
- **« Figure finie »** te fait passer à « 2 Énoncé » : c'est voulu (on écrit ensuite ce que dit le livre) ; « ? » puis « 1 Figure » ou « 2 Énoncé » l'explique.
- **À venir** : le style (moins « appli faite par une IA »), puis la revue des leçons des 2 applis (pas à pas complets, tableaux).

**Liens** :
- L'appli : https://jooxlaur-jooxlaur.github.io/atelier-angles/
- Le Tableau seul : https://jooxlaur-jooxlaur.github.io/atelier-angles/proto/tableau.html
- L'artifact claude.ai n'est pas republié (il appartient à un autre compte).
