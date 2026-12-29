(()=>{const P=WebGL2RenderingContext.prototype,ids=new WeakMap();let nc=0;window.__pl=[];window.__pln=0;
const cid=(gl)=>{if(!ids.has(gl))ids.set(gl,nc++);return ids.get(gl);};
const lp=P.linkProgram,dp=P.deleteProgram;let n=0;
const hash=(s)=>{let h=5381;for(let i=0;i<s.length;i++)h=((h*33)^s.charCodeAt(i))>>>0;return h.toString(36);};
Error.stackTraceLimit=40;
P.linkProgram=function(p){try{const S=this.getAttachedShaders(p)||[],src=S.map(x=>this.getShaderSource(x)||'');p.__r={i:n++,c:cid(this),h:src.map(hash).join('/'),len:src.map(x=>x.length),f:(src[1]||'').slice(-260),st:new Error().stack.split('\n').slice(2).map(l=>(l.match(/at (?:new )?([\w.$<>]+)/)||[])[1]||'?').filter(x=>!/^(acquire|get|init|set|Module|Object|WebGL|eval|_|new)$/.test(x)).slice(0,14).join('<'),cv:this.canvas&&(this.canvas.id||this.canvas.className||this.canvas.width+'x'+this.canvas.height),t:window.__what||''};__pl.push(p.__r);}catch(e){__pl.push({i:n++,c:-1,h:'?',st:String(e)});}return lp.call(this,p);};
P.deleteProgram=function(p){if(p&&p.__r)p.__r.gone=true;return dp.call(this,p);};
})();
