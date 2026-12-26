#!/bin/bash
# b2.sh LEVEL SEED: the same bot on another Behemoth, short report
cd /tmp/w24; SEED=$2 TMAX=${3:-700} timeout 590 /home/claude/hv timeout 560 python3 /tmp/w24/lbot.py ${DIST:-/tmp/w22/dist} $1 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|Allowed\|Use the Read\|android\|host that" | sed 's/"seq": "[^"]*",//' | cut -c1-900
