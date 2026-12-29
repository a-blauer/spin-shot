# snapb.py DIST KEY SECS [ACTS=1,2,3] : snaps.py for a Behemoth: parts of it that are somewhere else from one step to the next (pop, in hundredths of its height H), and parts that stood still and are at full speed a step later (start, H a second), move by move, while a player runs round it. env H=3000, TOP=12  (NOTES 558)
import asyncio, sys, os, json, http.server, threading, functools
from playwright.async_api import async_playwright
sys.argv, ARG = ['beyes.py', sys.argv[1], sys.argv[2], '/dev/null', '1', '10', '2'], sys.argv[:]
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'beyes.py')).read(); exec(src[:src.index('SHOT = """')]); SECS = float(ARG[3]); HH = float(os.environ.get('H', 3000)) if os.environ.get('H') else 3000.0; TOP = int(os.environ.get('TOP', 12)); R = float(os.environ.get('R', 2600)); SPD = 780.0
RUN = """async([secs,H,top])=>{const g=__dmh,F=g.descent.raid,V=__THREE.Vector3;const N=[],nn=[];
 const nm=new Map(),seen=new Set(),look=(o,p,d)=>{if(!o||typeof o!=='object'||seen.has(o)||d>4)return;seen.add(o);if(o.isObject3D){if(!nm.has(o))nm.set(o,p);return;}if(o.isBufferGeometry||o.isMaterial||o.isTexture||ArrayBuffer.isView(o)||o===g||o===g.player||o instanceof Map)return;for(const k in o){if(/^(g|game|D|mv|marks|c)$/.test(k))continue;let v;try{v=o[k];}catch(e){continue;}if(v&&typeof v==='object')look(v,p?p+'.'+k:k,d+1);}};look(F,'',0);
 const name=o=>{let q=o,s='';while(q){if(nm.has(q))return nm.get(q)+s;s='>';q=q.parent;}return '?';};
 const add=(root)=>root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.geometry||!o.geometry.attributes.position||o.geometry.attributes.position.count<24)return;const p=o.geometry.attributes.position;let b=-1,L=[0,0,0];for(let i=0;i<p.count;i+=Math.max(1,p.count>>9)){const d=p.getX(i)**2+p.getY(i)**2+p.getZ(i)**2;if(d>b){b=d;L=[p.getX(i),p.getY(i),p.getZ(i)];}}N.push([o,new V(...L)]);nn.push(name(o));});add(F.root);
 const LV=F.lv&&F.lv.F;if(LV)LV.forEach((m,i)=>{N.push([{lv:m},new V(0,0,0)]);nn.push('lv'+i);});
 let X=[];const pops={},starts={};let steps=0;const w=new V();const last={};
 for(let i=0;i<secs*60;i++){__step(1/60,0);F.root.updateMatrixWorld(true);const mv=F.mv.filter(M=>!/grab|ball|spike|drop|lash/.test(M.k)).map(M=>M.k.slice(2)+'@'+M.t.toFixed(1)).join('+')||'-';
  const row=N.map(([o,c])=>{if(o.lv){const e=o.lv.elements;return [e[12],e[13],e[14]];}let v=true;for(let q=o;q;q=q.parent){if(q.visible===false){v=false;break;}if(q===g.game)break;}if(!v)return null;const e=o.matrixWorld.elements;if(Math.abs(e[0])+Math.abs(e[1])+Math.abs(e[2])<1e-3)return null;w.copy(c).applyMatrix4(o.matrixWorld);return [w.x,w.y,w.z];});X.push([row,mv]);if(X.length>4)X.shift();steps++;if(X.length<4)continue;
  const [r0,r1,r2,r3]=X.map(q=>q[0]),K=X[2][1];const d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])/H;for(let k=0;k<N.length;k++){const a0=r0[k],a1=r1[k],a2=r2[k],a3=r3[k];if(!a0||!a1||!a2||!a3)continue;const d0=d(a0,a1),d1=d(a1,a2),d2=d(a2,a3),pop=d1-1.6*Math.max(d0,d2)-0.012;if(pop>0){const Q=pops[K]=pops[K]||{n:0,m:0,w:''};Q.n++;if(pop>Q.m){Q.m=pop;Q.w=nn[k];}}
   if(d0*60<0.15&&d1*60>1.6&&d2>0.7*d1){const Q=starts[K]=starts[K]||{n:0,m:0,w:''};Q.n++;if(d1*60>Q.m){Q.m=d1*60;Q.w=nn[k];}}}
  if(i%300===0)await new Promise(r=>setTimeout(r,0));}
 const out=(O,s)=>Object.entries(O).sort((a,b)=>b[1].m-a[1].m).slice(0,top).map(([q,v])=>`${q} ${v.w} ${(v.m*s).toFixed(1)} (${v.n})`).join(', ');return {parts:N.length,steps,pops:out(pops,100),starts:out(starts,1)};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for act in [int(x) for x in os.environ.get('ACTS', '1,2,3').split(',')]:
            pg = await b.new_page(viewport={'width': 320, 'height': 200}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
            try:
                await pg.evaluate('__diffTest.setDifficulty(0)'); await pg.evaluate(ENTER, [KEY, '']); await pg.evaluate(STEP, [SPD, R]); print('==', KEY, await pg.evaluate(GO, [act, [], R]), flush=True)
                r = await pg.evaluate(RUN, [SECS, HH, TOP]); print(f"  act {act}: {r.get('parts')} parts, {r.get('steps')} steps\n    pops: {r.get('pops')}\n    starts: {r.get('starts')}", flush=True)
            except Exception as e: print(KEY, 'FAIL', str(e)[:400], flush=True)
            await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
