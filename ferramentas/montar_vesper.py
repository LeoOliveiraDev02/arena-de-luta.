# Vesper, a Tecelã (primeiro Arauto): 6 folhas 6x4 do Meta AI (1920x1280, quadros de 320x320, fundo preto puro).
# Uso: python3 montar_vesper.py /pasta/com/folha1..6.webp
import numpy as np, os, glob, sys
from PIL import Image
from scipy import ndimage as nd
from folha import *
S = '/home/claude/arena-de-luta._/assets/sprites/vesper/'
ORIG = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/vesper'
ALT = 66                      # altura dela no jogo (os outros têm ~50): é a mais alta do elenco
FW, FH, AX, AY = 176, 96, 88, 92
FIO = np.array([255, 40, 56])  # cor dos fios depois de engrossados
AGULHA = np.array([226, 228, 240])

def engrossar_fios(c, passos=3):
    """Os fios vermelhos têm 1-2 px no desenho e somem quando o quadro encolhe ~5x.
    Acha as partes finas (pouco corpo em volta) e engrossa só elas, com vermelho vivo."""
    al = c[:, :, 3] > 128
    r, g = c[:, :, 0].astype(int), c[:, :, 1].astype(int)
    vermelho = al & (r > 90) & (r > g + 60)
    dens = nd.uniform_filter(al.astype(float), 9)
    fino = vermelho & (dens < 0.45)
    out = c.copy()
    if fino.sum():
        grosso = nd.binary_dilation(fino, iterations=passos)
        novo = grosso & ~(al & ~fino)          # não pinta por cima do corpo
        out[novo, :3] = FIO; out[novo, 3] = 255
    # agulhas soltas (cinza claro, longe do corpo): também engrossam
    mn = c[:, :, :3].min(2).astype(int); mx = c[:, :, :3].max(2).astype(int)
    agulha = al & (mn > 120) & (mx - mn < 40) & (nd.uniform_filter(al.astype(float), 15) < 0.2)
    if agulha.sum():
        g2 = nd.binary_dilation(agulha, iterations=2) & ~al | agulha
        out[g2, :3] = AGULHA; out[g2, 3] = 255
    return out

def r(k, a, b): return [f'{k}_{i}' for i in range(a, b)]
T = {'idle': r(1, 0, 6), 'walk': r(1, 6, 12), 'walk_tras': r(1, 6, 12)[::-1], 'crouch': ['1_20'],
     'sobe': ['2_2'], 'desce': ['2_4'], 'guard': ['2_8'], 'guardbaixa': ['2_14'],
     'hurt': ['2_18', '2_19', '2_20'], 'hurtlow': ['2_19', '2_20', '2_21'],
     'tonto': ['6_6', '6_7', '6_7', '6_6', '6_7', '6_6'],
     'jab': r(3, 0, 6), 'cruzado': r(3, 6, 12), 'soco_baixo': r(3, 12, 18), 'uppercut': r(3, 18, 24),
     'chute': r(4, 0, 6), 'chute_alto': r(4, 6, 12), 'rasteira': r(4, 12, 18), 'giro': r(4, 18, 24),
     'aereo_soco': r(5, 0, 6), 'voadora': r(5, 0, 6), 'combo': r(4, 18, 24),
     'especial': r(5, 18, 24), 'especial2': [q for q in r(5, 12, 18) for _ in (0, 1)],
     'agarra': ['5_7'], 'aglevanta': ['5_8'], 'agsegura': ['5_9'], 'agbate': ['5_10'], 'agjoga': ['5_10'], 'agfim': ['5_11'],
     'ko': ['2_19', '2_20', '6_1', '6_0', '6_0', '6_0'], 'caido': ['6_0'], 'levanta': r(6, 0, 6), 'fall': ['2_20'],
     'derrota': r(6, 6, 12), 'vitoria': r(6, 12, 18), 'prov1': r(6, 18, 24), 'prov2': r(6, 12, 18),
     'final': r(5, 12, 18) + r(5, 18, 24) + r(4, 18, 24) + r(6, 12, 18)}

C = {}
for k in range(1, 7):
    A = abrir(f'{ORIG}/folha{k}.webp')
    B = limpar(tirar_preto(A, lim=8, grande=4000), 10)
    C[k] = [engrossar_fios(c) for c in quadros_grade(B, 6, 4)]
c0 = C[1][0]; ys = np.where(c0[:, :, 3] > 128)[0]; esc = (ys.max() - ys.min() + 1) / ALT
Q = {}
for k, cs in C.items():
    for i, c in enumerate(cs):
        if c[:, :, 3].max() == 0: continue
        Q[f'{k}_{i}'] = reduzir(c, esc, *ancora_auto(c), FW, FH, AX, AY)
us = sorted({q for t in T.values() for q in t if q in Q})
QQ = dict(zip(us, [tirar_soltos(q) for q in quantizar([Q[q] for q in us], cores=48)]))
os.makedirs(S, exist_ok=True)
for f in glob.glob(S + '*.png'): os.remove(f)
for nome, fr in T.items():
    fr = [q if q in QQ else fr[0] for q in fr]; salvar_tira([QQ[q] for q in fr], S + nome + '.png')
a = np.array(Image.open(S + 'idle.png'))[:, :FW, 3]; yy, xx = np.where(a > 0); top = yy.min(); cx = int(np.median(xx[yy < top + 10]))
print('esc %.2f' % esc, 'rosto', [cx - 10, int(top) + 3])
