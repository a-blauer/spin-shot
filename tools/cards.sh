#!/bin/bash
# cards.sh DIST [KEY,KEY|all] : take the levels' pictures (tools/level_shots.json says from where) and write public/ui/places/<key>.webp (2560 x 1440) and public/ui/levels/<key>.webp (960 x 540)
cd "$(dirname "$0")/.." || exit 1; T=$(mktemp -d); python3 tools/card.py "$1" "$T" 2560 1440 tools/level_shots.json "${2:-all}" && python3 tools/cards.py "$T"
