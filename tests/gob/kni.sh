#!/bin/bash
# kni.sh OUT JSON : the wolf and his rider in the studio
cd /home/claude/dmh-web; timeout 400 ${LANE:-/home/claude/hv2} timeout 380 python3 tools/look/knightfilm.py "$1" "$2" ${3:-clock} 2>&1 | grep -v "agent-proxy\|accounts\|allowed\|Allowed\|If a host\|Use the Read\|^  File\|^    \|Traceback" | cut -c1-900 | head -${LINES_:-8}
