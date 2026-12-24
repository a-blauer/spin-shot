import asyncio,http.server,threading,functools,random,json
from playwright.async_api import async_playwright
PORT=random.randint(20000,40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
W=json.load(open('/home/claude/dmh-web/src/content.json'))['weapons']; idx={w['name']:i for i,w in enumerate(W)}
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=__import__('sys').argv[1])); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'])
        pg=await b.new_page(viewport={'width':320,'height':180}); pg.on('pageerror',lambda e: print('[pe]',str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=180000)
        await pg.evaluate(open('/home/claude/dmh-test/dps2/harness3.js').read()); print(await pg.evaluate('__dpsInit()'))
        for g in __import__('sys').argv[2].split(','):
            row=[]
            for sc in ('single','pack2','line'):
                for o in ({'m':[],'sig':False},{'m':['rate','crit','reload'],'sig':True},{'m':['rate','crit','bounce'],'sig':True},{'m':['rate','crit','pierce'],'sig':True}):
                    try: r=await pg.evaluate("([gi,sc,o])=>__dpsRun(gi,o.m,sc,1200,{lv:5,gl:15,sig:o.sig})",[idx[g],sc,o]); row.append(round(r[0]))
                    except Exception as e: row.append(str(e)[:80])
            print(g,'single',row[:4],'pack',row[4:8],'line',row[8:],flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
