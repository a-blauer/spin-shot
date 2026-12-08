import json, sys
f = sys.argv[1]
for l in open(f):
  r=json.loads(l)
  if 'res' not in r: print(r); continue
  a,b=r['before'],r['after']; L=r['lvl'] or {}
  tag=('B' if L.get('boss') else '')+('H' if L.get('beh') else '')+('LS' if L.get('last') else '')
  print(('g ' if r.get('grind') else '  ')+f"L{r['lv']:>2}{tag:<2} p{L.get('power')} a{r['attempt']} {r['res']:<7} {r['gameSec']:>5}s k{r['kills']:>5} minHp{r['bot']['minHp']:.2f} low{r['bot']['lowHp']} sp+{b['spores']-a['spores']:>5} bank{b['spores']:>6} cls{a['clsLv']}->{b['clsLv']} rk{a['rank']}->{b['rank']} boss:{(r['boss'] or '-')[:22]} {r['bossSec']} crate{round(r['bot'].get('crateRuns',0))} noT{round(r['bot']['noTarget'])} mods{len(b['mods'])} buy{len(r['meta']['bought'])} wall{r['wallSec']}")
