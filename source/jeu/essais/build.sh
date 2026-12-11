#!/bin/bash
# Fabrique les essais « scie » (web et Godot) dans jeu/essais/ à la racine (fichiers générés, jamais modifiés à la main).
# Godot : il faut Docker (image barichello/godot-ci:4.7.2, Godot 4.7.2 et ses modèles d'export). Rien à installer chez l'adulte.
set -e
cd "$(dirname "$0")"
OUT=../../../jeu/essais
mkdir -p "$OUT/godot-scie" "$OUT/godot-bille"
# 1. Web : la police Lexend est reprise de atelier.html (déjà rangée dans le fichier)
python3 - <<'PY'
import re
lex = re.search(r'<style id="lexend">.*?</style>', open('../atelier.html', encoding='utf-8').read(), re.S).group(0)
for n in ('index.html', 'web-scie.html', 'web-bille.html'):
    src = open(n, encoding='utf-8').read()
    open('../../../jeu/essais/' + n, 'w', encoding='utf-8').write(src.replace('<!--LEXEND-->', lex, 1))
PY
# 2. Godot : export web sans fils d'exécution (marche sur GitHub Pages et sur iPhone)
if command -v docker >/dev/null && docker info >/dev/null 2>&1; then
  for P in godot-scie godot-bille; do
    ABS=$(cd "$OUT/$P" && pwd)
    docker run --rm -v "$PWD/$P:/p" -v "$ABS:/out" -w /p barichello/godot-ci:4.7.2 \
      sh -c 'godot --headless --import >/dev/null 2>&1; godot --headless --export-release Web /out/index.html 2>&1 | grep -E "ERROR|SCRIPT" | grep -v fontconfig || true'
  done
else
  echo "Docker absent : seul l'essai web est refait."
fi
echo "Prêt : jeu/essais/ à jour."
