# Journal du travail autonome (nuit du 9 au 10 décembre 2026)

Décision de l'utilisateur (9 décembre, nuit) : « enchaîne sans attendre mon avis » (wireframes → style → construction du nouveau Tableau).
Ses conditions : vérifier après chaque création (oubli, erreur, incohérence) ; ne jamais foncer tête baissée ; tester de mon côté et choisir le plus cohérent.

Ce qui ne bouge pas : les 2 points absolus (aucune étape manquante ; jamais se sentir nul), rien de l'élève ni du prof dans le dépôt, pas de nouvel artifact, fichiers générés jamais modifiés à la main.

Le geste du labo n'est pas encore tranché (essai de D pas fait) : le Tableau garde les 4 façons en réglage, départ provisoire A (rien ne bouge par accident) jusqu'à l'essai.

Précision de l'utilisateur (même soir) : « Tu peux bien sûr modifier directement les applications. » → les wireframes ne sont plus un passage obligé : je construis dans le Tableau (`proto/`) et l'appli, par tranches testées ; un croquis seulement quand un écran est vraiment nouveau.

## Tours
(une entrée par tour : ce qui est fait, vérifié comment, ce qui reste, ce que l'utilisateur doit regarder sur sa tablette)

### Tour 1 (nuit du 9 au 10) : P2 bis, ce qui ne se voit pas
- **Guide du livre gardé au rechargement** (une tablette en veille recharge souvent la page) : « Reprendre à l'étape N » revient, sur la même étape, seulement si la figure est la même. Quitter / Terminer / « Plus tard » l'oublient ; figure changée, sauvegarde abîmée ou de plus de 7 jours : rien.
  - Erreur trouvée par le test : ma 1re « signature » de figure était en pixels de l'écran (elle change avec la vue) → jamais de reprise. Prise sur la figure elle-même.
  - Test `tests/guide-garde.js` (414, 320) ; bug remis (pas de restauration) : attrapé.
- **« Texte plus grand » de l'appli passe dans le Tableau** (lettres, mesures, consigne), en direct et au rechargement ; les boîtes de placement grandissent avec (aucun chevauchement : tout le détecteur `proto.js` repassé en grand, 170 vérifications).
  - Constat trouvé : en grand, téléphone couché, la consigne faisait 4 lignes et mangeait la figure → plus large, 2 lignes.
  - Bug remis (pas de suivi en direct) : attrapé.
- Tests voisins rejoués : guide, livre, banc du livre, navigation, prep1 : OK.
- Reste de P2 bis : noms de droites (d) compris par le guide (tour suivant).

### Tour 2 : noms de droites (d), (d'), (∆)
- **Pourquoi** (top 1) : beaucoup d'exercices du livre disent « (d) et (d') sont parallèles » sans lettre aux bouts des droites ; le guide refusait (« un point utile n'a pas de lettre »).
- **Fait** : Renommer → toucher une droite → (d), (d'), (d''), (d1)… (∆) en boutons ; nom écrit à côté de sa droite ; échange si pris ; « Sans nom » ; « On sait : (d) // (d') » ; le guide l'utilise.
- **Vérifié** : `tests/e5.js` 30/30 (414, 320, au doigt : nommer, échanger, Sans nom, Annuler, rechargement, effacer, toucher un point, figure plus petite) ; bug remis (résumé qui ignore le nom) : attrapé. Banc du livre : 7e exercice « (d) // (d'), sécante (∆), â, b̂ » de bout en bout, rédaction « (d) // (d'). / b̂ et â sont alternes-internes. / b̂ = â = 64°. ».
- Défauts trouvés en regardant les captures : « ou tape-la : » restait affiché pour une droite (rien à taper) → caché.
- **Constat pour plus tard (rédaction, pas de ce tour)** : partout, la mesure donnée n'est pas dans « On sait que » mais dans « Donc » (« (AB) // (CD). … Donc ^CJE^ = ^BIF^ = 62°. »). Le prof écrit « On sait que â = 64° et (d) // (d'). » (CLAUDE.md, corrections du 7 décembre). À regarder avec `tests/lot4.js` avant de toucher `fxText`.

### Tour 3 : plan des tranches + T1 « arriver et être aidé au bon moment »
- Plan de construction écrit : `tableau-v2.md` section 10 bis (T1 à T10, chacune testée et publiée).
- **T1** :
  - 1er lancement = feuille vide + carte de départ (photo, galerie, dessiner), plus jamais la figure d'exemple de quelqu'un d'autre ; tant que la carte est là, c'est la seule consigne (celle du bas attend).
  - « Aide-moi à trouver » n'apparaît que quand un « ? » existe (avant, il était là et refusait : « je n'ai pas su faire ») ; avant, le résumé dit « On cherche : Montrer l'angle cherché » (outil Angle pris, la consigne dit : 3 fois, « ? » rose).
  - « 45° » → « Mesures » (un mot, pas un nombre qu'on prend pour une mesure de la figure) ; son message rappelle que mesurer n'est pas une preuve.
  - ⋯ : plus de texte de développeur ; « Ta figure (E, F…) » → « Exemple : la figure E, F, G, H ».
- Constat trouvé sur la capture : 2 consignes à la fois au départ (la carte + « Touche un point… ») → corrigé.
- **Vérifié** : proto.js 171 OK (414, 320, 896 couché ; nouvelle section 0 = 1er lancement), `BIG=1` OK, e1 à e5 OK, guide, guide-garde, livre, banc-livre, nav OK. Bug remis (bouton du guide montré sans « ? ») : `guide.js` attrape (4 échecs).
- Faux échec trouvé à 896 px : le « point vide » du test tombait sur la 🔍 (le bouton « Mesures », plus large, l'a poussée). Le test cherche maintenant un point sans 🔍 ni bouton dessous. Pas un bug de l'appli.
- Captures 320 et 414 regardées : au départ, une seule consigne, un seul bouton principal (« Prendre la photo »).
- **T1 fait, publié.**
