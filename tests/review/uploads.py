# uploads.py DIST KEY,KEY… [SECS] : as a player goes (no test mode, home between two levels): what is still sent to the graphics card in the middle of the fight, once the loading screen has gone: pictures and shapes of 256 KB and more, and programs, with the moment and where from (NOTES 553)
import asyncio, sys, re, json, os, collections, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; KEYS = sys.argv[2].split(','); SECS = float(sys.argv[3]) if len(sys.argv) > 3 else 20; W, H = int(os.environ.get('W', 480)), int(os.environ.get('H', 260))
src = open('/tmp/w33/lvmem.py').read(); ORD = eval(re.search(r'ORD = (\[.*?\])', src, re.S).group(1)); ml = open('/tmp/w33/menulag.py').read(); SAVE = re.search(r"SAVE = '''(.*?)'''", ml, re.S).group(1); MORE = re.search(r"MORE = '''(.*?)'''", ml, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
HOOK = """(()=>{const P=WebGL2RenderingContext.prototype;window.__up=[];window.__upOn=false;const site=()=>{const q=Error.stackTraceLimit;Error.stackTraceLimit=22;const s=new Error().stack;Error.stackTraceLimit=q;return s.split('\\n').slice(3).map(l=>(l.match(/at (?:new )?([\\w.$<>]+)/)||[])[1]||'?').filter(x=>!/^(WebGL|Object\\.|render(Object|Scene|er)|uploadTexture|setTexture|updateAttribute|createBuffer|_update|update$|get\\d*$|onFirstUse|getProgram|setProgram|initMaterial|acquire|setupVertex|Reflect|createProgram)/.test(x)).slice(0,7).join('<')};
 const BPP=(f)=>({0x8058:4,0x8C43:4,0x881A:8,0x8814:16,0x822D:2,0x8229:1,0x822B:2,0x81A5:2,0x81A6:4,0x8CAC:4,0x1908:4}[f]||4);const cv=(c)=>c===(window.__dmh&&__dmh.renderer&&__dmh.renderer.getContext())?'':' (small one)';
 const w=(n,size,kind)=>{const o=P[n];P[n]=function(...a){const t0=performance.now(),r=o.apply(this,a);if(window.__upOn){const b=size(a);if(b>=262144||kind==='program')window.__up.push([Math.round(performance.now()-window.__upT),kind,Math.round(b/1024),Math.round((performance.now()-t0)*10)/10,site()]);}return r;};};
 w('texStorage2D',([,l,f,x,y])=>x*y*BPP(f)*(l>1?1.33:1),'picture');w('texImage2D',(a)=>{if(a.length>=9)return a[3]*a[4]*BPP(a[2]);const s=a[5];return (s.width||0)*(s.height||0)*4;},'picture');w('bufferData',([,d])=>typeof d==='number'?d:d.byteLength,'shape');w('linkProgram',()=>1024,'program');})()"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'])
        cx = await b.new_context(viewport={'width': W, 'height': H}); pg = await cx.new_page(); pg.set_default_timeout(900000); base = f'http://127.0.0.1:{s.server_address[1]}/index.html'
        await pg.goto(base + '?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000); await pg.evaluate('()=>{' + SAVE.replace('LVN', '24') + '}'); await pg.goto(base + '?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000); await pg.evaluate('()=>{' + MORE + '}'); await pg.close()
        pg = await cx.new_page(); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); await pg.add_init_script(HOOK)
        await pg.goto(base); await pg.wait_for_function("document.body.classList.contains('ready')", timeout=300000); await pg.wait_for_timeout(1500); await pg.click('#playbtn'); await pg.wait_for_timeout(3000)
        if await pg.evaluate("!!document.querySelector('#lclose')&&document.querySelector('#lclose').offsetParent!==null"): await pg.click('#lclose')
        await pg.wait_for_timeout(5000)
        for k in KEYS:
            n = ORD.index(k); await pg.evaluate("()=>{window.__loaded=null;__dmh.onVillage('gate');}"); await pg.wait_for_timeout(500); await pg.evaluate("(n)=>{const c=document.querySelector('[data-lvl=\"'+n+'\"]');if(c)c.click();}", n); await pg.wait_for_timeout(300)
            for i in range(5):
                if await pg.evaluate("!!document.querySelector('#lbstart')&&document.querySelector('#lbstart').offsetParent!==null"): break
                await pg.evaluate("()=>{const L=[...document.querySelectorAll('#lobby button')].filter(b=>b.offsetParent&&/next|solo|play|choose|loadout|on|go/i.test(b.textContent));if(L.length)L[L.length-1].click();}"); await pg.wait_for_timeout(500)
            await pg.evaluate("()=>{const b=document.querySelector('#lbstart');if(b)b.click();}"); await pg.wait_for_function('window.__loaded', timeout=300000)
            r = await pg.evaluate("""async(secs)=>{const g=__dmh,P=g.player;g.godMode=true;P.god=true;window.__up.length=0;window.__upT=performance.now();window.__upOn=true;const n=Math.round(secs*60/6);let worst=0;for(let i=0;i<n;i++){__sim(6,(q)=>({fire:((i*6+q)>>3)%2,firePressed:(i*6+q)%9===0?1:0,fwd:(i>>4)%3?1:0,right:Math.sin(i/12)>0?1:-1,lookX:9}));for(const e of g.enemies)if(!e.dead&&Math.random()<0.02)try{e.takeDamage(1e7,{},P)}catch(x){}const a=performance.now();g.render();worst=Math.max(worst,performance.now()-a);if(i%8===0)await new Promise(r=>setTimeout(r,0));}window.__upOn=false;return [g.killed,Math.round(worst),window.__up];}""", SECS)
            U = r[2]; P = sum(1 for u in U if u[1] == 'program'); pc = sum(u[2] for u in U if u[1] == 'picture') / 1024; sh = sum(u[2] for u in U if u[1] == 'shape') / 1024; ms = sum(u[3] for u in U)
            print('%s: %s killed, the slowest picture %d ms | sent in the fight: pictures %.0f MB, shapes %.0f MB, programs %d, %d ms of calls' % (k, r[0], r[1], pc, sh, P, ms), flush=True)
            G = collections.OrderedDict()
            for t, kind, kb, d, st in U: q = G.setdefault((kind, st), [0, 0, 0, t]); q[0] += 1; q[1] += kb; q[2] += d
            for (kind, st), (c, kb, d, t) in sorted(G.items(), key=lambda q: -q[1][1])[:9]: print('    %s ×%d, %.1f MB, %.0f ms, first at %.1f s: %s' % (kind, c, kb / 1024, d, t / 1000, st[:200]))
            await pg.evaluate("()=>{const g=__dmh;g.levelDone=true;g.victory=true;}"); await pg.wait_for_timeout(1000); await pg.evaluate("()=>{const b=document.querySelector('[data-home]');if(b)b.click();}"); await pg.wait_for_timeout(1200); await pg.wait_for_function("window.__dmh&&__dmh.built&&__dmh.village&&__dmh.village.on", timeout=200000); await pg.wait_for_timeout(2500)
        await b.close()
    s.shutdown()
asyncio.run(main())
