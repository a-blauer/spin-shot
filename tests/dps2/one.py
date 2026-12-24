import json,sys,statistics as st
R=json.load(open('balance_b.json')); T=json.load(open(f'balance_{sys.argv[1]}.json')); B=list(next(iter(R.values()))); SC=('single','pack2')
med={(b,s):st.median(R[g][b][s][0] for g in R) for b in B for s in SC}
for n,Q in (('stored',R),(sys.argv[1],T)):
    for g in T:
        if g in Q: print(f"{n:8s}{g:12s}",' '.join(f"{b}:{Q[g][b]['single'][0]/med[(b,'single')]:.2f}/{Q[g][b]['pack2'][0]/med[(b,'pack2')]:.2f}" for b in B if b in Q[g]))
