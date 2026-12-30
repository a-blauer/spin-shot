#!/bin/bash
cd /home/claude/spin-shot/tests/review
for a in 1 2 3; do W=560 H=340 COLS=4 R=1100 SEED=$((a+4)) DIST=/tmp/w33/dist bash beyes.sh bigthrone /tmp/gob/by$a.jpg $a 30 16 > /tmp/gob/by$a.txt 2>&1; done; echo done >> /tmp/gob/by_done.txt
