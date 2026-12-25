# tail.py DIST LV seed frac every : once frac of the horde is dead, says every so many seconds how many are left, what they are, how far to walk and what state they are in
import sys, re
s = open('/tmp/w14/where.py').read()
s = s.replace("near});}", "left:g.toSpawn-(g.hordeK||0),sp:g.spawned,to2:g.toSpawn,cx:g.descent.beats&&g.descent.beats.cx?1:0,cxT:R.cx&&Math.round(R.cx.t),bossT:g.descent.bossT,kinds:(()=>{const o={};for(const E of L){const [a,b]=g.cellOf(E.pos.x,E.pos.z);const d=g.navDist[b*g.navW+a];const k=(E.ai||'?')+(E.isSummon||E.summoned?'*':'');o[k]=o[k]||[];o[k].push(d>1e8?'x':Math.round(d/10));}return o;})()});}")
s = s.replace("nx = FROM", "nx = 1e9; FR = FROM").replace("            if r['t'] >= nx:", "            if nx > 1e8 and r['kills'] >= FR * r.get('of', 1e9): nx = r['t']\n            if r['t'] >= nx:").replace("await pg.evaluate(STEP, 5 if nx - 5 <= (r['t'] if 'r' in dir() else 0) else 20)", "await pg.evaluate(STEP, 5 if nx < 1e8 else 15)")
exec(compile(s, 'tail', 'exec'))
