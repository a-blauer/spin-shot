import asyncio, sys, json, http.server, threading, functools, os
from playwright.async_api import async_playwright
DIST = sys.argv[1]; REAL = len(sys.argv) > 2
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """() => { const g=__dmh,P=g.player,W=g.data.weapons,vm=g.vm,out=[]; g.render=()=>{};
 const T={}; const wrap=(o,nm)=>{ for(const k of Object.getOwnPropertyNames(o)){ const d=Object.getOwnPropertyDescriptor(o,k); if(!d||typeof d.value!=='function'||k==='constructor')continue; const f=d.value; o[k]=function(...a){const t=performance.now();try{return f.apply(this,a);}finally{const e=performance.now()-t;T[nm+k]=(T[nm+k]||0)+e;}}; } };
 wrap(Object.getPrototypeOf(vm),'vm.'); wrap(Object.getPrototypeOf(P),'P.');
 for(let r=0;r<6;r++){ for(const k in T)delete T[k]; const i=P.weapons.findIndex((S,k)=>S.def>=0&&k!==P.active); P.switchTo(i); let m=0,best=null; for(let q=0;q<40;q++){ const w0=vm.weaponDef; for(const k in T)delete T[k]; const a=performance.now(); __sim(1,{}); const e=performance.now()-a; if(e>m){m=e;best=Object.entries(T).sort((x,y)=>y[1]-x[1]).slice(0,14).map(([k,v])=>k+' '+v.toFixed(0)).join(', ')+(vm.weaponDef!==w0?' [CHANGED]':'');} } out.push([W[P.slot.def].name,Math.round(m),best]); }
 return out; }"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200]))
        if REAL: await pg.add_init_script('window.__curtain = true;')
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__Meta)')
        await pg.evaluate("(n)=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<n;k++)M.clearLevel(k);window.__dmhHold=true;M.setLevelPick(n);__beginRun();}", 3)
        for _ in range(300):
            await pg.wait_for_timeout(250)
            if await pg.evaluate('!!(__dmh.descent&&__dmh.descent.level&&__dmh.player.pos)' + ('&&!!window.__loaded' if REAL else '')): break
        await pg.evaluate('()=>{__sim(60,{})}')
        for r in await pg.evaluate(JS): print(r)
        await b.close()
    s.shutdown()
asyncio.run(main())
