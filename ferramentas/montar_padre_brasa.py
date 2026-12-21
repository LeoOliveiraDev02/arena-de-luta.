# Padre Ernesto / Fray Trovão e Tenente Brasa a partir das fichas em PDF do Leonardo (folhas 4x4, fundo preto).
import numpy as np, pickle, os
from PIL import Image
from folha import *
Q=pickle.load(open('Q.pkl','rb'))
S='/home/claude/arena-de-luta._/assets/sprites/'
def respira(q):   # tronco desce 1 px (para quem só tem 1 quadro parado)
    al=q[:,:,3]>0; ys=np.where(al.any(1))[0]; corte=ys.min()+int((ys.max()-ys.min())*0.55)
    o=q.copy(); o[1:corte+1]=q[0:corte]; o[0]=0; return o
def dourar(t):    # máscara azul -> dourada (2ª chance do Padre)
    t=t.copy(); r,g,b=[t[:,:,i].astype(int) for i in range(3)]
    m=(t[:,:,3]>0)&(b>=118)&(b>r+45)&((r-g)<14)
    k=np.clip((b-100)/100,0,1)
    gold=np.stack([150+105*k,105+115*k,15+65*k],-1).astype(np.uint8)
    t[:,:,:3]=np.where(m[...,None],gold,t[:,:,:3]); return t
def gravar(pasta,tiras,extra_q={},cores=48,pre=''):
    os.makedirs(S+pasta,exist_ok=True)
    us=sorted({q for t in tiras.values() for q in t if q not in extra_q})
    QQ=dict(zip(us,[tirar_soltos(q) for q in quantizar([Q[q] for q in us],cores=cores)]))
    QQ.update(extra_q); out={}
    for nome,fr in tiras.items():
        t=np.concatenate([QQ[q] for q in fr],1); Image.fromarray(t).save(S+pasta+'/'+pre+nome+'.png'); out[nome]=t
    return out,QQ
# ---------------- PADRE
tp={'idle':['P1_4','P1_5','P1_6','P1_7'],'walk':['P1_8','P1_9','P1_10','P1_11'],'sobe':['P3_12'],'desce':['P2_15'],'crouch':['P1_12'],
    'guard':['P1_13'],'guardbaixa':['P1_14'],'hurt':['P4_8'],'ko':['P4_10','P4_11'],'caido':['P4_11'],'levanta':['P4_12','P1_13'],
    'tonto':['P4_9','P4_12'],'fall':['P4_10'],'derrota':['P4_13','P4_15'],'prov1':['P4_0','P4_1'],'prov2':['P4_2','P4_3'],
    'vitoria':['P4_4','P4_5','P4_6','P4_7'],'reza':['P7_4','P7_5','P7_6','P7_7'],
    'jab':['P2_1','P2_2','P2_2'],'soco2':['P2_4','P2_5','P2_5'],'gancho':['P2_4','P2_6','P2_6'],'soco_baixo':['P2_8','P2_9','P2_9'],
    'uppercut':['P2_11','P2_10','P2_10'],'aereo_soco':['P2_12','P2_13','P2_14'],
    'chute':['P3_0','P3_1','P3_2'],'chute2':['P3_0','P3_4','P3_4'],'chute_alto':['P3_0','P3_5','P3_5'],'giro':['P3_0','P3_6','P3_6'],
    'rasteira':['P3_9','P3_10','P3_11'],'voadora':['P3_12','P3_14','P3_14'],'aereo':['P3_12','P3_15','P3_15'],
    'bencao':['P6_3','P6_4','P6_6','P6_8'],
    'final':['P8_1','P8_3','P8_4','P8_5','P8_6','P8_7','P8_8','P8_9','P8_11','P8_12','P8_14','P8_15'],
    'agarra':['P5_1'],'agpuxa':['P5_3'],'agcruz':['P5_6'],'agdesce':['P5_9'],'agjoga':['P5_10'],'agfim':['P5_12']}
out,QQ=gravar('padre',tp)
# 2ª chance: máscara dourada em tudo; parado e vitória com os quadros dourados da folha 9
for nome,t in out.items(): Image.fromarray(dourar(t)).save(S+'padre/d_'+nome+'.png')
td={'idle':['P9_4','P9_5','P9_6','P9_7'],'vitoria':['P9_13','P9_14','P9_15','P9_13'],'jab':['P2_1','P9_8','P9_8'],'chute':['P3_0','P9_9','P9_9'],'voadora':['P3_12','P9_10','P9_10']}
o2,_=gravar('padre',td,cores=40,pre='d_')
for nome,t in o2.items(): Image.fromarray(dourar(t)).save(S+'padre/d_'+nome+'.png')
print('padre',len(tp))
# ---------------- BRASA
idle=tirar_soltos(Q['T1_4'])
tb={'idle':['I0','I0','I1','I1'],'walk':['T1_5','T1_6'],'corre':['T1_7'],'sobe':['T1_8'],'desce':['T1_8'],'crouch':['T1_9'],
    'guard':['T1_10'],'guardbaixa':['T1_9'],'hurt':['T5_8'],'ko':['T5_10','T5_11'],'caido':['T5_11'],'levanta':['T5_12','T1_10'],
    'tonto':['T5_9','T5_9'],'fall':['T5_10'],'derrota':['T5_13','T5_15'],'prov1':['T5_0','T5_1'],'prov2':['T5_2','T5_3'],
    'vitoria':['T5_4','T5_5','T5_6','T5_7'],
    'jab':['T2_0','T2_1','T2_2'],'soco2':['T2_4','T2_5','T2_5'],'ombrada':['T4_4','T4_5','T4_6'],'soco_baixo':['T2_8','T2_9','T2_9'],
    'machado_cima':['T4_8','T4_9','T4_9'],'aereo_soco':['T2_12','T2_13','T2_14'],
    'chute':['T3_0','T3_1','T3_2'],'chute2':['T3_0','T3_4','T3_4'],'chute_alto':['T3_0','T3_5','T3_5'],
    'rasteira':['T3_9','T3_10','T3_10'],'voadora':['T3_12','T3_14','T3_14'],'aereo':['T3_12','T3_15','T3_15'],
    'tornado':['T8_4','T8_5','T8_6','T8_7'],'jato':['T7_0','T7_1','T7_2','T7_3'],
    'final':[f'T10_{i}' for i in range(12)],
    'agarra':['T6_1'],'agombro':['T6_4'],'aggira':['T6_5'],'aggira2':['T6_6'],'agjoga':['T6_7'],'agfim':['T5_1']}
us=sorted({q for t in tb.values() for q in t if q[0]=='T'})
qs=quantizar([Q[q] for q in us]+[idle,respira(idle)],cores=48)
QQ=dict(zip(us+['I0','I1'],[tirar_soltos(q) for q in qs]))
os.makedirs(S+'brasa',exist_ok=True)
for nome,fr in tb.items(): salvar_tira([QQ[q] for q in fr],S+'brasa/'+nome+'.png')
print('brasa',len(tb))
# rosto: quadrado de 20 px no alto da cabeça do quadro parado
for p,FW in [('padre',160),('brasa',176)]:
    a=np.array(Image.open(S+p+'/idle.png'))[:,:FW,3]; ys,xs=np.where(a>0); top=ys.min()
    cx=int(np.median(xs[ys<top+10])); print(p,'rosto',[cx-10,top+1])
