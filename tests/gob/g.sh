#!/bin/bash
# g.sh name [views] [cols] [w] [h] [light]: carve one and take pictures of it in the studio -> /home/claude/gob/name.jpg
n=$1; V="${2:-0.35,330,130,0,78,0,30;1.5,330,120,0,78,0,30;3.3,330,120,0,78,0,30;0.15,120,118,0,114,5,34}"
cd /home/claude/dmh-web/tools/blender && python3 gob_$n.py 2>&1 | grep -v "^Info" | grep "rror\|wrote\|File\|triangles" | tail -${T:-12} || exit 1
cd /home/claude/dmh-web && DIST=/home/claude/gob/pub BUNDLE=/tmp/gob/look timeout 200 /home/claude/hv timeout 180 python3 tools/look/look.py /home/claude/gob/$n.jpg $n '{}' ${6:-court} "$V" ${3:-4} ${4:-480} ${5:-560} 2>&1 | grep "rror\|verts" | cut -c1-400
