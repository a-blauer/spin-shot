#!/bin/bash
# at.sh KEY OUT "x,y,yaw[,pitch[,dz]];..." cols
AT="$3" COLS=${4:-3} ROWS=${ROWS:-4} DIST=${DIST:-/tmp/w33/dist} W=${W:-640} H=${H:-400} timeout 598 /home/claude/hv timeout 300 python3 /tmp/w33/rev.py $1 /tmp/w33/$2 1 walk 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|Allowed\|Use the Read\|android\|host that\|Shell cwd\|firebaseio" | cut -c1-900
