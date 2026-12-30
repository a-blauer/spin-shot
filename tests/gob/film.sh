#!/bin/bash
# film.sh OUT JSON [light]
cd /home/claude/dmh-web; timeout 260 /home/claude/hv timeout 240 python3 tools/look/folkfilm.py "$1" "$2" ${3:-court} 2>&1 | grep -v "agent-proxy\|accounts\|allowed\|Allowed\|If a host\|Use the Read tool" | head -12 | cut -c1-900
