# Journal de la boucle : « L'atelier du quartier »

> Un tour = une entrée : l'étape (`quartier.md`, section 12), ce qui est fait, ce qui est vérifié (tests, captures regardées, partie jouée, grille « Envie », grille des 4 secondes, mots, maths refaites), mes erreurs trouvées et corrigées, la suite.

## 12 décembre : avant la boucle
- Conception v2 écrite (`quartier.md`) après les retours de l'adulte sur la planche (`fiches/porte-7.md`).
- Prochaine étape : **1. Les bases**.
- Relecture à froid avant la boucle (12 décembre) : 12 points corrigés.
  - Rohrer 2020 = 5e (j'avais écrit 4e).
  - Le teaser montrait la photo, qui ne doit apparaître qu'au lieu 4.
  - La casquette avait 3 versions : elle est accrochée au clou, et c'est Mme Niveau qui la pose sur la tête de Bolt.
  - Le skatepark « se rallumait » dès la 1re commande : maintenant 1 projecteur par commande.
  - L'ordre rampe d'Inès → atelier → skatepark est écrit.
  - Bolt « commence à calculer » à 2 moments : aligné.
  - Plan « casquette pour Bolt » : remplacé (doublon avec le diplôme).
  - Mme Ferreira perd son indice : c'est son défaut.
  - Le réglage « 1 lettre » est ambigu quand plusieurs angles ont le même sommet : 3 lettres gardées dans ce cas.
  - esbuild et `npm install` sont précisés, ainsi que l'accès « Pour l'adulte » (appui long).
  - Le `CLAUDE.md` racine disait encore « jeu en cours = chantier2.html ».
  - Bandeau « Version 1 » ajouté sur la planche.

## Tour 1 — 12 décembre 2026, 02:16 (heure de Paris) — étape 1 : les bases (faite)
**Filet de sécurité** : tâche planifiée créée (« Filet de sécurité : boucle de L'atelier du quartier », toutes les 3 heures, dans cette session). À chaque réveil, elle lit l'heure du dernier tour ici : moins de 2 heures = rien ; sinon elle relance la boucle. À supprimer quand l'étape 12 est faite.

**Fait**
- `quartier/` : `package.json` (esbuild, MIT), `.gitignore` (`node_modules/`), `build.mjs` → `jeu/quartier.html` (un seul fichier hors ligne, 102 Ko dont Lexend 52 Ko, reprise de `atelier.html`). Branché dans `publier.sh` (briques testées d'abord, sinon refus). Lien ajouté sur la page des jeux (« en construction »).
- Les briques (`quartier/src/`) :
  - `engine/geo.js` (scie, coin, polygones ; moteur de `atelier.html`), `engine/angles.js` (relations, calcul, lignes « On sait que / lien / Donc », 3 lettres ou 1 lettre), `engine/calc.js` (calcul tapé) ;
  - `scene.js` (la scène garde ses objets), `director.js` (une réplique à la fois), `camera.js` (cadre par lieu, cadre serré en portrait), `bubble.js` (une bulle à côté de ce qu'elle fait toucher, jamais sur les zones actives), `gestures.js` (glisser, toucher, appui tenu, clavier, clic fantôme), `sound.js` (bruits et bips par personnage), `bolt.js` (Bolt et 9 expressions) ;
  - `dialogs.js` (répliques en données, avec leur moment), `recipes.js` (gestes, familles, recettes vérifiées), `save.js` (`quartier-v1`, sauvegarde abîmée mise de côté), `skills.js` (19 compétences, niveaux cachés), `settings.js` (pseudo, voix seulement si une bonne voix française existe), `words.js` (6 mots par bulle, mots qui jugent).
  - Réglages : pseudo (proposé au hasard, « Un autre »), sons, bips, voix, « moins d'effets ». « Pour l'adulte » après 1,5 s d'appui : noms des angles (3 lettres / 1 lettre), calculette (jamais / après les aides / toujours), où en est chaque compétence (en mots), tout effacer (avec confirmation).
  - Tampons : le moteur (relations, calcul, lignes de rédaction) est une brique testée ; leur dessin et leur geste arrivent à l'étape 3 avec les 3 tampons.
- La scène d'essai (`essai.js`) : poser la planche → tourner le bouton de la scie à 45° (glisser, ou − / + ; garder le doigt appuyé fait défiler) → tirer la poignée → glisser la 2e pièce dans le coin → « Clac ! 45 + 45 = 90. » ou le coin qui bâille / dépasse (pointillés orange, calcul dit). Reprend au même endroit après un rechargement.

**Vérifié**
- `node quartier/tests/briques.mjs` : **1274 vérifications** (scie pour chaque angle de 30 à 89, coin, chaque « Donc » refait par le calcul, sauvegarde abîmée, compétences, metteur en scène, mots des répliques, recettes, 600 bulles placées au hasard dont 300 avec 3 zones, caméra, grammaire visuelle).
- `NODE_PATH=$(npm root -g) node tests/quartier.js` : **259 vérifications**, au doigt à 414, 320, 896 couché, à la souris à 1024 (bulles de 6 mots dans la scène et jamais sur ce qu'il faut toucher, 44 px, textes ni l'un sur l'autre ni sur le bois, doigt dessiné seulement la 1re fois, rechargement, chemin des touchers, appui tenu sur −, réglages, appui long « Pour l'adulte », tout effacer).
- Le test attrape vraiment les défauts : remis exprès « Ça ferme » sur la pièce → 4 échecs ; la bulle mal placée → 304 échecs (voir plus bas).
- Captures regardées (320, 414, 896 couché, 1024) à chaque étape de la scène.
- Partie jouée en entier comme un joueur : 45° (ça ferme), 85° (ça dépasse), 30° (ça bâille), Recommencer, Rejouer, rechargement au milieu.
- Maths refaites : 45 + 45 = 90 (ferme) ; 85 + 85 = 170 > 90 (dépasse : chaque bout est presque droit, les 2 pièces se recouvrent) ; 30 + 30 = 60 < 90 (bâille) ; la pièce coupée à 45° a pour angles 45, 135, 90, 90 (somme 360) ; « Donc ^CBD^ = 180° − 35° = 145° ».
- Mots : aucune bulle au-delà de 6 mots (compteur du jeu : mots et nombres, pas les signes ; « Ça bâille : 30° + 30° = 60°. » = 5, « Tire la poignée vers le bas. » = 6) ; aucun mot qui juge ; « établi » est dessiné et écrit sous le meuble. (J'avais d'abord écrit « 7 mots » de tête pour la bulle du résultat : recompté par le jeu, c'est 5.)

**Grille « Envie »** (scène d'essai, 1 minute ; elle sert à tester les briques, pas encore à donner envie)
1. Ennui : pas en 1 minute ; à la 2e partie, oui (même planche, même 45°).
2. Décisions : une seule vraie (la mesure de la coupe : 45 ou une autre, et le coin le dit).
3. Envie de refaire : un peu (« et à 60° ? »), mais rien ne récompense la curiosité ici.
4. Peur de rater : un peu, au moment de couper (on ne revient pas en arrière) ; rien n'est perdu.
5. À moi à la fin : rien (normal pour l'essai : les objets gardés arrivent à l'étape 3).

**Grille des 4 secondes**
- Planche : but visible (place pâle qui respire + doigt dessiné), ce qui se prend visible (la planche penchée), retour sans mot (bruit de bois, elle se pose), une seule nouveauté. ✓
- Scie : le bouton respire, − / + à côté, la mesure bleue apparaît dès qu'on tourne. ✓ (3 choses à toucher, mais elles font la même chose.)
- Poignée : seule la poignée respire (corrigé, voir plus bas). ✓
- Assemblage : la place pâle du coin + doigt dessiné. ✓
- Résultat : ✓ + « Ça ferme » + 90°, ou pointillés orange + la somme. ✓

**Mes erreurs, trouvées et corrigées**
- La bulle se posait sur la zone active quand la zone était plus grande que l'écart (304 échecs au test des briques) : elle part maintenant au-delà des zones, plusieurs zones possibles, la plus proche du point visé.
- La bulle était mesurée à son ancienne place : collée à droite, elle se serrait, puis s'élargissait une fois posée (elle mordait sur la poignée à 1024). Mesurée à 0,0 maintenant.
- Les 5 crans touchables du cadran (de 15° en 15°) se chevauchaient à 320 : retirés ; les nombres se lisent, − / + défilent quand on garde le doigt appuyé.
- Les boutons de la scène faisaient 125 px de haut à 1024 (taille dans la scène, pas à l'écran) : ~58 px partout maintenant.
- 2 choses respiraient pendant la coupe (bouton et poignée) : seule la poignée.
- Bolt était coupé au bord en portrait et ses roues sous le bas de l'écran en paysage : déplacé.
- « la table d'assemblage » était coupée en portrait et sur la mesure : enlevée.
- Un pseudo proposé dépassait 14 lettres : limite à 16.
- Un « ! » seul en début de ligne : espace insécable avant ! ? : ; ».
- La roue dentée des réglages ressemblait à un soleil : redessinée.

**Je contredis `quartier.md` (section 6), en le disant** : « expliqué une fois » ne vaut que pour la rédaction et les relations. Un geste ou un calcul (rapporteur, soustraction…) se prouve en le faisant, sinon il ne serait jamais « maîtrisé ». Écrit dans `quartier.md` et dans « Pour l'adulte ».

**Suite** : **1 bis. L'histoire** (répliques et scènes en données avec leur moment, `histoire.md` section 5 ; test de cohérence : aucun indice avant son heure, chaque indice du coffre a une seule réponse).

---

## 12 décembre 2026, 02:37 (heure de Paris) — étape 1 bis : l'histoire (faite)

**Fait**
- `quartier/src/story.js` : les 19 moments de l'histoire (rangés par ligne du tableau « Qui sait quoi » de la bible), qui parle à partir de quand (Odette : seulement ses mots écrits avant la fête), les faits (âges, durées) et leurs 9 vérifications de dates, les 5 histoires (coffre, bruits, photo, page pliée, plan 64) avec la phrase qui les pose et celle qui les ferme, 20 révélations et leurs mots clés, l'évolution de Bolt, le moment où chaque relation est apprise, les 5 indices du coffre avec leur dessin en données.
- `quartier/src/scenes.js` : 54 scènes, ~130 répliques, chacune avec son moment, son lieu, qui est là. Du teaser à la maquette de l'atelier.
- `quartier/tests/histoire.mjs` : le test de cohérence, **5163 vérifications**, lancé par `publier.sh` (refuse de publier s'il échoue). `--scenario f.md` écrit le scénario dans l'ordre pour le relire à froid.

**Vérifié**
- `node tests/histoire.mjs` : TOUT VA BIEN (5163). `node tests/briques.mjs` : 1274. Test au doigt : 259 (414, 320, 896 couché, 1024 souris). Captures regardées : identiques au tour 1 (les scènes ne sont pas encore jouées, rien n'a bougé à l'écran).
- Le test attrape vraiment les erreurs : 9 erreurs plantées dans une copie, 9 attrapées (la photo dite au lieu 3 ; la molette 2 dite au lieu 1 ; l'indice de Malik à 60 au lieu de 65 ; Odette qui parle au lieu 2 ; 3 histoires ouvertes ; le « ? » des opposés posé à côté (140°) au lieu d'en face ; « 34 ans » sans fait ; « Faux » dans une bulle ; un 70° montré au stade avant l'indice de Mme Ferreira).
- Maths refaites : rampe 180 − 35 = 145 ; molettes 180 − 130 = 50, 90 − 25 = 65, opposé 40 (et 40 + 140 = 180 : le « ? » est bien en face), F 75 (sécante recalculée : elle passe par les 2 croisements), 180 − 60 − 50 = 70 (triangle reconstruit, 3e angle mesuré : 70,0°) ; Bolt au parc 180 + 40 = 220 (sa mauvaise opération) ; stade 180 − 80 = 100 ; marché 180 − 80 − 50 = 50. Dates : 38 − 25 = 13 (Malik) ; 56 − 40 = 16 (Mme Niveau) ; Odette avait 32 ans quand Mme Niveau était apprentie, 27 ans à l'ouverture de l'atelier ; M. Diallo gardien à 35 ans ; les yeux d'Odette fatiguent depuis 3 ans, Bolt a 2 ans : elle n'a pas pu finir ses yeux.
- Mots : bulles de 6 mots au plus (9 pour les 2 marquées « longues », vérifiées utiles) ; pages écrites de 32 mots au plus, phrases de 20 ; aucun mot qui juge, ni « la règle », « le lien », « contrôle », « score » ; tampons toujours « Sur le plan », « Toujours vrai », « Donc » ; aucun adulte ne fait la leçon ; « chef-d'œuvre » expliqué la 1re fois (« prouve tout ton savoir ») ; « compagnon » jamais seul.

**La partie jouée (ici : le scénario lu à froid, comme un joueur, du teaser à la maquette)**
- Ce qui accroche : un crochet à la fin de chaque lieu (l'ami donne son dessin, la molette fait « clic ») ; les morceaux de l'étagère qui s'améliorent chaque matin ; les lunettes rondes au stade puis sur la photo ; Ginette, Mme Ferreira et son « mon chou », Nora qui vexe Bolt (vapeur).
- **4 incohérences trouvées et corrigées** :
  - Bolt découvrait 2 fois le départ d'Odette (dans le teaser il lit son mot, au prologue il « voit la lettre » et s'attriste encore) → au prologue il sort du tas de planches tombées (la fin du teaser) et dit « Elle m'a laissé un mot aussi. »
  - « Les gradins ne sont plus droits » : « droit » a 2 sens dans un jeu d'angles (angle droit) → « tout tordus » ; les morceaux de l'étagère vont de « presque juste » à « tout juste » (plus « presque droit »).
  - Le cube d'excuse était « presque droit » et « enfin réussi » → « aux coins bien droits ».
  - Bolt annonçait « 110 ! » au stade sans dessin : impossible à refaire → le plan des gradins est montré (80° → 100°), avec un nombre qui n'est pas un nombre du coffre.
- Et Bolt, qui vient de dire « Je veux passer mon diplôme ! », répondait « Mon… diplôme ? » à Mme Niveau (comme s'il ne savait pas) → « Mon diplôme ? Pour de vrai ? »
- Un défaut que le test m'a montré dans mes propres mots clés : « plis » (le secret de l'enveloppe) se trouvait dans « remplissent » (carnet du prologue) → mot entier seulement.

**Grille « Envie »** (sur le scénario ; la vraie grille viendra quand les scènes se joueront)
1. Ennui : risque dans les scènes où un adulte enchaîne 4 ou 5 bulles (M. Diallo, Mme Niveau, la photo du diplôme). À l'étape 3 : couper par un geste du joueur ou une réaction de Bolt toutes les 2 bulles.
2. Décisions : dans les scènes, seulement 4 boutons (Entrer, le pseudo, « Je m'en occupe », lâcher la voiture). Normal : les décisions sont dans les commandes (étapes 3 à 8). À surveiller : aucune scène ne doit durer plus de 30 s sans que le joueur touche quelque chose.
3. Envie de voir la suite : oui, à chaque fin de lieu (molette) et à chaque matin (étagère).
4. Peur de rater : le tournoi (Inès tombe), l'orage, la rampe qui bascule ; jamais une perte pour le joueur.
5. À moi : le cube, le trophée gravé à mon pseudo, les projecteurs rallumés, la casquette de Bolt, la maquette dans la vitrine.

**Grille des 4 secondes** : rien de nouveau à l'écran à ce tour (données seulement).

**Je complète la bible, en le disant** : `histoire.md` section 6 bis, « Les petits faits des scènes » (le mot d'Odette pour Bolt dans le teaser, Ginette, l'enseigne, les erreurs de Bolt dans l'ordre, le cube d'excuse, les morceaux de l'étagère, le pari de Nora, les mots de Mme Niveau, les nombres du coffre jamais montrés avant leur indice). Section 7 : ce que le test vérifie.

**Suite** : **2. Le style** (la page du guide de style : les personnages en pied, Bolt et ses expressions animées, les outils, un décor par lieu ; terminé quand, regardée à froid, chacun se reconnaît en silhouette et les outils ressemblent aux vrais).

---

## 12 décembre 2026, 03:20 (heure de Paris) — étape 2 : le style (faite)

**Fait**
- Les dessins du jeu en modules, un seul code pour le jeu et le guide : `src/art/kit.js` (le trait : encre chaude, 2,4 px, ombre pâle au sol, bois veiné, 5 teintes de peau, la palette de chaque lieu), `src/art/people.js` (les 10 personnages en pied + le chat, avec leur squelette pour l'animation : jambes, buste qui respire, bras qui tourne à l'épaule, yeux qui clignent), `src/art/tools.js` (7 outils), `src/art/decor.js` (7 décors), `src/art/css.js` (toutes les animations, coupées par « Moins d'effets » et par le réglage du téléphone « réduire les animations »).
- `src/bolt.js` refait (même façon de s'en servir) : **13 expressions**, chacune avec son visage, son corps et son effet (vapeur, cœurs, Zzz, goutte, frissons, notes, traits de danse).
- La page du guide : `jeu/quartier-style.html` (`quartier/style.html` + `src/style.js`, fait par le même `build.mjs`, 105 Ko hors ligne, sans lien depuis le jeu). 6 planches : le trait et les signes (8), les personnages (11), les silhouettes (11), Bolt (13), les outils (7), les décors (7).
- `tests/quartier-style.js` : **121 vérifications** à 414, 320, 896 couché et 1024.
- `tests/histoire.mjs` section 9 : le guide dit la même chose que l'histoire (chaque personnage est dans la bible, même âge, sa phrase est une vraie réplique de lui dans les scènes, 5 mots au plus, aucun mot qui juge dans les noms et les textes des outils).

**Vérifié**
- `tests/quartier-style.js` : TOUT VA BIEN (121). `tests/histoire.mjs` : 5271. `tests/briques.mjs` : 1274. Test au doigt du jeu : 259 (Bolt refait et animations déplacées : rien n'a cassé dans la scène d'essai).
- Le test attrape vraiment les erreurs, 5 plantées, 5 attrapées : Toi dessiné comme Nora (silhouettes à 100 %) ; la rangée intérieure du rapporteur à l'envers ; un décor sans cadre ; « Moins d'effets » cassé ; les pastilles 35° / 145° collées et la coche posée sur « Ça ferme » (voir plus bas).
- Maths refaites par le test : rapporteur = 181 graduations, 19 nombres par rangée, l'extérieure part de 0 à gauche, l'intérieure de 0 à droite, chaque nombre posé dans sa vraie direction ; la croix du centre est à 0,0 (le sommet). Équerre : 16 cm de 0 à 15, le 0 au coin de l'angle droit. Cadran de la scie : −45 à 45 de 15 en 15, symétrique autour de 0. Sauterelle : l'écrou est au pivot. Niveau : la bulle entre ses 2 traits.

**Regard à froid** (captures regardées : chaque planche à 320, 414 et 1024)
- **Silhouettes** (tout en noir, même hauteur, recouvrement mesuré) : les plus proches sont Nora / Toi 76 %, M. Diallo / Toi 76 %, Tom / Toi 74 % ; toutes les autres en dessous. Chacun se reconnaît à une forme : la tresse et le skate d'Inès, la casquette de Tom, le sifflet et le ballon de Malik, le dos voûté et la canne de M. Diallo, la queue de cheval et le ballon de Nora, les 2 jumeaux, le chignon et le croissant de Mme Ferreira, le niveau sous le bras de Mme Niveau, le chapeau de paille et la valise d'Odette, le sac à dos haut de Toi.
- **Outils** : ils ressemblent aux vrais (rapporteur à 2 rangées et sa croix, équerre graduée, scie à onglet avec son plateau tournant et son cadran, sauterelle et son écrou, niveau à bulle, mètre pliant, crayon plat de menuisier).
- **Bolt** : les 13 visages se distinguent à 414 ; la danse ne ressemble plus à la joie (traits de mouvement), le saut de « Surpris » n'est plus coupé.

**Grille « Envie »** : pas de jeu à ce tour (une page à regarder). Ce qui donnera envie plus tard, vu ici : Ginette (l'autocollant sur la scie), Bolt et ses 13 têtes, la vitrine avec la maquette d'escalier d'Odette.

**Grille des 4 secondes** (la page) : le but se voit (titre + une phrase par planche) ; rien à prendre sauf « Moins d'effets » (48 px, il dit s'il est allumé) ; une seule chose par carte.

**Mes erreurs, trouvées et corrigées**
- Les décors débordaient de leur carte (filet du panier, plots, arches du marché) : chaque décor a son cadre (le test l'exige).
- Le croissant de Mme Ferreira ressemblait à une feuille : redessiné en croissant. La tresse d'Inès passait sur son visage. Toi avait une silhouette trop banale : sac à dos plus haut que les épaules.
- « » » seul en début de ligne et des espaces avant « : » : espaces insécables partout dans la page.
- Le cadran de la scie : « 45 » sur un fond trop sombre et le bas coupé : socle plus clair et plus haut.
- À 414, une carte par ligne (page de 7541 px) : 2 personnages par ligne.
- Danse et Joie avaient le même visage : traits de mouvement pour la danse.
- À 320 (vu sur la capture, aucun test ne le voyait) : les pastilles 35° et 145° se touchaient, la coche était posée sur le « Ç » de « Ça ferme ». Pastilles écartées, coche au-dessus du mot (comme dans le jeu) ; **le test vérifie maintenant que, dans un dessin, un morceau qui porte un texte ne touche aucun autre morceau** (vérifié en remettant le défaut).
- La sauterelle disait d'abord son nom (« Le nom que lui donnent les menuisiers ») : elle dit d'abord à quoi elle sert.
- 3 faux défauts du test (pas du dessin), corrigés dans le test : la boîte d'un groupe tourné, −180° et 180° (la même direction), le centre de la croix.

**Je contredis `quartier.md` (section 11), en le disant** : « la fausse équerre » s'appelle **la sauterelle** (son nom chez les menuisiers). « Fausse » juge, et mon propre test des mots l'a refusé. Corrigé dans `quartier.md` (sections 5, 8 et 11).

**Suite** : **3. Découverte et prise en main** (le teaser, le pseudo et le look, la lettre, le réveil de Bolt, les 1res pages du carnet : l'angle, le degré, le demi-tour ; la rampe d'Inès avec la soustraction en 3 façons, la 1re grande victoire, puis les 3 tampons ; le coffre et son mot ; une carte simple. Terminé quand : 1re grande victoire avant la 5e minute quand je joue, « Explique autrement » marche partout, grille « Envie » écrite).

---

## 12 décembre 2026, 04:41 (heure de Paris) — étape 3 : découverte et prise en main (faite)

**Fait** (le jeu se joue du début à la carte : `jeu/quartier.html`, 220 Ko hors ligne)
- **L'accueil = le teaser** (`src/teaser.js`) : l'atelier vide, l'enseigne, Bolt éteint sous l'établi, le mot d'Odette ; « Entrer » et « Réglages ». La scène d'essai des briques ne s'ouvre plus que par l'adresse (`#essai`, pour les tests).
- **Le prologue en 17 temps** (`src/prologue.js`, `STEPS`), gardé à chaque temps (`S.pro.at`) : le pseudo et le look (peau, sweat, casquette ; « Un autre » tire un pseudo) → la lettre (on ouvre l'enveloppe au doigt) → le réveil de Bolt (il sort du tas de planches) → le coffre et son mot → les 2 équerres (« Même coin ») → la page « L'angle » → Inès et Tom arrivent → le plan de la rampe (toucher l'angle à fabriquer, le « ? » rose) → Bolt coupe à l'œil (ça ne va pas) → les pages « Le degré » et « Le demi-tour » → **le calcul 180° − 35°** → la scie (régler, tirer la poignée) → l'essai de la rampe → **la voiture de Tom saute** (1re grande victoire, un projecteur se rallume, « Encore ») → la fiche avec les 3 tampons → la carte du quartier (le skatepark allumé, les autres lieux éteints, ils le disent).
- **Le carnet d'Odette** (`src/pages.js`) : 4 pages (l'angle, le degré, le demi-tour, la soustraction), chacune **3 façons** (« Explique autrement ») et un dessin qu'on manipule ; « J'ai compris » arrive après un geste. Bouton du carnet en haut : on revoit chaque page déjà ouverte, sous son nom.
- **La soustraction en 3 façons** (`src/engine/rampe.js`) : la planche coupée (le morceau de 35°, ce qui reste), les sauts de 35 à 180 (+5, +60, +80), recoller (150 : « ça dépasse », 145 : « toute la planche »). Une réponse pas encore juste dit pourquoi, d'après le nombre tapé (`whySub`), en 3 paliers (`palier`) ; la calculette (réglage « après », par défaut) montre « = 145 » au 3e palier.
- **La scie** : cadran de 30° à 150°, nombres tous les 30°, traits tous les 5° ; − / + ; tirer la poignée coupe à l'angle réglé. Coupée à 150° : la rampe bascule, « 150 + 35 = 185 », « Recouper » (10 s, rien de perdu).
- La caméra garde le monde (`cam.world`) : jamais de vide au bord ; le saut de la voiture zoome jusqu'à 1,6 sur grand écran.

**Vérifié**
- `tests/quartier-prologue.js` (nouveau) : tout le prologue joué au doigt depuis une sauvegarde vide. 414 : **368 vérifications**, toutes les bulles lues et 1,2 s de réflexion avant chaque geste ; 320 : 339 (avec un rechargement en plein jeu, reprise à la scie) ; 896 couché : 338 ; 1024 à la souris : 367. À chaque écran : bulle dans la scène, jamais sur ce qu'il faut toucher ni sur le panneau ; rien de coupé ; cibles de 44 px ; aucun texte du dessin sur un autre ; aucun mot qui juge.
- **1re grande victoire à 3,9 minutes** à 414 en lisant tout (le plan demandait avant la 5e minute) ; 1 minute en passant les bulles.
- « Explique autrement » : chaque page, façons 1, 2 et 3, un geste dans chacune, le dessin change à chaque fois (vérifié par le test).
- `briques.mjs` : 5309. `histoire.mjs` : 5630 (répliques dites dans l'ordre de l'histoire, 6 mots par bulle, 9 au plus pour une longue). `quartier.js` (scène d'essai) : 259. `quartier-style.js` : 121 (le visage triste de Bolt a changé : toujours 13 visages différents).
- **Maths refaites** : 180 − 35 = 145 ; 35 + 145 = 180 ; 150 + 35 = 185 (la bascule) ; 35 + 5 = 40, 40 + 60 = 100, 100 + 80 = 180, et 5 + 60 + 80 = 145 (les sauts) ; chaque palier comparé au calcul du test (215, 35, 100, 150).

**Captures regardées** (toutes à 320, couché, 1024 ; à froid à 414) — **défauts vus sur les images, corrigés** :
- La bulle couvrait « Je m'en occupe » (`clearOf`) ; « Encore » / « Suite » coupés à 320 ; un fond beige au bord de la vue du saut (monde élargi) ; l'accueil couché coupé (grille à 2 colonnes) ; la liste du carnet restait visible au-dessus d'une page ouverte ; « Le carnet d'Odette » écrit 2 fois sur une page revue ; le visage « triste » de Bolt avait l'air fâché ; « Pour toi » caché par le rabat de l'enveloppe ; un point seul en début de ligne après « supplémentaires » ; les tampons sous le pli ; le pavé numérique qui débordait à 320 et « Vérifier » sous le bas de l'écran (pied du panneau collant) ; les nombres du cadran serrés à 15° ; morceau / titre et 35 / 40 qui se touchaient ; zones de toucher de 34 à 42 px à 320 (agrandies, transparentes).
- Un mot à 2 sens, trouvé en relisant : la carte disait « encore éteint », et le bouton d'avant s'appelait « Encore » (refaire le saut) → « éteint pour l'instant ».

**Grille « Envie »** (partie jouée à 414 en lisant tout, puis les captures à froid)
1. **Ennui** : pas avant la victoire (3,9 min). Le risque : le réveil de Bolt et l'arrivée d'Inès enchaînent 5 bulles courtes chacun. À mesurer à l'étape 4 : le plus long moment sans toucher.
2. **Décisions** : le look et le pseudo ; quel angle fabriquer (sur le plan) ; quand tirer la poignée (on peut couper trop tôt, et la rampe bascule) ; « Explique autrement » ou pas ; « Encore » ou « Suite ». 4 ou 5 en 2 minutes. Le calcul se cherche ; ce n'est pas une décision.
3. **Envie d'y retourner** : oui, « Encore » (la voiture refait son saut). Et la carte : 4 lieux éteints « pour l'instant ».
4. **Un peu peur de rater** : à la scie (si je coupe trop tôt, la rampe bascule). On recoupe en 10 secondes, rien n'est perdu.
5. **À moi** : mon pseudo et mon look, la rampe posée au skatepark, le projecteur rallumé, 4 pages du carnet, ma 1re fiche tamponnée.

**Grille des 4 secondes** : chaque écran a une seule chose nouvelle et ce qui se prend respire en pâle (enveloppe, mot, équerre, angle du plan, poignée, voiture, tampons). Le but se lit dans la phrase du panneau (« Touche l'angle à fabriquer. »). Le juste = coche + mot (« ✓ Juste », « ✓ Même coin »).

**Mes décisions (et pourquoi)**
- Toucher la poignée sans la tirer coupe seulement si la mesure est bonne ; la tirer coupe à n'importe quel angle. Un toucher par erreur ne gâche rien, mais une vraie coupe a sa conséquence (la bascule).
- Les nombres du cadran tous les 30° (à 15°, illisibles à 320) ; les traits gardent les 5°.
- Le guide de style dessine une vraie scie à onglet (cadran de 0 à 45 de chaque côté), Ginette dans le jeu règle l'angle du coin (30 à 150). Je garde les deux. La page « vraie vie » de la scie dira le lien : sur la vraie, on lit 35°, soit 180 − 145.
- En portrait, la scène laisse beaucoup de sol en bas (l'écran est haut, le monde est large). C'est un détail, pas corrigé à ce tour : je le reprends à l'étape 4 avec le cadrage de l'atelier.

**Suite** : **4. L'atelier et le skatepark** (le tri des chutes, le rapporteur en 4 étapes, nommer en 3 lettres, les commandes du skatepark dont une qui mélange, le tournoi de nuit, le bac à sable du skatepark, l'indice d'Inès pour le coffre. Terminé quand : toutes les commandes jouées au doigt par le test ; chaque compétence montre ses 3 façons).

---

## 12 décembre 2026, 08:53 (heure de Paris) — étape 4a : le lieu 0, l'atelier (fait)

L'étape 4 est grosse : je la coupe en 3 tours. **4a** = l'atelier (ce tour). **4b** = le skatepark (3 commandes dont une qui mélange, le banc, le vantard, le tournoi de nuit, l'excuse, l'indice d'Inès, la roue du coffre). **4c** = le bac à sable du skatepark.

**Fait** (après la carte du prologue : `jeu/quartier.html`, 258 Ko hors ligne)
- **La carte devient le centre** : l'atelier brille (le lieu qui attend) ; le toucher ouvre le lieu 0. Après, l'atelier est « rangé, son enseigne brille » et le skatepark dit « La suite arrive bientôt ».
- **Le tri des morceaux** (estimer) : 7 morceaux de bois à glisser (ou toucher le bac) dans Aigu / Droit / Obtus / Plat. Une erreur dit pourquoi d'après le bac choisi (`triWhy`), en 3 paliers (le bon bac brille, puis « Ce n'est pas grave… touche ce bac »). **Le piège** : le morceau de 84°, que Bolt a rangé à l'œil dans « Droit » (« Droit ! Ça se voit ! ») : l'équerre d'abord, elle montre l'écart (« Le 2e côté passe sous l'équerre : plus fermé »).
- **Ginette** : Bolt présente sa scie (il en est amoureux).
- **Nommer en 3 lettres** : « Passe-moi la pièce ABC ! », 3 pièces, la 3e fois les pièces ont tourné (le nom ne change pas). Erreur = « Ici, le coin est A. Dans ABC, le coin est la lettre du milieu : B. », puis les coins entourés, puis la bonne pièce brille.
- **La démo du rapporteur** : Bolt pose la croix à côté du coin (« Ça fait 105 ? »), puis lit l'autre rangée (« 120 ! Ou 60 ? »). Puis la page du carnet.
- **Mesurer 2 pièces** (120° puis 55°) en 4 étapes : plus fermé ou plus ouvert qu'un coin droit ? → glisser la croix sur le coin (aimant, loupe sous le doigt) → tourner avec le rond (le 0 sur un côté) → suivre la rangée au doigt → lire, avec **la loupe de lecture** à côté de « Je lis : ». L'aide s'efface avec la maîtrise (`rapAid`).
- **L'enseigne se rallume** (néon, Bolt danse) → **le grand cahier des plans** (5 silhouettes grises, la dernière page : un toit en pointillés et un « ? ») → la carte.
- **3 pages du carnet**, chacune en 3 façons : estimer (comparer au coin droit, les gabarits 45/90/135, l'horloge), nommer (le sandwich, suivre au doigt, la pièce qui tourne), le rapporteur (les 4 étapes, la bonne rangée, comparer).

**Vérifié**
- `tests/quartier-atelier.js` (nouveau, **315 vérifications** à chaque taille) : 414 (doigt, toutes les bulles lues, 0,9 s de réflexion avant chaque geste : **3 min 13** de jeu), 320, 896 couché, 1024 à la souris. Chaque chemin : bon bac au doigt et en glissant, 3 paliers, le piège et l'équerre, « Revoir la page » en plein tri, rechargement au morceau 6, mauvaise pièce et ses 3 paliers, la démo, les 3 façons de chaque page, l'autre rangée (60 au lieu de 120), le 3e palier (55 en rose), l'enseigne, le cahier, la carte. Compétences notées : estimer 7 (dont 4 sans aide), nommer 3, rapporteur 2, équerre 1.
- `quartier-prologue.js` repassé (373 / 345 / 342 / 373, victoire à 3,9 min) ; il touche maintenant l'atelier sur la carte. `briques.mjs` 5440 (section 13 : le tri, nommer et le rapporteur refaits sans le jeu), `histoire.mjs` 6733, `quartier.js` 259, `quartier-style.js` 121.
- **Maths refaites** : 7 morceaux = 30, 150, 90, 120, 84, 180, 60 → Aigu 3 (30, 84, 60), Droit 1, Obtus 2, Plat 1 ; pièce 1 : côtés à 0° et 120° → 120° ; pièce 2 : côtés à 180° et 125° → 180 − 125 = 55° ; « l'autre rangée » : 180 − 120 = 60 et 180 − 55 = 125 ; la démo : 180 − 60 = 120.

**Captures regardées** (les 4 tailles) — **défauts vus, corrigés** :
- Le chapeau de ^ABC^ était dessiné comme un « v » (dégradés inversés) et ne couvrait que le milieu du nom.
- Le fil de la lampe passait sur « Odette » de l'enseigne (bug du décor depuis l'étape 2).
- La pièce de la démo cachée sous le rapporteur ; les lettres des pièces tournées l'une sur l'autre (rotations recalculées) ; « ABC » sur « toujours » (façon 3).
- **Les nombres du rapporteur se touchaient** (« 100110120 » en continu, mesuré : 1 d'écart sur 20) → police plus petite (3 d'écart), et la **loupe de lecture** pour les téléphones : à 320, 10° = 18 px.
- Au 3e palier, « on lit 55, entouré » : il n'y a pas de « 55 » écrit sur un rapporteur → un trait rose sur la graduation et une étiquette « 55 » au bord, « en rose ».
- Le néon posé sur l'enseigne du décor : 2 « L'atelier d'Odette » l'un sur l'autre (le texte du décor s'efface dessous).
- Zones à toucher de 42 et 43 px à 320 (points de la façon 2, rond pour tourner, rond bleu) → 44 et plus.
- Le test lui-même : `page.$eval` cherchait un bouton puis le mesurait en 2 allers-retours ; entre les deux, une animation redessinait le panneau (« invisible » au hasard). Mesuré en une fois maintenant ; et le contrôle des chevauchements ne compte plus les textes cachés.

**Mots relus**
- « **chute** » (le mot du métier pour un morceau qui reste) a un autre sens dans un jeu : tomber. « Les chutes de Bolt », pour un élève qui ne connaît pas le mot, ce sont les fois où Bolt tombe. → « **morceau** » partout où le joueur le lit (le tri, la page de la soustraction).
- La scène disait « le skatepark à moitié allumé » ; la carte montre 1 projecteur sur 4 → corrigé.
- Bulles : 6 mots au plus (la plus longue : « J'ai tout trié. À l'œil ! »). Aucun mot qui juge (vérifié à chaque écran par le test).

**Grille « Envie »** (la partie jouée par le test à 414 en lisant tout, puis les captures à froid)
1. **Ennui** : le plus long moment sans toucher = la démo de Bolt (3 bulles, environ 10 s). Ça passe parce qu'il se trompe (on attend la bêtise). Le risque : la page « estimer » arrive tout de suite après 2 bulles ; c'est de la lecture avant le 1er geste du lieu. Elle a un geste dans chaque façon, mais je la surveille.
2. **Décisions** : quel bac (et glisser ou toucher), croire Bolt ou poser l'équerre, quelle pièce, plus fermé ou plus ouvert, où poser la croix et comment tourner, quel nombre lire. 6 ou 7 en 2 minutes.
3. **Envie d'y retourner** : le cahier des plans gris avec son « ? » et le skatepark qui attend sur la carte. C'est l'appel de la suite. Pas encore de « refaire » dans l'atelier lui-même (le bac à sable viendra en 4c).
4. **Un peu peur de rater** : le morceau de 84° (Bolt a l'air sûr de lui) et le 1er rapporteur (2 rangées). Rien n'est perdu : un morceau mal rangé revient au milieu.
5. **À moi** : l'atelier rangé (les morceaux restent dans les bacs), l'enseigne rallumée, 3 pages de plus dans le carnet.

**Grille des 4 secondes** : chaque panneau a sa phrase en gras (« Glisse le morceau dans son bac. », « Touche la pièce que Bolt demande. », « 1. Glisse le rapporteur : la croix sur le coin. »), ce qui se prend respire (la croix, le rond pour tourner, le rond bleu) ; le juste = ✓ + mot ; le pas encore juste = cadre orange en pointillés. Une seule nouveauté par écran, sauf le rapporteur : 4 étapes, mais numérotées et une à la fois.

**Mes décisions (et pourquoi)**
- Le rapporteur du jeu garde le 0 de la rangée du dehors à gauche (comme le guide de style). `quartier.md` disait l'inverse : corrigé là-bas, avec la raison.
- La loupe de lecture est à côté de la case, pas sur la figure : sur un téléphone, le panneau défile et la figure sort de l'écran quand on tape ; la loupe, elle, reste à côté du nombre qu'on écrit.
- La démo de Bolt (dans la scène) n'a pas de loupe : on y lit seulement 2 nombres, entourés en rose.

**Pas encore fait (noté pour la suite)**
- **Le cadrage en portrait** : sur un téléphone tenu droit, le bas de la scène est du sol (l'écran est haut, l'atelier est large). Noté à l'étape 3. Je le reprends en 4b, avec les cadres du skatepark, et je mesure la part de sol dans le test.
- La démo à 320 : les nombres non entourés sont très petits (ils ne servent pas à lire).

**Suite** : **4b. Le skatepark** (3 commandes dont une qui mélange, le banc, le vantard, le tournoi de nuit, l'excuse, l'indice d'Inès, la roue 1 du coffre = 50 ; le cadrage portrait).
