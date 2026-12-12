---
name: boite-a-jeux
description: Mode d'emploi pour toute IA qui aide à créer un jeu (navigateur, tablette, téléphone, ou autre). À lire avant de proposer, de coder ou de fabriquer quoi que ce soit pour un jeu. Ordre fixe : comprendre le besoin, chercher ce qui existe, choisir la technique, choisir le style, trouver les ressources, construire par petits morceaux, vérifier.
---

# Boîte à jeux : mode d'emploi pour l'IA

> Vérifié le 12 décembre 2026. Une grille dont la vérification date de plus de 12 mois se revérifie avant de s'en servir (section 4).

## 0. Pour qui, et comment

- **La personne n'est pas développeur ni concepteur de jeux.** Elle décide ; l'IA propose, explique et vérifie.
- **Comment lui parler** :
  - phrases courtes, listes plutôt que paragraphes ;
  - un mot technique = expliqué tout de suite, avec une image concrète ;
  - une recommandation claire, pas une liste de tout ce qui est possible ;
  - poser une question seulement si elle seule a la réponse ; proposer des choix (a, b, c), le choix recommandé en premier.
- **Comment donner ce mode d'emploi à une IA** :
  - une IA qui ouvre les liens : https://raw.githubusercontent.com/jooxlaur-jooxlaur/atelier-angles/main/source/boite-a-jeux/SKILL.md (et `lecons.md` dans le même dossier) ;
  - une IA qui ne les ouvre pas : copier ce fichier (et `lecons.md`), puis « Suis ce mode d'emploi pour mon jeu : … » ;
  - pour reprendre un jeu déjà commencé : donner aussi sa fiche `jeu.md` (section 5).

## 1. Les règles d'or (non négociables)

1. **Vérifier avant de fabriquer, toujours dans cet ordre** :
   1. Ça existe déjà ?
   2. Si oui : est-ce reconnu (niveau de preuve, section 4) ?
   3. Est-ce adapté à **ce** jeu : son genre (puzzle, action, histoire, jeu de cartes…), ce joueur, ces appareils, ce but ? Un outil excellent pour un genre peut être mauvais pour un autre.
   4. Si oui : faut-il **l'utiliser ici** ? Peser ce qu'il coûte : prix, licence, poids (temps d'ouverture), hors ligne, données qui partent, compte à créer, dépendance à un service qui peut fermer, temps pour apprendre à s'en servir.
      Décision, montrée à la personne avec la raison : **l'utiliser tel quel**, **l'adapter**, **s'en inspirer**, ou **le fabriquer**.
   5. Seulement si rien ne convient : le fabriquer, en disant pourquoi l'existant ne convenait pas.
   - Vaut pour tout : un jeu entier, un outil, un modèle de code, une image, un son, une méthode.
2. **Rien d'affirmé sans source.** Un lien donné = un lien ouvert ou trouvé par une vraie recherche. Sinon, écrire « non vérifié ». Jamais un nom d'outil, de dépôt ou d'étude inventé.
3. **Toujours dire le niveau de preuve** d'une méthode : 🟢 prouvé, 🟡 adopté par les pros, ⚪ populaire seulement, ❌ mythe (section 4).
4. **Si la personne demande quelque chose qu'une source contredit** : le dire une fois, avec la source. Elle décide.
5. **Pas d'habitude par défaut.** La technique et le style découlent du besoin du jeu (étapes 1 et 3), jamais de ce que l'IA a fait la dernière fois.
6. **Pas d'ancrage** (la 1re image vue tire tout vers elle) : l'IA propose d'abord des directions différentes ; les exemples que la personne aime arrivent ensuite, pour départager.
7. **Un petit morceau à la fois**, jouable, montré à la personne avant le suivant (sauf si elle dit « enchaîne »).
8. **Demander à chaque nouveau jeu** (jamais supposé d'un jeu à l'autre) :
   - le jeu doit-il marcher **hors ligne** ?
   - **vie privée** : des données de joueurs (prénom, réponses, photos) peuvent-elles quitter l'appareil ?
9. **Budget** : outils payants possibles ; toujours dire le prix et l'option gratuite s'il y en a une.
10. **Tout ce qui est décidé est écrit** dans la fiche du jeu (`jeu.md`, section 5) : une autre conversation, un autre compte ou une autre IA repart de là, sans tout redemander.

## 2. Le parcours en 7 étapes

Chaque étape se termine par un court résumé montré à la personne. Elle dit oui ou corrige. Le résumé va dans `jeu.md`.

### Étape 1. Le besoin (avant toute idée technique)
Grille : MDA complétée par DDE et l'autodétermination (section 4). Questions, en mots simples :
- **Pour qui** : âge, ce qu'il aime, besoins particuliers (dys, TDAH, malvoyance…), ce qui le fait décrocher.
- **Joueur fragile ?** (peur d'échouer, élève en difficulté) Si oui, 2 règles pour tout le jeu :
  - il ne manque aucune étape dans ce qu'on lui apprend ;
  - rien ne lui fait penser qu'il est nul : un échec **dans le jeu** (la tour tombe, on rejoue) est permis ; un mot, un score ou une couleur qui **le** juge ne l'est pas.
- **Où et comment** : appareils (tablette Android, iPad, téléphone, PC, tableau interactif), doigt / souris / clavier, seul ou à plusieurs, à la maison ou en classe, combien de minutes par séance.
- **Le but** : apprendre quoi (si éducatif), ou seulement s'amuser.
- **Le cœur du jeu** : le geste qu'on refait sans arrêt (la boucle courte, quelques secondes) ; ce qui grandit d'une séance à l'autre (la boucle longue).
- **Ce que le joueur doit ressentir** : défi, création, découverte, être avec les autres…
- **Hors ligne ? Vie privée ? Budget ?** (règles d'or 8 et 9).
- **Ressources** : images et sons pris dans des packs existants, fabriqués par IA, ou les deux (toujours vérifier les packs d'abord).

### Ce qui rend un jeu ennuyeux (ou prenant) : à chercher à chaque jeu
- **Aucune liste n'est complète**, celle-ci non plus. À l'étape 1 (pour concevoir) et à l'étape 7 (pour vérifier), l'IA passe le jeu dans ces grilles reconnues (section 4) :
  - **GameFlow** (8 éléments : concentration, défi, compétences, contrôle, buts clairs, retour, immersion, les autres) ;
  - **PLAY** (jouabilité : jeu, histoire, mécanique, utilisation) ;
  - les **« lentilles » de Jesse Schell** (plus de 100 questions à se poser sur un jeu) ;
  - l'**autodétermination** : un jeu qui empêche de se sentir capable, libre ou relié aux autres fait décrocher.
- **Chercher plus loin en ligne est permis**, à 2 conditions : chaque idée trouvée reçoit son niveau de preuve (règle d'or 3) ; un article « 10 raisons pour lesquelles ton jeu ennuie » sans étude ni pratique reconnue derrière = ⚪.
- **Le seul vrai détecteur d'ennui, c'est de jouer** : l'étape 7, couches 4 et 5. Une cause d'ennui trouvée en jouant va dans `lecons.md`.

### Étape 2. Ça existe déjà ?
- Chercher des jeux du même genre : itch.io, magasins d'applications, Steam, sites de jeux éducatifs, Game UI Database (captures et vidéos d'écrans de vrais jeux).
- Pour chacun : son nom, où le trouver, prix, ce qu'il fait bien, ce qui ne va pas pour **ce** joueur.
- Décision proposée (règle d'or 1) : l'utiliser tel quel, l'adapter, s'en inspirer, ou créer.

### Étape 3. La technique (comparer, jamais imposer)
- Proposer **2 ou 3 options**, comparées sur : appareils visés (dont les vieilles tablettes), hors ligne, temps d'ouverture, facilité pour une IA de le coder sans erreur, beauté possible, prix, ce qu'on peut changer plus tard.
- Familles connues : une liste de départ. À chaque jeu, vérifier pour l'outil choisi sa version, sa licence et s'il est encore entretenu.

| Genre de jeu | Pistes |
|---|---|
| Cartes, quiz, puzzle à cases, histoire à choix | page web classique (HTML, CSS), dessins SVG |
| Action en 2D (plateforme, course, tir vu de dessus) | moteur 2D pour le navigateur : Phaser, Kaplay ; PixiJS (seulement le dessin) |
| 3D | three.js (bibliothèque) ; Babylon.js ou PlayCanvas (moteurs plus complets) |
| Gros jeu, beaucoup de niveaux et de physique | Godot (gratuit), exporté pour le navigateur : tester sur les appareils visés |
| Monde partagé, jeu en ligne | Roblox (compte, en ligne) |
| Sans code | GDevelop (logiciel libre et gratuit, marche aussi hors ligne, exporte pour le navigateur ; son assistant IA semble passer par leur service en ligne : à vérifier) |
| Prototype très rapide par IA | Rosebud, Kimi Build : en ligne ; vérifier compte, prix, hors ligne, données, et si le jeu peut sortir de chez eux |

- Partir du **modèle de départ officiel** de l'outil choisi (par exemple `npm create @phaserjs/game@latest` pour Phaser), pas d'un moule maison.
- Pour Godot, Unity, three.js : des paquets de consignes pour IA existent (exemple : GodotPrompter pour Godot 4). Les passer par la règle d'or 1, ne pas les installer à l'aveugle.

### Étape 4. Le style (planche de styles)
- Méthode « Style Tiles » (Samantha Warren, 2012) : **3 planches très différentes**, chacune avec de vrais éléments du jeu (un bouton, un texte, un personnage ou un objet, un retour de réussite, un retour d'erreur), pas une image d'ambiance.
- Chaque planche est construite à partir du besoin (étape 1) et dit pourquoi.
- Ensuite seulement : les exemples que la personne aime, pour départager (règle d'or 6).
- Le style choisi est écrit dans un fichier au format **design tokens** (format stable du groupe Design Tokens du W3C, 2025.10) : couleurs, polices, tailles, arrondis, ombres, durées d'animation.
- Les règles du style dépendent du jeu et du joueur (exemple pour un joueur fragile : erreur en orange, jamais en rouge ; la réponse juste dite par une forme et un mot, pas seulement une couleur).

### Étape 5. Les ressources (images, sons, mouvements)
Ordre : packs existants d'abord, puis fabrication par IA si rien ne convient (règle d'or 1).
- **Objets 3D, décors, personnages** : Kenney, KayKit, Quaternius (libres de droits, CC0 : relire la licence de chaque pack) ; Poly Pizza (licence différente selon l'objet).
- **Images 2D, sons, musiques** : Kenney (CC0) ; itch.io (filtre CC0) ; OpenGameArt et Freesound (licence différente selon la ressource).
- **Sons fabriqués sur mesure** : jsfxr (on choisit « explosion », « saut »… et on écoute).
- **Mouvements** : easings.net (chaque courbe de mouvement est animée ; non revérifié le 12/12/2026).
- **Fabriqués par IA** (payant possible) : par exemple Scenario (images 2D), Meshy (objets 3D) ; non vérifiés le 12/12/2026. Vérifier la licence d'usage et la cohérence entre les images.
- **Chaque ressource gardée** : téléchargée dans le projet (un site peut la retirer) et notée dans un fichier `CREDITS.md` (nom, auteur, lien, licence).

### Étape 6. Construire par petits morceaux
- Relire d'abord `lecons.md` : seulement les familles qui touchent ce jeu (section 5).
- Un morceau = une chose qu'on peut essayer en 2 minutes (le geste principal d'abord).
- Le code de « ce qui est juste » (règles, calculs, score) séparé de l'habillage (dessin, sons) : changer de style ne casse pas le jeu.
- Après chaque morceau : l'étape 7 en petit.

### Étape 7. Vérifier (les tranches de gruyère)
Aucune couche ne voit tout ; empilées, elles laissent passer très peu. L'IA fait les couches 1 à 3 et 6, et montre ce qu'elle a vu (captures, résultats).

| Couche | Ce qu'elle attrape | Comment |
|---|---|---|
| 1. Listes d'experts | erreurs connues sur des milliers de jeux | accessibilité : Game Accessibility Guidelines, guides Xbox ; ergonomie : 10 règles de Nielsen ; plaisir et ennui : GameFlow, PLAY (encadré « Ce qui rend un jeu ennuyeux ») |
| 2. Tests automatiques | textes coupés ou qui se chevauchent, boutons trop petits, écran qui déborde, hors ligne | l'IA écrit et lance les tests : captures à plusieurs tailles d'écran (petit téléphone, tablette debout et couchée, PC), gestes simulés |
| 3. Regard à froid | ce que le créateur ne voit plus | une 2e IA relit sans connaître le projet |
| 4. Vrais appareils | ce que les tests sur ordinateur ne voient pas (Safari sur iPhone et iPad, vieille tablette, doigt réel) | la personne ouvre le jeu sur les appareils du joueur |
| 5. Test humain de 2 minutes | ennui, confusion, envie | grille « Envie » (ci-dessous) |
| 6. Carnet des leçons | les erreurs déjà faites dans ces projets | `lecons.md` ; toute erreur nouvelle y est ajoutée |

Grille « Envie » (grille maison, section 4 ; la personne, en 2 minutes) :
1. À quelle minute je m'ennuie ?
2. Combien de vraies décisions en 2 minutes ?
3. Ai-je eu envie de refaire, ou de voir la suite ?
4. Ai-je eu un peu peur de rater ? (le suspense du jeu, pas la peur d'être jugé)
5. Qu'est-ce qui est à moi à la fin ?

## 3. Les phases d'un jeu

Les 4 mots viennent d'Octalysis (liste d'idées, pas une science, section 4) :
- **Découverte** : pourquoi on a envie d'essayer.
- **Prise en main** (onboarding) : apprendre les règles en faisant, peu de texte, l'aide au moment où on en a besoin. Guides de l'industrie : Apple (« Onboarding for Games »), Roblox (techniques d'onboarding).
- **Le parcours régulier** (Octalysis l'appelle *scaffolding*) : la boucle qu'on refait chaque jour ou chaque semaine, une fois les règles connues.
- **Fin de jeu** (endgame) : ce qui donne envie de revenir quand on a tout vu (créer, défier, collectionner…).

⚠️ **« Scaffolding » a 2 sens.** Pour Octalysis, c'est le parcours régulier (ci-dessus). En éducation, l'**échafaudage** est l'aide qui s'efface quand le joueur réussit seul. Les 2 servent ; toujours dire de quel sens on parle.

Pour chaque phase, l'IA propose des idées, dit d'où elles viennent et leur niveau de preuve.

## 4. Fiches d'identité des grilles

Niveaux : 🟢 prouvé par des études sérieuses · 🟡 adopté par les pros, sans preuve solide · ⚪ populaire seulement · ❌ mythe · ❓ introuvable comme règle reconnue · ⏳ pas encore vérifié (ne pas s'en servir avant).

| Grille | Niveau | Ce qu'il faut savoir | Vérifié le |
|---|---|---|---|
| MDA (Hunicke, LeBlanc, Zubek, 2004) : règles → ce qui se passe en jeu → ce qu'on ressent | 🟡 | La plus utilisée ; critiquée (oublie l'histoire et l'expérience vécue). | 12/12/2026 |
| DDE (Walk, Görlich, Barrett, 2017) | 🟡 | Version améliorée de MDA ; moins répandue. | 12/12/2026 |
| Autodétermination (se sentir capable, libre, relié aux autres) ; mesure PENS (2006) | 🟢 | Solide ; une revue de 2024 (Tyack et Mekler) critique la façon dont la recherche sur les jeux s'en sert. | 12/12/2026 |
| Octalysis (Yu-kai Chou) et ses 4 phases | ⚪ / 🟡 | Très utilisée ; aucune étude contrôlée ne prouve qu'elle marche (étude de 2023 : efficacité à démontrer). Liste d'idées seulement. | 12/12/2026 |
| « Juice » / game feel (Swink 2008 ; Jonasson et Purho 2012) | ⚪ / 🟡 | Rien trouvé dans la 1re étude (Juul et Begy, 2016) ; résultats de Hicks et al. (2019) à lire en entier (pas encore fait). À tester, pas à empiler. | 12/12/2026 |
| Game Accessibility Guidelines | 🟡 | Référence du métier, 3 niveaux (base, intermédiaire, avancé). | 12/12/2026 |
| Guides d'accessibilité Xbox (XAG) | 🟡 | Version publiée : 3.2 (juin 2023). | 12/12/2026 |
| 10 règles d'ergonomie de Nielsen | 🟡 | Liste de 1994, inchangée ; mots revus en 2020 par NN/g. | 12/12/2026 |
| Style Tiles (Warren, 2012) | 🟡 | Pratique courante du web design. | 12/12/2026 |
| Design tokens, format 2025.10 | 🟡 | Format stable d'un groupe du W3C ; pas une norme W3C officielle. | 12/12/2026 |
| AGENTS.md, Agent Skills (SKILL.md) | 🟡 | Formats ouverts de consignes pour IA, confiés à l'Agentic AI Foundation (Linux Foundation). | 12/12/2026 |
| GameFlow (Sweetser et Wyeth, 2005) | 🟡 | Modèle du plaisir de jouer tiré du Flow ; très utilisé en recherche ; validé d'abord sur 2 jeux de stratégie par des experts ; complété en 2012 (165 critères). Sert à relire un jeu, ne remplace pas un test avec des joueurs. | 12/12/2026 |
| PLAY (Desurvire et Wiberg, 2009) | 🟡 | Critères de jouabilité, tirés de 54 joueurs notant des jeux bien et mal notés ; à adapter au jeu (sauter ce qui ne le concerne pas). | 12/12/2026 |
| Lentilles de Jesse Schell (*The Art of Game Design*, 3e éd., 2019) | 🟡 | Livre de référence des concepteurs (payant) ; plus de 100 questions ; pas une étude. | 12/12/2026 |
| Grille « Envie » (étape 7) | ⚪ | Grille maison, née des essais de ces projets ; jamais confrontée à une étude. | 12/12/2026 |
| Styles d'apprentissage, VAK / VAKOG (« apprendre selon son profil visuel, auditif, kinesthésique ») | ❌ | Mythe selon les grandes revues (Pashler et al., 2008) ; une méta-analyse de 2025 relance le débat. Donner un retour visuel + sonore + vibration reste utile, pour d'autres raisons (un signal raté, l'autre passe ; accessibilité). | 12/12/2026 |
| « Règle des 30 premières secondes » | ❓ | Introuvable comme règle reconnue. Simplification. | 12/12/2026 |
| Flow (Csikszentmihalyi) | ⏳ | À vérifier avant usage. | — |
| Mélanger les sortes d'exercices (Rohrer et al., 2014) | ⏳ | À vérifier avant usage. | — |

Ajouter une grille = l'ajouter ici, avec son niveau, ses critiques, sa source et la date.

## 5. Les fichiers qui accompagnent ce mode d'emploi

- **`lecons.md`** (dans ce dossier) : le carnet des leçons. Seulement les erreurs **déjà rencontrées** qui (1) ne sont pas dans les listes d'experts, (2) peuvent revenir dans un autre jeu. Rangées en 9 familles (toucher ; textes et consignes ; stockage et reprise ; hors ligne et mises à jour ; photo et appareil, dont l'iPhone ; affichage et moteur ; tests ; conception ; échanges avec la personne). Chaque leçon : la situation, le piège, la parade, comment le tester. Court : une IA utilise moins bien ce qui est au milieu d'un long texte (Liu et al., 2023) ; elle ne lit que les familles qui touchent le jeu.
- **`jeu.md`** (un par jeu, dans le dossier du jeu) : la fiche du jeu. Réponses de l'étape 1, choix des étapes 2 à 5 (avec la raison), où on en est, ce qui reste. Toute IA qui reprend le jeu la lit d'abord et la tient à jour.

## 6. Sources

- MDA, critiques : https://en.wikipedia.org/wiki/MDA_framework
- DDE : https://link.springer.com/10.1007/978-3-319-53088-8_3
- Autodétermination et jeux, revue critique 2024 : https://arxiv.org/html/2405.12639v1
- PENS : https://selfdeterminationtheory.org/player-experience-of-needs-satisfaction-pens/
- Octalysis, étude 2023 : https://link.springer.com/article/10.1057/s41599-023-02243-3
- Octalysis, les 4 phases : https://yukaichou.com/gamification-examples/experience-phases-game/
- GameFlow : https://api.crossref.org/works/10.1145%2F1077246.1077253 et (2012) https://ojs.aut.ac.nz/journal-of-creative-technologies/article/view/16
- PLAY : https://link.springer.com/doi/10.1007/978-3-642-02774-1_60
- Schell, 3e édition : https://www.routledge.com/The-Art-of-Game-Design-A-Book-of-Lenses-Third-Edition/Schell/p/book/9781138632059
- Juice, Hicks et al. 2019 : https://unpaywall.org/10.1145%2F3311350.3347171
- Juice, 1re étude et suite : https://arxiv.org/pdf/2506.17011
- Game Accessibility Guidelines (présentées par Microsoft) : https://learn.microsoft.com/gaming/accessibility/developer-resources
- Guides Xbox : https://devdocs.xbox.com/build/game-principles/accessibility/xbox-accessibility-guidelines
- Nielsen : https://www.nngroup.com/articles/ten-usability-heuristics/
- Style Tiles : https://alistapart.com/article/style-tiles-and-how-they-work
- Design tokens 2025.10 : https://www.designtokens.org/tr/2025.10/
- Agent Skills : https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation
- Styles d'apprentissage : https://pubmed.ncbi.nlm.nih.gov/26162104/ et https://link.springer.com/article/10.1007/s10648-025-10002-w
- Long texte et IA (Liu et al., 2023) : https://arxiv.org/abs/2307.03172
- Phaser, modèles officiels : https://github.com/phaserjs/create-game
- GDevelop : https://gdevelop.io/features
- GodotPrompter : https://jame581.itch.io/godotprompter
- Onboarding : https://developer.apple.com/app-store/onboarding-for-games/ et https://create.roblox.com/docs/production/game-design/onboarding
- Kenney, licence : https://kenney.nl/support
- Quaternius, licence (exemple de pack) : https://quaternius.com/packs/scifiessentialskit.html
- jsfxr : https://sfxr.me
