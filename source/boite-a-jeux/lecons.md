# Carnet des leçons

Va avec `SKILL.md` (même dossier). Lu à l'étape 6. Commencé le 12 décembre 2026.

## Comment s'en servir
- **Ne lis que les familles qui touchent ton jeu** (un jeu sans photo saute « Photo et appareil »).
- Ici, **seulement des erreurs déjà faites** dans ces projets (appli des angles, jeux des angles), qui :
  1. ne sont pas déjà dans les listes d'experts (`verifier.md`, couche 1) ;
  2. peuvent revenir dans un autre jeu.
- Chaque leçon : **la situation** (en gras), **le piège**, **la parade**, **le test** qui l'attrape.
- « Vu » = constaté sur un vrai appareil ou dans un vrai test de ces projets, pas une règle générale prouvée. Une leçon peut vieillir (navigateurs, polices) : la retester si elle date de plus de 12 mois.
- **Ajouter une leçon** : `ajouter.md`.
- Le cas réel de chaque leçon : https://raw.githubusercontent.com/jooxlaur-jooxlaur/atelier-angles/main/CLAUDE.md (appli) et https://raw.githubusercontent.com/jooxlaur-jooxlaur/atelier-angles/main/source/jeu/CLAUDE.md (jeux).

---

## 1. Toucher (doigt, stylet, souris)

**Un bouton apparaît sous le doigt qui vient de toucher.** (10 décembre 2026)
- Piège : le même toucher le déclenche aussitôt (« clic fantôme ») : une lettre change toute seule, un essai se ferme.
- Parade : il ignore les clics pendant 400 à 600 ms, seulement s'il est arrivé juste après un toucher.
- Test : toucher, puis re-toucher au même endroit avant 400 ms : rien ne se passe.

**L'enfant tient la tablette, un pouce posé sur l'écran.** (10 décembre 2026)
- Piège : le jeu compte 2 doigts à chaque toucher : plus rien ne marche (« ça ne fonctionne plus »). Le moteur graphique, lui aussi, croit à un pincement.
- Parade : suivre chaque doigt par son numéro (`pointerId`) ; un doigt immobile depuis 0,6 s ne compte pas ; le dire aussi au moteur.
- Test : simuler de vrais doigts (Playwright + `Input.dispatchTouchEvent`), un pouce posé, puis jouer normalement.

**Un objet bouge dès qu'on le frôle.** (8 décembre 2026)
- Piège : le doigt qui voulait déplacer la vue déplace un objet : geste raté, joueur qui se sent maladroit.
- Parade : toucher pour choisir, puis glisser ; les autres objets restent fixes. (Ou un réglage : la personne a choisi d'en faire un réglage.)
- Test : glisser sur un objet pas choisi : la vue bouge, pas l'objet.

**Doigt et souris n'ont pas la même précision.** (9 et 10 décembre 2026)
- Piège : un seuil réglé à la souris rate au doigt (2 traits l'un sur l'autre, un point posé à côté).
- Parade : seuils en millimètres, selon `pointerType` (au doigt, environ 4 mm = 24 px ; à la souris, moins).
- Test : le même geste au doigt et à la souris, à 320 et 1024 px.

**Le jeu recadre la vue tout seul.** (10 décembre 2026)
- Piège : il recadre **entre 2 touchers** d'un même geste : le 2e toucher tombe à côté.
- Parade : recadrer seulement au repos (aucun outil en cours, 0,9 s après le dernier toucher).
- Test : faire un geste en 2 touchers pendant que l'écran change de taille.

## 2. Textes et consignes

**Une consigne parle d'un objet loin d'elle.** (9 décembre 2026 : « Tire la barre : mais quelle barre ??? »)
- Piège : le joueur ne sait pas de quoi on parle.
- Parade : la consigne est une bulle **collée** à ce qu'elle fait toucher ; un doigt dessiné montre le geste.
- Test : mesurer la distance bulle ↔ objet dans le test.

**Un bouton pas encore branché ne fait rien.**
- Piège : le joueur (et l'adulte) croit qu'il « ne sait pas s'en servir ».
- Parade : au toucher, il dit qu'il marchera plus tard.
- Test : toucher chaque bouton : chacun fait quelque chose ou le dit.

**Des textes se chevauchent (lettres, nombres, étiquettes).** (7 et 8 décembre 2026)
- Piège : « 0 chevauchement » dans le test, mais une figure illisible quand même.
- Parade : un placement qui essaie plusieurs places, les plus difficiles d'abord (méthode des cartographes : Christensen, Marks et Shieber, 1995) ; sinon cacher, jamais empiler.
- Test : lire les vraies boîtes dessinées sur des centaines de cas tirés au hasard, **et regarder les captures**.

**Un signe s'affiche sur l'ordinateur, pas sur le téléphone.** (9 décembre 2026 : ↶ ↷ sur iPhone)
- Piège : la police choisie n'a pas ce signe ; sur l'iPhone, rien ne le remplaçait.
- Parade : des mots (« Annuler ») ou des icônes dessinées ; pas d'emoji ni de signe rare dans un texte.
- Test : lister les caractères des textes et vérifier qu'ils sont dans la police embarquée.

**Un joueur fragile lit un jugement là où il n'y a pas de mot dur.**
- Piège : étoiles vides, « 0/9 », rouge, « raté », croix barrée : il lâche.
- Parade : dire ce qui est réussi et ce qui aide ; couleur jamais seule (forme + mot) ; orange en pointillés pour « pas encore ».
- Test : une liste de mots et de couleurs interdits, cherchée dans tout le texte du jeu.

**Le navigateur traduit la page (joueur qui ne parle pas la langue).**
- Piège : la traduction abîme les notations (« (d) », « 35° », noms de points) ; la voix garde la 1re langue.
- Parade : `translate="no"` sur les notations ; la voix suit la langue de la page ; phrases simples, sans expression.
- Test : un faux traducteur dans le test (comme Google : `<font>` autour de chaque texte).

## 3. Stockage et reprise

**On enregistre au démarrage, avant d'avoir relu la sauvegarde.** (10 décembre 2026)
- Piège : une page rechargée juste après un geste écrase la vraie sauvegarde par une vide.
- Parade : ne rien écrire tant que le chargement n'est pas fini.
- Test : faire un geste, recharger tout de suite, vérifier que tout est là.

**La tablette se met en veille.** (10 décembre 2026)
- Piège : elle recharge la page : la partie en cours est perdue.
- Parade : garder l'étape à chaque pas ; au retour, « Reprendre à l'étape N » seulement si c'est la même partie et qu'elle est récente.
- Test : recharger au milieu d'une partie.

**Les tests ouvrent le jeu en `file://`.**
- Piège : Chromium perd parfois le stockage au rechargement : faux échecs.
- Parade : servir le jeu en `http://localhost` pour les tests.
- Test : (c'est la parade des tests eux-mêmes).

## 4. Hors ligne et mises à jour

**Le service worker (ce qui garde le jeu hors ligne) voit tout le site.** (9 décembre 2026)
- Piège : il resservait pour toujours la 1re version d'une autre page.
- Parade : il ne sert depuis sa réserve **que sa propre liste de fichiers** ; le reste va au réseau.
- Test : changer une page hors de la liste, recharger : la nouvelle version arrive.

**On refait le jeu sans refaire la version hors ligne.**
- Piège : les tablettes gardent l'ancien jeu.
- Parade : un seul script qui construit puis publie ; un numéro de version dans le service worker.
- Test : après publication, couper le réseau et rouvrir : c'est la nouvelle version.

**Deux jeux installables sur le même site.** (7 décembre 2026)
- Piège : le territoire (`scope`) du 1er englobe le 2e : « déjà installée ». Changer l'identifiant plus tard = 2 icônes chez les gens.
- Parade : territoire étroit ; identifiant (`id`) choisi une fois, jamais changé.
- Test : installer les 2 sur le même appareil, les rouvrir hors ligne.

## 5. Photo et appareil

**Bouton « Photo » sur Android récent.** (8 décembre 2026, tablette de la personne)
- Piège : seule la galerie s'ouvre, pas l'appareil photo.
- Parade : 2 boutons : « Prendre la photo » (`capture="environment"`) et « Photo déjà prise » (sans).
- Test : lire l'attribut `capture` du champ ouvert par chaque bouton.

**Ranger une photo sur iPhone.** (9 décembre 2026, iPhone XR)
- Piège : Safari refuse souvent d'enregistrer un Blob dans IndexedDB ; `toBlob` peut rendre `null`.
- Parade : ranger des octets (`ArrayBuffer`) avec leur type, réessayer une fois ; sinon `toDataURL`. Jamais la photo dans le stockage local ni dans le dépôt.
- Test : faire refuser tout Blob par IndexedDB dans le test : la photo doit revenir après rechargement.

**Le clavier du téléphone s'ouvre pour taper un nombre.**
- Piège : il cache la moitié de l'écran, souvent ce qu'il faut regarder ; pas de signe moins sur le clavier chiffré.
- Parade : un petit clavier dans le jeu (chiffres, ⌫, les signes utiles).
- Test : capture à 320 et 414 px pendant la saisie : l'objet reste visible.

## 6. Affichage et moteur

**On cache un cadre avec `display:none`.**
- Piège : le moteur graphique dedans mesure une taille 0 et se dessine mal au retour.
- Parade : `visibility:hidden`.
- Test : cacher, montrer, vérifier la taille du dessin.

**On cache un élément avec l'attribut `hidden`.** (10 décembre 2026)
- Piège : une règle CSS (`display:flex`) passe devant : il reste visible, et le test qui lit l'attribut dit « caché ».
- Parade : `[hidden]{display:none!important}`.
- Test : vérifier **ce qui se voit** (boîte non vide), jamais seulement l'attribut.

**Une bibliothèque change le style de son cadre.**
- Piège : JSXGraph met `position:relative` : la figure ne rétrécit plus.
- Parade : relire le style calculé ; forcer le sien (`!important`) là où il le faut.
- Test : changer la taille de l'écran : le dessin suit.

## 7. Tests

**Un test qui ne rate jamais.**
- Piège : il passe même avec le bug.
- Parade : remettre le bug une fois : le test doit échouer.
- Test : (c'est le test du test).

**Les tests passent, le jeu est mauvais.** (8 décembre 2026)
- Piège : « tout va bien » alors que c'est illisible ou ennuyeux.
- Parade : regarder les captures (320, 414, couché, 1024) avec la grille du joueur ; puis un humain joue (couches 4 et 5 de `verifier.md`).
- Test : une capture par écran, regardée et décrite par écrit.

**Les tests cliquent à la souris.**
- Piège : clic fantôme, pouce posé, pincement : invisibles.
- Parade : simuler de vrais doigts, plusieurs tailles d'écran, téléphone couché.
- Test : (c'est la parade).

**Un chiffre dans un compte rendu.** (porte 5 du jeu : « 21 cases » au lieu de 19)
- Piège : compté de tête, faux.
- Parade : tout chiffre se compte par un outil.
- Test : relancer l'outil avant d'envoyer.

## 8. Conception (ennui, apprentissage)

Liste complète : les 22 pièges de https://raw.githubusercontent.com/jooxlaur-jooxlaur/atelier-angles/main/source/jeu/methode.md (section 2, avec la question qui attrape chacun). Les plus fréquents ici :

**La même scène et les mêmes actions, tout le jeu.** (Angleshot, 10 et 11 décembre 2026 : « grave répétitif »)
- Piège : le « waw » des 2 premières fois s'use ; ensuite, plus de raison de jouer ni de revenir.
- Parade : une boucle longue (ce qui change d'une partie à l'autre) ; ce qui reste = ce qu'on apprend, tout le reste varie (Marton, théorie de la variation).
- Test : jouer 15 minutes ; noter quand l'envie baisse (grille « Envie »).

**On peut réussir sans comprendre.**
- Piège : 2 choix (une chance sur 2), viser à l'œil, recopier, le décor qui donne la réponse.
- Parade : la réussite demande la notion ; plusieurs façons justes, aucune au hasard.
- Test : jouer en tapant au hasard : on ne doit pas gagner.

**Le savoir en enrobage.**
- Piège : la question coupe le jeu (« le brocoli trempé dans le chocolat », Bruckman, 1999).
- Parade : la notion est le geste du jeu lui-même (intégration intrinsèque : Habgood et Ainsworth, 2011).
- Test : enlever la notion : reste-t-il un jeu ? (si oui, elle est en enrobage).

**Expliquer avant de laisser toucher ; murs de texte.**
- Piège : personne ne lit ; le joueur s'ennuie avant d'avoir joué.
- Parade : il touche d'abord ; une bulle courte au bon moment.
- Test : est-ce que ça marche si personne ne lit ?

**Chercher « une meilleure phrase » quand le jeu manque d'âme.** (11 décembre 2026)
- Piège : ajouter des répliques ne change rien.
- Parade : l'âme vient de la situation (qui a besoin du joueur, et pourquoi).
- Test : raconter la scène sans aucune réplique : donne-t-elle envie ?

## 9. Échanges avec la personne

**Ses mots pris au pied de la lettre.** (« dézoomer »)
- Piège : on construit autre chose que ce qu'elle voulait.
- Parade : reformuler avec un exemple concret, attendre son oui.
- Test : sa réponse à la reformulation est écrite dans `jeu.md`.

**Ses goûts pris au pied de la lettre.** (les rebonds)
- Piège : on copie **à quoi** il joue, pas **pourquoi** il y joue.
- Parade : demander ce qu'il aime dans ce jeu-là.
- Test : chaque goût noté a son « pourquoi ».

**Elle dit « ça ne marche plus ».** (10 décembre 2026 : c'était le pouce posé)
- Piège : corriger le symptôme.
- Parade : demander une vidéo ou une capture, chercher la cause, la refaire dans un test.
- Test : le test échoue avant la correction, passe après.

**Une décision change.**
- Piège : 2 plans qui se contredisent ; une autre IA suit l'ancien.
- Parade : écrire la décision partout, barrer l'ancien texte ; un seul fichier commande (`jeu.md`).
- Test : chercher l'ancien mot dans tous les fichiers.

**Une interprétation écrite comme si elle l'avait dit.** (écrit « sans âme » ; ses mots : « pas l'âme d'un jeu »)
- Piège : elle ne s'y reconnaît pas, la confiance baisse.
- Parade : ses mots entre guillemets, exacts ; « mon interprétation : » devant le reste.
- Test : relire chaque citation contre ses messages.
