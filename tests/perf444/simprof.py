# what a packed screen costs: perf4.py DIST LV N  -> sim ms a step, JS ms a drawn frame, calls, triangles, and the functions that take the time
import asyncio,http.server,threading,functools,random,json,sys,collections
from playwright.async_api import async_playwright
DIST,LV,N=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); PORT=random.randint(20000,40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
SETUP="""([lv,n])=>{window.requestAnimationFrame=()=>0;window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player,V=P.pos.constructor;g.godMode=true;g.tip=()=>{};Math.random=(()=>{let s=12345;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;}})();D.setLevel(lv);D.enter(1);if(D.rule)D.rule.mute=true;
 for(let k=0;k<6;k++)__sim(30,{});
 const st=D.spotNear?null:null;let t=0;while(g.enemies.filter(E=>!E.dead).length<n&&t++<n*3){const a=(Math.random()-0.5)*1.9,d=350+Math.random()*2100,f=P.forward?P.forward():new V(0,0,1);const yaw=Math.atan2(f.x,f.z)+a;const p=new V(P.pos.x+Math.sin(yaw)*d,P.pos.y+20,P.pos.z+Math.cos(yaw)*d);if(!D.openAt(p.x,p.z))continue;const E=g.spawnOne?g.spawnOne(p,true):null;if(E){E.emerge=0;E.introDone=true;}}
 if(D.rule){D.rule.smash=()=>{};D.rule.run=()=>{};D.rule.startPiece=()=>{};}if(D.beats)D.beats.tick=()=>{};g.toSpawn=g.spawned+1e6;g.capNow=()=>0;P.receiveDamage=()=>{};for(const E of g.enemies){const t0=E.takeHit.bind(E);E.takeHit=(a,...r)=>0;} window.__F=()=>{g.render();}; window.__keep=()=>{for(const E of g.enemies){if(!E.dead)E.health=E.maxHealth;}P.health=P.maxHealth;}; for(let k=0;k<30;k++){__sim(1,{});} g.perfLv=0; return [g.enemies.filter(E=>!E.dead).length,D.level.key];}"""
def prof(p):
    nodes={n['id']:n for n in p['nodes']}; dt=p['timeDeltas']; self_=collections.Counter()
    for i,s in enumerate(p['samples']): self_[s]+=dt[i] if i<len(dt) else 0
    ch={n['id']:n.get('children',[]) for n in p['nodes']}; tot={}
    def T(i):
        if i in tot: return tot[i]
        tot[i]=self_[i]+sum(T(c) for c in ch[i]); return tot[i]
    sys.setrecursionlimit(10000)
    for i in nodes: T(i)
    S=collections.Counter(); I=collections.Counter(); par={c:i for i in ch for c in ch[i]}
    for i,n in nodes.items():
        f=n['callFrame']; k=f['functionName']+':'+str(f['lineNumber']+1); S[k]+=self_[i]
        q=par.get(i); rec=False
        while q is not None:
            g=nodes[q]['callFrame']
            if g['functionName']+':'+str(g['lineNumber']+1)==k: rec=True; break
            q=par.get(q)
        if not rec: I[k]+=tot[i]
    return S,I
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=DIST)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'])
        pg=await b.new_page(viewport={'width':1280,'height':720}); pg.set_default_timeout(600000); pg.on('pageerror',lambda e: print('[pe]',str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000)
        print('set',await pg.evaluate(SETUP,[LV,N])); c=await pg.context.new_cdp_session(pg); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval',{'interval':200})
        await pg.evaluate("()=>{for(let i=0;i<4;i++){__F();}}")
        STEPS=400
        await c.send('Profiler.start'); ms=await pg.evaluate("(n)=>{const t=performance.now();for(let i=0;i<n;i++){__keep();__dmh.step(1/60,__simIn());}return performance.now()-t;}" if False else "(n)=>{let a=0;for(let i=0;i<n;i+=1){__keep();const t=performance.now();__sim(1,{});a+=performance.now()-t;}return a;}",STEPS); S,I=prof((await c.send('Profiler.stop'))['profile'])
        print('SIM ms/step %.2f  alive'%(ms/STEPS),await pg.evaluate("()=>__dmh.enemies.filter(E=>!E.dead).length"))
        print(' self:',', '.join(f'{k} {v/1000/STEPS:.2f}' for k,v in S.most_common(34) if v)); 1 and print(' incl:',', '.join(f'{k} {v/1000/STEPS:.2f}' for k,v in I.most_common(70) if v))
        await b.close(); s.shutdown(); return
        await c.send('Profiler.start'); r=await pg.evaluate("""async(n)=>{const g=__dmh,R=g.renderer,I=R.info,gl=R.getContext(),px=new Uint8Array(4);let js=0,all=0,calls=0,tris=0;I.autoReset=false;for(let i=0;i<n;i++){__sim(1,{});I.reset();const t=performance.now();__F();js+=performance.now()-t;gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);all+=performance.now()-t;calls+=I.render.calls;tris+=I.render.triangles;}I.autoReset=true;return {js:js/n,all:all/n,calls:calls/n,tris:tris/n/1000,b3:g.b3};}""",FR); S,I=prof((await c.send('Profiler.stop'))['profile'])
        print('DRAW',json.dumps({k:(round(v,1) if isinstance(v,(int,float)) else v) for k,v in r.items()})[:900]); print(' self:',', '.join(f'{k} {v/1000/FR:.2f}' for k,v in S.most_common(22) if v)); 1 and print(' incl:',', '.join(f'{k} {v/1000/FR:.2f}' for k,v in I.most_common(20) if v))
        r=await pg.evaluate('''()=>{const g=__dmh,R=g.renderer,gl=R.getContext(),px=new Uint8Array(4),I=R.info;for(let i=0;i<25;i++)__F();const M=(n)=>{I.autoReset=false;for(let i=0;i<4;i++){__F();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);}I.reset();const t=performance.now();for(let i=0;i<n;i++){__F();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);}I.autoReset=true;return [Math.round((performance.now()-t)/n),Math.round(I.render.calls/n),Math.round(I.render.triangles/n/1000)+'k'];};const o={all:M(5)};const L=g.enemies;const b3=g.b3?JSON.stringify(g.b3):'';g.enemies=[];o.noEnemies=M(5);g.enemies=L;return JSON.stringify(o)+' '+b3;}'''); print('GPU proxy (software ms, calls, tris)',r)
        await pg.evaluate("()=>{__F();}"); await pg.screenshot(path='/tmp/ng/pf/view_%s_%d.png'%(DIST.split('/')[-1],LV)); await b.close()
    s.shutdown()
asyncio.run(main())
