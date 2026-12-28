# rsheet.py DIR OUT.jpg GUN GUN ... : the first two rows (12 pictures) of several reload films under each other
import sys
from PIL import Image
D,O,*F=sys.argv[1:]; ims=[Image.open(f'{D}/{f}.jpg') for f in F]; w=ims[0].width; h=ims[0].height*2//3
R=Image.new('RGB',(w,h*len(F))); [R.paste(im.crop((0,0,w,h)),(0,i*h)) for i,im in enumerate(ims)]; R.save(O,quality=86)
