# Registro de versões

## v3.0.1 (2026-12-20): correções do teste no celular
**O que foi feito**
- Testar controles pelo menu de pausa (no meio de uma luta, em Configurações, Testar) deixava o jogo congelado e os botões não respondiam. Agora o teste sempre despausa (`js/interface.js`)
- Ficha dos Personagens: o texto passava do fim do painel e a passiva ficava escondida. O painel ficou mais largo, com letra que se ajusta à altura da tela (`index.html`)
- Proteção no laço do jogo: se der erro em um quadro, o jogo continua rodando e mostra uma faixa vermelha "ERRO: ..." embaixo, para o Leonardo mandar a foto (`js/motor.js`)
- A sombra dos lutadores só é desenhada se a imagem carregou (um erro aí travava a tela)
- sw.js arena-v3.0.1; APK 3.0.1 (versionCode 5)

**Antes x Depois**
- Antes: um erro em qualquer quadro parava o jogo para sempre (a tela ficava congelada no cenário); a ficha do Punk cortava a passiva; o teste pela pausa congelava.
- Depois: o jogo nunca congela por erro e mostra o motivo; a ficha inteira cabe em telas de 800x360 até 960x432 (medido nos 5 lutadores, sobra 0 px); o teste pela pausa funciona.

**Grau de evolução: pequeno.** Versão de correção de defeitos achados no teste do Leonardo, sem novidades de jogo.

**Pendente**
- O sumiço do lutador e do HUD na tela de teste da foto do Leonardo não se repetiu no navegador (testados os 5 lutadores, todos os botões e 5 caminhos de menu). Se acontecer de novo, a faixa vermelha vai mostrar o erro.

## v3.0.0 (2026-12-20): menus, controles novos, personalidade e sistemas de luta
**O que foi feito**
- Código dividido em `js/lutadores.js` (dados e histórias), `js/motor.js` (luta e desenho) e `js/interface.js` (menus e controles)
- **Menu principal**: Jogar, Personagens, Configurações. **Jogar**: Arcade (vence todos em sequência), Lutas infinitas (sequência e recorde salvo), Treino (rival parado, barra infinita, sem relógio); História e Desafios marcados "em breve"
- **Pausa**: continuar, recomeçar, comandos, configurações, sair
- **Configurações** salvas no aparelho: som, volume, estilo dos botões (Arcade, Pixel, Fantasma), tamanho, transparência, mudar posição arrastando, testar controles (arena sem inimigo mostrando o botão apertado), restaurar padrão
- **Controles**: joystick virtual (para cima pula, para trás defende) e 6 botões: Soco, Chute, Especial comum, Especial final, Pega (agarrão), Provocação
- **Barra de especial em 3 níveis** (verde, azul, roxo); especial comum gasta 1 nível; especial final precisa do nível 3
- **Escolha na seleção**: especial final OU passiva
- **Especiais finais** com cena (tela escurece, retrato e nome do golpe, investida com rastro e 6 golpes): Tempestade Ruiva, Pancadaria Total, Vento Divino, Mil Sombras, Garra do Tigre
- **Passivas**: Fúria Ruiva (Rubi), Casca Grossa (Punk), Vento Cortante com lâmina voadora (Kaze), Passo das Sombras com esquiva em fumaça (Kage), Sangue Quente (Tora)
- **Agarrão** (golpes + arremesso com fala do lutador) e **provocação** (fala da personalidade; enche a barra se não for interrompida)
- **Personalidade**: história, ficha (idade, altura, origem, gosta, odeia, segredo), falas de entrada, provocação, vitória e agarrão para os 5; **conversas antes da luta** entre pares (10 conversas)
- **Galeria de Personagens**: ficha e história com o lutador fazendo poses
- Fonte VT323 (OFL) para os textos longos; sw.js v3.0.0; APK 3.0.0; empacotador junta os scripts num HTML único

**Antes x Depois**
- Antes: a seleção levava direto à luta; botões fixos (◀ ▶ ▲ SOC CHT ESP); sem menu, pausa nem configurações; lutadores sem personalidade.
- Depois: jogo com menus completos, 3 modos, controles configuráveis, especial final ou passiva, agarrão, provocação, falas e histórias.

**Grau de evolução:** grande. É a maior versão até agora em sistemas. APK: 280 KB (medido). Testado no navegador do computador (menu, seleção, escolha, conversa, agarrão, provocação, especial final, pausa, galeria, configurações, edição de botões); FPS no celular não medido.

**Pendente (próximas fases)**
- 20 personagens novos (desenho em pixel por código) com agarrões temáticos, troca de roupa na 2ª chance e passivas próprias (roqueira com notas, súcubo com corações etc.)
- 5 arenas novas (inclusive o palco de show de rock da passiva da roqueira)
- Objetos da arena para pegar e arremessar
- Modos História e Desafios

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
