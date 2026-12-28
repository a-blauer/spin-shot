#!/bin/bash
# a boss's move at chosen moments (bmove.py). Takes the Chrome lock itself
timeout 598 /home/claude/hv timeout 560 python3 "$(dirname "$0")/bmove.py" "$@" 2>&1 | grep "js>\|shader\|pe\]\|rror" | cut -c1-500
