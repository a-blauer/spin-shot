# late_mate.py DIST : after the real loading screen, a teammate walks in: which shader programs are made only then?
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
DIST = sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'])
        pg = await b.new_page(viewport={'width': 320, 'height': 200}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200])); await pg.add_init_script('window.__curtain = true;')
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__Meta)')
        await pg.evaluate("()=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<4;k++)M.clearLevel(k);M.setLevelPick(3);__beginRun();}")
        for _ in range(300):
            await pg.wait_for_timeout(250)
            if await pg.evaluate('!!window.__loaded'): break
        print('loaded', await pg.evaluate('window.__loaded&&[Math.round(__loaded.all),__loaded.n]')); await pg.evaluate('window.__dmhHold=true')
        R = await pg.evaluate("""()=>{const g=__dmh,P=g.player,R=g.renderer,out=[];const rr=g.render.bind(g);g.render=()=>{};const run=(n)=>{for(let k=0;k<n;k++){__sim(1,{});rr(0.016);}};
          const seen=new Set(R.info.programs.map(q=>q.cacheKey));const news=(w)=>{for(const q of R.info.programs)if(!seen.has(q.cacheKey)){seen.add(q.cacheKey);const ids=q.cacheKey.split(',').slice(0,2).join(',');out.push(w+' NEW '+ids+' | '+R.info.programs.filter(x=>x!==q&&x.cacheKey.split(',').slice(0,2).join(',')===ids).map(x=>x.cacheKey.split(String.fromCharCode(10)).join(' ').slice(-60)).join(' // ')+' || mine '+q.cacheKey.split(String.fromCharCode(10)).join(' ').slice(-60)+' || '+(R.getContext().getShaderSource(q.fragmentShader)||'').split(String.fromCharCode(10)).slice(-3).join(' ').slice(-160));}};
          run(90);news('level alone');
          const net={role:'host',emit(){},me:'me'};const G=window.__G=new __Ghost(net,'x');G.name='Bo';G.fresh=true;G.dead=false;G.inTown=false;const f=P.forward();G.pos.copy(P.pos).addScaledVector(f,250);G.build(g.scene,__Meta.lookStr());G.group.position.set(G.pos.x,G.pos.y-95,G.pos.z);G.group.visible=true;run(60);news('teammate');
          for(const n of ['Copperhead','Quarter Horse','Intervention','Gusher','Come-Back Kid']){G.wdef=g.data.weapons.findIndex(w=>w.name===n);G.wskin='';G.fitGun(g);__poseHeld(G.char,0,0);run(40);news(n);}
          G.wskin='rune';G.wdef=g.data.weapons.findIndex(w=>w.name==='Lawman');G.fitGun(g);run(40);news('with a skin');
          return out;}""")
        for r in R: print(r[:900])
        print('done', len(R)); await b.close()
    s.shutdown()
asyncio.run(main())
