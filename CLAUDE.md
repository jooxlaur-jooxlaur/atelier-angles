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
- Notation du cours : (d), (d'), (∆) ; la bissectrice est une droite.
- Aucune donnée d'élève ne quitte l'appareil (prénom ou initiales seulement, en local).

# Atelier des fractions (5e) — appli séparée

Fractions simples et écriture décimale (automatismes du cahier : [1/2] = [5/10] = 0,5 ; [5/2] = 2 + [1/2] ; [10/8] = [1250/1000] = 1,25…). Mêmes outils prof / AESH / élève que les angles.

- **Pas encore intégrée à l'Atelier des angles** (choix de l'utilisateur) : aucun lien depuis l'appli angles. Elle vit à part, à l'adresse `…/atelier-angles/fractions/`. L'intégrer seulement quand l'utilisateur le demandera.
- `source/fractions/atelier-fractions.html` : LE fichier source. Dossier `fractions/` à la racine : fichiers générés, ne pas les modifier à la main.
- Tester depuis `source/fractions/` : `node tests/check.js` (calculs, exercices générés, tous les boutons, parcours, contrôle blanc à 20/20, fiche papier, sauvegarde).
- Publier : `bash source/fractions/publier.sh` (hors ligne, PDF 2 pages A4, app installable, copiés dans `fractions/`), puis commit et push sur `main`.
- Les deux applis partagent le même site : chaque service worker ne vide que ses propres caches (`angles-…`, `fractions-…`), et celui des angles ignore `/fractions/`. Les clés de stockage local sont séparées (`angles-…` / `fr-…`, `fractions-…`).
- Code couleur fixe : haut (numérateur) orange, bas (dénominateur) bleu, × et ÷ violet, dixièmes rose, centièmes vert, millièmes sarcelle.
- Tout est paramétrable par l'adulte, sans toucher au code :
  - « Les calculs du prof » (Préparer le contrôle) : un calcul par ligne, `?` là où l'élève répond (`1/2 = ?/10`, `5/2 = ? + ?/2`, `3/4 de 20`, `comparer 3/4 et 5/8`, question libre `… | réponse`). Lu par `parseCalc` ; ajouter un format = l'ajouter là, dans `CALC_EX` et dans `tests/check.js`.
  - Saisie libre dans chaque notion (« Ta fraction ») + « Garder comme exemple » : `FREEDEF`, exemples dans `STORE[id].ex`.
  - Réglages des exercices (longueur du contrôle blanc et de l'entraînement, niveau, indices) et liste « par cœur » modifiable : clé `fractions-reglages-v1`, exportée/importée avec la sauvegarde.
  - Envoyer les calculs par un lien (`…#calculs=` + base64url) : seulement les calculs, jamais de donnée d'élève.
- Aides à la compréhension et au suivi :
  - « Séance du jour » (en tête de Préparer le contrôle) : échauffement par cœur, erreurs d'avant, notion la plus faible.
  - Chaque question a une graine (`seed`) : une question ratée est gardée par élève (`p.err`, 20 max, en local) et reposée à l'identique. Une question ratée en séance revient (une nouvelle, du même type) en fin de série.
  - Correction en image (`visHTML`) : barres « ta réponse / la bonne réponse ». Toute nouvelle question à réponse numérique doit avoir `vis` (voir les fabriques `MK`).
  - Jeu « Place-la sur la droite » (page Par cœur) et minuteur visuel (Réglages, clé `fr-timer`).
  - « Acquis » = au moins 3 réponses et 80 % de réussite sur les 5 dernières.
  - Notion « Des tablettes au tableau » (`tableau`, Partie 2, avant le carré de 100) : le pont entre le coloriage (ce que l'élève sait faire) et l'écriture décimale. L'élève colorie, puis tablettes pleines → colonne u, le morceau mesuré avec une règle en 10 → dixièmes, le bout qui dépasse à la loupe → centièmes (millièmes pour les huitièmes), lecture du tableau c | d | u , 1/10 | 1/100 du cahier (virgule sur le trait), puis « Comme le prof » (×k = recouper chaque part en k, tables utiles 5×2, 25×4, 125×8). Fractions non décimales (7/3) : étape « Jamais pile », on garde q + r/d. Étapes : `tabSteps(n,d)` ; frise de pastilles, seule l'étape en cours est ouverte (le dessin reste à l'écran sur téléphone).
  - Feuille à imprimer « tablettes + tableau » (carte adulte sous la notion `tableau`, `setupTabPrint`) : liste de fractions (10 max, bas 2 à 12, 4 tablettes max), aides règle/loupe, ligne « comme le prof », corrigé à la fin. Réglages `tabSheet`, `tabAid`, `tabProf`, `tabCorr` dans `fractions-reglages-v1` (une sauvegarde sans ces clés ne les écrase pas). Imprimer = `#tab-print` + `body.print-tab` ; Enregistrer = fichier HTML autonome avec bouton Imprimer.
