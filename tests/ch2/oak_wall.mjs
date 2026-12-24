import * as O from '/home/claude/dmh-web/src/props_oak.js';
import fs from 'fs';
const s=fs.readFileSync('/home/claude/dmh-web/src/ch2_oak.js','utf8');
const get=(n)=>{const i=s.indexOf(n+' = [');let d=0,j=i+n.length+3;const a=j;for(;;j++){if(s[j]==='[')d++;if(s[j]===']'){d--;if(!d)break;}}return eval(s.slice(a,j+1));};
const HO=get('HO'),CM=get('CM'),CL=get('CL'),UPH=get('UPH'),WR=O.WR,U=Math.PI/180*WR;
const I=[];const add=(n,s,z0,z1,w)=>I.push({n,s,z0,z1,w});
for(const [a,z,o] of HO) add('HO'+a+'/'+z,a,z-300,z+300,300);
for(const a of O.HOLES) add('hole'+a,a,Math.max(0,O.lift(a))+O.HOLEZ-190,Math.max(0,O.lift(a))+O.HOLEZ+190,190);
for(const [a,z,k] of CL) add('comb'+a+'/'+z,a,z-CM[k][1]*0.5-20,z+CM[k][1]*0.5+20,CM[k][0]*0.5);
for(const [a,z,r] of UPH) {add('shelf'+a+'/'+z,a,z-330,z,400);add('house'+a+'/'+z,a,z,z+r*1.35,r);}
O.NESTS.forEach((a,k)=>{const N=O.nestAt(k);add('nest'+a,a,O.lift(a),O.lift(a)+N.R*2.2,N.R*1.1);});
for(let i=0;i<I.length;i++)for(let j=i+1;j<I.length;j++){const a=I[i],b=I[j];if(a.n.slice(5)===b.n.slice(5)&&/shelf|house/.test(a.n+b.n))continue;const d=Math.abs(((a.s-b.s+540)%360)-180)*U,ox=a.w+b.w-d,oz=Math.min(a.z1,b.z1)-Math.max(a.z0,b.z0);if(ox>30&&oz>30)console.log(a.n,b.n,'over',Math.round(ox),'x',Math.round(oz));}
for(const a of I) if(a.z0<Math.max(0,O.lift(a.s))+150&&!/nest/.test(a.n))console.log(a.n,'low',Math.round(a.z0-Math.max(0,O.lift(a.s))));
