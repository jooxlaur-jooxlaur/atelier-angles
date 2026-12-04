# Atelier des angles (5e)

Appli pour expliquer le chapitre des angles en 5e, utilisée par des AESH avec un élève : figures à manipuler, parcours pas à pas, « Préparer le contrôle » (test, entraînement, contrôle blanc), fiche mémo.

## Où est quoi
- `source/atelier-angles.html` : LE fichier source (HTML, CSS et JS dans un seul fichier). C'est le seul à modifier.
- Racine du dépôt (`index.html`, `sw.js`, `manifest.webmanifest`, icônes, `fiche-memo-angles.pdf`) : fichiers générés, publiés par GitHub Pages. Ne pas les modifier à la main.
- La même appli est aussi publiée comme artifact claude.ai : https://claude.ai/artifact/BnXbfbiffG1fWMC371cFCg (republier `source/atelier-angles.html` avec l'outil Artifact, même URL).

## Reconstruire et publier
1. Modifier `source/atelier-angles.html`.
2. Tester depuis `source/` : `node tests/prep1.js` (crée test.html et vérifie les exercices), puis `node tests/prep9.js`, `node tests/prep4.js`, `node tests/touch.js`, `node tests/check3.js`, `node tests/coherence.js`.
3. `bash source/publier.sh` : version hors ligne, PDF (2 pages A4), app installable, copiés à la racine.
4. Commit et push sur `main` : GitHub Pages publie en 1 à 2 minutes. Les tablettes prennent la nouvelle version à leur prochaine ouverture avec internet.

## Règles de l'appli
- Tout doit rester épuré et clair, pour l'adulte comme pour l'élève : un écran = une action principale.
- Notation du cours : (d), (d'), (∆) ; la bissectrice est une droite.
- Aucune donnée d'élève ne quitte l'appareil (prénom ou initiales seulement, en local).
