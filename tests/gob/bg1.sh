cd /home/claude/dmh-web
timeout 580 /home/claude/hv timeout 480 python3 -u /home/claude/gob/fight.py wood /home/claude/gob/x3.jpg 'Hexer,Digger,Basher,Swiper,Digger' '0.4,1.8,3.2,4.6,6,8' 1200 > /home/claude/gob/x3.log 2>&1
ELITE=1 timeout 580 /home/claude/hv timeout 480 python3 -u /home/claude/gob/fight.py hold /home/claude/gob/x4.jpg 'Basher,Nipper,Slinger,Slicer,Lump' '0.4,0.8,1.2,1.6' 700 > /home/claude/gob/x4.log 2>&1
AFF=1,2,4,8,16,32 timeout 580 /home/claude/hv timeout 480 python3 -u /home/claude/gob/fight.py hold /home/claude/gob/x5.jpg 'Basher,Basher,Slinger,Slicer,Hexer,Doorman' '0.3,0.6,0.9,1.2' 600 > /home/claude/gob/x5.log 2>&1
echo done > /home/claude/gob/bg1.done
