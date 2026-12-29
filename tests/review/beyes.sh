#!/bin/bash
# beyes.sh KEY OUT ACT SECS N : beyes.py with the Chrome lock taken; env DIST
timeout 598 /home/claude/hv timeout 575 python3 "$(dirname "$0")/beyes.py" "${DIST:-/tmp/w33/dist}" "$@" 2>&1 | grep "js>\|shader\|pe\]\|rror" | cut -c1-3000
