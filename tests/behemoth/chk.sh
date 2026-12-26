#!/bin/bash
# every check of a map, one after the other: chk.sh DIST KEY OUTDIR
D=$1; K=$2; O=$3; mkdir -p $O; H="timeout 560 /home/claude/hv timeout 280"
F() { grep -v "agent-proxy\|accounts\|If a host\|Allowed\|Use the Read\|android\|host that"; }
echo "== floats"; $H python3 /tmp/ng/floats.py $D $K 2>&1 | F | cut -c1-900 | head -24
echo "== feet"; $H python3 /tmp/ng/feet.py $D $K 2>&1 | F | cut -c1-500 | head -12
echo "== clip"; $H python3 /tmp/ng/clip.py $D $K 420 8 2>&1 | F | cut -c1-400 | head -24
echo "== snag"; $H python3 /tmp/ng/snag.py $D $K 2>&1 | F | cut -c1-600 | head -10
echo "== slide"; $H python3 /tmp/ng/slide.py $D $K 60 2>&1 | F | cut -c1-500 | head -10
