#!/bin/bash
# card.sh [cfg...] : the picture of level 38 at a small size
python3 /tmp/h38/shot.py "$@"; rm -f /tmp/h38/card/mirror_0.png; cd /home/claude/dmh-web; timeout 590 /home/claude/${LANE:-hv2} timeout 300 python3 tools/card.py ${DIST:-/tmp/w33/dist} /tmp/h38/card ${W:-1280} ${H:-720} tools/level_shots.json mirror 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|llowed\|Use the" | tail -3 | cut -c1-500
python3 -c "
from PIL import Image
Image.open('/tmp/h38/card/mirror_0.png').convert('RGB').save('/tmp/h38/card/m.jpg',quality=90)"
