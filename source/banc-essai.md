# Banc d'essai — outils de maths existants (8 décembre 2026)

But : ne plus réinventer. Regarder ce que font les outils connus, **butiner** ce qui marche, et choisir la base du nouveau Tableau.
Méthode : chaque outil ouvert en vrai, taille iPhone XR (414 × 896), captures regardées ; licences lues à la source.
Les captures ne sont pas dans le dépôt (sites des autres) : elles restent dans la conversation.

## 1. Le test qui tranche : ta figure EFHG dans GeoGebra
- Même figure que la capture de l'utilisateur (triangle ABC + quadrilatère EFHG + I + D), toutes les mesures d'angles.
- **GeoGebra est illisible aussi** : mesures empilées sur E, G, H, I, même zoomé ×2,5.
- Conclusion : personne ne place bien les mesures d'une petite figure serrée. Ce n'est pas un détail qu'on a raté : c'est **à nous** de le résoudre (et de faire mieux que la référence).

## 2. Outil par outil : ce qu'on butine
| Outil | Ce qu'il fait bien | Ce qu'on prend | Limite | Licence |
|---|---|---|---|---|
| **GeoGebra Géométrie** | Sur téléphone : figure en haut, **tiroir d'outils en bas** (6 « Basiques », icône + mot), ⌂ « recentrer », ↶ ↷ en haut à gauche, zoom 2 doigts | Le tiroir en bas avec des mots ; ⌂ ; ↶ ↷ toujours au même endroit | Étiquettes empilées (test 1) ; tout vient de geogebra.org (hors ligne = gros paquet) ; noms α, β… | Gratuit non commercial, en citant GeoGebra ; code source EUPL |
| **apigeom** (Coopmaths, Forge de l'Éducation nationale) | Fait pour le collège français : **points en croix ×**, codages, mesurer un angle ; **2 profils** : « École » (palette simplifiée) et « Collège » ; appli hors connexion | Les conventions du cahier (croix, codage) ; l'idée de 2 profils (élève simple / adulte complet) | 45 outils d'un coup en mode Collège ; noms déplacés **à la main** (« Déplacer le nom d'un point ») | AGPL-3.0 (libre ; un emprunt de code rendrait l'appli AGPL) |
| **tldraw / Excalidraw** | Feuille **infinie** : glisser, zoom 2 doigts, « tout voir » ; **une seule barre en bas** de 8 icônes ; ↶ ↷ | La feuille infinie ; la barre unique en bas ; le geste « glisser le vide = bouger la feuille » | Pas de géométrie (pas de mesure d'angle) | tldraw : licence propre (filigrane) ; Excalidraw : MIT |
| **JSXGraph** (université de Bayreuth) | Moteur de géométrie dynamique : points, droites, croisements, angles, glisser au doigt, zoom, s'adapte à la fenêtre ; **un seul fichier de 1 Mo, hors ligne** | **Le moteur** (on ne refait plus les gestes ni le zoom à la main) | Interface et étiquettes basiques : à nous de faire | MIT (ou LGPL) |
| **PhET** (Univ. du Colorado) — fractions | Pièces à glisser, droite graduée qui suit, presque pas de texte, retour immédiat | Pour les fractions : « on manipule, le nombre suit » | Pas pour nos angles | Simulations CC BY 4.0 ; code GPLv3 / MIT |
| **Mathigon Polypad** — barres de fractions | Tuiles à superposer et couper ; très intuitif sur ordinateur | Pour les fractions : superposer 2 barres pour comparer | Sur téléphone : fenêtres d'accueil, barre minuscule | Propriétaire (Amplify) |
| **MathsMentales** | Automatismes en diaporama, données au hasard, sans inscription | Pour les fractions : un mode « diaporama » pour la classe (projeté) | Pas de manipulation | Libre (Forge) |
| **Labomep** (Sésamath) | Parcours du prof, remédiation | Rien de neuf pour nous (notre Préparer le contrôle fait pareil, sans compte) | Compte enseignant obligatoire | — |
| **Math Learning Center** (apps Fractions) | Modèles de fractions | — | Pas faite pour téléphone (affichage d'ordinateur) | — |

## 3. Pour les élèves dys et TDAH (références)
Les 4 comptent, et pour des applis de maths **la dyscalculie et la dyspraxie d'abord** :
- **Dyscalculie** (le sens des nombres) — INS HEA, « Aménagements pour un élève dyscalculique » :
  - manipuler du concret plutôt que des dessins figés → nos figures qu'on bouge, le Tableau ;
  - **2 formes du nombre** (chiffres + mots) → la voix lit la mesure (« trente-quatre degrés ») ;
  - **code couleur** → l'arc et sa mesure de la même couleur ; haut orange / bas bleu (fractions) ;
  - distinguer erreur de calcul et erreur d'écriture → `calcDiag`, `whyNum` ;
  - calculatrice et aide-mémoire autorisés → calcul accepté dans les cases, bulles 💡, fiche mémo ;
  - réduire la quantité → peu de nombres à la fois à l'écran (mesures qui se cachent quand ça déborde), contrôle blanc réglable ;
  - pas de course contre la montre → le minuteur des fractions est éteint par défaut (vérifié) ;
  - des mesures entières (34°, jamais 33,8°), écrites en grand.
- **Dyspraxie** (le geste et l'espace) — Éduscol + recherche (académie de Lyon) : **séparer la notion du tracé** ; donner tôt un logiciel de géométrie adapté. Recopier une figure est très coûteux (guides PAP) → photo de l'exercice, « Mettre au propre », instruments aimantés. Cibles de toucher grandes.
- **Dyslexie** (la lecture) — guide de style de la British Dyslexia Association (2023) : police sans empattement assez grande, phrases courtes, consignes claires, pas d'abréviation sans l'écrire en entier.
- **TDAH** (l'attention) : un seul chemin à l'écran, rien qui clignote ou s'ouvre tout seul, retour immédiat.
- Tailles de toucher : WCAG 2.2 (24 px minimum, 44 px conseillé), Apple (44 pt).
- Grille des 10 règles d'ergonomie de Nielsen (état visible, contrôle, cohérence, prévention des erreurs, reconnaître plutôt que se souvenir…).

## 4. Décision : base du nouveau Tableau
- **Moteur : JSXGraph** (libre, hors ligne, 1 Mo, gestes et zoom éprouvés).
- **Interface butinée** :
  - tldraw / Excalidraw : feuille infinie, une barre en bas ;
  - GeoGebra : outils avec des mots, ⌂, ↶ ↷ ;
  - apigeom : points en croix, profils élève / adulte.
- **Ce que personne ne fait, et que nous faisons** : les mesures qui **se cachent quand elles ne tiennent pas et reviennent quand on zoome** (comme les noms de rues d'une carte), et **toucher un point = ses angles**, en grand.
- Pourquoi pas GeoGebra comme base : illisible sur la figure de l'utilisateur, dépend de geogebra.org, peu de prise sur la place des étiquettes.
- Pourquoi pas apigeom comme base : mêmes étiquettes à la main ; AGPL. Reste la référence pour les conventions françaises.

## Sources
- GeoGebra, licence : https://www.geogebra.org/license
- apigeom : https://coopmaths.fr/apigeom/ — code : https://forge.apps.education.fr/coopmaths/apigeom (AGPL-3.0)
- JSXGraph : https://jsxgraph.org (paquet npm `jsxgraph` 1.14.4, MIT OR LGPL-3.0)
- PhET, licences : https://phet.colorado.edu/en/licensing/html
- MathsMentales : https://mathsmentales.net/
- Éduscol, accessibilité en maths : https://eduscol.education.gouv.fr/6861/accessibilite-et-handicap-en-mathematiques-au-college-et-lycee
- Dyspraxie et géométrie (académie de Lyon) : https://maths-plus.edu69.ac-lyon.fr/wp-content/uploads/sites/92/2024/10/LE-MOT-DU-CHERCHEUR-dyspraxie-et-difficultes-mathsV2.pdf
- INS HEA, aménagements dyscalculie : https://ecole.ac-nice.fr/ash-06/wp-content/uploads/2018/04/INS_HEA_-_Amnagements_pour_un_lve_dyscalculique-1.pdf
- British Dyslexia Association : https://www.bdadyslexia.org.uk/advice/educators/teaching-for-neurodiversity/creating-dyslexia-friendly-resources
