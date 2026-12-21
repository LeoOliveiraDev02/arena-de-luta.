# 8 lutadores (Dino, MC, Jaguar, Dita, Otávio, K-1NA, Muralha, Durango) com 9 folhas 6x4 cada, do PDF único.
import numpy as np, os, glob, sys
from PIL import Image
from folha import *
from oponente import *
S='/home/claude/arena-de-luta._/assets/sprites/'
IDS=['dino','mc','jaguar','dita','otavio','k1na','muralha','durango']
ALT={'dino':54,'mc':51,'jaguar':54,'dita':43,'otavio':51,'k1na':52,'muralha':56,'durango':52}
FW,FH,AX,AY=176,96,88,92
def r(k,a,b): return [f'{k}_{i}' for i in range(a,b)]
T={'idle':r(1,0,6),'walk':r(1,6,12),'walk_tras':r(1,12,18),'crouch':['1_18'],'guard':['1_19'],'guardbaixa':['1_20'],'sobe':['1_21'],'desce':['1_23'],
   'jab':r(2,0,6),'cruzado':r(2,6,12),'soco_baixo':r(2,12,18),'uppercut':r(2,18,24),
   'chute':r(3,0,6),'chute_alto':r(3,6,12),'rasteira':r(3,12,18),'giro':r(3,18,24),
   'aereo_soco':r(4,0,6),'voadora':r(4,6,12),'combo':r(4,12,18),'especial':r(4,18,24),
   'hurt':r(5,0,3),'hurtlow':r(5,3,6),'tonto':r(5,6,12),'ko':r(5,12,18),'caido':['5_17'],'levanta':r(5,18,24),'fall':['5_13'],
   'agarra':['6_2'],'aglevanta':['6_8'],'agsegura':['6_10'],'agbate':['6_14'],'agjoga':['6_21'],'agfim':['6_23'],
   'prov1':r(7,0,6),'prov2':r(7,6,12),'vitoria':r(7,12,18),'derrota':r(7,18,24),'final':r(8,0,24),'especial2':r(9,0,24)[::2]}
alvo=sys.argv[1:] or IDS
for id in alvo:
    j=IDS.index(id); C={}
    for k in range(1,10):
        A=abrir(f'pdf/X-{j*9+k-1:03d}.png'); B=limpar(tirar_preto(A,lim=30,grande=500),60); C[k]=quadros_grade(B,6,4)
    c0=C[1][0]; ys=np.where(c0[:,:,3]>128)[0]; esc=(ys.max()-ys.min()+1)/ALT[id]
    px=pixels(C[6][1]); s=px.max(1)-px.min(1); Ho=hist(px[(s<14)&(px.max(1)>120)&(px.max(1)<225)])
    Hc=hist(np.concatenate([pixels(C[k][i]) for k in (1,2,3,5) for i in range(0,24,2)]))
    RZ={'jaguar':12.0,'k1na':12.0,'otavio':8.0,'dita':8.0}.get(id,4.0)
    Q={}
    for k,cs in C.items():
        for i,c in enumerate(cs):
            if c[:,:,3].max()==0: continue
            if k==6 and id=='k1na':   # camisa branca = cor do boneco: fica só a maior peça (quadros em que o boneco está separado)
                al=c[:,:,3]>128; from scipy import ndimage as nd; lab,n=nd.label(al,structure=np.ones((3,3)))
                if n: tt=nd.sum(al,lab,range(1,n+1)); c=c.copy(); c[:,:,3]=np.where(lab==int(np.argmax(tt))+1,c[:,:,3],0)
            elif k==6: c=tirar_oponente(c,Ho,Hc,razao=RZ)
            q=reduzir(c,esc,*ancora_auto(c),FW,FH,AX,AY)
            if k==6: q=contornar(tirar_soltos(q),forca=0.3)
            Q[f'{k}_{i}']=q
    TT=dict(T)
    if id=='k1na': TT.update({'agarra':['2_2'],'aglevanta':['2_8'],'agsegura':['2_9'],'agbate':['4_15'],'agjoga':['6_22'],'agfim':['6_23']})
    us=sorted({q for t in TT.values() for q in t if q in Q})
    QQ=dict(zip(us,[tirar_soltos(q) for q in quantizar([Q[q] for q in us],cores=56)]))
    D=S+id+'/'; os.makedirs(D,exist_ok=True)
    for f in glob.glob(D+'*.png'): os.remove(f)
    for nome,fr in TT.items():
        fr=[q if q in QQ else fr[0] for q in fr]; salvar_tira([QQ[q] for q in fr],D+nome+'.png')
    a=np.array(Image.open(D+'idle.png'))[:,:FW,3]; yy,xx=np.where(a>0); top=yy.min(); cx=int(np.median(xx[yy<top+10]))
    o=Image.new('RGBA',(FW*6,FH),(60,70,100,255))
    for n,nm in enumerate(['idle','agarra','aglevanta','agsegura','agbate','agjoga']): im=Image.open(D+nm+'.png').crop((0,0,FW,FH)); o.paste(im,(n*FW,0),im)
    o.save(f'ag_{id}.png')
    print(id,'esc %.2f'%esc,'rosto',[cx-10,int(top)+3],flush=True)
