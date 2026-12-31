#!/bin/bash
# sb.sh N TMAX OUT [DIST]
rm -rf /tmp/w35/botdist; cp -r ${4:-/tmp/w33/dist} /tmp/w35/botdist
cd /tmp/w35; DBG=1 SEED=${SEED:-3} TMAX=$2 GK=${GK:-200000} timeout 1700 python3 -u /tmp/w35/seabot.py /tmp/w35/botdist $1 "$VAR" 2>&1 | grep --line-buffered -v "agent-proxy\|accounts\|If a host\|llowed\|Use the Read" > $3; echo done >> $3
