#!/bin/bash
# ab.sh OUT "SETUP" N STEP [COLS CW] : builds (NB=1: not), then ab.py behind the lock
[ -z "$NB" ] && bash /tmp/w33/b.sh 2>&1 | tail -1
timeout 590 /home/claude/hv timeout 400 python3 /tmp/w33/ab.py "$@" 2>&1 | grep -v "agent-proxy\|accounts.google\|If a host\|Allowed domains\|Use the Read" | cut -c1-700
