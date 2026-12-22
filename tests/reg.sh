#!/bin/bash
cd /home/claude/dmh-test; for t in "/tmp/shot_fl2.py dg0.json" "/tmp/perr.py" "/tmp/shot_fl2.py r314_lb.json"; do echo "== $t"; python3 $t 2>&1 | grep -v "toNonIndexed\|agent\|accounts\|android\|Allowed\|If a host\|Use the" | tail -${N:-3} | cut -c1-400; done
