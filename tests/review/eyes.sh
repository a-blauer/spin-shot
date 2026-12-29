#!/bin/bash
# eyes.sh KEY OUT "MOVE|dist|SECS" ... : eyes.py, with the Chrome lock taken
timeout 598 /home/claude/hv timeout 560 python3 "$(dirname "$0")/eyes.py" "$@" 2>&1 | grep "js>\|shader\|pe\]\|rror" | cut -c1-600
