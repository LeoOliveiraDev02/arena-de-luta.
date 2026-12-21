import numpy as np, cv2
from scipy import ndimage as nd
from folha import *
BIN=8
def hist(px):
    q=(px//BIN).astype(int); n=256//BIN; i=q[:,0]*n*n+q[:,1]*n+q[:,2]
    h=np.bincount(i,minlength=n**3).astype(float); h=nd.gaussian_filter(h.reshape(n,n,n),0.8).ravel(); return h/h.sum()
def idx(rgb):
    q=(rgb//BIN).astype(int); n=256//BIN; return q[...,0]*n*n+q[...,1]*n+q[...,2]
def pixels(cel): return cel[cel[:,:,3]>128][:,:3]
def tirar_oponente(cel, Ho, Hc, razao=3.0, min_peca=120, preencher=True):
    al=cel[:,:,3]>128
    p=idx(cel[:,:,:3]); m=al&(Ho[p]>razao*Hc[p]+1e-7)
    m=nd.binary_opening(m,iterations=1); m=nd.binary_closing(m,iterations=2)&al
    lab,n=nd.label(m)
    if n:
        t=nd.sum(m,lab,range(1,n+1)); m=np.isin(lab,[i+1 for i,v in enumerate(t) if v>=min_peca])
    m=nd.binary_dilation(m,iterations=2)&al
    out=cel.copy(); out[:,:,3]=np.where(m,0,out[:,:,3])
    # fica a maior peça (o lutador)
    al2=out[:,:,3]>128; lab,n=nd.label(al2,structure=np.ones((3,3)))
    if n:
        t=nd.sum(al2,lab,range(1,n+1)); mx=t.max(); keep=[i+1 for i,v in enumerate(t) if v>=mx*0.06]
        out[:,:,3]=np.where(np.isin(lab,keep),out[:,:,3],0)
    if preencher:   # buracos fechados dentro do corpo: pinta com as cores em volta
        al2=out[:,:,3]>128; cheio=nd.binary_fill_holes(al2); bur=(cheio&~al2)
        lab,n=nd.label(bur)
        if n:
            t=nd.sum(bur,lab,range(1,n+1)); bur=np.isin(lab,[i+1 for i,v in enumerate(t) if v<6000])
            rgb=cv2.inpaint(np.ascontiguousarray(out[:,:,:3]),bur.astype(np.uint8)*255,5,cv2.INPAINT_TELEA)
            out[:,:,:3]=np.where(bur[...,None],rgb,out[:,:,:3]); out[:,:,3]=np.where(bur,255,out[:,:,3])
    return out
