import time; t0=time.time()
from kit import *
import look
print('load',round(time.time()-t0,1)); I=[]
def add(n,f):
    t=time.time(); seed(n); x=f(); I.append((n,x)); print(n,round(len(x)/SR,2),'s',round(time.time()-t,2),'took', 'NaN' if not np.isfinite(x).all() else '', shares(x))
add('knuckle door',lambda: hit(board(92,'oak',2.0),1.1,rough=0.3))
add('knuckle box',lambda: hit(join(board(310,'box',1.5),np.array([[420],[0.02],[1.2]])),0.7))
add('spoon claypot',lambda: hit(cup(620,'clay',1,air=(240,0.8)),0.15))
add('spoon tin mug',lambda: hit(cup(1450,'tin',1),0.12))
add('tine',lambda: hit(tine(392,'steel',k=0.5),0.8))
add('coin',lambda: rattle(lambda v,i: hit(disc(4200,'gold',0.5),0.06/ v**0.2,0.4),bounces(0.09,0.62,9)))
add('drum',lambda: hit(skin(118,edge=0.4),2.5,rough=0.4))
add('stone',lambda: hit(lump(420,'stone'),0.3))
add('anvil',lambda: hit(bar(900,'steel',0.3),0.08))
add('glass',lambda: hit(cup(1900,'glass',0.6),0.08))
add('snap stalk',lambda: snap(lump(520,'stalk',14),16,0.06))
add('creak door',lambda: creak(soft([(0,24),(0.5,60),(1,34)],1.0),board(160,'pine',2)))
look.sheet(I,'/tmp/snd/t1.png',6)
