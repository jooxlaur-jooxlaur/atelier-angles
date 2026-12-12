# Le style et les ressources

Lu à l'étape 5. Vérifié le 12 décembre 2026. Niveaux de preuve : `grilles.md`.

## 1. Le style : 3 planches

- Méthode « Style Tiles » (Samantha Warren, 2012) : **3 planches très différentes**, chacune avec de vrais éléments du jeu (un bouton, un texte, un personnage ou un objet, un retour de réussite, un retour d'erreur), pas une image d'ambiance.
- Chaque planche part du joueur et de la conception (`jeu.md`, parties 1 et 3) et dit pourquoi.
- Ensuite seulement : les exemples que la personne aime, pour départager (règle d'or 6 : pas d'ancrage).
- Le style choisi est écrit au format **design tokens** (format stable du groupe Design Tokens du W3C, 2025.10) : couleurs, polices, tailles, arrondis, ombres, durées d'animation. Changer de style = changer ce fichier.
- Les règles du style dépendent du joueur. Exemple, joueur fragile : erreur en orange, jamais en rouge ; la réponse juste dite par une forme et un mot, pas seulement une couleur.

## 2. Les ressources (images, sons, mouvements)

Demander d'abord à la personne : packs existants, images fabriquées par IA, ou les deux ? Puis, dans cet ordre : packs existants, fabrication par IA si rien ne convient (règle d'or 1).
- **Objets 3D, décors, personnages** : Kenney, KayKit, Quaternius (libres de droits, CC0 : relire la licence de chaque pack) ; Poly Pizza (licence différente selon l'objet).
- **Images 2D, sons, musiques** : Kenney (CC0) ; itch.io (filtre CC0) ; OpenGameArt et Freesound (licence différente selon la ressource).
- **Sons fabriqués sur mesure** : jsfxr (on choisit « explosion », « saut »… et on écoute).
- **Mouvements** : easings.net (chaque courbe de mouvement est animée ; non revérifié le 12/12/2026).
- **Fabriqués par IA** (payant possible) : par exemple Scenario (images 2D), Meshy (objets 3D) ; non vérifiés le 12/12/2026. Vérifier la licence d'usage et que les images vont ensemble.
- **« Juice »** (secousses, éclats, rebonds qui rendent un geste agréable) : à tester sur le joueur, pas à empiler (`grilles.md`).

## 3. Garder les ressources

- Chaque ressource gardée est **téléchargée dans le projet** (un site peut la retirer).
- Notée dans `CREDITS.md` : nom, auteur, lien, licence.

## 4. La sortie de l'étape 5

La partie 5 de `jeu.md` : les 3 planches (captures), celle choisie et pourquoi, le fichier du style, `CREDITS.md`. La personne dit oui.
