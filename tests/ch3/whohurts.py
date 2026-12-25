import sys
src=open('/tmp/w9/len/time_d.py').read()
src=src.replace("window.__o={","const rd=g.player.receiveDamage.bind(g.player);window.__hits=[];g.player.receiveDamage=(a,...r)=>{const h0=g.player.health,s0=g.player.shield||0;const q=rd(a,...r);const L=g.descent.rule?g.descent.rule.loc(g.player.pos):[0,0];const d=(h0+s0)-(g.player.health+(g.player.shield||0));if(d>0.5)window.__hits.push([Math.round(g.time*10)/10,Math.round(d),String(r[5]||(r[0]&&(r[0].name||r[0].ai))||''),Math.round(g.player.health),L.map(Math.round)]);return q;};window.__o={",1)
src=src.replace("if r['done'] or r['t'] > 1100: break","if r['done'] or r['t'] > LIM or r.get('phase')=='GameOver': print(json.dumps(await pg.evaluate(SUM)), flush=True); break".replace('LIM',sys.argv[1] if len(sys.argv)>1 else '1100'))
src=src.replace("async def main():",'''SUM="""()=>{const g=__dmh,D=g.descent,R=D.rule,P=g.player,H=window.__hits,by={};for(const h of H){const k=h[2];by[k]=by[k]||[0,0];by[k][0]+=h[1];by[k][1]++;}return {last:H.slice(-10),by:Object.entries(by).sort((a,b)=>b[1][0]-a[1][0]).slice(0,8),maxH:P.maxHealth,t:Math.round(g.time),k:R&&R.k,buds:R&&R.buds&&R.buds.map(K=>[K.T.st,Math.round(K.T.hp*10)/10]),left:R&&R.budLeft&&R.budLeft(),alive:g.aliveCount()};}"""
async def main():''',1)
open('/tmp/w12/dmg_run.py','w').write(src)
