#!/bin/bash
timeout 598 /home/claude/hv timeout 400 python3 /tmp/w33/boss.py "$@" 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|Allowed\|Use the Read\|android\|host that"
