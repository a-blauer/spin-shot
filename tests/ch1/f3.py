import json; from mk import *
c=lambda a,d=560,h=240,ty=290:"CAM(%s,%s,%s,%s);"%(a,d,h,ty)
A=film([('KingCrown',[0.34,0.7,0.9],c(-0.5),1),('KingWhirl',[0.55,1.2],c(0.3),1),('KingStrike',[0.68,0.99],c(0.9),1),('KingLights',[0.9],c(0.2,620,240,380),2),('KingCall',[0.44,1.6],c(0.4),1),('KingSwing',[0.4,0.74],c(0.0,620),1)])
st=lambda n,t,cam:"B.bossAttack=-1;B.act=null;B.sv={};B.%s;for(let i=0;i<%d;i++){pin();B.bossTimer=9;__sim(1,{},1/60);}%s"%(n,int(t*60),cam)
A+= [st("exposedT=5",1,c(0.5)),st("exposedT=0;B.phaseT=1.6",0.8,c(0.3,640,240,340)),]
A+=["B.phaseT=0;B.exposedT=0;HOME[1]=7250;B.pos.set(A.c[0],A.terrain.H(A.c[0],A.c[1]+7250)+B.half,A.c[1]+7250);B.puppet.yaw3=Math.PI;B.enterT=3.6;B.bossTimer=9;for(let i=0;i<40;i++){pin();__sim(1,{},1/60);}"+c(0.4,760)]+["for(let i=0;i<%d;i++){pin();__sim(1,{},1/60);}"%n+c(0.4,760) for n in (45,30,20,20,20)]
json.dump(A,open('f3.json','w'))
