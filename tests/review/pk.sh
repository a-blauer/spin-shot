#!/bin/bash
# pk.sh OUT.jpg OPTS VIEWS COLS W H [LIGHT]
cd /home/claude/dmh-web; DIST=${DIST:-/tmp/w33/pack} SRC=tools/look/kings.js BUNDLE=/tmp/w33/lk timeout 590 /home/claude/hv timeout 280 python3 tools/look/look.py "$1" x "$2" ${7:-court} "$3" $4 $5 $6 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|Allowed\|Use the Read\|android\|host that\|Shell cwd\|firebaseio" | cut -c1-600
