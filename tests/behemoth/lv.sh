#!/bin/bash
# lv.sh OUT 'views' cols w h [light]
cd /home/claude/dmh-web/tools/look; timeout 580 /home/claude/hv timeout 280 python3 look.py "$1" levi '{"lift":360}' ${6:-court} "$2" $3 $4 $5 2>&1 | grep -v "agent-proxy\|403\|llowed\|Use the" | tail -4 | cut -c1-300
