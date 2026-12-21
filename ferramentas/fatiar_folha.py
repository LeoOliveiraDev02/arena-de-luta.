# Converte uma folha desenhada (4x4 quadros de 384x256, fundo transparente) em sprites do tamanho do jogo.
# Uso: python3 fatiar_folha.py <altura_em_px> <entrada.png> <saida.png> [altura_do_personagem_na_arte=240]
import numpy as np, sys
from PIL import Image, ImageFilter
ALT=float(sys.argv[1]); ENTRADA=sys.argv[2]; SAIDA=sys.argv[3]; ALTURA_ARTE=float(sys.argv[4]) if len(sys.argv)>4 else 240  # altura alvo do personagem em pixels
src=Image.open(ENTRADA).convert('RGBA'); A=np.array(src)
CW,CH=384,256; ESC=ALTURA_ARTE/ALT
FW,FH,AX,AY=96,60,48,58   # quadro final: pés em (48,58)
quadros=[]
for r in range(4):
  for c in range(4):
    cel=A[r*CH:(r+1)*CH, c*CW:(c+1)*CW].copy()
    al=cel[:,:,3]; ys,xs=np.where(al>128); y1=ys.max()
    # âncora: centro das pernas (faixa de baixo do corpo)
    faixa=(ys>y1-40); ax=np.median(xs[faixa])
    quadros.append((cel,ax,y1))
def reduz(cel,ax,y1):
    im=Image.fromarray(cel)
    # premultiplica para o fundo transparente não escurecer as bordas
    w,h=im.size; nw,nh=round(w/ESC),round(h/ESC)
    p=np.array(im).astype(float); p[:,:,:3]*=p[:,:,3:4]/255
    small=np.array(Image.fromarray(p.astype(np.uint8)).resize((nw,nh),Image.LANCZOS)).astype(float)
    a=small[:,:,3:4]; rgb=np.where(a>0, small[:,:,:3]*255/np.maximum(a,1),0)
    out=np.concatenate([np.clip(rgb,0,255),np.where(a>110,255,0)],2).astype(np.uint8)
    # posiciona no quadro final
    q=np.zeros((FH,FW,4),np.uint8); ox=int(round(AX-ax/ESC)); oy=int(round(AY-y1/ESC))
    for y in range(nh):
      for x in range(nw):
        X,Y=x+ox,y+oy
        if 0<=X<FW and 0<=Y<FH and out[y,x,3]: q[Y,X]=out[y,x]
    return q
fr=[reduz(*q) for q in quadros]
# paleta única para tudo (como um sprite de verdade)
todos=np.concatenate(fr,1); rgb=Image.fromarray(todos[:,:,:3]); msk=todos[:,:,3]>0
pal=rgb.quantize(colors=28,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
qt=np.array(pal.convert('RGB'))
todos=np.concatenate([qt,np.where(msk,255,0)[:,:,None].astype(np.uint8)],2)
# limpa pixel solto
al=todos[:,:,3]>0; H,W=al.shape
for y in range(H):
  for x in range(W):
    if al[y,x]:
      n=sum(1 for dx,dy in((1,0),(-1,0),(0,1),(0,-1)) if not(0<=x+dx<W and 0<=y+dy<H and al[y+dy,x+dx]))
      if n>=3: todos[y,x,3]=0
Image.fromarray(todos).save(SAIDA)
cores=len(set(map(tuple,todos[todos[:,:,3]>0][:,:3]))); print('cores',cores,'tamanho',todos.shape)
