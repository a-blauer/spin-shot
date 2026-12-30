import sys, glob, numpy as np
from kit import *
from look import load
def feat(x):
    i=np.where(np.abs(x)>0.05*np.abs(x).max())[0][0]; x=x[i:]; w=n_(0.002); e=np.sqrt(np.convolve(x*x,np.ones(w)/w,'same')); pk=e.max(); o=[]
    for th in (-10,-20,-30,-40):
        q=np.where(20*np.log10(e/pk+1e-9)>th)[0]; o.append(int(1000*q[-1]/SR))
    c=[]
    for a,b in ((0,0.008),(0.008,0.03),(0.03,0.08),(0.08,0.2)):
        y=x[int(a*SR):int(b*SR)]
        if len(y)<64: c.append(0); continue
        X=np.abs(np.fft.rfft(y*np.hanning(len(y))))**2; f=np.fft.rfftfreq(len(y),1/SR); c.append(int((f*X).sum()/X.sum()))
    r=[round(20*np.log10(np.sqrt(np.mean(x[int(a*SR):int(b*SR)]**2))/np.sqrt(np.mean(x[:int(.008*SR)]**2))+1e-9),1) if len(x)>int(b*SR) else None for a,b in ((0.008,0.02),(0.02,0.05),(0.05,0.1),(0.12,0.3))]
    return dict(ms=o,cen=c,db=r,sh=shares(x[:n_(0.1)]),crest=round(20*np.log10(np.abs(x).max()/np.sqrt(np.mean(x[:n_(0.05)]**2))),1))
if __name__=='__main__':
    for f in sys.argv[1:]: print(f.split('/')[-1][:-4],feat(load(f)))
