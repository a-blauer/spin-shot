import json
S=["~VM(false);NOE();S(60);await new Promise(r=>setTimeout(r,1500));g.hud.drawHelp=()=>{};g.hud.drawBanners=()=>{};window.CL=()=>{};R.begin&&(!R.begun)&&R.begin();return [R.ph,!!R.rig]"]
def st(js,cam,ts):
    S.append("~"+js+";return 1"); t=0
    for x in ts:
        n=max(1,round((x-t)*60)); t=x; S.append(f"{cam};S({n-1});{cam};S(1);VM(false)")
st("1","L(1300,1700,95,0,3300,700)",[2.0,2.25,2.5,2.75,3.0,3.25])
RS="R.stop();R.run=()=>{};R.ph=1;R.t=9;R.B.x=0;R.B.y=1700;R.B.a=Math.PI;R.feet.forEach((F,i)=>{[F.x,F.y]=R.home(i);F.a=R.B.a;F.z=F.p=0});S(40)"
st(RS+";R.begin1('m_charge',0,[3.1416,0,-1700,1])","L(1700,300,95,0,300,500)",[1.2,1.34,1.48,1.62,1.76,1.9])
json.dump(S,open('/tmp/w19/kbf.json','w')); print(len(S))
