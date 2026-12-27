# props, gnomes, guns and creatures out of the game as PLY with vertex colours, for the menu scenes (scene.py). export.py jobs.json
# job: {"n": name, "k": "shape", "js": "expression giving [key, build]"} | {"n","k":"gnome","look":{...},"pose":{...},"gun":name} | {"n","k":"gun","gun":name}
import asyncio, sys, json, os, base64, http.server, threading, functools, random
from playwright.async_api import async_playwright
PORT = random.randint(20000, 40000); HERE = os.path.dirname(os.path.abspath(__file__))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = r'''async (J)=>{ const T=__THREE,C=window.__cprops,BP=window.__bprops,OP=window.__oprops,RP=window.__rprops,WW=window.__wwprops,CP=window.__crprops,WD=window.__wdprops,KP=window.__kprops,V=__vshapes,VP=__vprops,D=window.__dprops||{},W=window.__wprops||{},S=window.__sprops||{},WK=window.__wkprops||{},MN=window.__mnprops||{},RT=window.__rtprops||{},VA=window.__vaprops,FN=window.__fnprops,TC=window.__tcprops,GC=window.__gcprops,AB=window.__abprops,MB=window.__mbprops,LK=window.__lkprops,HD=window.__hdprops,WG=window.__wgprops,IN=window.__inprops,RG=window.__rgprops,IR=window.__irprops,CT=window.__ctprops,RTG=window.__rgtprops,BR=window.__brprops,g=__dmh;
 const root=new T.Group();
 // for things put together here: SH a shape of the game's (or a pair of them) somewhere in a group, BX a plain box
 const GEO=(t)=>{__shapeSheet([{shape:t}],1,8,8);return g.world.constructor.PRIM_GEOS.find(q=>q&&q.userData&&q.userData.shape===t[0]);},SH=(par,p,x=0,y=0,z=0,yaw=0,sc=1)=>{for(const t of Array.isArray(p[0])?p:[p]){const m=new T.Mesh(GEO(t),new T.MeshBasicMaterial());m.position.set(x,z,y);m.rotation.y=-yaw*Math.PI/180;m.scale.setScalar(sc);par.add(m);}},BX=(par,x,y,z,w,d,h,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial());m.material.color.setHex(c,T.NoColorSpace);m.position.set(x,z+h/2,y);par.add(m);};
 if(J.k==='shape'){ let s=eval(J.js); if(typeof s[0]!=='string')s=Array.isArray(s)?s.filter(q=>Array.isArray(q)&&typeof q[0]==='string'):Object.values(s).filter(q=>Array.isArray(q)&&typeof q[0]==='string'); else s=[s]; for(const t of s){ __shapeSheet([{shape:t}],1,8,8); const G=g.world.constructor.PRIM_GEOS; const geo=G.find(q=>q&&q.userData&&q.userData.shape===t[0]); root.add(new T.Mesh(geo,new T.MeshBasicMaterial())); } }
 else if(J.k==='set'){ for(const [t,x,y,z,yaw,sc,pitch] of eval(J.js)){ __shapeSheet([{shape:t}],1,8,8); const G=g.world.constructor.PRIM_GEOS,geo=G.find(q=>q&&q.userData&&q.userData.shape===t[0]),m=new T.Mesh(geo,new T.MeshBasicMaterial()),o=new T.Group(); m.rotation.z=(pitch||0)*Math.PI/180; o.add(m); o.position.set(x,z||0,y); o.rotation.y=-(yaw||0)*Math.PI/180; o.scale.setScalar(sc||1); root.add(o); } }   // several shapes, each put somewhere
 else if(J.k==='obj'){ root.add(await eval('(async()=>{'+J.js+'})()')); }   // a thing out of the running game
 else if(J.k==='piece'){ root.add(window.__mapPieces[J.js||J.n]()); }   // (NOTES 520) made for the map alone (pieces.js)
 else if(J.k==='gnome'){ const K=__charKit; const c=__buildChar(Object.assign({},__meta.Meta.look(),J.look||{},{shape:Object.assign({arms:0,legs:0,weight:0,head:0,hatH:0,hatF:0,brim:0,nose:0,beardL:0,beardW:0},(J.look||{}).shape||{})})); K.animateCharacter(c,0,0,{preview:true,rest:!!J.rest}); if(J.gun&&K.fitHeld){const def=g.data.weapons.findIndex(w=>w.name===J.gun);K.fitHeld(c,g.vm.constructor.displayModel(g,def,0));if(K.poseHeld)K.poseHeld(c,0,J.pitch||0,J.carry||0);} if(J.fn)eval(J.fn)(c,T); root.add(c); }
 else if(J.k==='gun'){ const def=g.data.weapons.findIndex(w=>w.name===J.gun); root.add(g.vm.constructor.displayModel(g,def,0)); }
 root.updateMatrixWorld(true); const pos=[],col=[],idx=[]; const v=new T.Vector3(),c=new T.Color(),m4=new T.Matrix4();
 const add=(o,mat)=>{ const geo=o.geometry,p=geo.getAttribute('position'),vc=geo.getAttribute('color'),ix=geo.index; let mt=o.material; const mats=Array.isArray(mt)?mt:[mt]; const mc=(mats[0]&&mats[0].color)||new T.Color(1,1,1); const u=mats[0]&&mats[0].uniforms; const uc=u&&(u.color||u.uColor); const cc=uc&&uc.value&&uc.value.isColor?uc.value:mc; const b=pos.length/3; for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).applyMatrix4(mat); pos.push(v.x,v.y,v.z); let r=cc.r,gg=cc.g,bb=cc.b; if(vc){r*=vc.getX(i);gg*=vc.getY(i);bb*=vc.getZ(i);} if(o.instanceColor&&o._ii!==undefined){o.getColorAt(o._ii,c);r*=c.r;gg*=c.g;bb*=c.b;} col.push(r,gg,bb);} const n=ix?ix.count:p.count; const flip=mat.determinant()<0; for(let i=0;i<n;i+=3){const a=ix?ix.getX(i):i,d=ix?ix.getX(i+1):i+1,e=ix?ix.getX(i+2):i+2; flip?idx.push(b+a,b+e,b+d):idx.push(b+a,b+d,b+e);} };
 root.traverse(o=>{ if(!o.isMesh||!o.geometry||!o.geometry.getAttribute('position')) return; let q=o,vis=true; while(q){ if(q.visible===false)vis=false; q=q.parent; } if(!vis)return; if(o.isInstancedMesh){ for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);o._ii=i;add(o,m4.clone().premultiply(o.matrixWorld));} } else add(o,o.matrixWorld); });
 const nv=pos.length/3,nf=idx.length/3; const buf=new ArrayBuffer(nv*15+nf*13),dv=new DataView(buf); let o=0; for(let i=0;i<nv;i++){dv.setFloat32(o,pos[i*3],true);dv.setFloat32(o+4,pos[i*3+1],true);dv.setFloat32(o+8,pos[i*3+2],true);o+=12;for(let k=0;k<3;k++)dv.setUint8(o++,Math.max(0,Math.min(255,Math.round(col[i*3+k]*255))));} for(let i=0;i<nf;i++){dv.setUint8(o++,3);for(let k=0;k<3;k++){dv.setInt32(o,idx[i*3+k],true);o+=4;}}
 const u8=new Uint8Array(buf);let s='';for(let i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768)); return [nv,nf,btoa(s)]; }'''
async def main():
    jobs = json.load(open(sys.argv[1])); s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=os.environ.get('DIST', '/tmp/fldist'))); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__vshapes && window.__charKit && window.__wdprops && window.__levels && window.__hvprops && window.__jawshape && window.__htprops', timeout=240000)
        await pg.evaluate('window.__dmhHold=true;window.requestAnimationFrame=()=>0;1')
        if any(J['k'] == 'piece' for J in jobs):
            import subprocess; subprocess.run(['npx', '--no-update-notifier', 'esbuild', HERE + '/pieces.js', '--bundle', '--format=iife', '--target=es2020', '--outfile=/tmp/clay/pieces.js', '--log-level=error'], cwd=HERE + '/../..', check=True); await pg.add_script_tag(path='/tmp/clay/pieces.js')
        for J in jobs:
            out = f"{HERE}/ply/{J['n']}.ply"
            if os.path.exists(out) and not J.get('force') and not os.environ.get('FORCE'): continue
            try: nv, nf, d = await pg.evaluate(JS, J)
            except Exception as e: print('FAIL', J['n'], str(e)[:400]); continue
            open(out, 'wb').write(f"ply\nformat binary_little_endian 1.0\nelement vertex {nv}\nproperty float x\nproperty float y\nproperty float z\nproperty uchar red\nproperty uchar green\nproperty uchar blue\nelement face {nf}\nproperty list uchar int vertex_indices\nend_header\n".encode() + base64.b64decode(d)); print(J['n'], nv, nf, flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
