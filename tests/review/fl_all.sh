#!/bin/bash
timeout 598 /home/claude/hv timeout 590 python3 /tmp/w33/smoke.py /tmp/w33/dist_v 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|Allowed\|Use the Read\|android\|host that" | cut -c1-700
for k in kingsroad gate wards keep court wood reed bough oak crown depot market brew iron web mine caves hold cata cistern sporefall abbey garden pit root; do echo "== $k"; timeout 590 /home/claude/hv timeout 280 python3 /tmp/ng/floats.py /tmp/w33/dist_v $k 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|Allowed\|Use the Read\|android\|host that" | cut -c1-500 | head -12; done
