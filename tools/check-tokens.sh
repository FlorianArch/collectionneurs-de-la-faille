#!/usr/bin/env bash
# Garde-fou du thème : aucune couleur ni rayon écrit en dur hors de theme.css.
# Fichiers vérifiés : index.html et tout le code de src/ (styles et composants).
# Exception : les lignes marquées data-lang (drapeaux SVG).
set -e
cd "$(dirname "$0")/.."
files=$(ls index.html; find src -type f \( -name '*.css' -o -name '*.js' -o -name '*.jsx' \) | sort)
fail=0
colors=$(grep -nE '(:|\(|,| )#[0-9a-fA-F]{3,8}\b|rgba?\(' $files | grep -v 'data-lang' || true)
if [ -n "$colors" ]; then echo "Couleurs en dur :"; echo "$colors"; fail=1; fi
radius=$(grep -noE 'border-?[rR]adius:[^;}]*' $files | grep -v 'var(--rayon' | grep -v '50%' || true)
if [ -n "$radius" ]; then echo "Rayons en dur :"; echo "$radius"; fail=1; fi
[ $fail -eq 0 ] && echo "Thème : aucune valeur en dur."
exit $fail
