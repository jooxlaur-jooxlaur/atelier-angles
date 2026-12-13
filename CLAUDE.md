# Atelier des angles (5e) et ses projets

Dépôt public (GitHub Pages publie tout) de l'utilisateur, AESH en collège. 3 projets :
- **L'appli des angles** : expliquer le chapitre des angles de 5e, utilisée par des AESH avec un élève (figures à manipuler, pas à pas, « Préparer le contrôle », fiche mémo, Tableau pour l'exercice du livre).
- **L'appli des fractions** : à part, à `…/atelier-angles/fractions/`, sans lien depuis les angles.
- **Le jeu des angles « 180 »** : `source/jeu/`, à part des applis.

> Ce fichier est relu à **chaque** session : il reste court (allégé le 13 décembre 2026, de 131 Ko à 7 Ko). Le détail est dans les fichiers ci-dessous, à lire **seulement** quand on touche à ce dont ils parlent. Ajouter une règle d'appli = dans ces fichiers, jamais ici.

## Lire selon ce que tu touches

| Tu touches à… | Lis d'abord |
|---|---|
| l'appli des angles (`source/atelier-angles.html`), le Tableau (`source/proto/`), la maquette, la Trousse (`source/commun/`) | **`source/regles-angles.md`** (toutes les règles, tests, publier ; chercher la section utile) ; avancement : `source/audit-angles.md` section 4 |
| l'ordre des chantiers de l'appli | `source/diagnostic.md` (fait foi sur l'ordre), `source/plan-produit.md`, `source/tableau-v2.md` |
| l'appli des fractions | **`source/fractions/regles-fractions.md`** + `source/fractions/audit-fractions.md` section 0 |
| le jeu des angles | **`source/jeu/CLAUDE.md`**, puis `source/jeu/pour-tous/squelette.md` (section 0 « REPRENDRE ICI ») |
| un **nouveau** jeu, quel qu'il soit | la Boîte à jeux : https://raw.githubusercontent.com/jooxlaur-jooxlaur/boite-a-jeux/main/SKILL.md (dépôt `jooxlaur-jooxlaur/boite-a-jeux` ; on la modifie là-bas). Sa section 0 : les 9 erreurs qui ont coûté des semaines |
| la Pâtisserie des angles (idée en pause) | `source/patisserie/REPRISE.md` |

Liens à ne pas casser : la Boîte à jeux renvoie vers `CLAUDE.md`, `source/regles-angles.md`, `source/jeu/CLAUDE.md`, `source/jeu/methode.md`, `source/jeu/fiches/porte-2.md`. Un fichier déplacé = ses liens mis à jour là-bas.

## Les 2 points à garder absolument (l'utilisateur, 9 décembre : « de tête »)
1. **Il ne manque aucune étape dans un pas à pas** : une brique qui manque, c'est un élève qui ne comprend plus et qui lâche. Chaque étape répond d'avance au « mais pourquoi ? » de l'élève.
2. **Jamais se sentir nul ni incompétent**, ni devant les explications, ni devant l'appli elle-même (l'adulte aussi : rien qui laisse croire qu'on « ne sait pas s'en servir »). Pas de note en étoiles vides, pas de score qui juge.

Les fichiers MD (celui-ci compris) ne sont pas des lois : je peux les contredire, en disant pourquoi. Ces 2 points, eux, ne se discutent pas.

## Règle n° 1 (les 2 applis, et le jeu) : jamais nul, jamais perdu
- Jamais une notion pas encore vue sans l'expliquer sur place.
- Jamais « faux » tout seul : le pourquoi (lié à la réponse donnée), puis quoi faire. Aides graduées : piste → « Presque… » → « Ce n'est pas grave » + la réponse.
- Une autre façon juste est acceptée (« ✓ Ça marche aussi »).
- Jamais bloqué : ce qui manque + un bouton qui répare ; « Je ne l'ai pas encore appris » n'est pas un échec.
- Un seul chemin clair à l'écran.
- Erreur = orange ou pointillés, jamais rouge ; la réponse juste = forme + mot, jamais la couleur seule. Pas d'étoiles vides, pas d'emoji ajouté (icônes dessinées), une seule police (Lexend).
- Le détail et les tests qui le vérifient : `source/regles-angles.md` (« Règle n° 1 »).

## Comment je travaille (tous les projets)
- **Carte blanche** (8, 9 et 13 décembre 2026) : « carte blanche dans tous les projets, tout ce que tu fais. Tu as même carte blanche pour ne pas aller dans mon sens. » Je décide et j'avance ; une question seulement si l'utilisateur seul a la réponse (son manuel, sa séance, ses goûts). Je peux changer ce qui a été validé, en disant pourquoi.
- **Prise de recul avant chaque étape** (règle de l'utilisateur, 9 décembre) : cette étape sert-elle le but ? regarder l'existant à froid (captures **regardées**, mesures) ; voir comment les bons outils font (sources) ; écrire les chemins (bouger, annuler, se tromper, recharger, changer d'appareil) ; juger avec **utile, utilisable, fiable, acceptée** ; se relire (exagération, chiffre pas mesuré, citation inventée).
- **Je vérifie sans qu'on me le demande** (13 décembre : l'utilisateur répétait « vérifie erreurs, oublis, incohérences » à chaque message). Après chaque morceau : tests, captures regardées à 320 et 414 px, regard d'élève dys / TDAH, relecture de ce qui a changé. Chaque compte rendu a sa ligne « **Vérifié : … · Trouvé : … · Reste : …** ». Les tests qui passent ne prouvent pas que c'est bien : je dis au moins ce qui ne va pas encore. Avant de dire « fini », **je fais moi-même une 2e passe** (relire, regarder, jouer) ; si elle trouve, une 3e : l'utilisateur redemandait « vérifie » parce que « à chaque fois tu trouvais des erreurs à corriger ».
- **Un retour de l'utilisateur = chercher la cause** (le squelette est-il faux ?) avant de retoucher.
- **Universel** : tablette Android, iPad, tablettes inconnues, PC ; tout marche hors ligne.
- **Compte rendu** : en français, tutoiement, phrases courtes, listes, un exemple concret de ce que l'élève voit. Vérification demandée : synthèse courte (ce qui était faux, corrigé, reste).
- **Mémoire du projet** : les fichiers d'avancement (`audit-angles.md`, `audit-fractions.md`, `squelette.md` du jeu) sont tenus à jour à chaque étape, pour qu'un autre compte reprenne exactement là.

## Sécurité (ne se discute pas)
- **Rien de l'élève ni du prof dans le dépôt** (il est public) : aucune donnée d'élève (prénom ou initiales seulement, en local), aucun document du prof (cours, corrections, manuel : l'utilisateur les renvoie dans la conversation si besoin).
- Aucune donnée d'élève ne quitte l'appareil.
- Fichiers générés (racine : `index.html`, `sw.js`, `manifest.webmanifest`, icônes, PDF, `fractions/`, `jeu/`, `proto/`, `maquette/`) : jamais modifiés à la main.
- Pas de nouvel artifact claude.ai sans accord. Celui des angles : https://claude.ai/artifact/BnXbfbiffG1fWMC371cFCg (republier avec 3 fichiers, détail dans `regles-angles.md`).
- Higgsfield coûte des crédits de l'utilisateur : demander avant.
- **Sur le PC de l'utilisateur** (Claude Code en local) : carte blanche **dans le dossier du projet** (ce dépôt, `boite-a-jeux`) ; hors de ce dossier, rien de supprimé, déplacé ni écrasé sans demander. Ce qui compte est sur GitHub : le PC n'est qu'une copie.

## Publier et pousser
- Angles : `bash source/publier.sh` ; fractions : `bash source/fractions/publier.sh` ; jeu : `bash source/jeu/publier.sh`. Tests : voir le fichier de règles du projet. Playwright est installé globalement : `NODE_PATH=$(npm root -g) node tests/….js`.
- `publier.sh` télécharge les polices (`fonts.googleapis.com`, `fonts.gstatic.com`).
- Commit sur la branche de la session, puis push sur `main` (accord déjà donné) : GitHub Pages publie en 1 à 2 minutes.
