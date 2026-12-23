cd /home/claude/dmh-web/tools/menu_art
python3 parts.py > /tmp/parts.log 2>&1
SPP=40 python3 map.py full/map.png > /tmp/map.log 2>&1
for n in ward yard bench hall table jewel lect; do SPP=40 python3 scenes.py $n full/$n.png > /tmp/sc_$n.log 2>&1; done
echo alldone > /tmp/art_done
