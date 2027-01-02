#!/bin/bash
# h.sh DIST KEY SECS : hitch.py, short
timeout 400 python3 /tmp/perf/hitch.py $1 $2 $3 2>&1 | grep -v "agent-proxy\|accounts\|llowed\|If a host\|Use the Read" | cut -c1-${LEN2:-900}
