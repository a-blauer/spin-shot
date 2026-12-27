#!/bin/bash
# bot.sh LEVEL SEED TMAX KNOTSHARE [env]: the bot, and how much of the time it aims at her knot
export SEED=$2 TMAX=$3 KS=${4:-0}; cd /tmp/w31; timeout 598 /home/claude/hv timeout 580 python3 /tmp/w31/lbot.py ${DIST:-/tmp/fldist} $1 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|Allowed\|Use the Read\|android\|host that" | sed 's/"seq": "[^"]*",//' | cut -c1-${CUT:-1100}
