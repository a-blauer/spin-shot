#!/bin/bash
# moves.sh OUT JSON [light] : many moves of one creature on one sheet (tools/look/movefilm.py)
cd /home/claude/dmh-web; timeout 590 /home/claude/hv timeout 560 python3 tools/look/movefilm.py "$1" "$2" ${3:-red} 2>&1 | grep -v "agent-proxy\|accounts\|allowed\|Allowed\|If a host\|Use the Read\|^  File\|^    \|Traceback" | cut -c1-500 | head -8
