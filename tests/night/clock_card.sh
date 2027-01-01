#!/bin/bash
# card.sh [cfg...] : the picture of level 37 at a small size
python3 /tmp/h37/shot.py "$@"; rm -f /tmp/h37/card/clock_0.png; cd /home/claude/dmh-web; timeout 590 /home/claude/${LANE:-hv2} timeout 300 python3 tools/card.py /tmp/w33/dist /tmp/h37/card ${W:-1280} ${H:-720} tools/level_shots.json clock 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|llowed\|Use the" | tail -2 | cut -c1-500
