# cards.py DIST KEY : (NOTES 615) what the browser does when a card comes up in a fight (a piece of jewelry has gone up a level, a mod, clothes, a gun's level): pictures unpacked, how long, on which thread, and what is added outside the heap
import asyncio, sys, os, re, json, http.server, threading, functools, collections
from playwright.async_api import async_playwright
D, KEY = sys.argv[1], sys.argv[2]
src = open('/tmp/perf/hitch.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1)
A = {'nothing': '()=>{}', 'jewelry level': "()=>{const P=__dmh.player;for(const q of __Meta.jewelry?__Meta.jewelry():[])0;P.jewelXp(3000);}", 'mod': "()=>__lootGrant(__dmh.player,{kind:'mod',id:['ice','air','adren'][(window.__mi=(window.__mi||0)+1)%3],name:'A mod'})", 'clothes': "()=>__lootGrant(__dmh.player,{kind:'cos',id:['hat:tophat','hat:crown','face:monocle'][(window.__ci=(window.__ci||0)+1)%3],name:'A hat'})", 'gun level': "()=>__Meta.addGunKill('Copperhead',(window.__gk=(window.__gk||300)*2))", 'class level': "()=>__Meta.addClsXp(__Meta.cls(),(window.__ck=(window.__ck||3000)*2))"}
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc']); pg = await b.new_page(viewport={'width': 1000, 'height': 520}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.add_init_script(STUB); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        print(await pg.evaluate("""([key])=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();const n=__levels().find(q=>q.key===key).n;for(let k=1;k<n;k++)M.clearLevel(k);let c=0;for(const b of Object.keys(__jw.JEWEL).slice(3,10))try{if(M.addJewel({b,x:0}))c++;}catch(e){}M.setLevelPick(n);__beginRun();return c+' pieces of jewelry';}""", [KEY])); await pg.wait_for_function(WAIT, timeout=300000); await pg.wait_for_timeout(5000)
        await pg.evaluate("()=>{const g=__dmh;g.player.god=g.godMode=true;g.pickSpawn=()=>null;for(const E of g.enemies)E.dead=E.remove=true;}")
        for n, f in A.items():
            await pg.evaluate('()=>{gc({type:"minor"});}'); await pg.wait_for_timeout(5500); await b.start_tracing(page=pg, categories=['devtools.timeline', 'disabled-by-default-devtools.timeline', 'blink', 'cc', 'gpu', 'viz', 'v8', 'disabled-by-default-v8.gc', 'loading', 'disabled-by-default-blink.image_decoding']); await pg.evaluate('()=>{gc({type:"minor"});}'); await pg.evaluate(f); await pg.wait_for_timeout(1500); await pg.evaluate('()=>{gc({type:"minor"});}'); await pg.wait_for_timeout(200); T = json.loads(await b.stop_tracing())['traceEvents']
            th = {(e['pid'], e['tid']): e['args'].get('name') for e in T if e.get('ph') == 'M' and e['name'] == 'thread_name'}; h = sorted([(e['ts'], json.loads(e['args']['stats'])['external_memory']) for e in T if e['name'] == 'V8.GC_Heap_Stats']); C = collections.defaultdict(list)
            for e in T:
                if e.get('ph') == 'X' and re.search(r'[Dd]ecode|Upload|[Ii]mage(?!Animation)', e['name']) and e.get('dur', 0) > 300: C[(e['name'], th.get((e['pid'], e['tid'])))].append((e['dur'] / 1000, json.dumps(e.get('args', {}))[:160]))
            print(f'{n}: outside {(h[-1][1] - h[0][1]) / 1024:+.0f} KB', await pg.evaluate("()=>document.querySelectorAll('#lootpop .lp').length+' cards, '+document.querySelectorAll('#lootpop canvas').length+' cut, '+document.querySelectorAll('#lootpop i.jwpic').length+' with the sheet'")); [print('     %-34s %-26s x%d worst %.1f ms %s' % (k[0], k[1], len(v), max(v)[0], max(v)[1])) for k, v in sorted(C.items(), key=lambda q: -max(q[1])[0])[:6]]
        await b.close()
    s.shutdown()
asyncio.run(main())
