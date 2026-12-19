# Registro de versões

## v2.1.0 (2026-12-19): 5 lutadores e tela de seleção
**O que foi feito**
- 3 lutadores novos com espada, do pacote gratuito Martial Hero 1, 2 e 3 (LuizMelo, CC0): **Kaze** (samurai), **Kage** (ninja de máscara vermelha) e **Tora** (espadachim)
- Motor de luta reescrito para ser guiado por dados (`LUTADORES` no `index.html`): cada lutador tem as suas animações, golpes, alcance, dano, velocidade e especial
- Tela de seleção estilo KOF (retratos, lutador em destaque, nome, estilo, velocidade e dano do especial) e tela de VS
- Golpes de espada com som de lâmina e faísca em risco diagonal; especiais com arranque (dash) para Punk e samurais
- IA genérica: usa soco, combo, chute e especial de qualquer lutador, pula às vezes e defende
- Correção da fonte pixel (letras A, J e dois-pontos estavam erradas)
- `ferramentas/empacotar.py`: gera um HTML único com as imagens embutidas
- sw.js v2.1.0 e APK 2.1.0

**Antes x Depois**
- Antes: 1 lutador jogável (Rubi) contra 1 rival fixo (Punk).
- Depois: 5 lutadores, todos jogáveis, escolha na tela de seleção e rival sorteado.

**Grau de evolução:** grande. O jogo passou de uma luta fixa para um elenco com seleção. APK: 243 KB (medido). Testado no navegador do computador (seleção, VS, luta Tora x Kage, Kaze x Rubi); FPS no celular não medido.

**Pendente**
- HUD mais bonito e controles melhores (próximo passo combinado)
- Os samurais não têm animação de defesa própria (usa o 1º quadro de dano)
- O Punk não tem pulo nem chute próprios no pacote (usa soco)
- O Tora é menor que os outros (39 px de altura no pacote original)

## v2.0.0 (2026-12-19): nova base, luta 2D em pixel art 16 bits
**O que foi feito**
- `index.html`: jogo de luta 2D completo no lugar da arena 3D: Rubi (jogador) contra Punk (computador) numa rua da cidade
- Lutadores com sprites do pacote gratuito Streets of Fight (CC0): andar, jab, direto, chute, pulo, chute aéreo, voadora especial, dano e K.O.
- Luta: defesa segurando para trás, combos com contador de hits, empurrão, barra de poder com estoque, congelada no impacto, tela tremendo, câmera lenta no K.O.
- IA do Punk: aproxima, recua, soca com intervalo e às vezes defende
- HUD estilo KOF: retratos, barras de vida com rastro de dano, relógio de 60, rounds (melhor de 3), textos ROUND / FIGHT! / K.O. / VITÓRIA com fonte pixel própria
- Som de golpes sintetizado por código (sem arquivos)
- Controles de toque na tela e teclado
- PWA atualizado (sw.js v2.0.0, ícone novo com a Rubi), APK 2.0.0
- Versão 3D antiga movida para `legado/arena-3d/`

**Antes x Depois**
- Antes: arena 3D sem luta (só cenário e câmeras).
- Depois: jogo de luta jogável de verdade, com dois lutadores, IA, rounds, HUD e efeitos, no visual 16 bits que o Leonardo escolheu.

**Grau de evolução:** grande. Troca de direção visual e primeira versão jogável. APK: 134 KB (medido). Testado no navegador do computador (combo, K.O., troca de round); FPS no celular não medido.

**Pendente**
- HUD mais bonito (pedido do Leonardo: "só o HUDzinho que tá feio") e controles melhores
- Mais personagens e tela de seleção
- Testar no celular real

## v1.1.0 (2026-12-19): APK para Android
**O que foi feito**
- `android/`: app Android mínimo (WebView em tela cheia, deitado, tela sempre ligada) que traz o jogo dentro do APK e funciona sem internet; não pede nenhuma permissão
- `android/build-apk.sh`: gera o APK sem Gradle (aapt2, javac, d8, zipalign, apksigner, build-tools 35)
- Ícone adaptável do Android com o emblema de bronze
- `index.html`: dentro do app, esconde o botão "Tela cheia" (o app já abre assim) e não registra o service worker
- `sw.js`: VERSAO para arena-v1.1.0

**Antes x Depois**
- Antes: só dava para usar pelo navegador ou instalar como app web (PWA) pelo GitHub Pages.
- Depois: também tem um APK de 0,8 MB que instala direto no Android, sem depender do GitHub Pages.

**Grau de evolução:** médio. Abre um novo jeito de instalar, sem mudar a cena. APK: 822 KB (medido). O APK não foi testado num celular real nem em emulador; FPS não medido.

**Pendente**
- Testar o APK num celular real
- A chave de assinatura (arena.keystore) não vai para o GitHub; se ela se perder, a próxima versão do APK pede para desinstalar a anterior antes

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
