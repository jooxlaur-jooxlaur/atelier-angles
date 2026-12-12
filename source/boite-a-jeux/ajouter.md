# Enrichir la boîte

Lu **seulement** pour ajouter quelque chose à la boîte (pas pour créer un jeu). Écrit le 12 décembre 2026.

## 1. Où ranger une nouvelle chose

Se demander **de quoi elle parle**, pas d'où elle vient (un même livre donne des idées pour plusieurs fichiers) :

| Elle parle de… | Fichier |
|---|---|
| la tête du joueur : motivation, attention, mémoire, émotions, apprendre, idées reçues | `joueur.md` |
| le jeu lui-même : boucles, phases, choix, difficulté, histoire, ennui | `conception.md` |
| un outil, un moteur, du code, le hors ligne | `technique.md` |
| l'apparence, les images, les sons, les mouvements | `style.md` |
| construire, tester, vérifier | `verifier.md` |
| une erreur déjà faite, qui peut revenir dans un autre jeu | `lecons.md` |
| une grille, une méthode ou une étude citée | une fiche dans `grilles.md` (en plus du fichier où elle sert) |
| ce qu'il faut faire à chaque étape | `SKILL.md` (le sommaire : y toucher le moins possible) |

## 2. Les règles pour chaque ajout

1. **Vérifier d'abord** : la source ouverte ou trouvée par une vraie recherche. Sinon, elle va dans « À vérifier avant de s'en servir (⏳) » du fichier, jamais dans le reste.
2. **Le niveau de preuve** (🟢 🟡 ⚪ ❌ ❓ ⏳) et la **date** de vérification ; sa fiche dans `grilles.md`.
3. **Ce que ça change dans le jeu**, en une phrase (« Dans le jeu : … »). Une idée qui ne change rien à ce qu'on fait n'a pas sa place.
4. **Court** : un fichier ne dépasse pas environ 150 lignes (sauf `lecons.md`, dont on ne lit que les familles utiles : au-delà de 300 lignes, un fichier par famille). Au-delà, le couper en 2 fichiers par sujet, et ajouter le nouveau fichier au tableau de `SKILL.md` (section 0) avec l'étape où il se lit.
5. **Pas de doublon** : chercher le mot dans tous les fichiers avant d'écrire. Une idée vit à un seul endroit ; les autres fichiers renvoient vers elle.
6. **Une décision qui change** : corriger l'ancien texte partout, jamais 2 versions qui se contredisent.
7. **Jamais** de donnée de joueur (prénom, photo, copie d'élève), ni de mot de passe, ni de clé.
8. **Relire à froid** avant d'enregistrer : chiffre recompté par un outil, citation exacte, interprétation dite comme telle.

## 3. Une leçon (`lecons.md`)

- Seulement après une **vraie** erreur, qui (1) n'est pas déjà dans les listes d'experts, (2) peut revenir dans un autre jeu.
- Dans sa famille. 4 lignes : la situation (en gras, avec la date), le piège, la parade, le test qui l'attrape.

## 4. Un livre (fiche de lecture)

- **Le livre lui-même n'entre jamais dans la boîte** (droits d'auteur ; le dépôt est public). Ni copie, ni longs passages.
- Une fiche par livre : `livres/<auteur>-<titre-court>.md` : titre, auteur, édition, année ; puis les idées **dites avec ses propres mots**, chacune avec son numéro de page ou de chapitre.
- Chaque idée utile est **rangée dans le bon fichier** (section 1), en une ou 2 lignes, avec un renvoi à la fiche (« Schell, p. 112 ; fiche : `livres/schell-art-of-game-design.md` »).
- Un livre n'est pas une étude : niveau 🟡 (pratique de pros) en général, sauf si l'auteur cite une étude qu'on a vérifiée.
- Un fichier protégé contre la copie (DRM) ne peut pas être lu ; ne jamais enlever la protection.

## 5. Après l'ajout

- Mettre à jour la date « Vérifié le » en tête du fichier touché.
- Si un fichier ou une étape change : mettre à jour le tableau de `SKILL.md`.
