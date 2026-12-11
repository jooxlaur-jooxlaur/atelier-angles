# Méthode de conception du jeu (11 décembre 2026)

Demande de l'adulte :
- « Crée d'abord les outils qui te permettront de ne pas tomber dans les pièges des mauvais concepteurs de jeux, et que tu suivras systématiquement. »
- « Ne jamais rajouter des éléments juste pour rajouter. Aie une ou plusieurs stratégies avant de le faire. »
- « Agis comme un concepteur de jeu centré sur l'humain. »

**Ce fichier se suit à chaque fois, avant toute idée, tout écran, toute ligne de code.** Il passe avant `dashboard.md`, `cahier-des-charges.md` et `joueur-au-centre.md` pour la façon de travailler. Le registre des éléments est `fonctions.md` ; `tests/strategie.js` vérifie qu'il est tenu.

---

## 0. Pourquoi cette méthode : mes erreurs jusqu'ici

Chaque piège de la section 2 vient d'abord d'une erreur que j'ai faite, sur ce jeu :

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
| 3 plans successifs (cahier des charges, dashboard, passes) qui se contredisent sans qu'aucun ne dise lequel commande | P14 |

---

## 1. Les portes, dans l'ordre

On ne passe une porte que si la précédente est faite **et** validée. On peut toujours revenir en arrière, **et tout refaire** si on est parti dans la mauvaise direction (l'adulte : « n'hésite jamais »).

| Porte | Ce qui doit exister pour passer | Qui valide |
|---|---|---|
| **0. Comprendre** | Chaque demande de l'adulte est **reformulée** avec un exemple concret, et il a dit « oui, c'est ça ». Un mot flou → une question, jamais une supposition. | l'adulte |
| **1. Les joueurs** | Les avatars (`joueur-au-centre.md`, section 4) : ce qu'ils aiment, leurs 30 premières secondes, ce qui les fait partir, ce qu'ils doivent ressentir. Ce qu'on **sait** séparé de ce qu'on **suppose**. | l'adulte |
| **2. Le Strategy Dashboard** (Yu-kai, 5 cases) | Métriques classées (M1, M2…) ; joueurs ; actions désirées dans l'ordre, par phase (Découverte, Premiers pas, Boucle, Fin de jeu), chacune avec sa victoire ; retours qui déclenchent une action ; récompenses (statut, accès, pouvoir, objets). | l'adulte |
| **3. L'expérience visée** (Schell : expérience essentielle ; Fullerton : buts d'expérience) | Pour chaque phase, ce que le joueur doit **ressentir**, dans ses mots à lui (« je suis fort à ça »), et l'essentiel de cette expérience. | l'adulte |
| **4. Les stratégies** | S1, S2… Chacune dit : pour obtenir **telle action désirée** chez **tel avatar**, à **telle phase**, on s'appuie sur **tel Core Drive**, par **tel moyen**, au service de **telle métrique**. Écrites dans `fonctions.md`. | l'adulte |
| **5. Les éléments** | Brainstorm (4 phases × 8 Core Drives), puis le registre `fonctions.md` : chaque élément est relié à une stratégie, noté Puissance × Facilité. **Un élément sans stratégie n'existe pas.** | moi, puis l'adulte |
| **6. La grille** | Chaque élément retenu passe les pièges (section 2) et les questions (section 3). Ce qui ne passe pas est réécrit ou jeté, et on écrit pourquoi. | moi (écrit dans le registre) |
| **7. Le brouillon jouable** | Des écrans qu'on touche, sans moteur de jeu : les 3 premières minutes. L'adulte y joue « dans la peau » d'un avatar. | l'adulte |
| **8. Construire** | Lot par lot : tests, captures regardées, **et** un essai humain à chaque lot jouable. Un retour de l'adulte qui contredit le plan : on revient à la porte concernée. | l'adulte (essais) |

---

## 2. Les pièges des mauvais concepteurs (à vérifier pour chaque élément)

| # | Le piège | D'où vient l'alerte | La question à se poser |
|---|---|---|---|
| P1 | **Le brocoli trempé dans le chocolat** : les maths au centre, le jeu en enrobage ; les maths comme péage avant le plaisir | Bruckman, 1999 ; l'adulte (« le héros, ce sont les maths ») | Vu du joueur, l'angle est-il **un pouvoir** qu'il veut, ou **un contrôle** qu'on lui impose ? |
| P2 | **Expliquer avant de laisser toucher** | Yu-kai (« la pire erreur ») | Le joueur touche-t-il **avant** toute explication ? |
| P3 | **Les murs de texte** : un texte qu'on ne lira pas | Yu-kai ; Andersen et coll., 2012 | Est-ce que ça marche si **personne ne lit** ? |
| P4 | **Se sentir bête** au début | Yu-kai (« déjà perdu ») ; règle n° 1 de l'appli | Un débutant total sait-il quoi faire en 4 secondes, et se sent-il malin ? |
| P5 | **Le Black Hat comme fondation** (peur, perte, rareté) | Yu-kai (« un assaisonnement, pas une fondation ») | Le Black Hat est-il un assaisonnement, après la 1re grande victoire ? (Le garder, mais dosé.) |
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
| P20 | **Lisibilité dys / TDAH** oubliée | règles de l'appli | Une chose qui brille, peu de nombres à la fois, rien d'empilé, la voix ? |

---

## 3. Les questions à se poser sur chaque proposition (les lentilles)

Choisies chez les piliers (Schell, Yu-kai, Lazzaro, Fullerton, MDA) pour ce jeu-ci. Une réponse « je ne sais pas » = une question à l'adulte, ou un essai.

1. **L'expérience** (Schell) : quelle expérience je veux qu'il vive ici ? Qu'en est-il l'essentiel ? Cette proposition la sert-elle ?
2. **Le joueur** (Schell) : quel avatar ? Qu'aime-t-il, qu'attend-il, qu'est-ce qui lui déplairait ?
3. **Le jouet** (Schell) : est-ce amusant à manipuler **même sans but** ?
4. **Le ressenti** (MDA) : quel plaisir parmi les 8 (sensation, imaginaire, histoire, défi, entre potes, découverte, s'exprimer, passe-temps) ? Le joueur part du ressenti, pas des règles.
5. **Les 4 clés** (Lazzaro) : y a-t-il le poing levé après un truc dur (« fiero ») ? de la curiosité ? du sens ? des autres (sans écran en ligne) ?
6. **Les Core Drives** (Yu-kai) : lesquels sont touchés ? White Hat ou Black Hat ? à quelle phase ?
7. **Le choix** : est-ce un vrai choix, avec plusieurs bonnes réponses ?
8. **La difficulté** : juste au-dessus de son niveau ? Facile au début, plus aucun hasard ensuite ?
9. **Apprendre sans s'en rendre compte** (l'adulte) : apprend-il en jouant, réutilise-t-il, combine-t-il ?
10. **La variation** (Marton) : ce qui reste et ce qui change sont-ils les bons ?
11. **Le lien avec la vraie vie** (Perkins et Salomon) : coller, faire le pont ?
12. **Le cours** : quelle notion, dite avec les mots du prof, quand elle arrive sur la copie ?

---

## 4. Comment je travaille avec l'adulte

- **Creuser avant d'agir** : je reformule avec un exemple ; je pose des questions ouvertes ; un mot qui peut se lire de 2 façons = une question.
- **Ne jamais présenter une phrase ou un écran comme décidé** quand c'est un exemple pour comprendre.
- **Citer ses mots exacts** (jamais les résumer en les changeant).
- **L'adulte joue à la place des joueurs** : ce qu'il ne comprend pas, un élève ne le comprendra pas non plus. C'est un résultat d'essai, pas une question à lui poser.
- **Tout ce qui est décidé** va dans le bon fichier, et l'ancien texte qui le contredit est corrigé (P14).
- **Sécurité** : rien de l'élève (photos, prénom, copie) dans le dépôt public ; jamais de jeu en ligne.

---

## 5. Ce qui est vérifié par un test

`cd source/jeu && node tests/strategie.js` :
- chaque élément **retenu** de `fonctions.md` a : une stratégie qui existe, une métrique qui existe, un ou plusieurs avatars connus, un ou plusieurs Core Drives (CD1 à CD8), une phase connue, une action désirée, la grille passée (date), la validation de l'adulte (date) ;
- chaque stratégie retenue sert au moins une métrique qui existe ;
- aucun élément retenu n'a « en ligne » ni « classement public » dans son nom ou son moyen (P17).

Le test ne juge pas si une idée est bonne. Il empêche seulement qu'un élément entre dans le jeu **sans sa stratégie**.
