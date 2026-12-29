# mm.sh OUT 'views' [cols w h]: carve the Mother Mold anew and look at her in the studio
cd /home/claude/dmh-web/tools/blender; [ -n "$NOB" ] || timeout 590 /home/claude/hv timeout 560 python3 beh_mother.py /tmp/w33/mother 2>&1 | grep "triangles$\|rror\|KB\|line " | tail -4 | cut -c1-300
cd /home/claude/dmh-web; DIST=/tmp/w33/mother timeout 590 /home/claude/hv timeout 200 python3 tools/look/look.py $1 mother '{}' ${LIGHT:-oak} "$2" ${3:-3} ${4:-800} ${5:-640} 2>&1 | grep "verts\|rror" | cut -c1-300
