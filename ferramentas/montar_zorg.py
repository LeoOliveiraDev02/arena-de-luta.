# Monta as folhas do Zorginho a partir das 11 folhas (fundo preto) enviadas pelo Leonardo.
import numpy as np, os
from PIL import Image
from scipy import ndimage as nd
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from folha import *

J = '/home/claude/arena-de-luta._/assets/sprites/zorg/'
os.makedirs(J, exist_ok=True)
FW, FH, AX, AY = 144, 64, 72, 60
ESC = 297 / 47          # em pé com chapéu = 47 px no jogo

Q = {}
for k in 'PKASCFGTDHV':
    B = np.load(f'/home/claude/zorg_sprite/{k}.npy')
    for i, cel in enumerate(quadros_por_peca(B, 4, 4)):
        if k == 'F' and i in (5, 6, 7):
            # tira o boneco-sombra cinza do adversário preso nos tentáculos
            rgb = cel[:, :, :3].astype(int); mx, mn = rgb.max(2), rgb.min(2)
            cinza = (mx - mn < 34) & (mx > 28) & (mx < 150) & (cel[:, :, 3] > 0)
            m = marrom(cel); cx = np.median(np.where(m)[1])
            xs = np.arange(cel.shape[1])[None, :].repeat(cel.shape[0], 0)
            cinza &= xs > cx + 40
            cinza = nd.binary_opening(cinza, iterations=1)
            verde = (rgb[:, :, 1] > rgb[:, :, 0] + 10) & (rgb[:, :, 1] > rgb[:, :, 2])
            cinza = nd.binary_dilation(cinza, iterations=3) & ~verde & (mx < 170)
            cel[:, :, 3] = np.where(cinza, 0, cel[:, :, 3])
            cel = limpar(cel, 80)
        if k == 'C' and i == 5:
            # cone solto: vira o sprite do projétil
            al = cel[:, :, 3] > 128; lab, n = nd.label(al); tam = nd.sum(al, lab, range(1, n + 1))
            cone_id = [j + 1 for j in np.argsort(tam)[::-1][1:2]][0]
            ys, xs = np.where(lab == cone_id)
            c = cel[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()
            c[:, :, 3] = np.where(lab[ys.min():ys.max() + 1, xs.min():xs.max() + 1] == cone_id, c[:, :, 3], 0)
            CONE = c
            cel[:, :, 3] = np.where(lab == cone_id, 0, cel[:, :, 3])
        if cel[:, :, 3].max() == 0: continue
        Q[f'{k}{i}'] = reduzir(cel, ESC, *ancora_marrom(cel), FW, FH, AX, AY)

# cone do projétil (quadro próprio 20x20, centrado)
h, w = CONE.shape[:2]
cone = reduzir(CONE, ESC, w / 2, h / 2, 20, 20, 10, 10)

tiras = {
    'idle': ['C8', 'C9', 'C10', 'C11', 'C12', 'C13', 'C14', 'C15'], 'walk': ['P1', 'P2'],
    'sobe': ['A4'], 'desce': ['A7'], 'crouch': ['A14'], 'guard': ['D0'], 'guardbaixa': ['D2'], 'parry': ['D9'],
    'hurt': ['H0'], 'hurtlow': ['H1'], 'ko': ['H2', 'H4', 'H5', 'H6'], 'caido': ['H6'], 'levanta': ['H8', 'H13'],
    'tonto': ['H9', 'H10'], 'fall': ['H2'],
    'prov1': ['T1', 'T2'], 'prov2': ['T4', 'T7'], 'prov3': ['T12', 'T13'], 'prov4': ['T8', 'T9'], 'prov5': ['T10', 'T11'],
    'vitoria': ['V0', 'V1', 'V2', 'V3'],
    'jab': ['P6', 'P5', 'P5'], 'soco2': ['P8', 'P10', 'P10'], 'tentaculo': ['S4', 'S5', 'S6', 'S7'],
    'chute': ['K0', 'K1', 'K1'], 'chute2': ['K6', 'K7', 'K7'], 'chute_cima': ['K0', 'K5', 'K5'],
    'rasteira': ['K15', 'K14', 'K14'], 'chute_fim': ['K11', 'K9', 'K9'],
    'aereo': ['A0', 'A1', 'A1'], 'voadora': ['A4', 'A10', 'A10'],
    'cone_joga': ['C0', 'C1', 'C2', 'C3'],
    'final': ['F0', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F9', 'F10', 'F11', 'F12'],
    'agarra': ['G9', 'G10'], 'agpega': ['G2'], 'aglevanta': ['G3'], 'agbate': ['G5'], 'agjoga': ['G4'],
}
usados = sorted({q for t in tiras.values() for q in t})
qs = quantizar([Q[q] for q in usados] + [np.pad(cone, ((0, FH - 20), (0, FW - 20), (0, 0)))], cores=44)
qs = [tirar_soltos(q) for q in qs]
QQ = dict(zip(usados, qs[:-1]))
for nome, fr in tiras.items():
    salvar_tira([QQ[q] for q in fr], J + nome + '.png')
Image.fromarray(qs[-1][:20, :20]).save(J + 'cone.png')
Image.fromarray(np.concatenate([QQ[q] for q in usados], 1)).save('/home/claude/zorg_sprite/todos.png')
print(len(usados), 'quadros;', len(tiras), 'tiras')
