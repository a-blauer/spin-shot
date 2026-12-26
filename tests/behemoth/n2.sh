#!/bin/bash
# n2.sh OUT OPT VIEWS cols w h [light]
cd /home/claude/dmh-web/tools/look; BUNDLE=/tmp/clay/kings DIST=/home/claude/dmh-web/public SRC=/home/claude/dmh-web/tools/look/kings.js timeout 580 /home/claude/hv timeout 280 python3 look.py "$1" x "$2" "${7:-cave}" "$3" $4 $5 $6 2>&1 | grep "verts\|err\|Error" | cut -c1-500
