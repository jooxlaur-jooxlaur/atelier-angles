# « 180 » : les aiguillages, le plan du jeu entier et la critique à froid (13 décembre 2026, nuit)

Prototype jouable : `pour-tous/proto-aiguillages.html` → https://jooxlaur-jooxlaur.github.io/atelier-angles/jeu/angles-180-aiguillages.html (test : `pour-tous/tests/aiguillages.js`).

**Ce que l'adulte a demandé** (ses mots) : « c'est à toi d'apprendre au joueur à faire tout ça, et l'aider à comprendre ce que ça signifie » ; un prototype visuel avec chaque compétence (parallèles, sécante, alternes-internes, correspondants…) ; comment le joueur justifie ; combien de niveaux, à quoi ils ressemblent, comment tout s'harmonise ; à partir de quand il se débrouille sans aide ; une sauvegarde sans inscription, par un code ; « critique avec un œil neuf, vraiment critique » (amusement, ennui, réussir sans maths…). Le but : **un niveau avancé = d'excellentes compétences** (calculer, nommer, comprendre et savoir expliquer les propriétés), **même quand l'angle est loin de la voiture**. « Il doit y avoir un avant et un après. Les maths, en fait, c'est trop facile. »

## 1. La critique à froid (le défaut qui change tout d'abord)

### Le jeu actuel (v6.3)
1. **Le geste mesure un virage, pas un angle de la figure.** Tourner de 50 au croisement, c'est l'angle entre « tout droit » et le nouveau rail. Les tags disent l'angle entre 2 rails. Donc **chaque croisement cache un « 180 − »**. Ajouter le Z, le F ou le triangle par-dessus, c'est 2 calculs dont un invisible. C'est sans doute une partie des 7 à 8 secondes du journal.
2. **Toujours au croisement où l'on est.** Le geste ne demande jamais un angle loin de soi. Or c'est exactement ton objectif, et c'est ce que demandent les exercices du livre.
3. **On peut finir le jeu sans calculer.** Au 4e essai, la réponse est donnée. 3 essais au hasard suffisent, à chaque croisement. Mon 1er jet du prototype avait le même trou (2 chutes, puis la réponse) : je l'ai bouché, voir 4.
4. **L'ennui** : Ligne 1, 2, 3 = la même règle, la même mise en scène. Je l'estime vers la 6e minute.
5. **Ce qui est à moi à la fin** (question 5 de la grille « Envie ») : les riders ramenés, c'est tout. Pas encore de style, pas de couleur à dépenser.
6. **Mes tests disent « lisible », pas « amusant »**, et ma grille « Envie » est biaisée : je connais toutes les réponses.

### Mes recommandations d'hier
- « Le sticker à partir du Coin seulement » : à moitié juste. À la Ligne, le sticker sert de **leçon** (un seul, il dessine sa forme). Le **choix** entre plusieurs stickers commence au Coin.
- « La chaîne » : juste, mais impossible avec le geste actuel (on ne règle que l'aiguillage où l'on est). D'où le changement de squelette.

### Le prototype lui-même (je ne me fais pas de cadeau)
1. **Risque n° 1 : une fiche d'exercices avec un film au bout.** Le ride est regardé, pas joué : aucun geste d'adresse. À vérifier en jouant. Idée prête : pendant le ride, des tricks au toucher (sauter un trou, attraper une bombe), 10 s d'adresse sans maths par niveau.
2. **Le sticker se choisit parmi 2 à 4** : on peut deviner. Ce qui limite la chance : la forme se dessine sur la ville (on voit si elle colle), et le nombre se fabrique. Ce n'est pas parfait.
3. **Taper « 180 − 115 »** : un élève fâché avec le calcul peut buter sur la soustraction, pas sur la géométrie. Prévu, pas encore fait : l'aide « en 2 pas » (115 + 5 = 120, + 60 = 180).
4. **Le retour arrive au ride, pas tout de suite.** C'est le suspense (la question 4 de la grille, « un peu peur de rater », était faible). Mais une erreur au début d'une chaîne fait tomber plus loin. L'aide remonte à la vraie cause (« L'erreur vient de plus tôt »). Reste à voir si c'est clair pour un élève TDAH.
5. **Le rider figé, gris et pixelisé, à chaque niveau**, perd son effet au 5e. Il faudra varier : un crew entier coincé, un Faussaire figé, un rider qui tombe pendant que tu regardes.
6. **La Part est chargée** : 5 angles visibles d'un coup. À aérer.
7. **La rédaction n'est qu'un ordre à retrouver** (3 cartes) : c'est reconnaître, pas écrire. Il faut 2 marches de plus (section 4).
8. **Le passage au cahier** (« la ville… c'était ton cahier ») perd sa force dans un échantillon où l'on saute d'un quartier à l'autre. Dans le vrai jeu, il arrive après 40 niveaux.

## 2. Le nouveau squelette : les aiguillages-cadenas

**En une phrase** : le Glitch a cassé les aiguillages ; **chaque aiguillage est un cadenas, son code est la mesure de son angle**. On règle tous les aiguillages de la ville (la raison, puis le nombre), puis on roule, et **la route vérifie tout**.

Ce que ça change :
- **L'angle demandé est un angle de la figure** (entre 2 rails), celui du cours. Plus de « 180 − » caché.
- **Il peut être loin** : on règle tout avant de rouler. Le 2e aiguillage se calcule souvent avant le 1er (« le plus loin d'abord »).
- **La chaîne devient naturelle** : un angle trouvé se peint et sert au suivant. Exemple des Jumeaux : 65 donne 65 par le F, puis 115 par la ligne plate, puis 115 par le Z.
- **L'œil ne résout rien** : les villes ne sont pas dessinées en vraie grandeur (10 à 20° d'écart, comme « on ne mesure pas sur la figure ») et le nombre se tape.
- **On garde** : le rider, la ville la nuit, le Glitch, les tags, les chutes drôles, les riders qui tombent et qu'on ramène, les Faussaires, Néon, la musique, le cahier à la fin.

Une boucle d'un niveau, en 1 à 2 minutes :
1. Je regarde la ville : les tags roses, les « ? » jaunes, le spot vert, le rider figé.
2. Je touche un « ? » : « JE VOIS… », je choisis un sticker. Il se dessine sur la ville, ses 2 angles battent, sa règle en 6 mots.
3. Je tape le nombre. Il se peint en pointillés (pas encore vérifié).
4. « C'EST PARTI » : le rider roule. Juste : l'angle se peint en plein, avec ✓. Faux : il tombe à cet aiguillage, l'aide arrive.
5. Le spot : le rider figé se relève et te suit ; **ton code de sauvegarde**.

## 3. Combien de niveaux, et à quoi ils ressemblent (47, puis le boss)

| Quartier | Ce que le joueur voit → le mot du collège | Niveaux | Ce qui est nouveau |
|---|---|---|---|
| 0 Le Toit | aigu, droit, obtus, plat ; estimer | 3 | régler un aiguillage par un nombre (ici, l'œil a le droit) |
| 1 Le Glitch | la ville ment → « pas en vraie grandeur » | 2 | on ne mesure pas, on calcule |
| 2 La Ligne | ligne plate, les 2 font 180 → **supplémentaires** | 5 | le sticker (une leçon), la 1re chaîne de 2 |
| 3 Le Coin | coin carré, les 2 font 90 → **complémentaires**, angle droit | 4 | **choisir** son sticker |
| 4 La Croix | face à face, pareils → **opposés par le sommet** | 5 | chaînes de 3 ; les Faussaires (un faux tag facile) |
| 5 La Part | parts collées, on additionne → **adjacents** ; la moitié → **bissectrice** | 5 | additionner, partager |
| 6 Les Jumeaux | rails // coupés par un rail → **sécante** ; le F → **correspondants** ; le Z → **alternes-internes** | 7 | les rails parallèles ; 8 angles d'un seul nombre |
| 7 Les Faussaires | prouver que 2 rails sont // → **la réciproque** | 5 | démasquer : « 68 et 72, pas pareils, donc pas // » |
| 8 La Boucle | les 3 coins font 180 → **somme des angles du triangle** ; rectangle, isocèle, équilatéral | 6 | le triangle |
| 9 Les Spots du livre | la ville devient la figure du livre, avec ses lettres → **la rédaction** | 5 + le boss | « Je sais que / Or / Donc » |

**Dans chaque quartier, les mêmes 5 marches** (c'est l'harmonie, et c'est là que l'aide s'efface) :
1. **Montrer** : le nouveau sticker se présente (sa carte, sa règle) ; 1 « ? » avec le calcul écrit en entier.
2. **Guider** : le calcul à trous (« 180 − … »).
3. **Seul** : plus de calcul écrit, seulement « ? = ».
4. **Mélanger** : la nouvelle règle **enchaînée avec les anciennes**, et l'angle demandé est loin. Mélanger les règles fait mieux retenir que les répéter une par une (la « pratique entremêlée », Rohrer et Taylor, 2007).
5. **Le défi du crew** : sans peinture (aucun tag intermédiaire), ligne aveugle (tout régler sans voir la route), ou 2 chemins justes (le plus court gagne la couleur du crew).

Le boss, **le Cœur du Glitch** : une ville où tous les tags sont faux sauf un. Il faut trouver le vrai, parce que lui seul ne contredit pas les autres. C'est justifier pour de vrai.

## 4. Justifier : 4 marches, du dessin au cahier
1. **Le sticker = « je vois quoi ? »** (la routine de ton cours, sans ses mots) : ligne plate, coin, croix, parts, moitié, F, Z, triangle. Choisi, **il se dessine sur la ville** et ses 2 angles battent : le joueur voit la règle sur sa figure, à chaque fois. Mauvais sticker : pas de chute, il se décolle et dit pourquoi en 6 mots (« Pas de Z entre rails // »).
2. **Le nom du collège se gagne** : 3 réussites avec un sticker, et il se retourne dans le carnet : « Au collège : alternes-internes ». Le mot arrive sur une chose que le joueur sait déjà faire. Nommer devient un trophée, pas une leçon.
3. **Expliquer, contre les Faussaires** : leur faux tag dit « Z : 72 ». Le Z refusé montre pourquoi : « Pas de //, pas de Z ! », puis « 68 et 72 : pas pareils. Pas // ». Dans le quartier des Faussaires, c'est le joueur qui démasque : il touche les 2 angles qui devraient être pareils.
4. **La rédaction** (Spots du livre) : ton sticker devient « Je sais que (AB) // (CD). Or CMN et ANE sont correspondants : même mesure. Donc CMN = 115° », avec le chapeau sur les 3 lettres. Les marches : remettre les 3 morceaux dans l'ordre (fait dans le prototype), puis compléter les trous (la règle, les noms), puis tout écrire avec les étiquettes.

## 5. À partir de quand le joueur se débrouille sans aide
- **Pour chaque règle : dès la 3e marche de son quartier** (plus de calcul écrit).
- **Pour les anciennes règles : jamais d'aide écrite** quand elles reviennent dans un quartier suivant.
- **À partir des Jumeaux**, seule la règle nouvelle est aidée. **Aux Spots du livre, aucune aide**, sauf après une chute.
- **Après une chute, l'aide revient toujours**, en 3 temps : « Presque ! Regarde la forme » (la forme se redessine, le calcul réécrit), puis « Pas grave : 180 − 130 = 50 » (la réponse **et son pourquoi**).
- **Le trou bouché** : une réponse donnée fait avancer (jamais bloqué), mais **ne ramène pas le rider**. Il attend ta **revanche** : la même règle, d'autres nombres, sans aide. Gagnée, il se relève. Ce qu'on possède vient toujours de ses propres calculs.

## 6. Comment tout s'harmonise
- **Un seul geste pour tout le jeu** : toucher un « ? », choisir ce qu'on voit, taper le nombre, rouler. Seules la ville et la règle changent. Rien à réapprendre.
- **L'histoire suit les règles** : chaque quartier a son crew, et le truc du crew, c'est la règle (les Jumeaux roulent sur 2 rails // et tournent pareil). Les Faussaires arrivent avec les faux tags, quand on sait assez de règles pour les démasquer. Le Glitch grossit : les villes sont de plus en plus fausses à l'œil.
- **Les chaînes s'allongent** : 1 angle (Ligne), 2 (Coin), 3 (Croix), jusqu'à 8 d'un seul nombre (Jumeaux), puis des figures du livre.
- **Ce qu'on gagne** : les riders ramenés (ils te suivent ; la musique grandit), les stickers et leurs noms du collège (le carnet), la couleur des crews.
- **La fin boucle le début** : la ville était un cahier. L'écran final montre ta 1re ville à côté de ta dernière figure du livre.

## 7. La sauvegarde par code (ton idée : faite dans le prototype)
- À la fin de chaque niveau, **un code de 4 signes** (par exemple `K7RM`). Sur n'importe quel appareil, « J'AI UN CODE » ramène à ce niveau, avec tous ceux d'avant.
- **Sans internet ni inscription** : le code porte lui-même le niveau atteint, comme un ticket de vestiaire qui contient le numéro de ta place. Il y a aussi un tirage au hasard (le code change à chaque fois, et chacun marche) et une petite vérification.
- 31 signes, sans 0/O ni 1/I/L (on ne les confond pas en recopiant). Un code tapé au hasard marche environ 1 fois sur 3 000 ; même alors, ce n'est pas grave : il ouvre seulement des niveaux.
- **Limite honnête** : il garde le niveau atteint (donc les riders d'avant), pas le reste (les stickers et leurs noms, la couleur). Le niveau suffit pour reprendre.

## 8. Les questions de la grille, posées au prototype
- **Réussir sans maths ?** Non pour ce qu'on possède : le nombre se tape, et une réponse donnée ne ramène pas le rider. Oui pour avancer (voulu : jamais bloqué).
- **L'œil peut-il résoudre ?** Non : les villes mentent de 10 à 20°. Une estimation à l'œil se trompe, et la route le montre.
- **Sans les maths, le jeu tient-il ?** Un peu : les chutes, les riders qui se relèvent, le chambrage. C'est la faiblesse n° 1 (section 1).
- **Combien de vraies décisions en 2 minutes ?** Avant : 1 ou 2 (le virage). Maintenant 6 à 9 : quel « ? » d'abord, quel sticker, quel nombre, et parfois quel chemin.
- **Un peu peur de rater ?** Oui : « C'EST PARTI » est un moment de vérité.
- **Ennui ?** Le risque, ce sont les 5 marches répétées 9 fois. Le défi du crew et les Faussaires cassent la routine. À vérifier au journal.
- **Se sentir nul ?** Non : la chute est drôle, l'aide est graduée, le chambrage seulement par les Faussaires (une fois, la gamelle, jamais la tête, toujours une revanche).
- **Dys, TDAH** : peu de mots, de gros nombres, une chose à la fois. Mais le retour différé peut frustrer un TDAH (à observer).

## 9. L'avant et l'après (« les maths, en fait, c'est trop facile »)
- **Le moment** : aux Spots du livre, la ville de nuit pâlit en papier. Les rails deviennent les droites du livre, les lettres apparaissent. L'exercice qui faisait peur, c'est une ville qu'il a déjà roulée.
- **La preuve, pour lui** : à la fin, un « contrôle surprise » dans le jeu. 3 figures du livre, sans aucune aide, et sa rédaction écrite. Puis l'écran avant / après.
- **Des surprises à placer plus tard** :
  - un rider ramené peut, une fois par niveau, montrer la forme (jamais le nombre) : les alliés servent à quelque chose ;
  - « Fabrique ta ville » : il crée un niveau pour quelqu'un, sur le même appareil, et le jeu vérifie qu'il se résout avec les règles. Celui qui sait faire un exercice pour un autre a compris.

## 10. Ce que je recommande
- **Les aiguillages remplacent la roue dans tout le jeu.** Le Toit apprend à régler un aiguillage par un nombre, là où l'œil dit vrai. Le Glitch montre que la ville ment. La roue (tourner de X) apprenait un raccourci qui ment à chaque règle nouvelle.
- **D'abord l'avis de l'adulte sur le prototype** (on valide sur du jouable), avec le journal de partie à ajouter au prototype. Ensuite : les 3 + 2 niveaux du Toit et du Glitch en aiguillages, puis la Ligne complète (5 niveaux). La v6.3 reste en ligne d'ici là.
