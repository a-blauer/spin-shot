# the program on Linux with the same files: does it start, does the game run in it, does it take an update, a broken one, none
import asyncio, os, subprocess, sys, json, time, http.server, threading, functools, shutil, re, urllib.request
from playwright.async_api import async_playwright
ROOT='/tmp/w40/exeroot2'; PAGE='/tmp/w40/exepage'; DATA='/tmp/w40/exedata2'; PORT=int(sys.argv[1]) if len(sys.argv)>1 else 47123
class Q(http.server.SimpleHTTPRequestHandler):
    hits=[]
    def log_message(self,*a): pass
    def do_GET(self): Q.hits.append(self.path.split('?')[0]); super().do_GET()
def page():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=PAGE)); threading.Thread(target=s.serve_forever,daemon=True).start(); return s
async def run(name, js, wait_game=True, shot=None, env={}):
    e=dict(os.environ,GWG_ROOT=ROOT,GWG_DATA=DATA,GWG_PAGE=f'http://127.0.0.1:{PORT}/',GWG_LOG='1',**env); p=subprocess.Popen(['xvfb-run','-a','-s','-screen 0 1600x900x24','/home/claude/exe/linux/electron','--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--remote-debugging-port=9333'],env=e,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
    out=[]; threading.Thread(target=lambda:[out.append(l) for l in p.stdout],daemon=True).start(); r=None
    try:
        async with async_playwright() as pw:
            b=None
            for _ in range(60):
                try: b=await pw.chromium.connect_over_cdp('http://127.0.0.1:9333'); break
                except Exception: await asyncio.sleep(0.5)
            pg=None
            for _ in range(240):
                for c in b.contexts:
                    for q in c.pages:
                        if q.url.startswith('gnomes://game/index.html'): pg=q
                if pg: break
                await asyncio.sleep(0.25)
            if not pg: print(name,'no game window',[q.url for c in b.contexts for q in c.pages]); return
            errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200])); 
            if wait_game: await pg.wait_for_function("document.body.classList.contains('ready')",timeout=240000)
            r=await pg.evaluate(js); print(name, json.dumps(r)[:900], 'errors', errs, 'pages asked for', sorted(set(Q.hits))[:8], flush=True); Q.hits.clear()
            if shot: await pg.screenshot(path=shot)
            await b.close()
    finally:
        subprocess.run(['pkill','-TERM','-P',str(p.pid)]); time.sleep(1.5); subprocess.run(['pkill','-KILL','-f','/home/claude/exe/linux/electron --no-sandbox']); print('   log:',[l.strip() for l in out if l.startswith('update')])
INFO="()=>({url:location.href,secure:isSecureContext,app:Object.keys(window.gnomeApp||{}),quit:!!document.getElementById('quitbtn'),menu:[...document.querySelectorAll('#title .menu button')].map(b=>b.textContent),save:localStorage.getItem('probe'),mark:window.__MARK||0,film:[...document.querySelectorAll('video')].map(v=>[v.currentSrc.split('/').pop(),v.readyState,v.videoWidth,v.error&&v.error.message]),lock:!!(navigator.keyboard&&navigator.keyboard.lock)})"
async def main():
    shutil.rmtree(DATA,ignore_errors=True); shutil.rmtree(PAGE,ignore_errors=True); os.makedirs(PAGE); s=page()
    J="async()=>{const M=__meta.Meta;M.setCreated();for(let k=1;k<LV;k++)M.clearLevel(k);__metaOff();document.getElementById('title').style.display='none';M.setLevelPick(LV);window.__curtain=true;const bad=[];const F=window.fetch;window.fetch=async(...a)=>{const r=await F(...a);if(!r.ok)bad.push(String(a[0]).slice(0,60)+' '+r.status);return r;};__beginRun();const t0=performance.now();while(!window.__loaded&&performance.now()-t0<90000)await new Promise(r=>setTimeout(r,300));await new Promise(r=>setTimeout(r,6000));const g=__dmh;return {loaded:!!window.__loaded,secs:Math.round((performance.now()-t0)/1000),level:g.descent.level.name,phase:g.phase,enemies:g.enemies.length,audio:g.audio.ctx&&g.audio.ctx.state,sounds:g.audio.buffers.size,bad}}"
    for lv in (1,34): await run('level '+str(lv), J.replace('LV',str(lv)), shot='/tmp/w40/exe_l%d.png'%lv, env={'GWG_QUERY':'?test'})
asyncio.run(main())
