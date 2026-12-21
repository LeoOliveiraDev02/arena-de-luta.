# Polimento por código dos sprites feitos com IA:
# 1) alinha os pés nos ciclos (parado, tonto) pelo quadro 1;
# 2) segura a cor dos pixels que só "fervem" (mudança pequena de cor entre quadros seguidos, sem movimento);
# 3) tira pontinhos soltos.
import numpy as np, glob, os, sys, json
from PIL import Image
from folha import tirar_soltos
S='/home/claude/arena-de-luta._/assets/sprites/'
import sys
FW_TODOS={'faisca':176,'vlad':176,'mare':176,'lua':176,'lili':128,'lili_hd':320,'dino':176,'mc':176,'jaguar':176,'dita':176,'otavio':176,'k1na':176,'muralha':176,'durango':176,
    'padre':160,'brasa':176,'bella':128,'valentina':144,'zorg':144,'barto':128,'bongo':128}
CICLOS=('idle','tonto','guard','guardbaixa')
LIM=38  # diferença de cor considerada "fervura" (não é movimento)
def quadros(a,fw): return [a[:,i*fw:(i+1)*fw].copy() for i in range(a.shape[1]//fw)]
def tremor(qs):
    if len(qs)<2: return None
    v=[]
    for a,b in zip(qs,qs[1:]):
        m=(a[:,:,3]>0)&(b[:,:,3]>0)
        if m.sum(): v.append(float((np.abs(a[:,:,:3].astype(int)-b[:,:,:3].astype(int)).sum(2)[m]>0).mean()))
    return float(np.mean(v)) if v else None
def alinhar(qs):
    ref=qs[0][:,:,3]>0; H=ref.shape[0]; ys=np.where(ref.any(1))[0]
    if not len(ys): return qs
    corte=ys.max()-int((ys.max()-ys.min())*0.3); out=[qs[0]]
    for q in qs[1:]:
        m=q[:,:,3]>0; melhor=(-1,0)
        for dx in range(-3,4):
            sh=np.roll(m,dx,1); iou=(sh[corte:]&ref[corte:]).sum()/max(1,(sh[corte:]|ref[corte:]).sum())
            if iou>melhor[0]: melhor=(iou,dx)
        out.append(np.roll(q,melhor[1],1) if melhor[1] else q)
    return out
def estabilizar(qs):
    out=[qs[0]]
    for q in qs[1:]:
        p=out[-1]; m=(q[:,:,3]>0)&(p[:,:,3]>0)
        d=np.abs(q[:,:,:3].astype(int)-p[:,:,:3].astype(int)).sum(2)
        f=m&(d>0)&(d<LIM); q=q.copy(); q[f,:3]=p[f,:3]; out.append(q)
    return out
FW={k:v for k,v in FW_TODOS.items() if not sys.argv[1:] or k in sys.argv[1:]}
rel={}
for pasta,fw in FW.items():
    antes=[];depois=[]
    for f in sorted(glob.glob(S+pasta+'/*.png')):
        a=np.array(Image.open(f).convert('RGBA'))
        if a.shape[1]%fw: continue
        qs=quadros(a,fw); nome=os.path.basename(f)
        base=nome.split('_',1)[1][:-4] if nome.startswith(('gotica_','s_','d_')) else nome[:-4]
        t0=tremor(qs)
        if len(qs)>1:
            if base in CICLOS: qs=alinhar(qs)
            qs=estabilizar(qs)
        qs=[tirar_soltos(q) for q in qs]
        t1=tremor(qs)
        if base=='idle' and t0 is not None: antes.append(t0); depois.append(t1)
        Image.fromarray(np.concatenate(qs,1)).save(f)
    if antes: rel[pasta]=(round(100*np.mean(antes),1),round(100*np.mean(depois),1))
    print(pasta,rel.get(pasta),flush=True)
json.dump(rel,open('relatorio_'+'_'.join(FW)+'.json' if sys.argv[1:] else 'relatorio.json','w'))
