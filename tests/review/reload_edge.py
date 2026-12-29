# reload_edge.py DIST [GUN,GUN] : every gun's reload in four ways (empty, with rounds left, very quick, broken off half way): is anything in the air that nobody holds or threw, is everything back in place at the end, how long the first plan takes, how many left arms are seen while an ability is cast in the middle
import asyncio, sys, json, http.server, threading, functools, re
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open('/tmp/w33/reload.py').read(); ns = {}
exec(re.search(r'^PREP = """.*?"""', src, re.M | re.S).group(0), ns)
RUN = """async([i,mode])=>{const g=__dmh,P=g.player,V=g.vm;for(let q=1;q<P.weapons.length;q++)P.weapons[q].def=-1;P.weapons[0].def=i;P.weapons[0].tier=0;P.active=0;P.recompute&&P.recompute();P.refillAll();P.reloading=false;V.setWeapon(i,0,false);__sim(60,()=>({}));P.slot.ammo=mode==='some'?Math.max(1,Math.floor(P.magSize(P.slot)/2)):0;if(!(P.slot.reserve>0))P.slot.reserve=50;const t0=performance.now();__sim(1,()=>({reload:1}));const t1=performance.now();if(!P.reloading)return {no:1};
 if(mode==='quick'){P.reloadDur*=0.35;P.reloadT!==undefined&&(P.reloadT*=0.35);}
 const bad=[],seen=new Set();let n=0,maxStep=0,arms=0,last=null,cast=0;const rest=(o)=>o.userData.rest;
 while(P.reloading&&n<900){const s0=performance.now();if(mode==='cast'&&n===Math.floor(0.33*P.reloadDur*60)){V.cast&&V.cast('q');cast=1;}__sim(1,()=>({}));n++;maxStep=Math.max(maxStep,performance.now()-s0);const C=V.RL;if(mode==='stop'&&C&&C.T>0.42){P.reloading=false;break;}if(!C||!C.plan)continue;const T=C.T;
  const vis=(o)=>{let p=o;while(p){if(!p.visible)return false;p=p.parent;}return true;};let a=0;if(V.LD&&V.LD.shown)a++;if(V.support&&V.support.visible)a++;if(V.cArms&&V.cArms[0].root.visible)a++;arms=Math.max(arms,a);
  const H=[...C.plan.hold,...(C.plan.holdR||[])];for(const nd of new Set(H.map(h=>h.node))){if(!vis(nd))continue;if(H.some(h=>h.node===nd&&T>=h.t0&&T<h.t1))continue;const r=rest(nd)||(nd===V.MagRoot?V.magRest:null);if(!r)continue;const d=nd.position.distanceTo(r),q=2*Math.acos(Math.min(1,Math.abs(nd.quaternion.w)));if((d>0.35||q>0.12)&&!C.fly){const k=(nd.name||Object.keys(V.A).find(k=>V.A[k]===nd)||'?');bad.push([k,+T.toFixed(3),+d.toFixed(1),+q.toFixed(2)]);}}}
 for(let k=0;k<40;k++)__sim(1,()=>({}));const end=[];if(V.LD&&V.LD.shown)end.push('hand left');if(V.LR&&V.LR.shown)end.push('right hand left');if(V.RL)end.push('plan left');if(V.support&&!V.support.visible)end.push('no left hand');if(V.hand&&!V.hand.visible)end.push('no right hand');const M=V.MagRoot;if(M){const d=M.position.distanceTo(V.magRest);if(d>0.3)end.push('mag off '+d.toFixed(1));const q=2*Math.acos(Math.min(1,Math.abs(M.quaternion.w)));if(q>0.1)end.push('mag turned '+q.toFixed(2));}
 const byk={};for(const b of bad){const o=byk[b[0]]||(byk[b[0]]=[b[1],b[1],0,0]);o[1]=b[1];o[2]=Math.max(o[2],b[2]);o[3]=Math.max(o[3],b[3]);}
 return {ms:+(t1-t0).toFixed(1),step:+maxStep.toFixed(1),n,arms,air:byk,end,mag:M?M.visible:null};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: "reading 'def'" in str(e) or print('[pe]', str(e)[:400], flush=True)); pg.on('console', lambda m: m.type == 'error' and 'ERR_' not in m.text and print('[con]', m.text[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate(ns['PREP'])
        names = await pg.evaluate("__DATA.weapons.map((w)=>[w.name,w.out||w.legend||w.legendOf?1:0])"); L = sys.argv[2].split(',') if len(sys.argv) > 2 else [n for n, o in names if not o]
        for g in L:
            i = [n for n, _ in names].index(g); out = []
            for m in ('empty', 'some', 'quick', 'stop', 'cast'):
                r = await pg.evaluate(RUN, [i, m])
                if r.get('no'): out.append('no reload'); break
                t = [f"{r['ms']}ms/{r['step']}ms"] if m == 'empty' else []
                if r['air']: t.append('AIR ' + json.dumps(r['air']))
                if r['end']: t.append('END ' + '; '.join(r['end']))
                if r['arms'] > 1: t.append(f"ARMS {r['arms']}")
                if t: out.append(m + ': ' + ' '.join(t))
            print(g, '|', ' | '.join(out), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
