#!/bin/bash
# first.sh DIST KEYS.. : first.py, each level in a browser of its own, what is not ours cut out
D=$1; shift; for k in "$@"; do timeout 420 python3 /tmp/perf/first.py $D $k 2>&1 | grep -v "agent-proxy\|accounts\|llowed\|If a host\|Use the Read" | cut -c1-${LEN:-520} | head -${TOP:-40}; done
