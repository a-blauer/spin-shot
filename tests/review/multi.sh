#!/bin/bash
# multi.sh OUT "KEY|AT" "KEY|AT" ...: stills of several levels on one sheet each
o=$1; shift; for a in "$@"; do k=${a%%|*}; /tmp/w33/at.sh $k $o "${a#*|}" ${COLS:-3}; done
