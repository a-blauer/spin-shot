await awake(); await act(2); const cam=()=>{const d=F.mv[0]&&F.mv[0].d;const x=d?d.x:0,y=d?d.y:0;return [x-900,y-1100,230,x,y,170];};
await go('m_spider',[900,900,-2.4,3],[0.5,0.7,0.85,1.0,1.3,1.5,1.9,2.2,2.5,2.8,3.0,3.3],[0,-500],cam);
return 1;
