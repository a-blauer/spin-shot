#!/bin/bash
# stage.sh KEY OUT.jpg "SETUP_JS" "CAM_JS" N STEP : stage.py on the test build (env DIST)
timeout 598 /home/claude/hv timeout ${SECS:-400} python3 /tmp/w33/stage.py ${DIST:-/tmp/w33/dist} "$@" 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|Allowed\|Use the Read\|android\|host that" | cut -c1-700
