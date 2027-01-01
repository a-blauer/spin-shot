# lvup.py DIST KEYS|all : pictures and shapes that are sent to the card again and again while a level is played (after its first seconds), a second; and how many draws and messages a picture has
import asyncio, sys, os, re, json, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEYS = sys.argv[1:3]; BOT = open('/home/claude/dmh-test/bot/bot.js').read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 480, 'height': 202}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.add_init_script("(()=>{for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[n]=function(){};})()")
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)'); await pg.evaluate(BOT); L = await pg.evaluate('__levels().map(q=>q.key)'); K = L if KEYS == 'all' else KEYS.split(',')
        for k in K:
            r = await pg.evaluate("""async(key)=>{const M=__Meta;window.__dmhHold=true;__metaOff();M.setCreated&&M.setCreated();const n=__levels().find(q=>q.key===key).n;for(let q=1;q<n;q++)M.clearLevel(q);M.setLevelPick(n);if(window.__dmh.round||window.__dmh.metaRun||window.__did){await __restart(false);}window.__did=1;__beginRun();const t0=performance.now();while(!(__dmh.descent&&__dmh.descent.level&&__dmh.descent.level.key===key&&__dmh.phase==='Round')&&performance.now()-t0<60000)await new Promise(r=>setTimeout(r,100));
              const g=__dmh,P=g.player,R=g.renderer;const F=(await import('data:text/javascript,export default 1')).default;__bot.reset();g.godMode=true;P.god=true;g.tip=()=>{};const A=g.descent.A&&g.descent.A();for(const q of (A&&A.dest&&A.dest.folk)||[])await __loadFolk(q);
              const rr=g.render;g.render=()=>{};for(let i=0;i<60*6;i++){P.health=P.maxHealth;P.dead=P.downed=false;__sim(1,__bot.input);}g.render=rr;R.info.autoReset=false;const go=(n)=>{let c=0,t=0;for(let i=0;i<n;i++){P.health=P.maxHealth;__sim(1,__bot.input);R.info.reset();g.render();c+=R.info.render.calls;t+=R.info.render.triangles;}return [Math.round(c/n),Math.round(t/n/1000)];};go(60);window.__tx=[];const C={};let nb=0;window.__cb=(a)=>{nb++;const o=window.__cu,ge=o.geometry,k=(o.name||o.type)+'{'+Object.keys(o.userData||{}).slice(0,3).join(',')+'} v'+(ge.attributes.position?ge.attributes.position.count:'?')+(o.parent&&o.parent!==g.scene?'~':'');C[k]=(C[k]||0)+1;};
              let sub=0;const gl=R.getContext(),o1=gl.bufferSubData.bind(gl);gl.bufferSubData=(...a)=>{sub++;return o1(...a);};const ct=go(180);delete gl.bufferSubData;window.__cb=null;const T={};for(const q of window.__tx){const k=q.slice(1).join(' ');T[k]=(T[k]||0)+1;}return {calls:ct[0],ktris:ct[1],sub:+(sub/180).toFixed(1),newbuf:+(nb/180).toFixed(1),en:g.enemies.length,tex:Object.entries(T).filter(q=>q[1]>2).sort((a,b)=>b[1]-a[1]).slice(0,6),buf:Object.entries(C).filter(q=>q[1]>60).sort((a,b)=>b[1]-a[1]).slice(0,5)};}""", k); print(k, json.dumps(r)[:900], flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
