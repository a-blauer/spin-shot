#!/bin/bash
# kk.sh NAME "MOVES" cols w : stills of the worm boss's moves
python3 /tmp/w20/mk.py /tmp/w20/$1.json "$2" && cd /tmp/w20 && DIST=/tmp/w20/kdist W=1200 H=720 T=420 timeout 590 /home/claude/hv bash /tmp/w14/run.sh /tmp/w20/$1_ /tmp/w20/$1.json caves
N=$(python3 -c "import json;print(sum(1 for s in json.load(open('/tmp/w20/$1.json')) if not s.startswith('~')))")
F=""; for i in $(seq 0 $((N-1))); do F="$F /tmp/w20/$1_$i.jpg"; done; python3 /tmp/mb/sh.py /tmp/w20/$1.jpg $3 $4 $F
