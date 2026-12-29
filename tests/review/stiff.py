# stiff.py DIST KEY,KEY|all SECS [PH=1,3] : which parts of a chapter boss never move against each other in a whole fight (one stiff piece)?
# made from snaps.py: He fights a player who runs round him; every step the place of each part of his body (against where he stands) is looked at. Printed, move by move:
#  pop   = a part that is somewhere else from one step to the next, and went slowly before and after (a jump between two poses), in hundredths of his height
#  start = a part that stood still and is at full speed a step later and stays so, in heights a second   (NOTES 558). env TOP=12
import asyncio, sys, os, json, http.server, threading, functools
from playwright.async_api import async_playwright
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'threat.py')).read(); KEYS_ = sys.argv[2]
exec(src[:src.index('RUN = """')].replace("PHS = os.environ.get('PH', '1,2,3')", "PHS = os.environ.get('PH', '1,3')")); TOP = int(os.environ.get('TOP', 14))
RUN = """async([ph,secs,away])=>{const g=__dmh,D=g.descent,P=g.player,E=g.boss,V=__THREE.Vector3;const want=[0,.95,.55,.2][ph];if(!E||E.dead)return {err:'no boss'};const B=E.puppet,A=B.actor;
 if(!B.parts||!B.kind)return {err:'no parts'};const M4=__THREE.Matrix4,mm=new M4();const N=[],nn=[],tri=[];B.parts.forEach((q,k)=>{const K=B.kind[k];if(!K||!K.geo)return;N.push(q);nn.push(q.role);tri.push(K.geo.index?K.geo.index.count/3:0);});
 const H=Math.max(200,(E.headY?E.headY()-E.feet().y:400));let side=1,tn=1,steps=0;const n=N.length,b0=[],mxA=new Float32Array(n*n),mxT=new Float32Array(n*n),idA=new Float32Array(n*n);let prev=null,idn=0;
 for(let i=0;i<secs*60;i++){for(const e of g.enemies)if(e!==E&&!e.dead){e.dead=e.remove=true;}E.health=E.maxHealth*want;P.health=P.maxHealth;P.dead=P.downed=false;const dx=P.pos.x-E.pos.x,dz=P.pos.z-E.pos.z,r=Math.hypot(dx,dz)||1;P.yaw=Math.atan2(dx,dz);tn-=1/60;if(tn<0){tn=.8+Math.random()*1.4;side=-side;}
  const o=Math.max(-1,Math.min(1,(away-r)/250));let vx=-dz/r*side+dx/r*o,vz=dx/r*side+dz/r*o;const m=Math.hypot(vx,vz)||1;vx/=m;vz/=m;const f=P.forward(),q=P.right();__sim(1,{fwd:vx*f.x+vz*f.z,right:vx*q.x+vz*q.z,sprint:1,fire:false});if(E.dead)break;if(i%4)continue;
  const L=N.map(q=>{if(!q.visible||q.fly)return null;B.partMatrix(q,mm);const e=mm.elements,s=Math.hypot(e[0],e[1],e[2])||1;return [e[0]/s,e[1]/s,e[2]/s,e[4]/s,e[5]/s,e[6]/s,e[8]/s,e[9]/s,e[10]/s,e[12],e[13],e[14]];});steps++;
  const idle=!E.act;for(let a=0;a<n;a++)for(let c=a+1;c<n;c++){const x=L[a],y=L[c];if(!x||!y)continue;const R=[];for(let u=0;u<3;u++)for(let v=0;v<3;v++)R.push(x[u*3]*y[v*3]+x[u*3+1]*y[v*3+1]+x[u*3+2]*y[v*3+2]);const d=[y[9]-x[9],y[10]-x[10],y[11]-x[11]];for(let u=0;u<3;u++)R.push(x[u*3]*d[0]+x[u*3+1]*d[1]+x[u*3+2]*d[2]);const k=a*n+c;if(!b0[k]){b0[k]=R;continue;}const Q=b0[k];let tr=0;for(let u=0;u<9;u++)tr+=R[u]*Q[u];const an=Math.acos(Math.max(-1,Math.min(1,(tr-1)/2)))*57.3,t=Math.hypot(R[9]-Q[9],R[10]-Q[10],R[11]-Q[11])/H*100;if(an>mxA[k])mxA[k]=an;if(t>mxT[k])mxT[k]=t;}
  if(i%600===0)await new Promise(r=>setTimeout(r,0));}
 const up=Array.from({length:n},(_,i)=>i),find=i=>up[i]===i?i:(up[i]=find(up[i]));for(let a=0;a<n;a++)for(let c=a+1;c<n;c++){const k=a*n+c;if(b0[k]&&mxA[k]<3&&mxT[k]<1.5)up[find(a)]=find(c);}
 const C={};nn.forEach((r,i)=>{const f=find(i);(C[f]=C[f]||[]).push(i);});return {parts:n,H:Math.round(H),steps,rigid:Object.values(C).filter(q=>q.length>1).map(q=>[q.reduce((s,i)=>s+tri[i],0),[...new Set(q.map(i=>nn[i]))].join('+')]).sort((a,b)=>b[0]-a[0]).map(q=>q[1]+' ('+Math.round(q[0])+')'),roles:[...new Set(nn)].join(' ')};}"""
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
                    await pg.evaluate('(d)=>{window.__DUMP=d}', os.environ.get('DUMP', '')); r = await pg.evaluate(RUN, [ph, SECS, AWAY]); print(f"  third {ph}: {r.get('err') or ''} {r.get('parts')} parts; roles: {r.get('roles')}\n    never move against each other: {r.get('rigid')}", flush=True)
                if os.environ.get('DUMP'): json.dump(await pg.evaluate('window.__dumps||[]'), open('/tmp/w33/dump.json', 'w'))
            except Exception as e: print(k, 'FAIL', str(e)[:400], flush=True)
            await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
