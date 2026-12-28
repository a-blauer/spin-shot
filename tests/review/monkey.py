# monkey.py DIST CLICKS [MENU,MENU…] [SEED] : the menus clicked at random, the same clicks twice: once with only what is different carried over (morph.js), once with the whole page thrown away and drawn anew. After every click both must show the same and have saved the same
import asyncio, sys, json, http.server, threading, functools, re
from playwright.async_api import async_playwright
D = sys.argv[1]; N = int(sys.argv[2]); M = sys.argv[3].split(',') if len(sys.argv) > 3 and sys.argv[3] != 'all' else ['gate', 'mods', 'trainer', 'gunshop', 'lectern', 'wardrobe', 'records', 'settings']; SEED = int(sys.argv[4]) if len(sys.argv) > 4 else 7
src = open('/tmp/w33/menulag.py').read(); SAVE = re.search(r"SAVE = '''(.*?)'''", src, re.S).group(1); MORE = re.search(r"MORE = '''(.*?)'''", src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
HELP = """()=>{let s=1;window.__seed=(n)=>{s=n>>>0||1;};Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
 const PANELS=['#locker','#lobby','#mb','#vpanel','#party','#modbench','#press','#craft'];window.__panel=()=>PANELS.map(q=>document.querySelector(q)).find(n=>n&&n.offsetParent!==null&&n.getClientRects().length&&getComputedStyle(n).display!=='none')||document.querySelector('#shell');
 const no=/host|join|leave|delete|reset|erase|export|import|start|quit|exit|full ?screen|clear|copy|paste|close|back to|title|continue|discord|begin|enter|go in/i;
 window.__targets=()=>{const P=__panel();if(!P)return [];return [...P.querySelectorAll('button,[data-k],[data-page],[data-tab],[data-sel],[data-sk],[data-w],[data-slot],[data-lv],[data-c],[data-id],[data-body],[data-shape],[data-t],[data-act],[data-gun],[data-far],[data-kit],[data-cat],[data-m]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&!e.disabled&&e.tagName!=='IMG'&&e.tagName!=='CANVAS'&&!no.test((e.id||'')+' '+(e.title||'')+' '+(e.textContent||'').slice(0,60));});};
 window.__sig=()=>{const P=__panel();if(!P)return 'nothing';const o=[];const w=(n,d)=>{if(n.nodeType===3){const t=n.data.trim();if(t)o.push(t);return;}if(n.nodeType!==1)return;if(n.hasAttribute('data-stay')||n.tagName==='CANVAS'||n.tagName==='STYLE')return;const a=[...n.attributes].filter(q=>!['style','src'].includes(q.name)).map(q=>q.name+'='+(q.name==='class'?q.value.split(/\\s+/).filter(c=>c&&c!=='in'&&c!=='fresh').sort().join(' '):q.value)).sort().join(' ');o.push('<'+n.tagName+' '+a+(n.tagName==='INPUT'?' v='+n.value+' '+n.checked:'')+(n.onclick?' *':'')+'>');for(const c of n.childNodes)w(c,d+1);o.push('/');};w(P,0);return o.join('\\n');};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); runs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for way in (0, 1):
            c = await b.new_context(viewport={'width': 1366, 'height': 768}); pg = await c.new_page(); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); u = f'http://127.0.0.1:{s.server_address[1]}/index.html?test'; R = []
            async def boot(): await pg.goto(u); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000)
            await boot(); await pg.evaluate('()=>{' + SAVE.replace('LVN', '24') + '}'); await boot(); await pg.evaluate(HELP); await pg.evaluate("()=>{window.__seed(5);" + MORE + "}"); await pg.evaluate("async()=>{document.getElementById('title').style.display='none';__dmh.render=()=>{};window.__setMode('village');if(%d)window.__noMorph=true;}" % way)
            for k in M:
                await pg.evaluate("()=>{const c=document.querySelector('#cok');if(c&&c.offsetParent)c.click();}"); await pg.evaluate("(k)=>{__seed(11);window.__onVillage(k);}", k); await pg.wait_for_timeout(500); rnd = SEED * 7919 + len(k)
                for i in range(N):
                    rnd = (rnd * 1103515245 + 12345) & 0x7fffffff
                    r = await pg.evaluate("""async([q,i])=>{const T=__targets();if(!T.length)return ['nothing to click','',''];const e=T[q%T.length],what=(e.tagName+'#'+e.id+'.'+e.className+' '+JSON.stringify(e.dataset)+' '+(e.textContent||'').trim().slice(0,30));__seed(100+i);window.scrollTo(0,0);e.click();const s=__sig();let sv='';try{sv=__meta.Meta.exportSave();}catch(x){sv='x';}await new Promise(r=>setTimeout(r,40));return [what,s,sv.replace(/"(t|at|time|ts|saved|when)":\\d+/g,'')];}""", [rnd, i]); R.append((k, i, *r))
                await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
            runs.append(R); await c.close(); print('run', way, len(R), 'clicks', flush=True)
        await b.close()
    s.shutdown(); bad = 0; per = {}
    for a, z in zip(*runs):
        per.setdefault(a[0], [0, 0, 0])[0] += 1
        if a[2] != z[2]: print('! different thing clicked', a[0], a[1], a[2][:90], '|', z[2][:90]); break
        if a[4] != z[4]: per[a[0]][2] += 1; print('! saved differs', a[0], a[1], a[2][:100])
        if a[3] != z[3]:
            per[a[0]][1] += 1; bad += 1
            if bad < 14:
                A, Z = a[3].split('\n'), z[3].split('\n'); j = next((j for j, (x, y) in enumerate(zip(A, Z)) if x != y), min(len(A), len(Z))); print('!', a[0], a[1], 'after', a[2][:90], '\n     kept :', ' '.join(A[j:j + 2])[:230], '\n     fresh:', ' '.join(Z[j:j + 2])[:230], len(A), len(Z))
    print('clicks, pages that differ, saves that differ:', per)
    if '-v' in sys.argv: [print(r[0], r[1], r[2][:110]) for r in runs[0]]
asyncio.run(main())
