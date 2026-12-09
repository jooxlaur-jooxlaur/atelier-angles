# Diagnostic à froid et cible — 9 décembre 2026

Demande de l'utilisateur : « Prends énormément de recul. Ne pars pas du principe que l'appli actuelle est 100 % fonctionnelle. Réfléchis à comment la rendre 100 % fonctionnelle. »
Ce fichier : (1) le top 1 vérifié, (2) ce que veut dire « fonctionnel », (3) ce que j'ai vu en regardant l'appli comme si je ne l'avais jamais faite, (4) la cible, (5) l'ordre. Il complète `plan-produit.md` (section 0) et le remplace là où ils divergent.

---

## 1. Le top 1, vérifié

**Top 1 (validé par l'utilisateur le 9 décembre)** : devant n'importe quel exercice d'angles du livre, l'élève arrive à la réponse **justifiée**, en **comprenant**, sans décrocher ; réussite = un jour, il le fait **seul**.

Vérifié contre 4 sources :
- **Le plan** (`plan-produit.md`, section 1) : « Réussite = l'élève trouve et justifie seul. » ✔
- **Le métier d'AESH** (Eduscol, fiches académiques) : l'AESH aide l'élève **sans faire à sa place** ; elle n'intervient que sur ce qu'il ne peut pas faire seul ; le but est son autonomie. ✔ L'appli doit donc être l'outil de l'AESH pour **aider sans faire à la place**.
- **Le programme de 5e 2026** : « savoir démontrer » ; « la mesure n'est plus une preuve ». ✔ Le top 1 dit « justifiée », pas seulement « trouvée ».
- **La recherche sur les tuteurs** (VanLehn 2011) : un tuteur qui aide **à chaque étape** fait presque aussi bien qu'un prof particulier. Un tuteur qui vérifie seulement la réponse finale fait 2 fois moins bien. ✔ Le guide « étape par étape » est le bon choix.

**Une précision que la vérification ajoute** : le mot « **seul** ». La recherche sur les exemples résolus (Renkl et Atkinson) montre comment on y arrive : on **retire l'aide petit à petit**. D'abord l'exemple complet, puis l'exemple avec un trou, puis deux trous, puis l'élève fait tout. C'est l'**estompage** (*fading*), comme les petites roues d'un vélo qu'on remonte un peu à chaque sortie. Aujourd'hui, l'appli donne **la même aide à chaque fois** : elle ne remonte jamais les petites roues. Le top 1 n'est donc pas atteignable tel quel. → C'est un manque de fond (constat D).

---

## 2. « 100 % fonctionnel » : les mots justes

Les ergonomes de l'éducation (Tricot, 2003) et la norme de qualité des logiciels (ISO 25010) disent la même chose avec 4 mots. Une appli est « fonctionnelle » si elle est :

| Mot | Ce que ça veut dire | Image | Comment on le vérifie |
|---|---|---|---|
| **Utile** | Elle fait **ce qu'il faut** pour le but : tout ce qu'il faut (*complète*), sans erreur (*juste*), et ce qui sert vraiment (*adaptée*). | Un couteau qui coupe. | Le banc d'exercices du livre : chacun va de la photo à la rédaction, sans blocage. |
| **Utilisable** | On y arrive **sans effort, sans se tromper**, même fatigué. | Un couteau qu'on prend par le manche sans réfléchir. | Test des 5 secondes, mots et boutons par écran, cibles de 44 px, gestes ratés réparables. |
| **Fiable** | Elle marche **à chaque fois, partout** : iPad, Android, PC, hors ligne, après un rechargement. | Un couteau qui ne se plie pas. | Tests automatiques + ton test de 2 minutes sur les vraies tablettes. |
| **Acceptée** | On a **confiance** et **envie** de la sortir en séance. | Le couteau qu'on prend en premier dans le tiroir. | Toi et la collègue : vous la sortez sans hésiter. |

Une appli peut être utilisable sans être utile (joli, mais ne sert pas le top 1) : c'est le piège à éviter. On vérifie **l'utile d'abord**.

---

## 3. Ce que j'ai vu (audit à froid, 414 px, captures regardées)

Méthode : chaque porte de l'accueil, suivie comme une AESH fatiguée qui n'a jamais vu l'appli. Mesures prises dans la page (boutons visibles, mots, hauteur). 🔴 empêche le top 1 · 🟠 gêne · 🟢 détail.

### A. 🔴 Le chemin du top 1 est coupé en deux
- Porte « Un exercice du livre » → **l'ancien Tableau** : une grille vide, 9 boutons d'outils, et un mode d'emploi de 6 lignes avec des flèches (« Plus… » → « Mettre au propre »…). La photo de l'exercice est cachée dans « Plus… ».
- L'ancien Tableau **a** le guide : on refait la figure à la main, on colorie les angles, « Exercice sur la figure » → pas à pas et « Rédiger ». Mais refaire la figure à la main, avec les bonnes lettres, a échoué en séance le 8 décembre.
- Le **nouveau** Tableau (photo d'abord, lettres du livre lues, mesures tenues) fait bien la 1re moitié, mais il est **hors de l'appli** (le proto, sans lien) et **n'a pas le guide**.
- Donc aucun des deux ne fait tout le chemin : l'un a la figure, l'autre a le guide. Il faut **les réunir** (le moteur du guide existe ; il ne faut pas le réécrire).

### B. 🔴 Trois endroits pour faire un exercice
- Le Tableau ; « Exercice sur la figure » (sur chaque leçon) ; « Préparer le contrôle ».
- Trois façons, trois écrans différents, pour la même chose : l'adulte ne sait pas lequel prendre. C'est le contraire de « un seul chemin clair ».

### C. 🔴 Les pages de leçon sont des boîtes à outils
- « Nature et mesure » : **21 boutons, 455 mots, 3 000 px de haut** (plus de 3 écrans de téléphone). « Parallèles » : 23 boutons, 494 mots.
- 8 boutons qui ont l'air **aussi importants** les uns que les autres : Rapporteur, Côtés courts, Construire au rapporteur, Nouveau défi, Remettre à zéro, Cacher les mesures, Exercice sur la figure, Créer mon parcours. L'œil ne sait pas où se poser.
- **La réponse est écrite avant qu'on la cherche** : « ÂOB = 50° · angle aigu », en gros, sous la figure, dès l'arrivée.
- « À retenir » fait 13 lignes (la règle du projet en dit 4).

### D. 🔴 Le pas à pas **raconte** au lieu de **faire faire**, et n'estompe jamais
- Opposés (mesuré : les 11 étapes parcourues) : **2 étapes sur 11 demandent quelque chose** à l'élève. À l'étape 3, « a et c sont face à face : ils sont opposés par le sommet », alors que 55° est écrit pour a et pour c sur la figure **et** dans les pastilles. L'élève lit une conclusion qu'il n'a pas eu à trouver.
- L'étape 5 dit « Pourquoi ? » sans case pour répondre : la réponse arrive à l'étape d'après, que l'élève ait cherché ou pas.
- La recherche sur les applis éducatives (Hirsh-Pasek, 2015) : une appli fait apprendre si l'élève est **actif dans sa tête** (il prévoit, il choisit, il vérifie), pas s'il touche « Suivant ».
- Aucune mémoire de ce que l'élève sait déjà faire : la même aide à la 1re et à la 10e fois (voir section 1, l'estompage).

### E. 🟠 Les figures disent trop
- Gros ronds bleus avec un halo sur chaque point qu'on peut bouger. Tu l'as dit le 9 décembre pour le Tableau (« les gros cercles bleus, je n'en veux pas ») ; je l'étends aux leçons (mon interprétation : même raison, ils cachent les lettres). Ils cachent les lettres et attirent l'œil plus que l'angle.
- **Ancien Tableau, capture de l'utilisateur (9 décembre, « fouillis »)**, compté sur l'image : 11 points en double rond bleu (H, E, F, C, B, D touchent leur lettre) ; **11 nombres** écrits d'un coup dans la figure + 2 « ? » + 5 pastilles à droite ; 4 arcs seulement, les autres nombres noirs sans arc (on ne sait pas à quel angle ils sont : « 137° » sous I a l'air d'être à C, « 82° » et « 72° » se disputent F) ; 3 petits traits de rappel sans explication ; le pointillé du quadrillage partout ; « 11 points · 8 traits » qui ne sert à rien ; le texte « Pour expliquer en classe » (pour l'adulte) à côté de l'élève ; ↶ ↷ si pâles qu'ils ont l'air coupés ; « Plus… » surligné comme un outil allumé ; plus de 20 choses à toucher (budget : 5). Réponse : le nouveau Tableau remplace cet écran (P2), et le guide pilote le nouveau Tableau au lieu de redessiner la figure ici (section 7, corrigée). L'ancien Tableau ne reste que sous « Pour l'adulte », le temps de la transition.
- Opposés : **8 étiquettes** sur la figure (4 mesures + 4 lettres a, b, c, d) et 4 pastilles en dessous. Pour un élève dyscalculique, c'est 12 nombres ou lettres à la fois.

### F. 🟠 Préparer le contrôle est un tableau de bord d'adulte
- **47 choses à toucher** dans la page, dont **40 de 38 px de haut** (en dessous des 44 px conseillés pour un doigt, et des 48 px du projet pour les boutons de l'élève), **3 900 px de haut**.
- 15 compétences × 2 boutons (« S'entraîner », « Leçon ») montrés à l'élève.
- Ce que l'élève a besoin de voir : **un** bouton (« La séance du jour »). Le reste est pour l'adulte.

### G. 🟠 Trois apparences différentes
- L'appli, le proto du Tableau et la maquette n'ont ni les mêmes boutons, ni les mêmes points (ronds bleus / croix), ni les mêmes couleurs de réponse. Passer de l'un à l'autre = réapprendre.

### H. 🟠 « Un outil fait tout son travail » n'est pas prouvé
- Le rapporteur mesure-t-il **chaque** angle de **chaque** figure, dans les 2 sens ? Les tests vérifient qu'il donne une mesure, pas qu'il les donne **toutes**. Même question pour la règle et l'équerre. Et le nouveau Tableau n'a encore aucun instrument.

### I. 🟢 Navigation (P1, en cours)
- L'accueil à 3 portes est propre : 6 choses à toucher, 21 mots.
- Petit défaut vu : sur « Les leçons », « ‹ Accueil » et la maison font la même chose (2 boutons pour 1 action). → Cacher la maison quand le retour mène déjà à l'accueil.
- Fractions : pas encore faite (16 onglets + 3 gros boutons d'intro = **27 choses à toucher** sur le 1er écran).

### J. 🟠 Fiabilité pas assez prouvée là où ça compte
- Tous les tests tournent sur Chrome d'ordinateur qui imite un téléphone. Jamais sur un vrai iPad ni une vraie tablette Android (le rectangle bleu de Safari nous avait échappé).
- Le code est coupé en 3 : l'appli (un fichier de 587 Ko), le proto (petits fichiers, construit à part), et le code commun recopié. Plus il y a de copies, plus une correction risque d'en oublier une.

### K. 🟢 La mémoire de l'élève peut disparaître (ajouté à la relecture ; **noms d'élèves jugés inutiles par l'utilisateur le 9 décembre au soir** : l'appli s'utilise avec l'élève, ponctuellement ; **remis à plus tard par l'utilisateur le 9 décembre** : « pas important pour l'instant ». À garder en tête : **une même tablette sert à plusieurs élèves, pas en même temps** ; tout ce qui retient l'élève (estompage, erreurs) se range donc **par élève**, et l'élève du moment se choisit en 1 toucher)
- Tout est gardé sur l'appareil (c'est voulu : vie privée). Mais **Safari (iPad, iPhone) efface ce que garde un site après 7 jours sans visite**, sauf si l'appli est **installée sur l'écran d'accueil** (elle a alors son propre compteur).
- Et au collège, les iPads sont **partagés** : l'élève n'a pas toujours le même.
- Aujourd'hui ça coûte peu (des réglages, des figures). Avec le guide qui retire l'aide (4.2), la mémoire de l'élève **devient le cœur** : la perdre = repartir de zéro sans le savoir.
- → À traiter **avant** l'estompage : demander au navigateur de garder les données (`navigator.storage.persist`), dire à l'adulte d'installer l'appli (et vérifier qu'elle l'est), une sauvegarde par élève en un fichier ou un code court, et le dire honnêtement à l'écran (« gardé sur cette tablette »). Tester sur un vrai iPad.

### L. 🟠 Les exercices sans figure (ajouté à la relecture)
- Le top 1 dit « **n'importe quel** exercice du livre ». Beaucoup d'exercices n'ont **pas de figure** (« ^AOB^ = 37°, calcule son complémentaire »). Le diagnostic les avait oubliés : c'est E3 bis du plan. → Juste après P2.

### M. 🟠 Le poids (ajouté à la relecture)
- L'appli fait 587 Ko ; le nouveau Tableau, 1,1 Mo (le moteur de figures). Ensemble, l'ouverture sur une vieille tablette peut ralentir. → Mesurer le temps d'ouverture avant et après P2 (tablette lente simulée) ; charger le Tableau seulement quand on ouvre sa porte.

### Fractions
Même structure, donc probablement les mêmes constats (C, D, F, G). À refaire avec la même méthode avant d'y toucher. La « brique » demandée (« pourquoi 4 devient 100 ? ») **existe** dans le pas à pas « Fraction ⇄ décimal » ; ce qui n'existe pas, c'est un **test** qui garantit qu'aucune brique ne manque nulle part (P2 de la carte).

---

## 4. La cible : ce que l'appli devient

Une image : aujourd'hui, l'appli est **une grande boîte à outils** ; tout y est, mais il faut savoir quoi prendre. La cible est **un GPS** : on dit d'où on part (l'exercice), il montre une seule route, et il parle moins quand on connaît le chemin.

### 4.1 Trois portes, trois fils (pas de cul-de-sac)
1. **« Un exercice du livre »** → le **Tableau unique** (le proto, à l'apparence de l'appli) : 📷 photo → figure avec les lettres du livre → On sait / On cherche → **le guide** → rédiger comme le prof → garder. **Le seul endroit où l'on fait un exercice.**
2. **« Une leçon à revoir »** → une leçon = **un fil court** :
   - *Découvrir* : le pas à pas, où l'élève **prévoit avant de voir** (« Bouge F. Que va faire l'angle c ? ») ; les mesures sont cachées tant qu'il cherche ;
   - *Essayer* : un exercice sur la figure, **dans le même guide** que le Tableau (pas un 2e moteur à l'écran) ;
   - *À retenir* : 4 lignes ;
   - le reste (rapporteur, défis, construire, créer un parcours) sous **« Explorer la figure »**, replié.
3. **« Un contrôle qui arrive »** → **un** gros bouton « La séance du jour » (l'appli choisit). Le tableau des 15 compétences, les élèves, le bilan : sous « Pour l'adulte ».

### 4.2 Le guide qui retire les petites roues (estompage)
- Pour chaque règle (opposés, supplémentaires, alternes-internes…), l'appli retient **sur l'appareil** combien de fois l'élève l'a réussie **sans aide**.
- 1re rencontre : exemple complet à suivre. Puis le même raisonnement **avec un trou** (la raison à choisir). Puis 2 trous. Puis « À toi : écris la phrase ».
- Une erreur ? L'aide revient d'un cran (jamais « tu as perdu tes points »).
- L'adulte voit le cran de chaque règle (« Opposés : seul · Alternes-internes : avec un trou »). C'est **la mesure du top 1** : le mot « seul » devient visible.

### 4.3 Une seule apparence (le visuel de la maquette, validé)
- Points en **croix**, zone de toucher grande mais invisible (plus de gros ronds bleus).
- Verdict en pastille (vert = juste ; « Pas encore juste » sans rouge), aide **violette entourée sur la figure** (« je sais où poser l'œil »).
- Peu de nombres à la fois ; chaque nombre de la couleur de son arc.
- Les mêmes boutons, couleurs et coins dans les leçons, le Tableau et Préparer.

### 4.4 Chaque outil fait tout son travail
- Un test « tous les angles de toutes les figures » pour le rapporteur (et l'équivalent pour la règle, l'équerre, le stylo), **avant** de les porter sur le Tableau unique.

---

## 5. L'ordre (carte des priorités recoupée)

Règle : **le chemin du top 1 d'abord**, même imparfait, puis on le rend agréable. Un seul chantier ouvert à la fois. Chaque étape finit publiée, testée, regardée avec l'œil d'un élève dys, et notée ici.

| # | Chantier | Pourquoi maintenant | Test qui tranche |
|---|---|---|---|
| **P1** ✅ fait le 9 décembre | Finir la navigation (fractions, doublon retour/maison) | Presque fait ; petit et sans risque. | Retour = page d'avant, dans les 2 applis ; test des 5 secondes. |
| **P2** | **Le chemin du top 1, de bout en bout** (accord de l'utilisateur le 9 décembre : sans attendre le test de 2 minutes) : la porte « Exercice du livre » ouvre le Tableau unique (proto dans l'appli, à son apparence) ; le guide de l'ancien Tableau y est branché (le moteur `fxModel` / `fxSolve` / `fxText` existe déjà : on le réunit, on ne le réécrit pas) ; rédiger. Puis **P2 bis** : les exercices sans figure (E3 bis, constat L). L'ancien Tableau reste accessible (« Ancien Tableau », sous « Pour l'adulte ») jusqu'à ce que le nouveau fasse tout ce qu'il faisait. | C'est le constat A : sans lui, le top 1 n'existe pas. | Les exercices du banc (24, 26 p. 205 ; 40, 52 p. 207 ; 67 p. 209…) : photo → réponse rédigée comme le prof, sans blocage, en moins de 5 minutes. |
| **P3** | **Leçons actives** : prévoir avant de voir, mesures cachées pendant la découverte, page allégée (Explorer replié), « Essayer » dans le même guide ; et **aucune brique manquante** (test des mots expliqués avant d'être employés). | Constats C et D. | Chaque étape demande quelque chose ou montre une seule chose nouvelle ; 0 brique manquante au test. |
| **P4** | **Mémoire durable** (constat K) **puis estompage** (4.2) + Préparer allégé (un bouton pour l'élève). | Le mot « seul » du top 1 ; constats F et K. | Un élève simulé qui réussit voit l'aide baisser ; qui se trompe la voit revenir. |
| **P5** | **Outils complets** et portés sur le Tableau unique. | Constat H. | Rapporteur : 100 % des angles de toutes les figures. |
| **P6** | **Une seule apparence** + chasse aux malfaçons (flèches, textes coupés, cibles < 44 px) sur tous les écrans. | Constats E et G. | Détecteur automatique : 0 malfaçon ; captures 320 / 414 / tablette. |

**Fractions** : chaque chantier qui vaut pour les 2 applis (navigation, leçons actives, estompage, apparence) est fait aussi dans les fractions, juste après les angles.

**Ce qui change par rapport au plan d'avant** (accepté par l'utilisateur le 9 décembre) : le Tableau unique (E6) passe de « après ton test de 2 minutes » à **P2**, parce que la porte « Exercice du livre » mène aujourd'hui à l'outil qui a échoué en séance le 8 décembre. L'ancien Tableau reste là, à côté, donc on ne perd rien.

---

## 6. Relecture du diagnostic (mes erreurs, corrigées)
- **Exagération** : j'avais écrit « le guide sur l'exercice du livre n'existe nulle part ». Faux : l'ancien Tableau l'a (« Exercice sur la figure »). Le vrai problème : la figure et le guide sont dans 2 outils différents (constat A corrigé). Conséquence : P2 réunit, il ne réécrit pas.
- **Chiffre pas mesuré** : « 55° écrit 3 fois » venait d'un coup d'œil. Remplacé par une mesure (2 étapes sur 11 demandent quelque chose).
- **Chiffre approximatif** : « 40 cibles de moins de 40 px » comptait aussi la barre du haut. Remesuré dans la page seule : 40 sur 47, à 38 px.
- **Interprétation présentée comme une citation** : les ronds bleus (constat E), maintenant dite comme mon interprétation.
- **Oublis** : la mémoire effacée par Safari et les iPads partagés (K, grave pour l'estompage), les exercices sans figure (L), le poids (M).
- **Limite de l'audit** : j'ai regardé Nature, Opposés, Parallèles, le Tableau et Préparer en entier ; pas encore chaque leçon une à une, ni les fractions. Les constats C, D et F sont donc à confirmer leçon par leçon au début de P3.

## 7. P2 : le recul avant de construire (9 décembre)

**Le constat qui décide** : le guide (pas à pas, aides graduées, « Rédiger ») ne lit la figure que par **une petite porte** : `m.geom()` = les points, les traits, les angles droits codés, les parallèles, les triangles. Il se moque de qui a dessiné la figure. Le nouveau Tableau sait tout ça (et mieux : les lettres du livre, les mesures du livre tenues). Donc **on n'écrit pas un 2e guide** : on fait parler le nouveau Tableau par cette porte.

**Les 3 façons de réunir, et le choix**
| Façon | Pour | Contre | |
|---|---|---|---|
| a. Le nouveau Tableau reste une page à part, la porte 1 l'ouvre | Rapide | Pas de guide (il vit dans l'appli) ; 2 barres du haut différentes ; le retour sort de l'appli | non |
| b. Recopier le guide dans le nouveau Tableau | Page autonome | 2 guides à tenir justes (le contraire de « réunir ») | non |
| c. **Le nouveau Tableau devient la page « Tableau » de l'appli**, chargé seulement quand on ouvre la porte (le moteur de figures pèse 1 Mo : il ne ralentit pas l'ouverture de l'appli) ; il donne `m.geom()` ; le guide existant marche dessus | Un seul guide, une seule barre, un seul retour | Le Tableau doit apprendre à vivre dans un cadre (aujourd'hui il prend tout l'écran) | **oui** |

**Décision affinée après lecture du code (9 décembre, soir)** :
- Le nouveau Tableau est écrit pour **tout l'écran** (tous ses boutons sont « fixés à l'écran »). Le faire entrer dans la page de l'appli = réécrire toute sa mise en page. À la place : il s'ouvre **dans un cadre plein écran sous la barre de l'appli** (une `iframe`, même site : il garde son code, ses tests, sa photo ; chargé seulement quand on ouvre la porte ; hors ligne par le service worker, qui le garde déjà).
- ~~Le guide se fait dans le Tableau de l'appli, après `tableau.importFig`.~~ **Corrigé le 9 décembre (relecture, capture de l'utilisateur sur l'ancien Tableau : « fouillis »)** : ce choix remontrait à l'élève exactement l'ancien dessin (ronds de 60 px qui touchent les lettres, 11 mesures écrites d'un coup, nombres noirs loin de leurs arcs, petits traits de rappel, « 137° » qu'on croit à C). **Le guide pilote le nouveau Tableau** : la figure reste celle du nouveau Tableau (croix, arc et nombre de la même couleur, mesure cachée plutôt qu'illisible) ; l'appli ne garde que la logique (`fxModel`, `fxSolve`, `fxText`, rédaction) et la carte de l'étape. Elle lit la figure par une petite porte du nouveau Tableau (même origine : `iframe.contentWindow`), et lui dit quoi montrer : l'angle de l'étape colorié, les autres mesures cachées, la mesure trouvée qui apparaît. Aucun 2e dessin de la même figure.
- Ainsi rien de testé n'est réécrit : le nouveau Tableau fait la 1re moitié (photo → figure juste), le guide de l'appli fait la 2e (chercher → rédiger). Ce qui est neuf : le cadre, le bouton, la recopie (et son test).

**Les tranches** (chacune testée et publiée ; l'ancien Tableau reste sous « Pour l'adulte » jusqu'à la fin)
1. Le Tableau vit dans un cadre (`mount`), chargé à la demande, hors ligne compris ; ses outils, sa photo et ses mesures marchent comme dans le proto (tests `e1` à `e4` rejoués dans l'appli).
2. Le pont : ses points, traits, angles droits, parallèles du livre → `m.geom()` ; ses mesures du livre → angles donnés ; ses « ? » → angles à trouver. « Le guide » remplace « Exercice sur la figure ».
3. La porte « Un exercice du livre » ouvre le nouveau Tableau ; « Ancien Tableau » passe sous « Pour l'adulte ».
4. Le banc d'exercices du livre de bout en bout : photo (fausse) → figure → On sait / On cherche → guide → rédaction comme le prof.

**Les chemins écrits avant de coder**
- Mesure du livre impossible (arc en pointillés) : le guide **ne démarre pas** et dit pourquoi (« Le livre dit 50°, la figure ne peut pas : vérifie la mesure »), avec le bouton qui ouvre la mesure.
- Pas de « ? » : « Touche l'angle que cherche le livre, puis ? » (comme `fxMissing`, mais sur la figure).
- Pas assez de données pour trouver le « ? » : « Il me manque un angle en I : touche-le pour me le donner » (le guide le sait déjà).
- Bouger la figure pendant le guide : les mesures du livre sont tenues, donc les réponses restent justes ; les outils qui changent la figure (effacer, nouveau trait) sont fermés pendant le guide, « Quitter » les rouvre.
- ↶ pendant le guide : il annule dans le guide (étape d'avant), pas dans la figure.
- Recharger, changer d'onglet : la figure revient (déjà) ; le guide propose « Reprendre à l'étape N » (comme les leçons).
- Photo : jamais dans le stockage local ni le dépôt (déjà) ; même magasin qu'aujourd'hui, pour ne rien perdre.
- Les figures gardées dans l'ancien Tableau (« Mes figures ») : elles restent dans l'ancien, ouvrables, jusqu'à ce qu'on décide de les convertir.
- Version téléchargée (un seul fichier) et lien claude.ai : le moteur de figures y est rangé en texte, lu seulement à l'ouverture du Tableau.
- Vieille tablette : mesurer le temps d'ouverture de l'appli avant / après (il ne doit pas bouger) et celui du Tableau.

## 8. Ce qui « sent l'IA », et ce que je change (9 décembre, captures entourées par l'utilisateur)

**Mesuré, pas ressenti** (pages réelles, 414 px ; script de comptage dans le carnet de travail) :
- **Emojis en guise d'icônes** : 150 dans le code des angles (✓ 40, 💡 39, ✏️ 26, 📷 9, 📏 6, 👆…), 89 dans les fractions (dont ⭐ 💪). Un emoji n'a pas le même dessin sur iPad, Android et PC : c'est aussi un défaut de fiabilité.
- **Boutons à bord pointillé** : 5 par leçon, 19 dans Préparer (angles). Un pointillé veut dire « vide » ou « pas encore là » : il brouille.
- **Cadres dans des cadres** : jusqu'à 11 dans Préparer (fractions) ; des ombres sur 10 à 18 éléments par page (fractions).
- **2 polices** (Lexend + Bricolage Grotesque pour les titres) : la 2e est une police « tendance », sans rôle pour la lecture.
- **Texte minuscule** : « Chaque part recoupée en 5 : même quantité » fait moins de 13 px dans le dessin à 320 px ; 36 textes de moins de 14 px dans « Fraction ⇄ décimal », 69 dans Préparer.
- **Mon erreur à moi** : le papier crème que je viens de mettre (P1) est cité tel quel dans les listes de « goût par défaut des IA » (page crème, boutons en pilule). Je l'avais choisi pour la lecture (British Dyslexia Association : pas de blanc éblouissant), mais la couleur seule ne donne pas d'âme.

**Le parti pris : le cahier de l'élève, pas un tableau de bord.** L'âme vient de ce que l'élève a déjà sur sa table : la feuille quadrillée, le crayon à papier, les crayons de couleur, la marge rouge, le stylo vert de la correction. Chaque emprunt **veut dire quelque chose** (sinon il ne vient pas) :
- **La marge rouge** = « ce qui s'écrit sur ta copie » (la rédaction à recopier). Nulle part ailleurs.
- **Le quadrillage** = seulement sous les figures de géométrie (pas sous les tablettes de chocolat).
- **Le trait noir de crayon, les points en croix**, les couleurs pleines et légères des crayons de couleur pour les angles.
- **Le stylo vert** = « c'est juste » (le coche tracé à la main, comme la correction bienveillante au collège). Jamais de rouge.

**Les règles de dessin** (une seule apparence pour les 2 applis et le Tableau, rangée dans le code commun) :
1. Une seule police (Lexend), 3 tailles de texte, rien sous 15 px (dessins compris).
2. Pas de cadre autour de tout : des espaces et un filet. Le seul objet qui a un bord, c'est la feuille de la figure.
3. Un bouton principal par écran (plein, coins de 10 px, un verbe : « Commencer »). Les autres : un dessin + un mot, sans bord. **Aucun pointillé, aucune pilule.**
4. Des icônes dessinées, toutes du même trait (comme les portes de l'accueil) : crayon, appareil photo, règle, équerre, rapporteur, haut-parleur, ampoule. **Aucun emoji** (ni ⭐ ni 💪 : on ne fait pas un jeu).
5. La couleur dit toujours quelque chose (un angle et son nombre, le haut et le bas d'une fraction, l'action) ; jamais pour décorer. Pas d'ombre, pas de dégradé.
6. Une valeur est écrite **une seule fois**, à côté de ce qu'elle mesure (pas « 55° » sur la figure **et** dans une pastille dessous).
7. Rien ne rebondit : un fondu de 150 ms, c'est tout.

**Les 2 écrans entourés**
- *Opposés (tablette couchée)* : titre plus petit ; la phrase « Bouge les droites avec les ronds » devient la consigne collée en haut de la figure ; la figure prend la place (2/3 de l'écran), sans gros ronds bleus (points en croix, grande zone de toucher invisible) ; à droite, plus de pastilles ni de puces : **le fil** de la leçon (au repos « À retenir » en 4 lignes, pendant la leçon l'étape et sa question) ; les outils de la figure (crayon, cacher les mesures, exercice) en une rangée d'icônes avec leur mot, au bord de la feuille ; « 11 étapes » disparaît (la progression se voit pendant la leçon).
- *Fractions égales* : plus de quadrillage ; les 2 tablettes en grand, l'une sous l'autre, même largeur ; les fractions à côté, à la hauteur de la tablette ; « ×5 » écrit **en haut et en bas** en violet, avec une flèche de 1/2 vers 5/10 (c'est exactement l'idée de la leçon) ; le petit texte du dessin part dans la phrase de l'étape ; les traits de découpe de même épaisseur dans les 2 parties ; plus de reflet brillant sur le chocolat.

**Quand, sans travail en double** : les leçons seront refaites en P3 et le Tableau en P2. Les restyler maintenant, puis les refaire, c'est payer 2 fois. Donc :
1. **Maintenant** : le style commun (couleurs, tailles, icônes dessinées) dans `commun/`, et **ces 2 écrans en vrai**, pour que l'utilisateur juge sur pièce.
2. Si c'est validé : chaque chantier (P2 Tableau, P3 leçons, P4 Préparer) arrive directement avec ce style ; ce qui n'est touché par aucun chantier (Leçons, Lexique, fiche) passe en P6.

## 9. Avocat du diable contre mes propres propositions (9 décembre, demande de l'utilisateur)

**Ce qui tombe ou change**
- *Mes chiffres* : « 150 emojis » comptait aussi ✓ et ✕, qui s'écrivent comme des lettres. Les vrais emojis en couleur : **85** (angles) et **34** (fractions), comptés dans le code, pas à l'écran (à l'écran : 2 par leçon, plus les 💡 des rédactions). Et ma liste de « tics d'IA » vient du mode d'emploi d'un outil vendu pour ça : un indice, pas une preuve.
- *La marge rouge* : à l'école, **rouge = faute**. Pour un élève qui a souvent été corrigé, elle dirait « attention » au lieu de « recopie ça ». **Abandonnée.** « À recopier » garde un repère, mais pas rouge (à essayer sur la maquette).
- *Le stylo vert seul* : 8 % des garçons confondent vert et orange. **Le verdict ne repose jamais sur la couleur seule** : une coche dessinée et le mot « Juste » ; « Pas encore » a sa forme à lui.
- *Points en croix sans rond* : un élève dyspraxique ne devine pas ce qui se déplace (règle de Nielsen : ce qu'on peut faire doit se voir). **Petit rond discret** sur ce qui bouge, pas de halo, pas de gros rond bleu.
- *« Un nombre écrit une seule fois »* : les pastilles « a = 55° · c = 55° » rangent les angles par paires, en gros, côte à côte. C'est peut-être **l'outil de comparaison** du dyscalculique (la leçon dit « compare les angles de même couleur »). **Pas supprimées à l'aveugle** : la maquette montrera les 2, et l'utilisateur tranchera.
- *Enlever le quadrillage des tablettes* : il sert peut-être à voir que 1/2 et 5/10 ont **la même longueur**. Garder un repère de longueur (une règle, ou le quadrillage très pâle) : à comparer sur la maquette.
- *Plus aucun cadre* : un cadre regroupe ce qui va ensemble (ça aide le TDAH à découper la page). Sur des pages de 3 000 px, enlever les cadres ferait une coulée. **Les cadres partent seulement quand les pages sont courtes** (P3).
- *Rien sous 15 px* : à 320 px, une figure qui rapetisse avec des lettres de 15 px se chevauche. La règle devient « 15 px pour le texte des pages ; dans les figures, la taille que permet le test des étiquettes, jamais moins de 12 px ».
- *Changer encore le papier* : j'ai changé le fond ce matin ; le rechanger le soir, c'est le contraire de « rien ne surprend ». Le crème reste (raison de lecture, BDA) **jusqu'au test sur une vraie tablette**.
- *Refaire les 2 écrans « en vrai » maintenant* : je venais d'écrire que c'est payer 2 fois (P2 et P3 les refont). **Je les fais dans la maquette** (rapide, sans risque pour l'appli), avec les variantes à trancher ; le style validé entre dans l'appli **avec** P2 et P3.
- *Le guide qui retire l'aide tout seul* : l'AESH connaît son élève mieux qu'un compteur. **L'appli propose** (« 3 réussites sans aide : on enlève une aide ? »), **l'adulte décide** ; jamais de retrait silencieux.
- *« Le pas à pas raconte »* : un mot nouveau (« opposés par le sommet ») ne se découvre pas, il se dit. Le but n'est pas « une question à chaque étape », mais « **aucune conclusion à l'écran avant que l'élève ait pu la chercher** » (ex. : les mesures cachées jusqu'à l'étape où on compare).
- *Le visuel avant le top 1* : l'apparence est « acceptée », pas « utile ». **Temps limité** : une maquette, un avis, puis retour à P2.
- *Mes comptes rendus* : trop longs pour un cerveau fatigué. 10 lignes au plus, le détail dans les fichiers.

**Ce qui tient malgré l'attaque**
- Le top 1 et l'ordre (P2 d'abord) : aucun argument ne les renverse.
- Des icônes dessinées à la place des emojis : même dessin sur toutes les tablettes (fiabilité), même trait partout.
- Pas de pointillés sur les boutons, un seul bouton principal par écran.
- Une seule police.

## 10. Ce que je change ensuite, même si c'était validé (9 décembre, carte blanche : « modifie tout ce que tu estimes devoir modifier »)

Rangé par ce que ça apporte au top 1. Chaque ligne passera par la prise de recul (règle de `CLAUDE.md`).

| Quoi | Pourquoi | Quand |
|---|---|---|
| L'ancien Tableau disparaît de l'accueil (porte 1 = nouveau Tableau), puis du code quand le nouveau a ce qu'il faut (stylo, instruments, Mes figures) | Le fouillis de la capture ; 2 Tableaux = 2 façons de faire | P2 (porte), P5 (code) |
| Guide gardé au rechargement (le pas à pas du livre est aujourd'hui en mémoire seulement) | Une tablette qui se met en veille = l'élève recommence | P2 bis (11.6) |
| Noms de droites (d), (d') dans le nouveau Tableau | Le guide doit dire « (d) et (d') sont parallèles » comme le livre ; aujourd'hui il refuse un point sans lettre | P2 bis |
| Réglages de l'appli (texte plus grand, voix, thème sombre) transmis au Tableau | Ils ne marchent pas dedans | P2 bis |
| Emojis des menus du Tableau (📷 🖼️ 🙈 ◐ ✨ 🗑️ 🔍) et des leçons → icônes dessinées, un seul jeu (trait 2 px, bouts ronds) ; jeu libre envisagé : Tabler Icons (MIT), recopié dans le fichier | Règle « pas d'emoji » ; un emoji change d'allure d'une tablette à l'autre | P6 |
| « 45° » du Tableau → « Mesures » (mot, pas un nombre qui ressemble à une mesure) | On le prend pour une mesure de la figure | Refonte du Tableau (11.4, H4) |
| Cartes blanches à ombre bleutée du Tableau → papier et ombres de l'appli | Deux apparences dans le même écran | P6 |
| Figures des leçons : croix au lieu des gros ronds bleus, un rond discret seulement sur ce qui se bouge ; moins de nombres à la fois | Constat E | P3 |
| Préparer le contrôle : un seul chemin pour l'élève, le tableau de bord pour l'adulte à part | Constat F | P4 |

**Bibliothèques regardées** (à prendre seulement si elles battent ce qu'on a, mesurées sur l'iPhone XR et une vieille tablette) : JSXGraph (déjà là, figure) ; Tabler Icons (icônes, MIT) ; OpenCV.js (repérer les traits d'une photo : 8 Mo, trop lourd tant que notre repérage suffit sur les vraies photos de l'utilisateur).

## 11. Avant la suite : mon plan relu, et le Tableau à revoir (9 décembre, soir, demande de l'utilisateur : « ne fonce pas tête baissée »)

### 11.1 Ce qui était faux ou bancal dans mon plan (relu)
- **« P2 fait » était trop tôt.** Le test qui tranche (section 5 : photo de l'exercice → réponse rédigée comme le prof, en moins de 5 minutes, sur les exercices 24, 26 p. 205, 40, 52 p. 207, 67 p. 209) **n'a pas été passé**. Le banc (`tests/banc-livre.js`) pose ses 6 figures **par le code**, pas par une photo ni au doigt. → P2 = fait côté code ; le vrai test se fait avec l'utilisateur, sur sa tablette, avec ses photos (elles restent hors du dépôt).
- **« P2 bis » voulait dire 2 choses** : section 5 = les exercices sans figure ; section 10 = rechargement, (d), réglages, « Mesures ». Réunis ci-dessous (11.4).
- **J'allais payer 2 fois** : « 45° → Mesures » et l'habillage des menus du Tableau (emojis) auraient été refaits par la refonte. Sortis de P2 bis, mis dans la refonte.
- **La maquette V2 n'est pas jugée** (`plan-produit.md` section 10 : « rien ne change dans les applis tant que l'utilisateur n'a pas jugé ») et elle **contredit** la règle des applis sur la police (maquette : Andika ; `CLAUDE.md` : Lexend seule). À trancher **avant** de dessiner le nouveau Tableau, sinon on le dessine 2 fois.
- **Le Tableau n'a été vu par personne en vrai** dans l'appli (tablette Android, iPad) : seules mes captures l'ont vu.

### 11.2 Le Tableau regardé à froid (captures 414 et 320 regardées, comptages dans la page)
- **12 choses à toucher** sur l'écran de base (budget de la maquette : 5). 16 avec « Plus » ouvert, 17 avec ⋯ ouvert.
- **On arrive sur une figure qui n'est pas la sienne** (la figure d'exemple EFHG + un triangle, « 🔍 16 ») : la porte dit « Un exercice du livre », l'écran montre l'exercice de quelqu'un d'autre.
- **Le gros bouton bleu « Aide-moi à trouver » est là avant que l'exercice soit posé** : touché trop tôt, il refuse (« Montre ce que cherche le livre… »). Pour l'adulte : « je n'ai pas su faire » (point absolu n° 2).
- **La consigne est en bas, loin de la figure** : l'œil fait l'aller-retour (effet de « l'attention partagée », Mayer : on apprend mieux quand le texte est **à côté** de ce qu'il désigne ; méta-analyses Ginns 2006, Schroeder et Cenkci 2018).
- **6 outils qui sont des modes** (Bouger, Point, Segment, Droite, Angle, Plus) : le même toucher fait 6 choses selon le bouton allumé. C'est la palette de GeoGebra, que j'ai prise **par défaut** (banc d'essai du 8 décembre). Les « modes » sont la 1re cause d'erreurs d'interface (Raskin ; Nielsen Norman Group : un toucher doit toujours faire la même chose).
- **« 45° »** se lit comme une mesure de la figure. Et montrer les mesures lues va **contre le programme** (« la mesure n'est pas une preuve ») : l'élève lit 62° au lieu de le calculer.
- À 320 px, « Plus » ouvert cache la moitié de la figure, et le bouton bleu est posé **sur** la figure.
- Le menu ⋯ montre un texte de développeur (« Prototype · moteur de géométrie : JSXGraph (licence MIT) ») et des emojis (📷 🖼️ 🔍).

### 11.3 Le vrai travail du Tableau (ce n'est pas un logiciel de géométrie)
Le Tableau sert **un seul exercice : celui du livre**, en **3 temps** qui ont chacun leurs gestes :
1. **La figure** : la recopier juste (photo → traits et lettres repérés ; corriger : un trait qui manque, une lettre fausse).
2. **L'énoncé** : ce qu'on sait (mesures, parallèles, angle droit) et ce qu'on cherche (« ? »). C'est le fil « On sait / On cherche » qui existe déjà.
3. **Chercher** : le guide (pas à pas, rédaction).
Aujourd'hui les 3 temps partagent les mêmes 12 boutons. C'est la cause du « pas instinctif ».

### 11.4 Hypothèses (chacune avec le test qui la tranche)
- **H1 — Les 3 temps en haut** (« 1 Figure · 2 Énoncé · 3 Chercher »), comme les étapes d'une recette : chaque temps ne montre que ses 2 ou 3 actions. *Test* : `budget.js` (5 choses à toucher au plus).
- **H2 — Toucher d'abord, agir ensuite** : on touche un point, un trait ou un angle ; **une bulle s'ouvre à côté de lui** avec ce qu'on peut en faire (point : sa lettre, l'effacer ; trait : le prolonger, dire « parallèle à… », l'effacer ; angle, au temps 2 : le clavier « 35 », « ? », « angle droit »). Plus de modes. Repris des barres « contextuelles » (Material, SAP : à côté de l'objet, 2 à 8 actions). *Test* : nombre de touchers pour poser les exercices du banc, avant / après ; 0 erreur de mode.
- **H3 — Tracer comme sur la feuille** : glisser **depuis un point** = un trait droit (accroché au point d'arrivée) ; glisser dans le vide = bouger la feuille. Repris de Freeform (Apple : tracer puis garder le doigt immobile = le trait devient droit) et de QuickDraw (Cheema, CHI 2012 : un croquis au stylet devient une figure juste ; les participants ont préféré cette façon). *Risque* : glisser un point pour le déplacer ; réponse : un point se déplace par sa bulle (déjà « choisir puis glisser »). *Test* : la figure du 8 décembre refaite au doigt, en comptant les gestes ratés.
- **H4 — Mesures lues cachées aux temps 2 et 3** ; seules celles du livre s'écrivent. « Mesures » reste pour l'adulte (vérifier la figure) ; le décalage se dit déjà (« Le livre dit 50°, la figure fait 113° »).
- **H5 — On arrive sur la carte de départ** (photo), jamais sur une figure d'exemple ; la figure en cours revient si on en a une.
- **H6 — « Aide-moi à trouver » n'existe qu'au temps 3**, quand l'énoncé est complet ; le temps 2 dit ce qui manque **avant**, sur la figure.
- **Pas de nouvelle bibliothèque** : rien d'indispensable (la bulle, c'est 50 lignes ; JSXGraph reste). Icônes dessinées (jeu libre type Tabler, MIT) au moment de la refonte du Tableau, pas avant.

### 11.5 Ce qui viendra ensuite, placé dès maintenant (pour ne pas recoller des boutons)
| À venir | Où dans les 3 temps |
|---|---|
| Stylo, rapporteur, règle, équerre (P5) | Une seule « Trousse » aux temps 1 et 3 (mesurer, construire) |
| Exercices sans figure (E3 bis) | Temps 1 : « Pas de figure ? Écris l'énoncé » → l'appli dessine une figure qui va avec |
| Noms de droites (d), (d') | Temps 1 : bulle du trait (« son nom ») |
| Mes figures, préparer à l'avance | ⋯ (adulte) |
| Estompage (P4), plusieurs élèves sur une tablette | Temps 3 : le guide lit le niveau d'aide de l'élève du moment |
| Tutoriels des outils | Un « ? » par temps, 3 étapes au plus |
| Figures des leçons (P3) | Même moteur, même dessin que le Tableau : la refonte fixe le langage de toutes les figures |

### 11.6 L'ordre corrigé
1. **P2 bis, seulement ce qui ne se voit pas** (ne sera pas refait) : guide gardé au rechargement ; réglages de l'appli transmis au Tableau (texte plus grand, voix) ; noms de droites (d) compris par le guide.
2. **Refonte du Tableau en maquette cliquable** (`source/maquette/`, rien ne change dans l'appli) : H1 à H6, 2 variantes là où j'hésite (H3 : tracer au doigt / outil Trait), mesurée (touchers pour poser le banc, budget de 5, 320 / 414 / tablette couchée). L'utilisateur juge sur sa tablette.
3. Construite dans le Tableau ; tests `e1` à `e4`, `guide`, `banc-livre` rejoués.
4. Le vrai test de P2 avec l'utilisateur (photo → rédigé < 5 min).
5. Puis P3 (leçons), avec le langage de figure du Tableau.

### 11.7 Le 2e usage : le tableau « vivant » pour expliquer (demande de l'utilisateur, 9 décembre, soir)
L'adulte veut **expliquer une notion comme au tableau à craie, mais vivant** : poser autant de droites qu'il veut (parallèles, perpendiculaires ou non), bouger la figure, montrer ou cacher **les angles qu'il choisit** d'un geste simple, ajouter des points accrochés à la figure (qui partagent un angle en 2, et dont les mesures changent quand on les fait glisser) ou libres, prendre une droite **par le milieu** pour la déplacer et la tourner, l'accrocher à une autre figure ; entourer une zone et la déplacer (même page ou nouvelle page). « Tout doit être vraiment simple et enfantin. »
Le 3 temps (11.3) restent pour l'exercice du livre ; ce 2e usage est **la même feuille, sans étapes** : le Tableau doit d'abord être un bon tableau vivant, l'exercice du livre se pose dessus.

**Décisions de l'utilisateur**
- Écran : **tablette d'abord** ; un prof doit aussi pouvoir s'en servir projeté au tableau (VPI). À moi de voir si les outils et leur place changent.
- Point ajouté : **oui**, accroché (il glisse sur le trait, il partage les angles) ou libre ; et le trait tracé par lui peut être une droite, une demi-droite ou un segment (OM), [OM), [OM]…
- Capture d'une zone : **les deux** (copie vivante des objets, ou image figée, au choix).
- Où on dessine : **les deux** (des pages, chaque page est une grande feuille qui glisse).
- Noms d'élèves : **inutile** (l'appli s'utilise avec l'élève, ponctuellement ; constat K et « plusieurs élèves » retirés du plan).
- Barre d'outils déplaçable : question de l'utilisateur ; ma réponse ci-dessous, à vérifier sur prototype.

**Ce que j'ai appris de sketchometry (essayé en vrai le 9 décembre, 1024 × 768 au doigt, et son dépliant de gestes en français)** — fait par l'équipe de JSXGraph (notre moteur), gratuit, pas libre :
- ✔ **Tracer à main levée = une droite** ; **glisser une droite par le milieu = la déplacer** ; **2 doigts sur une droite = la tourner** (vérifié : ça marche, sans toucher ses bouts). Exactement le point 4 de l'utilisateur.
- ✔ **« Fusionner » / « Scinder »** : un point gardé 3 s sur un trait s'y accroche ; gardé 3 s puis tiré, il s'en décroche. C'est le point 3 de l'utilisateur… mais **caché** (rien ne le montre) et **long** (3 s).
- ✘ **Le conflit que j'avais prévu existe** : partir d'un point pour tracer un trait l'a **déplacé** (le point A est allé sur B, les 2 lettres l'une sur l'autre). Un même geste ne peut pas vouloir dire « déplacer » et « tracer depuis ».
- ✘ **Une cinquantaine de gestes à apprendre** (dépliant de 2 pages, affiche A0 pour la classe) : très bien pour un élève qui s'entraîne toute l'année, **pas pour un adulte qui s'en sert de temps en temps** (règle de Nielsen : reconnaître plutôt que se souvenir). Et il garde 2 modes (Glisser / Construire) et 12 boutons à l'écran.
- À retenir : la droite qu'on prend par le milieu et qu'on tourne à 2 doigts ; l'accrochage d'un point à un trait ; le geste à main levée pour les traits ; **pas** le catalogue de gestes.

**La barre qu'on déplace où on veut ?** Ma réponse : **oui, mais aimantée à un bord**, pas libre au milieu.
- Libre au milieu : elle finit **sur la figure**, se perd, se déplace par erreur (un élève dyspraxique), et l'adulte ne la retrouve pas au même endroit (on se fie à la place des boutons).
- Aimantée : on la tire, elle va se coller au **bord le plus proche** (gauche, droite, bas) ; la figure se recentre dans la place qui reste ; la place est gardée sur l'appareil. Tablette : en bas par défaut (sous le pouce). Projeté au mur : sur le côté, **à hauteur de main**, du côté où se tient le prof (comme la barre Epson) ; jamais en haut (hors de portée).
- **Mêmes outils, même ordre** sur la tablette et au mur : on apprend une fois. Au mur : boutons plus grands, et un stylet qui se présente souvent comme une souris (déjà géré par la Trousse).

**À essayer en prototype avant de décider (« labo des gestes », sur notre moteur)**
1. Tracer et déplacer sans conflit : *(a)* glisser depuis un point = tracer, le point se déplace par sa bulle (choisir puis glisser) ; *(b)* tracer à main levée n'importe où, les bouts s'accrochent aux points proches. Mesure : gestes ratés sur 10 figures.
2. Accrocher / décrocher un point : il s'accroche tout seul s'il est lâché sur un trait (le trait s'allume, la bulle dit « accroché à (AB) » + « Décrocher ») ; jamais de geste caché de 3 s.
3. Montrer / cacher un angle : un toucher dans son ouverture = il apparaît (arc + mesure) ; un 2e = il part. Rien d'autre à apprendre.
4. Une droite prise par le milieu se déplace ; 2 doigts la tournent ; lâchée sur un point, elle passe par lui (accrochée).
5. La barre aimantée aux bords.
Ensuite seulement : pages, capture (vivante ou image), et les 3 temps de l'exercice du livre posés sur ce tableau.

## Sources
- Tricot et al. (2003), utilité / utilisabilité / acceptabilité des EIAH : [revue d'évaluation, LIG Hubble](https://lig-hubblelearn.imag.fr/wp-content/uploads/2017/07/L2.5-RevueEvaluation.pdf)
- ISO/IEC 25010, aptitude fonctionnelle (complète, juste, adaptée) et fiabilité : [présentation SonarSource](https://www.sonarsource.com/resources/library/iso-iec-25010-explained/)
- W3C, rendre un contenu utilisable par les personnes avec des troubles cognitifs et d'apprentissage : [coga-usable](https://www.w3.org/TR/coga-usable)
- VanLehn (2011), efficacité des tuteurs étape par étape : [ERIC EJ946764](https://eric.ed.gov/?id=EJ946764)
- Exemples résolus et estompage (Renkl, Atkinson) : [effet de l'exemple résolu](https://en.wikipedia.org/wiki/Worked-example_effect)
- Hirsh-Pasek et al. (2015), les 4 piliers d'une appli éducative : [APS](https://www.psychologicalscience.org/publications/educational-apps.html)
- Aleven et Koedinger, tuteur de géométrie qui fait justifier chaque réponse par une règle : [AIED 1999](https://pact.cs.cmu.edu/koedinger/pubs/Aleven-et-al-AIED99.pdf)
- Duval, les façons de « voir » une figure (perceptive, discursive, opératoire) : [Springer 2024](https://link.springer.com/article/10.1007/s10649-024-10317-5)
- Rôle de l'AESH (autonomie, ne pas faire à la place) : [Eduscol, fiche AESH](https://eduscol.education.gouv.fr/sites/default/files/document/fiches-de-acteurs-strategie-fonctionnement-ecole-aesh-131025.pdf), [DSDEN 55](https://sites.ac-nancy-metz.fr/dsden55/?p=4046)
- Safari et les 7 jours (stockage effacé, sauf appli installée) : [WebKit, bug 237350](https://bugs.webkit.org/show_bug.cgi?id=237350), [Apple Developer Forums](https://developer.apple.com/forums/thread/710157)
- Modes et erreurs : [Nielsen Norman Group, Modes](https://nngroup.com/articles/modes/), [Raskin Center, Modes are still harmful](https://www.raskincenter.org/ideas/modes-are-harmful/)
- Barres d'actions à côté de l'objet : [Material, sélection](https://m2.material.io/design/interaction/selection), [SAP, contextual toolbar](https://www.sap.com/design-system/dna-design/components/context-toolbar/guidelines)
- Tracer puis rendre droit : [Apple, Freeform/Notes](https://support.apple.com/en-mo/guide/ipad/add-shapes-lines-and-arrows-ipadb96d65cb/ipados) ; [QuickDraw, Cheema et al., CHI 2012](https://www.cs.ucf.edu/icerc/isuelab/publications/pubs/p1037-cheema.pdf) ; tuteur de géométrie au stylet : [IntuiGeo](https://www.researchgate.net/publication/344785372_IntuiGeo_Interactive_tutor_for_online_geometry_problems_resolution_on_pen-based_tablets)
- Texte à côté de ce qu'il désigne (contiguïté spatiale) : [Mayer, principes](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf), [effet d'attention partagée](https://en.wikipedia.org/wiki/Split-attention_effect)
- sketchometry (université de Bayreuth) : [dépliant des gestes (fr)](https://sketchometry.org/media/pdf/gestures/gestures-fr.pdf), [l'appli](https://start.sketchometry.org)
- Capture d'une zone sur un VPI Epson : [guide Epson](https://files.support.epson.com/docid/cpd4/cpd40468/source/interactive/reference/pen_annotation_tools_bl575wi_595wi_table.html) ; OpenBoard : [fiche académie de Grenoble](https://numerisere.web.ac-grenoble.fr/sites/default/files/medias-v2/media-fichiers/2022-03/openboard-applications.pdf)
- Desmos, « conçu d'abord pour les élèves en difficulté » : [The Desmos Geometry Tool](https://blog.desmos.com/articles/the-desmos-geometry-tool/)
- Dyspraxie et géométrie, séparer comprendre et tracer : [Eduscol, accessibilité en maths](https://eduscol.education.gouv.fr/6861/accessibilite-et-handicap-en-mathematiques-au-college-et-lycee)
