#!/bin/bash
# b.sh SEED [TMAX]: the shooting bot against the Leviathan
cd /tmp/w24; SEED=$1 TMAX=${2:-420} timeout 590 /home/claude/hv timeout 560 python3 /tmp/w24/lbot.py ${DIST:-/tmp/w22/dist} 20 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|Allowed\|Use the Read\|android\|host that" | cut -c1-3800
