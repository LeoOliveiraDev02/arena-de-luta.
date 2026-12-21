# Bongo refeito com as 8 folhas novas do Leonardo (fundo preto).
import numpy as np, os, glob
from PIL import Image
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from folha import *
J = '/home/claude/arena-de-luta._/assets/sprites/bongo/'
for f in glob.glob(J + '*.png'): os.remove(f)   # folhas antigas saem
FW, FH, AX, AY = 128, 84, 64, 80
ESC = {'S': 283 / 54, 'F': 291 / 54}
def pelo(cel):
    r, g, b = [cel[:, :, i].astype(int) for i in range(3)]
    return (cel[:, :, 3] > 128) & (r >= 60) & (r < 205) & (g < r - 15) & (b <= g + 5)
def ancora_pelo(cel):
    c = cel.copy(); c[:, :, 3] = np.where(pelo(cel), c[:, :, 3], 0)
    return ancora_auto(c) if (c[:, :, 3] > 0).sum() > 200 else ancora_auto(cel)
Q = {}
for k in ['B', 'K', 'P', 'A', 'D', 'V', 'S', 'F']:
    B = np.load(k + '.npy')
    for i, cel in enumerate(quadros_grade(B, 4, 4)):
        if cel[:, :, 3].max() == 0: continue
        anc = ancora_pelo(cel) if k in ('S', 'F') else ancora_auto(cel)
        Q[f'{k}{i}'] = reduzir(cel, ESC.get(k, 268 / 54), *anc, FW, FH, AX, AY)
tiras = {
    'idle': ['B0', 'B12', 'B0', 'B14'], 'walk': ['B2', 'B3', 'B4', 'B3'], 'sobe': ['A0'], 'desce': ['B7'], 'crouch': ['B11'],
    'guard': ['D0'], 'guardbaixa': ['D1'], 'parry': ['D14'], 'hurt': ['D2'], 'hurtlow': ['D3'], 'ko': ['D3', 'D5', 'D6'], 'caido': ['D6'],
    'levanta': ['D9', 'D10', 'D11'], 'tonto': ['D12', 'D13'], 'fall': ['D3'],
    'prov1': ['V4', 'V5'], 'prov2': ['B1', 'V11'], 'prov3': ['V14', 'V2'], 'vitoria': ['V0', 'V3', 'V13', 'V14'],
    'jab': ['P15', 'P0', 'P1'], 'soco2': ['P2', 'P3', 'P3'], 'gancho': ['P12', 'P13', 'P14'], 'uppercut': ['P11', 'P4', 'P4'],
    'soco_baixo': ['P8', 'P9', 'P9'], 'martelo': ['P5', 'P6', 'P6'],
    'chute': ['K4', 'K0', 'K1'], 'chute2': ['K4', 'K2', 'K2'], 'chute_alto': ['K4', 'K9', 'K9'], 'rasteira': ['K10', 'K3', 'K3'],
    'coice': ['K4', 'K5', 'K7'], 'voadora': ['A0', 'A2', 'A3'], 'aereo': ['A0', 'A4', 'A4'], 'aereo_soco': ['A0', 'A1', 'A1'],
    'peito': ['S1', 'S2', 'S3', 'S6'],
    'final': ['F0', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F12'],
}
usados = sorted({q for t in tiras.values() for q in t})
qs = [tirar_soltos(q) for q in quantizar([Q[q] for q in usados], cores=44)]
QQ = dict(zip(usados, qs))
for nome, fr in tiras.items(): salvar_tira([QQ[q] for q in fr], J + nome + '.png')
Image.fromarray(np.concatenate([QQ[q] for q in usados], 1)).save('todos.png')
print(len(usados), 'quadros;', len(tiras), 'tiras')
