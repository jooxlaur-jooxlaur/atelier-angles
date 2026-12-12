/* Les scènes de l'histoire, en données (étape 1 bis). Le metteur en scène les jouera ; le test de cohérence les lit (tests/histoire.mjs).
   Une scène = { id, m (moment, story.js), place, with (qui est là), mute (presque sans mots), beats }.
   Un temps (beat) :
   - { do: "…" } : ce qu'on voit (mise en scène, jamais affiché) ;
   - { who, t } : une réplique. k = "bulle" (par défaut, 6 mots au plus ; long: 1 = 9), "lettre" / "mot" / "carnet" (écrit, 20 mots par phrase),
     "choix" (un bouton du joueur, 4 mots au plus), "cri" (la foule) ; f = les faits cités (story.js, FACTS) ; tag = l'évolution de Bolt ;
   - { clue: id } : l'indice du coffre est donné ici (story.js, CLUES). {pseudo} = le pseudo du joueur.
   Les commandes elles-mêmes (couper, assembler, les fiches) sont des recettes : elles ne sont pas ici. */

export const SCENES = [
  /* ---------- L'écran d'accueil ---------- */
  { id: "teaser", m: "teaser", place: "atelier", with: ["bolt", "toi"], mute: 1, beats: [
    { do: "La nuit, l'atelier vide. La lumière de la vitrine éclaire la maquette d'escalier." },
    { do: "Bolt sort de veille : son écran s'allume, son antenne clignote." },
    { do: "Il trouve le mot d'Odette sur l'établi, le lit, baisse les épaules." },
    { do: "Il regarde longtemps la casquette accrochée au clou." },
    { do: "Il veut ranger une planche… et toutes les planches tombent." },
    { who: "bolt", t: "Bip… ?" },
    { who: "toi", k: "choix", t: "Entrer" }
  ] },

  /* ---------- Le prologue ---------- */
  { id: "pr.lettre", m: "prologue", place: "atelier", with: ["toi"], beats: [
    { do: "Une enveloppe glissée sous la porte : « Pour toi, qui regardais par la vitrine. »" },
    { do: "Tu tournes le rabat : il s'ouvre, l'ouverture grandit. Un angle, c'est une ouverture." },
    { who: "odette", k: "lettre", t: "Toi qui regardais par ma vitrine," },
    { who: "odette", k: "lettre", t: "Mes yeux sont fatigués. Je pars me reposer chez ma sœur, au bord de la mer." },
    { who: "odette", k: "lettre", page: 2, t: "Je te laisse mon atelier, et Bolt. Il coupe à l'œil : apprends-lui à calculer." },
    { who: "odette", k: "lettre", page: 2, t: "Les yeux se fatiguent, les calculs jamais. Odette" }
  ] },
  { id: "pr.reveil", m: "prologue", place: "atelier", with: ["bolt", "toi"], beats: [
    { do: "Sous le tas de planches tombées, Bolt sort de veille d'un coup, te voit, et sursaute." },
    { who: "bolt", t: "Bip ! Un client ?" },
    { who: "toi", k: "choix", t: "Je suis {pseudo}" },
    { who: "bolt", t: "{pseudo} ! Joli nom !" },
    { who: "bolt", t: "Moi, c'est Bolt. J'ai 2 ans.", f: ["bolt.construit"] },
    { do: "Il montre sa plaque gravée : BOLT. Puis il voit ta lettre, et son antenne baisse : il sait déjà." },
    { who: "bolt", t: "Elle m'a laissé un mot aussi." },
    { who: "bolt", t: "Odette est partie…" }
  ] },
  { id: "pr.coffre", m: "prologue", place: "atelier", with: ["bolt", "toi"], beats: [
    { do: "Dans un coin, un coffre en bois. Un cadenas à 5 molettes graduées en degrés." },
    { who: "odette", k: "mot", t: "Pour plus tard. Mes amis ont les nombres." },
    { who: "bolt", t: "Un coffre ? Il était caché !" },
    { do: "Bolt tourne une molette au hasard. Rien. Il secoue le coffre. Rien." },
    { who: "bolt", t: "À l'œil, ça ne s'ouvre pas.", tag: "bolt-oeil" }
  ] },
  { id: "pr.sais", m: "prologue", place: "atelier", with: ["bolt", "toi"], beats: [
    { do: "Bolt ramasse 2 équerres en bois : une grande aux bords longs, une petite aux bords courts." },
    { who: "bolt", t: "Grande équerre, grand angle !", tag: "bolt-oeil" },
    { do: "Tu poses la petite sur la grande : les 2 coins sont pareils." },
    { who: "bolt", t: "Oh ! Tu sais des trucs, toi !" }
  ] },
  { id: "ca.angle", m: "prologue", place: "atelier", with: ["toi"], beats: [
    { do: "La 1re page du carnet d'Odette : l'angle. 3 façons de le montrer (« Explique autrement »)." },
    { who: "odette", k: "carnet", page: 1, t: "Un angle, c'est une ouverture. Plus c'est ouvert, plus l'angle est grand." },
    { who: "odette", k: "carnet", page: 2, t: "Tourner, c'est aussi faire un angle. Plus on tourne, plus l'angle est grand." },
    { who: "odette", k: "carnet", page: 3, t: "Des bords plus longs ne font pas un angle plus grand. Pose un coin sur l'autre." }
  ] },

  /* ---------- La rampe d'Inès : la 1re commande ---------- */
  { id: "ra.ines", m: "rampe", place: "atelier", with: ["bolt", "toi", "ines", "tom"], beats: [
    { do: "La porte s'ouvre en grand. Inès entre, une planche cassée sous le bras. Tom suit, sa voiture téléguidée à la main." },
    { who: "ines", t: "Ma rampe est cassée !" },
    { who: "ines", t: "Et le tournoi approche !" },
    { who: "ines", t: "Odette n'est pas là ?" },
    { who: "bolt", t: "Partie. Mais on est là !" },
    { who: "toi", k: "choix", t: "Je m'en occupe" },
    { who: "ines", t: "Tout de suite, alors !" }
  ] },
  { id: "ra.oeil", m: "rampe", place: "atelier", with: ["bolt", "toi", "ines", "tom"], beats: [
    { do: "Le plan de la rampe : la planche fait 35° avec le sol. Le coin à couper, de l'autre côté : « ? »." },
    { who: "bolt", t: "Facile ! Ça se voit !", tag: "bolt-oeil" },
    { do: "Bolt coupe à l'œil. La planche ne pose pas à plat : elle bascule." },
    { who: "bolt", t: "Oups. Ça bascule !" },
    { who: "tom", t: "Elle penche, ta rampe, Bolt !" },
    { do: "Inès grimace. Bolt rit de lui-même." }
  ] },
  { id: "ca.degre", m: "rampe", place: "atelier", with: ["toi"], beats: [
    { do: "Pour couper juste, il faut un nombre : la page du degré." },
    { who: "odette", k: "carnet", page: 1, t: "Un tour complet, c'est 360 petits pas. Un petit pas, c'est un degré : 1°." },
    { who: "odette", k: "carnet", page: 2, t: "Un coin droit : 90°. Un demi-tour : 180°, comme « faire un 180 ». Un tour complet : 360°." },
    { who: "odette", k: "carnet", page: 3, t: "Mes gabarits en carton : 45°, 90°, 135° et 180°. Pose-les pour comparer." }
  ] },
  { id: "ra.carnet", m: "rampe", place: "atelier", with: ["bolt", "toi"], beats: [
    { do: "Le carnet d'Odette s'ouvre sur une page : une planche droite, coupée de travers." },
    { who: "odette", k: "carnet", t: "Une coupe dans une planche droite : les 2 angles font 180° ensemble. Un demi-tour." },
    { do: "Tu touches les 2 angles : ils s'allument ensemble et remplissent le demi-tour." },
    { who: "odette", k: "carnet", page: 2, t: "Fais un demi-tour, et coupe-le en 2 morceaux. Les 2 morceaux font toujours 180°." },
    { who: "odette", k: "carnet", page: 3, t: "Recolle le morceau à la planche : le bord redevient droit. Les 2 angles font 180°." }
  ] },
  { id: "ca.soustraction", m: "rampe", place: "atelier", with: ["toi"], beats: [
    { do: "Le calcul du coin, montré de 3 façons." },
    { who: "odette", k: "carnet", page: 1, t: "180°, c'est toute la planche. On enlève le morceau de 35°. Ce qui reste, c'est le coin." },
    { who: "odette", k: "carnet", page: 2, t: "Compte ce qui manque, comme on rend la monnaie : de 35 jusqu'à 180." },
    { who: "odette", k: "carnet", page: 3, t: "Vérifie en recollant : ton coin et le morceau de 35° refont toute la planche." }
  ] },
  { id: "ra.voiture", m: "rampe", place: "skatepark", with: ["bolt", "toi", "ines", "tom"], beats: [
    { do: "La rampe neuve pose à plat. Tom pose sa voiture devant." },
    { who: "tom", t: "Je peux ? Je peux ?" },
    { who: "toi", k: "choix", t: "Lâcher la voiture" },
    { do: "Ralenti : la voiture prend la rampe, saute, vrille, atterrit." },
    { who: "ines", t: "Trop fort !" },
    { who: "tom", t: "Encore ! Encore !" },
    { do: "Un projecteur du skatepark se rallume : 1 sur 4." }
  ] },
  { id: "ra.pourquoi", m: "rampe", place: "skatepark", with: ["bolt", "toi", "ines"], beats: [
    { who: "bolt", t: "Pourquoi 145 ? Dis-moi !" },
    { do: "Les 3 tampons : « Sur le plan », « Toujours vrai », « Donc ». Chaque tampon écrit une ligne de la fiche." },
    { who: "bolt", t: "Je range ça dans ma mémoire !" },
    { who: "ines", t: "Ton atelier, c'est le bazar !" },
    { who: "bolt", t: "C'est… mon rangement." }
  ] },

  /* ---------- Lieu 0 : l'atelier ---------- */
  { id: "at.tri", m: "atelier", place: "atelier", with: ["bolt", "toi"], beats: [
    { who: "bolt", t: "J'ai tout trié. À l'œil !", tag: "bolt-oeil" },
    { do: "Le tas de chutes : des coins pointus, des coins droits, des coins très ouverts, des planches plates. Tout est mélangé." },
    { who: "bolt", t: "Euh… presque trié." }
  ] },
  { id: "ca.estimer", m: "atelier", place: "atelier", with: ["toi"], beats: [
    { do: "Pour trier sans se tromper : la page « estimer »." },
    { who: "odette", k: "carnet", page: 1, t: "Compare avec un coin droit. Plus fermé : l'angle est aigu, pointu comme une aiguille. Plus ouvert : il est obtus." },
    { who: "odette", k: "carnet", page: 2, t: "Pose mes gabarits dessus : 45°, 90°, 135°. On voit entre lesquels est ton angle." },
    { who: "odette", k: "carnet", page: 3, t: "Regarde une horloge. À 3 heures, les aiguilles font un coin droit. À 6 heures, un demi-tour." }
  ] },
  { id: "at.ginette", m: "atelier", place: "atelier", with: ["bolt", "toi"], beats: [
    { do: "Bolt caresse la scie à onglet." },
    { who: "bolt", t: "Je te présente Ginette." },
    { who: "bolt", t: "Ma scie. Elle est timide." }
  ] },
  { id: "at.nommer", m: "atelier", place: "atelier", with: ["bolt", "toi"], beats: [
    { who: "bolt", t: "Passe-moi la pièce ABC !" },
    { do: "Chaque pièce porte des lettres. La lettre du coin est au milieu du nom, comme le jambon dans le sandwich." },
    { who: "bolt", t: "B au milieu ! Je note." }
  ] },
  { id: "ca.nommer", m: "atelier", place: "atelier", with: ["toi"], beats: [
    { do: "La page « nommer un angle »." },
    { who: "odette", k: "carnet", page: 1, t: "Un angle a 3 lettres. La lettre du coin est au milieu, comme le jambon dans le sandwich." },
    { who: "odette", k: "carnet", page: 2, t: "Suis l'angle avec le doigt : un côté, le coin, l'autre côté. Tu lis son nom." },
    { who: "odette", k: "carnet", page: 3, t: "Tourne la pièce : son nom ne change pas. Le coin reste la lettre du milieu." }
  ] },
  { id: "at.rapporteur", m: "atelier", place: "atelier", with: ["bolt", "toi"], beats: [
    { do: "Le rapporteur d'Odette, dans son étui." },
    { who: "bolt", t: "Je te montre. Facile !", tag: "bolt-oeil" },
    { do: "Il pose le centre à côté du coin." },
    { who: "bolt", t: "Hmm. Ça fait 105 ?" },
    { do: "Il recommence : le centre sur le coin, mais il lit l'autre rangée." },
    { who: "bolt", t: "120 ! Ou 60 ?" },
    { do: "Les 4 étapes : le centre sur le coin, le 0 sur un bord, la rangée qui part de 0, lire." }
  ] },
  { id: "ca.rapporteur", m: "atelier", place: "atelier", with: ["toi"], beats: [
    { do: "La page du rapporteur." },
    { who: "odette", k: "carnet", page: 1, t: "4 étapes. La croix sur le coin, le 0 sur un côté. Suis la rangée qui part de ce 0, puis lis." },
    { who: "odette", k: "carnet", page: 2, t: "Il y a 2 rangées de nombres. Suis celle qui part de 0 sur ton côté, de 10 en 10." },
    { who: "odette", k: "carnet", page: 3, t: "Compare avec ce que tu vois. Plus ouvert qu'un coin droit ? Alors c'est plus que 90." }
  ] },
  { id: "at.enseigne", m: "atelier", place: "atelier", with: ["bolt", "toi"], beats: [
    { do: "L'atelier est rangé. L'enseigne « L'atelier d'Odette, depuis 45 ans » se rallume au néon.", f: ["atelier.ouvert"] },
    { do: "Bolt danse." },
    { who: "bolt", t: "Bip bip bip !" },
    { do: "Sur la carte du quartier : le skatepark (1 projecteur rallumé sur 4), 4 autres lieux éteints." },
    { do: "Le grand cahier des plans : des pages grises. La dernière montre un « ? » et la silhouette d'un toit." }
  ] },

  /* ---------- Lieu 1 : le skatepark ---------- */
  { id: "l1.banc", m: "lieu1", place: "skatepark", with: ["bolt", "toi", "ines"], beats: [
    { who: "ines", t: "Le banc des skateurs aussi ?" },
    { who: "bolt", t: "On s'en occupe !" }
  ] },
  { id: "l1.vantard", m: "lieu1", place: "skatepark", with: ["bolt", "toi", "ines"], mute: 1, beats: [
    { do: "Des skateurs admirent la rampe neuve. Bolt bombe le torse." },
    { who: "bolt", t: "C'est moi !" },
    { do: "Inès te regarde, puis regarde Bolt. L'antenne de Bolt baisse." }
  ] },
  { id: "l1.tournoi", m: "lieu1-fin", place: "skatepark", with: ["bolt", "toi", "ines", "tom", "foule"], beats: [
    { do: "Le tournoi de nuit, sous les 4 projecteurs." },
    { do: "Inès tombe. Silence." },
    { do: "Elle se relève, et gagne la manche suivante. Ralenti sur le saut." },
    { who: "foule", k: "cri", t: "{pseudo} ! {pseudo} !" }
  ] },
  { id: "l1.excuse", m: "lieu1-fin", place: "skatepark", with: ["bolt", "toi"], mute: 1, beats: [
    { do: "Bolt revient, une petite pièce dans les mains : un cube de bois aux coins bien droits. Sa 1re pièce enfin réussie." },
    { who: "bolt", t: "Pardon. C'est toi." },
    { do: "Il te le donne. Le cube se pose dans l'atelier." }
  ] },
  { id: "l1.indice", m: "lieu1-fin", place: "skatepark", with: ["bolt", "toi", "ines"], beats: [
    { who: "ines", t: "Odette m'a laissé ça." },
    { clue: "ines" },
    { do: "Un petit dessin : 2 angles collés sur une ligne droite. L'un fait 130°. L'autre : « ? »." },
    { do: "La molette 1 du coffre tourne sur 50. Clic." }
  ] },

  /* ---------- Lieu 2 : le basket ---------- */
  { id: "l2.matin", m: "lieu2", place: "atelier", with: ["bolt", "toi"], beats: [
    { do: "Le matin, l'atelier a changé : des copeaux neufs, la lumière restée allumée." },
    { do: "Un petit morceau de bois sur l'étagère, coupé presque juste." },
    { do: "L'antenne de Bolt clignote très vite." },
    { who: "bolt", t: "Moi ? Rien vu !" }
  ] },
  { id: "l2.malik", m: "lieu2", place: "basket", with: ["bolt", "toi", "malik"], beats: [
    { do: "Coach Malik, sifflet au cou, devant le panneau qui penche." },
    { who: "malik", t: "3, 2, 1… à côté." },
    { who: "malik", t: "Ce panneau penche." },
    { who: "malik", t: "L'équipe ne peut plus s'entraîner." },
    { who: "bolt", t: "Je mesure ?", tag: "bolt-mesure" }
  ] },
  { id: "l2.equerre", m: "lieu2", place: "basket", with: ["bolt", "toi", "malik"], beats: [
    { who: "bolt", t: "Ce coin a l'air droit !", tag: "bolt-oeil" },
    { do: "L'équerre dans le coin : il y a du jour." },
    { who: "bolt", t: "Ah. Du jour." }
  ] },
  { id: "l2.souvenir", m: "lieu2", place: "basket", with: ["bolt", "toi", "malik"], beats: [
    { who: "malik", t: "Ce panneau, Odette l'a fait." },
    { who: "malik", t: "Il y a 25 ans.", f: ["malik.panneau"] },
    { who: "malik", t: "J'avais 13 ans.", f: ["malik.enfant"] },
    { do: "3 images : un garçon qui tire à côté, qui recommence, qui marque." },
    { who: "malik", t: "J'ai appris à tirer ici." }
  ] },
  { id: "l2.dunk", m: "lieu2-fin", place: "basket", with: ["bolt", "toi", "malik"], beats: [
    { do: "Le dunk au ralenti : le panneau tient, le filet tremble." },
    { who: "malik", t: "Encore une fois !" }
  ] },
  { id: "l2.indice", m: "lieu2-fin", place: "basket", with: ["bolt", "toi", "malik"], beats: [
    { who: "malik", t: "Odette m'a confié ça." },
    { clue: "malik" },
    { do: "Un dessin : un coin droit coupé en 2. L'un fait 25°. L'autre : « ? »." },
    { do: "La molette 2 tourne sur 65. Clic." }
  ] },

  /* ---------- Lieu 3 : le parc ---------- */
  { id: "l3.matin", m: "lieu3", place: "atelier", with: ["bolt", "toi"], beats: [
    { do: "Un 2e morceau de bois sur l'étagère, coupé plus juste." },
    { who: "bolt", t: "Un fantôme bricoleur ?" }
  ] },
  { id: "l3.diallo", m: "lieu3", place: "parc", with: ["bolt", "toi", "diallo"], beats: [
    { do: "M. Diallo, grand manteau, près du vieux chêne. La barrière en X est cassée." },
    { who: "diallo", t: "Le chêne a le temps." },
    { who: "diallo", t: "Il a 100 ans.", f: ["chene.age"] },
    { who: "diallo", t: "Je le soigne depuis 30 ans.", f: ["diallo.gardien"] },
    { who: "diallo", t: "L'orage revient. Tout ira bien." }
  ] },
  { id: "l3.calcul", m: "lieu3", place: "parc", with: ["bolt", "toi", "diallo"], beats: [
    { who: "bolt", t: "Je calcule ! 180 + 30 !", tag: "bolt-calcul-faux" },
    { who: "bolt", t: "210 ? Plus qu'un demi-tour…", tag: "bolt-calcul-faux" },
    { do: "Bolt se gratte la tête : il s'est trompé d'opération. Tu lui montres la bonne." }
  ] },
  { id: "l3.orage", m: "lieu3-fin", place: "parc", with: ["bolt", "toi", "diallo"], mute: 1, beats: [
    { do: "L'orage : éclairs, vent, pluie." },
    { do: "Bolt file sous l'établi de chantier et tremble : la rouille lui fait peur." },
    { do: "Tu touches Bolt. Il se calme." },
    { who: "bolt", t: "Merci…" },
    { do: "Le soleil revient. La barrière tient." }
  ] },
  { id: "l3.indice", m: "lieu3-fin", place: "parc", with: ["bolt", "toi", "diallo"], beats: [
    { who: "diallo", t: "Tu vois ? Tout va bien." },
    { who: "diallo", t: "Odette et moi, vieux amis." },
    { who: "diallo", t: "Elle m'a confié ça." },
    { clue: "diallo" },
    { do: "Un dessin : une croix. Un angle fait 40°. L'angle d'en face : « ? »." },
    { do: "La molette 3 tourne sur 40. Clic." }
  ] },

  /* ---------- Lieu 4 : le stade ---------- */
  { id: "l4.matin", m: "lieu4", place: "atelier", with: ["bolt", "toi"], beats: [
    { do: "Un 3e morceau de bois sur l'étagère, coupé tout juste." },
    { who: "bolt", t: "Le fantôme progresse !" }
  ] },
  { id: "l4.nora", m: "lieu4", place: "stade", with: ["bolt", "toi", "nora", "jumeaux"], beats: [
    { do: "Nora, brassard de capitaine. Léo et Lina derrière elle." },
    { who: "nora", t: "Les gradins sont tout tordus." },
    { who: "jumeaux", t: "Tout tordus ! Tout tordus !" },
    { who: "nora", t: "Ces barres ont l'air parallèles." },
    { who: "bolt", t: "Ça se voit !", tag: "bolt-oeil" },
    { who: "nora", t: "Je parie que oui !" },
    { do: "Toi, tu sais : un dessin ne prouve rien." },
    { who: "nora", t: "Ton robot parle beaucoup." },
    { do: "Bolt se vexe : un petit nuage de vapeur sort de son écran." }
  ] },
  { id: "l4.calcul", m: "lieu4", place: "stade", with: ["bolt", "toi", "nora"], beats: [
    { do: "Le plan des gradins : une barre fait 80° avec le poteau. Le coin de l'autre côté : « ? »." },
    { who: "bolt", t: "Je l'ai calculé : 100 !", tag: "bolt-calcul" },
    { who: "bolt", t: "Mais… pourquoi 100 ?" },
    { do: "Bolt calcule juste, mais ne sait pas dire pourquoi. Tu lui expliques avec les tampons." }
  ] },
  { id: "l4.dame", m: "lieu4", place: "stade", with: ["bolt", "toi", "nora", "niveau"], beats: [
    { do: "Une dame fine et droite, un carnet à la main, passe au bord du stade." },
    { do: "Elle regarde les gradins, et range ses lunettes rondes dans sa poche." },
    { who: "niveau", t: "Hm. Pas mal." },
    { do: "Elle repart sans un mot de plus." },
    { who: "nora", t: "C'est qui ?" },
    { who: "bolt", t: "Aucune idée." }
  ] },
  { id: "l4.ola", m: "lieu4-fin", place: "stade", with: ["bolt", "toi", "nora", "jumeaux", "foule"], beats: [
    { do: "La finale. La ola fait tout le tour du stade, puis un feu d'artifice." },
    { who: "jumeaux", t: "Ola ! Ola !" }
  ] },
  { id: "l4.indice", m: "lieu4-fin", place: "stade", with: ["bolt", "toi", "nora"], beats: [
    { who: "nora", t: "Odette m'a confié ça." },
    { clue: "nora" },
    { do: "Un dessin : 2 droites parallèles et une sécante. Un angle fait 75°. L'angle en F : « ? »." },
    { do: "La molette 4 tourne sur 75. Clic." }
  ] },
  { id: "l4.trophee", m: "lieu4-fin", place: "atelier", with: ["bolt", "toi"], beats: [
    { do: "Le soir, à l'atelier. Bolt cache quelque chose derrière son dos." },
    { who: "bolt", t: "Pour toi. Calculé !", tag: "bolt-calcul" },
    { do: "Un trophée en bois, ton pseudo gravé dessus. Les bruits la nuit, c'était lui." },
    { who: "bolt", t: "Avec tes fiches. En cachette !" },
    { do: "Le trophée se pose dans l'atelier. Maintenant, Bolt calcule avant chaque coupe." }
  ] },
  { id: "l4.photo", m: "lieu4-photo", place: "atelier", with: ["bolt", "toi"], beats: [
    { do: "En rangeant l'étagère, Bolt fait tomber une vieille photo coupée en deux." },
    { do: "Odette jeune, en tablier. Au bord de la coupure, une main tient une casquette : la même que celle du clou." },
    { do: "D'une poche, au bord, un bout de lunettes rondes dépasse." },
    { who: "bolt", t: "Odette… et qui d'autre ?" },
    { who: "bolt", t: "Il manque la moitié !" }
  ] },

  /* ---------- Lieu 5 : le marché ---------- */
  { id: "l5.ferreira", m: "lieu5", place: "marche", with: ["bolt", "toi", "ferreira"], beats: [
    { do: "Mme Ferreira, en tablier, un croissant à la main. Son étal n'a plus de toit." },
    { who: "ferreira", t: "Oh, mon chou !" },
    { who: "ferreira", t: "La pluie arrive, et mon toit…" },
    { who: "ferreira", t: "Mes mesures ? Perdues, comme toujours." },
    { who: "ferreira", t: "Mes recettes ? Jamais !" }
  ] },
  { id: "l5.explique", m: "lieu5", place: "marche", with: ["bolt", "toi", "ferreira"], beats: [
    { do: "Un client demande pourquoi le coin du toit fait 50°. Bolt répond avec tes mots." },
    { who: "bolt", t: "Sur le plan : 80° et 50°.", tag: "bolt-explique" },
    { who: "bolt", t: "Toujours vrai : un triangle, 180°.", tag: "bolt-explique" },
    { who: "bolt", t: "Donc 180 − 80 − 50 = 50 !", tag: "bolt-explique" },
    { who: "bolt", t: "Merci, {pseudo} !" }
  ] },
  { id: "l5.croissant", m: "lieu5", place: "marche", with: ["bolt", "toi", "ferreira"], beats: [
    { who: "ferreira", t: "Le 1er croissant du four !" },
    { do: "Elle l'offre à Bolt. Bolt ne mange pas : il le range dans son musée, très fier." }
  ] },
  { id: "l5.etabli", m: "lieu5", place: "atelier", with: ["bolt", "toi"], beats: [
    { do: "À l'atelier, Bolt pousse l'établi pour faire de la place." },
    { do: "Dessous, des lettres gravées dans le bois : M. N." },
    { who: "bolt", t: "M. N. ? C'est qui ?" }
  ] },
  { id: "l5.papier", m: "lieu5-coffre", place: "marche", with: ["bolt", "toi", "ferreira"], beats: [
    { who: "ferreira", t: "Mon papier pour le coffre ?" },
    { who: "ferreira", t: "Perdu ! Oh, mon chou…" },
    { do: "Bolt fouille partout. Le papier est dans un sac à croissants." },
    { who: "bolt", t: "Trouvé ! Plein de miettes." },
    { clue: "ferreira" },
    { do: "Un dessin : un triangle. 2 angles font 60° et 50°. Le 3e : « ? »." },
    { do: "La molette 5 tourne sur 70. Clic. Clac !" }
  ] },
  { id: "l5.coffre", m: "lieu5-coffre", place: "atelier", with: ["bolt", "toi"], beats: [
    { do: "Le coffre s'ouvre." },
    { do: "Dedans : le plan de Bolt, dessiné par Odette. Bolt est fait d'angles, tous tracés avec soin." },
    { who: "odette", k: "mot", t: "Je n'ai pas pu finir tes yeux. Mais tu as maintenant quelqu'un qui calcule." },
    { do: "Et la dernière page du carnet, encore pliée. Elle ne s'ouvre pas." },
    { do: "Bolt regarde ses mains, puis la casquette au clou." },
    { who: "bolt", t: "C'est pour ça… mes yeux." },
    { who: "bolt", t: "Je veux passer mon diplôme !" }
  ] },
  { id: "l5.niveau", m: "lieu5-niveau", place: "atelier", with: ["bolt", "toi", "niveau"], beats: [
    { do: "La dame aux lunettes rondes entre dans l'atelier." },
    { who: "niveau", t: "Je suis Mme Niveau." },
    { who: "niveau", t: "Je juge les chefs-d'œuvre." },
    { who: "niveau", t: "Un chef-d'œuvre prouve tout ton savoir." },
    { who: "niveau", t: "Odette m'a tout appris." },
    { who: "niveau", t: "Bolt, je verrai ton chef-d'œuvre." },
    { who: "bolt", t: "Mon diplôme ? Pour de vrai ?" },
    { do: "Bolt tombe à la renverse d'émotion, puis se relève d'un bond." }
  ] },

  /* ---------- Le diplôme ---------- */
  { id: "di.veille", m: "diplome", place: "atelier", with: ["bolt"], mute: 1, beats: [
    { do: "La nuit d'avant. Bolt ne se met pas en veille : il relit tes fiches, son antenne clignote." },
    { do: "Il regarde la casquette au clou." }
  ] },
  { id: "di.epreuve", m: "diplome", place: "atelier", with: ["bolt", "toi", "niveau"], beats: [
    { who: "niveau", t: "Bolt, montre-moi." },
    { do: "Bolt présente son chef-d'œuvre. Mme Niveau pose ses questions." },
    { do: "Bolt répond avec tes explications. Là où tu ne lui as rien appris, il bloque : tu l'aides." },
    { who: "niveau", t: "Pourquoi ?" },
    { who: "bolt", t: "Toujours vrai ! Grâce à {pseudo}." }
  ] },
  { id: "di.photo", m: "diplome", place: "atelier", with: ["bolt", "toi", "niveau"], beats: [
    { who: "niveau", t: "J'ai quelque chose pour toi." },
    { do: "Mme Niveau sort une moitié de photo, et la colle à celle de Bolt : la photo est entière." },
    { who: "niveau", t: "Ici, c'est moi." },
    { who: "niveau", t: "J'avais 16 ans.", f: ["niveau.debut"] },
    { who: "niveau", t: "J'étais l'apprentie d'Odette." },
    { who: "niveau", t: "Il y a 40 ans.", f: ["niveau.apprentie"] },
    { do: "Sur la photo, elle tient la casquette : celle des fins d'apprentissage chez Odette." }
  ] },
  { id: "di.casquette", m: "diplome", place: "atelier", with: ["bolt", "toi", "niveau"], mute: 1, beats: [
    { do: "Mme Niveau décroche la casquette du clou. Elle pose la casquette sur la tête de Bolt." },
    { do: "Bolt ne bouge plus. Son écran affiche un cœur." },
    { who: "bolt", t: "Bip…" }
  ] },

  /* ---------- La fête ---------- */
  { id: "fe.fete", m: "fete", place: "quartier", with: ["bolt", "toi", "ines", "tom", "malik", "diallo", "nora", "jumeaux", "ferreira", "niveau", "foule"], beats: [
    { do: "La fête du quartier. Tout le monde est là, avec ce que tu as fabriqué." },
    { do: "Grand feu d'artifice." },
    { who: "jumeaux", t: "Ola ! Ola !" }
  ] },
  { id: "fe.odette", m: "fete", place: "quartier", with: ["bolt", "toi", "odette"], beats: [
    { do: "Une voiture s'arrête. Odette descend." },
    { who: "odette", t: "Mon atelier… et mon Bolt !" },
    { who: "bolt", t: "Odette ! J'ai mon diplôme !" },
    { who: "odette", t: "{pseudo}, merci." }
  ] },
  { id: "fe.enveloppe", m: "fete", place: "quartier", with: ["bolt", "toi", "odette"], beats: [
    { do: "Odette déplie la dernière page du carnet : c'est le dos de l'enveloppe, dessiné en grand." },
    { do: "Ses plis cachent tous les angles du chapitre. Tu les retrouves un par un." },
    { who: "odette", t: "Tout était déjà dans la lettre." },
    { who: "odette", t: "Il fallait juste apprendre à le voir.", long: 1 }
  ] },

  /* ---------- Après ---------- */
  { id: "ap.plan64", m: "apres", place: "atelier", with: ["bolt", "toi", "odette"], beats: [
    { do: "La dernière page du cahier des plans s'éclaire : la maquette de l'atelier d'Odette." },
    { who: "odette", t: "Ton chef-d'œuvre à toi." },
    { who: "odette", t: "Elle ira dans la vitrine." },
    { do: "À côté de l'escalier d'Odette." }
  ] }
];
export const SC = Object.fromEntries(SCENES.map(s => [s.id, s]));
/* Les répliques d'une scène, prêtes pour le metteur en scène (le pseudo posé). */
export function sceneLines(id, vars = {}) {
  const s = SC[id]; if (!s) throw new Error("scène inconnue : " + id);
  return s.beats.filter(b => b.t && b.who).map(b => ({ ...b, t: b.t.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? String(vars[k]) : m)) }));
}
