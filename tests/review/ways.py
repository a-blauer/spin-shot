# ways.py DIST [KEYS] : (NOTES 613) once a way is open, can the horde of the part before walk over it? Every level in parts: the ways opened one after the other (without the show), the player in the new part: how many of the open cells of each part have a path to him
import asyncio, sys, http.server, threading, functools, json
from playwright.async_api import async_playwright
GO = { 'harbor': ['R.fall(false)', 'R.swing(false)'], 'fleet': ['R.fore(false);R.over(0,false)', 'R.ropes(false)'], 'reef': ['R.through(0,false)', 'R.through(1,false)'], 'stage': ['R.doors(false)', 'R.shell(false)'],
  'redroad': ['R.breach(0,false)', 'R.wagonGo(false)'], 'fling': ['R.open1(false);R.over(false)', 'R.ogreGo(false)'], 'bowl': ['R.open1(false)', 'R.burst_(false)'], 'granny': ["R.open1(false);R.pulled('x',false);R.over(false)", 'R.hutGo(false)'],
  'hollow': ['R.open(0,false)', 'R.open(1,false)'], 'clock': ['R.open(0,false)', 'R.open(1,false)'], 'candle': ['R.open(0,false)', 'R.open(1,false)'], 'mirror': ['R.open(0,false)', 'R.open(1,false)'] }
D = sys.argv[1]; KEYS = sys.argv[2:] or list(GO)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """async([key,go])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player;g.godMode=true;P.god=true;g.render=()=>{};D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);__sim(3,{});await new Promise(r=>setTimeout(r,4000));__sim(30,{});const R=D.rule,A=D.A();let a=5;const rnd=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};const out=[];
 const part=(x,y)=>{const w=R.place?R.place(R.w(x,y,90)):-1;return w===null||w===undefined?-1:w;};
 for(let k=0;k<3;k++){let err='';if(k)try{(new Function('R','g',go[k-1]))(R,g);}catch(e){err=String(e).slice(0,120);}for(const E of g.enemies){E.dead=E.remove=true;}g.toSpawn=g.spawned;__sim(20,{});
  const L=[[],[],[]];for(let i=0;i<20000;i++){const x=(rnd()*2-1)*A.hx,y=(rnd()*2-1)*A.hy,[cx,cy]=g.cellOf(A.c[0]+x,A.c[1]+y);if(!g.navValid(cx,cy)||!g.navFree(cx,cy))continue;const w=part(x,y);if(w>=0&&w<3&&L[w].length<160)L[w].push([x,y]);}
  const row=[];let best=null;for(let t=0;t<5;t++){const h=L[k][Math.floor(rnd()*L[k].length)];if(!h)break;const w=R.w(h[0],h[1],0);P.pos.set(w.x,(R.floorAt?R.floorAt(h[0],h[1]):w.y)+95,w.z);P.vel.set(0,0,0);P.health=P.maxHealth;P.dead=P.downed=false;g.flowTimer=0;g.narrowDirty=true;__sim(12,{});const r=L.map((Q,i)=>i>k||!Q.length?null:Math.round(100*Q.filter(([x,y])=>{const [cx,cy]=g.cellOf(A.c[0]+x,A.c[1]+y);return g.navDist[cy*g.navW+cx]<1e9;}).length/Q.length));if(!best||(r[k]||0)>(best[1][k]||0))best=[h.map(Math.round),r];}
  out.push({part:k,at:best&&best[0],reach:best&&best[1],cells:L.map(q=>q.length),err});}
 return out;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        for k in KEYS:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(300000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:160], flush=True))
            try:
                await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=300000)
                for q in await pg.evaluate(JS, [k, GO[k]]): print(k, json.dumps(q), flush=True)
            except Exception as e: print(k, 'FAIL', str(e)[-300:], flush=True)
            await b.close()
    s.shutdown()
asyncio.run(main())
