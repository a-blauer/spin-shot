# (NOTES 589) the classes against each other in a late level.  bench.py DIST OUT.jsonl LEVEL SECS SEEDS cls,cls  [env VAR=js run before the start, HEADS=0.5, GUNS=a,b,c, MODS=…]
import asyncio, sys, json, http.server, threading, functools, os, time
from playwright.async_api import async_playwright
DIST, OUT, N, SECS, SEEDS = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]); CL = sys.argv[6].split(',') if len(sys.argv) > 6 else ['gunner', 'mage', 'gunslinger', 'brawler', 'engineer', 'sniper', 'bomber']
H = os.path.dirname(os.path.abspath(__file__)); BOT = open('/home/claude/dmh-test/bot/bot.js').read(); GUNS = os.environ.get('GUNS', 'Copperhead,Lawman,Quarter Horse').split(','); MODS = os.environ.get('MODS', 'rate,reload,mag,crit,critx').split(',')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
WHO = """()=>{const g=__dmh,P=g.player,W=window.__who={h:{},n:{},d:{},c:{},w:{},k:0};const rd=P.receiveDamage.bind(P);P.receiveDamage=(a,src,...r)=>{const h0=P.health+(P.shield||0)+(P.overshield||0)+(P.kShield||0);const q=rd(a,src,...r);const d=h0-(P.health+(P.shield||0)+(P.overshield||0)+(P.kShield||0));const nm=(src&&src.def&&(src.def.model||src.def.name))||(src&&src.label)||r[3]||(src&&src.name)||(src?'src':'null');const e=W.h[nm]||(W.h[nm]=[0,0,0]);e[0]+=d;e[1]++;e[2]+=a;return q;};
 const T=setInterval(()=>{},1e9);const step=g.tick||null;window.__whoS=()=>{W.k++;for(const E of g.enemies){if(E.dead)continue;const m=(E.def&&E.def.model||'?')+(E.boat?'*':'');W.n[m]=(W.n[m]||0)+1;const d=E.pos.distanceTo(P.pos);W.d[m]=(W.d[m]||0)+d;if(d<700)W.c[m]=(W.c[m]||0)+1;if(E.windT>0||(E.st&&E.st.n))W.w[m]=(W.w[m]||0)+1;}};
 const s0=window.__sim;let c=0;window.__sim=(n,...a)=>{const q=s0(n,...a);c+=n;if(c>=30){c=0;__whoS();}return q;};
 window.__whoOut0=()=>{const o={};for(const m in W.n)o[m]={n:+(W.n[m]/W.k).toFixed(1),d:Math.round(W.d[m]/W.n[m]),near:+((W.c[m]||0)/W.k).toFixed(1),wind:+((W.w[m]||0)/W.k).toFixed(2)};const h={};for(const m in W.h)h[m]=W.h[m].map(Math.round);return {en:o,hurt:h};};const Ap=window.__ap={};const s2=window.__sim;let c2=0;window.__sim=(n,...a)=>{const q=s2(n,...a);c2+=n;if(c2>=6){const dt=c2/60;c2=0;for(const E of g.enemies){if(!E.def||E.isBoss)continue;let r=E.__ap;if(E.dead){continue;}if(E.boat||E.flung||E.emerge>0){if(r)r.last=null;continue;}
 const d=Math.hypot(E.pos.x-P.pos.x,E.pos.z-P.pos.z);if(!r){r=E.__ap={m:E.def.model,d0:d,t:0,still:0,path:0,tn:-1,dn:d,why:E.fromSpawner?'s':'o',src:E.__src||''};(Ap[r.m]=Ap[r.m]||[]).push(r);if(r.src)(Ap['from '+r.src]=Ap['from '+r.src]||[]).push(r);}
 r.t+=dt;if(r.last){const v=Math.hypot(E.pos.x-r.last[0],E.pos.z-r.last[1])/dt;r.path+=v*dt;if(v<60)r.still+=dt;}r.last=[E.pos.x,E.pos.z];r.dn=Math.min(r.dn,d);if(r.tn<0&&d<700){r.tn=r.t;r.stn=r.still;r.pn=r.path;}r.d=d;}}return q;};
 window.__whoOut=()=>{const o=window.__whoOut0();const w={};for(const m in Ap){const L=Ap[m],N=L.filter(r=>r.tn>=0),av=(L,f)=>L.length?L.reduce((s,r)=>s+f(r),0)/L.length:0,md=(L,f)=>{const v=L.map(f).sort((a,b)=>a-b);return v.length?v[v.length>>1]:0;};w[m]={n:L.length,reach:+(N.length/L.length).toFixed(2),d0:Math.round(md(L,r=>r.d0)),tn:+md(N,r=>r.tn).toFixed(1),dn0:Math.round(md(N,r=>r.d0)),still:+av(N,r=>r.stn).toFixed(1),path:Math.round(md(N,r=>r.pn)),life:+av(L,r=>r.t).toFixed(1),stillAll:+(L.reduce((s,r)=>s+r.still,0)/Math.max(.1,L.reduce((s,r)=>s+r.t,0))).toFixed(2)};}o.ap=w;return o;};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'])
        for c in CL:
            for seed in range(1, SEEDS + 1):
                t0 = time.time(); pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(600000); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:160]))
                await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__Meta)')
                await pg.evaluate(BOT); await pg.evaluate(open('/home/claude/dmh-test/classes/bench.js').read()); (await pg.evaluate(os.environ['PRE']) if os.environ.get('PRE') else None); a = await pg.evaluate('(a)=>__cbInit(a)', [c, N, GUNS, MODS, False])
                for _ in range(300):
                    await pg.wait_for_timeout(200)
                    if await pg.evaluate('__cbReady()'): break
                k = await pg.evaluate('([c,s])=>__cbSet(c,s)', [c, seed]); await pg.evaluate(WHO); await pg.evaluate("()=>{for(let i=0;i<20;i++)__sim(6,{});}")
                for _ in range(200):
                    if await pg.evaluate('()=>{__sim(1,{});return !!(__dmh.descent&&__dmh.descent.rule&&__dmh.descent.rule.T_)}'): break
                    await pg.wait_for_timeout(100)
                if os.environ.get('VAR'): await pg.evaluate(os.environ['VAR'])
                r = None
                for _ in range(max(1, SECS // 20)): r = await pg.evaluate('([s,h])=>__cbRun(s,h)', [20, float(os.environ.get('HEADS', '0.5'))])
                w = await pg.evaluate('()=>__whoOut()'); row = {'who': w, 'cls': c, 'seed': seed, 'n': N, **r, 'kit': k, 'err': er[:3], 'took': round(time.time() - t0)}; print(json.dumps(row), flush=True); open(OUT, 'a').write(json.dumps(row) + '\n'); await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
