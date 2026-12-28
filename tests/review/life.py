# life.py OUT.jpg "GUN,GUN" [hip|aim] [SECS firing] DIST [DIST2] : how a gun moves in the hands: nose up, nose right, roll (degrees) and how far back (units), picture by picture: a second at rest, then fired as fast as it goes, then let go. One row a gun, one line a build
import asyncio, sys, json, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
OUT, G, AIM, SEC, DS = sys.argv[1], sys.argv[2].split(','), sys.argv[3] == 'aim', float(sys.argv[4]), sys.argv[5:]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
PREP = """()=>{const g=__dmh,D=g.descent,P=g.player;window.__dmhHold=true;__metaOff();g.godMode=true;g.render=()=>{};D.setLevel(1);D.enter(1);__sim(4,{});g.toSpawn=0;g.spawnTimer=1e9;for(const E of g.enemies)E.remove=true;P.pitch=0.1;}"""
RUN = """([i,aim,sec])=>{const g=__dmh,P=g.player,W=g.data.weapons[i],T=__THREE;P.weapons.length=1;P.weapons[0].def=i;P.weapons[0].tier=0;P.active=0;P.recompute&&P.recompute();P.refillAll();g.vm.setWeapon(i,0,false);__sim(100,()=>({aim}));const V=g.vm,O=[],per=60/Math.max(0.5,W.rate);let nx=0;const e=new T.Euler(),tw=V.A&&V.A.twin;const n0=40,n1=Math.round(sec*60),n2=70;let q0=null,p0=null;
 for(let k=0;k<n0+n1+n2;k++){const f=k>=n0&&k<n0+n1,j=k-n0,fp=f&&(W.auto?j===0:j>=nx);if(fp&&!W.auto)nx+=per;P.slot.ammo=Math.max(P.slot.ammo,3);__sim(1,()=>({aim,fire:f,firePressed:fp?1:0}));const G=V.gun;if(!q0){q0=G.quaternion.clone().invert();p0=G.position.clone();}const m=(q,p)=>{e.setFromQuaternion(q0.clone().multiply(q),'YXZ');return [e.x*57.3,-e.y*57.3,-e.z*57.3,p.z-p0.z].map(v=>+v.toFixed(2));};const r=m(G.quaternion,G.position);if(tw){const q=G.quaternion.clone().multiply(tw.quaternion),p=tw.position.clone().applyQuaternion(G.quaternion).add(G.position);const l=m(q,p);r.push(l[0],l[2]);}O.push(r);}return O;}"""
async def main():
    R = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for d in DS:
            s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=d)); threading.Thread(target=s.serve_forever, daemon=True).start()
            pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: 'def' in str(e) or print('[pe]', str(e)[:300], flush=True))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate(PREP); N = await pg.evaluate("__DATA.weapons.map((w)=>w.name)")
            for g in G: R[(d, g)] = await pg.evaluate(RUN, [N.index(g), AIM, SEC])
            await pg.close(); s.shutdown()
        await b.close()
    names = ['nose up', 'nose right', 'roll', 'back']; CW, CH = 560, 200; im = Image.new('RGB', (4 * CW, len(G) * CH), (24, 22, 20)); dr = ImageDraw.Draw(im); col = [(120, 120, 130), (255, 190, 70), (110, 210, 120)]
    for gi, g in enumerate(G):
        for c in range(4):
            A = [[r[c] for r in R[(d, g)]] for d in DS]; X = A + [[r[4] if c == 0 else r[5] for r in R[(DS[-1], g)]]] if c in (0, 2) and len(R[(DS[-1], g)][0]) > 4 else A; m = max(2.0, max(max(abs(v) for v in a) for a in X)); x0, y0 = c * CW, gi * CH; dr.rectangle([x0, y0, x0 + CW - 3, y0 + CH - 3], outline=(60, 56, 50)); dr.line([x0, y0 + CH // 2, x0 + CW - 3, y0 + CH // 2], fill=(60, 56, 50))
            for k, a in enumerate(X): dr.line([(x0 + 4 + i * (CW - 10) / len(a), y0 + CH / 2 - v / m * (CH / 2 - 14)) for i, v in enumerate(a)], fill=col[min(k + (2 - len(DS)) if k < len(DS) else 2, 2)] if len(DS) > 1 or k else col[1], width=2)
            dr.text((x0 + 6, y0 + 4), f'{g} {names[c]}  scale {m:.1f}', fill=(230, 220, 200))
        print(g, ' | '.join('%s: up %.1f..%.1f side %.1f..%.1f roll %.1f..%.1f back %.1f..%.1f' % (d.split('/')[-1], *[f([r[c] for r in R[(d, g)]]) for c in range(4) for f in (min, max)]) for d in DS))
    im.save(OUT, quality=88)
asyncio.run(main())
