# Monta a Bella a partir das 11 folhas do Leonardo (fundo preto).
import numpy as np, os
from PIL import Image
from scipy import ndimage as nd
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from folha import *
J = '/home/claude/arena-de-luta._/assets/sprites/bella/'
os.makedirs(J, exist_ok=True)
FW, FH, AX, AY = 128, 64, 64, 60
ESC = 292 / 47
Q = {}
for k in ['B', 'P1', 'P2', 'K', 'PA', 'S', 'KA', 'F', 'D', 'G', 'V']:
    B = np.load(k + '.npy')
    for i, cel in enumerate(quadros_grade(B, 4, 4)):
        if cel[:, :, 3].max() == 0: continue
        anc = ancora_sem_rosa(cel) if k == 'F' else ancora_auto(cel)
        if k == 'G' and i in (5, 6):
            # tira o boneco de sombra levantado acima da cintura (quase preto); o contorno dela volta depois
            ys = np.where(cel[:, :, 3] > 128)[0]; cintura = ys.max() - int((ys.max() - ys.min()) * 0.42)
            rgb = cel[:, :, :3].astype(int); escuro = (rgb.max(2) < 80) & (cel[:, :, 3] > 0)
            escuro[cintura:] = False
            escuro = nd.binary_dilation(escuro, iterations=1) & (rgb.max(2) < 110)
            cel[:, :, 3] = np.where(escuro, 0, cel[:, :, 3]); cel = limpar(cel, 150)
            q = reduzir(cel, ESC, *anc, FW, FH, AX, AY)
            Q[f'{k}{i}'] = contornar(tirar_soltos(q), forca=0.3); continue
        Q[f'{k}{i}'] = reduzir(cel, ESC, *anc, FW, FH, AX, AY)

tiras = {
    'idle': ['S8', 'S9', 'S10', 'S11'], 'walk': ['B2', 'B3', 'B4', 'B7'], 'sobe': ['B5'], 'desce': ['B6'], 'crouch': ['B8'],
    'guard': ['D0'], 'guardbaixa': ['D2'], 'parry': ['D1'], 'hurt': ['D3'], 'hurtlow': ['D4'], 'ko': ['D5', 'D6', 'D7'], 'caido': ['D7'],
    'levanta': ['D8', 'D9', 'D11'], 'tonto': ['D10', 'D11'], 'fall': ['D5'],
    'prov1': ['V6', 'V7'], 'prov2': ['B1', 'V5'], 'prov3': ['S13', 'S14'], 'vitoria': ['V0', 'V1', 'V2', 'V3'],
    'jab': ['P1_10', 'P1_0', 'P1_1'], 'soco2': ['P2_0', 'P2_1', 'P2_4'], 'avanco': ['P1_7', 'P1_6', 'P1_12'], 'soco_baixo': ['P1_8', 'P1_9', 'P1_9'],
    'uppercut': ['P2_9', 'P2_10', 'P2_10'], 'martelo': ['P2_11', 'P2_3', 'P2_3'],
    'chute': ['K9', 'K0', 'K0'], 'chute2': ['K9', 'K2', 'K2'], 'chute_alto': ['K9', 'K1', 'K1'], 'rasteira': ['K4', 'K8', 'K8'],
    'voadora': ['KA4', 'KA0', 'KA0'], 'aereo': ['KA0', 'KA1', 'KA1'], 'aereo_soco': ['PA0', 'PA4', 'PA4'],
    'selfie': ['S1', 'S2', 'S3', 'S4'], 'final': ['F0', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11'],
    'agarra': ['G0'], 'agjoga': ['G6'],
}
nm = lambda t: [q.replace('_', '') for q in t]
usados = sorted({q for t in tiras.values() for q in nm(t)})
qs = [tirar_soltos(q) for q in quantizar([Q[q] for q in usados], cores=44)]
QQ = dict(zip(usados, qs))
for nome, fr in tiras.items(): salvar_tira([QQ[q] for q in nm(fr)], J + nome + '.png')
Image.fromarray(np.concatenate([QQ[q] for q in usados], 1)).save('todos.png')
print(len(usados), 'quadros;', len(tiras), 'tiras')
