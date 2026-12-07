# La Trousse : vision d'architecte (7 décembre 2026)

Demande : « Quels éléments d'OpenBoard et d'Epson seraient utiles ? Pas de copier-coller : améliore, rends instinctif, pense plus grand. »
Statut : **proposition, rien n'est codé**. Questions en section 8.

---

## 0. En 1 minute

- On ne copie pas OpenBoard. On garde **4 instruments** (rapporteur, règle, équerre, compas) et **3 idées** (photo de l'exercice, projecteur / rideau, garder la séance).
- Chacun est **amélioré** sur un point où l'outil d'origine laisse l'élève se tromper.
  - Exemple : le rapporteur d'OpenBoard a 2 rangées de chiffres, comme le vrai. Le nôtre n'allume que la bonne : l'erreur n°1 des élèves (lire 88° au lieu de 92°) disparaît, puis revient quand l'élève est prêt.
- Une règle de base rend tout instinctif : **le stylet écrit, le doigt déplace.** Sans changer de mode.
- Le tout devient **une seule « Trousse »**, partagée par les 2 applis et par les prochaines (triangles, symétrie centrale…). Un outil corrigé une fois est corrigé partout.
- Plus loin : la même Trousse peut faire **une appli pour tous les AESH**, toutes matières (section 6).

---

## 1. D'où on part

### Ce que l'appli fait déjà (mieux qu'OpenBoard et Epson)
- Des figures qui **calculent** : la mesure change quand on bouge un point.
- Des figures qui **corrigent et rédigent** : pas à pas, « On sait que / le lien / Donc ».
- Le Tableau : figure libre, main levée mise au propre, exercice sur la figure.
- ✏️ sur chaque figure : stylo, règle, prolonger, gomme.
- Cacher / montrer les réponses, lecture à voix haute, hors ligne, rien ne quitte l'appareil.
- Un rapporteur existe déjà, mais **seulement dans 2 onglets** (Lire, Triangle) : on ne peut pas le poser sur n'importe quelle figure.

### Ce que les 2 logiciels ont (lus dans le code d'OpenBoard et dans les guides Epson)
| Outil | OpenBoard | Epson EIT |
|---|---|---|
| Écrire par-dessus l'écran | oui (mode Bureau) | oui (Annotation) |
| Règle, équerre, rapporteur, compas | oui (le rapporteur affiche l'angle, le compas le rayon en cm) | non confirmé |
| Repère gradué | oui | non |
| Rideau / projecteur | Cache, Masque | Rideau, Projecteur (spotlight) |
| Loupe | oui | non |
| Capture d'écran | oui | oui |
| Fonds quadrillé / ligné | oui | oui |
| Mini-applis (calculatrice, chrono, courbes, Wikipédia, cartes…) | oui | non |
| Export PDF, vidéo de la séance | oui | PDF, PowerPoint |

### Leur limite commune
- **Ils ne savent rien des maths.** La règle trace, mais ne sait pas que A est un point. Le rapporteur tourne, mais ne sait pas où est le sommet.
- **Ils sont faits pour un PC au tableau**, pas pour une tablette tenue à côté d'un élève.
- **Ils laissent faire les mêmes erreurs** qu'avec le vrai instrument : 2 rangées de chiffres, centre mal posé.

---

## 2. Les moments où tu en as besoin (scénarios)

| # | Moment | Aujourd'hui | Ce qui manque |
|---|---|---|---|
| A | Le prof corrige au tableau, tu refais vite la figure à côté de l'élève | Tableau ✅ | poser un **rapporteur** sur la figure pour montrer la mesure |
| B | Exercice du livre : « mesure l'angle ^ABC^ » sur la figure imprimée | rien | **photo de la page**, puis rapporteur posé sur la photo |
| C | Construire (angle de 55°, triangle de côtés 5, 6 et 7 cm) | Triangle (cas prévus) | **instruments libres** : règle graduée, rapporteur, compas, sans trembler |
| D | L'élève décroche (trop d'informations à l'écran) | Cacher les mesures | **projecteur** : tout s'assombrit sauf la zone montrée |
| E | Le soir, à la maison, l'élève doit revoir | rien | **la séance gardée** : les étapes de la figure, rejouables |
| F | Un exercice « qui aurait dû être corrigé » et ne l'a pas été | Tableau ✅ | photo + correction posée dessus (B + A) |

---

## 3. Les 8 règles qui rendent tout instinctif

1. **Le stylet écrit, le doigt déplace.**
   - L'appli sait si c'est un stylet ou un doigt (`pointerType`).
   - Avec un stylet : plus besoin d'appuyer sur ✏️, la main posée sur l'écran ne trace rien.
   - Sans stylet : ✏️ reste l'interrupteur, comme aujourd'hui.
2. **L'instrument se pose tout seul, puis se laisse bouger.** On pose le rapporteur près d'un angle :
   - son centre saute sur le sommet ;
   - son 0 saute sur un côté ;
   - comme un aimant, mais un doigt suffit pour le décoller.
3. **On le manipule comme le vrai.**
   - 1 doigt = déplacer.
   - 2 doigts = tourner.
   - Les poignées se voient : pas de menu caché, pas d'appui long.
4. **Rien d'ambigu.**
   - Une seule graduation allumée : celle qui part du 0 du côté choisi.
   - La mesure écrite en gros.
   - Les mêmes couleurs partout : orange = donné, rose = à trouver.
5. **La machine fait le geste, l'élève fait le choix.** On sépare comprendre et tracer : c'est la recommandation officielle pour les élèves qui ont du mal à tracer.
   - L'élève décide où poser, quel côté, quelle rangée.
   - L'appli trace droit et ne tremble pas.
   - L'élève peut aussi lire lui-même la mesure : l'appli vérifie.
6. **Tout se défait.**
   - Annuler partout.
   - Sauvegarde toute seule.
   - Rien ne se perd si la tablette se met en veille.
7. **Écran épuré.**
   - Les outils apparaissent quand on en a besoin.
   - Une seule barre ; un instrument posé a ses boutons à lui, sur lui.
8. **Hors ligne, rien ne sort.** Les photos de pages restent sur la tablette, jamais en ligne (le site est public).

---

## 4. Les outils, un par un (origine → amélioration → geste)

### 4.1 Rapporteur posé n'importe où ⭐ (priorité 1)
- **Origine** : OpenBoard affiche l'angle ouvert, mais il faut tout placer à la main, et il a 2 rangées.
- **Amélioration** :
  - **Aimant** : centre sur le sommet le plus proche, 0 sur le côté le plus proche.
  - **Une seule rangée allumée**, celle qui part du 0. L'autre rangée est grisée, et un bouton « 2 rangées » remet le vrai rapporteur quand l'élève est prêt (progression recommandée par l'IREM).
  - **Mode « rapporteur simple »** gradué de 10 en 10 (IREM de Rennes) : pour comprendre l'idée avant de lire au degré près.
  - **« Lis toi-même »** : la mesure est cachée, l'élève tape ce qu'il lit. Si ça ne va pas, l'appli dit pourquoi (« tu as lu la rangée du dessus : pars du 0 sur [BA) »), avec le même ton que les étapes.
  - **Tracer un angle** : on tourne le bras du rapporteur jusqu'à 55°, on touche « Tracer » et le côté apparaît. C'est fait pour C.
- **Geste** :
  1. Je touche 📐 Rapporteur ;
  2. je le pose sur l'angle ;
  3. il s'accroche, le bon côté s'allume, je lis.

### 4.2 Photo de l'exercice ⭐ (priorité 2, le plus nouveau)
- **Origine** : la capture d'écran d'OpenBoard et d'Epson (eux capturent l'écran du PC, pas le livre).
- **Amélioration** :
  - **Photo de la page du livre** avec la tablette, en fond du Tableau.
  - **Recadrer et redresser** en touchant les 4 coins de la figure.
  - **Échelle** : on touche les 2 bouts d'un segment dont on connaît la longueur (« [AB] = 5 cm ») ; la règle mesure alors en vrais cm sur la photo.
  - Puis **tous les outils dessus** : stylo, rapporteur, prolonger, surligner.
  - **Option** : repasser la figure de la photo avec « Mettre au propre », et l'appli peut faire la correction.
- **Geste** :
  1. 📷 ;
  2. je photographie la page ;
  3. je touche les 4 coins ;
  4. c'est prêt.
- **Vie privée** : la photo reste sur l'appareil ; elle n'est jamais publiée ni mise dans le dépôt.

### 4.3 Règle graduée et équerre (priorité 3)
- **Origine** : OpenBoard, une règle qu'on fait pivoter, puis on trace le long du bord.
- **Amélioration de la règle** :
  - Elle s'aligne sur 2 points touchés.
  - La **longueur s'affiche en direct** pendant le tracé (« 4,6 cm »).
  - « Tracer 6 cm » trace pile.
- **Amélioration de l'équerre** :
  - On la pose sur un trait : elle s'aligne toute seule.
  - On la glisse et on trace : c'est la perpendiculaire.
  - **Parallèle par glissement** (la méthode du prof : règle fixe, équerre qui glisse) montrée en animation, puis faite par l'élève.
- **Geste** : le même que le vrai, sans que la règle glisse sous les doigts.

### 4.4 Compas (priorité 4, à valider : voir la question 3)
- **Utile en 5e** : construire un triangle de côtés donnés, reporter une longueur, et plus tard la médiatrice (dès les chapitres suivants).
- **Amélioration** :
  - La pointe s'accroche à un point.
  - **« Prendre l'écartement »** : on touche 2 points, le compas s'ouvre de [AB] (le geste réel de report).
  - Le rayon s'affiche en cm.
  - On tourne : l'arc se trace.
  - **2 arcs qui se coupent créent un point**, qu'on peut nommer.
- **Geste** :
  1. pointe sur A ;
  2. écartement pris sur [AB] ;
  3. on tourne un doigt autour.

### 4.5 Projecteur et rideau (priorité 5, utile pour l'attention)
- **Origine** : Epson (Projecteur, Rideau), OpenBoard (Cache).
- **Amélioration** :
  - **Projecteur** : on touche la partie à montrer ; le reste s'assombrit, sans rien cacher pour de bon ; on retouche ailleurs pour déplacer la lumière.
  - **Rideau** : sur l'énoncé, dévoiler **ligne par ligne**, avec le même bouton que « Cacher le texte » du pas à pas.
  - Une seule chose à regarder à la fois.
- **Geste** : 🔦, puis je touche la zone.

### 4.6 Plein écran « Expliquer » et zoom (priorité 5)
- **Origine** : la loupe d'OpenBoard.
- **Amélioration** :
  - On **pince pour zoomer**, comme une photo.
  - Bouton ⛶ : la figure prend tout l'écran, avec seulement le stylo et les instruments.
  - Pratique pour expliquer face à l'élève, ou sur le projecteur de la classe.
- **Geste** : ⛶, ou 2 doigts.

### 4.7 Garder la séance (priorité 6)
- **Origine** : capture, export PDF, vidéo de séance (OpenBoard).
- **Amélioration** (pas de vidéo : lourde et inutile) :
  - **« 📌 Garder »** met une vignette de la figure dans la **Séance du jour**.
  - L'élève peut **rejouer** : les traits se redessinent dans l'ordre où tu les as faits, comme si tu réexpliquais. C'est léger, car on garde les traits et pas un film.
  - **Export PDF** pour le cahier ou pour la famille.
- **Geste** : 📌 en un toucher ; ▶ Rejouer.

### 4.8 Petits outils déjà là, à partager
- **Minuteur visuel** (existe dans les fractions) : partout, en petit.
- **Étiquette tapée** sur la figure (« 55° », « x ») : lisible, pour ceux qui écrivent difficilement à la main. OpenBoard a l'outil Texte.

### 4.9 Ce qu'on ne prend PAS, et pourquoi
- Navigateur internet, Wikipédia, cartes, QR code, fonds de musique : hors sujet, du bruit.
- Mode souris, PowerPoint, enregistrement vidéo : faits pour le PC du prof, pas pour la tablette à côté de l'élève.
- Repère gradué : utile plus tard (4e et 3e), pas en 5e pour ces chapitres.
- Calculatrice libre : l'appli comprend déjà les calculs tapés et les explique ; une calculatrice brute donnerait la réponse sans le chemin.

---

### 4.10 Tutoriels : l'Aide à jour, et un tutoriel par outil (à faire, T9 ; demande du 7 décembre 2026)
- **Aujourd'hui** : bouton « Aide » de chaque page = calque sombre qui éclaire une zone + une bulle, « Suivant » (`HELP`, `helpSteps`, `coachOpen`, copié dans chaque appli). Il ne parle pas des outils récents : ✏️ et le stylet (le doigt déplace), 📐 rapporteur et ses réglages, 📷 photo, outils du Tableau, loupe et règle des fractions.
- **À faire, partie 1 : l'Aide remise à jour** dans les 2 applis, page par page, avec les outils récents.
- **À faire, partie 2 : un tutoriel par outil, lancé depuis l'outil.** Un petit « ? » à côté de l'outil allumé (barre ✏️, rapporteur, recadrage de la photo, 🔍 Loupe du carré de 100, règle en 10, Tableau…). Il explique **cet outil-là**, sur la figure de l'écran.
  - Exemple, la loupe : 1. « Le carreau entamé, coupé en 10 : les millièmes. » 2. « Touche la loupe encore une fois : un millième coupé en 10. » 3. « Pour revenir : touche ici. »
- **Visuel épuré, simple et agréable** : le même calque que l'Aide, une seule bulle, une phrase courte par étape (règle « cerveau fatigué »), 3 étapes au plus, « Suivant » / « J'ai compris ». Jamais de fenêtre qui s'ouvre toute seule. À la 1re utilisation d'un outil, le « ? » brille une fois, c'est tout.
- **Pour tous** : le texte se traduit avec la page (élèves allophones) ; la voix peut le lire ; utilisable par l'élève seul.
- **Code** : le calque (`coachOpen`…) passe dans la Trousse commune ; chaque outil donne ses étapes (zone à éclairer + phrase).
- **Garde-fou** : un test échoue si un outil n'a pas son tutoriel, si une zone n'existe pas ou sort de l'écran à 320 / 414 px, ou si une phrase est trop longue. À partir de T4, chaque nouvel outil arrive avec son tutoriel (pas de retard à rattraper).

## 5. Architecture technique

### Aujourd'hui
- 2 fichiers (`atelier-angles.html`, `fractions/atelier-fractions.html`).
- Le code du stylo est **copié** dans les 2, d'où un risque qu'ils divergent un jour.

### Proposé : un seul code « Trousse », 2 applis (et les suivantes)
- **Où** : `source/commun/trousse.js` et `trousse.css`. `publier.sh` les **colle dans chaque appli** au moment de publier. La sortie reste **un seul fichier hors ligne** : rien ne change pour les tablettes.
- **Comment une figure s'y branche** : `Trousse.attach(svg, { points(), traits(), surChange() })`.
  - La figure dit où sont ses points et ses traits : les aimants s'en servent.
  - La Trousse ne touche jamais à la figure ; elle dessine par-dessus.
- **Un instrument** = {type, x, y, angle, réglages}, en coordonnées de la figure (il suit le zoom). Il est gardé avec la figure dans le Tableau.
- **Entrées** :
  - Pointer Events : stylet, doigt et souris distingués ;
  - main posée ignorée pendant que le stylet écrit ;
  - gestes à 2 doigts (tourner, zoomer) faits à la main, car le navigateur ne les donne pas sur un dessin SVG.
- **Photos** :
  - IndexedDB : le stockage du navigateur fait pour les fichiers, car localStorage est limité à 5 Mo environ ;
  - JPEG d'environ 200 Ko ;
  - jamais envoyées.
- **Tests** : une batterie commune (`tests/trousse.js`) lancée sur les 2 applis, comme `tableau.js` et `ink.js` aujourd'hui.

### Pourquoi pas GeoGebra ou OpenBoard directement
- **GeoGebra** :
  - lourd (plusieurs Mo) ;
  - fait pour être en ligne ;
  - interface faite pour des adultes ;
  - ne sait rien de « On sait que / Donc » ;
  - on perdrait le lien avec les exercices et les étapes.
- **OpenBoard** : logiciel de PC, pas sur la tablette de l'élève, pas de lien avec les exercices.
- **Notre force** : l'instrument **sait** où est l'angle, et l'appli **sait** corriger. On garde ça.

---

## 6. Voir plus grand

### 6.1 « L'Atelier de 5e » : une porte, plusieurs chapitres
- Aujourd'hui : angles et fractions, séparés (ton choix, gardé dans CLAUDE.md).
- Avec la Trousse, **chaque nouveau chapitre coûte moins cher**. Ceux qui en profiteraient le plus en géométrie :
  - **Triangles** : construction (3 longueurs : règle et compas), inégalité triangulaire (« ça ne ferme pas » se voit avec le compas).
  - **Symétrie centrale** : au programme de 5e ; demi-tour autour d'un point, rapporteur pour 180°.
  - **Parallélogrammes** : équerre et parallèles par glissement.
  - **Aires et périmètres** : règle graduée et quadrillage.
- **Option, à toi de décider** : une seule page d'accueil, « Atelier de 5e », avec le même profil élève et le même « Préparer le contrôle » pour tous les chapitres.

### 6.2 Un autre projet possible : « Le Tableau de l'AESH »
- **Le constat** : un AESH accompagne dans **toutes** les matières, et les besoins se ressemblent :
  - montrer sur la page ;
  - cacher le reste ;
  - lire à voix haute ;
  - garder une trace.
- **L'idée** : une appli à part, hors ligne, gratuite. Les éléments :
  - **photo de la page** (français, histoire, sciences, maths) ;
  - surligneur, projecteur et rideau ligne par ligne ;
  - **lecture à voix haute** de ce qu'on entoure (si la page est tapée ; une photo demanderait de reconnaître le texte, une étape de plus) ;
  - minuteur visuel ;
  - instruments de géométrie ;
  - séance gardée et rejouable.
- **Pour qui** : toi d'abord. Ensuite, peut-être, des collègues AESH : elle se partage par un simple lien et rien ne sort de l'appareil, ce qui compte pour l'école.
- **Ce qu'il faudrait vérifier avant** : ce que l'établissement autorise sur tablette (photos de pages en classe), et les applis déjà fournies par l'académie.

---

## 7. Plan proposé (par lots, chacun testé, captures à 320 et 414 px et sur tablette)

| Lot | Contenu | Pourquoi d'abord | Taille |
|---|---|---|---|
| T1 | Trousse commune (le code du stylo sorti dans `commun/`), stylet écrit et doigt déplace | base de tout le reste ; plus de code copié | moyen |
| T2 | Rapporteur aimanté, rangée unique, mode simple, « Lis toi-même », tracer un angle | cœur de la 5e (angles), utilisé chaque semaine | moyen |
| T3 | Photo de l'exercice : recadrer, échelle (→ T4, avec la règle graduée), outils dessus | ta demande « exercices pas corrigés », scénarios B et F | moyen |
| T4 ✓ | Règle graduée, équerre, parallèle par glissement (+ échelle de la photo, 2 doigts = tourner, tutoriel « ? » de chaque instrument) | constructions | moyen |
| T4 bis ✓ | Instruments faciles : ✕ et ↻ dessinés dessus, pris ✏️ fermé, toujours dans l'écran, un seul rapporteur ; « Mettre au propre » depuis toute figure, ajouté à celle du Tableau | ton retour « pas instinctif » | petit |
| T4 ter ✓ | La 📏 règle devient un objet posé comme une vraie règle : glisser (se cale sur un trait), ↻, ✕ ; tracer le long du bord ou d'un point à un autre (elle se pose sur le trait) ; longueurs écrites au bord ; consigne en haut de la barre | « même chose pour la règle » | petit |
| T5 | Compas, point d'intersection, triangle de côtés donnés | si oui à la question 3 | moyen |
| T6 | Plein écran « Expliquer », zoom, projecteur et rideau | confort pour expliquer, attention | petit |
| T7 | Garder la séance : vignettes, rejouer, PDF | révisions à la maison | moyen |
| T8 | Fractions : ce qui sert de la Trousse (projecteur, photo, minuteur partagé) | les 2 applis à égalité | petit |
| T9 | Tutoriels : l'« Aide » de chaque page remise à jour + un tutoriel par outil, lancé depuis l'outil (voir 4.10) | demande du 7 décembre : « si j'utilise la loupe, je peux lancer un tutoriel qui m'explique » | moyen |

Chaque lot : code, test qui attrape le bug remis exprès, batterie entière, captures regardées, règle dans CLAUDE.md, publication, vérification après.

---

## 8. Questions pour toi (réponses : section 9)

1. **Ta tablette** : quelle marque ? Avec un stylet (lequel), ou au doigt seulement ? Ça décide la règle « le stylet écrit, le doigt déplace ».
2. **Qui tient la tablette** : surtout toi pour expliquer, ou l'élève aussi pour faire ? S'il fait lui-même, le rapporteur « Lis toi-même » devient central.
3. **Compas** : on avait dit « pas de cercles » pour la main levée. Pour l'instrument compas, je propose oui, car il sert en 5e pour les triangles. D'accord ?
4. **Photos de pages en classe** : est-ce autorisé dans ton collège ? La photo resterait sur la tablette.
5. **Les prochains chapitres du prof** : sais-tu ce qui vient après les angles (triangles, symétrie centrale, parallélogrammes) ? Ça fixe l'ordre des lots.
6. **L'élève et les instruments** : sans donner de détail personnel, est-ce que tenir la règle, le rapporteur ou le compas est difficile pour lui ? Si oui, le mode « la machine trace, l'élève décide » passe avant tout.
7. **Vision** : on reste sur tes 2 applis, ou tu veux qu'on prépare « L'Atelier de 5e » (une porte d'entrée), ou même « Le Tableau de l'AESH » ?
8. **Par où commencer** : je propose T1, puis T2 et T3. Ça te va ?

---

## 9. Tes réponses et ce qui est décidé (7 décembre 2026)
1. **Appareils** : tous, selon les collègues (vidéoprojecteur interactif, TNI, tablette, PC). → Rien de propre à une marque. La Trousse marche au doigt, à la souris et au stylet.
2. **Qui manipule** : surtout toi, mais l'élève aussi. → Chaque outil a un geste simple pour l'élève ; les réglages fins restent sous « Plus ».
   - **Élèves allophones** (ton idée) : la page traduite par le navigateur doit rester juste. → **Lot A, fait** : les notations ne se traduisent pas, la voix parle la langue de la page, plus d'expression piège (« pile »). Voir `audit-angles.md` section 4.
3. **Compas** : oui (T5).
4. **Photo des pages en classe** : permise. → Elle reste sur l'appareil, jamais envoyée ni dans le dépôt (T3).
5. **Chapitres suivants du prof** : pas connus. → La Trousse est générale (pas liée aux angles) : elle servira au chapitre suivant, quel qu'il soit.
6. **Instruments** : tes élèves de cette année savent les tenir, certains les posent mal ; ça change chaque année. → Chaque outil a plusieurs niveaux d'aide, réglables par élève : aimant fort / faible, une rangée allumée / deux rangées / « Lis toi-même ». Le rapporteur aimanté passe en premier (T2) : c'est là que l'erreur de pose coûte le plus (lire la mauvaise rangée).
7. **Atelier complet** : à terme. → On commence par le code commun (T1) : chaque outil écrit une fois, branché sur les 2 applis, prêt pour un 3e atelier. Les liens déjà partagés ne changent jamais.
8. **Ordre** : à moi de voir. → Lot A (allophones), T1 (trousse commune + le stylet écrit / le doigt déplace), T2 (rapporteur aimanté), T3 (photo de l'exercice), puis T4 à T8. **Ajouté le 7 décembre : T9, tutoriels** (Aide à jour + un tutoriel par outil, section 4.10) ; « pas forcément maintenant ». Dès T4, chaque nouvel outil arrive avec son tutoriel.

**Fait** : lot A, T1, T2, T3 et T4 (7 décembre 2026). T4 : la règle et l'équerre de 4.3 (règle graduée qui mesure en direct, au millimètre ; « Mettre à … cm » ; toucher un trait = sa longueur ; échelle « ce trait mesure en vrai … cm » pour la photo ; équerre aimantée sur un trait et au pied d'un point, perpendiculaire tracée ; parallèle par glissement contre une règle fixe, avec « Montre-moi » ; 2 doigts = tourner le rapporteur et l'équerre ; un « ? » par instrument, le tutoriel de 4.10). Pas fait : le zoom à 2 doigts (à voir avec T6, projecteur). T3 : la photo de 4.2 (recadrer, redresser, en fond du Tableau, « Plus pâle », reste sur l'appareil) ; l'échelle en vrais cm attend la règle graduée (T4). T2 : le rapporteur de 4.1, plus un réglage « Aimant fort » (pour l'élève qui pose mal : il se cale et se tourne tout seul). T1 : `source/commun/trousse.js` + `trousse.css`, recopiés dans les 2 applis par `commun/sync.js` (plus simple que l'injection par `publier.sh` prévue en section 5 : chaque fichier source reste testable tel quel, et `publier.sh` vérifie les copies). Le geste à 2 doigts pour tourner est fait avec T4.

## Sources
- Code d'OpenBoard : https://github.com/OpenBoard-org/OpenBoard (outils lus : `UBGraphicsRuler`, `UBGraphicsProtractor`, `UBGraphicsCompass`, `UBGraphicsTriangle`, `UBGraphicsAxes`, `UBGraphicsCache`, `UBToolsManager`, fonds de page `UBPageBackground`, modes `Board / Internet / Document`).
- Guides Epson Easy Interactive Tools : v5.20 https://download.epson-europe.com/pub/download/6616/epson661647eu.pdf · v5.00 https://files.support.epson.com/docid/cpd5/cpd58156.pdf · v4.20 (goepson.com).
- Double graduation du rapporteur, source d'erreur ; rapporteur simplifié de 10 en 10 d'abord : IREM de Rennes https://perso.univ-rennes1.fr/marie-pierre.lebaud/IREM/progression_spirale/S11/S11_Deroulement.pdf ; IREM de Grenoble https://irem.univ-grenoble-alpes.fr/medias/fichier/projet-angles-scenario-prof-2019_1567088798161-pdf ; mémoire MEEF https://dumas.ccsd.cnrs.fr/dumas-04331791v1/document.
- Séparer la notion et le tracé, logiciel de géométrie comme aide pour les élèves qui ont du mal à tracer : académie de Lyon https://maths-plus.edu69.ac-lyon.fr/wp-content/uploads/sites/92/2024/10/LE-MOT-DU-CHERCHEUR-dyspraxie-et-difficultes-mathsV2.pdf ; Eduscol https://eduscol.education.gouv.fr/6861/accessibilite-et-handicap-en-mathematiques-au-college-et-lycee ; INSHEA https://bepep.inshea.fr/mod/resource/view.php?id=895.
- Programme de 5e (symétrie centrale, constructions) : https://ent2d.ac-bordeaux.fr/disciplines/mathematiques/wp-content/uploads/sites/3/2019/11/Espace-et-Géométrie-en-Cinquième.pdf ; attendus de fin de 5e https://eduscol.education.fr/document/14044/download.
