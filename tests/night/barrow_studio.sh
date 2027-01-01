#!/bin/bash
# mar.sh OUT JSON [light]: Lord Marrow in the studio
cd /home/claude/dmh-web; timeout 500 ${LANE:-/home/claude/hv2} timeout 480 python3 tools/look/marrowfilm.py "$1" "$2" ${3:-candle} 2>&1 | grep -v "agent-proxy\|accounts\|allowed\|Allowed\|If a host\|Use the Read\|^  File\|^    \|Traceback\|README" | cut -c1-1200 | head -${LINES_:-8}
