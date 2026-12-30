#!/bin/bash
# final.sh SHOT ... : the shots at full size (2560 x 1072, every picture) to /tmp/film/f/SHOT, one after the other, politely in the background: a build of its own (/tmp/film/dist), no lock. "ok" stands in what is done
cd /home/claude/dmh-web/tools/film; mkdir -p /tmp/film/f
for S in "$@"; do [ -f /tmp/film/f/$S/ok ] && continue; cp shots/$S.js /tmp/film/f/$S.js; for K in 1 2; do DIST=/tmp/film/dist STEP=1 Q=0.95 nice -n 15 timeout 9000 python3 film.py /tmp/film/f/$S.js /tmp/film/f/$S 2560 1072 > /tmp/film/f/$S.log 2>&1; grep -q "^done" /tmp/film/f/$S.log && { touch /tmp/film/f/$S/ok; break; }; done; done; echo "$(date +%H:%M) $*" >> /tmp/film/f/queue_done
