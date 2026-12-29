# snaps.py DIST KEY,KEY|all SECS [PH=1,2,3] : does a chapter boss move without a jerk? He fights a player who runs round him; every step the place of each part of his body (against where he stands) is looked at. Printed, move by move:
#  pop   = a part that is somewhere else from one step to the next, and went slowly before and after (a jump between two poses), in hundredths of his height
#  start = a part that stood still and is at full speed a step later and stays so, in heights a second   (NOTES 558). env TOP=12
import asyncio, sys, os, json, http.server, threading, functools
from playwright.async_api import async_playwright
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'threat.py')).read(); KEYS_ = sys.argv[2]
exec(src[:src.index('RUN = """')].replace("PHS = os.environ.get('PH', '1,2,3')", "PHS = os.environ.get('PH', '1,3')")); TOP = int(os.environ.get('TOP', 14))
RUN = """async([ph,secs,away])=>{const g=__dmh,D=g.descent,P=g.player,E=g.boss,V=__THREE.Vector3;const want=[0,.95,.55,.2][ph];if(!E||E.dead)return {err:'no boss'};const B=E.puppet,A=B.actor;
 if(!B.parts||!B.kind)return {err:'no parts'};const M4=__THREE.Matrix4,mm=new M4();const N=[],nn=[];B.parts.forEach((q,k)=>{const K=B.kind[k];if(!K||!K.geo)return;const p=K.geo.attributes.position;let b=-1,L=[0,0,0];for(let i=0;i<p.count;i+=3){const d=p.getX(i)**2+p.getY(i)**2+p.getZ(i)**2;if(d>b){b=d;L=[p.getX(i),p.getY(i),p.getZ(i)];}}N.push([q,L]);nn.push(q.role);});
 const H=Math.max(200,(E.headY?E.headY()-E.feet().y:400));let X=[],side=1,tn=1;const pops={},starts={};let steps=0,lastAct='',actAt=0;const w=new V();
 for(let i=0;i<secs*60;i++){for(const e of g.enemies)if(e!==E&&!e.dead){e.dead=e.remove=true;}E.health=E.maxHealth*want;P.health=P.maxHealth;P.dead=P.downed=false;const dx=P.pos.x-E.pos.x,dz=P.pos.z-E.pos.z,r=Math.hypot(dx,dz)||1;P.yaw=Math.atan2(dx,dz);tn-=1/60;if(tn<0){tn=.8+Math.random()*1.4;side=-side;}
  const o=Math.max(-1,Math.min(1,(away-r)/250));let vx=-dz/r*side+dx/r*o,vz=dx/r*side+dz/r*o;const m=Math.hypot(vx,vz)||1;vx/=m;vz/=m;const f=P.forward(),q=P.right();__sim(1,{fwd:vx*f.x+vz*f.z,right:vx*q.x+vz*q.z,sprint:1,fire:false});if(E.dead)break;
  const a=E.act?E.act.n:'-';if(a!==lastAct){lastAct=a;actAt=0;}else actAt+=1/60;const RM=B.rootMatrix().clone(),row=N.map(([q,L])=>{if(!q.visible||q.fly)return null;B.partMatrix(q,mm);mm.premultiply(RM);const e=mm.elements;return [0,1,2].map(j=>e[j]*L[0]+e[4+j]*L[1]+e[8+j]*L[2]+e[12+j]-[E.pos.x,E.pos.y,E.pos.z][j]);});const ch={};if(A&&A.cur)for(const c in A.cur){const v=A.cur[c];if(Array.isArray(v))ch[c]=v.slice();}if(window.__DUMP&&A.bm)ch._bm=null,window.__bmH=(window.__bmH||[]).concat([A.bm.map(m=>m.elements.map(v=>+v.toFixed(2)))]).slice(-4),window.__curH=(window.__curH||[]).concat([JSON.stringify(A.cur,(k,v)=>typeof v==='number'?+v.toFixed(1):v)]).slice(-4);delete ch._bm;ch.yaw=[(B.yaw3||0)*57.3];ch.pos=[E.pos.x,E.pos.y,E.pos.z];ch.rise=[A&&A.rise||0];ch.root=(()=>{const e=RM.elements;return [e[12],e[13],e[14]];})();ch.fwd=[RM.elements[8]*57.3,RM.elements[10]*57.3];if(A&&A.feetAt)ch.feetAt=[].concat(...A.feetAt.map(q=>q&&q.p?[q.p.x,q.p.y,q.p.z]:[]));X.push([row,a,actAt,ch]);if(X.length>4)X.shift();steps++;if(X.length<4)continue;
  const [r0,r1,r2,r3]=X.map(q=>q[0]),[,ac,at]=X[2];const why=()=>{const C=X.map(q=>q[3]),o=[];for(const c in C[2]){for(let j=0;j<C[2][c].length;j++){const a=C[0][c]&&C[0][c][j],b=C[1][c]&&C[1][c][j],d=C[2][c][j],e=C[3][c]&&C[3][c][j];if([a,b,d,e].some(x=>typeof x!=='number'))continue;const j0=Math.abs(d-b)-1.6*Math.max(Math.abs(b-a),Math.abs(e-d));if(j0>(c==='yaw'||c==='fwd'?4:3))o.push([j0,`${c}${j}:${b.toFixed(0)}>${d.toFixed(0)}`]);}}return o.sort((x,y)=>y[0]-x[0]).slice(0,3).map(q=>q[1]).join(' ');};for(let k=0;k<N.length;k++){const a0=r0[k],a1=r1[k],a2=r2[k],a3=r3[k];if(!a0||!a1||!a2||!a3)continue;const d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])/H;const d0=d(a0,a1),d1=d(a1,a2),d2=d(a2,a3);const pop=d1-1.6*Math.max(d0,d2)-0.03;if(pop>0){const K=ac+'@'+at.toFixed(1),Q=pops[K]=pops[K]||{n:0,m:0,w:''};Q.n++;if(window.__DUMP&&nn[k]===window.__DUMP&&!(window.__dumps||[]).some(q=>q.K===K))(window.__dumps=window.__dumps||[]).push({K,t:X.map(q=>q[2].toFixed(3)),pos:[a0,a1,a2,a3].map(p=>p.map(Math.round)),bm:window.__bmH.slice(),cur:window.__curH.slice()});if(pop>Q.m){Q.m=pop;Q.w=nn[k]+' ['+why()+']';}}
   if(d0*60<0.4&&d1*60>4.5&&d2>0.7*d1){const K=ac+'@'+at.toFixed(1),Q=starts[K]=starts[K]||{n:0,m:0,w:''};Q.n++;if(d1*60>Q.m){Q.m=d1*60;Q.w=nn[k]+' ['+why()+']';}}}
  if(i%600===0)await new Promise(r=>setTimeout(r,0));}
 const out=(O,k)=>Object.entries(O).sort((a,b)=>b[1].m-a[1].m).slice(0,k).map(([q,v])=>`${q} ${v.w} ${v.m<1&&k?Math.round(v.m*100):v.m.toFixed(1)} (${v.n})`).join(', ');return {parts:N.length,H:Math.round(H),steps,pops:out(pops,%TOP%),starts:out(starts,%TOP%)};}""".replace('%TOP%', str(TOP))
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    ks = 'gate,keep,reed,oak,market,iron,caves,cata,abbey'.split(',') if KEYS == 'all' else KEYS.split(',')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for k in ks:
            pg = await b.new_page(viewport={'width': 320, 'height': 200}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
            try:
                await pg.evaluate('__diffTest.setDifficulty(0)'); await pg.evaluate(ENTER, [k, '']); print('==', k, await pg.evaluate(GO), flush=True)
                for ph in [int(x) for x in PHS.split(',')]:
                    await pg.evaluate('(d)=>{window.__DUMP=d}', os.environ.get('DUMP', '')); r = await pg.evaluate(RUN, [ph, SECS, AWAY]); print(f"  third {ph}: {r.get('err') or ''} {r.get('parts')} parts, height {r.get('H')}\n    pops: {r.get('pops')}\n    starts: {r.get('starts')}", flush=True)
                if os.environ.get('DUMP'): json.dump(await pg.evaluate('window.__dumps||[]'), open('/tmp/w33/dump.json', 'w'))
            except Exception as e: print(k, 'FAIL', str(e)[:400], flush=True)
            await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
