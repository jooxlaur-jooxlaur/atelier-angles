# Plan produit — Atelier des angles

Écrit le 8 décembre 2026, quand l'utilisateur a délégué toute la conception (« je ne suis plus trop ce qui se passe… prends le rôle de bâtisseur expert »). **À lire en premier.** Ce fichier dit ce qu'on construit et dans quel ordre. Les fichiers d'audit disent ce qui est fait.

## 1. En une phrase
Un adulte et un élève, devant **n'importe quel exercice d'angles de 5e** :
- en 2 minutes, la figure est dans l'appli, **avec les lettres du livre** ;
- ensuite, l'appli **guide pas à pas** jusqu'à la réponse justifiée, comme un prof à côté. Elle ne donne jamais la réponse d'emblée.

**Réussite** = l'élève trouve et justifie seul. L'adulte (ou l'élève) peut aussi suivre le pas à pas pour faire la figure et trouver ce qui est demandé.

## 2. Ce qu'on sait du terrain
- **Supports** : tous (téléphone, tablette, ordinateur, TNI). **Hors ligne.**
- **Qui touche** : parfois l'élève, parfois l'adulte. Donc un seul écran pour les deux, sans « mode » à changer.
- **Élèves** : dys (dyscalculie, dyspraxie, dyslexie) et TDAH. Une action à la fois, peu de nombres, couleur de l'arc = couleur du nombre, voix, rien qui saute.
- **Séance du 8 décembre** (photo de l'ancien Tableau sur tablette) :
  - 🔴 Les lettres n'étaient pas celles de l'exercice : l'adulte était perdu. La photo de l'exercice existait, mais elle était cachée dans « Plus… » et jamais essayée.
  - 🔴 Il voulait colorier ^HJE^, l'appli a colorié ^CJE^ (99°), puis ^EJD^ (81°). **Cause** : J avait été créé au croisement de (CD) et (EF). [HG] passait par J **à l'œil**, mais l'appli ne le savait pas : pour elle, les angles avec H et G en J n'existaient pas.
  - Leçons :
    1. Un point où passent 3 droites les connaît toutes, tout seul.
    2. Un angle se choisit en **touchant 3 points dans l'ordre**, H puis J puis E, comme on l'écrit ^HJE^ (le geste apprend la notation).
    3. On part toujours de **l'exercice du livre**.

## 3. Une séance, du début à la fin (le cœur de l'appli)
1. **Nouvel exercice** : 📷 photo de l'exercice, ou feuille blanche.
2. **Décalquer** :
   - toucher les points de la photo, avec la lettre du livre (proposée dans l'ordre, ou tapée) ;
   - un trait d'un point à l'autre ;
   - croisements et points alignés reconnus tout seuls.
3. **Dire l'exercice** sur la figure, en touchant :
   - « On sait » : ^HJE^ = 50°, parallèles, angle droit codé ;
   - « On cherche » : un ou plusieurs « ? ».
4. **Le guide** (section 4) : étape par étape, avec des aides graduées.
5. **Rédiger comme le prof** : On sait que / le lien / Donc, à recopier. Le moteur existe (lots 4, 7, 8).
6. **Garder** l'exercice (« Mes exercices ») pour le refaire seul plus tard.

## 4. Le « cerveau » hors ligne : le guide
- **Pas une IA qui discute.**
  - Trop lourde pour une appli hors ligne (1 à 4 Go).
  - Elle peut se tromper dans un calcul : ça va contre la règle n° 1.
- **Un moteur de raisonnement**, comme un GPS : il a la carte (la figure), il connaît le code de la route (les règles du chapitre), il calcule le chemin de « ce qu'on sait » à « ce qu'on cherche ». Il ne se trompe pas et n'invente rien.
- **Il existe déjà en partie** dans l'appli : `fxModel` (voit tous les liens de la figure), `fxSolve` / `fxPlan` (le chemin le plus court), `fxText` (dit pourquoi, comme le prof). On le reprend et on le renforce.
- **4 niveaux d'aide à chaque étape** (l'élève passe au suivant seulement s'il le demande ou s'il se trompe) :
  1. *Regarder* : « Regarde le point J. Combien de droites passent par lui ? » (la zone s'allume).
  2. *Piste* : « C, J et D sont alignés. Ça fait quel angle ? »
  3. *Coup de pouce* : le lien et l'égalité à trous (« ^CJE^ + ^EJD^ = … »).
  4. *La réponse à recopier*, avec le pourquoi.
- **L'élève propose, le guide vérifie** : une autre raison ou un autre ordre juste = « ✓ Ça marche aussi » ; sinon, pourquoi ça ne va pas.
- **Jamais bloqué** : « Il me manque un angle en I : touche-le pour me le donner. »
- **Règles connues** (programme de 5e et cours du prof) :
  - angle plat (points alignés) ;
  - opposés par le sommet ;
  - complémentaires, supplémentaires, angles collés (somme) ;
  - angle droit codé, bissectrice ;
  - parallèles : alternes-internes et correspondants, dans les 2 sens (prouver que des droites sont parallèles, ou pas : « mais a ≠ b ») ;
  - triangle (180°), triangle isocèle, triangle équilatéral.
- **Ce qu'il ne fera pas** : lire l'énoncé tout seul. Lire du texte sur une photo, hors ligne, n'est pas fiable. On lui dit « on sait / on cherche » en touchant la figure (30 secondes).
- **Banc d'exercices** : les exercices du livre et du prof déjà relevés (24, 26 p. 205 ; 7-8 p. 201 ; 40 p. 206 ; 52 p. 207 ; 11, 12, 13 p. 203 ; 67 p. 209 ; 16, 20, 21, 25 du cours). Le guide doit tous les résoudre **comme le prof**. Un test les refait à chaque changement.

## 5. Feuille de route (dans cet ordre)
Chaque étape se termine publiée, testée et regardée avec l'œil d'un élève dys. Compte rendu de 5 lignes : « ce qui change pour toi en séance ».

| Étape | Ce qui change en séance | Test qui tranche |
|---|---|---|
| **E1. Figure juste** (nouveau Tableau = le proto) | 3 droites par un point : il les connaît toutes. Angle choisi par 3 points (H → J → E). Lettres comme le livre (on tape ou on suit l'ordre). | Refaire la figure du 8 décembre : ^HJE^ se colorie du premier coup. |
| **E2. Photo + décalque** | 📷 en premier bouton de « Nouvel exercice » ; on touche les points sur la photo. | Une fausse photo de test : la figure décalquée en moins de 10 touchers. |
| **E3. On sait / On cherche** | Toucher 3 points, taper la mesure ou « ? ». | Les exercices du banc se posent tous. |
| **E4. Le guide** | Pas à pas à 4 niveaux d'aide, « ça marche aussi », « il me manque… ». | Les exercices du banc se résolvent tous, comme le prof, en mots de 5e. |
| **E5. Rédiger + Mes exercices** | Rédaction à recopier ; exercice gardé, à refaire seul. | Rédaction refaite en calcul pour tout le banc. |
| **E6. Un seul Tableau** | L'ancien Tableau est retiré ; Aide à jour ; un tutoriel par outil. | Tout ce que faisait l'ancien se fait dans le nouveau. |
| Ensuite | Instruments (rapporteur, règle, équerre) portés sur le nouveau Tableau. | Tests de l'ancien repris. |

**Gel** : aucun nouvel outil hors de cette liste avant E5. Les ateliers et « Préparer le contrôle » restent tels quels (on n'y touche que pour un bug).

## 6. Hors ligne
- Tout marche sans internet, une fois l'appli ouverte une première fois avec internet (ou installée).
- Besoin d'internet seulement pour :
  - recevoir une mise à jour ;
  - la traduction de la page par le navigateur (élèves allophones).
- La voix utilise celles de l'appareil : hors ligne sur iPhone et iPad. Sur certains Android ou ordinateurs, une voix peut demander internet : alors l'appli se tait, sans bloquer.

## 7. Comment je travaille (rôles)
- **Concepteur produit** : je décide, en partant d'un vrai moment de séance. Ce fichier est mis à jour à chaque étape.
- **Prof de maths** : les règles et les mots du prof (CLAUDE.md, rédaction) ; le programme officiel de 5e (cycle 4).
- **Ergonome dys / TDAH** : grille de la vérification (CLAUDE.md, méthode point 5).
- **Développeur** : nouveau code dans `source/proto/` (petits fichiers, un seul fichier hors ligne à la fin). Moteur JSXGraph.
- **Testeur** : vrais gestes au doigt, 3 tailles d'écran, bugs remis exprès pour vérifier que les tests les voient.
- **Chercheur** : je regarde comment les bons outils font (`banc-essai.md`) avant de coder, sans qu'on me le demande.
- **L'utilisateur** : retours de séance seulement (photo ou capture + une phrase). Veto sur ce qui gêne en séance.
