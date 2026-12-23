import json,statistics as st
R=json.load(open('review.json')); W={w['name']:w for w in json.load(open('/home/claude/dmh-web/src/content.json'))['weapons']}
SC=('single','pack2','far','move'); med={(s,c):st.median(R[g][s][c][0] for g in R) for s in ('early','mid','late') for c in SC}
print({f'{k[0]}/{k[1]}':v for k,v in med.items()}); rows=[]
for g in R:
    r=R[g]; rel=lambda s,c: r[s][c][0]/med[(s,c)]; sc=sum([rel(s,c) for s in ('early','mid','late') for c in ('single','pack2')])/6
    rows.append((sc,g,' '.join(f"{s[0]}:"+'/'.join(f"{rel(s,c):.2f}" for c in ('single','pack2')) for s in ('early','mid','late')), 'far %.2f move %.2f'%(r['mid']['far'][0]/r['mid']['single'][0], r['mid']['move'][0]/r['mid']['single'][0]), 'late1 %d pack %d'%(r['late']['single'][0],r['late']['pack2'][0]), 'reload %d%%'%(100*r['early']['single'][2])))
for x in sorted(rows): w=W[x[1]]; print(f"{x[0]:.2f} {x[1]:14s} {w['cls'][:7]:7s} {w.get('rarity','')[:5]:5s}", *x[2:], sep=' | ')
