# crop.py IN.jpg OUT.jpg COLS x0 y0 x1 y1 (fractions of one picture) W : cut every picture of a fire.py sheet (400 wide, 402 apart) to a part of it, larger
import sys
from PIL import Image
im=Image.open(sys.argv[1]); C=int(sys.argv[3]); x0,y0,x1,y1=(float(v) for v in sys.argv[4:8]); W=int(sys.argv[8]); cw,ch=int(sys.argv[9]),int(sys.argv[10]); n=im.width//(cw+2); rows=im.height//(ch+2); F=[]
for r in range(rows):
    for c in range(n): F.append(im.crop((int(c*(cw+2)+x0*cw),int(r*(ch+2)+y0*ch),int(c*(cw+2)+x1*cw),int(r*(ch+2)+y1*ch))))
h=int(W*F[0].height/F[0].width); R=Image.new('RGB',(C*(W+3),-(-len(F)//C)*(h+3)))
for i,f in enumerate(F): R.paste(f.resize((W,h),Image.LANCZOS),((i%C)*(W+3),(i//C)*(h+3)))
R.save(sys.argv[2],quality=88)
