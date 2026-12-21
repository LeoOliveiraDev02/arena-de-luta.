import numpy as np, pickle
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from folha import *
from oponente import *
CFG={'L':dict(FW=128,FH=60,AX=64,AY=58,ESC=297/48),'V':dict(FW=144,FH=72,AX=72,AY=68,ESC=376/46),'B':dict(FW=128,FH=64,AX=64,AY=60,ESC=333/47)}
def apagar_val(i,cel):
    H,W=cel.shape[:2]; y,x=np.mgrid[0:H,0:W]
    rgb=cel[:,:,:3].astype(int); escuro=rgb.max(2)<90
    regras={0:((x>=258)&(y>=172))|(x>=303)|((x>=258)&(y<132))|((x>=262)&escuro&(y<172)),
            5:(y<47)|((x>=268)&(y<240)),
            7:(y<52)|((x>=290)&(y<250))|((x>=250)&(y<60)),
            13:((x>=238)&(y<300))|((x>=160)&(y<118))|((x>=205)&(y>=150)&(y<300)),
            15:((x>=245)&(y>=290))|((x>=95)&(x<=170)&(y>=335))}
    if i not in regras: return None
    c=cel.copy(); c[:,:,3]=np.where(regras[i],0,c[:,:,3])
    al=c[:,:,3]>128; lab,n=nd.label(al,structure=np.ones((3,3))); t=nd.sum(al,lab,range(1,n+1)); mx=t.max()
    c[:,:,3]=np.where(np.isin(lab,[j+1 for j,v in enumerate(t) if v>=mx*0.05]),c[:,:,3],0); return c
def cels(k):
    B=np.load(k+'.npy'); cs=quadros_grade(B,4,4)
    if k in ('LG','BG'):
        cs=list(np.load('cg_'+k+'.npy',allow_pickle=True))
    if k=='VG': cs=[apagar_val(i,c) for i,c in enumerate(cs)]
    return cs
Q={}
for k in ['LA','LD','LK','LV','LP','LG','LS','LF','VG','VD','VK','VV','SP','SK','BG']:
    cf=CFG[k[0] if k[0] in 'LB' else 'V']
    for i,c in enumerate(cels(k)):
        if c is None or c[:,:,3].max()==0: continue
        q=reduzir(c,cf['ESC'],*ancora_auto(c),cf['FW'],cf['FH'],cf['AX'],cf['AY'])
        if k in ('LG','VG','BG'): q=contornar(tirar_soltos(q),forca=0.3)
        Q[f'{k}{i}']=q
pickle.dump(Q,open('Q.pkl','wb'))
for g in ['L','V','S','B']:
    ks=sorted([k for k in Q if k[0]==g],key=lambda s:(s[:2],int(s[2:])))
    cf=CFG[g if g in 'LB' else 'V']; FW,FH=cf['FW'],cf['FH']
    cols=16; rows=(len(ks)+cols-1)//cols
    o=Image.new('RGB',(cols*FW,rows*(FH+10)),(60,70,100)); d=ImageDraw.Draw(o)
    for j,kk in enumerate(ks):
        im=Image.fromarray(Q[kk]); x,y=(j%cols)*FW,(j//cols)*(FH+10); o.paste(im,(x,y+10),im); d.text((x+2,y),kk,fill=(255,255,0))
    o.resize((o.width*2,o.height*2),Image.NEAREST).save('idx_'+g+'.png'); print(g,len(ks))
