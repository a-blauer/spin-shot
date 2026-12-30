#!/bin/bash
# playlong.sh KEY OUT.jpg SCRIPT.js LOG (env as play.sh): the same, for runs of more than ten minutes; put it in the background
timeout 2400 /home/claude/hv timeout ${SECS:-2000} python3 -u /home/claude/gob/play.py "$1" "$2" "$3" 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|Allowed\|llowed dom\|Use the Read\|MeshBVH\|404 (File" | cut -c1-6000 > "$4"; echo done >> "$4"
