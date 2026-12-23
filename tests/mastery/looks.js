const Q=window.__film;const base={hat:'gnome',outfit:'drifter',back:'none',shoulder:'none',waist:'belt',gloves:'bare',boots:'work',neck:'none',face:'none',beard:'round',haircol:'snow',legs:'denim',hattip:'none'};
const L=Q.L.map(q=>({label:q.label,look:Object.assign({},base,q.look),yaw:q.yaw,view:q.view||Q.view,lit:1,bg:'#8a6a48',t:q.t||0}));
return __lookSheet(L,Q.cols||6,Q.cw||330,Q.ch||440).replace('data:image/jpeg','data:image/jpeg');
