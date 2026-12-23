import asyncio,http.server,threading,functools,random,json,sys
from playwright.async_api import async_playwright
PORT=random.randint(20000,40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
JS="""async(lv)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player;g.godMode=true;g.tip=()=>{};D.setLevel(lv);D.enter(1);const R=D.raid,o=[];for(let k=0;k<16;k++){__sim(30,{});o.push([R.ph,+R.t.toFixed(1),R.begun?1:0]);}return [D.level.key,JSON.stringify(o),R.mv.length];}"""
FZ="""()=>{const M=__meta.Meta,C=M.cls();const F0=M.fingerRoom,N0=M.neckRoom;const J=M.jw();J.L=[];J.on={};J.last=[];J.at={};const ids=Object.keys(JW).filter(k=>JW[k].k==='ring'),big=ids.filter(k=>JW[k].f>1);const R=(L)=>L[Math.floor(Math.random()*L.length)];for(let i=0;i<26;i++)M.addJewel({b:i%3?R(ids):R(big),p:5});const bad=[];let n=0,moved=0,nul=0;
 for(const room of [8,5,3,2]){M.fingerRoom=()=>room;for(let k=0;k<1500;k++){const it=R(M.jewels()),sp=Math.floor(Math.random()*8),was=M.isWorn(it.u),before=M.worn().length;const off=M.placeJewel(it.u,sp);n++;if(!off){nul++;if(JW[it.b].f<=room&&JW[it.b].f<=4)bad.push(['null',it.b,sp,room]);continue;}
  const W=M.worn(),pl=FP(M.jewelLook());const occ=Array(8).fill(0);for(const q of pl)for(let i=0;i<q.f;i++)occ[q.at+i]++;const used=M.fingersUsed();if(occ.some(v=>v>1)||used>room||pl.length!==W.filter(q=>JW[q.b].k==='ring').length)bad.push(['overlap',it.b,sp,room,occ.join('')]);const me=pl.find(q=>W.filter(w=>JW[w.b].k==='ring')[q.i]===it);if(!me||sp<me.at||sp>=me.at+me.f)bad.push(['notthere',it.b,sp,me&&me.at,me&&me.f]);if(pl.some(q=>Math.floor(q.at/4)!==Math.floor((q.at+q.f-1)/4)))bad.push(['twohands']);if(was&&!off.length&&W.length!==before)bad.push(['lost']);}}
 M.fingerRoom=F0;M.neckRoom=N0;return [n,nul,bad.length,bad.slice(0,6)]}"""
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory='/tmp/fldist')); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'])
        pg=await b.new_page(viewport={'width':320,'height':180}); pg.set_default_timeout(500000); pg.on('pageerror',lambda e: print('[pe]',str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=180000)
        try: print(await pg.evaluate(FZ.replace('JW','__jw.JEWEL').replace('FP(','__jw.fingerPlan(')))
        except Exception as e: print('fz',str(e)[:300])
        for lv in (18,): 
            try: print(lv,await pg.evaluate(JS,lv))
            except Exception as e: print(lv,str(e)[:200])
        await b.close()
    s.shutdown()
asyncio.run(main())
