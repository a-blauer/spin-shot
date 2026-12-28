# navcost.py DIST KEY,KEY|all SECS : what the creatures' walking field costs while the bot plays: ms (middle, worst), how many cells, how far past the level's own window they reach
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEYS, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3]); BOT = open('/home/claude/dmh-test/bot/bot.js').read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
RUN = """([key,secs])=>{const g=__dmh,D=g.descent,P=g.player,B=window.__bot;window.__dmhHold=true;__metaOff();g.godMode=true;g.render=()=>{};D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);B.reset();g.tip=()=>{};
 if(!g.__nf){g.__nf=g._navField.bind(g);g._navField=function(A,Bk,e,s){const t=performance.now();g.__nf(A,Bk,e,s);const q=performance.now()-t;const W=g.navW,H=g.navH;let n=0,out=0,x0=1e9,x1=-1,y0=1e9,y1=-1;const w=g._navWin(...g.cellOf(P.pos.x,P.pos.z));if(window.__cnt){for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(A[y*W+x]<1e8){n++;if(x<w[0]||x>w[2]||y<w[1]||y>w[3])out++;}}window.__nl.push([q,n,out,Math.round(P.pos.x-D.A().c[0]),Math.round(P.pos.z-D.A().c[1]),(w[2]-w[0]+1)*(w[3]-w[1]+1)]);};}
 window.__nl=[];window.__cnt=0;for(let i=0;i<secs*60&&!D.cleared;i++){window.__cnt=i%60===0;__sim(1,B.input);P.health=P.maxHealth;}
 if(window.__slow){const S=__nl.map((a,i)=>[i,...a]).filter(a=>a[1]>12);return ['slow',S.length,S.slice(0,14).map(a=>a.map(v=>Math.round(v)))];}const L=__nl,q=L.map(a=>a[0]).sort((a,b)=>a-b),C=L.filter(a=>a[1]),w=L.slice().sort((a,b)=>b[0]-a[0])[0];return [L.length,q[q.length>>1],q[q.length-1],C.length?Math.max(...C.map(a=>a[1])):0,C.length?Math.max(...C.map(a=>a[2])):0,w&&w.slice(3),g.navW*g.navH];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1800000); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate(BOT); await pg.evaluate('window.__slow=%s' % ('true' if __import__('os').environ.get('SLOW') else 'false'))
        for k in (await pg.evaluate('__levels().map(q=>q.key)') if KEYS == 'all' else KEYS.split(',')):
            r = await pg.evaluate(RUN, [k, SECS]);
            if r[0] == 'slow': print(k, r, flush=True); continue
            print('%-10s %4d times, %.1f ms in the middle, %.1f at worst (at %s); cells %d, past its own ground %d; its window %d of %d' % (k, r[0], r[1], r[2], r[5][:2], r[3], r[4], r[5][2], r[6]), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
