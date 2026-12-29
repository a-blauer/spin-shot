#!/bin/bash
# facing.sh KEY "MOVE|dist|SECS" ... : facing.py with the Chrome lock taken
timeout 598 /home/claude/hv timeout 560 python3 "$(dirname "$0")/facing.py" "$@" 2>&1 | grep "js>\|pe\]\|rror" | cut -c1-900
