import sys; sys.path.insert(0,'/tmp/w1')
from pre import film
q="const r=g.renderer||g.R.renderer;const I=r.info;I.autoReset=false;I.reset();const f0=I.render.frame;await new Promise(q=>requestAnimationFrame(()=>requestAnimationFrame(q)));return [Math.round(I.render.triangles/1e3)+'k',I.render.calls,I.render.frame-f0]"
film('/tmp/w4/t1.json',["~g.carry=null;R.watch=()=>{};R.spawnAt=()=>null;for(const E of g.enemies)E.dead=E.remove=true;ST(0.2)"]+["~"+a+";ST(0.1);await new Promise(r=>setTimeout(r,500));"+q for a in ["C(0,-8700,1180,0,-4000,980)","C(0,-5600,920,0,-3000,900)","C(0,-3900,920,0,0,900)","C(-300,-2500,860,0,3000,1000)","C(0,500,1020,0,5000,1200)","C(0,2300,1020,0,-5000,800)","C(0,3500,1120,0,8000,1400)","C(0,7100,1220,0,-3000,800)"]]
 +["C(-3000,-7600,2300,300,-2500,500)","C(2900,2500,2300,-300,-2500,500)","C(0,-3200,1900,0,3500,700)","C(1700,-3300,300,-600,-1400,760)"])
