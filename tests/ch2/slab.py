# is there anything of another level's to stand on in this one? For every level with ground of its own: rays down through it at a grid of places,
# counting floors that lie level at 0 where the ground does not
import json,sys
S=["""~const out=[];const c0=A.c,hx=A.hx,hy=A.hy;let bad=0,n=0,ex=null;const T=A.terrain;for(let x=-hx+100;x<hx;x+=300)for(let y=-hy+100;y<hy;y+=300){n++;const wx=c0[0]+x,wz=c0[1]+y,H=T?T.H(wx,wz):0;const h=g.phys.raycastDown(new __THREE.Vector3(wx,30,wz),60,true);if(h&&Math.abs(h.point.y)<1&&T&&Math.abs(H)>25){bad++;ex=ex||[x,y,Math.round(H)];}}return [A.dest.key,'level floor at 0 over other ground:',bad,'of',n,ex]"""]
json.dump(S,open('/tmp/ng/slab.json','w'))
