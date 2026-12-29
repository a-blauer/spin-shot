import json,sys
D=json.load(open('/tmp/w33/dump.json')); print(len(D)); B=[int(x) for x in sys.argv[1].split(',')]
for d in D[:int(sys.argv[2])]:
    print(d['K'],d['t'],d['pos'])
    c=[json.loads(x) for x in d['cur']]
    for k in c[0]:
        v=[q[k] for q in c]
        if v[1]!=v[2]: print('  ',k,v)
    for b in B: print('   bone',b,[ [round(x,2) for x in (m[b][12:15]+m[b][4:7]+m[b][8:11])] for m in d['bm']])
