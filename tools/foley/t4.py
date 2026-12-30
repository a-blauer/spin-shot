from kit import *
import look
I=[]
for lip in (0.9,0.98,1.06):
    for q in (4,9):
        for o in (0.05,0.2):
            seed(1); x=horn(np.full(n_(0.7),180.0),soft([(0,0),(0.08,1),(0.55,.9),(0.7,0)],0.7),lip=lip,q=q,open_=o); I.append((f'{lip} {q} {o}',x)); print(lip,q,o,np.isfinite(x).all(),shares(x))
look.sheet(I,'/tmp/snd/t4.png',6)
