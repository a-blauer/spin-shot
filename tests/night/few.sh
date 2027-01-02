#!/bin/bash
# few.sh LANE N FOLK [DMGX] : the bot plays a level in small pictures: how full each part is (build dist7)
O=/tmp/qc/out/n$2; mkdir -p $O; rm -f $O/*; cd /tmp/qc; FOLK=$3 EVERY=12 TMAX=900 SEED=8 DMGX=${4:-14} DMGB=12 PER=12 COLS=4 SECS=1000 W=480 H=270 timeout 1700 flock -w 1500 /tmp/$1.lock timeout 1100 python3 /tmp/qc/playfilm.py /tmp/qc/dist7 $2 $O 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|llowed\|Use the Read" > $O/log.txt; echo "$2 $(date +%H:%M)" >> /tmp/qc/out/few.txt
