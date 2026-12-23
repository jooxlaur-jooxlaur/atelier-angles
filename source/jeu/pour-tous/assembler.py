"""Assemble un jeu depuis les pièces communes (pieces/) et son fichier à lui.
   python3 assembler.py debut   ->  debut-180.html   (puis publier.sh le copie dans jeu/ avec la police)
   Les pièces : tete.html (page, couleurs, sauvegarde), son.js, base.js (écran, petits outils), garde.js (le garde-fou),
   texte.js (textes et boutons notés pour le robot), rider.js, journal.js (?journal)."""
import sys, io
JEUX = {
    "debut": dict(
        source="debut/debut.js", avant=["film/film.js", "miroirs/bande.js", "plan/plan.js", "radio/radio.js", "menu/menu.js"], sortie="debut-180.html", titre="180 · le début (essai)", cle="angles-180-debut", version="0.30", nom="LE DÉBUT",
        aria="180, le début : ton rider s'arrête sur un plateau. Fais-le tourner (au doigt, à la souris, ou avec les flèches du clavier), puis ROULE (touche Entrée).",
        entete="""/* ================= 180 · LE DÉBUT (essai, 16 décembre 2026) =================
   Pourquoi : l'adulte a joué la course 0.3 « dans la tête du joueur » qui ne connaît rien aux angles : « pourquoi il y a marqué 35 ici ?
   pourquoi une sorte de demi-cercle ? pourquoi un petit carré ? », « les phrases apparaissent trop vite », « j'ai eu une bonne réponse
   mais je ne savais pas pourquoi […] j'ai voulu arrêter plusieurs fois ». Et : « citer quelque chose n'est pas faire découvrir ».
   L'ambition (ses mots) : comme une application achetée, qui amène « de incompétence totale à maîtrise, voire expert ».
   Ce morceau est le tout début de ce chemin (2 à 3 minutes). Ses règles :
   1. le plaisir d'abord : on fait tourner son rider, on roule, on pose un 180 et un 360 ;
   2. rien n'apparaît tout fait : la trace du virage naît du geste, le compteur se ramasse, le petit carré naît du quart de tour ;
   3. le jeu attend : aucune phrase ne part toute seule (SUITE, ou toucher l'écran) ;
   4. le nombre devient nécessaire : dans le brouillard, seul le virage dit par le rider tombé fait passer ;
   5. le Coin est montré en le faisant (mon virage + sa peinture = le coin), puis demandé une fois sans le voir (le croquis).
   Rien n'est gardé sur l'appareil, sauf le son, « moins d'effets » et le journal de l'adulte (?journal). */"""),
}
nom = sys.argv[1]; J = JEUX[nom]
lire = lambda f: io.open(f, encoding="utf-8").read()
tete = lire("pieces/tete.html")
for k, v in [("@@TITRE@@", J["titre"]), ("@@ARIA@@", J["aria"]), ("@@CLE@@", J["cle"]), ("@@VERSION@@", J["version"]), ("@@NOM@@", J["nom"]), ("/*@@ENTETE@@*/", J["entete"])]:
    assert tete.count(k) == 1, k; tete = tete.replace(k, v)
corps = "\n".join(lire("pieces/" + f) for f in ["son.js", "base.js", "garde.js", "texte.js", "rider.js", "journal.js"]) + "\n" + "".join(lire(f) + "\n" for f in J.get("avant", [])) + lire(J["source"])
page = tete.rstrip("\n") + "\n" + corps.rstrip("\n") + "\n</script>\n</body>\n</html>\n"
assert "\r" not in page and "<!--LEXEND-->" in page
io.open(J["sortie"], "w", encoding="utf-8", newline="\n").write(page)
if len(sys.argv) > 2: io.open(sys.argv[2], "w", encoding="utf-8", newline="\n").write(page[page.index("<script>") + 8:page.index("</script>")])
print(J["sortie"], len(page.splitlines()), "lignes")
