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
- [ ] **E2. Le plan court du jeu entier** (une page, section « Le jeu ») : le monde, l'histoire (`histoire-180.md` validée), les chapitres et leur nouveauté, la 1re minute de chaque chapitre, les défis, les mini-boss et le boss, ce qui se débloque, ce qui reste au joueur à la fin.
- [ ] **E3. Le moteur du prototype 2 vérifié** : `proto-aiguillages.html` (déjà écrit) ; adapter `tests/aiguillages.js` (les 15 villes par le solveur, chemins différents, CHANGER, presque-règles nopar/prol, chute, Faussaires, revanche, mode adulte, codes, zoom, la barre, chevauchements des étiquettes) ; tout passe aux 4 tailles.
- [ ] **E4. Le jeu prend sa forme définitive** : un fichier `pour-tous/jeu180.html` neuf (l'ancien devient `pour-tous/archives-jeu180-v6.html`), écran titre, carte du monde, navigation, sons et musique par quartier, réglages (« Moins d'effets », son), sauvegarde, code.
- [ ] **E5. Chapitre 1, la tranche verticale** : la 1re minute sans calcul (rouler, sauter, basculer soi-même les aiguillages, découvrir), puis l'aiguillage cassé que l'œil ne peut plus régler ; ses villes, son histoire, son défi, son mini-boss. Qualité finale.
- [ ] **E6 et suivantes. Les autres chapitres** (à détailler en E2), un par tour de boucle si possible.
- [ ] **Ex. Les boss, le mode adulte, la preuve « Je sais que / Or / Donc » tôt et souvent, les Faussaires partout, la fin.**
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

## Le jeu
(à écrire en E2)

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
