import json,sys,collections
G=collections.OrderedDict()
for f in sys.argv[1:]:
    for l in open(f):
        r=json.loads(l); G.setdefault((f.split('/')[-1].replace('.jsonl',''),r['cls']),[]).append(r)
for (f,c),L in G.items():
    n=len(L); by=collections.Counter(); m=lambda k: sum(r[k] for r in L)/n
    for r in L:
        for k,v in r['by'].items(): by[k.replace('gun ','')]+=v/n
    x=f"  boss {L[0]['bossHp']} ref {L[0]['ref']} dps/ref {m('dps')/L[0]['ref']:.1f}" if L[0].get('bossHp') else ''
    print(f"{f:12s}{c:11s} n{n} kpm {m('kpm'):5.0f} dps {m('dps'):6.0f} taken {m('taken'):5.0f} downs {m('downs'):4.1f} heads {m('heads'):.2f}{x}", {k:round(v) for k,v in by.most_common(7)}, (L[0]['err'] or [''])[0][:80])
