import numpy as np, sys
from PIL import Image
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from folha import *
U='/mnt/user-data/uploads/'
arqs={'A':'d2a5f212-image.jpg','G':'0accf64e-image.jpg','F':'75e0b6d9-image.jpg','S':'6b3d9a11-image.jpg','E':'8e1f9d3a-image.jpg'}
for k,f in [(k,arqs[k]) for k in sys.argv[1:]]:
    A=abrir(U+f); B=tirar_branco(A)
    if k=='G':  # tira o boneco-sombra roxo do adversário
        rgb=B[:,:,:3].astype(int); r,g,b=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2]
        roxo=(r-g>=6)&(b-g>=17)&((r+g+b)<420)
        from scipy import ndimage as nd
        roxo=nd.binary_opening(roxo,iterations=1); roxo=nd.binary_dilation(roxo,iterations=2)&((r-g>=3)&(b-g>=10)|roxo)
        B[:,:,3]=np.where(roxo,0,B[:,:,3])
    if k=='G':
        B[1235:,:,3]=0; mn=B[:,:,:3].min(2).astype(int); sat=B[:,:,:3].max(2).astype(int)-mn
        B[955:,:,3]=np.where((mn[955:]>140)&(sat[955:]<50),0,B[955:,:,3])
    if k=='F': B[1140:,:,3]=0
    # áreas de fundo presas dentro de anéis e entre braço e frigideira: branco liso e grande
    A3=B[:,:,:3].astype(int); mn=A3.min(2); sat=A3.max(2)-mn
    from scipy import ndimage as nd
    est=(mn>=244)&(sat<12)&(B[:,:,3]>0); lab,n=nd.label(est); tam=nd.sum(est,lab,range(1,n+1))
    lim=700 if k=='E' else 2500
    B[:,:,3]=np.where(np.isin(lab,[i+1 for i,t in enumerate(tam) if t>lim]),0,B[:,:,3])
    if k=='S': B[1000:,:,3]=np.where((mn[1000:]>140)&(sat[1000:]<50),0,B[1000:,:,3])
    B=limpar(B,200)
    np.save(k+'.npy',B)
    v=Image.new('RGBA',(B.shape[1],B.shape[0]),(255,0,255,255)); im=Image.fromarray(B); v.paste(im,(0,0),im)
    v.convert('RGB').resize((B.shape[1]//2,B.shape[0]//2)).save('prev_'+k+'.jpg',quality=85)
    print(k,B.shape)
