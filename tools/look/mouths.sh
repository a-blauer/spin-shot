#!/bin/bash
# mouths.sh OUT SETS NAMES JAW INSIDE LOD : heads from six sides with the mouth open
V='[[0,1.15,0.86,0.78,34],[0.6,1.15,0.72,0.78,34],[1.2,1.15,0.72,0.78,34],[-0.6,1.15,0.98,0.78,34],[0,1.15,0.45,0.78,34],[2.6,1.3,1.1,0.78,34]]'
bash /home/claude/gob/look.sh "$1" "{\"names\":$3,\"sets\":$2,\"w\":300,\"h\":300,\"speed\":0,\"ts\":[0.2],\"jaw\":$4,\"inside\":$5,\"lod\":${6:-0},\"views\":$V}"
