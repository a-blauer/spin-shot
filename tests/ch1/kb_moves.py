import json
S=["~VM(false);NOE();S(60);await new Promise(r=>setTimeout(r,1500));g.hud.drawHelp=()=>{};g.hud.drawBanners=()=>{};window.CL=()=>{};R.begin&&(!R.begun)&&R.begin();return [R.ph,!!R.rig]"]
def st(js,cam,ts):
    S.append("~"+js+";return 1"); t=0
    for x in ts:
        n=max(1,round((x-t)*60)); t=x; S.append(f"{cam};S({n-1});{cam};S(1);VM(false)")
# the way in
st("1","L(900,600,95,0,3000,900)",[2.2,3.6])
RS="R.stop();R.run=()=>{};R.ph=1;R.t=9;R.B.x=0;R.B.y=0;R.B.a=Math.PI;R.feet.forEach((F,i)=>{[F.x,F.y]=R.home(i);F.a=R.B.a;F.z=F.p=0});S(40)"
st(RS+";R.begin1('m_throw',0,[1,0,-1900,500,-2300])","L(900,-1500,95,0,-200,900)",[0.55,1.0,2.0])
st(RS+";R.begin1('m_bite',0,[0,-700])","L(900,-1200,95,0,-300,600)",[0.8,1.0])
st(RS+";R.begin1('m_charge',0,[3.1416,0,-1700,1])","L(1300,-700,95,0,-900,500)",[1.0,1.4])
st(RS+";R.begin1('m_spew',0,[3.1416,1])","L(1500,-1100,95,0,-700,300)",[1.6])
st(RS+";R.arm_();S(30);R.begin1('m_club',0,[3.1416])","L(1300,-900,95,0,-600,700)",[0.9,1.35])
st(RS+";R.begin1('m_whirl',0,[1])","L(1500,-1700,95,0,0,600)",[1.3,2.0])
st("R.stop();R.go(6)","L(900,-1500,95,0,0,500)",[1.0,2.6,4.6,6.5])
json.dump(S,open('/tmp/w18/kbf.json','w')); print(len(S))
