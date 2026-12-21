# Ferramentas para transformar folhas desenhadas (fundo branco ou transparente) em sprites do jogo.
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd

def abrir(caminho):
    return np.array(Image.open(caminho).convert('RGBA'))

def tirar_branco(A, lim=226, sat=24, halo=3):
    """Remove o fundo branco ligado às bordas da imagem e o halo claro que o JPEG deixa no contorno."""
    rgb = A[:, :, :3].astype(int)
    mn, mx = rgb.min(2), rgb.max(2)
    cand = (mn > lim) & ((mx - mn) < sat)
    lab, n = nd.label(cand)
    borda = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    fundo = np.isin(lab, borda[borda > 0])
    # halo: pixels claros e sem cor encostados no fundo
    perto = nd.binary_dilation(fundo, iterations=halo)
    claro = (mn > 175) & ((mx - mn) < 40)
    fundo |= perto & claro
    B = A.copy()
    B[:, :, 3] = np.where(fundo, 0, B[:, :, 3])
    return B

def limpar(B, minimo=60):
    """Tira pedaços soltos pequenos (sujeira) depois do recorte."""
    al = B[:, :, 3] > 128
    lab, n = nd.label(al)
    if n:
        tam = nd.sum(al, lab, range(1, n + 1))
        ok = np.isin(lab, [i + 1 for i, t in enumerate(tam) if t >= minimo])
        B[:, :, 3] = np.where(ok, B[:, :, 3], 0)
    return B

def reduzir(cel, esc, ancx, chao, FW, FH, AX, AY):
    """Reduz um quadro (art px por px do jogo = esc) e põe a âncora (ancx, chao) em (AX, AY)."""
    p = cel.astype(float)
    p[:, :, :3] *= p[:, :, 3:4] / 255
    h, w = cel.shape[:2]
    nw, nh = max(1, round(w / esc)), max(1, round(h / esc))
    s = cv2.resize(p.astype(np.float32), (nw, nh), interpolation=cv2.INTER_AREA)
    a = s[:, :, 3:4]
    rgb = np.where(a > 0, s[:, :, :3] * 255 / np.maximum(a, 1), 0)
    out = np.concatenate([np.clip(rgb, 0, 255), np.where(a > 110, 255, 0)], 2).astype(np.uint8)
    q = np.zeros((FH, FW, 4), np.uint8)
    ox, oy = int(round(AX - ancx / esc)), int(round(AY - chao / esc))
    for y in range(nh):
        Y = y + oy
        if not 0 <= Y < FH: continue
        for x in range(nw):
            X = x + ox
            if 0 <= X < FW and out[y, x, 3]: q[Y, X] = out[y, x]
    return q

def ancora_auto(cel, faixa=0.12):
    """Âncora pelos pés: x = mediana da faixa de baixo do corpo, y = pixel mais baixo."""
    ys, xs = np.where(cel[:, :, 3] > 128)
    y1, y0 = ys.max(), ys.min()
    f = ys > y1 - max(6, (y1 - y0) * faixa)
    return float(np.median(xs[f])), float(y1)

def quantizar(quadros, cores=32, paleta=None):
    """Uma paleta só para todos os quadros (ou a paleta dada, para combinar com sprites que já existem)."""
    tira = np.concatenate(quadros, 1)
    msk = tira[:, :, 3] > 0
    if paleta is None:
        im = Image.fromarray(tira[:, :, :3])
        pq = im.quantize(colors=cores, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
        rgb = np.array(pq.convert('RGB'))
    else:
        P = np.array(paleta, float)
        px = tira[:, :, :3].reshape(-1, 3).astype(float)
        idx = np.argmin(((px[:, None, :] - P[None]) ** 2).sum(2), 1)
        rgb = P[idx].reshape(tira.shape[0], tira.shape[1], 3).astype(np.uint8)
    tira = np.concatenate([rgb, np.where(msk, 255, 0)[:, :, None].astype(np.uint8)], 2)
    W = quadros[0].shape[1]
    return [tira[:, i * W:(i + 1) * W].copy() for i in range(len(quadros))]

def tirar_soltos(q):
    al = q[:, :, 3] > 0
    viz = sum(np.roll(np.roll(al, dy, 0), dx, 1) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
    q[:, :, 3] = np.where(al & (viz <= 1), 0, q[:, :, 3])
    return q

def contornar(q, forca=0.28, cor_base=None):
    """Desenha 1 px de contorno escuro por fora do desenho (cor = vizinho escurecido)."""
    al = q[:, :, 3] > 0
    H, W = al.shape
    out = q.copy()
    for y in range(H):
        for x in range(W):
            if al[y, x]: continue
            viz = [(y + dy, x + dx) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= y + dy < H and 0 <= x + dx < W and al[y + dy, x + dx]]
            if viz:
                c = np.mean([q[a, b, :3] for a, b in viz], 0)
                out[y, x, :3] = (c * forca).astype(np.uint8) if cor_base is None else cor_base
                out[y, x, 3] = 255
    return out

def salvar_tira(quadros, caminho):
    Image.fromarray(np.concatenate(quadros, 1)).save(caminho)
