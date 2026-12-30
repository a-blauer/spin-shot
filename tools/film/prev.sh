#!/bin/bash
# prev.sh SHOT [STEP COLS W H] : a shot at a small size, every STEP-th picture on one sheet: /tmp/gob/SHOT.jpg
cd /home/claude/dmh-web/tools/film; S=$1; STEP=${2:-10} SHEET=/tmp/gob/$S.jpg COLS=${3:-4} timeout 590 /home/claude/hv timeout 540 python3 film.py shots/$S.js /tmp/film/$S ${4:-960} ${5:-402} 2>&1 | grep -v "agent-proxy\|google\|If a host\|llowed\|README\|^    \|^  File\|Traceback" | cut -c1-600
