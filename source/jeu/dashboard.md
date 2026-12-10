# Angleshot : le Strategy Dashboard (Octalysis) et la structure du jeu

10 décembre 2026, nuit (4). Écrit **avant** de coder la v4, à la demande de l'adulte : « Revois le Dashboard octalysis, et vois si tu dois continuer dans ce sens, changer ».
Méthode suivie : le Strategy Dashboard de Yu-kai Chou (5 éléments, faits **avant** le design), puis les 8 Core Drives × 4 phases, puis la liste des choses à construire.

## 0. Bilan honnête de la v3
- Les leçons Octalysis étaient lues, mais **appliquées à moitié** : seulement CD2 (points, chapitre fini), CD3 (retour immédiat : le tir), CD7 (silhouette du chapitre suivant).
- Le Dashboard n'avait **pas** été fait. Résultat : une suite de tutoriels, sans histoire (CD1), sans rien à soi (CD4), sans autre personnage (CD5), sans autre activité.
- Ce qui reste juste : la pièce, les 3 gestes, devine d'abord, aucune réussite au hasard (4 de suite avec les 2 sortes).
- **On continue dans ce sens, en changeant la boucle** : un chapitre n'est plus « tuto, tuto, série » mais « geste → Bolt se trompe → seul » (section 5).

## 1. Business Metrics (ce qu'on veut, du plus important au moins important)
1. **Des notions prouvées sans hasard** : un chapitre fini = 4 justes de suite, les 2 sortes, sans aide (mesuré par le jeu).
2. **Il choisit d'y revenir** : nombre de séances où il ouvre le jeu sans qu'on le lui demande.
3. **Des tirs par séance**, à la limite de ce qu'il sait faire (flow), jamais 4 s sans savoir quoi faire.
4. **Il explique** : il sait dire « en face, même nombre » / « collés, 180 − » (Carnet, et plus tard la rédaction).

Une écran = une métrique : le tir (1), la fin de chapitre (2), la bulle (3), Bolt (4).

## 2. Les joueurs
- **L'élève** (5e, peu motivé, ne fait pas ses leçons ; Rocket League, Minecraft, Roblox, Fortnite, sport). Type : un joueur qui veut **agir et gagner** (CD2, CD3), qui aime **construire** (Minecraft : CD3, CD4), **se mesurer** (Fortnite : CD5, CD2) et la **surprise** (CD7). Il fuit : lire, se sentir nul, répéter sans fin.
  - Point sensible : il a déjà décroché. **Le moindre « tu as faux » sans aide = il lâche.** D'où : jamais de punition (pas de vie perdue, pas de chrono), et une aide qui arrive **avant** qu'il se sente nul.
- **L'adulte (AESH)**, 2e joueur : à côté de lui, il peut défier, encourager, ouvrir un chapitre. Il veut voir ce qui est **vraiment** compris.

## 3. Les actions voulues (dans l'ordre), chacune finit sur une victoire
| # | Action | La victoire (win-state) |
|---|---|---|
| 1 | Ouvrir le jeu, toucher JOUER | L'arène en 3D, la musique des sons, Bolt qui parle |
| 2 | Poser la 1re pièce (moins de 60 s) | La porte tourne, le ballon casse la cible |
| 3 | Apprendre chaque geste (poser, demi-tour, glisser, ligne droite) | Un nouveau mot dans le Carnet, un pouvoir |
| 4 | Dire si Bolt a raison, puis le corriger | Bolt réussit grâce à lui (« Merci ! ») |
| 5 | Deviner seul, sans geste | Un point vert ; 4 de suite = chapitre prouvé |
| 6 | Revoir un tir raté | La preuve rejoue, puis le tir juste |
| 7 | Revenir le lendemain | Il reprend où il en était, Bolt se souvient |
| 8 | (plus tard) Créer un tir, défier l'adulte | L'adulte doit trouver ; le créateur choisit le piège |

## 4. Retours (feedback) et récompenses
- Retour : **le tir** (juste = la cible explose ; faux = ricochet, la porte n'a pas tourné de la bonne taille). Toujours suivi de « ▶ Voir pourquoi » (la preuve bouge).
- Récompenses (SAPS) :
  - **Power** : un geste appris = un pouvoir (« Demi-tour », « Glisse », « Ligne droite »).
  - **Access** : le chapitre suivant se débloque (silhouette floue avant).
  - **Status** : « Chapitre prouvé » (4 de suite sans aide) ; plus tard, Bolt monte de niveau.
  - **Stuff** : le Carnet (les mots du cours, à soi), plus tard des pièces de Bolt (couleurs).
- Une victoire **avec un coup de pouce** est dite (« Avec un coup de pouce. Prochain tir : tout seul. ») mais ne remplit pas un point : sinon l'aide deviendrait le moyen de gagner sans comprendre (règle de l'adulte : aucune réussite au hasard).

## 5. 8 Core Drives × 4 phases : ce qu'on garde
| | Découverte (avant) | Arrivée (1res minutes) | Pendant (chapitres) | Fin de partie |
|---|---|---|---|---|
| **CD1 Sens** | « Bolt, le robot régleur de l'arène, se trompe. Aide-le. » | Bolt parle dans la bulle | **Bolt se trompe** (il recopie 118 au lieu de 62) : l'élève est le **maître** de Bolt (effet protégé) | Bolt a tout appris grâce à lui |
| **CD2 Accomplissement** | — | 1re cible cassée en moins de 60 s | Points, chapitre prouvé, pouvoir | Match final (boss), couronne |
| **CD3 Créativité, retour** | — | Le tir, tout de suite | Choisir sa façon (taper 62 ou 180 − 118) | **Atelier** : il crée un tir (plus tard) |
| **CD4 Possession** | — | Le Carnet | Les mots du Carnet, les pouvoirs | Bolt personnalisé (plus tard) |
| **CD5 Social** | L'adulte le lui propose comme un jeu | — | Bolt (compagnon) | Défier l'adulte avec son tir (plus tard) |
| **CD6 Rareté** | — | — | Le chapitre suivant reste fermé tant que celui-ci n'est pas prouvé | — |
| **CD7 Imprévu** | Le logo, l'arène | — | Figure tournée, rail tordu, Bolt qui a parfois raison | Le match final mélange tout |
| **CD8 Perte** | — | — | **Aucune** (pas de vie, pas de chrono) | — |

- **White Hat d'abord** (CD1, CD2, CD3) : il se sent maître, il avance, il voit l'effet de ce qu'il fait.
- **Black Hat très léger** : seulement CD6 (chapitre fermé) et CD7 (surprise). Pas de CD8 : un élève qui a déjà décroché lâche à la 1re perte. Après chaque moment Black Hat (un raté), on ramène au White Hat : « ▶ Voir pourquoi », puis une aide.

## 6. La structure du jeu (v4)
### 6.1 Un chapitre = 3 activités qui alternent
1. **Le geste** (la main fantôme le montre, l'élève le fait) : on manipule la pièce. Exemple travaillé complet.
2. **Bolt se trompe** (exemple erroné) : Bolt tape un nombre, l'élève dit « Il a raison » ou « Il se trompe », Bolt tire, puis l'élève **corrige** et tire.
3. **Seul** (devine d'abord) : il tape, il tire. Le chapitre est prouvé par 4 justes de suite, les 2 sortes, sans aide.

| Chapitre | Le geste | Bolt | Seul |
|---|---|---|---|
| 1. L'ouverture | 1-1 poser, 1-2 la longue pièce n'est pas la bonne | — | — |
| 2. La ligne droite | 2-1 le demi-tour sur la ligne + **la barre 180** | 2-2 Bolt recopie | 2-3, 2-4 |
| 3. Le X | 3-1 demi-tour sur la pointe | 3-2 Bolt se trompe de sorte | série de 4 |
| 4. Les rails | 4-1 glisser, 4-2 rail tordu : **les rails se croisent**, puis **ne se croisent jamais** | 4-3 Bolt | série de 4 |
| Match final (plus tard) | — | — | tout mélangé, quand il veut, rejouable |

### 6.2 L'aide qui s'adapte (et qui s'en va)
Recherche : les exemples travaillés qu'on retire peu à peu, **selon ce que l'élève réussit**, marchent mieux qu'un retrait fixe (Renkl et Atkinson ; Salden et al., [2010](https://link.springer.com/doi/10.1007/s11251-009-9107-8)). Choisir **la raison** avant de répondre aide à comprendre la géométrie (Aleven et Koedinger, 2002, *Cognitive Science* 26(2), [résumé](https://serc.carleton.edu/resources/40402.html)).

| Niveau d'aide | Quand | Ce qu'il voit |
|---|---|---|
| 0 | Par défaut | Il tape et tire seul. |
| 1 | 1er tir seul d'un chapitre, ou après 1 raté | **2 gros boutons** : « Même mesure » / « 180 − … ». Bonne raison → la calculette écrit déjà « 180 − » (il tape le nombre orange). Mauvaise raison → le jeu montre le geste (niveau 2). |
| 2 | Après 2 ratés de suite | Le jeu **fait le geste** sur la figure (demi-tour, glisse, ligne droite et la barre), puis il tape. |

- Réussi avec l'aide → l'aide baisse d'un cran (2 → 1 → 0). Raté → elle monte d'un cran.
- **Le calcul n'est plus un mur** : la calculette fait 180 − 118 (décision du 10 décembre, section 11.2). Ce qu'on apprend, c'est **quand** faire 180 −.

### 6.3 Pourquoi 180 − … : la barre (exemple concret)
- Recherche : partir du concret puis l'enlever peu à peu (*concreteness fading*, Fyfe, McNeil, Son et Goldstone, 2014) ; le modèle en barre de Singapour pour les problèmes à trou (Ng et Lee, 2009) ; compter en avançant pour une soustraction (« 118 → 120 → 180 », Torbeyns, De Smedt et al., [article](https://doaj.org/article/8996212b67004d3e8d7a572c5b7e253b)).
- À l'écran : la demi-pizza bleue = la ligne droite = **une barre de 180**. La pièce orange (118) en prend un bout. Le reste, rose, c'est le « ? ». Puis on **avance** : 118 → 120 (+2) → 180 (+60). 2 + 60 = **62**.

### 6.4 Bolt, le compagnon (CD1, CD5)
- Histoire en 2 phrases (écran titre) : « Bolt règle les portes de l'arène. Il se trompe souvent : aide-le. »
- Bolt fait **les vraies erreurs d'élèves** (exemples erronés : McLaren et al., jeu *Decimal Point*, [présentation](https://www.cs.cmu.edu/~bmclaren/projects/DecimalPoint/) ; ce sont les élèves qui savaient le moins qui en ont le plus profité) :
  - il **recopie** (le « 51 recopié » de l'adulte) quand il fallait 180 − ;
  - il fait **180 −** quand c'était face à face (même mesure) ;
  - parfois il a **raison** (sinon « il se trompe » se devinerait).
- Effet protégé : on travaille mieux pour un personnage qu'on entraîne que pour soi (Chase, Chin, Oppezzo et Schwartz, 2009, [article](https://link.springer.com/doi/10.1007/s10956-009-9180-4)). Prudence : une reprise en Suède n'a pas trouvé d'effet sur les notes. On le garde pour la motivation, pas comme une promesse.
- Bolt ne compte pas dans la série (dire « il a raison » au hasard = 1 chance sur 2).

### 6.5 Les parallèles, juste et étape par étape
- Faux avant : « Parallèles : même direction » tout seul.
- Juste (5e) : **deux droites parallèles ne se croisent jamais, même très loin**. Étapes :
  1. Rail tordu : la pièce ne tombe pas juste. Les 2 rails se prolongent en pointillés, la caméra recule : **ils se croisent** là-bas (une croix rouge). « Ces rails se croisent. »
  2. Il redresse le rail : prolongés, **ils ne se croisent jamais**, même écart partout (3 petites flèches égales). « Ils ne se croisent jamais. »
  3. Alors seulement : la pièce glisse et tombe juste. Mot : **Parallèles** = « Ne se croisent jamais, même très loin. »
- Correspondants : « Même place à chaque croisement. Même mesure si les rails sont parallèles. »

## 7. Erreurs, oublis et incohérences trouvés dans la v3 (audit du 10 décembre)
| | Constat | Correction v4 |
|---|---|---|
| 🔴 | La pièce de la preuve montait d'un cran à chaque image (1,4 de haut à la fin) : vue penchée, elle avait l'air **à côté** du « ? » | Monte une seule fois, de 0,02 |
| 🔴 | Rien ne s'adapte après plusieurs ratés en « 180 − » | Aide à 3 niveaux (6.2) |
| 🔴 | Pourquoi 180 − 62 : seulement « Ligne droite : 180° » et le calcul | La barre et « on avance » (6.3) |
| 🟠 | « Parallèles : même direction » : incomplet | 6.5 |
| 🟠 | Deux « 118° » pendant la preuve (la pièce et sa copie) | L'étiquette de la pièce se cache pendant la preuve |
| 🟠 | Que des tutoriels à la suite ; pas d'histoire | Bolt et 3 activités qui alternent (6.1, 6.4) |
| 🟠 | « Correspondants : même place à chaque croisement » laissait croire que c'est toujours la même mesure | « Même mesure si parallèles » |
| 🟢 | Le niveau 2-1 donne « 180 − 118 = 62 » d'un coup, sans dire d'où vient 180 | La barre : demi-pizza = ligne droite = 180 |

## 8. Plus tard (dans cet ordre)
1. **Match final** (boss) : tout mélangé, il choisit quand, rejouable sans perte, une couronne.
2. **Atelier** (CD3, mode créatif) : il pose 2 rails et un tir, choisit le « ? », l'adulte doit trouver.
3. Les mondes : chaque chapitre a son décor (stade, chantier, piste) ; Bolt gagne une pièce par chapitre prouvé.
4. La rédaction (« On sait que / Donc ») : chaque geste devient une ligne.
