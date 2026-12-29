# gparts2.py DIST : every live gun's moving parts: box in the gun's own [forward, right, up]
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """()=>{const g=__dmh,V=g.vm,out=[];const f3=(v)=>[+(-v.z).toFixed(1),+v.x.toFixed(1),+v.y.toFixed(1)];
__DATA.weapons.forEach((w,i)=>{if(w.out||w.legend||w.legendOf)return;V.setWeapon(i,0,false);const o={n:w.name,re:V.feel.reload,ch:V.feel.charge,on:V.feel.supOn||'',P:{},par:{}};V.gun.updateMatrixWorld(true);const inv=V.gun.matrixWorld.clone().invert();
for(const k of Object.keys(V.A)){const G=V.A[k];if(!G)continue;let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];G.traverse(m=>{if(!m.isMesh)return;m.geometry.computeBoundingBox();const b=m.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld)),a=f3(b.min),c=f3(b.max);for(let q=0;q<3;q++){mn[q]=Math.min(mn[q],a[q],c[q]);mx[q]=Math.max(mx[q],a[q],c[q]);}});o.P[k]=[mn,mx];o.par[k]=G.parent===V.gun?'':'*';}
{let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];V.gun.traverse(m=>{if(!m.isMesh||!m.visible)return;let p=m,skip=false;while(p&&p!==V.gun){if(p===V.support||p===V.hand||p===V.muzzle)skip=true;p=p.parent;}if(skip||!m.geometry.boundingBox)return;const b=m.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld)),a=f3(b.min),c=f3(b.max);for(let q=0;q<3;q++){mn[q]=Math.min(mn[q],a[q],c[q]);mx[q]=Math.max(mx[q],a[q],c[q]);}});o.all=[mn,mx];}
out.push(o);});return out;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        await pg.evaluate("()=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.render=()=>{};D.setLevel(1);D.enter(1);}")
        for o in await pg.evaluate(JS): print(o['n'], '|', o['re'], 'charge:' + str(o['ch']), 'on:' + o['on'], '| all', o['all'], '|', ' '.join(f"{k}{o['par'][k]}{v[0]}..{v[1]}".replace(' ', '') for k, v in o['P'].items() if v[0][0] < 1e8))
        await b.close()
    s.shutdown()
asyncio.run(main())
