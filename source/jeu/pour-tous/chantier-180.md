# Chantier « 180 » : la construction du jeu entier, en boucle (depuis le 14 décembre 2026)

> **Chaque reprise de la boucle commence ici.** Lire ce fichier en entier, faire l'étape « EN COURS » (ou la suivante), vérifier, cocher, écrire 2 lignes au journal (en bas), sauvegarder sur la branche.
> Ce fichier commande le chantier. `squelette.md`, `plan-aiguillages.md`, `histoire-180.md` sont des sources, pas des ordres.

## La commande de l'adulte (ses mots, 14 décembre)
- « je pars sur le principe de la confiance avec toi » ; « construire le jeu en entier en mode loop. Prends tout le temps nécessaire » ; « Tu te relanceras automatiquement si limites atteintes ».
- « crée un vrai jeu. Donc soigne bien la navigation, l'histoire, les artefacts, bref … un vrai jeu quoi, qui ressemble à un vrai jeu. A toi de décider si tu améliore les visuels ».
- « cartes blanche pour améliorer, changer d'idées … fait tout de même en sorte d'avoir les bonnes stratégies et les bons réflexes en amont pour ne pas refaire 3000 fois le jeu ».
- « fun d'abord, qui soutient ensuite l'apprentissage ».
- Objectif : « les maths (ou la géométrie) c'est vraiment trop facile. J'ai tout compris grâce à ce jeu. Surprends moi, surprends toi, et surtout surprends les joueurs ».
- « les aiguillages deviennent le vrai jeu « 180 » : ok mais fais en sorte que l'utilisateur trouve ça fun dès le départ (peut manipuler, faire ses propres choix, découvrir, etc). … Si il doit calculer direct, pas sur qu'il accepte de rester ».
- « Ne publie que quand le jeu sera achevé (donc pas forcément par passe) ou quand je te le demanderai. »
- Ses retours sur le prototype 1 (13-14 décembre), tous à tenir : chevauchements des vignettes ; plusieurs chemins justes et dans n'importe quel ordre ; pouvoir changer de sticker ; les symboles expliqués ; le rider figé expliqué ; les // **écrits** (pas « ont l'air ») ; F et Z dans les 2 sens ; le piège des droites non prolongées ; des pièges à chaque niveau ; jeu non linéaire avec des déblocages qui vérifient l'acquis ; les noms du collège ; des niveaux vraiment durs avec zoom **dans le jeu** ; une réussite ≠ maîtrisé ; la soustraction expliquée visuellement ; complémentaires pas collés ; la preuve tôt, pas seulement à la fin ; plus de « langue du prof » ; les codes visibles sur la carte ; les Faussaires à plusieurs endroits ; boss et mini-boss ; un mode adulte (code « pikachu », seulement son empreinte dans le fichier) ; garder l'esprit de jouer (le véhicule qu'on contrôle du prototype d'avant était « grave stylé »).

## Les règles de la boucle
1. **Ne pas publier** : pas de push sur `main`, pas de `publier.sh` vers le site, avant la fin ou l'accord de l'adulte. Sauvegarde : commit puis `git push -q origin HEAD:chantier-180` (une branche brouillon : le site ne l'affiche pas).
2. **Une étape à la fois**, finie et vérifiée avant la suivante. Si une étape est trop grosse pour un tour, la couper ici même en sous-étapes.
3. **Vérifier soi-même** (CLAUDE.md du jeu) : le test robot passe aux 4 tailles (414, 320, 896couche, 1024) ; **regarder** les captures ; jouer comme le joueur (grille Envie, grille des 4 secondes) ; 2e passe, 3e si la 2e trouve quelque chose. Écrire « Vérifié · Trouvé · Reste » au journal.
4. **Fun d'abord** : chaque chapitre a une 1re minute où l'on manipule, choisit, découvre **sans calculer** ; le calcul arrive quand l'œil ne suffit plus (et l'œil ne doit jamais résoudre ce que le calcul doit résoudre).
5. **Contre les 3000 réécritures** : d'abord le chapitre 1 entier à la qualité finale (la « tranche verticale ») ; il fixe le style, les sons, les gestes. Les chapitres suivants **ajoutent des données et des règles**, pas un nouveau moteur. Changer d'idée est permis, mais on écrit pourquoi au journal.
6. Si la boucle bute 2 fois sur la même cause : arrêter de coder, écrire la cause en 3 lignes ici, trancher.
7. Rien ne quitte l'appareil ; jamais en ligne ; pas de score total, ni de classement, ni de compteur de chutes ; orange, jamais rouge ; textes ≥ 16 px, boutons ≥ 44 px ; « Moins d'effets ».

## Les étapes
- [x] **E1. Le fun, d'abord sur le papier** : lire `boite-a-jeux` (SKILL.md, lecons.md), les md du dépôt qui parlent de fun et de niveaux (`methode.md`, `joueur-au-centre.md`, `passes-octalysis.md`, `conception.md`, `jeu.md`), et des ressources en ligne (premier contact, « toy before game », level design, boss). Écrire ici, section « Ce qui rend 180 fun », 10 lignes au plus.
- [x] **E2. Le plan court du jeu entier** (une page, section « Le jeu ») : le monde, l'histoire (`histoire-180.md` validée), les chapitres et leur nouveauté, la 1re minute de chaque chapitre, les défis, les mini-boss et le boss, ce qui se débloque, ce qui reste au joueur à la fin.
- [ ] **E3. Le moteur définitif** (dans le nouveau `pour-tous/jeu180.html` ; l'ancien devient `pour-tous/archives/jeu180-v6.html`, le prototype 2 reste comme pièce détachée) : la ville en **graphe de rails** ; **la route se choisit** (les aiguillages honnêtes basculent au toucher, la route s'allume) ; les aiguillages **brouillés** ne basculent qu'avec leur code (la mesure de l'angle entre le rail d'arrivée et le rail choisi) ; un code qui vaut l'angle d'un autre rail **envoie sur cet autre rail** ; un code qui ne vaut aucun rail = la gamelle. Le moteur de règles du prototype 2 (toutes les règles, tous les ordres, le solveur, les étiquettes sans chevauchement, la caméra) repris tel quel. Le test `tests/jeu180.js` réécrit : chaque niveau joué par le solveur sur chaque route juste ; le « tricheur » (vise à l'œil, recopie un tag, au hasard) perd ; chevauchements ; 16 px, 44 px ; erreurs de page ; 4 tailles.
- [ ] **E4. La coque** : écran titre vivant (la ville, le Glitch, un rider tombe, toi tu passes), la carte du monde (quartiers en îlots de néon, les verrouillés brouillés), le spot (ton crew, ta couleur, ton tag), le carnet (stickers et symboles), les réglages (son, « Moins d'effets »), sauvegarde et code sur la carte, mode adulte, musique par quartier, transitions.
- [ ] **E5. Le quartier 1, LA LIGNE, en entier** (tranche verticale, qualité finale) : ses 4 temps, son crew, son mini-boss, sa 1re preuve. Le test et le robot débutant le jouent ; grille Envie remplie.
- [ ] **E6. LE COIN** · **E7. LA CROIX** (les Faussaires arrivent) · **E8. LA PART** (la barre de la soustraction) · **E9. LES JUMEAUX** (F, Z, prolonger) · **E10. LA BOUCLE** (le triangle, le coin caché) : un quartier par tour de boucle, même gabarit que la Ligne.
- [ ] **E11. LE CŒUR DU GLITCH** (le boss en 3 phases, la page du cahier, la fin) et **l'après-jeu** (les défis des crews, les rejouables à nombres neufs, ta ligne à faire jouer sur le même appareil).
- [ ] **Ey. La passe finale** : le robot débutant joue tout (planche regardée) ; grille Envie complète ; documents à jour (`CLAUDE.md` du jeu, `squelette.md` section 0, `fiches/porte-7.md` avec les mots de l'adulte) ; `index.html` (carte du jeu).
- [ ] **Ez. Fin** : dire à l'adulte que le jeu est achevé (ce qu'il contient, comment entrer en mode adulte, ce que la 2e passe a trouvé). Publier seulement à ce moment (publier.sh, push sur main), comme il l'a dit.

## Ce qui rend 180 fun (E1, 14 décembre)
> Sources : la Boîte à jeux (`conception.md` 0 bis, `histoire-monde.md`, `lecons.md` famille 0) ; `joueur-au-centre.md` (le Compétiteur, le Casseur) ; Mark Brown, Game Maker's Toolkit, la structure en 4 temps des niveaux de Super Mario 3D World (présenter, développer, retourner, conclure, environ 5 min ; 🟡, https://www.engadget.com/2015/03/17/super-mario-3d-world-design/) ; Steve Swink, *Game Feel* (le contrôle en temps réel + le « polish » : animation, son, effets en accord avec le geste ; 🟡, https://en.wikipedia.org/wiki/Game_feel), avec la limite : trop d'effets cachent ce qui compte (arXiv 2011.09201) ; Will Wright, le jouet avant le jeu (« une balle, on peut jouer avec, ou mettre des règles autour » ; 🟡, https://www.gamedeveloper.com/business/the-replay-interviews-will-wright).
> L'adulte, 14 décembre : « si les consignes de boîte à jeux te bride, tu peux ne pas les suivre ». Elles guident ; le joueur passe avant.

1. **Le jouet d'abord, à chaque chapitre** : la 1re minute, on **conduit** (le rider avance, on accélère, on saute, on bascule soi-même les aiguillages d'un glissé, on choisit sa route) et la ville **s'allume** derrière soi. Aucun nombre. Il faut que ce soit agréable même sans but.
2. **La serrure avant la clé** : le calcul arrive quand on **veut** aller quelque part (un ami figé, un raccourci, un spot) et que l'œil ne suffit plus (le Glitch brouille l'aiguillage : il tourne dans le vide et ne se verrouille que sur sa vraie mesure). Le joueur demande l'outil avant qu'on le lui donne.
3. **Chaque chapitre en 4 temps** (environ 5 min chacun) : présenter (le jouet, la règle vue à l'œil sur une ville honnête), développer (la même règle loin, plusieurs fois), retourner (le piège : la ville ment, le rail coupé, le faux tag, les // pas écrites), conclure (un défi ou un mini-boss qui mélange).
4. **La sensation** (« game feel ») : réponse en moins de 0,1 s, un son par geste, le rail qui s'illumine sous la planche, l'atterrissage qui écrase, le verrou qui claque quand la mesure est juste. Mais les effets ne couvrent jamais la figure (« Moins d'effets » coupe tout).
5. **De vrais choix** : la route sur la carte, l'ordre des aiguillages, la règle (toutes celles qui marchent sont acceptées : « une autre façon marche aussi »), son tag et sa couleur (la peinture ramassée sert à ça : à soi, visible).
6. **Le Compétiteur** : son propre fantôme (sa meilleure descente) sur les villes finies, les défis sur le même appareil ; jamais de classement. **Le Casseur** : les blocs du Glitch éclatent quand on passe un aiguillage juste ; le boss se casse en morceaux.
7. **L'âme vient de la situation** : des riders figés qui ont besoin de toi (ils se relèvent et te suivent : ton crew grandit à l'écran), des Faussaires qui te chambrent une fois, puis la revanche.
8. **Surprendre** : la ville qui ment montrée d'un coup (le dessin se redresse à sa vraie mesure après le verrou), le rail coupé qui se prolonge, les boss qu'on doit parcourir en zoomant.
9. **Ce qui reste à soi** : la ville rallumée quartier par quartier, les stickers qui brillent (maîtrisés), le crew, son tag sur les murs, sa preuve « Je sais que / Or / Donc » collée sur la carte.
10. **Le test de chaque chapitre** : sans calcul, les 2 premières minutes amusent-elles ? Sans calcul, peut-on finir ? (oui, puis non ; le robot « tricheur » doit perdre.)

## Le jeu (E2, 14 décembre)
**En une phrase** : un ado ride sur les rails néon d'une ville que le Glitch a tordue ; il choisit sa route, saute, ramasse la peinture, et là où le Glitch brouille un aiguillage, il le déverrouille avec son code, la mesure de l'angle, qu'il déduit de ce que la ville sait encore (les tags, les coins carrés, les rails //).

**Une partie de 2 minutes, vue par le joueur** : la ville s'allume, il roule déjà ; un croisement arrive, il touche l'aiguillage, la route bascule à droite, il saute un trou, attrape une bombe ; le spot est en haut, 2 routes y mènent. Sur la courte, un aiguillage grésille : il tourne dans le vide. Le joueur le touche : un « ? » entre le rail d'arrivée et le rail voulu. Un tag rose dit 130 juste à côté, sur la même ligne plate. Il colle le sticker « ligne », la ligne s'allume, il tape 50 : le verrou claque. Il part, il passe, le rider figé à côté se relève et le suit.

**Le monde et l'histoire** (`histoire-180.md`, validée ; rien n'est lu entre 2 niveaux, tout se voit) : la ville la nuit ; le Glitch tord ce qu'on voit (« la ville ment ») ; les tags de Néon disent la vérité ; les riders qui visent à l'œil tombent et restent figés ; quand tu passes, ils te suivent jusqu'au spot. Un crew par quartier, dont le truc **est** la règle ; gagner leur respect (le mini-boss) = leur couleur + le nom du collège de la règle. Les Faussaires (faux tags violets, chambrage une fois, puis la revanche) arrivent à la Croix et reviennent partout. La fin : le cœur du Glitch est la marge d'un cahier ; la ville était la figure du livre depuis le début.

**Le geste** (le jouet) : choisir sa route en touchant les aiguillages (chacun bascule, la route s'allume) ; puis C'EST PARTI ; pendant la course, toucher = sauter (trous du Glitch, bombes en l'air). Le geste de maths : toucher un aiguillage brouillé → choisir le rail voulu → « je vois… » (le sticker, qui se dessine sur la ville) → le nombre → le verrou. **Plusieurs routes justes** par ville (la courte demande plus de calculs, la longue plus de sauts et de peinture) ; **toutes les règles justes acceptées**, dans n'importe quel ordre.

**Les quartiers** (chacun en 4 temps de quelques minutes : présenter, développer, retourner, conclure)
| Quartier | Crew | Présenter (la 1re minute : jouet, puis la règle là où l'œil vérifie) | Développer | Retourner (le piège) | Conclure |
|---|---|---|---|---|---|
| 1 LA LIGNE | les Plats | rouler, basculer, sauter (aucun nombre) ; puis 1 brouillé, tag sur la même ligne, dessin honnête | 2 villes, l'angle loin du rider, 2 routes | **la ville ment** (dessin faux, l'œil perd) | mini-boss : 4 brouillés, 1re preuve à remettre en ordre |
| 2 LE COIN | les Carrés | le petit carré = 90 | chaînes ligne + coin | le **coin caché** (2 angles qui font 90 sans être collés, dans un triangle rectangle) | mini-boss + preuve |
| 3 LA CROIX | les Croisés | face à face, pareils | chaînes de 3 règles | **les Faussaires** : un tag violet qui ment, à démasquer | mini-boss + preuve |
| 4 LA PART | les Parts | additionner 2 parts ; **la barre** (la soustraction = « ce qui manque ») | retirer une part, la moitié (bissectrice) | une part cachée au milieu de 3 rails | mini-boss + preuve |
| 5 LES JUMEAUX | les Jumeaux | les flèches // écrites ; le F, puis le Z (et leurs 4 sens) | 8 angles d'un seul tag | **pas de flèches, pas de //** ; **le rail coupé** (PROLONGER) | mini-boss + preuve |
| 6 LA BOUCLE | la Boucle | 3 coins, 180 | triangle + // + ligne | triangle rectangle et ses 2 aigus | mini-boss + preuve |
| 7 LE CŒUR DU GLITCH | tous | la grande ville (zoom, glisser) | les faux tags partout | la page du cahier (lettres, chapeaux) | **le boss** : 3 phases, 3 essais, rien à perdre, la preuve avec le bon mot |

**Ce qui se débloque** (pas une ligne droite) : le quartier suivant s'ouvre après le mini-boss ; **les défis des crews** (sans tag intermédiaire, route aveugle, 2 routes à trouver, Faussaires) s'ouvrent quand les stickers du quartier **brillent** (3 réussites sans aide, dans 2 villes au moins) ; chaque ville finie se rejoue avec **d'autres nombres**. Le Cœur s'ouvre quand les 6 crews te suivent.

**L'aide qui s'efface** : le calcul écrit en entier (1re fois), à trous, puis rien ; après une chute, la méthode revient ; 2 chutes au même aiguillage : « pas grave », la réponse **et** son pourquoi, puis la revanche (la même règle, d'autres nombres). La barre de la soustraction toujours à portée de doigt.

**Ce qui reste au joueur** : la ville rallumée quartier par quartier ; le crew qui roule derrière lui (on le voit à chaque course) ; sa couleur et son tag (la peinture ramassée), peint sur les tags des Faussaires battus ; les stickers qui brillent et leurs noms du collège ; ses preuves collées au mur du spot ; son fantôme à battre sur chaque ville.

**Hors du jeu** : le code de 5 signes sur la carte ; le mode adulte (5 touches sur « 180 », puis le code) ouvre tout et montre une solution.

## Les commandes (PC Windows de l'adulte, depuis `source/jeu/`)
- Node : `export PATH="$PATH:/c/Program Files/nodejs"` (réinstallé le 14 décembre, v26).
- Playwright : `export NODE_PATH=C:/Users/joaki/AppData/Local/Temp/claude/s/671624008045/scratchpad/pw/node_modules` ; `export CHROME='C:\Users\joaki\AppData\Local\ms-playwright\chromium_headless_shell-1255\chrome-headless-shell-win64\chrome-headless-shell.exe'` ; les scripts passent `executablePath: process.env.CHROME`. Si ce dossier a disparu : `npm i playwright-core` dans le scratchpad du moment.
- Python : `"/d/stable diffusion/Python/python" -I`, écrire avec `newline="\n"`. Le faux python3 : `export PATH="/c/Users/joaki/AppData/Local/Temp/claude/s/671624008045/scratchpad/bin:$PATH"` (à recréer s'il a disparu : un script `python3` qui appelle le Python ci-dessus).
- Test du prototype : `node pour-tous/tests/aiguillages.js <dossier> 414|320|896couche|1024` → « AIGUILLAGES : TOUT VA BIEN ».
- Git : `git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit` ; message terminé par « Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com> ».
- Mode adulte : empreinte FNV-1a de « pikachu » = 448630920 (jamais le mot en clair dans le dépôt public).

## Journal du chantier
- 14 décembre : chantier ouvert. Le prototype 2 (`proto-aiguillages.html`) est écrit : moteur qui calcule toutes les règles, 15 villes qui se résolvent (3 à 7 règles par aiguillage), 1re ville jouée en entier dans le navigateur. Pas encore de test robot. Corrigé : trop de cartes au début de la 1re ville, bombes invisibles avant de rouler.
- 14 décembre : E1 faite (section « Ce qui rend 180 fun » : 10 lignes, sources ouvertes). Décision : chaque chapitre commence par conduire et basculer soi-même les aiguillages, sans nombre ; le calcul arrive quand le Glitch brouille un aiguillage qu'on veut passer. Prochaine : E2, le plan du jeu entier.
- 14 décembre : E2 faite (section « Le jeu »). Décision qui change le moteur : **la route se choisit** (aiguillages honnêtes au toucher) et le code d'un aiguillage brouillé décide **où il envoie** ; c'est le jouet et le calcul dans le même geste. Les étapes E3 à E11 réécrites en conséquence ; le test du prototype 2 n'est pas adapté à part (il le sera dans le vrai jeu, E3). Prochaine : E3.
