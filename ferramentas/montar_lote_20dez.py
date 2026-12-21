# Lote de 20/12/2026: Lili completa, Valentina (agarrão, defesa, derrota, vitória, súcubo com asas), agarrão da Bella.
import numpy as np, pickle, os, shutil
from PIL import Image
from folha import *
Q=pickle.load(open('Q.pkl','rb'))
S='/home/claude/arena-de-luta._/assets/sprites/'
# ---------- LILI: quadro passa de 96 para 128 de largura (efeitos do especial e do final)
L=S+'lili/'
# (os quadros antigos da Lili já foram alargados de 96 para 128 px, 16 px de cada lado, uma vez só)
tl={'sobe':['LA0'],'desce':['LA1'],'aereo_soco':['LA2','LA3','LA3'],'aereo2':['LA4','LA5','LA5'],
    'guard':['LD0'],'guardbaixa':['LD2'],'hurt':['LD4','LD5'],'hurtlow':['LD6'],'ko':['LD8','LD9','LD10'],'caido':['LD10'],
    'levanta':['LD12','LD13','LD15'],'fall':['LD8'],'tonto':['LD6','LD7'],'derrota':['LK9','LK4','LK8'],
    'vitoria':['LV0','LV1','LV4','LV8'],'prov1':['LP1','LP9'],'prov2':['LP0','LP8'],'prov3':['LP12','LP13'],
    'especial':['LS0','LS2','LS4','LS5'],'final':[f'LF{i}' for i in range(12)],
    'agarra':['LG0'],'aglevanta':['LG2'],'agsegura':['LG4'],'agbate':['LG6'],'agjoga':['LG10'],'agfim':['LG11']}
us=sorted({q for t in tl.values() for q in t})
QL=dict(zip(us,[tirar_soltos(q) for q in quantizar([Q[q] for q in us],cores=48)]))
# mapa normal -> gótica tirado dos pares que já existem; cor nova vai para a cor conhecida mais perto (efeitos e estrelas ficam iguais)
mapa={}
for n in ['idle','walk','punch','crouch','chute','chute_alto','voadora','rasteira','meialua']:
    a=np.array(Image.open(L+n+'.png').convert('RGBA')); g=np.array(Image.open(L+'gotica_'+n+'.png').convert('RGBA')); m=a[:,:,3]>0
    for c1,c2 in zip(map(tuple,a[m][:,:3]),map(tuple,g[m][:,:3])): mapa[c1]=c2
ks=np.array(list(mapa.keys()),float); vs=[mapa[tuple(k.astype(int))] for k in ks]
def gotica(t):
    g=t.copy(); m=g[:,:,3]>0; px=g[m][:,:3].astype(float); cache={}; out=[]
    for c in map(tuple,px.astype(int)):
        if c not in cache:
            d=np.sqrt(((ks-c)**2).sum(1)); j=int(d.argmin()); cache[c]=vs[j] if d[j]<45 else c
        out.append(list(cache[c])+[255])
    g[m]=np.array(out,np.uint8); return g
for nome,fr in tl.items():
    t=np.concatenate([QL[q] for q in fr],1); Image.fromarray(t).save(L+nome+'.png'); Image.fromarray(gotica(t)).save(L+'gotica_'+nome+'.png')
print('lili',len(tl),'tiras')
# ---------- VALENTINA
V=S+'valentina/'
tv={'guard':['VD0'],'guardbaixa':['VD4'],'hurt':['VD9'],'ko':['VK0','VK1'],'caido':['VK2'],'levanta':['VD13','VD15'],'tonto':['VD10','VD11'],
    'fall':['VK0'],'vitoria':['VV0','VV1','VV2','VV3'],'prov2':['VV8','VV9'],'prov3':['VV12','VV15'],'derrota':['VK4','VK8','VK11'],
    'agarra':['VG0'],'aglevanta':['VG5'],'agalto':['VG7'],'agjoga':['VG13'],'agfim':['VG15']}
ts={'jab':['SP0','SP1','SP2'],'giro':['SP8','SP9','SP10'],'direto':['SP4','SP5','SP6'],'uppercut':['SP12','SP13','SP13'],
    'chute':['SK0','SK1','SK2'],'chute2':['SK4','SK5','SK6'],'chute_alto':['SK8','SK9','SK9'],'rasteira':['SK10','SK11','SK11'],'chute_fim':['SK12','SK13','SK13']}
us=sorted({q for t in list(tv.values())+list(ts.values()) for q in t})
QV=dict(zip(us,[tirar_soltos(q) for q in quantizar([Q[q] for q in us],cores=48)]))
for nome,fr in tv.items(): salvar_tira([QV[q] for q in fr],V+nome+'.png')
for nome,fr in ts.items(): salvar_tira([QV[q] for q in fr],V+'s_'+nome+'.png')
for n in ['prov2','prov3']: shutil.copy(V+'s_prov.png',V+'s_'+n+'.png')
print('valentina',len(tv),'+',len(ts),'de súcubo')
# ---------- BELLA: agarrão novo (boneco cinza apagado)
B=S+'bella/'
tb={'agarra':['BG13'],'agabraca':['BG13'],'agombro':['BG5'],'agselfie':['BG6'],'agjoga':['BG8'],'agfim':['BG11']}
us=sorted({q for t in tb.values() for q in t})
QB=dict(zip(us,[tirar_soltos(q) for q in quantizar([Q[q] for q in us],cores=40)]))
for nome,fr in tb.items(): salvar_tira([QB[q] for q in fr],B+nome+'.png')
o=Image.new('RGBA',(128*6,64),(60,70,100,255))
for i,n in enumerate(tb): im=Image.open(B+n+'.png'); o.paste(im,(i*128,0),im)
o.resize((o.width*3,o.height*3),Image.NEAREST).save('bella_ag.png')
print('bella',len(tb))
