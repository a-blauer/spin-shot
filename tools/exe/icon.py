# the program's sign: a gnome looking out of the gold ring of the game's map
from PIL import Image, ImageFilter, ImageDraw, ImageChops
U='/home/claude/dmh-web/public/ui/gk/'; ring=Image.open(U+'tok_beh.webp').convert('RGBA'); g=Image.open(U+'p_gunner.webp').convert('RGBA'); g=g.crop(g.getbbox()); w,h=g.size
S=1500; RX,RY,RD=300,520,900; out=Image.new('RGBA',(S,S)); out.alpha_composite(ring.resize((RD,RD),Image.LANCZOS),(RX,RY)); cx,cy=RX+RD//2,RY+RD//2
k=2.62; b=g.crop((0,0,w,int(h*0.62))); b=b.resize((int(b.size[0]*k),int(b.size[1]*k)),Image.LANCZOS); nose=(int(150*k),int(196*k)); ox,oy=cx+8-nose[0],cy+18-nose[1]
m=Image.new('L',(S,S),0); d=ImageDraw.Draw(m); q=120; d.ellipse((RX+q,RY+q,RX+RD-q,RY+RD-q),fill=255); d.rectangle((0,0,S,cy-30),fill=255)
L=Image.new('RGBA',(S,S)); L.alpha_composite(b,(max(0,ox),max(0,oy)),(max(0,-ox),max(0,-oy))); L.putalpha(ImageChops.multiply(L.split()[3],m))
sh=Image.new('RGBA',(S,S),(30,12,6,0)); sh.putalpha(L.split()[3].filter(ImageFilter.GaussianBlur(16)).point(lambda v:int(v*0.5))); T0=Image.new('RGBA',(S,S)); T0.alpha_composite(sh,(10,16)); T0.putalpha(ImageChops.multiply(T0.split()[3],out.split()[3])); out.alpha_composite(T0); out.alpha_composite(L)
out=out.crop(out.getbbox()); q=max(out.size); I=Image.new('RGBA',(q,q)); I.alpha_composite(out,((q-out.size[0])//2,(q-out.size[1])//2)); print(I.size); I=I.resize((1024,1024),Image.LANCZOS); I.resize((512,512),Image.LANCZOS).save('/home/claude/exe/app/icon.png')
fr=[I.resize((n,n),Image.LANCZOS).filter(ImageFilter.UnsharpMask(0.8,70 if n<64 else 0,0)) for n in (256,128,64,48,32,24,16)]
fr[0].save('/home/claude/exe/icon.ico',format='ICO',append_images=fr[1:],sizes=[f.size for f in fr])
T=Image.new('RGB',(900,300),(60,64,72)); x=10
for f in fr: T.paste(f,(x,20),f); x+=f.size[0]+14
T.save('/tmp/w40/icon.png')
