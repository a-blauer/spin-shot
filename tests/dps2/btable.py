import json,sys,statistics as st
R=json.load(open(f'balance_{sys.argv[1]}.json')); B=list(next(iter(R.values()))); SC=('single','pack2')
for T in sys.argv[2:]: R.update(json.load(open(f'balance_{T}.json')))
med={(b,s):st.median(R[g][b][s][0] for g in R) for b in B for s in SC}
NEW={"Triple Crown","Surveyor","Mammoth","Chatterbox","Blunderbuss","Doorknocker","Carpenter","Windfall","Thumper","Long Rider","Dragon's Breath"}
print('median', {b+'/'+s[0]:round(med[(b,s)]) for b in B for s in SC})
rows=[]
for g in R:
    v={(b,s):R[g][b][s][0]/max(1,med[(b,s)]) for b in B for s in SC}
    late=[b for b in B if b not in('bare','mid')]
    best={s:max(R[g][b][s][0] for b in B) for s in SC}
    rows.append((g,v,best,(st.mean([v[(b,s)] for b in ('bare','mid') for s in SC])+st.mean([v[(b,s)] for b in late for s in SC])+0)/2))
mb={s:st.median(r[2][s] for r in rows) for s in SC}; print('best median',mb)
print(f"{'gun':16s} avg | bare  mid  spec hand crowd fire storm blood heavy drum blast (single, then crowd) | best s/c")
for g,v,best,a in sorted(rows,key=lambda r:r[3]):
    print(f"{'*' if g in NEW else ' '}{g:15s} {a:.2f} | "+' '.join(f"{v[(b,'single')]:4.2f}" for b in B)+' | '+' '.join(f"{v[(b,'pack2')]:4.2f}" for b in B)+f" | {best['single']/mb['single']:.2f} {best['pack2']/mb['pack2']:.2f}")
