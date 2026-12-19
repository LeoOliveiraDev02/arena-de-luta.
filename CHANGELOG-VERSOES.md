# Registro de versões

## v1.0.0 (2026-12-19): primeira versão, arena instalável
**O que foi feito**
- `index.html`: cena 3D completa em Three.js r160, com texturas de pedra procedurais, céu com estrelas e lua, montanhas e pagodes em silhueta, rio de lava no abismo, portal com gongo, estátuas, colunas, correntes, estandartes animados, 6 braseiros com fogo em shader (4 com luz), brasas, neblina, chuva e relâmpagos
- Câmeras Luta, Cinemática e Livre; prévia de HUD; qualidade Alta/Leve; tela cheia
- App instalável: `manifest.webmanifest`, ícones em `icons/`, `sw.js` para funcionar sem internet, botão "Instalar app"
- Three.js e fontes copiados para dentro do projeto (`lib/`, `fonts/`), sem depender de internet

**Antes x Depois**
- Antes: não existia (primeira versão). A cena existia só como página dentro do Claude, carregando Three.js e fontes da internet.
- Depois: projeto no GitHub, instalável no celular e funcionando sem internet.

**Grau de evolução:** grande. É a criação do projeto. Tamanho do projeto: cerca de 1,8 MB. FPS no celular não foi medido.

**Pendente**
- Medir FPS em celulares reais nas duas qualidades
- Lutadores, controles e sons (fora do escopo desta versão: só o cenário)
