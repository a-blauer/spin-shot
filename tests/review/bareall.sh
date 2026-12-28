#!/bin/bash
# bareall.sh OUTDIR KEY…: the big blank faces of many levels, one after another
O=$1; shift; mkdir -p $O
for k in "$@"; do T=260; case $k in bough) T=2600;; oak|crown) T=900;; depot) T=16000;; esac; TOPZ=$T W=480 H=300 COLS=5 bash /tmp/w33/bare.sh $k $O/$k.jpg 25; done; echo done
