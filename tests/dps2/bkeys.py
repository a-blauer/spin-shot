import asyncio, json, os, sys, statistics as st
sys.argv=[sys.argv[0],'k']; exec(open('balance.py').read().split("if __name__")[0].replace("LIVE = [","LIVE0 = [",1).replace("L = {'lv'","LIVE=LIVE0\nL = {'lv'",1))
KEYS=['','k_glass','k_bottom','k_through','k_sat','k_cull','k_marks','k_focus','k_spin']
N=["Triple Crown","Surveyor","Mammoth","Chatterbox","Blunderbuss","Doorknocker","Carpenter","Windfall","Thumper","Long Rider","Dragon's Breath",'Lawman','Loaded Dice','Whaler','Bear Trap','Sawbuck','Thunderhead','Rustler','Copperhead','Intervention','Iron Mule','Thresher']
J=lambda g,k,s:(idx[g],sorted(B['handling'][0]),s,720,{**L,**({'key':k} if k else {})})
R=asyncio.run(run_jobs([J(g,k,s) for g in N for k in KEYS for s in SC]))
print(' '*16,' '.join(f'{k[2:]:>11s}' for k in KEYS))
for g in N: print(f'{g:16s}',' '.join('{:5d}/{:5d}'.format(*[int(R[key(J(g,k,s))][0]) for s in SC]) for k in KEYS))
