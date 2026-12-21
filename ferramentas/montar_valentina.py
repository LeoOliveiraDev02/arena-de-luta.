# Monta a Valentina (forma normal + súcubo) a partir das folhas do Leonardo (fundo preto).
import numpy as np, os
from PIL import Image
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from folha import *
J = '/home/claude/arena-de-luta._/assets/sprites/valentina/'
os.makedirs(J, exist_ok=True)
FW, FH, AX, AY = 144, 72, 72, 68
ESC = {'B': 409 / 50, 'S': 7.0, 'SD': 7.0, 'SV': 7.0}
Q = {}
for k in ['B', 'P1', 'P2', 'K1', 'A', 'K2', 'F2', 'F3', 'S', 'SD', 'SV']:
    B = np.load(k + '.npy')
    for i, cel in enumerate(quadros_grade(B, 4, 4)):
        if cel[:, :, 3].max() == 0: continue
        Q[f'{k}{i}'] = reduzir(cel, ESC.get(k, 7.8), *ancora_sem_rosa(cel), FW, FH, AX, AY)

normal = {
    'idle': ['B0', 'B1', 'B2', 'B3'], 'walk': ['B4', 'B5', 'B6', 'B7'], 'sobe': ['A8'], 'desce': ['A4'], 'crouch': ['B15'],
    'guard': ['P2_15'], 'guardbaixa': ['B15'], 'hurt': ['B14'], 'ko': ['B14', 'F3_11'], 'caido': ['F3_10'], 'levanta': ['F3_12', 'F3_14'],
    'tonto': ['F3_10', 'F3_11'], 'fall': ['B14'], 'prov': ['F2_1', 'F2_2'], 'vitoria': ['F3_14', 'F3_15', 'B0', 'B1'],
    'jab': ['P1_12', 'P1_13', 'P1_15'], 'giro': ['P2_8', 'P2_9', 'P2_10'], 'direto': ['P2_15', 'P2_12', 'P2_13'], 'uppercut': ['P1_8', 'P1_10', 'P1_11'],
    'chute': ['K1_6', 'K1_0', 'K1_12'], 'chute2': ['K1_8', 'K1_9', 'K1_2'], 'chute_alto': ['K1_6', 'K1_3', 'K1_3'], 'rasteira': ['K1_4', 'K1_5', 'K1_5'],
    'voadora': ['A8', 'A0', 'A1'], 'aereo': ['A0', 'A1', 'A2'], 'chute_fim': ['K2_4', 'K2_15', 'K2_15'],
    'faisca': ['F2_1', 'F2_2', 'F2_3', 'F2_4'],
    'final': ['F3_0', 'F3_1', 'F3_2', 'F3_3', 'F3_4', 'F3_5', 'F3_6', 'F3_7', 'F3_8', 'F3_9', 'F3_10', 'F3_11'],
}
# súcubo: mesmos nomes com s_ e o mesmo número de quadros (o jogo usa a mesma animação)
sucubo = {
    'idle': ['S3', 'S3', 'S3', 'S3'], 'walk': ['S2', 'S2', 'S2', 'S2'], 'guard': ['SD0'], 'guardbaixa': ['SD2'], 'hurt': ['SD4'],
    'ko': ['SD6', 'SD7'], 'caido': ['SD7'], 'levanta': ['SD8', 'SD10'], 'tonto': ['SD12', 'SD13'], 'fall': ['SD5'],
    'prov': ['SV6', 'SV7'], 'vitoria': ['SV0', 'SV1', 'SV2', 'SV3'], 'faisca': ['S4', 'S5', 'S6', 'S6'],
    'final': ['S0', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S9', 'S15', 'S12', 'S13'],
}
for k, v in sucubo.items(): assert len(v) == len(normal[k]), k
nomes = lambda t: [q.replace('_', '') for q in t]
usados = sorted({q for t in list(normal.values()) + list(sucubo.values()) for q in nomes(t)})
qs = [tirar_soltos(q) for q in quantizar([Q[q] for q in usados], cores=48)]
QQ = dict(zip(usados, qs))
for nome, fr in normal.items(): salvar_tira([QQ[q] for q in nomes(fr)], J + nome + '.png')
for nome, fr in sucubo.items(): salvar_tira([QQ[q] for q in nomes(fr)], J + 's_' + nome + '.png')
Image.fromarray(np.concatenate([QQ[q] for q in usados], 1)).save('todos.png')
print(len(usados), 'quadros;', len(normal), 'tiras normais;', len(sucubo), 'de súcubo;', sorted(sucubo))
