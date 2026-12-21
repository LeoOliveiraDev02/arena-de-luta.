import numpy as np, sys
from PIL import Image
from scipy import ndimage as nd
from folha import *
U='/mnt/user-data/uploads/'
F={'LA':'29c5dbfe','LD':'b3a30d7a','LK':'3cba05a0','LV':'c0a2bc0e','LP':'3f9a8b5c','LG':'6c36fc21','LS':'fc425f72','LF':'21d1eadf',
   'VG':'6fe8b443','VD':'da9ea925','VK':'c23caa10','VV':'9fa44463','SP':'2a30c088','SK':'6453e146','BG':'926fa708'}
def sem_rotulos(B, rows, cols, topo=None, baixo=None):
    H,W=B.shape[:2]; CH,CW=H//rows,W//cols
    al=B[:,:,3]>0; lab,n=nd.label(al,structure=np.ones((3,3))); sl=nd.find_objects(lab)
    for i,s in enumerate(sl):
        y0,y1=s[0].start,s[0].stop; r=y0//CH; ry0=r*CH
        if topo and y1<=ry0+topo: B[:,:,3][lab==i+1]=0
        if baixo and y0>=ry0+baixo and (y1-y0)<40: B[:,:,3][lab==i+1]=0
    return B
for k,f in F.items():
    A=abrir(U+f+'-image.jpg')
    B=tirar_preto(A,lim=30,grande=900)
    if k in ('VG','VD','VK','VV','SP','SK','BG'):
        H,W=A.shape[:2]
        for x in range(1,4):   # linhas da grade
            c=x*W//4; B[:,c-4:c+4,3]=0
            r=x*H//4; B[r-4:r+4,:,3]=0
        B=sem_rotulos(B,4,4,topo=36 if k!='BG' else None, baixo=352 if k=='BG' else None)
    B=limpar(B,250); np.save(k+'.npy',B)
    v=Image.new('RGBA',(B.shape[1],B.shape[0]),(0,150,200,255)); im=Image.fromarray(B); v.paste(im,(0,0),im)
    v.convert('RGB').resize((B.shape[1]//2,B.shape[0]//2)).save('prev_'+k+'.jpg')
    print(k,A.shape)
