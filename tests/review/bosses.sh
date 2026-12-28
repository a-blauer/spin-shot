#!/bin/bash
# bosses.sh OUTDIR DIST KEY...: a few stills of each boss as he fights (boss.sh), one after the other
O=$1; shift; export DIST=$1; shift; mkdir -p $O
for k in "$@"; do P=""; [ $k = reed ] && P="R.k=3;R.want=()=>-150;R.level=-150"; N=${N:-4} EVERY=${EVERY:-3} PRE="$P" bash /tmp/w33/boss.sh $k $O/$k.jpg ${DD:-620} 2>&1 | grep "jpg\|pe\]\|rror" | cut -c1-200; done
