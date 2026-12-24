# a whole frame of a real fight: 250 about, the trigger held, HUD drawn: what each part costs in JS
import asyncio,http.server,threading,functools,random,json,sys
from playwright.async_api import async_playwright
exec(open('/tmp/ng/pf/perf4.py').read().split('async def main')[0].replace("DIST,LV,N=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])","DIST,LV,N=sys.argv[1],int(sys.argv[2]),250"))
def tl(p,big):
    nodes={n['id']:n for n in p['nodes']}; par={c:n['id'] for n in p['nodes'] for c in n.get('children',[])}
    def path(i):
        o=[]
        while i is not None and len(o)<60: f=nodes[i]['callFrame']; o.append(f['functionName']+':'+str(f['lineNumber']+1)); i=par.get(i)
        return o
    # group samples by top-level call (window.__sim / window.__F / draw) runs
    t=0; runs=[]; cur=None
    for i,sid in enumerate(p['samples']):
        d=p['timeDeltas'][i]; pa=path(sid); k=next((q.split(':')[0] for q in pa if q.startswith('window.__sim') or q.startswith('window.__F')),'other')
        if cur is None or cur[0]!=k: cur=[k,0,collections.Counter()]; runs.append(cur)
        cur[1]+=d
        for q in set(pa): cur[2][q]+=d
    runs.sort(key=lambda r:-r[1])
    for r in runs[:6]: print('  long',r[0],round(r[1]/1000),'ms:',', '.join(f'{a} {b/1000:.0f}' for a,b in r[2].most_common(26)))
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=DIST)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'])
        pg=await b.new_page(viewport={'width':1280,'height':720}); pg.set_default_timeout(600000); pg.on('pageerror',lambda e: print('[pe]',str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000)
        st=SETUP.replace("for(const E of g.enemies){const t0=E.takeHit.bind(E);E.takeHit=(a,...r)=>0;}","")
        print('set',await pg.evaluate(st,[LV,N])); c=await pg.context.new_cdp_session(pg); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval',{'interval':200})
        # everything the graphics card is asked to do is stubbed out, so only the page's own work is timed
        await pg.evaluate("""()=>{const g=__dmh;for(let i=0;i<20;i++)__F();const gl=g.renderer.getContext();for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear','blitFramebuffer'])gl[k]=()=>{};}""")
        FR=240
        await c.send('Profiler.start'); r=await pg.evaluate("""(n)=>{const g=__dmh,P=g.player;const o={sim:0,draw:0,hud:0,mx:0};for(let i=0;i<n;i++){__keep();P.slot.ammo=30;let t=performance.now(),t0=t;__sim(1,{fire:true});let u=performance.now();o.sim+=u-t;t=u;__F();u=performance.now();o.draw+=u-t;t=u;g.hud.draw(g,1/60,'play');u=performance.now();o.hud+=u-t;o.mx=Math.max(o.mx,u-t0);if(u-t0>55){(o.big=o.big||[]).push([i,Math.round(u-t0)]);}}return {sim:+(o.sim/n).toFixed(2),draw:+(o.draw/n).toFixed(2),hud:+(o.hud/n).toFixed(2),max:+o.mx.toFixed(1),big:o.big,alive:g.enemies.filter(E=>!E.dead).length};}""",FR); pr=(await c.send('Profiler.stop'))['profile']; S,I=prof(pr); tl(pr,[b[0] for b in r.get('big',[])] if r.get('big') else [])
        print(DIST,LV,json.dumps(r))
        if len(sys.argv)>3: print(' self:',', '.join(f'{k} {v/1000/FR:.2f}' for k,v in S.most_common(30) if v)); print(' incl:',', '.join(f'{k} {v/1000/FR:.2f}' for k,v in I.most_common(80) if v))
        await b.close()
    s.shutdown()
asyncio.run(main())
