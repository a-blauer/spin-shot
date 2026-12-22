# abn.sh "lvs" reps [dist] [mode]: two at a time
R=$2; D=${3:-/tmp/fldist}; M=$4; k=0; for L in $1; do k=$((k+1)); (python3 ab.py $D $L $R $((23910+k)) $M 2>&1 | grep '^{\|Error' | cut -c1-330) & [ $((k%2)) = 0 ] && wait; done; wait
