#!/usr/bin/env bash
# Garde-fou du thème : aucune couleur ni rayon écrit en dur hors de theme.css.
# Exceptions : les drapeaux SVG (lignes marquées data-lang).
set -e
fail=0
colors=$(grep -nE '(:|\(|,| )#[0-9a-fA-F]{3,8}\b|rgba?\(' index.html | grep -v 'data-lang' || true)
if [ -n "$colors" ]; then echo "Couleurs en dur dans index.html :"; echo "$colors"; fail=1; fi
radius=$(grep -noE 'border-radius:[^;}]*' index.html | grep -v 'var(--rayon' | grep -v '50%' || true)
if [ -n "$radius" ]; then echo "Rayons en dur dans index.html :"; echo "$radius"; fail=1; fi
[ $fail -eq 0 ] && echo "Thème : aucune valeur en dur."
exit $fail
