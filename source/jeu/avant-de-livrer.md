# Avant de livrer un morceau du jeu : la liste à cocher

> Écrite le 16 décembre 2026. Pourquoi : les erreurs à ne pas refaire étaient déjà notées (`CLAUDE.md`, la Boîte à jeux), et je les ai refaites dans la course 0.3. La cause : je les lisais au début, je ne les contrôlais pas à la fin, et mes robots ne mesuraient que la lisibilité. L'adulte : « tu as carte blanche, créativité absolue… mais pas pour faire des erreurs (à moins que ça serve le jeu) ».
> Règle : **chaque erreur déjà vue devient un contrôle**. Soit le robot la vérifie (partie A), soit j'y réponds par écrit, avec la preuve, dans le compte rendu (partie B). Une case que je ne peux pas cocher se dit à l'adulte, elle ne se cache pas.

## A. Ce que le robot vérifie tout seul (`pour-tous/tests/commun.js`, à chaque photo)

| Erreur déjà faite | Le contrôle |
|---|---|
| Textes trop petits, hors écran, qui se chevauchent, à moitié sous un bouton ; boutons trop petits | `look()` : textes ≥ 16 px, boutons ≥ 44 px, aucun texte sur un autre |
| « Les mesures d'angle notées à 3000 km de l'angle » | le garde-fou : chaque nombre d'angle déclare son point (`anchor`), le robot mesure la distance |
| « Pourquoi il y a marqué 35 ici ? pourquoi un demi-cercle ? un petit carré ? » | le garde-fou : rien n'est dessiné avant d'avoir été présenté (`intro` / `use`) |
| 2 nouveautés en même temps | le garde-fou : jamais 2 `intro` au même moment |
| « Les phrases apparaissent trop vite » | `reste()` : le robot ne touche à rien 12 s, la phrase doit être encore là |
| L'œil ou le hasard résout ce que le nombre doit résoudre | « le tricheur » : dans chaque moment à nombre, le robot vise au hasard et doit tomber |
| Recopier le nombre affiché fait passer | le robot recopie le nombre : il doit tomber, avec le bon pourquoi |
| Bloqué, ou « faux » sans le pourquoi | chaque chute : le pourquoi lié à la réponse ; 2e : une aide de plus ; 3e : « PAS GRAVE » + la réponse |
| Le robot joue comme quelqu'un qui sait | la 1re partie du robot est celle du **débutant** (il attend, il appuie sans rien faire, il se trompe de toutes les façons connues) |
| Une figure fausse, ou un nombre en trop | `tests/fabricant.js` (le fabricant de figures, sans écran) |

Un nouveau morceau = un robot qui commence par `require("./commun")` et un jeu assemblé avec `pieces/garde.js`.

## B. Ce que j'écris dans le compte rendu (le robot ne peut pas le voir)

1. **Le joueur zéro.** Pour chaque chose à l'écran : par quel geste du joueur est-elle née, ou à quel moment a-t-elle été présentée ? (une ligne par chose)
2. **Réussir sans savoir pourquoi.** À quels moments est-ce possible ? (chaque moment où l'œil peut vérifier doit être voulu, et suivi d'un moment où il ne le peut plus)
3. **Le plaisir d'abord.** Sans les maths, le geste amuse-t-il encore ? Sans les maths, peut-on gagner ? (il faut : oui, puis non)
4. **Les mots.** Je n'écris jamais « découvert » ou « compris » pour un moment où le jeu donne la consigne ou affiche la règle. « Citer n'est pas faire découvrir. »
5. **Les planches regardées.** Lesquelles (320, 414, couché), et ce que j'y ai vu de mes yeux.
6. **Ce qui ne va pas encore.** Au moins une chose. « Tout va bien » tout seul = je n'ai pas regardé.
7. **La grille « Envie »** (`CLAUDE.md`).
8. **Présenté n'est pas compris** (l'adulte sur le début 0.1 : le petit carré, la peinture, « 55 + 35 = 90 », le croquis : vus, pas compris). Pour chaque objet et chaque nombre : quel geste du joueur lui donne son **sens**, et à quel moment le joueur en a **besoin** ? Si la réponse est « le jeu l'affiche », c'est une citation : à refaire.

9. **Rien n'a disparu** (19 décembre : en branchant le rebond, un remplacement de bloc a effacé l'écran de la piste libre ; la vérification de syntaxe n'a rien vu). Après tout changement dans un fichier commun (`debut.js`, `pieces/`), **tous** les robots qui jouent ce fichier sont relancés, pas seulement celui du morceau nouveau.

- **Les tailles d'écran** : les robots jouent aussi à 393 × 695 (le téléphone de l'adulte, pris dans son journal du 20 décembre). Un journal qui montre une taille pas encore essayée = l'ajouter à `tests/commun.js`.
- **Ce qui est hors de l'écran** (journal du 20 décembre : 12 angles allumés pour 4, la 4e cible était ailleurs) : si le but du moment peut être hors de la vue, quelque chose à l'écran dit **qu'il en reste** et **où**.
- **Chaque toucher se voit** (ses mots : « je ne savais pas si le clic précédent avait été pris en compte ») : un bouton touché change à l'œil, sans compter sur le son.
- **Ce qui revient souvent ne se lit pas** (ses mots, 20 décembre : « ça devenait lassant quand ça apparaissait à chaque étape, donc moins envie de lire ») : une question posée à chaque pas avec des boutons à lire finit par ne plus être lue. Ce qui doit devenir un réflexe se fait par un geste sur le dessin, et ne revient pas à chaque fois. La question posée ne souffle pas sa réponse (le robot `reflexe.js` le contrôle pour la règle).

## C. Après l'essai de l'adulte

- D'abord **lui poser des questions** (ce qu'il a compris, fait, ressenti), courtes, une idée par question. Le journal dit ce qui a été validé, pas ce qu'il a pensé.
- Puis : « le squelette est-il faux ? » avant toute retouche.
- Ses mots exacts vont dans `fiches/porte-7.md`.
