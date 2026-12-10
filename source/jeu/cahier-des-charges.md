# Jeu des angles : cahier des charges (10 décembre 2026)

Validé par l'adulte (« OK pour le cahier des charges »). À lire avec `conception.md` (le pourquoi, la recherche, le cours) et `maquettes.html` (à quoi ça ressemble). **C'est ce document que suit le Claude qui construit le vrai jeu.** Il peut le contredire s'il a une meilleure idée, en écrivant pourquoi ; les règles marquées ⛔ ne se discutent pas.

---

## 1. Pour qui, pour quoi

- **Pour lui d'abord** : un élève de 5e qui n'a **pas appris sa leçon** (on part du principe qu'il **ne sait rien**), qui aime Rocket League, Minecraft, Roblox, Fortnite, le foot et le basket.
- **D'autres élèves plus tard** : rien de personnel dans le code (pas de prénom, pas de photo) ; l'univers se choisit au début.
- **L'adulte (AESH)** : il lance un défi, il voit ce qui est **vraiment su** (pas un score).
- **But** : qu'il sache faire, **sur papier, sans aide**, les exercices du cours (calculer un angle avec sa raison ; dire si 2 droites sont parallèles ; rédiger « On sait que / Donc »).

## 2. Comment on saura que ça marche (la mesure)

- **Pas le score du jeu.** Un score se gagne en jouant longtemps ; on veut savoir s'il **sait**.
- Mesure principale : **le contrôle** (et, avant, un exercice du cours fait sur papier sans aide, quand l'adulte veut).
- Ce que le jeu montre à l'adulte (écran « Carnet ») :
  - les **notions prouvées** : 3 réussites de suite, du 1er coup, sans aide, sur 3 figures différentes ;
  - s'il a **lancé le jeu seul** chez lui (nombre de parties, en local) ;
  - 2 signaux d'alerte : des réponses **trop rapides** (moins de 2 s sur une figure neuve = il devine) ; un **abandon** juste après un échec.
- Rien n'est envoyé : tout est sur l'appareil.

## 3. ⛔ Aucune réussite au hasard (règle de l'adulte)

Le jour où il a réussi un QCM en cochant au hasard : c'est **ce que le jeu ne doit jamais permettre**. « Assez facile au début, mais à la longue, plus aucun hasard. »

| Palier | Ce qu'il fait | Chance au hasard | Compte comme preuve ? |
|---|---|---|---|
| 1. Découvrir | Il bouge (règle qui tourne, poutre) et **voit** la règle. Rien à répondre. | — | Non (c'est la leçon) |
| 2. Repérer | « Touche **tous les autres** angles de 62° » (8 angles sur la figure, il ne sait pas combien) | 1 sur 127 | Oui |
| 3. Calculer | **La raison** (4 choix) **puis la mesure tapée** au clavier du jeu | 1 sur 720 | Oui |
| 4. Prouver | Ranger « On sait que / le lien / Donc » avec des **tuiles pièges** (7 tuiles, 3 places) | 1 sur 210 | Oui |
| 5. Parallèles ou pas | **Taper les 2 mesures** puis conclure (= ou ≠) ; jamais un pari « ça tient / ça roule » | 1 sur 64 800 | Oui |

- **Une preuve = 3 de suite** : au palier 2, 3 au hasard = 1 chance sur 2 millions.
- **L'aide ne fait jamais gagner** : après une aide, la même **sorte** de figure revient, **avec d'autres nombres**, à faire seul. Pas de points, pas de niveau avec l'aide.
- **Pas de nouvel essai sur la même figure** une fois la réponse montrée.
- **Rien ne se range tout seul** dans « Prouver » (le prototype B le faisait : à jeter).
- **Réponse trop rapide** (moins de 2 s sur une figure neuve) : « Prends le temps de regarder la figure. » ; pas de points pour celle-là. Jamais de reproche.
- Le jeu **ne propose jamais 2 choix seulement** comme preuve (oui / non, tient / roule).

## 4. ⛔ Jamais se sentir nul (règle de toute l'appli)

- Jamais « Faux ». Une erreur **montre** (la planche penche, le ballon sort) et **dit pourquoi**, d'après ce qu'il a fait (« 38° : 3° de trop. »).
- 3 paliers d'aide : piste → « Presque » + le dessin (F, Z, ligne droite) → « Ce n'est pas grave » + la réponse. Puis une figure du même genre, **à sa portée**, pour finir sur une réussite.
- Pas d'étoiles vides, pas de « 3/10 ». Les points disent ce qu'il sait faire.
- La difficulté suit le joueur (viser environ 85 % de réussite) : 2 échecs de suite = un cran plus facile, **sans le dire**.

## 5. Il ne sait rien : le jeu apprend avant de demander

- Chaque notion arrive par **une découverte jouée, sans texte** : il bouge, il voit (la règle tourne : les 2 angles orange restent pareils). **Puis le mot arrive** (« Ces deux-là : opposés par le sommet ») et va dans son **Carnet**.
- Le **Carnet** = le cours, avec les mots du prof et une petite figure par notion. Il sert aussi à réviser le contrôle (à relire, à imprimer).
- Une phrase de 6 mots au plus pour la consigne ; une main dessinée montre le geste 2 fois, puis plus jamais.
- Ordre des notions (celui du cours, voir `conception.md` section 5) :
  1. Nommer un angle ; aigu, droit, obtus, plat, nul.
  2. Adjacents (avec les contre-exemples du cours) ; complémentaires, supplémentaires.
  3. Opposés par le sommet.
  4. Points alignés = angle plat (179° ≠ 180° : pas alignés).
  5. Bissectrice.
  6. Correspondants, alternes-internes (définition).
  7. Parallèles ⇒ même mesure ; même mesure ⇒ parallèles ; a ≠ b ⇒ pas parallèles.
  8. 2 perpendiculaires à une même droite ⇒ parallèles.
  9. Derniers niveaux : une droite qui joue 2 rôles ; calculs en 2 étapes.
- **Pas la somme des angles d'un triangle** (pas dans ce cours).
- Notation du cours : (d), (d'), sécante (∆) ; â, b̂.

## 6. Le jeu

- **Univers au choix** (l'élève choisit au 1er lancement, il peut changer) : **Chantier cubique** (grenier, poutres, étagères), **Stade** (passes, tirs, lignes du terrain), **Bureau géant** (gommes à visages, tours de fluos, règle qui tourne). **Même moteur, même niveaux** : seul le décor change. Le vrai jeu peut commencer par un seul univers (celui qu'il choisit sur les maquettes).
- **Niveaux** : numérotés à l'infini (« je suis au niveau 120 ») ; les 30 premiers écrits à la main, ensuite **fabriqués** à partir du numéro (le même numéro donne toujours le même niveau : c'est ce qui rend le défi juste).
- **Carte** des niveaux, par zones (une zone = une notion) ; sauvegarde automatique (stockage du navigateur) ; **code de sauvegarde** à recopier pour passer sur un autre appareil (rien d'envoyé).
- **Défi** : un lien contient le niveau, le tirage et le score. L'autre joue **les mêmes figures**. On compare « du premier coup » et le temps. Pas de compte, pas de serveur, pas de classement public.
- **Coopération** (plus tard) : à 2 sur la même tablette, chacun coupe une pièce.
- Sons courts et coupables ; vibration courte au doigt (si l'appareil sait).

## 7. Ce qu'on garde des 2 prototypes (référence : `panier.html`, `chantier.html`)

- De A : « pourquoi pas celui que tu as choisi » ; le lien de défi (`#defi=score-graine`).
- De B : la mesure tapée ; la conséquence visible (la planche penche, le ballon roule) ; le générateur de niveaux (`levelDef(n)`) ; « Explique au chef ».
- À jeter : tout choix à 2 ou 4 réponses compté comme réussite ; le pari « ça tient / ça roule » ; la tuile rangée par le jeu.

## 8. Technique

- Doit marcher **partout** : téléphone, tablette, PC ; doigt, souris, clavier ; **hors ligne** (installable).
- Code en petits fichiers, assemblés en **un seul fichier** par esbuild (comme `source/proto/`) :
  - `src/angles.js` : les calculs, purs, testés (figures, mesures, couples, rédaction) ;
  - `src/niveaux.js` : niveaux écrits + générateur ;
  - `src/rendu.js` : le dessin (Canvas 2D ou SVG) ;
  - `src/ui.js`, `src/sons.js`, `src/sauvegarde.js`.
- **Pas de moteur de jeu lourd** tant qu'il n'y a pas de vraie physique (Phaser ≈ 400 à 500 ko compressé, Godot web ≥ 9 Mo : trop pour une vieille tablette). Matter.js (MIT, ≈ 80 ko) seulement si des choses tombent pour de vrai.
- Images : dessinées dans le code (les maquettes le font) ; ou des lots libres **CC0** (Kenney : packs « Sports », « Voxel », interface, sons). Licence notée dans un fichier `CREDITS.md`. (Le site Kenney a refusé l'accès automatique depuis ce compte le 10 décembre : télécharger à la main si besoin.)
- Son propre service worker, territoire `jeu/` : **ne pas toucher** à celui des angles.
- Tests (Playwright, au doigt, 320, 414, 896 couché, 1280) :
  - chaque niveau écrit + 500 niveaux fabriqués : **le test refait chaque calcul** ;
  - **le hasard perd** : un joueur qui tape au hasard ne prouve aucune notion en 1000 parties ;
  - l'aide ne fait jamais passer un niveau ;
  - captures **regardées** (regard d'élève dys / TDAH : en 2 s je sais quoi toucher ? peu de nombres à la fois ? chaque nombre de la couleur de son arc ?).

## 9. Vie privée (dépôt public)

- Jamais le cours du prof, une photo, un prénom, une donnée d'élève dans le dépôt.
- Rien n'est envoyé ; le lien de défi ne contient que des nombres.

## 10. L'ordre pour construire (proposition)

1. **Le moteur des angles** (`angles.js`) + son test (figures justes, raisons, rédaction).
2. **Un univers** (celui qu'il a choisi), paliers 1 à 3, zones Opposés puis Parallèles.
3. Carnet + carte + sauvegarde.
4. Palier 4 (prouver) et 5 (parallèles ou pas).
5. Défi par lien.
6. Les autres notions (bissectrice, alignés, perpendiculaires, 2 rôles).
7. Installable, hors ligne ; les autres univers.

À chaque étape : le faire essayer 5 minutes à l'élève, **regarder** où il sourit et où il décroche, l'écrire dans `conception.md` (Journal).
