import sys; sys.path.insert(0,'/tmp/w1')
from pre import film
film('/tmp/w4/n.json',[
 "~window.__hold=null;R.spawnAt=()=>null;for(const E of g.enemies)E.dead=E.remove=true;__sim(200,{});window.RCH=()=>{g.flowTimer=0;__sim(30,{});const at=(x,y)=>{const p=R.abs(x,y,0),c=g.cellOf(p.x,p.z),i=c[1]*g.navW+c[0];return g.navBlock[i]===0&&g.navDist[i]<1e8?1:0;};return ['hill',at(0,-8000),'d0',at(0,-4750),'d1',at(-300,-1650),'d2',at(100,1350),'d3',at(0,4250),'oak',at(0,6500)].join(' ');};return RCH();",
 "~for(const n of [1,2,3,4,5]){const B=R.br[n];B.st=2;R.K.turn(B.S,true);}return RCH();",
 "~R.K.turn(R.br[2].S,false);return 'without one of the two: '+RCH();",
 "~R.K.turn(R.br[2].S,true);const o=[];for(const [x0,x1,y0,y1] of [[-1100,-100,-3800,-2600],[100,1100,-700,400],[-1300,-300,-700,400],[-700,300,2300,3400],[-500,500,5100,6100]]){for(let y=y0;y<=y1;y+=100){const r=[];for(let x=x0;x<=x1;x+=100){const p=R.abs(x+20,y+20,0),c=g.cellOf(p.x,p.z),i=c[1]*g.navW+c[0];r.push(g.navBlock[i]?'#':g.navDist[i]<1e8?'.':'x');}o.push(y+' '+r.join(''));}o.push('');}return o;",
])
