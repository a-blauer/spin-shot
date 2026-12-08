import json, sys, collections
def load(f): return [json.loads(l) for l in open(f)]
for f in sys.argv[1:]:
  R=load(f); runs=[r for r in R if 'res' in r]
  print('==',f, 'attempts',len(runs),'gameMin',round(sum(r['gameSec'] for r in runs)/60))
  cum=0; first={}
  per=collections.OrderedDict()
  for r in runs:
    cum+=r['gameSec']; lv=r['lv']; g=r.get('grind')
    p=per.setdefault(lv,dict(main=0,died=0,grind=0,gdied=0,clear=None,cum=None,sp=None,spMin=None,boss=None,bsec=None,kills=None,minhp=None,a=None))
    if g: p['grind']+=1; p['gdied']+= r['res']=='died'
    else:
      p['main']+=1; p['died']+= r['res']=='died'
      if r['res']=='cleared': p.update(clear=r['gameSec'],cum=round(cum/60),sp=r['sporesRun'],spMin=round(r['sporesRun']/(r['gameSec']/60)),boss=r['boss'],bsec=r['bossSec'],kills=r['kills'],minhp=round(r['bot']['minHp'],2),a=r['after'])
  print('lv tries died | grind gdied | clear_s kills  sporesRun sp/min | boss_s | cumMin clsLv rank modsOwned gunLv')
  for lv,p in per.items():
    a=p['a'] or {}
    gl=a.get('guns',[''])[0].split(' ')[1] if a.get('guns') else ''
    print(f"{lv:>2} {p['main']:>4} {p['died']:>4} | {p['grind']:>4} {p['gdied']:>4} | {p['clear']!s:>6} {p['kills']!s:>5} {p['sp']!s:>6} {p['spMin']!s:>6} | {p['bsec']!s:>6} | {p['cum']!s:>5} {a.get('clsLv','')!s:>4} {a.get('rank','')!s:>4} {len(a.get('mods',[])) if a else '':>4} {gl}")
