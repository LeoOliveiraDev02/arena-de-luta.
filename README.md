# Arena de Luta: Briga de Rua

Jogo de luta 2D em pixel art de 16 bits, no estilo arcade dos anos 90 (KOF, Street Fighter Alpha), para celular.
Roda no navegador, instala como app (PWA) e tem APK para Android. Funciona sem internet.

## Como jogar
- **◀ ▶** andam. Segurar para trás **defende**.
- **SOC**: soco (dois toques fazem jab e direto).
- **CHT**: chute (no ar vira chute aéreo).
- **ESP**: voadora especial (gasta meia barra de poder).
- **▲**: pula.
- Teclado: setas, Z (soco), X (chute), C (especial), espaço (pulo).

Luta em melhor de 3 rounds contra o computador, com relógio de 60, combos ("2 HITS"), barra de poder, K.O. e som feito por código.

## Instalar
- **Android (APK):** abra o arquivo `Arena de Luta 2.0.0.apk` e permita instalar apps desta fonte.
- **App web (PWA):** abra o GitHub Pages do repositório no Chrome e toque em "Instalar app".

## Rodar no computador
```
python3 -m http.server 8000
```
e abra http://localhost:8000

## Estrutura
- `index.html`: o jogo inteiro (lutadores, IA, HUD, efeitos, som)
- `assets/sprites/`: folhas de sprites dos lutadores (quadros de 96x63)
- `assets/cenarios/`: cenários
- `assets/licencas/`: licenças das artes de terceiros
- `fonts/`: fonte Silkscreen (SIL OFL)
- `sw.js`: modo sem internet (aumente `VERSAO` a cada mudança)
- `android/`: app Android e `build-apk.sh`
- `legado/arena-3d/`: versão antiga em 3D (Pátio da Lua de Sangue), guardada como histórico

## Créditos
Veja `CREDITOS.md`.
