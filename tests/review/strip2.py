# strip2.py SETUP_JS MOVE_JS FRAMES_PER_CELL N 'x,y,z,X,Y,Z' OUT.jpg [COLS CW] : one of her moves, N pictures every so many frames
import json,sys,os
su,mv,k,n,cam,out=sys.argv[1:7]; k,n=int(k),int(n); C=[float(q) for q in cam.split(',')]; cols=sys.argv[7] if len(sys.argv)>7 else '6'; cw=sys.argv[8] if len(sys.argv)>8 else '500'
S=[['FIGHT();'+su+';'+mv+';HX(2);return 0',C,'0']]+[['HX(%d);return 0'%k,C,'%.2f'%((2+k*i)/60)] for i in range(1,n)]
json.dump(S,open('/tmp/w33/strip2.json','w')); os.system(f'NB={os.environ.get("NB","1")} TL=3 bash /tmp/w33/mov.sh /tmp/w33/strip2.json {out} {cols} {cw}')
