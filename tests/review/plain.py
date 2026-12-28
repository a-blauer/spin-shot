# plain.py DIST KEY,KEY|all|town : what stands in a level (or the town) that is still a plain box, ball, tube, cone or ring: its kind, size, colour, how many, and what it hangs on. Glows and invisible things left out
import asyncio, sys, re, os, json, http.server, threading, functools
from playwright.async_api import async_playwright
src = open('/tmp/w33/rev.py').read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1))
D, KEYS = sys.argv[1:3]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
LIST = """()=>{const g=__dmh,T=__THREE,V=new T.Vector3(),m=new Map(),names=(o)=>{const L=[];for(let p=o;p&&L.length<5;p=p.parent)L.push(p.name||(p.userData&&(p.userData.k||p.userData.kind||p.userData.part))||'');return L.filter(Boolean).join('<');};
 const go=(root,where)=>root.traverse((o)=>{if(!o.isMesh||!o.geometry)return;const t=o.geometry.type;if(!/^(Box|Sphere|Cylinder|Cone|Torus|Capsule|Icosahedron|Octahedron|Dodecahedron|Tetrahedron)Geometry$/.test(t))return;for(let p=o;p;p=p.parent)if(!p.visible)return;const M=Array.isArray(o.material)?o.material[0]:o.material;if(M.blending===T.AdditiveBlending||M.colorWrite===false||(M.transparent&&M.opacity<0.05))return;o.updateWorldMatrix(true,false);const s=new T.Vector3().setFromMatrixScale(o.matrixWorld);if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.getSize(new T.Vector3()).multiply(s);const c=(M.uniforms&&M.uniforms.uColor&&M.uniforms.uColor.value&&M.uniforms.uColor.value.getHexString)?M.uniforms.uColor.value.getHexString():M.color?M.color.getHexString():'?';const n=o.isInstancedMesh?o.count:1;const k=[where,t.replace('Geometry',''),[b.x,b.y,b.z].map(q=>Math.round(q)).join('x'),c,M.type.replace('Material',''),M.transparent?'see-through':'',names(o)].join(' ');const w=o.getWorldPosition(V);const e=m.get(k)||{n:0,at:[Math.round(w.x),Math.round(w.y),Math.round(w.z)]};e.n+=n;m.set(k,e);});
 go(g.scene,'world');const A=g.descent.A&&g.descent.A();return {c:A?A.c:null,L:[...m].map(([k,e])=>[e.n,k,e.at])};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        ks = await pg.evaluate('__levels().map(q=>q.key)') if KEYS == 'all' else KEYS.split(',')
        for k in ks:
            if k != 'town':
                await pg.evaluate(ENTER, [k, '']); await pg.evaluate("()=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3,R=D.roster||{};let n=0;for(const c of ['s','m','h','f','o'])for(const i of (R[c]||[]))g.spawnEnemy(i,P.pos.clone().add(new V((n++%7)*160-480,60,-700)),false,-1,1,1,0,false);__sim(60,()=>({}));}")
            r = await pg.evaluate(LIST); print('==', k, r['c'], flush=True)
            for n, q, at in sorted(r['L'], key=lambda t: -t[0])[:40]: print('  %4d %s at %s' % (n, q[:150], at), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
