import sys
from s_guns import *
from feat import feat
import look
names=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else list(G); I=[]
for n in names:
    k,f,dense,air=G[n]; seed(n,0); x=f(0); x=top(hp(x,45),air); x=nrm(x); I.append((n,x)); F=feat(x); print(n.ljust(17),F['ms'],F['cen'],[None if v is None else float(v) for v in F['db']],F['sh'],float(F['crest']))
look.sheet(I,sys.argv[1],7,0.6)
