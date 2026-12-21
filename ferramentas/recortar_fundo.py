# Tira o fundo de uma folha 4x4 gerada com fundo liso ou degradê (o gerador nem sempre respeita fundo transparente).
# O recorte cresce a partir das bordas de cada quadro só por pixels "lisos" e para no contorno do desenho.
# Uso: python3 recortar_fundo.py entrada.png saida.png
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
a=np.array(Image.open(sys.argv[1]).convert('RGB')); L=a.astype(float).mean(2)
m=nd.uniform_filter(L,3); m2=nd.uniform_filter(L*L,3); sd=np.sqrt(np.maximum(m2-m*m,0)); liso=sd<1.6
H,W=L.shape; CW,CH=W//4,H//4; fundo=np.zeros_like(liso)
for r in range(4):
  for c in range(4):
    sl=(slice(r*CH,(r+1)*CH),slice(c*CW,(c+1)*CW)); lab,n=nd.label(liso[sl])
    borda=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    fundo[sl]=np.isin(lab,list(borda))
fg=nd.binary_opening(~fundo,iterations=1)
for r in range(4):
  for c in range(4):
    sl=(slice(r*CH,(r+1)*CH),slice(c*CW,(c+1)*CW)); lab,n=nd.label(fg[sl])
    if n==0: continue
    tam=nd.sum(fg[sl],lab,range(1,n+1)); fg[sl]=np.isin(lab,[i+1 for i,t in enumerate(tam) if t>=max(120,tam.max()*0.01)])
Image.fromarray(np.dstack([a,np.where(fg,255,0).astype(np.uint8)])).save(sys.argv[2])
