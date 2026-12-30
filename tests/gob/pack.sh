#!/bin/bash
# packs the goblins into three files, by the level they are first met in
cd /home/claude/dmh-web/tools/blender
node folk_pack.mjs gob1 Basher Nipper Slinger Lancer Boar Lump Swiper | tail -${1:-1}
node folk_pack.mjs gob2 Flapper Slicer Doorman | tail -${1:-1}
node folk_pack.mjs gob3 Drummer TallFella Boomer Hexer Digger | tail -${1:-1}
