const Q=window.__film;const M=Object.entries(__COS()).flatMap(([s,L])=>L.filter(I=>I.ml).map(I=>s+':'+I.id));
const box=document.createElement('div');box.innerHTML=M.map(k=>'<img class="lth" data-k="'+k+'">').join('');document.body.appendChild(box);__cosT(box);
for(let i=0;i<200;i++){await new Promise(r=>setTimeout(r,150));if([...box.querySelectorAll('img')].every(e=>e.src))break;}
const I=[...box.querySelectorAll('img')];const C=8,cw=230,ch=230;const o=document.createElement('canvas');o.width=C*cw;o.height=Math.ceil(I.length/C)*ch;const x=o.getContext('2d');x.fillStyle='#eabf74';x.fillRect(0,0,o.width,o.height);
for(let i=0;i<I.length;i++){try{await I[i].decode();}catch(e){}const X=(i%C)*cw,Y=Math.floor(i/C)*ch,w=I[i].naturalWidth,h=I[i].naturalHeight,k=Math.min(cw/w,ch/h);if(w)x.drawImage(I[i],X+(cw-w*k)/2,Y+(ch-h*k)/2,w*k,h*k);x.fillStyle='#201008';x.font='bold 14px sans-serif';x.fillText(M[i],X+4,Y+15);}
return o.toDataURL('image/jpeg',.9);
