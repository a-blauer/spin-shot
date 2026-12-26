#!/bin/bash
# mv.sh 'MOVES' COLS WIDTH OUT.jpg [build]
if [ -n "$5" ]; then bash /home/claude/build.sh 2>&1 | grep -A8 -i error; node /home/claude/spin-shot/tests/undef.mjs /home/claude/dmh-web/src 2>&1 | grep -v ", 0 names" | tail -6 | cut -c1-300; rm -rf /tmp/w22/dist; cp -r /tmp/fldist /tmp/w22/dist; fi
rm -f /tmp/w22/i*.jpg; python3 /tmp/w22/mk.py /tmp/w22/mv.json "$1"; cd /tmp/w20; DIST=/tmp/w22/dist W=1200 H=720 T=${T:-420} timeout 560 /home/claude/hv bash /tmp/w14/run.sh /tmp/w22/i /tmp/w22/mv.json cata 2>&1 | grep -v agent-proxy | cut -c1-${C:-260} | head -${HN:-30}
N=$(ls /tmp/w22/i*.jpg | wc -l); python3 /tmp/mb/sh.py $4 $2 $3 $(seq -f '/tmp/w22/i%g.jpg' 0 $((N-1)))
