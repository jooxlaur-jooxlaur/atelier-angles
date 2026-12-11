# Méthode de conception du jeu (11 décembre 2026, revue le même jour)

Demande de l'adulte :
- « Crée d'abord les outils qui te permettront de ne pas tomber dans les pièges des mauvais concepteurs de jeux, et que tu suivras systématiquement. »
- « Ne jamais rajouter des éléments juste pour rajouter. Aie une ou plusieurs stratégies avant de le faire. »
- « Agis comme un concepteur de jeu centré sur l'humain. »
- « Assure-toi que tout soit juste à 100 %, qu'il ne te manque rien, et que tu suivras vraiment systématiquement à chaque fois les instructions. »

> **11 décembre (soir)** : `CLAUDE.md` du jeu passe avant ce fichier (consignes courtes, jeu figé, 2 boucles, grille « Envie », règles de variété). Ce fichier reste la liste des pièges ; les portes 1 à 6 n'avancent plus le travail. Ajouté : P23 (ci-dessous).

**Ce fichier se suit à chaque fois, avant toute idée, tout écran, toute ligne de code.**
- Pour la façon de travailler, il passe avant `dashboard.md`, `cahier-des-charges.md` et `joueur-au-centre.md`.
- Les règles ⛔ de l'adulte et les « 2 points à garder absolument » de `CLAUDE.md` restent au-dessus de tout.
- Le registre est `fonctions.md` (les portes, les métriques, les stratégies, les éléments) ; `tests/strategie.js` vérifie qu'il est tenu ; `publier.sh` refuse de publier s'il ne l'est pas.

---

## 0. Pourquoi cette méthode : mes erreurs jusqu'ici

Chaque piège de la section 2 vient d'une source (recherche, piliers du game design, l'adulte). 9 d'entre eux, je les ai faits moi-même sur ce jeu :

| Mon erreur | Le piège |
|---|---|
| J'ai construit le jeu **autour de la preuve**, pas autour de ce que veut le joueur (« le héros, ce sont les maths ») | P1 |
| Un départ guidé de 21 bulles, qui explique avant de faire toucher | P2, P3 |
| Les « éclairs » : un retour que l'adulte n'a pas compris | P7 |
| Les goûts de l'élève pris au pied de la lettre (il joue à des jeux de rebonds → un jeu de rebonds) | P11 |
| Les mots de l'adulte pris au pied de la lettre (« dézoomer »), et une citation déformée (« sans âme ») | P12 |
| Des éléments proposés avant la stratégie (variété, histoire, défi en ligne) | P10 |
| Croire qu'il écrirait « la balle rebondit » sur sa copie : le sous-estimer | P15 |
| Des tests verts, mais personne n'avait joué en se mettant dans la peau d'un débutant | P13 |
| 3 plans (cahier des charges, dashboard, passes) qui se contredisent sans qu'aucun ne dise lequel commande | P14 |

Et des erreurs de vérification (relecture du 11 décembre) : un chiffre attribué à la mauvaise page (Quantic Foundry), un classement d'âge pas vérifié (Brawl Stars), une phrase de physique fausse (« l'erreur grandit à chaque bande »), 3 étapes de Yu-kai oubliées. D'où la règle R6 (section 4).

---

## 0 bis. Allègement (11 décembre, soir, après l'essai n° 2)

L'essai n° 2 a montré que la méthode coûtait trop cher (2 jours pour une seule notion jouable). Désormais : **une version jouable de tout le chapitre d'abord**, sur une structure qui a fait ses preuves (Angle Jungle) ; chaque retour de l'adulte va dans un tableau « retour → ce qui change » (`fiches/porte-7.md`) ; un test et des captures regardées ; les portes et le registre restent pour vérifier, pas pour retarder. Décisions : Kahoot rejeté par l'adulte ; l'appli des angles n'est jamais donnée à un élève.

## 1. Les portes, dans l'ordre

- On ne passe une porte que si la précédente est **validée par l'adulte**, avec ses mots (une citation et une date dans `fonctions.md`, tableau « Portes »).
- On peut toujours revenir en arrière, **et tout refaire** si on est parti dans la mauvaise direction (l'adulte : « n'hésite jamais »). Revenir à une porte = la remettre « en cours », et toutes celles d'après aussi.
- Les étapes de Yu-kai (Octalysis en 5 étapes) sont les portes 2, 5, 6, 7 et 8 ; les autres viennent de Schell, Fullerton et des règles de l'appli.

| Porte | Ce qui doit exister pour passer | D'où ça vient |
|---|---|---|
| **0. Comprendre** | Chaque demande de l'adulte est reformulée avec un exemple concret, et il a dit « oui, c'est ça ». Un mot flou = une question, jamais une supposition. La méthode elle-même est validée. | Yu-kai (« ton évidence n'est pas la leur ») ; l'adulte |
| **1. Les joueurs** | Les avatars (`joueur-au-centre.md`, section 4) : ce qu'ils aiment, leurs 30 premières secondes, ce qui les fait partir (**anti-Core Drives**), ce qu'ils doivent ressentir. Ce qu'on **sait** séparé de ce qu'on **suppose**. Pour l'avatar prioritaire : 2 Core Drives forts, 3 moyens, 3 faibles (tri « 2-3-3 » : vient des notes de l'adulte, **pas retrouvé sur le site de Yu-kai**, recherche du 11 déc. ; gardé comme outil de tri, sans le lui attribuer). Le contexte de jeu (où, sur quoi, combien de temps). | Yu-kai (matrice 2 × 2) ; Schell (lentille du joueur) ; notes de l'adulte |
| **2. Le Strategy Dashboard** | Les 5 cases : métriques classées (M1, M2…) ; joueurs ; **actions désirées** dans l'ordre, par phase (Découverte, Premiers pas, Boucle, Fin de jeu), **aucune étape trop petite**, chacune avec sa victoire ; retours qui déclenchent une action ; récompenses (statut, accès, pouvoir, objets). | Yu-kai, étape 1 |
| **3. L'expérience visée** | Pour chaque phase, ce que le joueur doit **ressentir**, dans ses mots à lui (« je suis fort à ça »), et l'essentiel de cette expérience. | Schell (expérience essentielle) ; Fullerton (buts d'expérience) ; MDA |
| **4. Les stratégies** | S1, S2… Chacune : pour obtenir **telle action désirée** chez **tel avatar**, à **telle phase**, on s'appuie sur **tel Core Drive**, par **tel moyen**, au service de **telle métrique**. | Yu-kai (le dashboard avant le design) ; l'adulte |
| **5. Le brainstorm** | 4 phases × 8 Core Drives = 32 cases, des idées reliées entre elles et à une stratégie (pas une liste à cocher). | Yu-kai, étape 2 |
| **6. Les éléments** | Le registre `fonctions.md` : chaque élément est relié à une stratégie, noté **Puissance × Facilité**, passé par la grille (sections 2 et 3). Ce qui ne passe pas est réécrit ou rejeté, avec pourquoi. Puis le **plan de bataille** (l'ordre de construction). | Yu-kai, étapes 3 et 4 |
| **7. Le brouillon jouable** | Des écrans qu'on touche, sans moteur de jeu (comme les wireframes) : les 3 premières minutes, puis une boucle. L'adulte y joue « dans la peau » d'un avatar. **Avant de publier, la grille des 4 secondes, écran par écran, écrite dans la fiche** (leçon de l'essai n° 1) : le but se voit-il ? ce qui se prend se voit-il ? chaque retour se comprend-il sans mot ? une seule chose nouvelle à la fois ? Une case « non » = pas publié. Les tests vérifient que ça marche ; la grille, que ça se comprend. | Yu-kai, étape 5 ; Fullerton (tester tôt) |
| **8. Construire** | Lot par lot : tests, captures regardées (regard d'élève dys et TDAH, `CLAUDE.md`), **et** un essai de l'adulte à chaque lot jouable. Un retour qui contredit le plan = retour à la porte concernée. | règles de l'appli ; Fullerton |

---

### Délégation (11 décembre)

L'adulte : « Toi, je juge au brouillon ». Je valide seul les portes 1 à 6, chacune avec sa fiche `fiches/porte-N.md` (section 5 + « Relecture à froid » + « Contre-avis »). Le test refuse une porte déléguée sans fiche complète, et toute délégation des portes 0, 7, 8. Arrêt obligatoire au brouillon jouable : l'adulte l'essaie, valide ou fait tout refaire. Ce qu'il dit alors peut rouvrir n'importe quelle porte.

## 2. Les pièges des mauvais concepteurs (à vérifier pour chaque élément)

| # | Le piège | D'où vient l'alerte | La question à se poser |
|---|---|---|---|
| P1 | **Le brocoli trempé dans le chocolat** : les maths au centre, le jeu en enrobage ; les maths comme péage avant le plaisir | Bruckman, 1999 ; l'adulte (« le héros, ce sont les maths ») | Vu du joueur, l'angle est-il **un pouvoir** qu'il veut, ou **un contrôle** qu'on lui impose ? |
| P2 | **Expliquer avant de laisser toucher** | Yu-kai (« la pire erreur ») | Le joueur touche-t-il **avant** toute explication ? |
| P3 | **Les murs de texte** : un texte qu'on ne lira pas | Yu-kai ; Andersen et coll., 2012 | Est-ce que ça marche si **personne ne lit** ? |
| P4 | **Se sentir bête** au début | Yu-kai (« déjà perdu ») ; règle n° 1 de l'appli | Un débutant total sait-il quoi faire en 4 secondes, et se sent-il malin ? |
| P5 | **Le Black Hat comme fondation** (peur, perte, rareté) | Yu-kai (« un assaisonnement, pas une fondation ») | Le Black Hat est-il un assaisonnement ? Léger au début (un peu de suspense, le 1er boss qui rend « un peu nerveux »), plus présent ensuite, jamais la base. **Le garder, dosé** (l'adulte). |
| P6 | **Des points comme salaire** (récompenser le fait de jouer) | Deci, Koestner et Ryan, 1999 | Le retour dit-il **ce qu'il sait faire**, ou le paie-t-il pour avoir joué ? |
| P7 | **Un retour qui ne déclenche rien** (ou qu'on ne comprend pas) | Yu-kai (Strategy Dashboard) | Ce retour fait-il faire une action désirée ? L'adulte l'a-t-il compris sans explication ? |
| P8 | **L'illusion de choix** (un seul bon choix déguisé) | Yu-kai (« Plant Picker » contre « Poison Picker ») | Y a-t-il **plusieurs façons justes**, chacune avec son intérêt ? |
| P9 | **La même scène tout le jeu** / la répétition sans variation | l'adulte (Angleshot) ; Marton (théorie de la variation) | Qu'est-ce qui **reste** (ce qu'on apprend) et qu'est-ce qui **change** (tout le reste) ? |
| P10 | **Ajouter pour ajouter** (une fonction sans stratégie) | l'adulte ; Yu-kai (le dashboard avant le design) | Quelle stratégie (S…) sert cet élément ? Que perd-on si on l'enlève ? |
| P11 | **Prendre ses goûts au pied de la lettre** | mon erreur (les rebonds) | Ce goût dit-il **pourquoi** il joue, ou **à quoi** ? |
| P12 | **Prendre les mots de l'adulte au pied de la lettre** / décider sans avoir compris | mon erreur (« dézoomer », « sans âme ») | Ai-je reformulé avec un exemple, et a-t-il dit oui ? |
| P13 | **Concevoir pour soi**, valider sans joueur | Fullerton (« l'avocat du joueur », tester tôt et souvent) | Quelqu'un a-t-il joué **en débutant** ? Pas seulement les tests. |
| P14 | **Des plans qui se contredisent** | mon erreur (cahier, dashboard, passes) | Le nouveau choix est-il écrit **partout** où l'ancien l'était ? Qui commande ? |
| P15 | **Sous-estimer le joueur** (ou le traiter en bébé) | l'adulte (« il n'est pas bête ») | Est-ce que je le respecte ? Un ado de 13 ans trouverait-il ça « bébé » ? |
| P16 | **La réussite au hasard** | règle ⛔ de l'adulte | Peut-on réussir sans comprendre (essayer tout, viser à l'œil, recopier) ? |
| P17 | **Le danger pour un enfant** : contact en ligne, données qui partent, achats | l'adulte (« pas en ligne ») ; règles de l'appli | Est-ce que ça met en contact, envoie quelque chose, ou pousse à payer ? |
| P18 | **Le savoir qui reste dans le jeu** (rien vers la vraie vie ni vers la copie) | l'adulte ; Perkins et Salomon, 1988 | Comment ça **ressemble** à la vraie vie (coller), et où le lien est-il **dit** (faire le pont) ? |
| P19 | **Une étape qui manque** dans ce qu'on apprend | les 2 points absolus de l'appli | Chaque nouvelle chose s'appuie-t-elle sur une chose déjà vécue ? |
| P20 | **Lisibilité dys / TDAH** oubliée | règles de l'appli (`CLAUDE.md`, regard d'élève dys) ; `source/banc-essai.md` (10 règles de Nielsen) | Une chose qui brille, peu de nombres à la fois, rien d'empilé, la voix ? |
| P21 | **La réussite garantie** : un jeu qui fait gagner à tous les coups | l'adulte (« ça ne veut pas dire que le jeu doit le faire réussir systématiquement ») ; Juul, 2013 (les joueurs préfèrent les jeux où ils se sentent **responsables** de leurs échecs) ; Lazzaro (le « fiero » vient d'un vrai obstacle) | Peut-il **vraiment** échouer ? La victoire a-t-elle de la valeur ? |
| P22 | **L'échec qui fait lâcher** | l'adulte (« il a déjà lâché après un échec ») ; Juul (le cycle échec → on voit ce qui manque → on cherche → on progresse) ; Yu-kai (le boss : pas de dégât définitif, on peut réessayer) | Après un échec : comprend-il **pourquoi**, voit-il **quoi essayer**, rejoue-t-il **tout de suite**, sans rien perdre de ce qu'il a gagné, sans témoin qui juge ? |

P21 et P22 vont ensemble : **l'échec doit exister, et il doit donner envie de réessayer.**

**P23. Pas de boucle longue** (diagnostic du 11 décembre : 8 versions, même boucle ; l'adulte : « quand ses réussites faisaient avancer le jeu »). Chaque niveau repart de zéro, rien ne grandit, rien ne s'ouvre, rien n'est à soi ; répondre à « répétitif » par plus de chapitres. La question : qu'est-ce qui **reste** et **grandit** après cette réussite ? Quelle décision le joueur prend-il, en dehors de trouver la réponse ?

---

## 3. Les questions à se poser sur chaque proposition (les lentilles)

Choisies chez les piliers (Schell, Yu-kai, Lazzaro, Fullerton, MDA, Juul) pour ce jeu-ci. Une réponse « je ne sais pas » = une question à l'adulte, ou un essai.

1. **L'expérience** (Schell) : quelle expérience je veux qu'il vive ici ? Qu'en est-il l'essentiel ? Cette proposition la sert-elle ?
2. **Le joueur** (Schell) : quel avatar ? Qu'aime-t-il, qu'attend-il, qu'est-ce qui lui déplairait ?
3. **Le jouet** (Schell) : est-ce amusant à manipuler **même sans but** ?
4. **Le ressenti** (MDA) : quel plaisir parmi les 8 (sensation, imaginaire, histoire, défi, entre potes, découverte, s'exprimer, passe-temps) ? Le joueur part du ressenti, pas des règles.
5. **Les 4 clés** (Lazzaro) : le fun dur (le poing levé, « fiero », après un vrai obstacle) ? le fun facile (curiosité, explorer) ? le fun sérieux (ça change quelque chose en lui, ou dans sa vraie vie) ? le fun avec les autres (sans rien en ligne) ?
6. **Les Core Drives** (Yu-kai) : lesquels sont touchés ? White Hat ou Black Hat ? à quelle phase ? Et les **anti-Core Drives** (ce qui le pousse à partir) ?
7. **Le choix** : est-ce un vrai choix, avec plusieurs bonnes réponses ?
8. **La difficulté et l'échec** (Juul) : juste au-dessus de son niveau ? Peut-il échouer pour de vrai ? Après un échec, sait-il quoi essayer ?
9. **Apprendre sans s'en rendre compte** (l'adulte) : apprend-il en jouant, réutilise-t-il, combine-t-il ?
10. **La variation** (Marton) : ce qui reste et ce qui change sont-ils les bons ?
11. **Le lien avec la vraie vie** (Perkins et Salomon) : coller, faire le pont ?
12. **Le cours** : quelle notion, dite avec les mots du prof, quand elle arrive sur la copie ?
13. **Une action principale par écran** (Yu-kai) : à chaque écran, une seule chose à faire ressort ?

---

## 4. Les règles de travail (pour moi, à chaque fois)

- **R1. Creuser avant d'agir** : je reformule avec un exemple ; je pose des questions ouvertes ; un mot qui peut se lire de 2 façons = une question.
- **R2. Citer ses mots exacts**, jamais les résumer en les changeant.
- **R3. Un exemple n'est pas une décision** : je dis toujours quand une phrase ou un écran est seulement là pour comprendre.
- **R4. L'adulte joue à la place des joueurs** : ce qu'il ne comprend pas, un élève non plus. C'est un résultat d'essai, pas une question à lui poser.
- **R5. Écrire partout** : une décision va dans le bon fichier, et l'ancien texte qui la contredit est corrigé ou barré (P14).
- **R6. Vérifier chaque fait avant de l'écrire** : chiffre, citation, classement, règle de physique ou de géométrie. Une source par fait ; ce qui n'est pas vérifié est marqué « à vérifier ». Avant d'envoyer un document, le relire **à froid** en cherchant ses propres erreurs (règle « se relire » de `CLAUDE.md`). **Un chiffre de mes propres fiches (un compte, un total) se compte par un outil**, jamais de tête (leçon de la porte 5 : « 21 cases » au lieu de 19).
- **R7. La fiche de proposition** (section 5) : toute proposition à l'adulte la suit.
- **R8. La prise de recul de l'appli** (`CLAUDE.md`, « Prise de recul avant chaque étape ») s'applique au jeu : top 1, regard à froid, chercher comment font les bons, écrire les chemins, utile / utilisable / fiable / accepté, se relire.
- **R9. Sécurité** : rien de l'élève (photos, prénom, copie) dans le dépôt public ; jamais de jeu en ligne.
- **R10. Au début de chaque travail sur le jeu** : relire ce fichier, regarder où en sont les portes (`fonctions.md`), lancer `node tests/strategie.js`.

---

## 5. La fiche de proposition (avant de proposer quoi que ce soit à l'adulte)

```
Porte : (laquelle, et est-elle ouverte ?)
Ce que j'ai compris de sa demande : (ses mots cités + ma reformulation + un exemple)
Pour qui : (avatars)
Quelle stratégie ça sert : (S…, ou « aucune encore : porte 4 pas passée »)
Pièges vérifiés : (ceux qui menacent cette proposition, et la parade)
Questions (section 3) qui n'ont pas de réponse : (→ questions à l'adulte ou essai)
Faits vérifiés : (chaque chiffre ou citation avec sa source)
Ce que ça change ailleurs : (fichiers à corriger, P14)
```

---

## 6. Ce qui est vérifié par un outil

`cd source/jeu && node tests/strategie.js` (lancé aussi par `publier.sh`, qui refuse de publier s'il échoue) :
- **Portes** : dans l'ordre ; une porte validée a une date et la citation de l'adulte (« … ») ; aucune porte validée après une porte qui ne l'est pas.
- **Métriques** : il en faut au moins une validée (date + citation) avant toute stratégie retenue ; la porte 2 doit être validée.
- **Stratégies retenues** : la porte 4 est validée ; métrique, avatars, phase, Core Drives connus ; moyen non vide ; validées par l'adulte (date + citation).
- **Éléments retenus** : la porte 6 est validée ; stratégie retenue qui existe, métrique, avatars, Core Drives (CD1 à CD8), phase, action désirée ; Puissance et Facilité notées de 1 à 5 ; grille passée (date) ; validés par l'adulte (date + citation).
- **Éléments rejetés** : un pourquoi.
- **Compétences du cours** (section « ## Compétences », 11 décembre) : 16 compétences au moins ; chacune a ses 6 temps (vivre, utiliser, nommer, calculer, justifier, vraie vie) : un élément retenu, ou « — : la raison ». Les buts du cours ne peuvent plus être oubliés en route.
- **Jamais** « en ligne », « classement public » ou « achat » dans un élément ou une stratégie retenus (P17).

Le test ne juge pas si une idée est bonne. Il empêche qu'un élément entre dans le jeu **sans sa stratégie**, ou **avant son tour**.
