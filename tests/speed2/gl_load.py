# gl_load.py DIST SECS KEYS.. : (NOTES 614) what the browser's graphics process is given to do for a picture: draws, changes of state, numbers told, bytes sent. It has one thread for it, and a thousand draws take it longer than they take us.
# env SPOT="x,y,yaw" a place to stand (arena numbers); WALK=1: the player turns slowly, 12 die every 0.4 s
import asyncio, sys, os, http.server, threading, functools, re, collections
import numpy as np
from playwright.async_api import async_playwright
D, SECS, KEYS = sys.argv[1], float(sys.argv[2]), sys.argv[3:]; N = int(os.environ.get('N', '12')); EV = int(os.environ.get('EV', '400'))
src = open('/tmp/perf/hitch.py').read(); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1)
HOOK = """window.__curtain=true;(()=>{const P=WebGL2RenderingContext.prototype,C=window.__c={};window.__rows=[];let fb=null;const names=Object.getOwnPropertyNames(P).filter(n=>{const d=Object.getOwnPropertyDescriptor(P,n);return d&&typeof d.value==='function'&&!/^(get|is|check)/.test(n);});
 const grp=(n)=>/^draw(Arrays|Elements|Range)/.test(n)?'draw':/^uniform/.test(n)?'uniform':/^(bufferSubData|bufferData)$/.test(n)?'buffer':/^tex(Sub)?Image|texStorage/.test(n)?'texture':n==='useProgram'?'program':n==='bindVertexArray'?'vao':/^(bindTexture|activeTexture)$/.test(n)?'bindtex':/^(blitFramebuffer|bindFramebuffer|invalidateFramebuffer|clear|framebuffer)/.test(n)?'target':'state';
 const sz=(a)=>a==null?0:typeof a==='number'?a:a.byteLength||0;window.__tag='';window.__by={};
 for(const n of names){const o=P[n],g=grp(n);const stub=g==='draw';P[n]=function(...a){C[g]=(C[g]||0)+1;if(g==='draw'){const t=window.__tag||'?';C['draw:'+t]=(C['draw:'+t]||0)+1;return;}if(n==='bufferSubData'){const b=a.length>3?(a[4]||a[2].length-(a[3]||0))*(a[2].BYTES_PER_ELEMENT||1):sz(a[2]);C.bytes=(C.bytes||0)+b;const w=window.__tag+' '+(window.__ob?(window.__ob.name||Object.keys(window.__ob.userData||{}).slice(0,3).join('.')):'');window.__by[w]=(window.__by[w]||0)+b;}else if(n==='bufferData')C.bytes=(C.bytes||0)+sz(a[1]);else if(n==='texSubImage2D'&&a.length>7){const px=a[4]*a[5];C.texbytes=(C.texbytes||0)+px*(a[7]===5126?16:4);}return o.apply(this,a);};}
 const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=(f)=>raf((t)=>{for(const k in C)C[k]=0;f(t);if(window.__rec&&C.draw>50)window.__rows.push({...C});});
 window.__tags=()=>{const R=__dmh.renderer,f=R.render;let d=0;R.render=function(s,c){const t=window.__tag;window.__tag=s===__dmh.scene?(s.overrideMaterial?'shadow'+(c.right>3000?' wide':' near'):'world'):s===(__dmh.vm&&__dmh.vm.scene)?'hands':c.isOrthographicCamera&&c.right>1000?'folk shadow'+(c.right>3000?' wide':' near'):'post';try{return f.call(this,s,c);}finally{window.__tag=t;}};const b=R.renderBufferDirect;R.renderBufferDirect=function(c,s,g,m,o,gr){window.__ob=o;return b.call(this,c,s,g,m,o,gr);};};})();"""
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def run(p, KEY):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1146, 'height': 480}); pg.set_default_timeout(600000)
    await pg.add_init_script(HOOK); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=300000); await pg.evaluate("()=>__tags()"); await pg.evaluate(SETUP, [KEY, '480']); await pg.wait_for_function(WAIT, timeout=300000); await pg.wait_for_timeout(2500)
    await pg.evaluate("""([n,ev,spot])=>{const G=__dmh,P=G.player,V=__THREE.Vector3,R=G.descent.rule;P.god=true;G.godMode=true;if(spot){const [x,y,a]=spot.split(',').map(Number),p=R.w(x,y,0);P.pos.set(p.x,R.floorAt?R.floorAt(x,y)+90:P.pos.y,p.z);P.vel.set(0,0,0);P.yaw=a;}
      setInterval(()=>{P.health=P.maxHealth;P.dead=P.downed=false;P.yaw+=0.05;const L=G.enemies.filter(E=>!E.dead&&!E.isBoss);if(L.length<n+4)return;L.sort((x,y)=>x.pos.distanceToSquared(P.pos)-y.pos.distanceToSquared(P.pos));for(const E of L.slice(0,n)){try{E.takeHit(1e9,E.pos.clone(),new V(0,1,0),false);}catch(e){}}},ev);window.__rec=true;window.__by={};}""", [N, EV, os.environ.get('SPOT', '')])
    await pg.wait_for_timeout(int(SECS * 1000)); r, by = await pg.evaluate("()=>[__rows,__by]"); await b.close(); s.shutdown()
    K = sorted({k for q in r for k in q}, key=lambda k: -np.mean([q.get(k, 0) for q in r])); f = lambda k: np.array([q.get(k, 0) for q in r], float)
    print(f"== {KEY}: {len(r)} pictures"); print('   ' + ' | '.join(f"{k} {f(k).mean():.0f} (95% {np.quantile(f(k), 0.95):.0f}, most {f(k).max():.0f})" for k in K if f(k).mean() >= 1)); print('   sent, KB a picture:', ', '.join(f"{k} {v / 1024 / len(r):.0f}" for k, v in sorted(by.items(), key=lambda q: -q[1])[:12]), flush=True)
async def main():
    async with async_playwright() as p:
        for k in KEYS:
            try: await run(p, k)
            except Exception as e: print(k, 'FAIL', str(e)[-400:], flush=True)
asyncio.run(main())
