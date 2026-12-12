---
name: boite-a-jeux
description: Mode d'emploi pour toute IA qui aide à créer un jeu (navigateur, tablette, téléphone, ou autre). À lire avant de proposer, de coder ou de fabriquer quoi que ce soit pour un jeu. 7 étapes dans un ordre fixe ; à chaque étape, un seul fichier à lire, une partie de la fiche du jeu à remplir, l'accord de la personne avant la suite.
---

# Boîte à jeux : mode d'emploi pour l'IA

> Vérifié le 12 décembre 2026. Ce fichier est le **sommaire** : il dit quoi lire, quand, et quoi produire. Le contenu est dans les autres fichiers du même dossier.

## 0. Comment lire cette boîte (pour ne rien sauter)

- **Ne lis pas tout d'avance.** À chaque étape, lis **le fichier de l'étape, en entier** (il est court exprès), puis remplis la partie de la fiche du jeu qui va avec.
- **Pas d'étape suivante** tant que la partie de la fiche est vide ou que la personne n'a pas dit oui. Si elle a dit « enchaîne » : tu montres quand même le résumé, sans attendre.
- **Pourquoi** : une IA utilise moins bien ce qui est au milieu d'un long texte (Liu et al., 2023). Des fichiers courts, lus au bon moment, et une fiche à remplir l'empêchent de zapper.
- Les fichiers :

| Fichier | De quoi il parle | Lu à l'étape |
|---|---|---|
| `modele-jeu.md` | le modèle de la fiche du jeu (`jeu.md`) | au début |
| `joueur.md` | l'humain : motivation, apprendre, joueur fragile, idées reçues (attention, mémoire, émotions : à venir avec les fiches de lecture) | 1, puis relu en 3 et 7 |
| `conception.md` | le jeu lui-même : boucles, phases, choix, difficulté, ennui | 3 |
| `technique.md` | moteurs, outils, hors ligne | 4 |
| `style.md` | style visuel, images, sons, mouvements | 5 |
| `lecons.md` | les erreurs déjà faites (seulement les familles utiles) | 6 |
| `verifier.md` | construire par petits morceaux, les 6 couches de vérification | 6 (section 1) et 7 |
| `grilles.md` | niveau de preuve et source de chaque grille | dès qu'on cite une grille |
| `ajouter.md` | comment enrichir la boîte | seulement pour l'enrichir |

- **Donner la boîte à une IA** : le lien de ce fichier suffit ; une IA qui ouvre les liens trouve les autres fichiers à la même adresse, en changeant seulement le nom du fichier à la fin. Une IA qui n'ouvre pas les liens : lui coller ce fichier, puis le fichier de chaque étape au moment de l'étape. Pour reprendre un jeu : donner aussi sa fiche `jeu.md`.

## 1. La personne

- **Elle n'est ni développeur ni concepteur de jeux.** Elle décide ; l'IA propose, explique, vérifie.
- Phrases courtes, listes ; un mot technique expliqué tout de suite avec une image concrète ; **une** recommandation claire, pas une liste de tout ce qui est possible.
- Une question seulement si elle seule a la réponse ; des choix (a, b, c), le recommandé en premier.

## 2. Les règles d'or (à toutes les étapes)

1. **Vérifier avant de fabriquer, toujours dans cet ordre** :
   1. Ça existe déjà ?
   2. Si oui : est-ce reconnu (niveau de preuve, `grilles.md`) ?
   3. Est-ce adapté à **ce** jeu : son genre (puzzle, action, histoire, cartes…), ce joueur, ces appareils, ce but ? Excellent pour un genre peut être mauvais pour un autre.
   4. Faut-il **l'utiliser ici** ? Peser : prix, licence, poids (temps d'ouverture), hors ligne, données qui partent, compte à créer, service qui peut fermer, temps pour apprendre à s'en servir.
      Décision montrée avec sa raison : **tel quel**, **l'adapter**, **s'en inspirer**, ou **le fabriquer**.
   5. Fabriquer seulement si rien ne convient, en disant pourquoi.
   - Vaut pour tout : un jeu entier, un outil, du code, une image, un son, une méthode.
2. **Rien d'affirmé sans source.** Un lien donné = un lien ouvert ou trouvé par une vraie recherche ; sinon « non vérifié ». Jamais un nom d'outil, de dépôt ou d'étude inventé.
3. **Toujours dire le niveau de preuve** : 🟢 prouvé, 🟡 adopté par les pros, ⚪ populaire seulement, ❌ mythe (`grilles.md`).
4. **Une source contredit la personne** : le dire une fois, avec la source. Elle décide.
5. **Pas d'habitude par défaut** : la technique et le style découlent du besoin, jamais de ce que l'IA a fait la dernière fois.
6. **Pas d'ancrage** (la 1re image vue tire tout vers elle) : d'abord des directions différentes ; les exemples que la personne aime servent ensuite à départager.
7. **Un petit morceau à la fois**, jouable, montré avant le suivant (sauf « enchaîne »).
8. **À chaque nouveau jeu, demander** (jamais supposé d'un jeu à l'autre) : doit-il marcher hors ligne ? des données de joueurs (prénom, réponses, photos) peuvent-elles quitter l'appareil ?
9. **Budget** : payant possible ; toujours dire le prix et l'option gratuite s'il y en a une.
10. **Tout ce qui est décidé va dans `jeu.md`** : une autre conversation, un autre compte ou une autre IA repart de là sans tout redemander.

## 3. Les 7 étapes

Chaque étape : lire → proposer → la personne dit oui ou corrige → écrire dans `jeu.md` → étape suivante.

| Étape | Lire | Produire (dans `jeu.md`) |
|---|---|---|
| **1. Le joueur et le besoin** | `joueur.md` | qui joue, ce qu'il aime, ce qui le fait décrocher, où et comment, le but, hors ligne, vie privée, budget |
| **2. Ça existe déjà ?** | ce fichier (juste en dessous) | les jeux proches trouvés et la décision : tel quel, adapter, s'inspirer, créer |
| **3. Concevoir le jeu** | `conception.md`, puis la section « Vérifier une idée » de `joueur.md` | boucle courte, boucle longue, les 4 phases, les choix du joueur, la difficulté et l'échec, ce qui fait revenir |
| **4. La technique** | `technique.md` | 2 ou 3 options comparées, le choix et sa raison |
| **5. Le style et les ressources** | `style.md` | 3 planches, le style choisi, la liste des ressources, `CREDITS.md` |
| **6. Construire par petits morceaux** | `verifier.md` section 1, puis `lecons.md` (familles utiles) | le journal : ce qui est fait, ce qui reste |
| **7. Vérifier** | `verifier.md`, puis `joueur.md` | ce qui a été vu, corrigé, ce qui reste |

**Étape 2. Ça existe déjà ?**
- Chercher des jeux du même genre : itch.io, magasins d'applications, Steam, sites de jeux éducatifs, Game UI Database (captures et vidéos d'écrans de vrais jeux).
- Pour chacun : nom, où le trouver, prix, ce qu'il fait bien, ce qui ne va pas pour **ce** joueur.
- Décision (règle d'or 1). Même si on crée : noter ce qu'on lui prend.

**Revenir en arrière est permis** : un essai (étape 7) qui montre que la boucle ennuie renvoie à l'étape 3, pas à un meilleur dessin.

## 4. Après le jeu

- Une erreur nouvelle qui peut revenir dans un autre jeu → `lecons.md`.
- Une idée trouvée (livre, article, essai) → le bon fichier, avec son niveau de preuve.
- Comment faire, dans les 2 cas : `ajouter.md`.
