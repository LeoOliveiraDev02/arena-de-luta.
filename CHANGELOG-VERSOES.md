# Registro de versões

## v4.17.0 — 21/12/2026 — Vesper, a Tecelã: primeiro Arauto jogável

**O que foi feito**
- Ficha de referência e 6 folhas 6x4 da Vesper geradas pelo Leonardo no Meta AI, montadas com `ferramentas/montar_vesper.py` (39 tiras em `assets/sprites/vesper/`).
- Ela é a mais alta do elenco (66 px contra uns 50 dos outros), como pede a história.
- Os fios vermelhos têm 1 a 2 px no desenho e sumiam ao encolher o quadro ~5 vezes: o script acha as partes finas e engrossa só elas, com vermelho vivo.
- Especial (ESP): Chuva de Agulhas, projétil novo `agulhas` desenhado por código, porque as agulhas da folha saíam do quadro e eram cortadas.
- Segundo especial (baixo + ESP): Fios do Destino. Especial final: Teia Escarlate. Final do combo: Giro do Tear.
- Passiva nova, Fios Presos: quem leva golpe dela anda 30% mais devagar por 2 segundos.
- Andar para trás usa o andar para frente de trás para frente (a linha da folha veio virada para o outro lado).
- Modo novo `arauto` e dois botões na DLC: "Jogar com a Vesper" (rivais sorteados) e "Enfrentar a Vesper" (você escolhe o lutador).
- Ficha, história e frases dela em `js/novos.js`; ela fica fora da seleção normal (EXTRAS) até a troca do elenco.

**Antes x Depois**
- Antes: nenhum vilão da história no jogo.
- Depois: a Vesper luta com 24 animações tiradas das folhas, 2 especiais, final e passiva própria.

**Grau de evolução:** médio — primeiro personagem da história e teste do método para os outros Arautos. Medido: duas lutas automáticas (jogando com ela e contra ela) passando por todos os golpes, especiais, agarrão e final, sem erro e sem arquivo faltando.

**Pendente**
- Cutscene de apresentação da Vesper (prompt enviado); os outros 3 Arautos, mapas, Árbitro, modo História e troca do elenco.

## v4.16.0 — 21/12/2026 — Quatro níveis de dificuldade, CPU que aprende e vida em dobro

**O que foi feito**
- Dificuldade escolhida em Jogar e em Configurações (fica salva no aparelho): Fácil, Médio, Difícil e Aprimorado (`js/motor.js`, tabela `DIF`).
- Cada nível melhora a CPU inteira, não só o parry:
  - parry 12% / 30% / 50% / 80% quando ela está livre;
  - chance de defender, acerto de defesa alta ou baixa, tempo de reação (0,42 s até 0,17 s);
  - pausa entre ataques, combos emendados, punição de golpes errados, golpe para cima em quem pula, uso de especiais;
  - chance de erro (25% no Fácil, 2% no Aprimorado).
- Aprendizado (Difícil pela metade, Aprimorado inteiro): a CPU guarda o que o jogador mais faz (soco, chute, alto, baixo, pulo, agarrão, especial, defesa) em `arena.perfil` e:
  - apara mais o golpe que você repete (no máximo 85%);
  - evita ficar colada em quem agarra muito e agarra mais quem defende muito;
  - usa mais golpe para cima contra quem pula muito.
- Botão "Esquecer meu estilo" em Configurações apaga o que a CPU aprendeu.
- Vida em dobro sem mudar a barra (`ESC_DANO = 0.5` em todo dano, inclusive defesa e agarrão); relógio do round de 60 para 90 segundos (`TEMPO_ROUND`).
- Correção: o parry de sair de combo usava o mesmo tempo de espera do parry normal e travava o parry da CPU por 1,2 s.
- Documento da história "Arena de Luta: A Colheita dos Cinco" (Ordem dos Cinco, 4 Arautos, Árbitro, desejos, mapas, cutscenes e prompts), link no ONDE-PARAMOS.

**Antes x Depois**
- Antes: um nível só; a CPU defendia ao acaso (5% por quadro) e aparava 8%.
- Depois, parry medido em 3.000 golpes por nível: Fácil 11,2%, Médio 29,7%, Difícil 49,4%, Aprimorado 80,5% (com o jogador viciado em soco: Difícil 58,3%; no Aprimorado o teto é 85%, colocado depois da medição de 92,2%).
- Vida, medida com a Brasa batendo sem parar: antes nocauteava em 13,3 s com a barra de especial em 250 de 300 (o especial final nunca ficava pronto); com vida em dobro, nocauteou em 21,6 s e a barra chegou a 300.
- Num teste de jogador que só ataca: no Fácil a CPU terminou com 1 de vida; no Difícil e no Aprimorado a CPU venceu.

**Grau de evolução:** grande — a luta contra a CPU mudou por completo e o jogo ganhou a base da história. Medido: teste de luta automático com 8 lutadores sem falha (FALHAS 0).

**Pendente**
- Fichas dos 4 Arautos e do Árbitro, mapas novos, cutscenes, modo História e troca do elenco (ordem no documento da história).
- Segunda roupa dos lutadores novos; folhas KOF 11-26 da Lili HD; PDF final com todas as folhas.

## v4.15.0 — 21/12/2026 — Os últimos 4 com arte desenhada: elenco completo

**O que foi feito**
- PDF com 36 folhas 6x4 (9 por lutador): Dra. Faísca, Conde Vlad, Capitã Maré e Madame Lua (`ferramentas/montar_4_ultimos.py`).
- Cada um com 41 tiras, no mesmo padrão dos oito anteriores (`padrao6`):
  - 6 quadros por golpe, final do combo, especial, especial final de 24 quadros e segundo especial (baixo + ESP);
  - dano, queda, agarrão, provocações, vitória e derrota.
- Ajustes no agarrão:
  - Faísca: o jaleco branco tem a cor do boneco, então o quadro de bater no chão usa o uppercut explosivo.
  - Vlad: recorte mais rígido do boneco cinza.
- Polimento (`ferramentas/polir.py`, agora aceita nomes de lutadores) passado nos quatro.
- `sw.js` com os arquivos novos e versão `arena-v4.15.0`.

**Antes x Depois**
- Antes: 4 lutadores ainda desenhados por código.
- Depois: todos os 25 lutadores com arte desenhada; nenhum é mais gerado por código.
- Tremor no parado (parte do corpo que muda de cor entre quadros seguidos):
  - faisca: 59.6% → 51.6%
  - vlad: 80.1% → 35.4%
  - mare: 64.9% → 49.1%
  - lua: 59.5% → 37.8%

**Grau de evolução:** grande — o elenco inteiro ficou com arte desenhada. Medido: teste de luta automático dos 4 sem falha (FALHAS 0); 28 capturas sem erro e sem arquivo faltando; a conferência no jogo mostra 0 de 25 lutadores desenhados por código.

**Pendente**
- Segunda roupa dos lutadores novos; folhas KOF 11-26 da Lili HD; HD para todos; PDF final com todas as folhas (pedido do Leonardo).

## v4.14.0 — 21/12/2026 — Polimento por código dos sprites feitos com IA

**O que foi feito**
- Novo `ferramentas/polir.py`, passado em todos os 17 lutadores com arte de IA (inclusive roupas alternativas e Lili HD). Ele faz três coisas:
  1. alinha os pés nos ciclos de parado, tonto e defesa pelo primeiro quadro;
  2. segura a cor dos pixels que só "fervem" entre quadros seguidos (mudança de cor pequena, sem movimento de verdade);
  3. tira pontinhos soltos.
- Depois de rodar um script `montar_*.py`, é preciso rodar o `polir.py` de novo.
- `sw.js` com versão `arena-v4.14.0`.

**Antes x Depois** (parte do corpo que muda de cor entre quadros seguidos no parado; quanto menor, menos o desenho "treme")
  - lili: 72.7% → 54.3%
  - lili_hd: 72.0% → 64.2%
  - dino: 88.2% → 45.8%
  - mc: 70.1% → 47.7%
  - jaguar: 86.3% → 63.3%
  - dita: 65.2% → 51.2%
  - otavio: 82.6% → 49.2%
  - k1na: 60.4% → 33.2%
  - muralha: 52.8% → 24.0%
  - durango: 58.1% → 30.5%
  - padre: 77.1% → 68.8%
  - brasa: 14.7% → 13.0%
  - bella: 83.5% → 68.5%
  - valentina: 35.0% → 10.9%
  - zorg: 86.1% → 56.6%
  - barto: 56.4% → 43.7%
  - bongo: 67.1% → 35.0%

**Grau de evolução:** médio — o desenho ficou visivelmente mais estável em movimento, sem arte nova. Medido: a tabela acima; teste de luta automático sem falha (FALHAS 0) e DLC sem erro.

**Pendente**
- HD para todos os lutadores; ritmo dos golpes com base em dados de quadros.

## v4.13.0 — 21/12/2026 — 8 lutadores com arte desenhada e segundo especial

**O que foi feito**
- PDF único com 72 folhas 6x4: Dino, MC Paredão, Mestre Jaguar, Dona Dita, Dr. Otávio, K-1NA, Sargento Muralha e Durango Reis, 9 folhas cada (`ferramentas/montar_8_lutadores.py`).
- Cada um ganhou 41 tiras com 6 quadros por golpe: parado, andar para frente e para trás, golpes em pé, agachado e no ar, final do combo, especial, dano, tonto, queda, levantar, agarrão, 2 provocações, vitória e derrota.
- Especial final de 24 quadros e segundo especial com a folha 9.
- O boneco cinza do agarrão foi apagado por cor. Na K-1NA, que tem camisa branca da cor do boneco, o meio do agarrão usa golpes dela.
- **Configuração comum** `padrao6()` em `js/novos.js`, com o mesmo formato para todos e pesos de tempo (o impacto segura na tela).
- **Motor**: segundo especial com **baixo + ESP** (`esp2`), e a CPU também usa. Tela de comandos atualizada.
- `sw.js` com os arquivos novos e versão `arena-v4.13.0`.

**Antes x Depois**
- Antes: os 8 eram desenhados por código e tinham um especial só.
- Depois: arte desenhada com 6 quadros por golpe, final de 24 quadros, segundo especial e pose de derrota.

**Grau de evolução:** grande — 8 lutadores de uma vez saíram do desenho por código. Medido: teste de luta automático dos 8 sem falha (FALHAS 0) e 56 capturas no jogo sem erro e sem arquivo faltando.

**Pendente**
- Ainda desenhados por código (4): Lua, Maré, Vlad e Faísca.
- Segunda roupa dos 8 (com sprite, a troca de roupa fica desligada).

## v4.12.0 — 21/12/2026 — Lili HD com as folhas KOF 01-10 (12 quadros)

**O que foi feito**
- Lili HD (DLC) com as 10 primeiras folhas de 12 quadros (`ferramentas/montar_lili_hd.py`):
  - parado e andar para frente com 12 quadros;
  - andar para trás com o andar para frente tocado ao contrário, porque a folha 3 veio igual à 2;
  - pulo de 5+3 quadros, agachar, defesa em pé e agachada entrando na guarda;
  - jab e chute fraco de 6 quadros, soco agachado de 6 e soco forte cruzado de 12;
  - chute forte alto de 12 quadros: a folha 10 veio fora da grade (7+5) e foi separada pelas peças do desenho.
- Pesos de tempo nos golpes de 12 quadros: o impacto segura mais tempo.
- **Motor**: animação `andaTras`, usada quando o lutador anda de costas para o rival.
- `sw.js` com os arquivos novos e versão `arena-v4.12.0`.

**Antes x Depois**
- Antes: a Lili HD tinha 12 quadros só no parado e no chute forte.
- Depois: a movimentação básica e os golpes fracos e fortes têm 12 quadros (ou 6 nos fracos), e ela recua andando para trás.

**Grau de evolução:** pequeno — é um passo da Lili HD dentro da DLC. Medido: luta automática no DLC sem erro e sem arquivo faltando; 10 capturas conferidas.

**Pendente**
- Folhas KOF 11-26 (uppercut, rasteira, no ar, giratório, especiais, dano, queda, agarrão, vitória, derrota e efeitos).

## v4.11.0 — 21/12/2026 — DLC: Lili HD no nível KOF 2000 (teste)

**O que foi feito**
- Novo menu **Jogar > DLC** com a **Lili HD**: luta contra a Lili gótica HD, em arena sorteada.
- **Tela com o dobro de pixels** só no modo DLC (`RES=2` em `js/motor.js`). O jogo normal continua com `RES=1`.
- **Sprites com `res:2`**: o lutador HD tem o dobro de pixels e aparece maior na tela (124 px de altura nos sprites, perto da proporção do KOF). Os retratos, a posição da cabeça e os textos flutuantes também respeitam o `res`.
- **Lili HD** (`assets/sprites/lili_hd/`, 37 tiras + versão gótica, `ferramentas/montar_lili_hd.py`):
  - parado de 12 quadros e chute forte alto de 12 quadros, das folhas de teste 6x2;
  - o resto das folhas 6x4, refeitas no tamanho grande;
  - o chute forte segura no impacto (pesos de tempo).
- **Faísca HD** de 12 quadros (`assets/sprites/faisca_hd.png`), usada nos acertos do modo DLC.
- Lutadores extras (fora da seleção) entram pela lista `EXTRAS` (`js/lutadores.js`).
- `sw.js` com os arquivos novos e versão `arena-v4.11.0`.

**Antes x Depois**
- Antes: todos os lutadores tinham uns 48 px de altura numa tela de 160 px.
- Depois: no DLC, a Lili aparece com o dobro de detalhe e maior na tela, como no KOF. O jogo normal não mudou.

**Grau de evolução:** médio — é um modo de teste com uma personagem, mas abriu o caminho técnico para o jogo todo em HD. Medido: luta automática no DLC sem erro e sem arquivo faltando; teste de luta do modo normal sem falha (FALHAS 0).

**Pendente**
- Quando chegarem as 26 folhas de 12 quadros da Lili, trocar as tiras da Lili HD.
- Decidir se o jogo todo passa para HD.

## v4.10.0 — 21/12/2026 — Lili refeita com 6 quadros por golpe e tempo por quadro no motor

**O que foi feito**
- Lili refeita do zero com as 8 folhas 6x4 da ficha em PDF (`ferramentas/montar_lili6.py`). Foram 39 tiras, todas também na versão gótica.
- Ações com 6 quadros: parado, andar, jab, cruzado, soco baixo, uppercut, chute, chute alto, rasteira, chute giratório, soco no ar, voadora, golpe final do combo, Grito Fofo, dano, tonta, queda, levantar, 2 provocações, vitória e derrota.
- Solo Infernal com 24 quadros (era 12).
- Agarrão com o boneco cinza apagado.
- Movimento novo: chute giratório (para cima + chute). O fim do combo virou o soco com explosão rosa.
- **Motor** (`js/motor.js`): tempo por quadro. A animação aceita um 5º item com o peso de cada quadro (`qAnim`). O quadro do impacto fica mais tempo na tela e a preparação é rápida, e o acerto acontece no quadro do impacto (`ativo:[2,4]`). Vale para qualquer lutador que receber pesos; os outros continuam iguais.
- `sw.js` com os arquivos novos e versão `arena-v4.10.0`.

**Antes x Depois**
- Antes: Lili com 3 ou 4 quadros por golpe, de folhas com desenho um pouco diferente entre si; todos os quadros duravam o mesmo tempo.
- Depois: 6 quadros por golpe, o mesmo desenho em todas as folhas, e o golpe "segura" no impacto, como nos jogos de arcade.

**Grau de evolução:** médio — a Lili já estava completa, mas ficou bem mais fluida, e o motor ganhou o tempo por quadro, que serve para todos. Medido: teste de luta automático sem falha (FALHAS 0), 28 capturas da Lili no jogo sem erro e sem arquivo faltando.

**Pendente**
- Aplicar os pesos de tempo nos outros lutadores.
- Folhas 6x4 dos outros personagens.

## v4.9.0 — 20/12/2026 — Padre e Brasa com a arte das fichas em PDF

**O que foi feito**
- Imagens tiradas das 2 fichas em PDF: 9 folhas do Padre e 10 do Brasa. Recorte e montagem em `ferramentas/montar_padre_brasa.py`.
- **Padre Ernesto / Fray Trovão** (39 tiras):
  - parado, andar, pulo, defesa, dano, nocaute, levantar, tonto, 2 provocações, vitória e derrota (máscara torta);
  - socos (jab, cruzado, Gancho do Trovão, baixo, uppercut, no ar) e chutes (frontal, forte, alto, rasteira, voadora, no ar), com o Chute do Trovão giratório no fim do combo;
  - Bênção Voadora com rastro dourado, Juízo Final em 12 quadros, reza da Fé Inabalável e agarrão da cruz gigante (puxa, ergue a cruz, desce na cabeça, impacto, sinal da cruz).
- **2ª chance do Padre**: todas as tiras ganharam versão de máscara dourada. O parado, a vitória e os golpes da folha 9 usam os quadros dourados desenhados.
- **Tenente Brasa** (39 tiras):
  - parado (com respiração), andar, pulo, defesa, dano, nocaute, levantar, tonto, 2 provocações, vitória e derrota (boné encharcado);
  - socos, Ombrada de Resgate correndo, Machado Antiaéreo, chutes e o Machado Giratório no fim do combo;
  - Jato de Mangueira, Resgate Total em 12 quadros (escada, machadada, jato gigante) e agarrão de resgate no ombro (põe no ombro, gira e arremessa).
- **Motor**:
  - a reza da passiva usa a animação `reza` quando o lutador tem uma;
  - especial do tipo salto passou a funcionar com sprites (Bênção Voadora).
- `sw.js` com os arquivos novos e versão `arena-v4.9.0`.

**Antes x Depois**
- Antes: Padre e Brasa eram desenhados por código.
- Depois: os dois têm arte desenhada em todas as ações, com efeitos de luz, água e machado nos quadros.

**Grau de evolução:** grande — 2 lutadores saíram do desenho por código para a arte completa. Medido: teste de luta automático com os dois sem falha (FALHAS 0) e 40 capturas no jogo sem erro.

**Pendente**
- Brasa sem camisa na 2ª chance: a ficha tem só 4 quadros sem camisa, então ele continua com a farda.
- Entrada com batina do Padre e as entradas do Brasa (corda e escada) ainda não são usadas.
- Ainda desenhados por código (12): Durango, Muralha, K-1NA, Otávio, Dita, Jaguar, MC, Dino, Lua, Maré, Vlad e Faísca.

## v4.8.0 — 20/12/2026 — Lili completa, Valentina completa, agarrão da Bella e pose de derrota

**O que foi feito**
- 15 folhas novas recortadas (`ferramentas/cortar.py`, `oponente.py`, `reduz.py`, `montar_lote_20dez.py`).
- Boneco de sombra apagado por cor (Lili e Bella) e pela posição em cada quadro (Valentina, porque o boneco tem a mesma cor da calça dela).
- **Lili** (26 tiras novas, cada uma também na versão gótica): pulo, soco e chute no ar, defesa em pé e agachada, dano, queda, caída, levantar, tonta, 3 provocações sorteadas, vitória, derrota, especial Grito Fofo com o brilho, final Solo Infernal em 12 quadros e agarrão (pega, ergue, segura, bate no chão, arremessa).
- **Lili**: quadro alargado de 96 para 128 px, para o brilho do especial e do final não cortar.
- **Valentina** (forma normal): defesa em pé e agachada, dano, nocaute, caída, levantar, tonta, vitória, 2 provocações novas (reverência e pose confiante), derrota e agarrão (pega, ergue, segura no alto, arremessa, volta para a guarda).
- **Valentina súcubo**: socos e chutes com asas (jab, gancho, direto, uppercut, chute frontal, circular, alto, baixo e giratório).
- **Bella**: agarrão novo sem a sombra — abraça, põe no ombro, tira selfie, arremessa e faz selfie de vitória.
- **Motor** (`js/motor.js`): novo estado `derrota`. No fim do round, quem perdeu e tem essa animação senta ou deita derrotado, enquanto o vencedor comemora.
- `sw.js` com os arquivos novos e versão `arena-v4.8.0`.

**Antes x Depois**
- Lili: antes só tinha arte para parada, andar, soco, chutes, dano e queda; o resto reaproveitava o soco. Depois: todas as ações têm desenho próprio.
- Valentina: antes a forma normal usava quadros do final para cair e vencer, e a súcubo batia sem asas. Depois: tudo com quadro próprio.
- Bella: antes o agarrão tinha 2 quadros. Depois: 6.
- Fim do round: antes o perdedor ficava deitado. Depois: Lili e Valentina mostram a pose de derrota.

**Grau de evolução:** grande — 2 lutadoras ficaram completas e o jogo ganhou a pose de derrota. Medido: teste de luta automático com Lili, Valentina e Bella sem falha (FALHAS 0) e 49 capturas no jogo sem erro.

**Pendente**
- Pose de derrota dos outros lutadores; segunda roupa de Barto, Bongo, Zorg, Valentina e Bella.
- Quadros de prensa no chão do agarrão da Valentina e alguns abraços da Bella não usados (boneco na frente do corpo).
- `montar_barto_lili.py` agora gera a Lili em 96 px; não rodar de novo sem ajustar.

## v4.7.2 — 20/12/2026 — Agarrão do Bongo com a arte nova

**O que foi feito**
- Folha de agarrão do Bongo (4x4) recortada: o boneco de sombra preto foi apagado por cor e o Bongo foi reduzido na mesma escala das outras folhas, com o contorno escuro refeito (`ferramentas`/`bongo2/montar.py`, `assets/sprites/bongo/ag*.png`).
- 6 quadros usados: pega (G0), levanta (G9), prensa no alto (G10), bate no chão (G4), arremessa (G11) e comemora (G15).
- `js/novos.js`: Bongo ganhou `agSeq`, `agJoga` e `agFim`.
- `js/motor.js`: novo campo `agFim` (pose de comemoração depois do arremesso, para qualquer lutador que tiver).
- `sw.js` com os novos arquivos (41 tiras do Bongo) e versão `arena-v4.7.2`.

**Antes x Depois**
- Antes: o agarrão do Bongo usava quadros de soco e chute.
- Depois: ele pega, ergue o oponente acima da cabeça, bate no chão, arremessa e comemora com o punho para cima.

**Grau de evolução:** pequeno — um golpe de um lutador ganhou arte própria. Teste de luta no navegador sem erro (`ultimoErro` vazio).

**Pendente**
- Quadros de abraço (G1, G5–G7, G12–G14) não usados: o boneco de sombra fica na frente do Bongo e não dá para separar.
- Segunda roupa do Bongo; diferença de tom entre as folhas.

## v4.7.1 (2026-12-20): Bongo refeito com as folhas novas
**O que foi feito**
- Bongo trocado pelas 8 folhas novas do Leonardo: 73 quadros em 35 tiras (`assets/sprites/bongo/`, quadro 128x84, ~54 px); as 6 tiras antigas (geradas no Figma) saíram
  - Parado de professor (ajeita os óculos), andar de 4, pulo, agachar, defesa, parry, dano, queda, levantar, tonto e vitória em 4 poses
  - Socos (jab, soco duplo, "DIRETO DE GORILA", soco baixo, uppercut e o fim "MARTELO DA SELVA") e chutes de verdade (frontal, lateral, alto, rasteira, voadora); soco e chute no ar separados
  - Especial "Bate no Peito" com a folha nova (bate, ruge e soca o chão soltando a onda)
  - Final "REI DA SELVA" em 12 quadros: pega fogo, pula, soca o chão, cipós e bananas e o trono de banana
  - 3 provocações sorteadas (come a banana e joga a casca, ajeita os óculos de braços cruzados, bíceps)
- `ferramentas/montar_bongo.py`; sw.js arena-v4.7.1; APK 4.7.1 (versionCode 15)

**Antes x Depois**
- Antes: Bongo com 16 quadros e chute usando o soco. Depois: lutador completo como os outros desenhados.

**Grau de evolução: médio.** Troca de arte de um lutador que já existia, agora completo. Teste automático com todos os golpes (Bongo e Barto): 0 falhas.

**Pendente**
- Agarrão do Bongo (não veio folha; usa os golpes) e 2ª roupa

## v4.7.0 (2026-12-20): Bella desenhada, soco no ar e retratos corrigidos
**O que foi feito**
- Bella com sprites desenhados a partir das 11 folhas do Leonardo: 77 quadros em 36 tiras (`assets/sprites/bella/`, quadro 128x64, ~47 px)
  - Respiração com o celular, andar/correr, pulo, agachar, defesa, parry, dano alto e baixo, queda, levantar, tonta, vitória e 3 provocações sorteadas
  - Socos: direto, um-dois, soco correndo, soco baixo agachada, uppercut e o fim "MARTELADA FITNESS"; chutes: frontal, lateral, alto, rasteira, voadora e chute aéreo
  - Soco no ar com a folha de socos no ar
  - Selfie Flash (o flash do celular) e o final VIRALIZOU! em 12 quadros (corações, likes e play explodindo)
  - Agarrão: avança e arremessa por cima da cabeça (o boneco de sombra foi apagado e o contorno dela redesenhado)
- Motor: golpe aéreo por botão (`aereo_soco` / `aereo`), vale para qualquer lutador que tiver as duas folhas
- Retratos da seleção acertados para Barto, Zorginho, Valentina e Bella (antes mostravam o chapéu ou cortavam o rosto)
- `ferramentas/montar_bella.py`; sw.js arena-v4.7.0 (+36 arquivos); APK 4.7.0 (versionCode 14)

**Antes x Depois**
- Antes: Bella montada por código. Depois: desenhada, com soco e chute no ar diferentes.

**Grau de evolução: grande.** Sexto lutador novo desenhado (Lili, Bongo, Barto, Zorginho, Valentina, Bella). Teste automático com todos os golpes (Bella, Valentina e Lili): 0 falhas.

**Pendente**
- Agarrão da Bella sem os quadros de clinch, esmagar e selfie com o adversário (o boneco de sombra tem a mesma cor da legging dela)
- Quadros de derrota e de "derrubou o celular" ainda sem momento no jogo

## v4.6.0 (2026-12-20): Valentina desenhada (forma normal e súcubo)
**O que foi feito**
- Valentina com sprites desenhados a partir das 12 folhas do Leonardo: 85 quadros (`assets/sprites/valentina/`, quadro 144x72, ~50 px)
  - Forma normal: respiração com a faísca rosa na mão, andar, pulo, socos (direto, soco giratório, direto longo, uppercut), chutes (chute, giratório, alto, rasteira, voadora, aéreo) e o fim de combo "CHUTE DA NOITE"
  - Especial novo "Faísca Rosa": ela junta a energia e solta uma bolinha rosa com rastro (antes era o beijo de coração)
  - Final "EXPLOSAO ROSA" em 12 quadros: chão pega fogo, bola gigante sobre a cabeça, raio rosa que cresce e a explosão, terminando exausta
  - Súcubo (passiva dos corações): chifres, asas e rabo em parado, andar (voando), defesa, dano, queda, levantar, tonto, provocação, vitória, especial com o raio triplo e um final próprio (transformação, raio e voo com coração)
- Motor: a 2ª forma pode ter só parte dos arquivos (`arqTrajeSo`); o resto usa os quadros da forma normal. Projétil novo `faisca`
- Ferramentas: `folha.py` ganhou `quadros_grade` (corta em grade e tira o pedaço do vizinho, para asas que encostam) e âncora sem o rosa; `ferramentas/montar_valentina.py`
- sw.js arena-v4.6.0 (+42 arquivos); APK 4.6.0 (versionCode 13)

**Antes x Depois**
- Antes: Valentina e a súcubo montadas por código. Depois: as duas desenhadas, com especial e final novos.

**Grau de evolução: grande.** Primeira personagem com duas formas desenhadas. Teste automático com todos os golpes (Valentina, Zorginho e Barto): 0 falhas.

**Pendente**
- Folha do agarrão da súcubo (só chegou o print da conversa; hoje o agarrão usa os golpes)
- Forma normal sem quadros próprios de defesa, queda, KO e vitória (usei poses parecidas das outras folhas)
- Golpes da súcubo usam os quadros da forma normal

## v4.5.0 (2026-12-20): Zorginho desenhado
**O que foi feito**
- Zorginho com sprites desenhados a partir das 11 folhas do Leonardo (fundo preto): 82 quadros em 38 tiras (`assets/sprites/zorg/`, quadro 144x64, ~47 px de altura)
  - Respiração de 8 quadros, andar, pulo, agachar, defesa em pé e agachado, pose de parry, dano alto e baixo, queda, caído, levantando, tonto (olho espiral), vitória em 4 poses
  - Socos (direto, um-dois), "SOCO TENTACULO" (frente + soco, alcance longo), chutes, chute alto, rasteira, voadora, chute aéreo e o fim de combo "CHUTE ZETANIANO"
  - Especial novo "Cone Voador": puxa o cone do sobretudo e arremessa; o cone gira desenhado na tela (antes era o raio abdutor)
  - Agarrão: o tentáculo puxa o adversário, aperta, levanta, esmaga e arremessa por cima da cabeça
  - Final "NAVE-MAE" em 12 quadros: chão brilha, tentáculos sobem, a nave desce, abdução e explosão verde (o boneco-sombra do desenho foi apagado)
  - 5 provocações sorteadas (aponta e ri, cone e beijinho, joinha pra baixo, deitado de boa, dancinha)
- Motor: pose de parry (`anim.parry`), provocações sorteadas (`anim.provs`), final que corre por tempo (`finalTempo`), projétil com imagem (`forma:'img'`), carregamento das listas de animação (`animsDe`)
- Ferramentas: `folha.py` ganhou fundo preto (`tirar_preto`), quadros separados por peça do desenho (pontas que passam da divisão vêm junto) e âncora pelos pés marrons; `ferramentas/montar_zorg.py`
- sw.js arena-v4.5.0 (+39 arquivos); APK 4.5.0 (versionCode 12)

**Antes x Depois**
- Antes: Zorginho montado por código, com raio abdutor. Depois: desenhado, com cone, tentáculo, nave e 5 provocações.

**Grau de evolução: grande.** O lutador mais completo do jogo até agora (38 animações). Teste automático com todos os golpes (Zorginho, Barto, Lili, Bongo e Rubi): 0 falhas.

**Pendente**
- Pose de derrota no fim da luta (a folha tem 8 quadros de derrota; o jogo ainda não tem esse momento)
- Forma verdadeira do Zorginho (2ª roupa) com sprites

## v4.4.0 (2026-12-20): Barto desenhado, chutes da Lili e contorno do Bongo
**O que foi feito**
- Barto com sprites desenhados a partir das 5 folhas do Leonardo (30 poses, golpes, agarrão, especial e final): 39 quadros em `assets/sprites/barto/` (128x76, ~52 px de altura)
  - Golpes: direto, frigideirada, rolo de massa (frente), panelada baixa, frigideira para cima, chute, chute alto, voadora, rasteira e o combo final "ROLO DA MAMMA"
  - Defesa em pé e agachado, dano alto e baixo, queda, caído, tonto, provocação (frigideira em chamas), vitória
  - Agarrão em 3 tempos com quadros próprios: avança, frigideirada, chute, esmaga no chão e arremessa por cima do ombro
  - Especial "Frigideirada Giratória" com o giro de fogo; final "Banquete do Caos" com preparação, comida voando e explosão
- Lili: 5 tiras de chute novas (chute, chute alto, voadora, rasteira, meia-lua), também na roupa gótica (cores tiradas das folhas que já existiam)
- Bongo: contorno escuro desenhado de volta (tinha sumido no recorte) e quadro 112 px de largura para o rastro do gancho não ficar cortado
- Motor: `montarSprite()` aceita animações, golpes, agarrão (`agSeq`/`agJoga`), especial por tipo e final em quadros; o final avança quadro a quadro (`finalQ`)
- Ferramentas: `ferramentas/folha.py` (fundo branco, halo do JPEG, fundo preso dentro de anéis, redução, paleta única, contorno), `recortar_folhas_barto.py` (tira os textos "FRAME" e o boneco roxo do agarrão), `montar_barto_lili.py`
- sw.js arena-v4.4.0 (+41 arquivos); APK 4.4.0 (versionCode 11)

**Antes x Depois**
- Barto: antes montado por código; depois desenhado, com 31 animações próprias.
- Lili: antes chutava com os quadros de soco; depois tem chutes de verdade.
- Bongo: antes sem contorno e com o rastro do gancho cortado; depois com contorno e rastro inteiro.

**Grau de evolução: grande.** Primeiro lutador novo com agarrão, especial e final desenhados quadro a quadro. Teste automático com todos os golpes (Barto, Lili e Bongo): 0 falhas.

**Pendente**
- 2ª roupa do Barto e do Bongo com sprites
- Lili ainda sem quadros próprios de pulo, defesa, KO, vitória e provocação

## v4.3.0 (2026-12-20): Bongo com sprites desenhados
**O que foi feito**
- Folha de 16 quadros do Bongo gerada no Figma (gerador de imagem, plano Starter gratuito do Leonardo, 1 imagem) e convertida em sprites, como a Lili
- O gerador ignorou o fundo transparente e fez um fundo marrom com brilho: novo `ferramentas/recortar_fundo.py` recorta crescendo só pelo fundo liso e parando no contorno do desenho
- `ferramentas/fatiar_folha.py` agora recebe entrada, saída e altura por argumento; Bongo com ~54 px (maior que a Rubi)
- Folhas em `assets/sprites/bongo/` (idle, walk, punch, hurt, fall, crouch); `NOVOS.bongo.sprites` em `novos.js`
- `montarSprite()` passou a usar o alcance extra de cada lutador e o combo final vale para todo lutador com sprites
- sw.js arena-v4.3.0; APK 4.3.0 (versionCode 10)

**Antes x Depois**
- Antes: Bongo montado por código. Depois: Bongo desenhado (óculos, gravata-borboleta, músculos, gancho com rastro).

**Grau de evolução: médio.** Segundo lutador novo com arte desenhada. Teste automático com todos os golpes: sem erro.

**Pendente**
- Mesmas poses que faltam na Lili (chute, pulo, defesa, especial, KO, vitória, provocação) e a 2ª roupa (sem óculos, modo selvagem)

## v4.2.0 (2026-12-20): Lili com sprites desenhados (arte do Leonardo)
**O que foi feito**
- A Lili deixou de ser gerada por código: a folha de 16 quadros enviada pelo Leonardo virou sprites do jogo, como os 5 originais
  - recorte dos 16 quadros (384x256), redução para ~47 px de altura, paleta única de 28 cores, limpeza de pixel solto e alinhamento pelos pés (`ferramentas/fatiar_folha.py`)
  - folhas em `assets/sprites/lili/`: idle (4), walk (4), punch (4), hurt (2), fall (1), crouch (1)
  - versão gótica (troca no meio da vida) recolorindo só os tons de rosa para preto, roxo e vinho: `gotica_*.png`
- O motor passou a aceitar troca de roupa para lutadores com sprites (`arqTraje` em `motor.js`: carga, `trocarTraje`, `novoRound`)
- `montarSprite()` em `novos.js` monta a ficha de luta da Lili no formato dos originais; golpes por direção via `golpesDirecionais('lili')`. Ficha, especial, passiva Modo Rock, final e agarrão mantidos
- O código do protótipo 4.1.1 continua no `boneco.js` (não é mais usado pela Lili)
- sw.js arena-v4.2.0; APK 4.2.0 (versionCode 9)

**Antes x Depois**
- Antes: Lili montada por código (cápsulas + cabeça pixel a pixel).
- Depois: Lili com a arte desenhada, no mesmo nível da Rubi e do Punk.

**Grau de evolução: médio.** Primeiro lutador novo com arte desenhada. Teste automático com todos os golpes, especial, agarrão, parry e final: sem erro.

**Pendente**
- A folha tem só parado, andando, soco e dano: chute, pulo, defesa, especial, KO deitada, vitória e provocação ainda reaproveitam esses quadros. Faltam quadros desenhados para esses movimentos

## v4.1.1 (2026-12-20): protótipo artístico da Lili (recebido do Leonardo)
**O que foi feito** (código recebido no pacote "Arena de Luta v4.1.1 teste Lili", aplicado sem mudanças em `js/boneco.js` e `js/novos.js`)
- Poses exclusivas da Lili (`ANIM_LILI` + `BONECO.animacoes(ap)`): idle com 6 quadros, caminhada, soco, soco2, gancho, chute, especial com 5 quadros e brilho, vitória e provocação
- Mechas do cabelo com movimento secundário (`cabeloVento`) sincronizado às poses; maria-chiquinhas em duas partes
- Vestido, corpete, gola, laços, babados e brilhos refinados (`detalhe:'lili'`); luvas rosa
- Mantidas as chaves de animação, os intervalos ativos e os atributos de combate; os outros 24 lutadores não mudaram
- sw.js arena-v4.1.1; APK 4.1.1 (versionCode 8)

**Antes x Depois**
- Antes: a Lili usava as mesmas poses genéricas dos 20.
- Depois: a Lili tem poses próprias com antecipação, balanço de cabelo e saia, e mais detalhe na roupa.

**Grau de evolução: pequeno.** Só a Lili mudou. Teste automático com a Lili (todos os golpes, especial, agarrão, parry, final) e as duas roupas: sem erro.

**Pendente**
- Aplicar o mesmo tratamento nos outros 19, se o Leonardo aprovar o resultado

## v4.1.0 (2026-12-20): os 20 novos refeitos no padrão da Rubi e do Punk
**O que foi feito**
- Estudo dos sprites originais (Rubi usa 10 cores, rosto de ~6x6 pixels sem contorno, cabelo grande em 3 tons, borda no tom mais escuro de cada material) e o desenhista (`js/boneco.js`) passou a seguir o mesmo padrão:
  - corpo compacto (~48 px), postura de briga em três quartos com os punhos no rosto, ombro, antebraço grosso, bota alta;
  - 3 tons por material com sombra puxada para o roxo e luz para o amarelo; sem contorno preto (a borda é o tom escuro do próprio material);
  - dobras na calça, vinco no joelho, brilho no cabelo, gola.
- **Cabeças desenhadas pixel a pixel** para os 20 (`js/cabecas.js`), incluindo as versões da segunda roupa (Lili gótica, Padre de batina, Zorginho alienígena, Dino de frango, Valentina súcubo, sem chapéu ou com faixa na testa). As cores vêm da roupa de cada um e a cabeça gira com o corpo por Scale2x, sem estragar o pixel
- Retratos da seleção, do placar e da galeria recortam a cabeça nova
- sw.js arena-v4.1.0; APK 4.1.0 (versionCode 7)

**Antes x Depois**
- Antes: bonecos altos e finos, de perfil, sombra de tubo e contorno preto; rosto quase invisível.
- Depois: mesmo tamanho, paleta e postura dos 5 originais; rostos com olhos, bigode, batom, máscara e chapéu desenhados à mão.

**Grau de evolução: médio.** Mudou o visual dos 20 lutadores; a jogabilidade é a mesma da 4.0. Teste automático com 7 lutadores que trocam de roupa: sem erro.

**Pendente**
- Os corpos ainda são montados por código (só as cabeças são pixel a pixel). Próximo passo, se o Leonardo quiser: tronco e roupa pixel a pixel também

## v4.0.0 (2026-12-20): 20 lutadores novos, 5 arenas e sistema de luta completo
**O que foi feito**
- **20 lutadores novos** (total 25), desenhados por código em pixel art (`js/boneco.js` + `js/novos.js`): Lili Corvo, Chef Bartô, Durango Reis, Valentina Vênus, Sargento Muralha, Padre Ernesto / Fray Trovão, Bongo, K-1NA, Dr. Otávio, Zorginho, Dona Dita, Mestre Jaguar, MC Paredão, Dino, Madame Lua, Tenente Brasa, Capitã Maré, Bella Shape, Conde Vlad e Dra. Faísca. Cada um tem ficha, história, falas, especial comum, especial final, passiva, agarrão temático e segunda roupa
- O desenhista monta um esqueleto em três quartos e pinta cada parte com 3 tons (sombra puxada para o roxo, luz para o amarelo) e borda do próprio material, no mesmo tamanho e postura da Rubi e do Punk. São 26 animações por lutador
- **Troca de roupa**: na 2ª chance (2º round); a Lili vira gótica com metade da vida; o Padre chega de batina e arranca antes do FIGHT; a Valentina vira súcubo; a fantasia do Dino rasga e por baixo tem uma de frango
- **Passivas novas**: Modo Rock (notas por missões, arena vira show), Súcubo (corações), Seis Balas, Mise en Place, Ordem Unida, Fé Inabalável, Banana Power, Aprendizado de Máquina, Objeção, Tentáculos, Cafuné, Axé, Batida Perfeita, Fantasia Acolchoada, Previsão, Adrenalina, Saque, Engajamento, Sede Noturna, Invenção
- **Especiais com projéteis** (grito, beijo, laço que puxa, granada, laser, papéis, raio abdutor, chinelo que volta, onda de som, bola de cristal, jato de água, âncora, flash, morcegos, poção), que se anulam quando se cruzam
- **5 arenas novas desenhadas por código** (`js/arenas.js`): Show de Rock, Cantina do Bartô, Quermesse da Paróquia (com ringue), Pelourinho ao Entardecer e Laboratório da Dra. Faísca, com efeitos (luzes, fumaça, fogo, fogos de artifício, bolhas, faíscas). **Tela de escolha de arena** antes da luta, com miniaturas e opção aleatória
- **Sistema de luta**: golpes por direção (baixo = soco baixo e rasteira que derruba, cima = gancho e chute alto que jogam para o alto, frente = golpe forte com avanço); **combos** alternando soco e chute, com rota que muda o golpe e um finalizador com nome no 4º acerto; cancelamento ao acertar; dano diminui no combo longo; **agachar**; **defesa** que segura com dano mínimo e gasta a **barra de guarda** (quebra e deixa tonto); defesa alta e baixa; **botão PARRY** (acerto: sai do combo e atordoa o rival; erro: próximo golpe é CRÍTICO); **derrubadas** com levantar; malabarismo no ar
- **Punk só de socos**: o botão vira DIRETO, com Cruzado, Ombrada, Soco no Estômago, Martelada e Pancada do Viaduto
- **Agarrão animado**: puxa, 3 golpes de verdade com o rival recuando, arremesso por cima do ombro com giro e pancada no chão, com objeto temático de cada lutador (bolo na cara, cruz gigante, laço, beijos, choque, contrato, papagaio, fone gigante...)
- **Conversas antes da luta** com 20 pares novos (sérias ou bem safadas) e **reações** (nariz sangrando, braveza, vergonha, corações, suor); balões com quebra de linha
- Seleção em grade com os 25; rival da CPU usa direções, combos, defesa baixa, parry e especiais de longe; arcade com 8 lutas
- sw.js arena-v4.0.0; APK 4.0.0 (versionCode 6)

**Antes x Depois**
- Antes: 5 lutadores, 1 arena, soco/chute fixos, defesa absoluta, agarrão com o rival parado e só faíscas.
- Depois: 25 lutadores, 6 arenas com escolha, golpes por direção, combos com rota, guarda que quebra, parry com crítico, derrubadas e agarrões animados.

**Grau de evolução: grande.** O jogo passou de 5 para 25 lutadores e de 1 para 6 arenas, e o sistema de luta ganhou profundidade. Teste automático: os 25 lutadores usaram todos os golpes, especial, agarrão, provocação, parry e final contra a CPU sem erro (depois de corrigir um travamento em 6 deles). Medido no navegador: a geração de cada lutador leva de 20 a 60 ms. FPS no celular não foi medido.

**Pendente**
- Os 20 novos são desenhados por código: estão no mesmo tamanho, paleta e postura dos originais, mas com menos detalhe do que a arte feita à mão. Seguir refinando com o retorno do Leonardo
- Modos História e Desafios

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
