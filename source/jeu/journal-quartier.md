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
