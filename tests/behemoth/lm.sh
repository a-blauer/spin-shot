#!/bin/bash
# lm.sh OUT WHAT OPT VIEWS cols w h [light]
cd /home/claude/dmh-web/tools/look; SRC=/home/claude/dmh-web/tools/look/levi.js BUNDLE=/tmp/clay/levi DIST=/home/claude/dmh-web/public timeout 580 /home/claude/hv timeout 280 python3 look.py "$1" "$2" "$3" ${8:-cave} "$4" $5 $6 $7 2>&1 | grep -v "agent-proxy\|403\|llowed\|Use the" | tail -6 | cut -c1-500
