# pv.py OUT W H jobs.json : the training page with its preview; jobs: [[cls,key,form,alt,[times after cast]],...]; also shots of the whole page
import asyncio, sys, json, os, http.server, threading, functools, random
from playwright.async_api import async_playwright
PORT = random.randint(20000, 40000); OUT=sys.argv[1]; W,H=int(sys.argv[2]),int(sys.argv[3]); J=json.loads(sys.argv[4]) if len(sys.argv)>4 else []; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=os.environ.get('DIST','/tmp/fldist'))); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        c = await b.new_context(viewport={'width': W, 'height': H}); pg = await c.new_page(); pg.set_default_timeout(240000)
        pg.on('pageerror', lambda e: print('[pageerror]', e, (e.stack or '')[:700], flush=True)); pg.on('console', lambda m: print('['+m.type+']', m.text[:600], flush=True) if m.type in('error','warning') and '404' not in m.text and 'ERR_' not in m.text and 'GPU stall' not in m.text and 'GL Driver' not in m.text else None)
        await c.add_init_script('if(!localStorage.getItem("__m")){const S=' + open('/tmp/menus_state.json').read() + ';for(const k in S)localStorage.setItem(k,S[k]);localStorage.setItem("__m","1")}')
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__goVillage', timeout=240000)
        await pg.evaluate("async()=>{document.getElementById('title').style.display='none';document.getElementById('locker').style.display='none';await __goVillage();__setMode('play');__meta.Meta.classOpen=()=>true;__meta.Meta.gnomeHome=()=>true;for(let i=0;i<4;i++){const c=document.getElementById('claim');if(c&&c.style.display==='flex')c.querySelector('#cok').click()};__onVillage('trainer');window.__dmhHold=true;const cw=console.warn;console.warn=(...a)=>{if(String(a[0]).includes('sprite'))cw(a.join(' ')+' '+new Error().stack.split('\\n').slice(1,7).join('|'));};}")
        await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{for(let i=0;i<6;i++){const c=document.getElementById('claim');if(c&&c.style.display==='flex')c.querySelector('#cok').click()}}"); await pg.wait_for_timeout(500)
        await pg.evaluate('(z)=>{window.__abZ=z}', float(os.environ.get('Z','1.6')))
        for cls,key,form,alt,ts in J:
            # step by hand: the page's own loop is held, so what is played is exact
            r = await pg.evaluate("""([cls,key,form,alt])=>{const A=__abPrev;document.querySelector('[data-cls="'+cls+'"]').click();document.querySelector('[data-vslot="'+key+'"]').click();if(form||alt){const c=document.querySelector('[data-see="'+(alt?'a:'+alt:'f:'+form)+'"]');c.click();}window.__pvt=0;return A.on}""",[cls,key,form,alt])
            for t in ts:
                q = await pg.evaluate("""([t])=>{const A=__abPrev,g=__dmh;let n=0,kd=document.querySelector('.yp-key');A.sync(true);while(n++<1200){const In=A.input(1/60);A.hush(true);g.step(1/60,In);A.hush(false);if(A.since()>=t)break;}
                  A.size(window.__abZ||1.6);g.render();A.blit();const cv=document.querySelector('.yp-scr canvas');return [n,A.since().toFixed(2),g.enemies.filter(e=>!e.dead).length+'/'+g.enemies.length+' sp'+(g.player.spellPower()|0)+' hp'+((g.enemies[0]||{}).maxHealth|0),cv.width,cv.height,cv.toDataURL('image/jpeg',0.86)]}""",[t])
                import base64; open(f'{OUT}/{cls}_{key}_{form or "std"}{"_"+alt if alt else ""}_{t}.jpg','wb').write(base64.b64decode(q[5].split(',')[1])); print(cls,key,form,alt,t,q[:5],flush=True)
        if not J or os.environ.get('PAGE'):
            await pg.screenshot(path=f'{OUT}/page.jpg', type='jpeg', quality=88)
        r=await pg.evaluate("()=>{const P=__dmh.player;const o=[P.pos.x|0,P.pos.z|0,P.cls.id];document.querySelector('#shellbar .x,#shellbar [data-x]')?.click();dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));return o}"); await pg.wait_for_timeout(800)
        print('after', r, await pg.evaluate("()=>{const P=__dmh.player,g=__dmh;return [P.pos.x|0,P.pos.z|0,P.cls.id,!!g.abPrev,g.enemies.length,g.vm.hidden,P.pv,document.getElementById('gl').width,P.spells.slots,P.weapons.map(q=>q.def),__meta.Meta.practice()]}"))
        await b.close()
    s.shutdown()
asyncio.run(main())
