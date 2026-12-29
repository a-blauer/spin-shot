# strip.py SETUP_JS MOVE_JS T0 T1 N 'x,y,z,X,Y,Z' OUT.jpg [COLS CW] : one of her moves, N frames from T0 to T1
import json,sys,os
su,mv,t0,t1,n,cam,out=sys.argv[1:8]; t0,t1,n=float(t0),float(t1),int(n); C=[float(q) for q in cam.split(',')]; cols=sys.argv[8] if len(sys.argv)>8 else '6'; cw=sys.argv[9] if len(sys.argv)>9 else '500'
S=[['FIGHT();'+su+';'+mv+';return TO(%.3f)'%t0,C,'%.2f'%t0]]+[['return TO(%.3f)'%(t0+(t1-t0)*i/(n-1)),C,'%.2f'%(t0+(t1-t0)*i/(n-1))] for i in range(1,n)]
json.dump(S,open('/tmp/w33/strip.json','w')); os.system(f'NB={os.environ.get("NB","1")} TL=3 bash /tmp/w33/mov.sh /tmp/w33/strip.json {out} {cols} {cw}')
