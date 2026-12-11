# Prendre du recul sur le jeu (12 décembre au soir)

> Demande de l'adulte : « prends du recul avant. Sois un concepteur de jeu très expérimenté, et un codeur d'app très expérimenté. Vois au-delà de ce qu'on s'est dit. Pense à long terme. »
> Ce document passe avant la section 12 de `plan-decoupe.md` (le plan de la version 3) : il la garde en grande partie, mais change l'ordre et 2 décisions (section 5).

## 1. Ce que je vois en regardant tous les essais d'un coup

- **11 versions en 3 jours** (8 jeux d'avant, puis l'atelier v1 et v2, et la v3 prévue). Chaque version changeait **tout à la fois**. Résultat : impossible de savoir quel changement a marché.
- Chaque retour de l'adulte = 10 à 12 lignes. J'ai corrigé **ligne par ligne**, c'est-à-dire les symptômes.
- Mais les mêmes **3 causes** reviennent dans presque tous les essais :
  1. **Trop à la fois** : « 2 cercles d'un coup », « tout le texte au même moment », « trop de lecture ».
  2. **Des mots de prof, pas de joueur** : « le lien », « c'est plein », « justifier ».
  3. **Un signe qui veut dire 2 choses** : les pointillés (« pose ici » et « pas encore juste »), le contour de l'équerre (« pose-la ici » ou « 2e équerre ? »).
- Ces 3 causes ne viennent pas de l'atelier. **Elles viennent de ma façon de construire** (sections 2 et 3). Si je ne change pas la façon, la v3 aura les mêmes défauts à d'autres endroits.

## 2. Le regard du concepteur de jeu

### 2.1 Le geste de jeu doit être le geste de maths, et rien d'autre au même moment
- La recherche le mesure : quand les maths **sont** le geste du jeu, les élèves apprennent plus et jouent plus longtemps de leur plein gré (Habgood et Ainsworth, 2011, jeu « Zombie Division » : environ 7 fois plus de temps de jeu volontaire avec la version où le calcul est le geste).
  - Couper le bois à un angle = un vrai geste de maths. C'est le bon cœur. On le garde.
- Les tampons « On sait que / le lien / Donc » posés **au milieu** du geste ne sont pas un geste de menuisier. Ils servent de **péage** devant la scie. Toute la confusion des essais n° 5 et 5 bis est là : 2 ronds, « le lien », 4 tampons qui se ressemblent.
- **Ce que je propose** :
  - pendant qu'il fabrique, le joueur ne voit que **le bois, l'angle, le nombre** ;
  - la rédaction vient **à la fin de chaque objet** : une « fiche de chantier » d'une minute, avec l'aide qui s'estompe (prévue en section 8.2 du plan : écrite seule, puis une ligne à trouver, puis à ranger, puis sur papier) ;
  - « aucune réussite au hasard » reste vrai : c'est **le calcul** qui ouvre la scie (le croquis n'est pas à l'échelle), plus les tampons.

### 2.2 Un seul geste nouveau par objet
- Les bons jeux apprennent une chose à la fois. Nintendo le fait en 4 temps : on la **découvre** sans risque, on la **pratique**, une **surprise** la change, on la **maîtrise**.
- Le cadre de la v2 apprenait **8 choses en 3 minutes** : tampons, bouton de scie, graduation, poignée, angle obtus, butée, coupe d'essai, assemblage.
- **Ce que je propose** : un objet = un geste nouveau, le reste est déjà connu.

| Objet | Le seul geste nouveau | La notion |
|---|---|---|
| Cadre photo | tourner la lame de la scie | coupé en 2 (bissectrice), 180° sur un bord droit |
| Étagère | mesurer au rapporteur | complémentaires (90°) |
| Tréteau en X | faire tourner d'un demi-tour | opposés par le sommet |
| Rampe de skate | poser l'équerre | angle droit, supplémentaires |
| Parquet en chevrons | retourner la pièce | alternes-internes (le Z), correspondants |
| Nichoir (toit) | mettre les 3 coins côte à côte | triangle (180°) |
| Rosace avec les chutes | faire le tour | 360° |

### 2.3 La « caméra » fait le dosage
- Aujourd'hui, toute la scène est à l'écran tout le temps : coin, joint, tampons, scie, fiche, bulle. L'œil ne sait pas où aller.
- Les jeux règlent ça avec la caméra : **elle s'approche de la seule chose à faire**, le reste est plus pâle ou hors de l'écran.
- Ça règle d'un coup « 2 cercles en même temps » et « le texte cache l'image » : il n'y a qu'une zone active, la bulle va dans la place qui reste.
- Le Tableau de l'appli le fait déjà (`guideZoom`) : la figure va sur les angles de l'exercice.

### 2.4 Le son et la vibration disent « juste » avant les mots
- « Clac » quand la pièce rentre, frottement quand elle bâille, petit bruit de bois quand on coupe.
- Moins de lecture pour un joueur dys : il **entend** que c'est juste, puis il voit le mot.
- Sons fabriqués dans le navigateur (pas de fichier), sans voix, avec un bouton pour couper le son. La voix reste coupée par défaut.
- Vibration courte sur Android (l'iPhone ne la permet pas).

### 2.5 Ce qui le fera revenir : à lui, et libre
- Ses jeux (Minecraft, Roblox, Fortnite) ont un point commun : **on construit ce qu'on veut, et ça se voit**.
- **Personnaliser** : couleur du bois, peinture, l'écusson de son club, la photo du cadre (déjà là). Ça coûte peu à faire et ça rapporte beaucoup.
- **L'atelier libre**, une fois quelques objets finis : le bac de chutes, il assemble ce qu'il veut (une rampe, une étoile). Les angles doivent fermer : les maths restent obligatoires, mais c'est **son** projet.
- Le patron imprimable : refaire l'objet en carton, en vrai.

### 2.6 La répétition : participer aux décisions, pas aux corvées
- V1 : tout se faisait seul (« j'aurais aimé participer »). V2 : tout à la main, 3 fois le même côté (ennui vers la 3e minute, d'après ma grille « Envie »).
- **Le juste milieu** : le 1er côté à la main ; pour les 3 autres, « même réglage » → un seul geste, et ils sont coupés vite.

## 3. Le regard du codeur d'app

### 3.1 La scène est redessinée en entier à chaque geste
- Mesuré dans `atelier.html` : `render()` réécrit **toute la scène** à chaque fois (`L-scene.innerHTML = …`).
- Conséquence 1 : tout apparaît **d'un coup**. Doser coûte cher, chaque animation est bricolée à part (`tween`).
- Conséquence 2 : un objet ne peut pas « voler » du dessin à la fiche, il est refait ailleurs.
- **Ce que je propose** : une **scène qui garde ses objets**. La planche, la lame, la bulle restent les mêmes éléments ; on les fait bouger, apparaître, clignoter (animations du navigateur, rien à ajouter).

### 3.2 Un « metteur en scène » qui ne laisse passer qu'une chose à la fois
- Chaque apparition (bulle, ligne, nombre, flèche) passe par une **file d'attente**.
- Il en montre une, attend un temps de lecture qui dépend du nombre de mots, puis la suivante.
- Ainsi, « une chose à la fois » n'est plus une règle à respecter : **le code ne peut pas faire autrement**.

### 3.3 Les objets écrits en données, pas en code
- La v2 a **29 étapes codées à la main** (16 pour le cadre, 13 pour l'étagère). Un nouvel objet = un nouveau petit jeu, de nouveaux bugs, un nouveau test.
- **Ce que je propose** : 8 gestes codés et testés une fois (poser, tourner la lame, couper, essayer, mesurer, calculer, choisir dans le bac, assembler). Un objet = **une recette** : la liste de ses étapes.
- 20 objets = 20 recettes, pas 20 petits jeux. Le test joue chaque recette tout seul.
- Le même moteur pourra servir à d'autres chapitres (couper une planche en parts = les fractions), comme prévu en section 8.4 du plan.

### 3.4 Une grammaire visuelle écrite, et vérifiée par le test
Un dictionnaire des signes, valable pour tout le jeu :

| Signe | Veut dire | Jamais |
|---|---|---|
| ombre pâle qui respire | pose ici | pointillés |
| pointillés orange | pas encore juste | « pose ici » |
| orange | donné | — |
| bleu | trouvé par toi | — |
| rose « ? » | à trouver | — |
| ✓ + mot (+ vert) | juste | la couleur seule |
| doigt dessiné | le geste à faire | — |
| une bulle | la seule consigne | 2 bulles |

- Mêmes couleurs que le Tableau de l'appli (les 4 états d'un angle). Le jeu ne renvoie jamais vers l'appli, mais l'élève retrouve le **code du cours**.
- Le test le vérifie : pas de pointillés sur un « pose ici », une seule nouveauté à la fois, bulle de 6 mots au plus, jamais posée sur la zone active.

### 3.5 Le code en petits fichiers, un seul fichier à la fin
- Même méthode que le nouveau Tableau (`source/proto/` : petits fichiers, `esbuild` les assemble en **un seul fichier hors ligne**).
- **Le moteur** (géométrie, calcul exact) est testé seul : il ne casse pas quand le dessin change.
- **Les recettes** sont testées automatiquement.
- Aujourd'hui, chaque nouvelle version oblige à réécrire tout le test (`tests/atelier.js`).

### 3.6 Plus tard : un journal local
- Le jour où l'élève jouera vraiment (pas un test) : un **journal sur l'appareil**, lisible par l'adulte. Il dit où il a hésité et combien d'aides il a prises.
- Rien ne quitte l'appareil.

## 4. Notre méthode de travail

- **Changer une chose à la fois, et comparer.** Un « labo du jeu » avec un interrupteur Façon A / B / C, comme le labo des gestes (qui a marché).
  - Exemple, la scie :
    - A = tourner la lame ;
    - B = tracer le trait de coupe au doigt ;
    - C = choisir l'angle sur un rapporteur posé sur la planche.
  - Tu essaies les 3 en une minute, et tu choisis.
- **Un petit film avant de coder un objet** : 20 secondes où la scène se joue seule, exactement comme le joueur la verra. Tu dis oui ou non en 20 secondes. Changer un film coûte bien moins cher que changer un jeu.
- **Beau après juste** :
  - le style est fixé maintenant (palette, bois veiné, ombres, traits des icônes) ;
  - les finitions viennent quand le geste est validé (sinon on jette du dessin).
- **« C'est bon » se mesure** :
  - tu joues 2 minutes sans te demander « je fais quoi ? » ;
  - la grille des 4 secondes passe à chaque écran.

## 5. Ce qui change dans le plan de la version 3 (`plan-decoupe.md`, section 12)

- **Gardé** :
  - une chose à la fois ;
  - aide au calcul graduée ;
  - « pose ici » = ombre pâle ;
  - le rapporteur qui reste ;
  - les mots de joueur ;
  - le stock de planches unique avec le chariot ;
  - la carte « commande » ;
  - le bois veiné.
- **Changé (2 décisions)** :
  1. Les tampons et la rédaction **sortent du geste** : fiche de chantier à la fin de l'objet, avec l'aide qui s'estompe. C'est le calcul qui ouvre la scie.
  2. **Le moteur d'abord** : la v3 se construit sur les fondations de la section 3, pas sur le code de la v2.

## 6. Feuille de route

| Étape | Ce que tu reçois | Ce que tu décides |
|---|---|---|
| 0. Fondations | scène qui garde ses objets, metteur en scène, caméra, recettes, grammaire + test. Rien de nouveau à jouer, sauf le cadre refait dessus. | rien (je vérifie seul) |
| 1. Labo de la scie | la scie seule, Façon A / B / C | quelle scie |
| 2. Le cadre v3 | le cadre complet avec la scie choisie, les sons, la fiche de chantier à la fin | on continue ? |
| 3. L'étagère | 1 geste nouveau : mesurer | — |
| 4. À lui | personnaliser, atelier libre avec les chutes | — |
| 5. Ensuite | un objet = une notion, jusqu'à tout le chapitre (tableau de 2.2) | — |

## 7. Ce que je ne sais pas (les risques, dits franchement)
- **Le vrai joueur n'a jamais joué.** Ton ressenti d'adulte est la meilleure mesure qu'on a, mais ce n'est pas le sien. Le journal local (3.6) aidera plus tard.
- **Téléphone en portrait** : un établi y est à l'étroit. La caméra aide, mais il faudra peut-être conseiller la tablette ou le téléphone couché.
- **La fiche de chantier à la fin** : la rédaction risque de paraître détachée du geste. Le labo peut le tester (rédaction pendant ou après).
- **L'étape 0 ne montre rien de nouveau** : un tour sans nouveauté visible. C'est le prix pour ne pas refaire les mêmes erreurs à chaque objet.

## 8. Relecture (mes propres erreurs, corrigées)
- « 7 fois plus de temps de jeu » : chiffre de mémoire de l'étude Habgood et Ainsworth (2011), pas revérifié ici (pas d'accès au texte). L'ordre de grandeur est sûr ; le chiffre exact, à vérifier.
- « 8 choses en 3 minutes », « 29 étapes » : comptés dans la v2 (`setPh`, liste des phases), pas estimés.
- « 11 versions » : 8 jeux d'avant + atelier v1, v2, v3 prévue (`REPRISE.md`, `fiches/porte-7.md`).
