import cv2,sys,numpy as np
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); I=[]
for p in sys.argv[4:]:
    a=cv2.imread(p); h=round(a.shape[0]*w/a.shape[1]) if not I else I[0].shape[0]; I.append(cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA))
while len(I)%c: I.append(np.zeros_like(I[-1]))
cv2.imwrite(o,np.vstack([np.hstack(I[k:k+c]) for k in range(0,len(I),c)]),[1,88])
