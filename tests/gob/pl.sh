#!/bin/bash
# pl.sh SCRIPT.js : only what the script returns, whole
W=320 H=200 COLS=1 FOLK=gobking DIST=/tmp/w33/dist timeout 598 /home/claude/hv timeout 560 python3 /home/claude/gob/play.py bigthrone /tmp/gob/pl.jpg $1 2>&1 | grep "^{\|^\[\|\[pe" 
