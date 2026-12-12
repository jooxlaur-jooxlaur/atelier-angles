# Jeu « La pâtisserie des angles » : où on en est (12 décembre 2026)

> À lire en premier pour reprendre cette idée avec un autre compte Claude.
> **12 décembre : ses meilleures idées sont reprises dans le « jeu des angles pour tous » (direction « vitrail ») : `source/jeu/pour-tous/jeu.md`, section A9.** Le thème pâtisserie n'est pas construit ; il pourra devenir un lieu de plus.
>
> Stade : **idée et maquette fixe seulement**. Rien n'est codé. Projet à part du jeu « L'atelier du quartier » (`source/jeu/`) et de l'appli.

## La demande de l'utilisateur
- Un jeu interactif sur **tout le chapitre des angles de 5e**, thème pâtisserie, **pour tout type de personne** (utile aussi pour quelqu'un qui veut devenir pâtissier).
- Pas un exercice par figure : des angles **connus** et **à trouver** sur la même figure, **justifier** (parallèle, perpendiculaire, supplémentaires…), savoir ce que veut dire chaque mot.
- Jamais trop de texte à lire d'un coup. Étapes guidées au début, puis l'aide s'efface.
- **Économiser** l'usage : maquettes simples et fixes, pas de maquette interactive tant qu'il ne l'a pas demandée.

## Ce qui est décidé ou proposé
- **Viable** : une seule figure porte tout le chapitre = **le plateau coupé en losanges** (comme le baklava, le makrout).
  - Données : plateau rectangulaire (coins à 90°) ; coups à **70° dans les 2 sens** (il faut les 2 données : erreur corrigée, j'avais d'abord dit « une seule mesure »).
  - Trouvés : complémentaires 90 − 70 = 20° (coup qui part du coin) ; correspondants (coups parallèles) 70° ; triangle du bord 180 − 70 − 70 = 40°, isocèle ; opposés par le sommet 40° = 40° ; supplémentaires 180 − 40 = 140° ; bissectrice 40 ÷ 2 = 20°.
- **Pourquoi ce n'est pas un décor** : on calcule avant de couper (sous le glaçage on ne peut pas mesurer = « mesurer n'est pas une preuve ») ; faire glisser la règle = la méthode du collège pour les parallèles ; le partage juste donne une raison de prouver.
- **Une partie en 4 temps** : commande (ticket) → calculer → couper (les parts tombent justes, sinon un enfant fait la tête, on recommence en 10 s) → ticket rempli « On sait que / le lien / Donc ».
- **Progression** : tarte ronde (360°, plat) → coin de brownie (90°, complémentaires) → coups croisés (opposés, supplémentaires) → mille-feuille (parallèles) → part de tarte (triangle, isocèle) → plateau complet.

## Idées de l'utilisateur (en vrac, pas forcément à appliquer)
1. **Choisir une découpe stylée** parmi des idées proposées pour ce gâteau, puis calculer pour que les coupes tombent juste. → La plus forte (une vraie décision ; chaque style porte une notion).
2. **Couper en x parts.** → Surtout 360 ÷ x (division) : utile avec des contraintes. 7 parts = 51,4°, ça ne tombe pas juste : le jeu propose un autre style (jamais bloqué).

## Mes idées en plus
- Découpes et notions : rosace (plat, opposés), éventail sur demi-tarte (supplémentaires), carrés de brownie en diagonale (90°, bissectrice, 45°), losanges (parallèles, correspondants, alternes-internes), bandes en biais du mille-feuille (parallèles + sécante), parts de tarte (isocèle, 180°).
- La part déjà mangée (360 − le reste) ; enfants / adultes (part adulte = 2 parts enfant) ; l'erreur de l'apprenti à trouver et prouver ; la boîte triangulaire ; bandes de glaçage parallèles + coup en biais ; vitrine et carnet de recettes (boucle longue) ; vrais outils (guide de découpe, règle de pâtissier, cercle) ; fin = « l'épreuve du CAP pâtissier ».

## Fichiers
- `maquette.html` : maquette fixe (plateau en losanges avec angles numérotés, partie en 4 temps, progression). S'ouvre dans un navigateur, sans réseau.

## Prochaine étape proposée (pas encore acceptée)
- Même maquette fixe pour les **découpes stylées** : un dessin par style, avec sa notion. Attendre l'accord de l'utilisateur.

## Règles à garder (voir `CLAUDE.md` à la racine)
- Les 2 points : aucune étape ne manque ; jamais se sentir nul (pas de « faux », pas de score qui juge, erreur en orange / pointillés, jamais rouge).
- Réponses à l'utilisateur : tutoiement, phrases courtes, listes, exemple concret.
