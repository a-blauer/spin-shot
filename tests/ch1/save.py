import asyncio, http.server, threading, functools, random, json
from playwright.async_api import async_playwright
PORT=random.randint(20000,40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
def srv(d,port):
    s=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(Q,directory=d)); threading.Thread(target=s.serve_forever,daemon=True).start(); return s
async def main():
    # the old game writes the save, the new one reads it, on the same origin
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        for n in (3,4,5,6,7,8,12,13,17,18,19,22,23,24):
            ctx=await b.new_context(viewport={'width':200,'height':120}); pg=await ctx.new_page(); s=srv('/home/claude/spin-shot/docs',PORT)
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh&&window.__dmh.player&&window.__Meta&&window.__levels?1:0',timeout=60000,polling=300)
            o=await pg.evaluate("(n)=>{const M=__Meta;M.setCreated&&M.setCreated();for(let k=1;k<=n;k++)M.clearLevel(k);M.save&&M.save();const L=__levels();return [M.levelsCleared(),M.levelPick(),L[n-1].key,L[n]?L[n].key:'-',['mage','gunslinger','brawler','engineer','sniper','bomber'].filter(c=>M.classOpen(c)).join()]}",n); s.shutdown(); s.server_close()
            s=srv('/tmp/fldist',PORT); await pg.goto('about:blank'); await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test&b=2'); await pg.wait_for_function('window.__dmh&&window.__dmh.player&&window.__Meta&&window.__levels?1:0',timeout=60000,polling=300)
            q=await pg.evaluate("()=>{const M=__Meta,L=__levels(),n=M.levelsCleared();return [n,M.levelPick(),L[n-1].key,L[n]?L[n].key:'-',['mage','gunslinger','brawler','engineer','sniper','bomber'].filter(c=>M.classOpen(c)).join()]}"); print('old',o,'-> new',q,flush=True); s.shutdown(); s.server_close(); await ctx.close()
        await b.close()
asyncio.run(main())
