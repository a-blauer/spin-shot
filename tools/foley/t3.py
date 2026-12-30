import time
from kit import *
import look
I=[]
def add(n,f):
    t=time.time(); seed(n); x=f(); I.append((n,x)); print(n,round(len(x)/SR,2),'s',round(time.time()-t,2),'took', 'NaN' if not np.isfinite(x).all() else '', shares(x))
add('cow horn',lambda: horn(np.full(n_(1.0),180.0),soft([(0,0),(0.12,.9),(0.8,.9),(1,0)],1.0)))
add('war horn low',lambda: horn(soft([(0,92),(0.2,98),(1.4,96)],1.4),soft([(0,0),(0.2,1),(1.1,.9),(1.4,0)],1.4),dark=0.3))
add('bottle',lambda: bottle(330,soft([(0,0),(0.1,.9),(0.6,.8),(0.8,0)],0.8)))
add('small bottle',lambda: bottle(790,soft([(0,0),(0.03,1),(0.2,.5),(0.35,0)],0.35)))
add('splash',lambda: splash(0.8,1.2))
add('slime',lambda: slime(0.35))
add('throat a',lambda: throat(0.8,soft([(0,110),(0.2,130),(0.8,80)],0.8),[(0,'uh'),(0.4,'a'),(1,'o')],amp=soft([(0,0),(0.08,1),(0.6,.8),(0.8,0)],0.8)))
add('throat i',lambda: throat(0.5,120,[(0,'i'),(1,'i')],amp=soft([(0,0),(0.08,1),(0.4,.8),(0.5,0)],0.5)))
add('throat u',lambda: throat(0.5,120,[(0,'u'),(1,'u')],amp=soft([(0,0),(0.08,1),(0.4,.8),(0.5,0)],0.5)))
add('beast',lambda: throat(1.2,soft([(0,60),(0.3,85),(1.2,48)],1.2),[(0,'o'),(0.4,'a'),(1,'u')],size=2.4,rough=0.6,chaos=0.8,wet=0.5,amp=soft([(0,0),(0.1,1),(0.9,.8),(1.2,0)],1.2)))
add('small',lambda: throat(0.3,soft([(0,420),(0.1,560),(0.3,300)],0.3),[(0,'e'),(1,'a')],size=0.5,amp=soft([(0,0),(0.03,1),(0.2,.8),(0.3,0)],0.3)))
add('jawharp',lambda: twang(82,1.0,[(0,500,1500),(0.3,900,2300),(1,350,1100)]))
look.sheet(I,'/tmp/snd/t3.png',6)
