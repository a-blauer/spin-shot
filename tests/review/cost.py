# cost.py DIST "KEY|x,y,yaw,pitch;..." : how long a picture takes to draw from some places (software drawing here, so only the ratio between two builds means anything)
import asyncio, os, sys, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
src=open('/tmp/w33/rev.py').read(); ENTER=src[src.index('ENTER = """')+11:src.index('""" % os.environ')]%'0'; LOOK=src[src.index('LOOK = """')+10:src.index('"""',src.index('LOOK = """')+12)].replace('TOPZ',os.environ.get('TOPZ','300')).replace('SIMN',os.environ.get('SIM','0')).replace('window.__UNI','false' if os.environ.get('NOSTAIN') else 'window.__UNI')
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=sys.argv[1])); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        for a in sys.argv[2:]:
            k,L=a.split('|'); pg=await b.new_page(viewport={'width':800,'height':450}); pg.set_default_timeout(600000)
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels',timeout=240000); await pg.evaluate(ENTER,[k,'']); out=[]
            for q in L.split(';'):
                q=list(map(float,q.split(','))); await pg.evaluate(LOOK,[q[0],q[1],q[2],q[3] if len(q)>3 else -0.05,0])
                r=await pg.evaluate("""()=>{const g=__dmh,R=g.renderer||g.gl,gl=R.getContext(),px=new Uint8Array(4),T=[];for(let i=0;i<9;i++){const t=performance.now();g.render(0.016);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);T.push(performance.now()-t);}T.sort((a,b)=>a-b);return T[3];}"""); out.append(round(r))
            print(k,out,flush=True); await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
