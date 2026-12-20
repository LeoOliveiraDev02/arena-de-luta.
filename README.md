# Arena de Luta: Briga de Rua

Jogo de luta 2D em pixel art de 16 bits, no estilo arcade dos anos 90 (KOF, Street Fighter Alpha), para celular.
Roda no navegador, instala como app (PWA) e tem APK para Android. Funciona sem internet.

## Como jogar
Menu: **Jogar** (Arcade, Lutas infinitas, Treino), **Personagens** (história e ficha) e **Configurações**.
- **Bolinha (joystick):** anda; para cima pula; para trás defende.
- **SOCO** (dois toques = combo), **CHUTE** (no ar vira chute aéreo), **ESP** (especial comum, 1 nível da barra).
- **FINAL:** especial final com a barra no nível 3 (roxo). Na seleção você escolhe entre especial final e passiva.
- **PEGA:** agarrão de perto. **PROV:** provocação (enche a barra se não for interrompida).
- **II:** pausa.
- Teclado: setas/WASD, espaço (pulo), Z soco, X chute, C especial, V final, F agarrão, G provocação, Esc pausa.

Os botões podem ter o estilo, o tamanho, a transparência e a posição trocados em Configurações (com modo de teste).

## Instalar
- **Android (APK):** abra o arquivo `Arena de Luta 3.0.0.apk` e permita instalar apps desta fonte.
- **App web (PWA):** abra o GitHub Pages do repositório no Chrome e toque em "Instalar app".

## Rodar no computador
```
python3 -m http.server 8000
```
e abra http://localhost:8000

## Estrutura
- `index.html`: telas, menus e estilos
- `js/lutadores.js`: lutadores (animações, golpes, história, ficha, falas, especial final, passiva) e conversas antes da luta
- `js/motor.js`: luta, IA, efeitos, HUD e desenho
- `js/interface.js`: menus, configurações, pausa, galeria, joystick e botões
- `assets/sprites/`: folhas de sprites dos lutadores (quadros de 96x63)
- `assets/cenarios/`: cenários
- `assets/licencas/`: licenças das artes de terceiros
- `fonts/`: fonte Silkscreen (SIL OFL)
- `sw.js`: modo sem internet (aumente `VERSAO` a cada mudança)
- `android/`: app Android e `build-apk.sh`
- `ferramentas/empacotar.py`: gera `dist/arena-de-luta-unico.html` com tudo embutido
- `legado/arena-3d/`: versão antiga em 3D (Pátio da Lua de Sangue), guardada como histórico

## Créditos
Veja `CREDITOS.md`.
