#!/bin/bash
# play.sh KEY OUT.jpg SCRIPT.js (env DIST W H COLS HUD GUN)
timeout 598 /home/claude/hv timeout ${SECS:-540} python3 -u /home/claude/gob/play.py "$@" 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|Allowed\|llowed dom\|Use the Read\|MeshBVH" | cut -c1-1500
