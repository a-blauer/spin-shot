# firstdraw.py DIST KEY,KEY|all : what the graphics card draws for the first time ever in the middle of a level, after its loading screen (a program never drawn with, or one with a new layout of corners): on Windows that is when the last part of a program is made, and the game stands still for it (NOTES 553)
import asyncio, sys, re, json, collections, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEYS = sys.argv[1:3]; src = open('/tmp/w33/late.py').read(); ACT = eval(re.search(r'ACT = (\[.*?\])\nasync def main', src, re.S).group(1))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
AT = "()=>{__fdHook();__fd.stub=true;const P=__THREE.Material.prototype,f=P.setValues;P.setValues=function(v){const q=Error.stackTraceLimit;Error.stackTraceLimit=9;this.__at=new Error().stack.split('\\n').slice(2).map(q=>(q.match(/at (?:new )?([\\w.$<>]+).*?:(\\d+):\\d+\\)?$/)||[]).slice(1,3).join(':')).filter(q=>!/^(ShaderMaterial|_Material|MeshBasic|Material)/.test(q)).slice(0,3).join('<');Error.stackTraceLimit=q;return f.call(this,v);};}"
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); await pg.add_init_script(path='/tmp/w33/firstdraw.js')
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate(AT); tot = collections.Counter()
        ks = await pg.evaluate('__levels().map(q=>q.key)') if KEYS == 'all' else KEYS.split(',')
        for k in ks:
            await pg.evaluate("""(key)=>{window.__curtain=true;window.__loaded=null;window.__dmhHold=false;__fd.on=false;const g=__dmh,D=g.descent;g.godMode=true;__metaOff();D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);}""", k)
            await pg.wait_for_function('window.__loaded', timeout=90000); n0 = await pg.evaluate("()=>{__fd.log.length=0;__fd.on=true;return [__fd.progs.size,__renderer.info.programs.length]}"); print('%s: drawn with so far: %d of %d programs' % (k, *n0), flush=True)
            for nm, js in ACT:
                try: await pg.evaluate("async(js)=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;window.__dmhHold=true;await (new (Object.getPrototypeOf(async()=>{}).constructor)('g','D','P','V',js.replace(/__sim\\((\\d+)/g,(m,n)=>'await SIM('+n)))(Object.assign(g,{}),D,P,V);for(let i=0;i<3;i++)g.render();}".replace("(new (Object", "((window.SIM=async(n,i)=>{for(let q=0;q<n;q+=4){__sim(Math.min(4,n-q),i);g.render();}},0),new (Object"), js)
                except Exception as e: print('   ', nm, 'FAIL', str(e)[:200], flush=True)
                L = await pg.evaluate("()=>__fd.log.splice(0)"); tot['program'] += sum(1 for q in L if q[0] == 'program'); tot['layout'] += sum(1 for q in L if q[0] == 'layout')
                if L:
                    print('    %s: %d programs and %d layouts for the first time' % (nm, sum(1 for q in L if q[0] == 'program'), sum(1 for q in L if q[0] == 'layout')), flush=True)
                    for q in L[:14]: print('        %s %s %s' % (q[0], q[2], q[1][:230]))
        print('all:', dict(tot)); await b.close()
    s.shutdown()
asyncio.run(main())
