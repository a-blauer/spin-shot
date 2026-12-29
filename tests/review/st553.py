import json
T=[]
def go(act,mv,p,n=900): T.append(["ACT(%d);window.__orb={x:0,y:0,r:1900,w:0.42,a:-1.5};window.__h=0;window.__ang=[];const hr=R.hurt;if(!R.__h){R.__h=1;R.hurt=function(k){window.__h++;return hr.apply(this,arguments)}}MV('%s',%s);let i=0;while(R.mv.length&&i++<%d){HX(1);if(i%%30===0){const [x,y]=R.loc(P.pos);const f=R.mo.yaw.x+R.mo.hy.x;let d=Math.atan2(x-R.bx,y-R.by)-f;d=Math.atan2(Math.sin(d),Math.cos(d));__ang.push(Math.round(d*57))}}return [i/60,'hits',__h,'L',(MM.L||[]).length,'off',__ang.join()]"%(act,mv,json.dumps(p),n),None,'%d %s'%(act,mv)])
T.append(["return FIGHT()",None,'fight'])
for a in (1,2):
    for mv,p in (('m_stitch',[2 if a==1 else 4]),('m_cradle',[2]),('m_cross',[3]),('m_pins',[8])): go(a,mv,p)
for mv,p in (('m_stride',[0,-600,0,6]),('m_vault',[0,-600]),('m_shears',[0]),('m_shears',[1]),('m_shears',[2]),('m_ball',[]),('m_blaze',[0,-1300])): go(2,mv,p)
T.append(["R.act=3;R.hx=0;R.hy=760;R.hung(true);R.mo.snap();HX(60);return R.mode",None,'hang'])
for mv,p in (('m_stitch',[4]),('m_cradle',[2]),('m_pins',[8]),('m_blaze',[0,-900]),('m_fists',[4,0,-1900]),('m_engine',[3]),('m_swim',[4500,0,10]),('m_dolls',[5])): go(3,mv,p,1200)
json.dump(T,open('/tmp/w33/st553.json','w'))
