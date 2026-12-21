# DLC Lili HD: sprites em resolução dobrada (res 2). Folhas 6x4 da Lili + parado e chute forte de 12 quadros + faísca de 12 quadros.
import numpy as np, pickle, os, glob
from PIL import Image
import cv2
from folha import *
from oponente import *
D='/home/claude/arena-de-luta._/assets/sprites/lili_hd/'; os.makedirs(D,exist_ok=True)
FW,FH,AX,AY=320,156,160,148   # pixels do sprite (metade disso na tela lógica)
ALT=124
F={k:quadros_grade(np.load(f'/home/claude/lote50/F{k}.npy'),6,4) for k in range(1,9)}
px=pixels(F[6][0]); s=px.max(1)-px.min(1); Ho=hist(px[(s<28)&(px.max(1)>70)]); Hc=hist(np.concatenate([pixels(F[1][i]) for i in range(6)]))
Q={}
for k,cs in F.items():
    for i,c in enumerate(cs):
        if c[:,:,3].max()==0: continue
        if k==6: c=tirar_oponente(c,Ho,Hc)
        q=reduzir(c,302/ALT,*ancora_auto(c),FW,FH,AX,AY)
        if k==6: q=contornar(tirar_soltos(q),forca=0.3)
        Q[f'{k}_{i}']=q
for j,(nm,alt) in enumerate([('K0',381),('K1',392)]):
    for i,c in enumerate(quadros_grade(np.load(nm+'.npy'),6,2)):
        Q[f'{nm}_{i}']=reduzir(c,alt/ALT,*ancora_auto(c),FW,FH,AX,AY)
r=lambda k,a,b:[f'{k}_{i}' for i in range(a,b)]
T={'idle':r('K0',0,12),'walk':r(1,6,12),'crouch':['1_18'],'guard':['1_19'],'guardbaixa':['1_20'],'sobe':['1_21'],'desce':['1_23'],
   'jab':r(2,0,6),'cruzado':r(2,6,12),'soco_baixo':r(2,12,18),'uppercut':r(2,18,24),
   'chute':r(3,0,6),'chute_forte':r('K1',0,11)+['K0_0'],'rasteira':r(3,12,18),'giro':r(3,18,24),
   'aereo_soco':r(4,0,6),'voadora':r(4,6,12),'combo':r(4,12,18),'especial':r(4,18,24),
   'hurt':r(5,0,3),'hurtlow':r(5,3,6),'tonto':r(5,6,12),'ko':r(5,12,18),'caido':['5_17'],'levanta':r(5,18,24),'fall':['5_13'],
   'agarra':['6_2'],'aglevanta':['6_8'],'agsegura':['6_10'],'agbate':['6_14'],'agjoga':['6_21'],'agfim':['6_23'],
   'prov1':r(7,0,6),'prov2':r(7,6,12),'vitoria':r(7,12,18),'derrota':r(7,18,24),'final':r(8,0,24)}
us=sorted({q for t in T.values() for q in t})
QL=dict(zip(us,[tirar_soltos(q) for q in quantizar([Q[q] for q in us],cores=64)]))
mapa=pickle.load(open('/home/claude/lote50/mapa_gotico.pkl','rb')); ks=np.array(list(mapa.keys()),float); vs=[mapa[tuple(k.astype(int))] for k in ks]
def gotica(t):
    g=t.copy(); m=g[:,:,3]>0; cache={}; out=[]
    for c in map(tuple,g[m][:,:3].astype(int)):
        if c not in cache:
            d=np.sqrt(((ks-c)**2).sum(1)); j=int(d.argmin()); cache[c]=vs[j] if d[j]<45 else c
        out.append(list(cache[c])+[255])
    g[m]=np.array(out,np.uint8); return g
for f in glob.glob(D+'*.png'): os.remove(f)
for nome,fr in T.items():
    t=np.concatenate([QL[q] for q in fr],1); Image.fromarray(t).save(D+nome+'.png'); Image.fromarray(gotica(t)).save(D+'gotica_'+nome+'.png')
# faísca HD: 12 quadros de 96x96 (48x48 na tela)
N=96; fs=[]
for c in quadros_grade(np.load('K2.npy'),6,2):
    H,W=c.shape[:2]; q=reduzir(c,456/N,W/2,H/2+N*456/N/2,N,N,N//2,N//2+N//2) if False else None
    p=c.astype(np.float32); p[:,:,:3]*=p[:,:,3:4]/255
    s=cv2.resize(p,(N,N),interpolation=cv2.INTER_AREA); a=s[:,:,3:4]
    rgb=np.where(a>0,s[:,:,:3]*255/np.maximum(a,1),0); fs.append(np.concatenate([np.clip(rgb,0,255),np.clip(a*1.4,0,255)],2).astype(np.uint8))
Image.fromarray(np.concatenate(fs,1)).save('/home/claude/arena-de-luta._/assets/sprites/faisca_hd.png')
a=np.array(Image.open(D+'idle.png'))[:,:FW,3]; ys,xs=np.where(a>0); top=ys.min(); cx=int(np.median(xs[ys<top+20]))
print(len(T),'tiras; rosto',[cx-20,int(top)+2], 'altura',ys.max()-top+1)
