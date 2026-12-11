# Essais d'outils : web ou Godot (et Unity) — 12 décembre au soir

> Demande de l'adulte : « essaie pour Unity en cas où, et pour être sûr de ton coup, tu peux tester un ou des prototypes avec Godot ». Rien n'est installé sur son PC : tout tourne dans l'ordinateur du cloud (Docker).
> Ces essais ne sont pas le jeu. Ils servent à choisir l'outil. Résultats et décision : section 4.

## 1. Ce qui est essayé
2 scènes, chacune faite **2 fois, à l'identique** : en web (SVG, comme l'atelier) et avec Godot 4.7.2.

| Scène | Ce qu'elle teste | Web | Godot |
|---|---|---|---|
| **La scie** | le geste principal : tourner la lame (poignée ou − / +), glisser le long de la lame pour couper ; copeaux, sons, caméra qui s'approche du coin, les 2 angles qui arrivent un par un, 45° = juste | `web-scie.html` | `godot-scie/` |
| **La bille** | là où un moteur de jeu est censé être plus fort : la physique. Cale choisie (35° + ? = 90°), l'étagère penche ou pas, la bille reste, roule, tombe, rebondit | `web-bille.html` (physique écrite à la main, environ 25 lignes) | `godot-bille/` (moteur physique de Godot) |

Mêmes coordonnées, mêmes couleurs, mêmes sons (fabriqués par le même calcul), même police (Lexend), mêmes durées.

## 2. Fabriquer et tester
- `bash source/jeu/essais/build.sh` → `jeu/essais/` à la racine (fichiers générés). Godot passe par Docker (image `barichello/godot-ci:4.7.2`), export web **sans fils d'exécution** (marche sur GitHub Pages et sur iPhone).
- `node source/jeu/tests/serveur-gz.js jeu/essais 8767` (serveur qui compresse, comme GitHub Pages), puis, depuis `source/jeu/` : `NODE_PATH=$(npm root -g) node tests/essais.js http://localhost:8767 /tmp/captures [scie|bille|web|godot]`.
- Le test joue chaque essai au doigt (événements tactiles) à 414 × 896, 320 × 568, 896 × 414 couché, puis sur une « vieille tablette » (wifi à 10 Mb/s, processeur 4 fois plus lent) ; il mesure le temps avant de pouvoir jouer, ce qui est téléchargé, et le texte que le navigateur peut lire.

## 3. Unity
- Les sites de Unity sont fermés depuis cet ordinateur. Contourné par Docker Hub (image `unityci/editor`, Unity 6000.0.87, 7 Go) : l'éditeur démarre.
- Puis : « No valid Unity Editor license found. Please activate your license. » Il faut **se connecter avec un compte Unity**, sur des sites que le réseau d'ici refuse. Un mot de passe ne se donne pas à une session comme celle-ci.
- Donc Unity n'est possible que sur un ordinateur où quelqu'un est connecté à son compte (et l'adulte n'a pas la place sur son PC). Image effacée ensuite (7 Go).

## 4. Résultats (mesurés le 12 décembre au soir, `tests/essais.js` : 80 vérifications justes, 0 à revoir)

| | Web | Godot |
|---|---|---|
| Les gestes au doigt (tourner, − / +, glisser pour couper, poser la bille) | marchent, 3 écrans | marchent, 3 écrans |
| Physique de la bille (reste, roule, tombe, rebondit, roule vers le mur) | juste, écrite à la main (environ 25 lignes) | juste, moteur de Godot |
| Ce qui se voit | quasi identique (captures regardées côte à côte) | quasi identique |
| Téléchargé à la 1re ouverture | **0,09 Mo** | **10,3 Mo** (39,5 Mo sans compression) |
| Prêt à jouer, vieille tablette (10 Mb/s, processeur 4 fois plus lent) | **0,2 s** | **11 s** |
| Texte lisible par le navigateur (lecteur d'écran, « Traduire la page ») | oui | **aucun** (tout est une image) |
| Texte net quand la caméra s'approche | oui (vectoriel) | **flou** au 1er essai (le texte du monde est agrandi comme une image) ; réglé en dessinant les textes dans l'interface |
| Téléphone couché | la consigne garde sa taille (19 px) | **tout rétrécit** (consigne d'environ 12 px) : à régler à la main |
| Hors ligne | un seul fichier (comme l'atelier) | possible (appli web installable), 17 fichiers |
| Rebâtir après un changement | instantané | 10 s, et il faut Docker |

**Ce que Godot apporte vraiment** : la caméra, les animations enchaînées (`Tween`), les particules, le son, la physique, **tout prêt**. Dans la version web, je les ai écrits moi-même, et ça a tenu en peu de lignes pour ces 2 scènes.

**Ce que Godot coûte** : 100 fois plus lourd (10 Mo contre 0,1 Mo), 11 s d'attente sur une vieille tablette (contre 0,2 s), du texte que le navigateur ne lit pas (ni voix, ni traduction pour un élève allophone), et des pièges de netteté et de taille de texte à régler un par un.

**Pas encore vérifié** (seulement sur un vrai appareil) : l'iPhone XR et la tablette de l'adulte. Safari est connu pour être juste en mémoire avec les gros fichiers WebAssembly.

**Décision proposée** : rester sur le web pour le jeu. Prendre à Godot ses **idées** (une scène qui garde ses objets, une caméra, des animations enchaînées, des particules, des sons) et les écrire dans le moteur web (`recul.md`, étape 1). Revoir la question seulement si un jour le jeu passe en 3D ou devient une appli à installer.
