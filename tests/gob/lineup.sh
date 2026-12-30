#!/bin/bash
# lineup.sh OUT: all fifteen, each as big as he is beside the others, five in a row
cd /tmp/gob
i=0; for S in 'Basher,Nipper,Slinger,Slicer,Doorman' 'Lancer,Boar,Drummer,Flapper,Boomer' 'Hexer,Digger,TallFella,Lump,Swiper'; do i=$((i+1)); N=$(echo $S | sed 's/,/","/g'); /home/claude/gob/film.sh /tmp/gob/lu$i.png.jpg "{\"names\":[\"$N\"],\"speed\":0,\"ts\":[0.4],\"k\":$i,\"views\":[[0.45,3.1,0.9,0.50,26]],\"w\":420,\"h\":430}" court; done
python3 - "$1" <<'P'
import sys
from PIL import Image
R=[Image.open(f'/tmp/gob/lu{i}.png.jpg') for i in (1,2,3)]; W=Image.new('RGB',(420*5,430*3))
for r,im in enumerate(R):
    for c in range(5): W.paste(im.crop((0,c*430,420,(c+1)*430)),(c*420,r*430))
W.save(sys.argv[1],quality=92)
P
