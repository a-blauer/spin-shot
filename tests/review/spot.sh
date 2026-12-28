#!/bin/bash
timeout 598 /home/claude/hv timeout 580 python3 /tmp/w33/spot.py "$@" 2>&1 | grep -v "agent\|proxy\|Allowed\|accounts\|If a host\|Use the" | cut -c1-300
