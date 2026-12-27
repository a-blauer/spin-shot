# sheet.py OUT.jpg COLS CW CH "expr" ...: single pieces side by side. V = props_vale, SH = shape(fn), D/W/A/M/C/VS = the older prop files
import asyncio, sys, json, base64, http.server, threading, functools, os
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
NAMES="V=__valeprops,VP=__vprops,SH=__propkit.shape,D=__dprops,W=__wprops,A=__abprops,M=__mbprops,H=__hdprops,CS=__csprops,VS=__vshapes,WI=__wingprops,KG=__kgprops,KP=__kpprops,HM=__homeprops,WD=__wdprops,TC=__tcprops,WG=__wgprops,HO=__hoprops,IN=__inprops,WW=__wwprops,RP=__rprops,OP=__oprops,BP=__bprops,CP=__cprops,KN=__knprops"
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=os.environ.get('DIST','/tmp/w33/dist'))); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':320,'height':180}); pg.on('console', lambda q: print('[shader]', q.text[:600], flush=True) if 'Shader Error' in q.text or 'ERROR:' in q.text else None); pg.set_default_timeout(400000); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__vprops && window.__valeprops && window.__propkit && window.__csprops && window.__vshapes && window.__wingprops && window.__abprops && window.__mbprops && window.__hdprops && window.__kpprops && window.__wdprops && window.__tcprops && window.__wgprops && window.__inprops',timeout=400000)
        await pg.evaluate('window.__dmhHold=true;window.requestAnimationFrame=()=>0;1')
        for i,e in enumerate(sys.argv[5:]):
            r=await pg.evaluate("([e,i])=>{const "+NAMES+";let P_={};try{let s=eval(e);P_=window.__P_||{};if(typeof s==='function')s=['zz'+i,s];if(s&&s.main)s=s.main;if(Array.isArray(s)&&Array.isArray(s[0])&&typeof s[0][0]==='string')s=s[+(P_.part||0)];if(!s||typeof s[0]!=='string'||typeof s[1]!=='function')return 'no shape';window.__L=window.__L||[];const o=s[1]();window.__TT=(window.__TT||[]);window.__TT.push(o.idx.length/3);__L.push({shape:[s[0]+'#'+i,()=>o],label:s[0]+'  '+Math.round(o.idx.length/3),yaw:+(P_.yaw||0.7),pitch:+(P_.pitch||0.35)});return 1}catch(x){return x.stack}}",[e,i])
            if r!=1: print(e[:60],r)
        print(await pg.evaluate('window.__TT'))
        d=await pg.evaluate("([c,w,h])=>__shapeSheet(__L,c,w,h)",[int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])]); open(sys.argv[1],'wb').write(base64.b64decode(d.split(',')[1])); await b.close()
    s.shutdown()
asyncio.run(main())
