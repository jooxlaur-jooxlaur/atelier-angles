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
