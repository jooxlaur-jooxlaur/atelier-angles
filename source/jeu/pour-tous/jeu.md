# Jeu des angles « pour tous » (nom provisoire)
Mis à jour le : 12 décembre 2026 · Étape en cours : 1 (réponses reçues, accord demandé) → ensuite 2
Fiche faite avec la Boîte à jeux (https://github.com/jooxlaur-jooxlaur/boite-a-jeux, `SKILL.md`, `modele-jeu.md`).

Le jeu en une phrase (brouillon) : un jeu pour enfants et adultes qui partent de zéro, où l'on apprend à **repérer** les angles, à les **calculer** et à **dire pourquoi** (« On sait que / le lien / Donc »), sans jamais se sentir nul.

Décisions de l'adulte (12 décembre, réponses aux 3 questions) :
1. **Ce jeu remplace « L'atelier du quartier »** : le quartier est mis en pause (code et documents gardés, pas effacés ; son moteur et ses tests pourront être repris si l'étape 3 le justifie).
2. **Le joueur joue seul, 10 à 15 minutes par partie.**
3. **Hors ligne, rien ne quitte l'appareil, gratuit** (comme tout le dépôt).

Questions encore ouvertes : aucune pour l'étape 1. Reste : l'accord de l'adulte sur cette partie.

## 1. Le joueur et le besoin            (lu : joueur.md, apprendre.md section 1)
- **Qui joue, qui choisit** : l'adulte (AESH) choisit ; jouent des enfants **et** des adultes, sans aucune connaissance des angles (demande du 12 décembre). **Seul**, sans adulte à côté (décision 2) : le jeu doit tout expliquer lui-même, sans personne pour débloquer. L'élève de 5e peu motivé du quartier (jeux vidéo, sport) reste un des joueurs possibles (hypothèse).
- **Pour qui** : débutants complets. Hypothèse : beaucoup de joueurs **fragiles** (élèves en difficulté, dys, TDAH ; adultes qui « n'ont jamais été bons en maths »). → Les 2 règles de `joueur.md` s'appliquent partout : aucune étape ne manque ; rien ne fait penser qu'on est nul. Ce sont aussi les 2 points de `CLAUDE.md`.
  - Ce qui fait décrocher (à confirmer) : lire beaucoup, un mot inconnu pas expliqué, un échec qui juge, la même question en boucle.
  - Un public large (de 10 ans à adulte) : l'univers ne doit pas faire « bébé » pour un adulte ni « scolaire » pour un enfant. À trancher à l'étape 3.
- **Joueur fragile** : oui (hypothèse, à confirmer).
- **Où et comment** : seul, parties de **10 à 15 minutes** (une partie a une fin ; on reprend où on en était). Téléphone, tablette, PC ; doigt, souris, clavier ; chez soi ou au collège.
- **Le but** : apprendre. Savoir faire **seul**, à la fin : sur une figure, **repérer** un couple d'angles, **calculer** l'angle cherché et **justifier** en 3 lignes, comme au contrôle.
- **La notion** (tirée des 3 PDF de l'adulte, 12 décembre ; les PDF restent hors du dépôt, il est public) :
  - **Étage 0, les bases** : un angle = une **ouverture** (un sommet, 2 côtés qui sont des demi-droites) ; le nommer avec 3 lettres, le sommet au milieu (^FAT^ ou ^TAF^) ; les familles : nul (0°), aigu (moins de 90°), droit (90°, petit carré), obtus (plus de 90°), plat (180° : les 3 points sont alignés).
  - **Étage 1, deux angles au même sommet** : complémentaires (somme 90°), supplémentaires (somme 180°), adjacents (même sommet, un côté commun, de part et d'autre de ce côté ; contre-exemples du cours : 2 angles qui se chevauchent), opposés par le sommet (côtés dans le prolongement ; même mesure), bissectrice (une droite qui coupe l'angle en 2 angles adjacents de même mesure : la moitié).
  - **Étage 2, deux droites et une sécante** : correspondants (même côté de la sécante, l'un entre les droites, l'autre non), alternes-internes (de part et d'autre de la sécante, tous les deux entre les droites).
  - **Étage 3, angles et parallèles** : droites parallèles → correspondants et alternes-internes de même mesure ; dans l'autre sens, même mesure → droites parallèles ; mesures différentes → pas parallèles (« … mais ^RAO^ ≠ ^ARI^ »).
  - **Étage 4, calculer et justifier** : la rédaction du prof (« On sait que … / … sont supplémentaires / Donc ^DBF^ = 180° − 60° = 120° ») ; des angles collés qui s'additionnent (^CBI^ = ^IBG^ + ^GBR^ + ^CBR^) ; prouver que 3 points sont alignés (somme = 180°) ou ne le sont pas (179°) ; enchaîner 2 relations (exercices 40, 52, 67, 71 : supplémentaires puis alternes-internes ou correspondants).
  - **Le PDF « couples, mémorisation »** : 16 figures, 2 angles coloriés, on dit leur couple. Il y a des pièges : 2 angles au même carrefour de 3 droites qui ne sont **ni** adjacents **ni** opposés ; 2 angles à 2 carrefours qui ne sont ni correspondants ni alternes-internes.
  - Mots et notations de la classe : (d), (d'), (∆), sécante, ^ABC^ (chapeau sur 3 lettres), « On sait que », « Donc », ∈, //, ≠.
  - **Déjà su / pas encore vu** : rien (départ à zéro). Le calcul (180 − 51, 90 − 49) n'est pas le sujet : le jeu doit l'aider sans en faire un 2e effort (`apprendre.md` section 3 : « une seule chose difficile à la fois »).
  - **Erreurs fréquentes** (à confirmer par l'adulte ; tirées de l'audit de l'appli, `source/audit-angles.md`) : confondre complémentaires (90) et supplémentaires (180) ; croire le dessin (« elles ont l'air parallèles », mesurer au lieu de calculer) ; dire « alternes-internes donc égaux » sans parallèles ; croire qu'un angle aux côtés plus longs est plus grand ; mettre une autre lettre que le sommet au milieu ; appeler « adjacents » 2 angles qui se chevauchent.
  - Où en sont les joueurs : nulle part (départ à zéro).
- **Ce qu'il doit ressentir** (proposition, à affiner à l'étape 3) : **capable** (« je vois ce que les autres ne voient pas sur la figure »), un peu détective (repérer, prouver) ; moteurs de Yu-kai Chou pressentis : accomplissement (je sais faire de plus en plus), créativité (plusieurs chemins justes). Refusés d'avance pour un joueur fragile : la peur de perdre, la rareté, le hasard payant.
- **Ce qu'il rêve d'être ou de faire** : à confirmer (public large, pas un joueur précis).
- **Hors ligne** : oui (demandé le 12 décembre).
- **Vie privée** : rien ne quitte l'appareil (demandé le 12 décembre). Progression en local seulement.
- **Budget** : gratuit (demandé le 12 décembre).
- **Accord de la personne** : réponses données le 12 décembre ; accord sur l'ensemble de la partie 1 demandé.

## 2. Ça existe déjà ?
(étape suivante, pas commencée)
