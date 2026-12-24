import asyncio, json, os, sys, statistics as st
TAG=sys.argv[1]; os.environ['DPS_RES']=f'/home/claude/dmh-test/dps2/dense_{TAG}.jsonl'; os.environ['HARN']='harness3.js'
sys.argv=['x',TAG]; from run import run_jobs, key
import balance as B
G=['Buzzsaw','Lawman','Thresher','Boomtown','Whaler','Fan of Knives','Tesla Coil','Stampede','Hellfire Hose','Rustler',"Sawbuck",'Thunderhead']
J=lambda g,b,s:(B.idx[g],sorted(B.B[b][0]),s,720,B.B[b][1]); BB=['bare','mid','crowd']; SC=['pack3','pack2']
R=asyncio.run(run_jobs([J(g,b,s) for g in G for b in BB for s in SC]))
for s in SC:
    med={b:st.median(R[key(J(g,b,s))][0] for g in G) for b in BB}; print(s,{b:round(v) for b,v in med.items()})
    for g in G: print('  %-14s'%g,' '.join(f"{b}:{R[key(J(g,b,s))][0]/med[b]:.2f}" for b in BB))
