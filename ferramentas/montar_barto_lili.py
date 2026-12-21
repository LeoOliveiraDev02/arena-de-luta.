# Monta as folhas do Barto e os chutes da Lili a partir dos recortes.
import numpy as np, sys, os
from PIL import Image
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from folha import *

J = '/home/claude/arena-de-luta._/assets/sprites/'
U = '/mnt/user-data/uploads/'

def grade(B, cols, rows, xs=None, y_max=None):
    H, W = B.shape[:2]
    xs = xs or [round(W * i / cols) for i in range(cols + 1)]
    cel = []
    for r in range(rows):
        for c in range(cols):
            y0, y1 = round(H * r / rows), round(H * (r + 1) / rows)
            cel.append(B[y0:y1, xs[c]:xs[c + 1]].copy())
    return cel

# ---------------- BARTO ----------------
FW, FH, AX, AY = 128, 76, 64, 72
esc = {'E': 215 / 52, 'A': 374 / 52, 'S': 712 / 51.4, 'G': 717 / 51, 'F': 595 / 50}
fontes = {}
for k, (c, r) in {'E': (5, 6), 'A': (4, 4)}.items():
    B = np.load(f'/home/claude/barto_sprite/{k}.npy')
    for i, cel in enumerate(grade(B, c, r)):
        fontes[f'{k}{i}'] = reduzir(cel, esc[k], *ancora_auto(cel), FW, FH, AX, AY)
# folhas de 3 quadros: âncora manual (meio dos pés, linha do chão) em pixels da imagem inteira
manual = {'G': ([0, 900, 1690, 2576], [(440, 1150), (1124, 1150), (2214, 1160)]),
          'F': ([0, 800, 1720, 2576], [(362, 1085), (1024, 1088), (1980, 1088)]),
          'S': ([0, 740, 1700, 2576], [(460, 1098), (1260, 1100), (2034, 1098)])}
for k, (xs, anc) in manual.items():
    B = np.load(f'/home/claude/barto_sprite/{k}.npy')
    for i in range(3):
        cel = B[:, xs[i]:xs[i + 1]]
        fontes[f'{k}{i}'] = reduzir(cel, esc[k], anc[i][0] - xs[i], anc[i][1], FW, FH, AX, AY)

# respiração: o tronco desce 1 px
r = fontes['E0'].copy(); corte = AY - 20
r[1:corte + 1] = fontes['E0'][0:corte]; r[0] = 0
fontes['E0b'] = r

tiras = {'idle': ['E0', 'E0b'], 'walk': ['E1', 'E2'], 'sobe': ['E6'], 'desce': ['E7'],
         'crouch': ['E9'], 'guard': ['E8'], 'guardbaixa': ['E5'],
         'hurt': ['E25'], 'hurtlow': ['E26'], 'ko': ['E27', 'E28'], 'caido': ['E28'], 'levanta': ['E29'], 'tonto': ['E29'],
         'prov': ['E21', 'E23'], 'vitoria': ['E24'], 'fall': ['E27'],
         'jab': ['E0', 'E10', 'E10'], 'frigideirada': ['S0', 'E11', 'E11'], 'rolo': ['E12', 'E22', 'E22'],
         'panelada': ['E5', 'A8', 'A8'], 'frigideira_cima': ['E9', 'E14', 'E14'],
         'chute': ['E15', 'E16', 'E16'], 'chute_alto': ['E15', 'E17', 'E17'], 'voadora': ['E7', 'E19', 'E19'],
         'rasteira': ['E9', 'E18', 'E18'], 'rolo_cima': ['E13', 'E22', 'E22'],
         'giro': ['S0', 'S1', 'S2', 'E20'], 'final': ['F0', 'F1', 'F2'],
         'agarra': ['G0'], 'agbate': ['G1'], 'agjoga': ['G2']}
usados = sorted({q for t in tiras.values() for q in t})
qs = quantizar([fontes[q] for q in usados], cores=48)
qs = [tirar_soltos(q) for q in qs]
Q = dict(zip(usados, qs))
os.makedirs(J + 'barto', exist_ok=True)
for nome, fr in tiras.items():
    salvar_tira([Q[q] for q in fr], J + 'barto/' + nome + '.png')
# prévia
prev = np.concatenate([Q[q] for q in usados], 1)
Image.fromarray(prev).save('/home/claude/barto_sprite/todos_barto.png')
print('barto', len(usados), 'quadros', {k: len(v) for k, v in tiras.items()})

# ---------------- LILI: chutes ----------------
FW, FH, AX, AY = 96, 60, 48, 58
L = np.array(Image.open(U + '37fb9ea7-image.png').convert('RGBA'))
L[:, :, 3] = np.where(L[:, :, 3] > 128, 255, 0)
L = limpar(L, 200)
eL = 387 / 48
fl = {}
for i, cel in enumerate(grade(L, 4, 4)):
    fl[f'L{i}'] = reduzir(cel, eL, *ancora_auto(cel), FW, FH, AX, AY)
# paleta da Lili que já está no jogo (para os quadros novos combinarem)
pal = set()
ant = ['idle', 'walk', 'punch', 'hurt', 'fall', 'crouch']
for n in ant:
    a = np.array(Image.open(J + 'lili/' + n + '.png').convert('RGBA'))
    pal |= set(map(tuple, a[a[:, :, 3] > 0][:, :3]))
pal = sorted(pal)
# mapa normal -> gótica tirado das folhas que já existem
mapa = {}
for n in ant:
    a = np.array(Image.open(J + 'lili/' + n + '.png').convert('RGBA')); g = np.array(Image.open(J + 'lili/gotica_' + n + '.png').convert('RGBA'))
    m = a[:, :, 3] > 0
    for c1, c2 in zip(map(tuple, a[m][:, :3]), map(tuple, g[m][:, :3])): mapa[c1] = c2
tl = {'chute': ['L0', 'L1', 'L2', 'L3'], 'chute_alto': ['L4', 'L5', 'L6', 'L7'], 'voadora': ['L8', 'L9', 'L10', 'L11'],
      'rasteira': ['L12', 'L13', 'L13'], 'meialua': ['L12', 'L14', 'L14', 'L15']}
us = sorted({q for t in tl.values() for q in t}, key=lambda s: int(s[1:]))
ql = [tirar_soltos(q) for q in quantizar([fl[q] for q in us], paleta=pal)]
QL = dict(zip(us, ql))
for nome, fr in tl.items():
    tira = np.concatenate([QL[q] for q in fr], 1)
    Image.fromarray(tira).save(J + 'lili/' + nome + '.png')
    g = tira.copy(); m = g[:, :, 3] > 0
    px = g[m][:, :3]
    g[m] = np.array([list(mapa.get(tuple(c), tuple(c))) + [255] for c in px], np.uint8)
    Image.fromarray(g).save(J + 'lili/gotica_' + nome + '.png')
Image.fromarray(np.concatenate([QL[q] for q in us], 1)).save('/home/claude/barto_sprite/todos_lili.png')
print('lili', len(us), 'quadros', len(pal), 'cores', 'sem mapa gotico:', sum(1 for c in pal if c not in mapa))
