#!/bin/bash
# loose.py on every level and the town, one at a time (so that other runs can come in between), in the background. looseall.sh DIST [KEYS...]
D=$1; shift; K="$*"; [ -z "$K" ] && K="town kingsroad gate wards keep court wood reed bough oak crown depot market brew iron web mine caves hold cata cistern sporefall abbey garden pit root"
for g in $K; do
  grep -q "^== $g:" /tmp/w33/loose_all.log 2>/dev/null || PIC=/tmp/w33/loosep timeout 1500 /home/claude/hv timeout 900 python3 /tmp/w33/loose.py $D $g >> /tmp/w33/loose_all.log 2>&1
  sleep 1
done
echo done >> /tmp/w33/loose_all.log
