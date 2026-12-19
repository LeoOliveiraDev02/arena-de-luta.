# Arena de Luta: Pátio da Lua de Sangue

Cenário 3D de jogo de luta que roda no navegador do celular e pode ser instalado como app (PWA).
Arena original, criada do zero, com o clima sombrio de Mortal Kombat X como inspiração.
Não usa personagens, símbolos, fases ou arquivos do jogo.

## O que tem
- Pátio de templo em ruínas, lua de sangue, montanhas em camadas e pagodes ao longe
- Portal de pedra com gongo, duas estátuas guardiãs, colunas (uma quebrada), correntes e estandartes ao vento
- Braseiros com fogo animado, brasas subindo, neblina rasteira e emblema no chão que pulsa
- Tempestade: chuva, relâmpagos e chão molhado com reflexos
- Câmeras: Luta (vista lateral), Cinemática (giro lento) e Livre (arrastar e pinça)
- Prévia de HUD com barras de vida e relógio de 99
- Qualidade Alta (sombras e brilho) ou Leve (para celulares mais fracos)

## Como instalar no celular (Android, Chrome)
1. Abra o endereço do GitHub Pages do repositório no Chrome.
2. Toque em **Instalar app** na barra de botões, ou nos três pontinhos e em **Instalar app / Adicionar à tela inicial**.
3. Depois da primeira abertura, o app funciona sem internet.

No iPhone (Safari): botão Compartilhar e **Adicionar à Tela de Início**.

## APK para Android
O APK fica nos lançamentos enviados no chat (arquivo "Arena de Luta 1.0.0.apk").
Para instalar: abra o arquivo no celular e permita "instalar apps desconhecidos" para o app que abriu o arquivo.
Para gerar de novo: `android/build-apk.sh` (precisa do Android SDK com platform 34 e build-tools 35, e de uma chave de assinatura).

## Rodar no computador
Precisa de um servidor local (módulos JavaScript não abrem direto do arquivo):
```
python3 -m http.server 8000
```
e abra http://localhost:8000

## Estrutura
- `index.html`: a cena inteira (Three.js, texturas geradas por código, shaders de fogo, céu e lava)
- `sw.js`: guarda os arquivos para funcionar sem internet (aumente `VERSAO` a cada mudança)
- `manifest.webmanifest` e `icons/`: dados de instalação do app
- `lib/three/`: Three.js r160 (licença MIT, ver `lib/three/LICENSE`)
- `fonts/`: Cinzel e IBM Plex Sans Condensed (licença SIL OFL)

## Direção de estilo
Breu avermelhado, sangue (#8c1c10), brasa (#e0602a), bronze (#b08a3a) e osso (#ecdfc6).
Títulos em Cinzel (letra de pedra entalhada), botões em IBM Plex Sans Condensed, cantos retos.
