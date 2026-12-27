#!/bin/bash
# full.sh DIST KEY...: things, pockets, shootable and reach for each level, one after the other
D=$1; shift; H="timeout 590 /home/claude/hv timeout 400"; F() { grep -v "agent-proxy\|accounts\|If a host\|Allowed\|Use the Read\|android\|host that"; }
for k in "$@"; do echo "#### $k"; echo "== things"; $H python3 /tmp/w14/things.py $D $k 2>&1 | F | cut -c1-300; echo "== pockets"; CELL=25 JP=620 $H python3 /tmp/w14/pockets.py $D $k /tmp/w33/pock 2>&1 | F | cut -c1-500 | head -14; echo "== shootable"; $H python3 /home/claude/spin-shot/tests/knots/shootable.py $D $k 2>&1 | F | cut -c1-400 | head -20; echo "== reach"; $H python3 /tmp/ng/reach.py $D $k 2>&1 | F | cut -c1-400 | head -8; done
