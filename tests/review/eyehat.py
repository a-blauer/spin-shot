# eyehat.py DIST OUT.jpg [FACES] [HATS] : how much of what is worn over the eyes each hat hides or runs into. From the front and from half way round: the pixels of the piece that show with the hat on, against without it. Then a sheet of the worst
import asyncio, sys, json, os, base64, http.server, threading, functools
from playwright.async_api import async_playwright
D, OUT = sys.argv[1], sys.argv[2]; FA = sys.argv[3].split(',') if len(sys.argv) > 3 and sys.argv[3] != 'all' else ['specs', 'shades', 'googly', 'twotone', 'pincenez', 'goggles', 'monocle', 'spyglass', 'loupe', 'eyepatch']; HA = sys.argv[4].split(',') if len(sys.argv) > 4 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """([FA,HA])=>{const T=__THREE,K=__charKit,C=__COS(),N=200,R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setSize(N,N,false);R.setClearColor(0,1);const W=new T.MeshBasicMaterial({color:0xffffff}),B=new T.MeshBasicMaterial({color:0}),gl=R.getContext(),px=new Uint8Array(N*N*4),cam=new T.PerspectiveCamera(20,1,10,3000),out=[];
 const base=__meta.Meta.look();for(const h of (HA||C.hat.map(q=>q.id))){for(const f of FA){const look=Object.assign({},base,{hat:h,face:f,beard:'long',stache:'droop',body:'m',nose:'round'});let ch;try{ch=K.buildCharacter(look);}catch(e){out.push([h,f,'fails '+e]);continue;}K.animateCharacter(ch,0,0,{preview:true,rest:true});const rig=ch.userData.rig,E=new Set(rig.eyeM||[]);const sc=new T.Scene();sc.add(ch);const drop=[];ch.traverse(o=>{if(o.isMesh){o.material=E.has(o)?W:B;drop.push(o.geometry);}});ch.updateMatrixWorld(true);const v=new T.Vector3(0,17,20);rig.head.localToWorld(v);const r=[];
  for(const yaw of [0,0.7,-0.7]){ch.rotation.y=yaw;const c=[];for(const hat of [true,false]){rig.hat.visible=hat;cam.position.set(0,v.y+6,190);cam.lookAt(0,v.y,0);R.render(sc,cam);gl.readPixels(0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,px);let n=0;for(let i=0;i<px.length;i+=4)if(px[i]>128)n++;c.push(n);}r.push(c[1]?+(1-c[0]/c[1]).toFixed(2):0);}
  out.push([h,f,r]);}}return out;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 300, 'height': 200}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:400], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && !!window.__charKit', timeout=300000); await pg.evaluate('()=>{window.__dmhHold=true;__dmh.render=()=>{};}')
        hats = HA or await pg.evaluate('__COS().hat.map(q=>q.id)'); R = []
        for i in range(0, len(hats), 6): R += await pg.evaluate(JS, [FA, hats[i:i + 6]])
        bad = {}
        for h, f, r in R:
            if isinstance(r, str): print(h, f, r); continue
            if max(r) > 0.12: bad.setdefault(h, []).append((f, r))
        for h, L in sorted(bad.items(), key=lambda q: -max(max(r) for _, r in q[1])): print('%-11s' % h, ' '.join('%s %s' % (f, '/'.join('%d' % round(v * 100) for v in r)) for f, r in L)[:330])
        W = [(max(max(r) for f, r in L), h, max(L, key=lambda q: max(q[1]))[0]) for h, L in bad.items()]; W.sort(reverse=True); L = [{'label': f'{h} {f} {round(m * 100)}%', 'look': {'hat': h, 'face': f, 'beard': 'long', 'stache': 'droop', 'hair': 'long', 'haircol': 'silver', 'body': 'm'}, 'page': 'face', 'yaw': y, 'k': 1.1} for m, h, f in W[:20] for y in (-0.5, 0.35)]
        if L:
            d = await pg.evaluate("([l])=>__wardSheet(l,8,260,260)", [L]); open(OUT, 'wb').write(base64.b64decode(d.split(',', 1)[1]))
        print(len(hats), 'hats', len(bad), 'with something hidden'); await b.close()
    s.shutdown()
asyncio.run(main())
