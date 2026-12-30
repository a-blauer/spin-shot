#!/bin/bash
# kbot.sh LEVEL SEED [TMAX]: the shooting bot against a Behemoth; which move it was that hit it. DMGX=3: his own damage times three (to see all of a fight in the time there is)
cd /tmp/w24; SEED=$2 TMAX=${3:-420} GK=${GK:-200000} REACT=${REACT:-0.4} timeout 596 /home/claude/hv timeout 570 python3 /tmp/gob/kbot.py ${DIST:-/tmp/w33/dist} $1 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|Allowed\|Use the Read\|android\|host that" | sed 's/"seq": "[^"]*",//' | cut -c1-2400
