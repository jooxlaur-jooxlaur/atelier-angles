# Porte 7 : le brouillon jouable (11 décembre 2026) — à juger par l'adulte

**Pas déléguée** : c'est l'adulte qui l'essaie et la valide (« je juge au brouillon »).

---

**Porte :** 7. Ouverte : porte 6 validée (déléguée, `fiches/porte-6.md`).

**Ce que j'ai compris de sa demande :** « Toi, je juge au brouillon » : il essaie, puis valide ou fait tout refaire. Le brouillon montre **les 3 premières minutes, puis une boucle** (`methode.md`, porte 7), avec les éléments du lot 0.

**Pour qui :** l'adulte joue **dans la peau** de A1 (l'élève) : sans lire, en touchant.

**Ce qu'il y a dedans** (`source/jeu/brouillon.html` → `jeu/brouillon.html`) :
1. **Le jouet en X** (E20) : 2 droites à faire tourner ; les angles d'en face ont la même couleur. Aucun mot. Un doigt dessiné montre le geste après 3 s sans rien faire. ▶ arrive quand on a joué un peu.
2. **Niveau 1** : couleurs encore là, un trou dans le brouillard. On prend l'angle d'en face, on le fait tourner d'un demi-tour, on lâche : il claque dans le trou (E21, E14, E26).
3. **Niveau 2** : plus de couleurs (la 1re grande victoire visée). Un raté ouvre le brouillard : on voit le trou et sa pièce (E15) ; puis la figure tourne un peu (pas d'ajustement à l'œil). Après 2 ratés, une piste : le brouillard prend la couleur de son angle d'en face ; la réussite qui suit ne compte pas comme « sans aide ».
4. **Niveau 3** : 3 droites. **Niveau 4** : 2 trous.
5. **Niveau 5** : la demi-lune (ligne droite) : on la pose sur une droite, on enlève l'angle qui est déjà là, le reste tombe dans le trou.
6. **La boucle** : des niveaux tirés (demi-tour, demi-lune, mélange), 5 points par série. Les pouvoirs (icônes en haut) s'allument quand une relation est réussie sans aide sur 2 figures différentes.
7. Tout est gardé sur l'appareil ; rechargé = on reprend. Menu ≡ → « Pour l'adulte » : ce qu'on cherche à savoir et les chiffres (coups, ratés, ratés suivis d'un nouvel essai : M2).

**Quelle stratégie ça sert :** S1, S2, S3, S4 (en partie), S5, S6 (2 chemins : demi-tour ou demi-lune), S7, S9, S10.

**Pièges vérifiés :** P2, P3 (aucun mot avant de toucher : vérifié par le test) ; P16 (la pièce lâchée part, la figure tourne après un raté) ; P21, P22 (on peut rater ; on voit pourquoi ; rien de perdu) ; P20 (on touche et on glisse, pas de précision au degré ; boutons de 44 px au moins).

**Questions (section 3) qui n'ont pas de réponse — ce que l'essai doit dire :**
1. Sais-tu quoi faire **sans explication**, à chaque écran ?
2. Le jouet en X amuse-t-il **sans but** ?
3. Le niveau 2 (sans couleurs) donne-t-il « je suis fort à ça » ?
4. Un raté donne-t-il **envie de réessayer** ?
5. Est-ce **trop calme** pour un ado qui aime Fortnite et Rocket League (le contre-avis de la porte 6) ?
6. Limites connues, à juger :
   - le brouillard épouse le trou : on peut deviner sa taille à l'œil ;
   - avec la demi-lune, on ne peut pas se tromper (il n'y a qu'un angle à enlever) ;
   - aucun mot du prof encore (lot 1).

**Faits vérifiés :** `node tests/brouillon.js` (depuis `source/jeu/`) :
- 400 niveaux tirés : total de 360°, angles d'en face égaux, angles de 35° au moins et assez différents pour l'œil, chaque trou a une solution ;
- vrais gestes au doigt à 414, 320 et 896 px couché : jouet, demi-tour, raté puis réessai, 3 droites, 2 trous, demi-lune, rechargement, menu.
- Le test attrape le bug remis exprès (« toute pièce rentre »).
- Captures regardées. Défaut vu et corrigé : le brouillard cachait les voisins.

**Ce que ça change ailleurs :** `jeu/index.html` (le brouillon en premier), `publier.sh` (le copie), `CLAUDE.md`.

**Relecture à froid :**
- Le brouillard couvrait d'abord plus de la moitié de la figure (vu sur les captures, pas par le test) : resserré.
- Un clic perdu sur ▶ après un glissé (vu par le test) : ▶ réagit au doigt qui se lève.
- « Le jouet en X » du menu remettait la progression à zéro : corrigé et testé.

**Contre-avis :** « Un brouillon fait en 1 soirée, sans aucun essai d'élève, risque de répéter l'erreur de MIRAGE : du travail avant d'avoir vu un joueur. » C'est pour ça que la boucle s'arrête ici : rien de plus n'est construit avant ton essai.

---

## Essai de l'adulte n° 1 (11 décembre) : pas validée

Ses mots :
- « Perdu. J'ai vraiment eu du mal à comprendre ce qu'il fallait faire. »
- « J'ai pas tout de suite compris que le losange entouré de bleu, c'est la pièce à compléter. »
- « Le gros demi-cercle, j'ai pas vraiment compris comment l'utiliser. »
- « Il n'y a aucune indication sur les pièces qui peuvent bouger et les pièces fixes. »
- « Une fois le gros demi-cercle bleu placé, pourquoi des parties de celui-ci disparaissent ? »
- « Pourquoi il y a des pointillés qui apparaissent des fois sur les figures ? »
- « Après énormément d'essais-erreurs (beaucoup trop pour un début de jeu). »
- « Il y a peut-être quelque chose à faire avec tout ça. Mais dans l'état, ce n'est pas abouti. »

Ce que ça prouve (R4 : ce qu'il ne comprend pas, l'élève non plus) :

| Constat | Piège | Cause chez moi |
|---|---|---|
| Le but ne se voit pas : un losange dans du brouillard ne dit pas « remplis-moi » | P4, P7 | j'ai choisi le brouillard pour empêcher de viser à l'œil (S4) et j'ai caché le but avec |
| Rien ne dit ce qui se prend | P4, P20 (Nielsen : visibilité) | oubli |
| La demi-lune = 3 règles cachées (la poser sur une droite, du bon côté sans couvrir l'autre brouillard, toucher ce qu'il faut enlever) | P2 inversé : rien n'explique, rien ne montre non plus | Facilité notée 4 sans essai : c'était 1 |
| Les pointillés du raté ne disent rien | P7 | un retour pensé par moi, jamais regardé par un débutant |
| Trop d'essais-erreurs : on tâtonne pour **comprendre le jeu**, pas l'angle | P16 à l'envers, P22 | 2 relations et 5 mécaniques en 3 minutes |
| Mon « testé » ne testait que les gestes, pas la compréhension | P13 | les tests disaient « ça marche », personne n'avait joué en débutant |

Décision : porte 7 reste en cours. Règle ajoutée à `methode.md`, porte 7 : la **grille des 4 secondes** pour chaque écran avant de publier.

---

## Version 2 (11 décembre, après l'essai n° 1 et le rappel des objectifs du cours)

Rappel de l'adulte : « comprendre tous les angles du cours… savoir les calculer, savoir justifier pourquoi… le lien dans sa vie réelle ». La v2 fait donc **2 choses** :
1. réparer ce qui t'a perdu (le but, ce qui se prend, le raté, trop de règles) ;
2. montrer **toute la chaîne d'une compétence**, de bout en bout, sur une seule notion : les **opposés par le sommet** (C8 dans `fonctions.md`, « Compétences »). Les autres notions suivront le même chemin, lot par lot.

**Le chemin (une seule nouveauté par niveau) :**

| Niveau | La nouveauté | Temps de la compétence |
|---|---|---|
| Jouet en X | 2 droites à tourner ; en face = même couleur | Vivre |
| 1 | Le **trou se voit** (creux sombre) ; les pièces sont en relief et respirent ; le doigt dessiné montre tout de suite le geste | Utiliser |
| 2 | Plus de couleurs | Utiliser |
| 3 | Le **brouillard** arrive : on voit le trou, puis le brouillard roule dessus | Utiliser (sans l'œil) |
| 4 | 3 droites | Utiliser |
| 5 | 2 trous | Utiliser |
| après 2 réussites sans aide dans le brouillard | **Le mot du prof** : une carte « Opposés par le sommet », lue à voix haute, avec des **ciseaux** (vraie vie) | Nommer, Vraie vie |
| suivant | Les **lettres** (A, B, C, D, O) | Nommer (comme le livre) |
| suivant | Les **nombres** : chaque pièce porte sa mesure ; elle la garde en entrant dans le trou | Calculer |
| suivant | **Le replay = la preuve** : après la réussite, le coup se rejoue en 3 temps, chaque temps écrit sa ligne : On sait que / le lien / Donc | Justifier |
| puis | La boucle : tout mélangé ; la preuve revient 1 niveau sur 3 | |

**Ce qui change pour le raté :** plus de pointillés. La pièce entre dans le trou : **trop grande, elle dépasse** (le bout qui dépasse est entouré) ; **trop petite, il reste un creux**. Puis elle revient à sa place. Dans le brouillard, la figure se remélange ensuite (elle tourne et change), pour qu'on ne règle rien à l'œil. Après 2 ratés : la bonne pièce brille et le doigt montre le demi-tour (la réussite qui suit ne compte pas « sans aide »).

**Ce qui sort :** la demi-lune (elle reviendra au lot 1, en un seul geste, après les supplémentaires vécus dans le jouet).

**Toucher le trou ou le brouillard** (le réflexe de l'essai n° 1) : les pièces qu'on peut prendre sautent une fois, et le doigt dessiné montre le geste.

**Grille des 4 secondes (captures regardées à 320, 414 et 896 couché, avant de publier) :**

| Écran | Le but se voit ? | Ce qui se prend se voit ? | Le retour se comprend sans mot ? | Une seule nouveauté ? |
|---|---|---|---|---|
| Jouet | oui : rien à gagner, on joue (▶ arrive après) | oui : ronds blancs au bout des droites + doigt dessiné tout de suite | oui : les couleurs d'en face changent ensemble | oui |
| Niveau 1 | oui : le creux sombre | oui : pièces en relief qui respirent, posées sur un plateau plus sombre ; doigt tout de suite | oui : ça claque, le creux prend la couleur | oui (le trou) |
| Niveau 2 | oui | oui | raté : la place d'origine reste vide, la pièce est dans le trou, le creux qui reste (ou le bout qui dépasse) est entouré en orange ; elle revient | oui (plus de couleurs) |
| Niveau 3 | oui : on voit le trou, puis le brouillard roule dessus | oui | 2 ratés : la bonne pièce brille, le doigt montre | oui (le brouillard) |
| Carte du mot | — (une carte, ▶) | ▶ seul | les 2 dessins : la croix et les ciseaux, angles d'en face de la même couleur ; la voix lit | oui (le mot) |
| Lettres / Nombres | oui | oui | la pièce entre avec sa mesure, le « ? » devient le nombre | oui chacun |
| Preuve | — (on regarde) | ▶ arrive à la fin | chaque ligne arrive avec son geste : l'angle donné s'allume, le demi-tour se rejoue, l'angle cherché s'allume | oui (la phrase) |

Défauts vus sur les captures et corrigés avant de publier :
- les pièces se confondaient avec le fond : plateau plus sombre sous elles, ombre plus forte ;
- au raté, la pièce avait la même couleur que sa voisine et on ne la voyait pas : sa place d'origine reste vide pendant le coup (vérifié par le test) ;
- le ▶ de la preuve sortait de l'écran à 320 px (attrapé par le test) : il est à côté des lignes.

**Faits vérifiés (v2) :** `node tests/brouillon.js` : 400 niveaux (en face égaux, mesures entières, une nouveauté à la fois) ; au doigt à 414, 320, 896 couché : aucun mot avant de toucher, doigt dessiné en moins de 1,5 s, trou visible, 3 pièces en relief, toucher le trou les fait sauter, raté sans pointillé avec la place vide, brouillard qui arrive, remélange, piste, carte du mot après 2 figures sûres, lettres, mesure qui entre avec la pièce, preuve refaite (noms et mesure recalculés depuis la figure), rechargement, menu.

**Questions pour ton essai n° 2 :**
1. À chaque écran, sais-tu quoi faire en 4 secondes ?
2. Le raté te dit-il pourquoi (trop grand / trop petit) ?
3. Le mot, les lettres, les nombres, la preuve : au bon moment, trop tôt, trop lent ?
4. La preuve rejouée : est-ce que ça ressemble à ce que le prof attend sur la copie ?

---

## Essai de l'adulte n° 2 (11 décembre) : visuel validé, jeu pas validé

Ses mots :
- « C'est beaucoup mieux. Je valide ce type de visuel. »
- « Le texte de justification apparaît en bas de l'écran, mais risque de ne pas être lu. »
- « Le calibrage est un peu trop large : si je me trompe de plusieurs degrés, la pièce est quand même acceptée. » Vérifié dans le code : la pièce est acceptée dès que **son milieu** tombe dans le trou (`release`), quel que soit l'écart ; seule la taille est comparée.
- 2 pièces et 2 trous : « le joueur risque de ne pas avoir le réflexe de les ranger opposés par le sommet, mais juste de pivoter les 2 pièces pour qu'elles rentrent ». Vrai : le jeu juge la **forme**, pas la relation ; on peut réussir sans penser « en face ».
- « Extrêmement répétitif, même après 10 minutes, et ça ne parle que des opposés. À ce rythme, ça va prendre énormément de temps. »
- Symboles (//, ∈…) : ils doivent être expliqués en vraies phrases françaises, au moins une fois.

Ce que ça prouve : le visuel est bon ; **la boucle de jeu, non** (un seul geste, une seule relation). Et ma méthode coûte trop cher : en 2 jours, 37 commits, 5 prototypes, 1 615 lignes de documents de conception, pour une seule notion jouable.

## Version 3 : « Tir cadré », tout le chapitre (11 décembre, après l'essai n° 2)

Réponses de l'adulte : l'élève ne teste pas (« jeu répétitif, uniquement l'angle opposé ») ; reprendre une structure qui a fait ses preuves : d'accord ; moteur et ressources libres : « si tu veux » ; **l'appli des angles n'est jamais donnée à un élève** ; Kahoot (DragonBox Geometry) essayé : « ce n'est pas ce qui est recherché ».

Structure reprise : **Angle Jungle** (CMU, 2017, CM1 à 6e) : le nombre fabrique le geste (on « forge » une valeur, elle devient un tir) ; un tableau des éléments de jeu, ajoutés un par un ; une baisse de difficulté à chaque nouveauté ; « peut-on jouer sans penser à la notion ? » doit répondre non.

| Retour de l'essai n° 2 | Dans Tir cadré |
|---|---|
| Calibrage trop large | Le but n'est accepté qu'au **degré exact** (nombre entier calculé, pas de visée au doigt). |
| On fait rentrer par la forme | Le but est **dans le brouillard** : on ne vise pas à l'œil, on fabrique le nombre (180 − 43, 90 − 29, 360 − a − b, 130 ÷ 2). Choisir les nombres et le signe = reconnaître la relation. |
| Le texte du bas n'est pas lu | Après le but : « Pourquoi ça rentre ? » (3 choix, il faut toucher le bon ; un mauvais dit ce que son mot voudrait dire) ; puis la rédaction arrive ligne par ligne, lue à voix haute, « Suivant » seulement à la fin, à la place des boutons (là où sont les yeux). |
| Répétitif, seulement les opposés | 9 chapitres : opposés, supplémentaires, complémentaires, tour complet, correspondants, alternes-internes, triangle, bissectrice, puis le mélange (sans fin). 4 tirs par chapitre : découverte, encore, **Bolt se trompe** (on juge son tir avant de le voir), un nombre en trop. |
| Symboles en vraies phrases | Carte du chapitre : « (d) // (d') veut dire : (d) et (d') sont parallèles, elles ne se croisent jamais. » ; sous la rédaction : « Le signe // se lit « parallèle à » ». Le chapeau des angles est dessiné. |

Raté : le ballon part à côté (trait plein, pas de pointillés), la figure change (on ne règle rien à l'œil). 2 ratés : les nombres utiles brillent et la piste s'allume (la ligne droite, le triangle). 3 : le calcul est écrit, il reste à tirer (compté « avec le calcul donné », jamais « raté »).

Test : `NODE_PATH=$(npm root -g) node tests/tir.js [captures]` (2 400 figures refaites depuis les points ; 1° de trop = à côté ; chaque chapitre au doigt à 414, 4 à 320 et à 896 couché ; mauvais choix expliqué ; rédaction ligne par ligne ; Bolt ; piste et calcul donné ; rechargement ; menu ; 44 px, textes séparés).

Pas encore : avatar, ballon ou maillot au choix ; récompenses entre les chapitres (la « cabane » d'Angle Jungle) ; nommer les angles soi-même (lettres à toucher). À décider après l'essai n° 3.

## Essai de l'adulte n° 3 (11 décembre) : 4 jeux, une seule base gardée

Décision de l'adulte : **on garde les planches (Le chantier), avec ce qui marche dans Tir** (quelques nombres à choisir, mesure exacte). MIRAGE et le basket restent en pause. Version 2 du chantier : `chantier2.html`.

| Retour (ses mots, raccourcis) | Ce qui change |
|---|---|
| Tir : « On sait que » arrive trop vite, juste du texte en dessous | La rédaction se fait **sur la figure**, au rythme du joueur : il touche ce qu'on sait, choisit le lien, touche le « ? » ; chaque ligne s'écrit dans le carnet, en haut, à côté de la figure. |
| Tir : « 180 − … » incompréhensible à ce stade | Chaque chapitre commence par une **démonstration animée** (un arc de 180° s'ouvre le long de la planche droite, â en prend une part, le reste est b̂). Le nombre 180 et le signe − arrivent après elle. |
| Tir : où est le joueur, où regarde-t-il ? | Plus de ballon : le joueur est le menuisier, la pièce à couper est dans ses mains (en bas), elle se pose dans le coin vide. |
| Après une erreur : trop de texte, montre-le | Le coin montre ce qui ne va pas : un trou rose (il manque 7°, l'air passe) ou la pièce qui dépasse (7° de trop). Puis la démonstration rejoue sur la figure, 6 mots au plus. |
| Mauvaise réponse : je ne peux pas tirer | Rien n'est bloqué : un nombre touché après un nombre le remplace ; « Couper » marche dès qu'il y a une mesure. |
| Réponse par chance (Oui / Non) | Plus de choix à 2 réponses. Bolt pose une pièce fausse : on la **recoupe** avec les nombres. « Ça tient / ça roule » devient « La cale » : on calcule la cale (â − b̂, ou 0). |
| Planches : on voit quand ce n'est pas parallèle | Toutes les figures sont des croquis : les planches sont **dessinées** parallèles, seuls les nombres disent la vérité (« le dessin ne prouve rien »). Le niveau à bulle le montre après la coupe (bulle au milieu = droit). |
| Planches : « Explique au chef » ouvert une fois par curiosité | Le carnet du chef fait partie de chaque niveau, et il se remplit en touchant la figure (pas de liste de phrases à ranger). |
| Il faudra d'autres niveaux pour les autres notions | 11 chapitres : les coins (aigu, droit, obtus, plat), planche droite (180), coin du mur (90), tréteau en X (opposés), la roue (360), étagère sous le toit (correspondants), renfort en Z (alternes-internes), la cale (parallèles ou pas), ferme du toit (triangle), cadre photo (bissectrice, coupe d'onglet), le grand chantier (mélange). |
| Basket : adjacents = un demi-cercle ? | Jamais un demi-disque pour dire « adjacents » : 2 parts de couleurs différentes, collées. |
| Menu des mini-jeux à soigner | Une carte du chantier : un bouton par chapitre, avec son dessin et ses niveaux faits ; tous ouverts (l'adulte peut aller partout). |
| Texte coupé « Regarde â et b̂, puis par… » | Le chantier v2 n'écrit plus dans le dessin ; test « aucun texte ne dépasse ». |

Question de l'adulte : l'épaisseur de la planche change-t-elle l'angle ? Non. Les 2 bords d'une planche sont parallèles : l'angle de la coupe est le même sur le bord du haut et sur le bord du bas (correspondants). L'épaisseur change les longueurs, jamais les angles.

### Construit : `chantier2.html` (11 décembre, nuit)

- Une pièce = la mesure fabriquée avec les nombres (orange = ceux de la figure ; 180, 90, 360 arrivent avec leur démonstration ; − et ÷ 2). Elle n'entre qu'au degré près. Elle se dessine dans la main du joueur pendant qu'il calcule (aperçu en bas à gauche).
- Chaque chapitre : démonstration au rythme du joueur (▶), 4 niveaux (8 au grand chantier) : découverte, encore, Bolt (sa pièce fausse est posée, on la recoupe), un nombre en trop. Aux chapitres « même mesure » (opposés, correspondants, alternes), 180 est toujours proposé : c'est le piège des élèves, il faut choisir.
- Carnet du chef à chaque niveau : toucher ce qu'on sait (planche droite, petit carré, flèches des parallèles, petits traits, mesures) → « On sait que » ; le lien parmi 3 (un mauvais lien rejoue sa preuve : on voit qu'il ne tombe pas sur b̂) ; toucher b̂ → « Donc ». Les signes en vraies phrases les 2 premières fois (« â se lit angle a », « // se lit parallèle à », « ≠ se lit n'est pas égal à »).
- La cale : â et b̂ correspondants, l'étagère dessinée parallèle ; si â ≠ b̂, la cale (dessinée dans la jonction) vaut la différence ; si â = b̂, « pas de cale ». Rédaction du prof : « â et b̂ sont correspondants, mais â ≠ b̂. Donc (d) et (d') ne sont pas parallèles. »
- Ce qu'un doigt touche est calculé depuis le point touché (étiquettes d'abord), pas laissé au navigateur (il « aimantait » le doigt vers une planche).
- Les textes du dessin cherchent une place libre ; sinon un petit trait les relie à leur angle.
- Test : `NODE_PATH=$(npm root -g) node tests/chantier2.js [captures]` (3 000 figures refaites depuis les planches, chaque chapitre au doigt à 414, 5 à 320, 4 à 896 couché : démonstration, pièce fausse vue, carnet, mauvais lien, 3 erreurs, nombre remplacé, Bolt, cale, carte, rechargement, 44 px, textes séparés).

**Grille des 4 secondes (oubliée avant de publier ; remplie le 11 décembre, nuit, sur les captures 320, 414 et 896 couché) :**

| Écran | Le but se voit ? | Ce qui se prend se voit ? | Le retour se comprend sans mot ? | Une seule nouveauté ? |
|---|---|---|---|---|
| Carte | oui : le chapitre à faire est entouré d'orange, « Continuer » en vert | oui : 11 cartes avec leur dessin | — | oui |
| Démonstration | — (on regarde) | ▶ seul, en bas | l'arc bleu de 180° s'ouvre le long de la planche ; â et b̂ en prennent chacun une part | oui (la relation) |
| Niveau | oui : le coin vide en pointillés roses, « b̂ = ? » | oui : tuiles de nombres (orange = ceux de la figure), « Couper » grisé tant qu'il n'y a pas de mesure | — | oui |
| Pièce fausse | oui | oui : le calcul reste dans la case | oui : la pièce dépasse (hachurée, « 63° de trop ») ou laisse un trou rose | oui |
| 2 ratés | oui | les tuiles utiles brillent | « Les nombres utiles brillent. » | oui |
| Bolt | oui : sa pièce est posée, son calcul est écrit | oui | sa pièce dépasse ou laisse un trou | **non : 3 lignes, 19 mots** à lire avant de jouer |
| La cale | oui : « cale = ? » | oui : « 0° : pas de cale » est une tuile | après la coupe : le niveau à bulle sur l'étagère | oui |
| Carnet | oui : 3 lignes à remplir, la 1re en gras | la consigne dit quoi toucher | un mauvais lien rejoue sa preuve, bouton en pointillés orange | oui (une ligne à la fois) |

Défauts vus à froid sur ces captures, **pas corrigés** (l'adulte juge la version publiée) :
- **La cale** : quand aucune place libre n'est trouvée près de la jonction, l'étiquette « cale = ? » (puis « cale 3° ») part loin, sur l'autre planche, **sans trait de rappel** (`caleDraw` : `spot` sans le trait de `labelAt`). On ne sait plus où est la cale.
- **Démonstration de la planche droite** : l'arc bleu de 180° passe sur l'étiquette « b̂ = ? ».
- **Bolt** : sa bulle fait 3 lignes (19 mots) ; règle des bulles = 6 mots.
- **Police** : Lexend n'est pas embarquée dans `chantier2.html` (ni `tir.html`, `brouillon.html`).

---

## Diagnostic du 11 décembre (soir) : pourquoi les jeux sont répétitifs, et pourquoi tout se refait

Question de l'adulte : « Les jeux créés jusqu'à présent sont assez répétitifs, ils n'incluent pas les motivations qui poussent à jouer. Je dois à chaque fois te faire refaire plusieurs fois ce qui a été créé. Analyse les sources pour comprendre pourquoi. »

Ce que j'ai trouvé (documents relus, code du chantier v2, historique) :
- 8 versions en 23 heures, 42 commits, 2 814 lignes de documents de conception.
- **La même boucle courte partout** (1 question → 1 bonne réponse → la suivante), seul l'habillage change ; **aucune boucle longue** (rien ne grandit, rien ne s'ouvre, rien n'est à soi). MIRAGE était la seule version où une réponse changeait la suite.
- À « répétitif », j'ai répondu par **plus de chapitres** (9, puis 11) : plus de la même boucle.
- Les stratégies qui donnent envie (S6 combiner, S7 débloquer, S11 créer, M3 revenir) sont écrites dans `fonctions.md`, pas dans le jeu. Portes 1 à 6 validées par moi seul, en 11 minutes.
- Les règles de l'appli (jamais raté, aides en 3 niveaux, aucune étape qui manque) appliquées au jeu entier : ça laisse un tuteur, pas un jeu.
- Je construis tout le chapitre avant d'avoir vérifié le cœur ; je corrige les symptômes de chaque retour, pas la cause ; mes tests vérifient que ça marche, pas que ça donne envie.

Avis d'une autre IA, transmis par l'adulte (sans les fichiers de `source/jeu/`) : `CLAUDE.md` trop long (mesuré : 136 000 caractères sur 278 lignes, le jeu y était noyé) ; on change de jeu au lieu de l'améliorer ; Octalysis utilisé comme liste à cocher ; **échec dans le jeu ≠ échec de la personne** ; règles de variété testables par le code. Gardé. Nuancé : le hasard n'est pas ce qui manque (les décisions, oui) ; la justification ne devient pas optionnelle (c'est un des 4 buts) mais un pouvoir.

| Réponse de l'adulte (ses mots) | Ce qui change |
|---|---|
| « L'élève n'a jamais joué : le problème n'est pas là pour l'instant. Pas besoin de l'élève pour le moment. Ne rejette pas la faute sur lui. » ; « Je n'ai quasiment aucun temps avec l'élève hors des cours… Je fais office de testeur. » | L'adulte est le testeur, on ne propose plus de faire essayer l'élève. Avant chaque version, je la joue moi-même et je remplis la grille « Envie » (`CLAUDE.md` du jeu). |
| « Pourquoi est-ce qu'il faudrait une seule boucle ? Je n'ai pas compris. » | Mal dit de ma part : il en faut 2, emboîtées (courte et longue) ; c'est la longue qui manque. |
| « Le jeu est un autre chantier, sans date limite : ok. » | Le jeu n'est plus l'outil de révision du contrôle. |
| « ok » au plan (consignes du jeu à part, jeu figé, boucle longue montrée avant d'être codée) | `source/jeu/CLAUDE.md` (consignes courtes, qui commandent) ; 1 ligne dans le grand `CLAUDE.md` ; `chantier2.html` figé, plus de nouveau prototype ; `plan-boucle-longue.md` à valider. |

---

## Lot 1 de la boucle longue (11 décembre, nuit) — pour l'essai n° 4

Fait (détail : `plan-boucle-longue.md`, section 9) : ma cabane (accueil), 20 commandes de 2 ou 3 coupes enchaînées, l'épreuve, on ne recoupe que la pièce fausse, 10 outils qui s'ouvrent, planches et réserve, cabane qui s'agrandit (étages). Défauts connus de l'essai n° 3 corrigés (cale, arc, Bolt, Lexend).

Ma grille « Envie », remplie en jouant (une partie entière au doigt : 29 commandes, puis les 5 premières jouées en regardant chaque écran) :

| Question | Ma réponse | Ce que j'ai changé avant de te donner la version |
|---|---|---|
| 1. À quelle minute je m'ennuie ? | Vers la 3e minute, la 1re fois : le carnet du chef revenait à chaque coupe (2 carnets pour la rampe, les mêmes 3 touchers). | Un seul carnet par objet, sur la pièce de la notion la moins sue. |
| 2. Combien de vraies décisions en 2 minutes ? | 2 ou 3 : quelle commande, où poser l'objet (et le déplacer). Dans la coupe, toujours « trouver le nombre ». | Rien de plus au lot 1. Lot 2 : le gabarit (choisir de rédiger pour aller plus vite), 2 chemins justes. |
| 3. Envie de voir la suite ? | Oui : l'outil « à gagner » en pointillés, la bannière « Nouvel outil », la cabane qui prend des étages. | — |
| 4. Un peu peur de rater ? | Pas aux 2 premières commandes (tout est jugé tout de suite). À partir de la 3e : oui, un peu (pas de vérification avant l'épreuve, planches comptées). | « Le chef ne vérifie plus : l'épreuve dira. » pour qu'on sache pourquoi rien ne se passe. |
| 5. Qu'est-ce qui est à moi à la fin ? | La cabane, avec mes objets là où je les ai mis. | — |

Grille des 4 secondes : la cabane (le but = la bannière, ce qui se prend = les cartes de commande, une seule nouveauté) ; l'épreuve (l'objet, la pièce entourée et son numéro, un seul bouton). Point faible restant : sur téléphone, les outils sont sous les commandes (il faut descendre pour les voir).

Ce que je te demande de regarder à l'essai n° 4 :
- Les 2 premières commandes (5 minutes) : est-ce que choisir sa commande et poser l'objet donne envie de faire la suivante ?
- La 3e commande : l'épreuve qui trouve ta pièce fausse (coupe exprès une pièce fausse), puis recouper seulement elle.
- La cabane après 5 ou 6 objets.
- Pour aller vite : « Pour l'adulte » → « Tout ouvrir » donne les 10 outils.

---

## Essai n° 4 (12 décembre) : retours de l'adulte sur le lot 1 (et sur l'ancienne version)

Verdict de l'adulte : « il y a des choses intéressantes mais c'est ennuyant à souhait » ; « plusieurs choses semblent ressembler à l'ancienne version » ; « pour un élève il y a beaucoup de choses à lire, et c'est assez passif ». C'est le **signal « mauvaise direction »** de `CLAUDE.md` du jeu : j'arrête de coder. Cause et piste : `plan-decoupe.md`.

| Retour de l'adulte (ses mots) | Cause | Ce qui change |
|---|---|---|
| « 90 degrés devrait être écrit à côté de l'angle de 90°. Pourquoi il y a un "?" à côté du texte ? » | Le « 90° » de la démonstration est posé là où il y a de la place, pas sur l'angle ; « b̂ = ? » reste affiché pendant la démonstration. | Une mesure toujours dans son angle ; rien d'écrit pendant une démonstration sauf ce qu'elle montre. |
| « La voix de synthèse s'active ici. Pourquoi ? » ; jeu de foot : « ça ne sert à rien ici, surtout que ça lit mal les angles » | Le son est allumé par défaut et chaque consigne est lue (pensé pour un élève qui lit difficilement). Les angles sont mal lus. | Voix coupée par défaut ; un bouton « écouter » ; les angles lus en vrais mots. |
| « Associe tes explications d'aigu, obtus… à des animations pendant que tu les expliques. » | Le texte arrive avant ou après l'animation, pas avec elle. | Le mot apparaît sur l'animation, au moment où elle le montre. |
| « On ne voit pas toute la planche plate. Un dézoom serait adapté. » | Le cadrage suit les angles, pas les planches entières. | La figure entière toujours dans l'écran. |
| « Touche angle b, écris la conclusion » : « pas tout compris, est-ce qu'on va me demander un calcul ? qu'est-ce que je dois toucher précisément ? » ; « ça ne veut pas dire grand-chose » ; « beaucoup trop flou » | Une consigne en mots pour un geste qu'on ne voit pas. | Ce qu'il faut toucher se montre (il brille, un doigt dessiné), sans phrase. |
| « Pourquoi il y a écrit "trop grand" / "trop petit" ici ? » | Le mot arrive sans qu'on voie à quoi il se rapporte. | Le retour se voit sur la pièce (elle bâille ou dépasse), sans mot. |
| « Donc b est un angle droit : le coin d'une feuille » : « le coin d'une feuille ne fait pas partie de la justification, c'est un exemple » | J'ai mis l'exemple pour comprendre dans la ligne à recopier (règle de l'appli : à recopier ≠ pour comprendre). | L'exemple sort de la rédaction. |
| « Enlève le texte "Bien rédigé, le chef est content". » | Phrase vide. | Enlevée. |
| « Image et texte se chevauchent à certains endroits. "Une planche droite : un demi-tour" et sur l'image 42° et 180°. Choisis ce qui reste affiché. » | Trop de textes en même temps. | Une seule chose écrite à la fois. |
| « Le carnet du chef, touche ce qu'on sait » : « la planche droite en surbrillance, intéressant, mets-la davantage en relief. Les étapes d'après vont trop vite. » ; « beaucoup trop flou ; je touche 145°, rien ne se passe, alors que je sais ce nombre » | La consigne ne dit pas quoi toucher ; la mesure connue (l'étiquette) n'est pas prise comme « ce qu'on sait ». | Ce qu'on sait se touche partout où il se voit (le nombre aussi) ; plus de relief ; le rythme est donné par le joueur. |
| « 180 − 35 à sélectionner plutôt qu'à déduire, intéressant (au début). Mets ces nombres mieux en relief, et aide à comprendre visuellement pourquoi on fait ce calcul. » | Le « pourquoi 180 » est dans la démonstration, pas sur les tuiles. | Gardé ; le 180 relié à ce qu'il mesure (la planche droite). |
| « Les mots comme "supplémentaires" : en gras sur la 1re ligne, et l'explication plus petite en dessous ? » | — | Oui. |
| « 94° de trop » : « est-ce que je dois enlever 94 ? Puis 180 − 37, mais pourquoi ? Embrouillé à cause du visuel, pas de la réflexion. » ; « les étapes d'avant, très répétitives, je ne pense pas que ça m'ait aidé à apprendre » | Le retour est un texte qui ressemble à une consigne ; la démonstration qui rejoue n'explique pas ce qui cloche. | Le retour se voit sans mot ; la répétition vient de la boucle courte (voir `plan-decoupe.md`). |
| « Fais en sorte qu'il voie quelques visuels ou "spoils" de ce qu'il pourra faire. Il faut qu'il trouve un sens. » ; « je pensais que ça aurait été un jeu de construction de meubles stylé » | Rien au début ne montre à quoi ça sert. | L'accueil montre ce qu'on pourra fabriquer, fini. |
| Idée : « couper des formes pour faire des constructions… comme de la menuiserie… une sorte de Tangram ? … patrons à imprimer… le refaire dans la vraie vie… sans beaucoup de texte. Creuse pour être sûr qu'on parle de la même chose avant de lancer quoi que ce soit. » | — | `plan-decoupe.md` : l'idée creusée, la couverture du chapitre, un morceau de 2 minutes ; questions à l'adulte. Rien n'est codé. |

## Essai n° 5 (12 décembre) : l'atelier, morceau de 2 minutes

L'adulte : « c'est toi le concepteur. Contredis-moi s'il le faut. » Ses réponses : calcul pour couper et pour assembler du bois déjà coupé ; au calcul ; meubles et motifs ; « décide en anticipant l'avenir ». Décisions : `plan-decoupe.md`, section 8.

| Ce qu'il dit ou demande | Ma décision | Où |
|---|---|---|
| « Justifier pour recevoir, des fois ? » | Toujours : la preuve (2 tampons) ouvre la scie ou le bac. Mais l'aide à la rédaction s'estompera (sinon il ne saura jamais l'écrire au contrôle). | `atelier.html`, `proofDone` |
| « Avec calcul, qu'en penses-tu ? » | Oui, avec 3 garde-fous contre le tâtonnement : molette fermée avant la preuve, une planche par coupe, croquis pas à l'échelle à partir du 3e objet. | `plan-decoupe.md` 8.1 |
| Assembler du bois déjà coupé | Je le contredis sur la forme : 4 étiquettes visibles = trouver au hasard. Le bac répond à un nombre (« Chercher : 55° ») ; sinon la cale est coupée sur mesure. | `pickWedge` |
| « Associe aigu, obtus aux animations » | Le mot suit la lame quand on tourne la molette ; chaque angle de la pièce coupée porte son mot. | `workCadre` |
| « 90° à côté de son angle », « ? » bizarre | 90° juste à côté du petit carré ; « ? » dans l'angle cherché, avec son arc. | `planCadre` |
| « Trop grand / trop petit », « 94 de trop » | Plus de ces mots : on voit le jour ou le chevauchement, et le calcul le dit (« 40° + 40° = 80°. Le coin : 90°. »). | `ctlUI` |
| Mots du cours en gras, explication en petit dessous | Chaque ligne de la rédaction : le gras, puis l'explication. | `.fiche small` |
| « Bien rédigé, le chef est content » | Disparu. Le retour, c'est l'objet fini au mur. | — |
| Pas de sens, pas de « spoil » | Le mur montre dès le début les 6 objets (4 en silhouette). | `WALL` |
| La voix se lance seule | Coupée partout ; le haut-parleur lit sur demande, les angles en mots. | `speak` |
| Meubles et motifs | Meubles = la campagne ; motifs = avec les chutes (pas encore codé). | plan 8.3 |
| Avenir | « L'atelier », nouveau fichier ; DONNÉES / MOTEUR / DESSIN séparés (d'autres chapitres de géométrie pourront s'y brancher). | plan 8.4 |

**Grille « Envie » (je l'ai joué en entier, 414 / 320 / 896 couché)** :
1. Ennui : pas dans les 2 minutes. Risque : rater 3 coupes de suite, c'est 3 fois le même écran.
2. Décisions : 4 (quels tampons, quel angle régler, poser ou recouper, quel nombre demander au bac).
3. Envie de voir la suite : oui, les silhouettes du mur. Mais il n'y a que 2 objets.
4. Un peu peur de rater : oui, la planche se consomme et on voit le jour.
5. À moi : le cadre et l'étagère au mur, 2 fiches.

**Ce qui reste faible (à vérifier par l'adulte)** : les tampons se trouvent encore en essayant (4 choix, chaque erreur dit pourquoi) ; au cadre, le croquis est juste, donc 45° se voit à l'œil (le piège « pas à l'échelle » arrive au 3e objet) ; recharger en plein objet le recommence (1 minute).

## Essai n° 5 bis (12 décembre) : l'atelier, tout à la main

| Retour de l'adulte | Ce qui change |
|---|---|
| « Pose deux tampons sur le plan : pas assez clair » | 2 ronds en pointillés, nommés « On sait que » et « Le lien », reliés au coin et au joint ; la bulle est à côté du rond ; un doigt dessiné montre le geste. |
| « Pas clair qu'il faille déplacer le curseur pour couper » | Plus de curseur : un bouton bleu à tourner sur une graduation de scie, puis une poignée à tirer. La bulle est collée au bouton. |
| « 135 obtus : je ne voyais pas à quoi il correspondait » | Une étape à part : « Touche le coin le plus ouvert ». Le nombre s'écrit dans le coin, avec son arc ; l'autre angle de l'autre côté du trait ; le bord s'allume. |
| « On coupe une seule pièce, tout le cadre se fait tout seul… de A à Z » | Les 4 côtés coupés un par un (pousser jusqu'à la butée, tirer), la 1re essayée dans le coin, puis assemblés à la main ; la photo choisie. |
| « Pas tout le texte au même moment, step by step » | Une ligne de la rédaction à la fois, quand sa preuve est posée ; une seule bulle de 6 mots au plus. |
| « Ligne droite et 2 morceaux se ressemblent » | Tampons redessinés en formes pleines : demi-disque (ligne droite), quart en 2 couleurs avec le petit carré (2 morceaux). |
| « L'étagère : participer davantage » | Fixer l'étagère, l'équerre, la 1re cale, le rapporteur, couper la 2e cale, poser le ballon et la coupe. |
| « Animations, déplacer des objets » | Tout se glisse (ou se touche) ; la scie tourne, la lame descend, copeaux. Pas de bibliothèque de jeu (raisons : `plan-decoupe.md`, section 10). |
| « Mes fiches : que du texte » | Dessin de l'objet + schéma du coin en couleur + chaque ligne avec son tampon + « Refaire ». |
| « Le test du foot : tu as modifié quelque chose ? » | Une seule ligne dans `tir.html` : la voix ne parle plus toute seule (seulement les bruits). Rien d'autre. |

La cause : en version 1, on choisissait au lieu de manipuler, et l'appli faisait le reste. Grille « Envie » : `plan-decoupe.md`, section 11.

## Retour sur l'essai n° 5 bis (12 décembre au soir) : signal, 2e fois « pas clair »

| Retour de l'adulte | Ce qui change (plan : `plan-decoupe.md`, section 12) |
|---|---|
| 2 cercles d'un coup, trop d'informations | Une seule question à la fois : le coin, puis le joint. Rien n'apparaît avant d'être utile. |
| « Le lien » : une colle ? | Le mot disparaît : « On sait que… », « La règle… », « Donc… ». |
| La scie : pas compris | On tourne la lame elle-même, le nombre en gros contre la planche ; couper = glisser le long de la lame. |
| 90 ÷ 2 écrit 2 fois sans résultat | Étape du calcul, avec aides graduées (partager en 2, barres de 10, puis la réponse). |
| Après la mesure, on aurait dit que j'avais faux | Plus de pointillés pour « pose ici » (ils veulent dire « pas encore juste »). |
| 2e équerre ? / texte qui cache l'image | Plus de contour d'équerre : le coin s'allume. Résultat écrit sur le coin, bulles dans un espace libre. |
| Le rapporteur disparaît tout de suite | L'aiguille monte en 2 s, le joueur touche « 35° », puis l'outil repart. |
| Icônes « coin en 2 morceaux » | Tampons redessinés : « Coin droit », « Moitié-moitié », « Ensemble 90° », « Ensemble 180° ». |
| Pas d'aide pour les calculs ; consigne de départ ? | Aide au calcul partout ; une carte « commande » au début de chaque objet. |
| 2 planches alors qu'il en restait une | Un seul stock pour tout l'atelier ; le chariot qui en apporte 3 se voit et se dit. |
| « C'est plein » ? | « Pas de trou, rien ne dépasse ! » |
| Soigne les visuels | Bois veiné, ombres, outils plus grands, dessin plus haut en portrait. |

Cause : une seule nouveauté par écran n'était pas tenue ; des mots du prof (« le lien ») au lieu de mots de joueur ; pointillés à double sens.

## Retour sur la planche du jeu (12 décembre) : « L'atelier du quartier »

L'adulte valide l'univers et Bolt, choisit le web, enlève les rendez-vous (« je te fais confiance pour traiter entièrement le jeu ») et demande une prise de recul avant la boucle. Conception v2 : `quartier.md`.

| Retour de l'adulte | Ce qui change (`quartier.md`) |
|---|---|
| L'enveloppe est pleine d'angles | 1er geste du jeu : ouvrir le rabat (l'angle = une ouverture) ; à la fin, la lettre dépliée cache tous les angles du chapitre (section 8). |
| Nommer son apprenti (un début de CD4) | Pseudo choisi (proposé, jamais le vrai prénom exigé), gardé sur l'appareil (section 1). |
| Les mêmes angles dans différentes parties | Chaque notion revient dans 3 lieux au moins ; une commande sur 3 mélange une ancienne notion (sections 1 et 6). |
| Le carnet, une règle par page : très bonne idée | Gardé ; chaque page a un dessin à manipuler et « Explique autrement » (section 5). |
| Réutiliser les compétences acquises | Problèmes mélangés, clients qui reviennent, nouveautés qui rouvrent les anciens lieux (sections 6 et 8). |
| 3 lettres (son cours) ou 1 lettre | 3 lettres par défaut (« la lettre du coin au milieu, comme le jambon dans le sandwich ») ; réglage de l'adulte : 1 lettre (section 5). |
| S'attacher à Bolt et à tous les personnages, sans pavés | Bolt utile, avec son envie, sa peur, ses gags, son évolution, sa mémoire ; scènes sans mots ; chaque personnage a sa forme, sa voix en bips, son caractère (sections 3 et 4). |
| Reconnaître chaque outil, le soigner | Outils dessinés comme les vrais ; chacun sa leçon d'atelier (section 5) ; guide de style avant le jeu (section 11). |
| Réussir 1 ou 2 fois ≠ maîtriser | Maîtrise = sans aide, 3 situations, 2 jours, expliqué ; gabarits carton → bois → métal ; révision espacée (section 6). |
| Soigner chaque visuel | Guide de style, personnages animés, captures regardées à chaque étape (section 11). |
| « Angle » peut être flou | La 1re page : ouvrir (porte, rabat, ciseaux), tourner (faire un 180), le coin ; le piège des côtés longs (section 5). |
| La soustraction est abstraite +++ | La planche elle-même comme barre, compter ce qui manque, vérifier en recollant ; au rythme des touchers ; « Explique autrement » ; calculette réglable (section 5). |
| « Ça veut dire quoi la règle ? » | Le mot disparaît : tampons « Sur le plan / Toujours vrai / Donc » ; chaque mot du prof a son image (section 7). |
| Pédagogue sur chaque compétence technique | Un moule pour chaque compétence (6 temps) et 3 façons de la montrer (section 5). |
| S'amuser librement après chaque niveau ; débloquer dans les niveaux d'avant ; préparer les 2 dernières phases | Bac à sable par lieu, 64 plans, nouveautés qui rouvrent les lieux ; les 4 phases d'Octalysis préparées dès le début (sections 2 et 8). |
| Bulle : un peu plus si indispensable | Règle changée : 6 mots, un peu plus si indispensable, jamais de pavé. |
| Justifier : aucun terme confus | Section 7. |
| L'atelier libre : plus de 50 éléments, beau à voir | 64 plans en 8 familles, pages grises visibles dès le début, objets posés dans le quartier (section 8). |
| Du feu dans chaque lieu | Un grand moment par lieu, le « jus » du jeu, et un réglage « Moins d'effets » (section 9). |
| Bolt drôle ou enfantin : à toi de le rendre drôle (qu'on l'aime, ou qu'on le déteste un peu) | Comique de geste, gags qui reviennent ; une vantardise qui agace, puis une excuse (section 3). |
| Séance : le jeu peut durer longtemps | Leviers d'Octalysis par phase et par lieu (section 2). |
| Voix seulement si agréable, avec réglage | Bips pour les personnages ; lecture à voix haute seulement si une bonne voix existe, coupée par défaut (section 10). |
| Pas de rendez-vous | La boucle continue seule ; message court à la fin de chaque grande partie (section 12). |

Ce que j'ai changé de moi-même, en prenant du recul : l'examen de l'inspectrice devient le diplôme de Bolt (préparer quelqu'un d'autre fait mieux apprendre, et aucun examen ne juge le joueur) ; Bolt ne rate plus à chaque commande (gag usé) ; 4 à 6 commandes courtes par lieu au lieu de 3.

| Retour de l'adulte (12 décembre, suite) | Ce qui change |
|---|---|
| Le rapporteur : tous les détails pour se repérer et bien le placer | Origine (croix), ligne de foi (souvent au-dessus du bord du plastique : piège), 2 rangées, graduations de 1, 5 et 10 ; aide au placement en 4 temps (loupe sous le doigt, aimant léger, rangée qui part de 0 en couleur) qui s'efface jusqu'au vrai rapporteur (`quartier.md`, section 5). |
| Du mystère (« tu sauras ce secret une fois que… »), des histoires sans incohérence | `histoire.md` : la bible (faits, âges, chronologie), 1 grand mystère (le coffre à 5 molettes en degrés : chaque ami d'Odette donne un angle à trouver) et 3 petits (les bruits la nuit, la photo coupée, le plan 64) ; jamais plus de 2 histoires ouvertes ; qui sait quoi et quand ; test de cohérence. Critique écrite (section 1) : un secret s'ouvre en avançant, jamais par un test réussi ; rien de sombre. |

| Retour de l'adulte (12 décembre, la liste des mots interdits) | Ce qui change |
|---|---|
| « Ce n'est pas le mot qui doit être interdit. C'est ce qu'il y a derrière que tu dois comprendre : échec dans le jeu ≠ échec de la personne. » (à propos d'« angle nul », un mot de son cours bloqué par la liste) | La règle porte sur ce que le joueur pense de lui en lisant, pas sur une liste : chaque message se relit avec la question « qu'est-ce que le joueur pense de lui ? » (`CLAUDE.md` du jeu). La liste de `quartier/src/words.js` devient un filet de sécurité ; elle retire « angle nul » (nom de maths) avant de chercher ; `briques.mjs` le vérifie, et vérifie qu'un « nul » qui ne nomme pas un angle reste attrapé. |

| Demande de l'adulte (12 décembre, la suite du chantier) | Ce qui change |
|---|---|
| « Les prototypes, en version imaginée, de la suite du chantier sous le toit (v1), comme tu penserais le faire. Ça doit aider le joueur à maîtriser tous les types d'angles vus en 5e (de « je ne sais pas faire » à « je sais exactement comment le faire »). » Forme : « choisis, mais pas [le vrai jeu] pour l'instant ». Ses 2 cours envoyés (jamais dans le dépôt). | `chantier-suite.html` (maquettes cliquables) et `chantier-suite.md` : la maison de la cave au toit, 9 chantiers (un geste nouveau chacun), un moment clé jouable par chantier, 5 marches « je découvre → je l'explique », maîtrisé = marches 3 à 5 sans aide sur 2 jours (gabarit carton → bois → métal, jamais un score), la crémaillère sans fin, le programme de ses cours notion par notion. « L'atelier du quartier » reste le jeu en cours tant qu'il n'en décide pas autrement. |

| Demande de l'adulte (12 décembre, un nouveau jeu avec la Boîte à jeux) | Ce qui change |
|---|---|
| « Créer un jeu pour maîtriser les calculs des différents angles et leurs justifications. » Sources : ses 3 PDF (cours, cours annoté avec exercices corrigés, 16 figures « couples, mémorisation » ; jamais dans le dépôt). Méthode : la Boîte à jeux. « Accessible pour enfants et adultes qui n'ont aucune connaissance. » « Inutile de tout vouloir faire d'un coup. » Réponses : il **remplace le quartier** ; joué **seul** (« 15 min » était ma proposition ; corrigé par l'adulte : pas de limite) ; hors ligne, rien ne quitte l'appareil, gratuit. | Fiche `pour-tous/jeu.md` (étape 1 : la notion en 5 étages tirée de ses cours, les erreurs fréquentes à confirmer). Le quartier passe en pause (`CLAUDE.md` du jeu et racine). On avance une étape de la boîte à la fois, avec son accord. |
| Retour de l'adulte sur le prototype 1 du vitrail (13 décembre) : « Les encarts avec du texte à côté du jeu sont interdits dans tout le jeu » ; pas de langage scolaire ni de « sur la copie ça s'écrit » ; « Le coin au petit carré s'appelle un coin carré » trop ambigu ; « j'ai eu du mal à comprendre l'histoire des bonds et coupe d'après tes calculs » ; soigner les transitions ; un mot nouveau jamais avant d'être compris ; lisibilité des chiffres | Revue écrite dans `pour-tous/jeu.md`, B17 (constats, causes, ce que la boîte demandait déjà, ce qu'elle ne dit pas, 10 nouvelles règles ; anciens passages barrés). Prototype 2 construit (B18) : plus de panneau ni de bulle, texte seulement sur les étiquettes, le carnet et le calibre ; parts de 10° dans l'angle au lieu du ruban à bonds ; preuve = l'indice choisi, dite en 3 lignes de tous les jours ; dessin juste ; serre et plantes dès le début ; sons ; textes de 16 px au moins, mesurés par le test. |
| Retour de l'adulte sur le prototype 2 du vitrail (13 décembre, soir) : « les plantes dorment : pourquoi ? » ; « long ou court : qu'est-ce qui est long ? » ; « langage robot » ; « la manière et le timing dont tes explications arrivent… un cours déguisé… on veut me forcer à apprendre ? » ; textes à côté de l'image concernée ; « il a mis 60 » ; « on rajoute du mauve et il faut enlever : illogique ; pourquoi 180 ? » ; 2 feuilles avant 130° pas comprises, « il s'est senti trompé » ; peu d'action ; 5/10 ; « ça pue l'éducatif » ; « pas sûr que ce soit pour ado 12-13 ans » | Signal (même cause 2 fois) : code arrêté. Cause : le jeu suit l'ordre du cours et le carnet fait la leçon entre 2 gestes ; le calcul est écrit, pas fait ; le rêve du joueur n'a jamais été demandé. Recherches (respect des ados, anxiété des maths, compléter avant d'enlever, interface spatiale) et 6 manques de la boîte : `pour-tous/jeu.md` B19. Choix de direction demandé à l'adulte. |
| Réponse de l'adulte au diagnostic (13 décembre, nuit) : « prends du recul… mets-toi en place un squelette solide. Ne refais pas juste les décos » ; « on aurait dit que tu lis juste les cours… et que tu les appliques dans l'ordre en les déguisant d'une interface de jeu » ; « soit créatif… biais, histoires, métaphores… scènes irréalistes » ; « ne sois pas chiant (mais enseigne quand même) » ; « est-ce qu'il serait interdit que le joueur s'amuse ? » ; « il a mis 60 : vois plus loin » ; « le tout et ses parties : au grand jamais » ; carte blanche | Tout refait, pas redécoré. Squelette `pour-tous/squelette.md` : une seule clé que les ados ont déjà (« faire un 180 ») d'où sortent toutes les règles ; on joue d'abord, le mot du collège vient après, sur la carte ; le glitch (« tes yeux mentent ») rend la preuve nécessaire ; le tag se complète jusqu'à 180, on n'enlève jamais. « Il a mis 60 » : il a répondu au contrat de l'école (âge du capitaine), pas au problème ; le nombre n'avait pas de conséquence. Prototype 3 « 180 » : `pour-tous/proto3.html`, test `tests/proto3.js`. |
| Retour de l'adulte sur le prototype 3 (13 décembre, nuit) : « ton jeu est stylé » ; « à partir de ‹ tes yeux mentent ›, j'ai été un peu perdu, aussi bien visuellement que dans ce qu'il faut faire » ; « des défis devront être ajoutés » ; « l'élève doit pouvoir maîtriser les compétences de calcul du cours (trouver des angles, deviner des mesures, justifier) : le jeu pourra-t-il le faire en restant agréable ? » ; « tu sembles être dans la bonne direction » | Diagnostic dans `pour-tous/squelette.md` section 0 (2 nouveautés d'un coup au Glitch, repère « flèche sur le rail » perdu sans raison visible, mensonge écrit au lieu d'être montré, sortie coupée). Prochaine étape : tag appris au Toit d'abord, glitch montré (la ville se tord puis se redresse), bande de 3 s. Pont vers le cours et défis proposés : section 10. Pas encore codé. |
| Retour de l'adulte (13 décembre, nuit) : « le rendu du jeu actuel semble bien » ; « la triche est possible : j'ai pu cliquer sur l'écran à la destination où je souhaitais aller sans utiliser le curseur » ; « chrono contre son fantôme : bonne idée ; ça peut même être en le minimum de coups possible ; à toi de trancher » ; questions : ce qui a bloqué jusqu'ici, les mesures du cours dans des niveaux plus hauts, les mots du prof, la figure du livre, faut-il prendre du recul | Cause de la triche : là où le dessin dit vrai, viser à l'œil suffit (le calcul ne sert à rien). Nouvelle règle : l'œil ne résout jamais ce que le calcul doit résoudre (`CLAUDE.md` du jeu). Leçons de tout le travail écrites en tête de `source/jeu/CLAUDE.md`. Recul et plan de la suite : `pour-tous/squelette.md` section 11 (règles du jeu entier, quartiers, pont vers le cours, défis tranchés, lots). Pas encore codé. |
| Réponse de l'adulte (13 décembre, nuit) : « Tu demandais souvent ‹ vérifie erreurs, oublis, incohérences › : qu'est-ce que je dois demander ? » ; « le son : rien à redire il est bien » ; « Moins d'effets : carte blanche » ; « fais de l'or dans les fichiers MD » ; « rajoute dans le dépôt [Boîte à jeux]… Je ne veux plus jamais qu'un de mes jeux tombe dans ces erreurs. … tu as même carte blanche pour ne pas aller dans mon sens » | Plus besoin de demander la vérification : je la fais et je la dis en une ligne (« Vérifié · Trouvé · Reste ») ; ses questions à lui : « joue-le comme le joueur : où es-tu perdu ? », « peut-on gagner sans le calcul ? », « le squelette est-il faux ? ». Son : gardé. « Moins d'effets » : lot A. Boîte à jeux refaite (9 erreurs en tête, un jouet jouable avant toute conception, test « le tricheur »). `CLAUDE.md` racine de 131 Ko à 7 Ko (détail déplacé tel quel dans `source/regles-angles.md` et `source/fractions/regles-fractions.md`), consignes du jeu allégées. |
| Réponse de l'adulte (13 décembre, nuit) : « Plus rien à demander : la raison pour laquelle je demandais à chaque fois, c'était parce que à chaque fois tu trouvais des erreurs à corriger. Donc à chaque fois je me disais "il doit encore y en avoir cette fois aussi" » ; « Son gardé tel quel : ok, mais n'hésite pas, si tu l'estimes utile, à changer des sons selon les niveaux (un peu comme dans certains jeux d'arcade) » ; « tu peux lancer le lot A » | Lot A fait : prototype 4 (`pour-tous/proto4.html`, test `tests/proto4.js`) : le tag appris au Toit, le glitch montré puis la ville redressée, bande de 3 s, la roue se prend par sa flèche, sortie toujours entière, « Moins d'effets », une musique par quartier. La vraie cause du « vérifie » écrite (je faisais une seule passe) : 2e passe faite seul avant « fini » (`CLAUDE.md`, Boîte à jeux `lecons.md` famille 9 et `verifier.md`). Détail : `squelette.md` section 0 et 9 bis. |
| Retour de l'adulte sur le prototype 4 (13 décembre) : « le curseur cache parfois les mesures, et des fois le doigt du joueur aussi » (capture iPhone, Ligne 2) ; questions : carte blanche aussi sur les fichiers du PC ? ; « sans les maths, le geste amuse-t-il ? / sans les maths, peut-on gagner ? » : est-ce à moi de les poser ? ; « ma limite hebdomadaire est bientôt atteinte : veille à ce que l'autre compte ait tout ce qu'il faut » | Tags des croisements devant soi et bombes par-dessus la roue ; pendant le glissé au doigt, le nombre, le tag et la peinture évitent le doigt et la main ; test qui le vérifie (bug remis exprès : attrapé). Les 2 questions sont les miennes (étapes 3a et 3b de la Boîte) : je les pose à chaque morceau. Elles ont trouvé un trou : 3 ratés exprès posent la réponse → 1re chose du lot B (`squelette.md` section 0). PC : carte blanche limitée au dossier du projet (`CLAUDE.md` racine, Sécurité). |
| Retour de l'adulte sur le prototype 4 (13 décembre, journée) : « tu sembles partir du principe que le joueur sait quels calculs faire (angle affiché 130 donc pivoter de 50) : c'est à toi de lui montrer tout ça » ; « on se perd dans la façon dont les tags sont faits (arrière caché, pas appris le réflexe de regarder les mesures avant d'avancer) » ; après une erreur, « trop confus pour savoir quoi et comment faire, me sortir de là » ; « revois tes parties "les yeux mentent" : très bonnes idées, mais que le joueur soit perdu uniquement ce qu'il faut » ; « 130 sur la gauche : comment savoir de combien de crans tourner pour récupérer la gourde sur ma droite ? Dans les débuts, le jeu doit m'aiguiller, au besoin après des actions essayées » ; l'histoire du jeu : « au moment voulu, c'est toi qui gères le timing » ; « carte blanche » | Cause : pas le squelette, des marches manquantes (le Toit apprenait « nombre du tag = virage », faux à la Ligne ; 3 nouveautés à la Ligne 1, dont une bombe sur une route des opposés par le sommet ; l'aide disait l'écart, pas la méthode). Prototype 5 (`pour-tous/proto5.html`, test `tests/proto5.js`) : flèche sans poignée tant que le tag n'est pas lu ; la trace dans la roue ; Ligne 1 ville droite (« ? » dans la place vide, demi-tour qui s'allume) ; peinture et virage sur 2 anneaux ; aide piste → crans comptés et « 120 + ? = 180 » → « PAS GRAVE » au 4e essai ; bombes sur des routes apprises, dessinées en bombe. L'histoire : juste après l'essai du 5, avant le lot B. Détail : `squelette.md` section 0. |
| Retour de l'adulte sur le prototype 5 (13 décembre, soir, captures iPhone de la Ligne) : « est-ce qu'il manque des étapes pour comprendre le pourquoi du 180 ? » ; Ligne 3 : « un peu flou, fouillis visuel, peut-être manque de repères, est-ce qu'il manque une ou des mesures, des étapes avant cela, des instructions pour aider ? » ; « fais-toi tes retours, pas uniquement sur ce que je t'envoie » ; « carte blanche » | Cause : le 180 (la ligne droite) ne se voyait qu'après la réussite ; la Ligne 3 ajoutait 2 croisements, 2 tags et la lecture libre d'un coup (sur ses captures : aucun tag lu) ; le 2e croisement dans la roue ; les 2 tags du même rose ; la flèche restée sur l'erreur. Prototype 6 (`pour-tous/proto6.html`, test `tests/proto6.js`) : le demi-tour « 180 » blanc sur la roue, le calcul en direct (« 130 + 40 = 170 » → « 130 + 50 = 180 » en vert), un seul tag vif, Ligne 3 redessinée (2e croisement hors de la roue), lecture obligatoire à toute la Ligne, roue remise à 0 après une chute, « VIRAGE 0° », et un vieux défaut corrigé (« 40 DE TROP » ne reste plus affiché). Détail : `squelette.md` section 0. |
| Retour de l'adulte sur le prototype 6 (13 décembre, fin de soirée) : « plutôt que de refaire à chaque fois plusieurs prototypes, faut-il changer de stratégie ? » ; « SORTIE » à la Ligne 1 : « je m'étais trompé exprès, je ne suis plus sûr » ; « tes étapes pour guider sont de mieux en mieux » ; « je ne les vois pas tous [les défauts], compliqué de tout décrire à l'écrit » ; « personne ne sait pourquoi le rider roule, ni à quoi servent les bombes : je croyais que c'était des gourdes d'eau » ; « qu'on puisse discerner l'avant de l'arrière de la voiture » | Une seule version vivante (`jeu180.html`, v6.1, numéro à l'écran) ; le robot débutant et la planche de tous les écrans (c'est moi qui la regarde) ; le journal de partie (`?journal`, à copier dans la conversation) ; le phare et la planche en pointe à l'avant, feux à l'arrière ; la bombe redessinée ; un seul message à la fois après une chute ; l'histoire écrite (`histoire-180.md`), montrée avant d'entrer dans le jeu |
| 1er journal de partie de l'adulte (v6.1, 13 décembre, nuit) : 7 à 8 s avant de toucher le tag à la Ligne 2 et 3 ; « c'est le temps moyen pris pour essayer de traiter et comprendre toutes les indications apparaissant sur l'écran » ; sur l'histoire : « je n'ai pas tout compris le principe », « creuse les mauvaises pistes aussi », « plusieurs personnages : nouveaux défis, associations, alliés ou ennemis », « l'utilisateur n'est pas si susceptible, se faire moquer pourrait le booster » | v6.2 : une chose à la fois (à l'arrivée, seulement le tag ; puis la peinture, le 180, le calcul, l'un après l'autre ; plus de doublons ; la bande seulement au Glitch). L'histoire en 2e version : 12 pistes creusées, « Les riders tombent » avec Néon, les crews, les alliés, les Faussaires, le Glitch ; le chambrage accepté avec une limite (la gamelle, jamais la tête ; une fois ; avec la revanche) |
| Retour de l'adulte sur la v6.2 (13 décembre, nuit) : « c'est beaucoup mieux pour les instructions » ; « un rider tombe (on veut savoir) : fais en sorte qu'on le voit bien tomber » ; « ok pour l'histoire » ; « des niveaux où il faut déduire plusieurs angles avec des règles, vraiment plusieurs sur le même niveau ? » ; « que le joueur doive justifier ses choix ? » ; « ne transforme pas ce jeu en cours » | v6.3 : l'écran titre raconte l'histoire (un rider tombe, toi tu passes, il te suit) ; à la Ligne, un rider tombe sous tes yeux à chaque croisement, reste figé, et te suit quand tu passes. Recommandé (`histoire-180.md` section 9) : la chaîne (un tag, 3 à 5 angles déduits), le sticker pour justifier (à partir du Coin), les Faussaires pour la réciproque, la Part à la place de l'Étoile |
| Retour de l'adulte sur la v6.3 (13 décembre, fin de nuit) : « c'est à toi d'apprendre au joueur à faire tout ça, et l'aider à comprendre ce que ça signifie » ; « un prototype visuel avec chaque compétence (parallèles, sécante, alternes-internes, correspondants…) » ; « comment tu ferais pour les justifications ? combien de niveaux ? comment tout s'harmonise ? à partir de quand le joueur se débrouille sans aide ? » ; « une sauvegarde par un code, sans inscription » ; « critique avec un œil neuf, vraiment critique » ; « même si l'angle est loin de la voiture, le joueur doit pouvoir le calculer » ; « les maths, en fait, c'est trop facile » | Critique : le geste mesure un virage (un « 180 − » caché), jamais un angle loin, et la réponse donnée laisse finir sans calculer. Prototype des aiguillages (`proto-aiguillages.html`) : chaque aiguillage est un cadenas (son code = la mesure de son angle) ; 9 villes, le sticker qui se dessine, l'aide qui s'efface, la revanche, les noms gagnés, la rédaction, le code de sauvegarde de 4 signes. Plan : `plan-aiguillages.md` (47 niveaux + le boss) |
| Avis de l'adulte sur l'essai 10.1, le Coin (14 décembre, soir, avec son journal) : « là j'ai l'impression d'avoir appris » ; « je ne me suis pas ennuyé, au contraire, j'étais absorbé pour essayer de comprendre et pour faire mes calculs » ; « on peut refaire les niveaux avec d'autres nombres » ; « même la justification écrite à la fin m'a semblé utile, ça résumait l'étape après que l'utilisateur ait compris » ; l'animation regardée 2 ou 3 fois : « après chaque étape, attendre que le joueur valide pour passer à la suite… certains ont besoin de prendre du temps de réflexion » ; « une sorte de calculette, le joueur pourra ou non l'ouvrir ? » ; la répétition de la règle après une erreur : « pas de soucis, elle aide à réussir » ; le plus et le moins : « bonne idée pour calibrer » ; la feuille : « un peu perturbé, une forme différente… il faut juste prendre le temps de comprendre que c'est la même chose ; le joueur va s'habituer » | 10.2 : l'animation s'arrête après chaque phrase (SUITE, ou toucher n'importe où, ou Entrée) ; le journal compte les fois où elle est regardée ; après une erreur de 1 à 3 degrés : « PRESQUE · REFAIS LE CALCUL » (les autres messages gardent la règle) ; flèche restée près de 0 : « TOURNE JUSQU'À TA RÉPONSE ». La calculette : « oui » (même soir) → 10.3. Le journal : seulement avec `?journal` dans l'adresse (sinon rien n'est noté) ; il ne sert qu'à l'adulte qui teste. Le squelette du Coin est gardé pour la suite (`squelette.md` section 0). |
| Retour de l'adulte sur le prototype des règles (14 décembre, nuit) : règle et pièges pas à la suite, mais « petit à petit » dans les entraînements ; le cadre en bas « fait plus partie du jeu » ; Ligne : « 180 degrés c'est pas tracer un demi-cercle, c'est faire un demi-tour » (la voiture qui tourne sur elle-même), surligner le bas des 2 feuilles, une transition manque avant 180 − 130 ; « Sur une ligne droite, les angles collés au même point » : floue ; découper en niveaux et sous-niveaux d'un même chapitre ; adjacents : montrer les 3 éléments un par un (« comme des voisins séparés par un mur ») ; Croix : la ligne droite du voisin en jaune, la carte « au croisement de 2 lignes droites » ambiguë ; parallèles : dire que ça marche seulement parce qu'elles sont parallèles, montrer le F et le Z dans tous les sens ; des astuces pour retenir les vrais noms ; triangle : « pourquoi toujours 180 » pas compris sur le coup ; « ça m'a l'air excellent ». Puis : « repartir sur la construction du jeu complet », garder le fun et les objectifs, une carte de niveaux de gauche à droite (swipe), parcourir tout le jeu pour vérifier qu'il ne manque rien, les vrais noms (angle droit, complémentaires, supplémentaires…), un accès développeur caché avec un mot de passe, « tu peux partir en loop » | v11 : le jeu complet (squelette.md section 0, « v11 ») |
| Avis de l'adulte sur la course 0.3 et Rebonds 0.2 (16 décembre, soir, avec ses 2 journaux, joué « dans la tête du joueur » qui ne connaît rien aux angles) : « je pensais qu'il fallait continuer de glisser sur les rails le curseur » ; « pourquoi est-ce qu'il y a marqué 35 ici ? pourquoi il y a une sorte de demi-cercle. pourquoi il y a un petit carré » ; « les phrases apparaissent trop vite » ; « j'ai eu une bonne réponse mais je ne savais pas pourquoi […] j'ai voulu arrêter plusieurs fois » ; « si j'étais un enfant de 12 ans j'aurais déjà lâché depuis longtemps » ; Rebonds : « je n'ai toujours pas compris comment j'ai fait pour passer ce niveau » ; sur mon compte rendu : « Citer quelque chose n'est pas faire découvrir et comprendre », « pose-moi les questions au lieu de supposer » | Rien de construit encore. La cause et la proposition (un vrai début de 2 minutes) : `squelette.md` section 0, « AVIS DE L'ADULTE SUR LA COURSE 0.3 ». Attendre son accord. |
| Suite, le 16 décembre au soir : la toute première version (le cercle gradué) « ne me dérangeait absolument pas », seul le cercle plein cachait ce qu'il y avait derrière, et « ça ne veut pas forcément dire que tu dois faire comme ça exactement. C'est toi le chef d'orchestre » ; « comme si j'achetais sur l'App Store ou le Play Store l'application […] j'ai des attentes envers elle. Ce n'est pas juste un gadget » ; « passer de incompétence totale à maîtrise, voire expert » ; « les angles sont utiles dans la vie. À toi de le lui montrer » ; « il faut garder du plaisir. L'apprentissage vient ensuite […] plaisir et apprentissage » ; « carte blanche, créativité absolue… mais pas pour faire des erreurs (à moins que ça serve le jeu) » ; « si ces outils déjà fabriqués ne sont pas optimaux, dis-le moi avant » ; « vérifie s'il y a autre chose à créer et à mettre à niveau, puis fais-les. Anticipe et vois plus loin dans le jeu » | « Le début » 0.1 et les outils mis à niveau (pièces communes, garde-fou, robot débutant, `avant-de-livrer.md`) : `squelette.md` section 0, « NOUVEAU (16 décembre, nuit) ». |
| Sur « le début » 0.1 (16 décembre, nuit, joué 2 fois, « dans la peau d'une personne qui ne savait pas ») : « Le jeu avait bugué. Quand j'appuyais sur rouler, ça faisait tourner le curseur vers cet endroit. Et j'ai dû réactualiser la page » ; la bulle : « pourquoi est-ce qu'il y avait ce chiffre et cette flèche ici ? Après, j'ai compris qu'il fallait tourner du nombre indiqué […] c'est après que j'ai compris qu'il fallait suivre son sens » ; « quand on joue, on ne regarde pas forcément ce qu'il y a écrit en nombre, à part lorsqu'on commence à en avoir besoin » ; le petit carré : « vu qu'il y a quelque chose qui est apparu, c'est que je dois être dans la bonne direction », et dans la bulle « je ne savais pas ce qu'étaient les petits carrés » ; « Tourne jusqu'à la peinture. Est-ce qu'il fallait que j'aille dans la peinture ? aux extrémités ? […] Le calcul affiché ensuite, je me suis dit, mais qu'est-ce que c'est que ça ? » ; le défi : « assez floue. De plus que la main qui apparaît dit de tourner le curseur de l'autre sens […] il y a 2 angles ici. Je suppose que je dois suivre un des segments de l'angle. Mais lequel, je ne sais pas, il y en a 3 » | 0.2 : le bouton ROULE protégé, plus de main dans le brouillard. Le reste (carré, Coin, calcul, croquis) n'est pas retouché : questions posées d'abord. `squelette.md` section 0, « AVIS DE L'ADULTE SUR LE DÉBUT 0.1 ». |
| Sur « le début » 0.3 (17 décembre) : « c'est très bien. Des fois le curseur est un peu sensible. » ; les 5 phrases du quart de tour dessiné : « ça passe. tu vois comment optimiser ça ? si non laisse comme ça » ; « oui c'était compréhensible » ; « C'est clair pour le petit carré » ; le dessin tordu : « Les mesures ne sont pas respectées, donc je calcule sans me fier au curseur » ; perdu à un moment ? « non » ; « Pour la suite il va falloir être à la hauteur, voire même surpasser ce début de jeu. » | Rien n'est retouché dans la 0.3. Les 5 phrases restent. Le curseur : question posée avant toute retouche. La recette de ce début devient le modèle de chaque règle. `squelette.md` section 0, « AVIS DE L'ADULTE SUR LE DÉBUT 0.3 ». |
| Sur la suite (17 décembre) : « si le squelette et la stratégie pour la suite sont bien solides, tu peux y aller » | Le plan relu à froid, quartier par quartier (`squelette.md` section 0, « LA STRATÉGIE DE LA SUITE ») : le geste du début porte toutes les règles ; corrigé : pas « un geste nouveau par quartier » mais une chose nouvelle qui sert la règle ; la présentation raccourcit, le mélange grandit. Puis la 0.4 : le 2e quartier (la ligne droite) et le mélange. |
| Carte blanche totale (19 décembre) : « Mea culpa. J'aurais dû te laisser gérer les choses depuis le début. Agis en mode carte blanche, à ta manière et à ton plein potentiel. Pars en loop. » ; « Continue de me créer le jeu qui permettra à toute personne, de manière autonome, de comprendre toutes ces notions des angles. Reste sur le format jeu (je veux un jeu pour l'utilisateur, qu'il puisse apprendre en s'amusant en autonomie totale, et pas juste un outil éducatif comme un cours) » ; « Ne t'arrête plus au niveau 5e. Recherche les ressources pour les connaissances à avoir pour l'ensemble du collège, et même plus loin. Et si possible, les connaissances à avoir pour la vie de tous les jours » ; « Doit permettre à n'importe qui de passer de inculte en angles à je sais comment les appliquer dans mon quotidien. Donc sois un pédagogue exceptionnel » ; « Libre à toi, dans un même niveau ou d'un niveau à l'autre, de changer totalement le style de jeu, les pouvoirs utilisables, les boosters » ; « Compréhension totale par l'utilisateur sur comment utiliser chaque étape (explications et onboarding step by step, pas 3000 choses qui s'affichent d'un coup) » ; « l'histoire du jeu, les motivateurs humains, l'UX et l'UI » ; ses consignes d'avant : « Si c'est le cas tu peux les sauter » | Le jeu entier conçu : `pour-tous/jeu-entier.md` (7 mondes, un style de jeu par monde, la carte des savoirs de « je tourne » à la trigonométrie, la vraie vie dans un carnet). Levé : attendre son accord avant de modifier, attendre son avis avant de construire, rester à la 5e. Gardé (je le lui ai dit) : la sécurité du dépôt, pas de dépense sans demander, jamais nul, jamais une étape qui manque. |
| Jouer sans fin (19 décembre) : « N'oublie pas de permettre des modes et/ou des mondes (peut-être hors du jeu linéaire, mais c'est toi le concepteur donc carte blanche pour ça), où les joueurs pourraient jouer et s'entraîner de façon quasi infinie, sur différents niveaux de difficulté. » | La piste libre (`jeu-entier.md` section 6 bis), construite le jour même dans le début 0.5 : séries de 8 figures au hasard avec les règles déjà gagnées, 3 niveaux (ÉCHAUFFEMENT, TORDU, SANS FILET), des lumières qui restent allumées dans la ville. Chaque monde y ajoutera son style. |
| Sur la piste libre (19 décembre) : « Pour le mode libre, l'écran s'adapte au nombre d'angles à calculer (peu ou beaucoup). Ça peut être même quelque chose où on se déplace sur l'écran en faisant glisser avec le doigt par exemple. Mais c'est toi qui décides. » | Pris : « le grand plan » (`jeu-entier.md` section 6 bis), une grande carte de rails où l'on se promène au doigt. Placé à l'étape C, quand les voisins et la croix existent (sinon les angles n'ont pas de lien entre eux). |
| Sur le début 0.6 et la suite (19 décembre, soir) : « j'y ai joué quelques minutes. C'est agréable à faire. » ; « N'oublie pas de mettre des étapes où il doit justifier ses choix (je ne sais pas comment tu l'as prévu : est-ce que par exemple dans défis libres il faudra faire un monde avec justification et un monde sans, ou autre chose ?) » ; « Un endroit où il y a plusieurs angles qui apparaissent (peut-être dans un mode libre ou pas) et où il devra calculer les valeurs des angles demandés, ou peut-être de tous les angles, avec ou sans étapes de justification. » ; « Tu es toujours en mode carte blanche, donc à toi de me dire ce que tu prévois. » | Les 2 étaient prévus (`jeu-entier.md` : « le mur de preuve » en section 5, « le grand plan » en section 6 bis). Ce que son message change : le mur de preuve est **avancé** du monde 2 à la fin des Rails (étape C3) et devient, sur la piste libre, un réglage « AVEC PREUVE » sur les mêmes figures (pas 2 mondes séparés) ; le grand plan vient juste après la croix (étape C2), avec la preuve en option. Détail : `jeu-entier.md` sections 6 bis et 10. |
| Précision sur « plusieurs angles » (19 décembre, soir) : « quand je parlais de plusieurs angles je ne parlais pas forcément de plusieurs angles dans le cercle, mais de plusieurs segments ou traits qui se croisent entre eux dans différents sens sur l'écran (navigable s'il y en a beaucoup) » | C'est « le grand plan » : un plan de droites qui se coupent (pas un plateau rond), une scène à part. Noté dans `jeu-entier.md` section 6 bis ; construit à l'étape C2, après la croix. |
| Toutes les notions du cours (20 décembre, nuit) : « Sommes-nous bien d'accord qu'il aura bien toutes les notions du cours dans le jeu, tel que alterne interne, angles correspondants, etc » | Oui : le tableau des savoirs (`jeu-entier.md` section 4) les contient tous (parallèles et sécante : correspondants, alternes-internes, prouver que 2 droites sont parallèles ; triangle ; etc.). Ce qui change : les parallèles sont **avancées** (étape D1, juste après C4) et entrent dans le grand plan, là où les croisements ne se parlaient pas encore ; le boss des Rails (la gare de triage, des voies parallèles) s'en sert. |
| Sur le début 0.11 (20 décembre, matin) : « J'ai fait exprès de me tromper 1 ou 2 fois dans le jeu pour voir ce que ça donnait. C'est très bien. » ; « Pour le calque, oui, j'ai compris. Mais fais en sorte qu'après l'avoir déplacé, je puisse faire l'étape retour puis le redéplacer autant de fois que je souhaite avant de cliquer sur suite. Le but c'est que je puisse vraiment voir le mouvement et l'imprégner. » ; « Égaux oui, mais ils ne sont pas en face : je n'ai pas compris de quelle étape tu parles. » ; il demande aussi « cette étape développeur », avec un code. | Début 0.12. Le calque posé reste à lui : retour, aller, autant qu'il veut avant SUITE (les 2 calques : la même place et le Z). L'accès adulte revient, comme dans la v11 (un mot dont seule l'empreinte est dans le fichier) : tout ouvert, un panneau qui mène à chaque moment, 2 flèches dans les plans. La phrase « ÉGAUX, OUI. MAIS ILS NE SONT PAS EN FACE. » est un refus de la preuve du plan `jpv`, qu'il n'avait pas pu voir (elle ne vient qu'après une 1re preuve) : l'accès adulte y mène (Les parallèles, moment 5). |
| Son journal de la 0.11 et ses réponses (20 décembre, matin) : sur les 12 angles allumés pour 4 entourés : « Lorsque j'entourais les angles, je ne voyais pas le bouton pour faire suite. Alors j'ai continué jusqu'à ce que je le voie. » ; sur le « 6 » jugé faux : « J'ai recliqué sur allumer car ici, je ne savais pas si le clic précédent avait été pris en compte. » ; « permets, pour les grands mondes, donc où on peut se déplacer avec le doigt, que l'on puisse zoomer et dézoomer pour voir une plus grande partie de la figure en même temps. » ; « Et je ne voyais pas de partie comment tu le sais. C'est peut-être normal ? » | Début 0.13. La 4e cible était hors de l'écran et rien ne le disait : des flèches au bord de la vue, qu'on touche. Le zoom : boutons + et −, pincer, molette. Le toucher se voit : le bouton s'éclaire, « ALLUME 60° », un seul chiffre n'est jamais jugé. « Comment tu le sais » : normal dans sa partie (entré par `?paral`, sans la carte CROIX) ; l'accès adulte y mène. |
| 20 décembre, matin : « Il faut vraiment que l'utilisateur puisse s'entraîner encore et encore sur ces étapes de justification, tout comme le jeu le permet actuellement de s'entraîner encore et encore pour trouver les angles par le calcul. Ça doit devenir un réflexe qu'il puisse justifier les raisons de ses choix. Je ne sais pas si c'est judicieux de mettre ces étapes de justification 100 % à chaque fois dans le jeu. À toi de me dire comment tu vois ça, et ce que tu as prévu pour ça ? » | Réponse donnée : pas 100 %. La preuve par surprise (1 angle sur 3 environ, plus souvent sur la règle ratée), un mode à part pour ne faire que prouver, sans fin, et un geste qui change (montrer l'angle dont on part). Étape P1 de `jeu-entier.md` section 10, faite avant D1c. |
| 20 décembre, matin, à ma question « les 3 boutons de la preuve, tu les lisais encore ? » : « Au début, je lisais les 3 boutons, mais c'est vrai que ça devenait lassant quand ça apparaissait à chaque étape, donc moins envie de lire. Mais pour le mode à part sans fin, c'est OK de ne faire que ça encore et encore. À moins que tu voies ça différemment, dans ce cas, dis-le et c'est OK. » | 0.14 : hors de l'histoire, le 1er pas de la preuve n'a plus de boutons : on touche sur le plan l'angle qui a dit le nombre. La preuve ne vient plus à chaque croisement mais de temps en temps (jamais 2 de suite). Le mode LA PREUVE (piste libre) ne fait que ça, sans fin. Dans l'histoire, les 3 boutons restent (c'est là qu'on apprend les mots). |
| 20 décembre, vers 10 h : « Et je trouve que, comme tu dis, un mélange de justification déjà écrit à cliquer dessus, avec des parties où c'est nous qui cliquons sur les indices qui nous ont aidés, cliquer ou autre chose, c'est pas mal. » Puis : « je reviens sur ces étapes justification, car elles seront très importantes. tu resteras toujours en mode carte blanche et à ta manière […] check la façon dont il a justifié les choses. vois s'il y a des choses à aligner par rapport aux justifications que tu comptes mettre dans l'app, toujours en respectant les contraintes définies que tu connais, tel que pas de gros pavé de textes inutilement (à voir si tu dois contredire cette consigne), joueur non sentir perdu, pas de cours déguisé en jeu (également, je te laisse décider pour celui-ci), etc. sachant que chaque symbole notamment doit être expliqué pour être compris à un moment par le joueur. » | Comparé avec la rédaction attendue en classe (3 temps : on sait / le nom du couple / donc). Le jeu a les 3 temps mais pas les mots ni la forme : étape P2 de `jeu-entier.md` section 10, en 4 morceaux (0.15 : la phrase en 3 lignes et les vrais noms qui arrivent peu à peu ; puis les lettres et les symboles ; puis la phrase à fabriquer et la preuve en 2 pas ; puis les 2 sens). Tranché : pas de pavé (3 lignes courtes), pas de leçon affichée (le mot vient après le geste). Le document reçu n'est pas dans le dépôt. |
| 20 décembre, vers 11 h : « J'avais oublié de t'envoyer celui-ci. » (un 2e document : la leçon elle-même. Il n'est pas dans le dépôt.) | Lu en entier. La 0.15 n'a pas à changer. 5 compléments notés dans `pour-tous/jeu-entier.md`, étape P2 : un nom de couple dit une position et pas une égalité ; la forme du sens inverse et « par rapport à quel rail » ; les mots sécante, côté, mesure ; adjacents ; bissectrice. |
| Sur la 0.21, jouée sur son téléphone (21 décembre, soir, 9 captures) : « Je suis arrivé jusqu'ici et il ne me semble pas avoir vu d'animation pour les angles opposés par le sommet. » ; « "de chaque côté du troisième égaux" pas super clair comme phrase. Pour tout le jeu, s'il faut rallonger des phrases pour les rendre plus compréhensibles, fais-le. L'important c'est qu'il n'y ait pas plusieurs gros pavés à lire. » ; « ksr : lorsque je me trompe, je ne peux pas revoir la consigne sans toucher un point. C'est quand même bien que la phase d'erreur reste autant de temps que j'en ai besoin. De plus, ce serait bien si on pouvait désélectionner des points. » ; « quand tu parles du Z, que ce soit pour les corrections ou les consignes, montre-le visuellement, et n'hésite pas à dire lorsque c'est le cas qu'il peut être vu dans les deux sens (toujours visuellement également) » ; « pour tes explications, par exemple pour alternes-internes mais aussi pour toute autre explication, mets les animations qui expliquent chaque étape, et laisse le temps de les voir. Si nécessaire, fais une phrase résumée après l'explication, avec toujours le visuel pour illustrer. » ; « pour "dis les deux rails roses", est-ce qu'il est trop tôt ici pour dire rails parallèles au lieu de rails roses ? » ; « Mets des animations lors de tes explications. » ; « angle SRI : à moins que j'aie mal fait, j'ai touché à plusieurs reprises les parallèles avant que ce ne soit pris en compte » ; « IRK et PSR : vérifie que le repère de chaque angle s'arrête au bon endroit. Ici, le repère ne représente pas l'angle PSR. » ; « EVN = 115 : permettre que l'on puisse désélectionner une réponse, un angle, etc., que l'on aura sélectionné. » ; « L'app devra pouvoir être installée hors ligne. Donc faire en sorte que le mode développeur puisse être utilisé même hors ligne (compliqué, hors ligne, de mettre quelque chose après l'URL, ou de cliquer 3 fois sur la version lorsqu'on n'a plus accès à cette page où apparaît la version). » ; « Intègre des navigations dans le jeu. Par exemple, je suis obligé à chaque fois de rafraîchir la page pour retourner à la fenêtre principale du jeu (là où il y a le numéro de version). Donc premièrement, le mode développeur reste compliqué à trouver tout le temps. Et deuxièmement, pour l'instant, il n'y a pas de pause dans le jeu, le menu pour retourner à l'accueil, etc. » ; puis : « Également, serait-ce une bonne idée d'avoir par exemple, dans le menu pendant le jeu, des antisèches, c'est-à-dire la possibilité pendant le jeu, peut-être en allant dans le menu, de pouvoir revoir nos cartes avec les noms mathématiques (correspondants, etc.) sans quitter le jeu. Mais tout cela, ce sera parce que tu auras pris du recul et que tu auras vraiment soigné ces navigations dans le jeu. De quoi est-ce que l'utilisateur aurait besoin ici ? » | Rien de codé le soir même (la 0.22 venait d'être mise en ligne). 2 causes trouvées dans `radio/radio.js` : la zone des rails roses est trop courte et trop étroite (elle s'arrête aux points du bout alors que la lueur va au bord de l'écran) ; le relais choisi et l'angle du rider, au même sommet, portent le même arc jaune au même rayon et se lisent comme un seul demi-cercle. Répondu : « rails parallèles » n'est pas trop tôt (le mot est appris au 5e quartier). La liste à faire, dans l'ordre : `pour-tous/jeu-entier.md`, section 10, étape **R1** (0.23 : le menu, l'antisèche, les touchers, désélectionner ; 0.24 : les explications animées, le Z montré dans ses 2 sens ; 0.25 : installable hors ligne). |
| 21 décembre, nuit, pendant que la 0.23 se construisait (« note pour plus tard ») : « dans piste libre, Je sélectionne sélectionne "preuve partout", Sa demande de prouver les angles par les valeurs (ex: opposé par le sommet), Mais la preuve des droites parallèles a été omis, or que c'est une preuve importante pour prouver » | Pas touché pendant la 0.23 (il a dit « pour plus tard »). Ce que je comprends, à vérifier avec lui : dans le grand plan réglé sur « la preuve partout », le jeu demande d'où vient le nombre (en face, la ligne droite…), mais ne fait jamais dire que les 2 rails sont parallèles, alors que sans eux « même place » et « le Z » ne prouvent rien. Noté dans `pour-tous/jeu-entier.md`, section 10, étape **R2**. |
| 23 décembre, matin, pendant que la 0.27 se vérifiait (il avait demandé « pourcentage de finalisation du jeu ? » ; réponse : environ 15 % du jeu entier, environ 65 % du chapitre de 5e) : « pour l'instant tu pourras arrêter la création quand tu estimeras que niveau 5ème achevé, on verra pour la suite après. Tu as Carte blanche pour ouvrir sans mon autorisation de nouvelles conversations sans mon autorisation si tu estimes que ceux ou tu es est trop long. » ; et, sur ma phrase « une fois l'histoire finie et la ville retrouvée, on ne peut y revenir que par l'accès adulte » : « Est-ce que c'est pas le rôle d'un tableau de niveaux bien structuré (ou d'autres contrôles que tu définiras dans le jeu) qui permettra au joueur de naviguer vers différents endroits ? » | (1) La boucle s'arrête à la ligne d'arrivée 5e, écrite dans `pour-tous/jeu-entier.md` section 10 ter. (2) Une nouvelle conversation s'ouvre sans lui demander quand celle-ci est trop longue (après une version en ligne, avec la note de reprise). (3) Oui : c'est le squelette qui était faux, pas un détail. Les histoires hors quartiers (la preuve, la radio et ses 4 histoires, « parallèles ou pas ? ») n'avaient aucune entrée durable. Étape T1 (0.28) : l'écran LES RAILS devient le tableau de tous les chapitres vus, chacun rejouable ; règle nouvelle : aucune histoire n'est livrée sans sa ligne dans le tableau. |
