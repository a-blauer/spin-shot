#!/bin/bash
# survey.sh DIST OUTDIR KEY...: two places in each level, four ways each
D=$1; O=$2; shift 2; for k in "$@"; do DIST=$D W=640 H=360 PRE='' timeout 590 /home/claude/hv timeout 280 python3 /tmp/w33/rev.py $k $O 2 walk 2>&1 | grep "jpg\|pe\]\|rror" | head -3; done
