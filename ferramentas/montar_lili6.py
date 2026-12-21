# Lili refeita com as 8 folhas 6x4 (6 quadros por movimento) da ficha em PDF.
import numpy as np, pickle, os, glob
from PIL import Image
from folha import *
from oponente import *
L='/home/claude/arena-de-luta._/assets/sprites/lili/'
FW,FH,AX,AY,ESC=128,60,64,58,302/48
C={k:quadros_grade(np.load(f'F{k}.npy'),6,4) for k in range(1,9)}
# boneco cinza do agarrão (folha 6): cor cinza sem saturação
px=pixels(C[6][0]); s=px.max(1)-px.min(1); Ho=hist(px[(s<28)&(px.max(1)>70)])
Hc=hist(np.concatenate([pixels(C[1][i]) for i in range(6)]))
Q={}
for k,cs in C.items():
    for i,c in enumerate(cs):
        if c[:,:,3].max()==0: continue
        if k==6: c=tirar_oponente(c,Ho,Hc)
        q=reduzir(c,ESC,*ancora_auto(c),FW,FH,AX,AY)
        if k==6: q=contornar(tirar_soltos(q),forca=0.3)
        Q[f'{k}_{i}']=q
pickle.dump(Q,open('QL.pkl','wb'))
r=lambda k,a,b:[f'{k}_{i}' for i in range(a,b)]
T={'idle':r(1,0,6),'walk':r(1,6,12),'walk_tras':r(1,12,18),'crouch':['1_18'],'guard':['1_19'],'guardbaixa':['1_20'],
   'sobe':['1_21'],'topo':['1_22'],'desce':['1_23'],
   'jab':r(2,0,6),'cruzado':r(2,6,12),'soco_baixo':r(2,12,18),'uppercut':r(2,18,24),
   'chute':r(3,0,6),'chute_alto':r(3,6,12),'rasteira':r(3,12,18),'giro':r(3,18,24),
   'aereo_soco':r(4,0,6),'voadora':r(4,6,12),'combo':r(4,12,18),'especial':r(4,18,24),
   'hurt':r(5,0,3),'hurtlow':r(5,3,6),'tonto':r(5,6,12),'ko':r(5,12,18),'caido':['5_17'],'levanta':r(5,18,24),'fall':['5_13'],
   'agarra':['6_2'],'aglevanta':['6_8'],'agsegura':['6_10'],'agbate':['6_14'],'agjoga':['6_21'],'agfim':['6_23'],
   'prov1':r(7,0,6),'prov2':r(7,6,12),'vitoria':r(7,12,18),'derrota':r(7,18,24),
   'final':r(8,0,24)}
us=sorted({q for t in T.values() for q in t})
QL=dict(zip(us,[tirar_soltos(q) for q in quantizar([Q[q] for q in us],cores=56)]))
mapa=pickle.load(open('mapa_gotico.pkl','rb')); ks=np.array(list(mapa.keys()),float); vs=[mapa[tuple(k.astype(int))] for k in ks]
def gotica(t):
    g=t.copy(); m=g[:,:,3]>0; cache={}; out=[]
    for c in map(tuple,g[m][:,:3].astype(int)):
        if c not in cache:
            d=np.sqrt(((ks-c)**2).sum(1)); j=int(d.argmin()); cache[c]=vs[j] if d[j]<45 else c
        out.append(list(cache[c])+[255])
    g[m]=np.array(out,np.uint8); return g
for f in glob.glob(L+'*.png'): os.remove(f)
for nome,fr in T.items():
    t=np.concatenate([QL[q] for q in fr],1); Image.fromarray(t).save(L+nome+'.png'); Image.fromarray(gotica(t)).save(L+'gotica_'+nome+'.png')
o=Image.new('RGBA',(FW*6,FH*6),(60,70,100,255))
for j,n in enumerate(['agarra','aglevanta','agsegura','agbate','agjoga','agfim']): im=Image.open(L+n+'.png'); o.paste(im,(j*FW,0),im)
o.crop((0,0,FW*6,FH)).resize((FW*12,FH*2),Image.NEAREST).save('ag.png')
a=np.array(Image.open(L+'idle.png'))[:,:FW,3]; ys,xs=np.where(a>0); top=ys.min(); cx=int(np.median(xs[ys<top+10]))
print(len(T),'tiras; rosto',[cx-10,int(top)+1])
