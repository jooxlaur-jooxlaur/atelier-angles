# « 180 » : le jeu entier (conçu le 19 décembre 2026)

> Ce fichier commande la suite. Il remplace les plans de la suite écrits dans `squelette.md` (qui reste l'histoire du projet et le détail de ce qui est déjà construit).
> **Pour reprendre la boucle : lire la section 10 « Où j'en suis », faire l'étape suivante, la cocher.**
> Demande de l'adulte (19 décembre, ses mots dans `fiches/porte-7.md`) : carte blanche totale, en boucle ; un **jeu** (pas un cours) qui amène n'importe qui, seul, de « je ne sais rien des angles » à « je m'en sers dans ma vie » ; ne plus s'arrêter à la 5e ; le style de jeu, les pouvoirs et les boosters peuvent changer d'un niveau à l'autre et même dans un niveau ; onboarding pas à pas ; histoire, motivateurs humains, UX et UI.

## 1. La promesse et le joueur
- **La promesse** : « Tu ne sais rien des angles. À la fin, tu les vois partout et tu sais t'en servir. »
- **Le joueur** : n'importe qui, seul, sans adulte : un enfant de 10 ans, un ado qui décroche, un adulte qui a oublié. Le joueur en tête reste l'ado qui aime les jeux vidéo et le sport (un public trop large donne un jeu fade), mais rien ne suppose un âge ni une classe. On ne dit jamais « collège » ni « prof ».
- **Les 2 tests** de chaque morceau : sans les maths, le geste amuse-t-il ? (oui) Sans les maths, peut-on gagner ? (non).

## 2. Ce qu'on garde, ce qui change
- **On garde** (validé par l'adulte sur le début 0.3) : le rider dans la ville la nuit ; le geste « tourner de tant depuis tout droit » ; la recette d'une règle (elle naît d'un geste du joueur, le calcul est fait de ses nombres, le mot vient après, l'aide s'enlève en marches, puis le dessin ment, la carte se gagne en 2 temps) ; les pourquoi liés à la réponse ; jamais bloqué ; les outils (pièces communes, garde-fou, robot débutant, `avant-de-livrer.md`).
- **Ce qui change** : le jeu n'est plus une suite de plateaux. C'est une **ville de 7 mondes**. Chaque monde a **son style de jeu**, ses pouvoirs, son boss. Les règles gagnées dans un monde **resservent** dans les suivants (c'est ça, la maîtrise). Et chaque monde finit dans **la vraie vie**.

## 3. L'histoire
- La ville s'est éteinte. Un bug, **le Tordu**, tord tout ce qu'on voit : les rails, les plans, les panneaux. À l'œil, tout le monde tombe. « Les riders tombent. Pas toi. »
- Toi, tu apprends à **ne plus te fier à l'œil** : tu mesures, tu calcules, tu prouves. Chaque quartier rallumé chasse le Tordu un peu plus loin.
- Chaque rider relevé rejoint **ta bande**. Certains sont des **spécialistes** : ils t'apportent un pouvoir (la mesureuse et son rapporteur, le menuisier et sa scie, la navigatrice et sa boussole…).
- Le Tordu revient en **boss** à la fin de chaque monde : tout est mélangé, tordu, sans aide.
- La fin : la ville entière allumée, vue du ciel. Tes tracés y sont.

## 4. La carte des savoirs (tout ce que le jeu doit faire comprendre)
> Écrit de mémoire des programmes, puis recoupé par une recherche le 19 décembre. Les programmes changent (primaire : 2025 ; suite : 2026) : **le jeu range les savoirs par idée, jamais par classe**, donc un changement de programme ne casse rien. Les chiffres de la vie réelle sont à revérifier au moment de construire chaque scène.

| Savoir | Monde | Dans la vie |
|---|---|---|
| Un angle = de combien on tourne ; quart de tour, demi-tour, tour complet | 1 (fait) | figures de skate (180, 360), tourner une clé, un volant |
| Angle droit (90°), plat (180°), plein (360°) ; aigu, obtus ; le degré | 1 (fait en partie) | coin d'une feuille, d'un mur ; porte entrouverte |
| La longueur des côtés ne change pas l'angle | 1 (fait) | grand et petit écran, même inclinaison |
| Parts d'un angle droit, d'une ligne droite (complémentaires, supplémentaires) | 1 (fait) | coupe d'une planche, branche d'un carrefour |
| Angles voisins : coller, enlever (adjacents) ; tout autour d'un point = 360° | 1 | parts de pizza, camembert d'un graphique |
| Angles en face à un croisement (opposés par le sommet) | 1 | ciseaux, carrefour en X |
| Mesurer avec un rapporteur (la bonne graduation), estimer à l'œil | 1 puis 3 | lire un plan, régler une scie |
| Nommer un angle (sommet au milieu), coder une figure | 1 puis 2 | lire une notice de montage |
| Parallèles et sécante : correspondants, alternes-internes ; prouver que 2 droites sont parallèles | 2 | rails, passages piétons, étagères |
| Tourner pour tracer : virage = angle extérieur ; tour complet = 360° | 2 | programmer un robot, Scratch, un drone |
| Triangle : somme 180° ; rectangle, isocèle, équilatéral | 2 | charpente, équerre, panneau |
| Quadrilatères, parallélogramme ; polygones : somme, polygones réguliers | 2 | pavages, écrou à 6 pans, ballon |
| Construire un angle, le reporter ; bissectrice | 3 | coupe d'onglet à 45°, cadre, plinthe d'un angle de mur |
| Vérifier un angle droit sans équerre (3-4-5) | 3 puis 6 | monter une terrasse, un meuble |
| Symétrie, rotation, demi-tour (symétrie centrale) : ce qui garde les angles | 4 | miroir, roue, logo |
| Rebond : angle d'arrivée = angle de départ | 4 | billard, miroir, rétroviseur, bande d'un terrain |
| Direction et cap : 0 à 360°, nord, est… ; relèvement | 5 | boussole, carte, GPS, piste d'avion |
| L'horloge : 30° par heure, 6° par minute ; la Terre : 15° par heure, latitude, longitude | 5 | lire l'heure, fuseaux horaires |
| Hauteur du soleil, ombres | 5 puis 6 | panneau solaire, parasol, photo |
| Pente en % et en degrés (100 % = 45°, pas 90°) | 6 | panneau routier, rampe d'accès, piste de ski, toit |
| Triangles semblables ; cosinus, sinus, tangente ; trouver une longueur ou un angle | 6 | hauteur d'un arbre, échelle contre un mur, escalier |
| Le radian, le cercle trigonométrique, angle au centre et angle inscrit, sinus et cosinus comme positions | 7 | roue, engrenage, son, grande roue |

## 5. Les 7 mondes (chacun change le style de jeu)
Chaque monde : **1 geste nouveau sans maths** (30 secondes de plaisir), puis 3 à 5 quartiers (une règle chacun, sur la recette), les règles d'avant **mélangées dedans**, un **pouvoir** gagné, un **boss du Tordu**, et **3 scènes de la vraie vie** qui vont dans le carnet.

| Monde | Style de jeu | Ce qu'on y gagne | Pouvoirs et boosters | Le boss |
|---|---|---|---|---|
| **1. Les rails** (commencé : 2 quartiers faits) | le plateau qui tourne, puis ROULE | angle droit, ligne droite, voisins, croix, tour complet ; aigu / obtus | le compteur (fait) ; **le rapporteur** (on le pose, on lit : 2 graduations, une seule est la bonne) ; **le calque** (on décalque un angle, on va le poser ailleurs) | la gare de triage : 5 plateaux tordus d'affilée, règles mélangées |
| **2. Les toits** | **le tracé** : on écrit sa ligne de virages (« avance, tourne de 120 »), puis le rider la roule d'un trait et laisse une figure lumineuse vue du ciel | parallèles (F, Z), triangle, isocèle, équilatéral, quadrilatères, polygones | **« répète × n »** (une boucle : 3 virages de 120) ; le ralenti ; l'aperçu fantôme (1 fois par tracé) | le Tordu efface un morceau de chaque plan : retrouver l'angle qui manque pour fermer la figure |
| **3. L'atelier** | **fabriquer** : couper, assembler, ajuster ; si l'angle est faux, la pièce ne s'emboîte pas (ça se voit, ça ne se lit pas) | mesurer, construire, reporter un angle ; bissectrice ; angle droit sans équerre | la scie à onglet, l'équerre, le niveau à bulle, le compas | la rampe de la bande : 6 pièces à couper juste, plan tordu |
| **4. La salle des miroirs** | **viser et tirer** : une bille, un rayon, des bandes et des miroirs | rebond, symétrie, rotation, demi-tour | la trajectoire fantôme (un rebond d'avance), le miroir qu'on tourne | le coffre du Tordu : 3 rebonds, un seul tir |
| **5. Le large** | **naviguer** : tenir un cap, lire une carte, retrouver un point à 2 relèvements | cap et direction (0 à 360), horloge, Terre, hauteur du soleil | la boussole, les jumelles, la carte | la tempête : plus de repères, seulement des caps |
| **6. Les hauteurs** | **lancer et grimper** : régler une rampe, un grappin, un saut | pente, triangles semblables, cosinus, sinus, tangente | le viseur (il lit un angle de visée), la table des rapports puis la calculette | la tour : mesurer sa hauteur sans y monter, puis l'atteindre |
| **7. Le cercle** (bonus « plus loin ») | **le rythme** : une platine qui tourne, on cale des points sur le tour | radian, cercle trigonométrique, angle au centre / inscrit, sinus et cosinus | le métronome, la platine | le Tordu en personne : toutes les règles du jeu |

- **Dans un même niveau, le style peut basculer** : c'est la signature du Tordu. Exemple : au milieu d'un tracé (monde 2), le plan se tord et on finit au plateau ; au billard, un miroir devient un rail. Règle : une bascule ne présente **jamais** une règle nouvelle (une seule nouveauté à la fois).
- **Le mur de preuve** (justifier : JE SAIS QUE / OR / DONC) : pas un monde, un moment. À la fin d'un quartier, la bande demande « comment tu savais ? » : on assemble 3 morceaux. Il arrive au monde 2 (c'est là que prouver sert : « ces 2 rails sont-ils vraiment parallèles ? »).
- **Les vrais noms** sont toujours donnés, après (complémentaires, supplémentaires, adjacents, opposés par le sommet…), avec une astuce pour les retenir.

## 6. La maîtrise et ce qui est à toi
- **Les 6 états d'un savoir** : vu → avec aide → sans aide → mélangé aux autres → confirmé un autre jour → **utilisé dans une scène de la vie**. La ville **est** le tableau : un quartier s'allume par étapes. Pas de score, pas de classement, pas de compteur de chutes.
- **À toi** : ta bande (gardée), tes cartes (en 2 temps), **ton carnet « dans ta vie »** (une page par scène réelle réussie : la pente d'une rampe, la part de pizza, l'échelle contre le mur…), tes tracés lumineux sur la ville, les couleurs de ta planche.
- **Revenir** : à chaque retour, la ville propose une chose courte : confirmer une carte, une scène de la vie, ou le quartier suivant.

## 7. Les motivateurs humains (ce qui donne envie de continuer)
| Envie | Dans le jeu |
|---|---|
| Servir à quelque chose de grand | rallumer la ville, relever les riders |
| Progresser, se sentir capable | cartes en 2 temps, quartiers qui s'allument, « avant je tombais ici » |
| Créer, s'exprimer | le tracé libre (monde 2), sa planche, ses figures sur la ville |
| Posséder | la bande, le carnet, les pouvoirs |
| Être surpris | le style qui bascule, une ville différente à chaque partie, le Tordu |
| Ne pas laisser tomber | les riders à relever (jamais perdre ce qu'on a gagné) |
| Jouer avec quelqu'un | plus tard, sur le même appareil seulement : « fais-moi un tracé, je le refais » |

## 8. L'entrée dans chaque chose (onboarding)
- Une seule nouveauté par moment (le garde-fou le vérifie). Rien n'apparaît tout fait : chaque objet naît d'un geste ou est présenté seul.
- Chaque style nouveau commence par **le geste sans maths**, avec une main qui montre, une seule consigne.
- Chaque pouvoir : on le ramasse, on l'essaie là où l'œil peut vérifier, puis il devient nécessaire.
- Aucune phrase ne part toute seule. L'aide arrive par marches : indice → « presque » → la réponse avec son pourquoi.
- Jamais bloqué, jamais nul : orange, jamais rouge ; ce qui est gagné est gardé.

## 9. La technique
- Un seul fichier HTML, assemblé par `assembler.py` depuis `pieces/` (communes) et un fichier par monde. Le monde 1 est `debut/debut.js` (il sera renommé quand la ville existera).
- **Les scènes** : `APP.scene` = un objet `{ entrer, maj, dessiner, toucher, glisser, lacher, touche }`. Chaque monde est une scène ; la ville (le plan, les cartes, le carnet) en est une autre. Le code du monde 1 reste tel quel derrière sa scène.
- La sauvegarde : une seule clé (`localStorage`), un objet par monde ; rien ne quitte l'appareil.
- Chaque monde a son robot (`tests/`), les contrôles communs (`tests/commun.js`), ses planches regardées à 320, 414 et couché. Avant de publier : `avant-de-livrer.md`.
- Le fichier publié reste `jeu/angles-180-debut.html` tant que le jeu n'a pas remplacé la 9.0 à `jeu/angles-180.html` (à faire quand les mondes 1 et 2 tiennent debout).

## 10. Où j'en suis (la boucle lit ici)
- [x] Monde 1, quartiers 1 et 2 : angle droit, ligne droite, mélange, cartes en 2 temps (début 0.4, en ligne).
- [x] Le jeu entier conçu (ce fichier).
- [ ] **Étape A : la ville.** Les scènes (`APP.scene`), le plan de la ville comme accueil (7 mondes, les quartiers qui s'allument), le carnet vide, la sauvegarde par monde. Le monde 1 marche comme avant derrière sa scène. Robot + planches.
- [ ] **Étape B : le premier changement de style.** Monde 4 en petit, « la bande » : 1 quartier de rebond (viser, tirer), où la ligne droite ressert (ce qui arrive d'un côté de la bande repart pareil de l'autre : les 3 parts font 180). C'est la preuve que le jeu peut changer de style ; il vient tôt exprès.
- [ ] **Étape C : finir le monde 1** : voisins, croix, tour complet, aigu / obtus, le rapporteur (pouvoir), le boss « gare de triage », 3 scènes de la vie (pizza, porte, carrefour).
- [ ] **Étape D : monde 2, le tracé** (parallèles, triangle, polygones), le mur de preuve.
- [ ] **Étape E : monde 3, l'atelier.** Puis F : monde 4 entier. G : monde 5. H : monde 6. I : monde 7.
- [ ] Entre deux étapes : relire ses retours s'il en a donné, corriger d'abord.

## 11. Ce qui est fragile (à dire, pas à cacher)
- Tout ce plan est **le mien** : seuls les 2 premiers quartiers ont été joués ou vus par l'adulte, et seul le 1er est validé. Un monde n'est « bon » qu'une fois joué.
- 7 mondes, c'est long. Chaque étape doit être **jouable seule** et laisser le jeu en état de marche.
- Je ne peux ni tenir un téléphone ni entendre le son : le robot et mes yeux sur les planches ne remplacent pas un joueur.
- Les mondes 5 à 7 touchent des savoirs que je n'ai pas encore transformés en jeu (cap, pente, trigonométrie) : leur style est une intention, pas un prototype.
- Le curseur « un peu sensible » (son retour du 17 décembre) n'est toujours pas compris : à regarder à l'étape A.
