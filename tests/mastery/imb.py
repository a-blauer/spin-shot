import asyncio,http.server,threading,functools,random,json
from playwright.async_api import async_playwright
PORT=random.randint(20000,40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
W=json.load(open('/home/claude/dmh-web/src/content.json'))['weapons']; idx={w['name']:i for i,w in enumerate(W)}
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory='/tmp/fldist')); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'])
        pg=await b.new_page(viewport={'width':320,'height':180}); pg.on('pageerror',lambda e: print('[pe]',str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=180000)
        await pg.evaluate(open('/home/claude/dmh-test/dps2/harness3.js').read()); print(await pg.evaluate('__dpsInit()'))
        print(await pg.evaluate("()=>{const P=__dmh.player;P.setClass('gunner');return [P.spells.slots,P.spellPower(),P.spellBonus()]}"))
        for sc in ('single','pack2'):
            for g in ('Copperhead','Lawman','Homesteader','Iron Mule','Intervention','Saloon Six'):
                row=[]
                for v in (None,'fire','ice','blood','shock','boomI','pierceI'):
                    r=await pg.evaluate("""([gi,sc,v])=>{const P=__dmh.player;const V0=P.vari.bind(P);P.vari=(k)=>k==='3'?(v==='boomI'||v==='pierceI'?v:''):'';P.imbue=v?{el:['boomI','pierceI'].includes(v)?null:v,k:1}:null;if(P.spells)P.spells.bf.imbue=v?{t:1e9,T:1e9}:{t:0,T:1};const r=__dpsRun(gi,['rate','crit','reload'],sc,900,{lv:5,gl:15,sig:false});delete P.vari;P.imbue=null;return r}""",[idx[g],sc,v]); row.append(r[0])
                print(sc,g,row[0],[round(x/row[0],2) for x in row[1:]],flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
