import sys; sys.path.insert(0,'/home/claude/dmh-web/tools/menu_art'); from kit import *; import kit; import time
reset(); world('#6a4a30',0.7); W=wood(); 
floor(-4,4,-2,3,0,wood(0x7a4e2c,0x4e2f1a,0x93623a,along='Y')); planks(-4,4,0,3.4,2.2,W,9)
x=-3.2
for n,h in [('g_hobnail',1.5),('g_fernwick',1.6),('dummy',1.6),('shelves0',1.6),('pumpkin',.4),('barrel',.9),('lampost',2),('toads_or',.6),('gun_copperhead',.5)]:
    put(n,(x,0.6,0),0,h=h); x+=.8
garland((-3.5,1.9,3),(3.5,1.9,3),.5,120)
area((-2,-3,5),(0,1,1),3,500,'#ffd9a0'); lamp((1.5,-.5,2.4),60)
camera((0,-6.5,1.9),(0,1,1.5),52); t=time.time(); render('/tmp/t1.png',1200,675,32); print('T',time.time()-t)
