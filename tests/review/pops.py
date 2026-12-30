# pops.py DIST ACT SECS [SEED] : the axolotl's joints frame by frame through a fight: where one of them moves in a way it did not a frame before and after (a pop), worst first, with what it was doing
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
DIST, ACT, SECS = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]); SEED = int(sys.argv[4]) if len(sys.argv) > 4 else 5
src = open('/tmp/w33/rev.py').read(); ENTER = src[src.index('ENTER = """') + 11:src.index('""" % os.environ')] % '4'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
RUN = """async([act,secs,seed])=>{let q=seed>>>0;Math.random=()=>{q=(q*1664525+1013904223)>>>0;return q/4294967296;};const g=__dmh,D=g.descent,P=g.player,F=D.raid,l=F.lv;g.render=()=>{};P.god=true;while(F.ph===0)__sim(1,{});const want=[0,.95,.5,.2][act],E=F.bossE();let side=1;const out=[],H=[];const names=['head','s0','s1','s2','s3','s4','s5','s6','s7','s8','t0','t1','t2','t3','t4','t5','t6','t7','fFR','fFL','fBR','fBL'];
 for(let i=0;i<secs*60;i++){E.health=E.maxHealth*want;P.health=P.maxHealth;P.dead=P.downed=false;const dx=P.pos.x-l.p[4].x,dz=P.pos.z-l.p[4].z,r=Math.hypot(dx,dz)||1;P.yaw=Math.atan2(dx,dz);if(Math.random()<.006)side=-side;__sim(1,{right:side,fwd:Math.max(-1,Math.min(1,(r-1100)/300)),sprint:1});
  const f=[...l.p,...l.legs.map(q=>q.at)].map(p=>[p.x,p.y,p.z]);H.push(f);if(H.length>4){H.shift();const [a,b,c,d]=H;for(let k=0;k<f.length;k++){const v1=[0,1,2].map(j=>b[k][j]-a[k][j]),v2=[0,1,2].map(j=>c[k][j]-b[k][j]),v3=[0,1,2].map(j=>d[k][j]-c[k][j]);const s2=Math.hypot(...v2),s1=Math.hypot(...v1),s3=Math.hypot(...v3),e=Math.hypot(...[0,1,2].map(j=>v2[j]-(v1[j]+v3[j])/2));if(e>16&&e>0.5*Math.max(s1,s3))out.push([Math.round(e),names[k],F.mv.map(m=>m.k.slice(2)+' '+(m.t-1/60).toFixed(2)).join(',')||'prowl',+(i/60).toFixed(2),Math.round(s1),Math.round(s2),Math.round(s3)]);}}}
 const by={};for(const o of out){const k=o[2].replace(/[0-9.]+/g,(x)=>(+x).toFixed(1));(by[k]=by[k]||[]).push(o);}return Object.entries(by).map(([k,v])=>{v.sort((a,b)=>b[0]-a[0]);return [v[0][0],k,v.length,v.slice(0,3).map(o=>o[1]+' '+o[4]+'>'+o[5]+'>'+o[6]).join(' | ')];}).sort((a,b)=>b[0]-a[0]).slice(0,40);}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 200}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.evaluate('__diffTest.setDifficulty(0)'); await pg.evaluate(ENTER, ['cistern', ''])
        for r in await pg.evaluate(RUN, [ACT, SECS, SEED]): print(r)
        await b.close()
    s.shutdown()
asyncio.run(main())
