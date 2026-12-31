# memlv.py DIST KEY,KEY,… : what memory each level adds that is visited one after the other in the same page, as in a long evening: JS heap after a collection, the geometries and textures on the card, the size of all shapes, and the process as the system sees it
import asyncio, sys, http.server, threading, functools, subprocess
from playwright.async_api import async_playwright
DIST, KEYS = sys.argv[1], sys.argv[2].split(',')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def rss(): 
    o = subprocess.run("ps -eo rss,args | grep '[t]ype=renderer' | sort -rn | head -1; ps -eo rss,args | grep '[t]ype=gpu-process' | sort -rn | head -1", shell=True, capture_output=True, text=True).stdout.split('\n'); return [round(int(l.split()[0]) / 1024) for l in o if l.strip()]
HOOK = """(()=>{const G=WebGL2RenderingContext.prototype,B=new Map(),T=new Map();let bb=null,be=null,tx=new Map(),unit=0;window.__gl={buf:0,tex:0,nb:0,nt:0};const X=window.__gl;
 const bind=G.bindBuffer;G.bindBuffer=function(t,b){if(t===this.ELEMENT_ARRAY_BUFFER)be=b;else bb=b;return bind.call(this,t,b);};const bva=G.bindVertexArray;G.bindVertexArray=function(v){be=v&&v.__e||null;return bva.call(this,v);};
 const bd=G.bufferData;G.bufferData=function(t,d,...r){const b=t===this.ELEMENT_ARRAY_BUFFER?be:bb,n=typeof d==='number'?d:d?d.byteLength:0;if(b){X.buf+=n-(B.get(b)||0);if(!B.has(b))X.nb++;B.set(b,n);}return bd.call(this,t,d,...r);};
 const db=G.deleteBuffer;G.deleteBuffer=function(b){if(b&&B.has(b)){X.buf-=B.get(b);X.nb--;B.delete(b);}return db.call(this,b);};
 const bt=G.bindTexture;G.bindTexture=function(t,x){this.__t=x;return bt.call(this,t,x);};const add=(gl,n)=>{const x=gl.__t;if(!x)return;X.tex+=n;if(!T.has(x)){X.nt++;T.set(x,0);}T.set(x,T.get(x)+n);};
 const ts=G.texStorage2D;G.texStorage2D=function(t,l,f,w,h){let n=0;for(let i=0;i<l;i++)n+=Math.max(1,w>>i)*Math.max(1,h>>i)*(f===this.RG8?2:f===this.R8?1:f===this.RGBA16F?8:4);add(this,n);return ts.call(this,t,l,f,w,h);};
 const ti=G.texImage2D;G.texImage2D=function(...a){if(a.length>=9&&a[1]===0)add(this,a[3]*a[4]*4);else if(a.length<9&&a[1]===0&&a[5])add(this,(a[5].width||0)*(a[5].height||0)*4);return ti.apply(this,a);};
 const dt=G.deleteTexture;G.deleteTexture=function(x){if(x&&T.has(x)){X.tex-=T.get(x);X.nt--;T.delete(x);}return dt.call(this,x);};})();"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc', '--enable-precise-memory-info'])
        pg = await b.new_page(viewport={'width': 640, 'height': 360}); await pg.add_init_script(HOOK); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True)); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.evaluate('()=>{window.__dmhHold=true;__metaOff();__dmh.godMode=true;}')
        ST = """async()=>{for(let i=0;i<3;i++){gc();await new Promise(r=>setTimeout(r,150));}const g=__dmh,I=g.renderer.info.memory,GE=g.world.constructor.PRIM_GEOS;let by=0,n=0,ms=0,mt=0;for(const G of Object.values(GE)){if(!G||!G.attributes)continue;n++;for(const a of Object.values(G.attributes))by+=a.array?a.array.byteLength:0;if(G.index)by+=G.index.array.byteLength;}const seen=new Set();let sc=0;g.scene.traverse((o)=>{ms++;const q=o.geometry;if(q&&!seen.has(q)){seen.add(q);for(const a of Object.values(q.attributes))sc+=a.array?a.array.byteLength:0;if(q.index)sc+=q.index.array.byteLength;}});const X=window.__gl||{};return ['on the card: buffers '+Math.round(X.buf/1048576)+' MB ('+X.nb+'), textures '+Math.round(X.tex/1048576)+' MB ('+X.nt+')','heap '+Math.round(performance.memory.usedJSHeapSize/1048576)+' MB','geometries '+I.geometries,'textures '+I.textures,'shapes '+n+' = '+Math.round(by/1048576)+' MB','in the scene '+ms+' things, '+Math.round(sc/1048576)+' MB'].join(' | ');}"""
        print('start', await pg.evaluate(ST), 'process', rss(), flush=True); LV = dict(await pg.evaluate('__levels().map(q=>[q.key,q.n])'))
        for k in KEYS:
            await pg.evaluate("async([n])=>{const g=__dmh,D=g.descent;D.setLevel(n);D.enter(1);for(let i=0;i<20;i++){__sim(2,{});await new Promise(r=>setTimeout(r,30));}for(let q=0;q<6;q++){g.player.yaw=q;__sim(1,{});}}", [LV[k]]); print(k, await pg.evaluate(ST), 'process', rss(), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
