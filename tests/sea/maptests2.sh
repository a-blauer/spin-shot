#!/bin/bash
# maptests.sh DIST KEY OUTDIR [names...]: the map tools on one level, one after another
D=$1; K=$2; O=$3; shift 3; T=/home/claude/spin-shot/tests; mkdir -p $O; cd $O; L="$*"; [ -z "$L" ] && L="floats things pockets feet plan slide clip reach snag shootable loose tri enter perchall"
r() { n=$1; shift; timeout 2700 timeout 1700 flock -w 1500 /tmp/light.lock timeout 900 python3 "$@" 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|llowed\|Use the Read" > $O/$n.txt; echo "$n $(date +%H:%M)" >> $O/done.txt; }
for n in $L; do case $n in
 floats) r floats $T/ch2/floats.py $D $K;; things) r things $T/ch4/things.py $D $K;; pockets) r pockets $T/ch4/pockets.py $D $K $O "$PRE";; feet) r feet $T/ch1/feet.py $D $K;; plan) r plan $T/ch2/plan.py $D $K $O/plan.png;;
 slide) r slide $T/ch2/slide.py $D $K 40;; clip) r clip $T/ch2/clip.py $D $K;; reach) r reach $T/ch2/reach.py $D $K;; snag) r snag $T/ch2/snag.py $D $K;; shootable) r shootable $T/knots/shootable.py $D $K;;
 loose) PIC=$O r loose $T/review/loose.py $D $K;; tri) r tri $T/ch3/tri.py $D $K;; enter) r enter $T/ch4/enter.py $D $K;; perchall) r perchall $T/review/perchall.py $D $K;; esac; done; echo all >> $O/done.txt
