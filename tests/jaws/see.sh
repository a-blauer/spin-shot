#!/bin/bash
# see.sh NAME cols width : build, stills of /tmp/w32/NAME.json, one sheet
python3 /tmp/w32/mk.py; [ -n "$NB" ] || bash /home/claude/build.sh 2>&1 | grep -A8 -i error | head -20; rm -f /tmp/w32/$1_*.jpg; DIST=${DIST:-/tmp/fldist} C=${C:-900} W=${W:-1100} H=${H:-620} T=${T:-420} timeout 595 /tmp/w24/run.sh /tmp/w32/$1_ /tmp/w32/$1.json root 2>&1 | grep -v "^\[agent\|^- \|^If\|^Allowed\|^Use\|^Shell\|^$" | tail -${N:-14}; python3 /tmp/mb/sh.py /tmp/w32/$1.jpg $2 $3 $(ls -v /tmp/w32/$1_*.jpg)
