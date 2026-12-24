import sys; sys.path.insert(0,'/tmp/w1')
from pre import film
q="const r=g.renderer||g.R.renderer;const I=r.info;I.autoReset=false;I.reset();const f0=I.render.frame;await new Promise(q=>requestAnimationFrame(()=>requestAnimationFrame(q)));return [Math.round(I.render.triangles/1e3)+'k',I.render.calls,I.render.frame-f0]"
film('/tmp/w4/t2.json',["~g.carry=null;R.watch=()=>{};R.spawnAt=()=>null;for(const E of g.enemies)E.dead=E.remove=true;ST(0.2)"]+["~"+a+";ST(0.1);await new Promise(r=>setTimeout(r,500));"+q for a in ["L(0,-A.hy*0.85,190,0,0,150)","L(0,-A.hy*0.4,190,0,A.hy,150)","L(0,A.hy*0.05,190,0,A.hy,150)","L(0,A.hy*0.05,190,0,-A.hy,150)","L(0,A.hy*0.5,190,0,-A.hy,150)"]])
