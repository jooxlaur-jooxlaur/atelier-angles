# Porte 7 : le brouillon jouable (11 décembre 2026) — à juger par l'adulte

**Pas déléguée** : c'est l'adulte qui l'essaie et la valide (« je juge au brouillon »).

---

**Porte :** 7. Ouverte : porte 6 validée (déléguée, `fiches/porte-6.md`).

**Ce que j'ai compris de sa demande :** « Toi, je juge au brouillon » : il essaie, puis valide ou fait tout refaire. Le brouillon montre **les 3 premières minutes, puis une boucle** (`methode.md`, porte 7), avec les éléments du lot 0.

**Pour qui :** l'adulte joue **dans la peau** de A1 (l'élève) : sans lire, en touchant.

**Ce qu'il y a dedans** (`source/jeu/brouillon.html` → `jeu/brouillon.html`) :
1. **Le jouet en X** (E20) : 2 droites à faire tourner ; les angles d'en face ont la même couleur. Aucun mot. Un doigt dessiné montre le geste après 3 s sans rien faire. ▶ arrive quand on a joué un peu.
2. **Niveau 1** : couleurs encore là, un trou dans le brouillard. On prend l'angle d'en face, on le fait tourner d'un demi-tour, on lâche : il claque dans le trou (E21, E14, E26).
3. **Niveau 2** : plus de couleurs (la 1re grande victoire visée). Un raté ouvre le brouillard : on voit le trou et sa pièce (E15) ; puis la figure tourne un peu (pas d'ajustement à l'œil). Après 2 ratés, une piste : le brouillard prend la couleur de son angle d'en face ; la réussite qui suit ne compte pas comme « sans aide ».
4. **Niveau 3** : 3 droites. **Niveau 4** : 2 trous.
5. **Niveau 5** : la demi-lune (ligne droite) : on la pose sur une droite, on enlève l'angle qui est déjà là, le reste tombe dans le trou.
6. **La boucle** : des niveaux tirés (demi-tour, demi-lune, mélange), 5 points par série. Les pouvoirs (icônes en haut) s'allument quand une relation est réussie sans aide sur 2 figures différentes.
7. Tout est gardé sur l'appareil ; rechargé = on reprend. Menu ≡ → « Pour l'adulte » : ce qu'on cherche à savoir et les chiffres (coups, ratés, ratés suivis d'un nouvel essai : M2).

**Quelle stratégie ça sert :** S1, S2, S3, S4 (en partie), S5, S6 (2 chemins : demi-tour ou demi-lune), S7, S9, S10.

**Pièges vérifiés :** P2, P3 (aucun mot avant de toucher : vérifié par le test) ; P16 (la pièce lâchée part, la figure tourne après un raté) ; P21, P22 (on peut rater ; on voit pourquoi ; rien de perdu) ; P20 (on touche et on glisse, pas de précision au degré ; boutons de 44 px au moins).

**Questions (section 3) qui n'ont pas de réponse — ce que l'essai doit dire :**
1. Sais-tu quoi faire **sans explication**, à chaque écran ?
2. Le jouet en X amuse-t-il **sans but** ?
3. Le niveau 2 (sans couleurs) donne-t-il « je suis fort à ça » ?
4. Un raté donne-t-il **envie de réessayer** ?
5. Est-ce **trop calme** pour un ado qui aime Fortnite et Rocket League (le contre-avis de la porte 6) ?
6. Limites connues, à juger :
   - le brouillard épouse le trou : on peut deviner sa taille à l'œil ;
   - avec la demi-lune, on ne peut pas se tromper (il n'y a qu'un angle à enlever) ;
   - aucun mot du prof encore (lot 1).

**Faits vérifiés :** `node tests/brouillon.js` (depuis `source/jeu/`) :
- 400 niveaux tirés : total de 360°, angles d'en face égaux, angles de 35° au moins et assez différents pour l'œil, chaque trou a une solution ;
- vrais gestes au doigt à 414, 320 et 896 px couché : jouet, demi-tour, raté puis réessai, 3 droites, 2 trous, demi-lune, rechargement, menu.
- Le test attrape le bug remis exprès (« toute pièce rentre »).
- Captures regardées. Défaut vu et corrigé : le brouillard cachait les voisins.

**Ce que ça change ailleurs :** `jeu/index.html` (le brouillon en premier), `publier.sh` (le copie), `CLAUDE.md`.

**Relecture à froid :**
- Le brouillard couvrait d'abord plus de la moitié de la figure (vu sur les captures, pas par le test) : resserré.
- Un clic perdu sur ▶ après un glissé (vu par le test) : ▶ réagit au doigt qui se lève.
- « Le jouet en X » du menu remettait la progression à zéro : corrigé et testé.

**Contre-avis :** « Un brouillon fait en 1 soirée, sans aucun essai d'élève, risque de répéter l'erreur de MIRAGE : du travail avant d'avoir vu un joueur. » C'est pour ça que la boucle s'arrête ici : rien de plus n'est construit avant ton essai.
