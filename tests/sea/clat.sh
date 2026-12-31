#!/bin/bash
# clat.sh OUT JSON [light]: Old Clatter in the studio
cd /home/claude/dmh-web; timeout 500 /home/claude/hv2 timeout 480 python3 tools/look/clatterfilm.py "$1" "$2" ${3:-sea} 2>&1 | grep -v "agent-proxy\|accounts\|allowed\|Allowed\|If a host\|Use the Read\|^  File\|^    \|Traceback" | cut -c1-900 | head -${LINES_:-8}
