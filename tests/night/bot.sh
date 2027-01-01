#!/bin/bash
# bot.sh N TMAX OUT [DIST] : the bot plays level N to its end (light lane)
BD=/tmp/h36/botdist_$1_$$; cp -r ${4:-/tmp/w33/dist} $BD
cd /tmp/h36; DBG=1 SEED=${SEED:-3} TMAX=$2 GK=${GK:-200000} timeout 1700 /home/claude/${LANE:-hv2} timeout 1600 python3 -u /tmp/h36/bot.py $BD $1 "$VAR" 2>&1 | grep --line-buffered -v "agent-proxy\|accounts\|If a host\|llowed\|Use the Read" > $3; echo done >> $3; rm -rf $BD
