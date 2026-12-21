// ================= LUTADORES: dados, histórias e personalidade =================
// anim: [arquivo, quadros, fps, repete]   golpe: ativo=[quadro inicial, quadro final), alc=alcance à frente (px)
// Falas que aparecem em balão (fonte pixel): só MAIÚSCULAS, sem acento.
'use strict';
const LUTADORES={
  rubi:{nome:'RUBI', nomeCompleto:'Rubi Ferraz', titulo:'A Rainha da Rua', estilo:'BRIGA DE RUA', cores:['#9ad0ff','#3a8cff'], moldura:'#3a6cff',
    pasta:'rubi', fw:96, fh:63, ax:46, ay:63, nat:1, rosto:[36,14], vel:62, pulo:215, puloPorVel:true, koGira:true,
    anim:{idle:['idle',4,7,1], anda:['walk',10,15,1], pulo:['jump',4,7], dano:['hurt',2,8], ko:['hurt',2,8]},
    golpe:{soco:{anim:['jab',3,16],ativo:[1,3],alc:38,dano:4,atord:.26,emp:40},
           soco2:{anim:['punch',3,13],ativo:[1,3],alc:40,dano:7,atord:.34,emp:70},
           chute:{anim:['kick',5,15],ativo:[3,5],alc:36,dano:9,atord:.42,emp:95,forte:1},
           aereo:{anim:['jump_kick',3,10],ativo:[1,3],alc:30,dano:8,atord:.4,emp:80,forte:1,ar:1},
           esp:{anim:['dive_kick',5,11],ativo:[3,5],alc:42,dano:15,atord:.7,emp:170,forte:1,esp:1,salto:[150,-155]}},
    poses:['idle','jab','punch','kick','dive_kick','idle'],
    ficha:{Idade:'24 anos', Altura:'1,68 m', Origem:'Vila Ferrugem', Gosta:'Pão na chapa, motoca e novela mexicana', Odeia:'Valentão e quem dá spoiler', Segredo:'Chora em todo final de novela e jura que é alergia.'},
    historia:'Rubi cresceu nos becos da Vila Ferrugem e virou a protetora do bairro: agiota, valentão e dono de bar folgado já levaram voadora dela. Tem pavio curtíssimo e mão pesada, mas larga tudo às nove da noite para ver a novela. Vive dando fora no Tora, que insiste em mandar poesia ruim para ela.',
    frases:{intro:['BORA RESOLVER ISSO!','VAI CHORAR, E?'], prov:['VEM QUE TEM!','TA COM MEDO?','MINHA AVO BATE MAIS!'], vitoria:['FICA ESPERTO NA PROXIMA.','E ISSO AI, VILA FERRUGEM!'], agarrao:'SEGURA ESSA!'},
    final:{nome:'TEMPESTADE RUIVA', cor:'#ff6a2a'},
    passiva:{id:'furia', nome:'Fúria Ruiva', desc:'Com menos de 35% de vida o cabelo pega fogo: +30% de dano e mais velocidade.'}},
  punk:{nome:'PUNK', nomeCompleto:'Brutus "Punk" Malaquias', titulo:'O Terror do Viaduto', estilo:'BRIGAO', cores:['#ffb09a','#e8402a'], moldura:'#e83a2a',
    pasta:'punk', fw:96, fh:63, ax:46, ay:63, nat:-1, rosto:[30,10], vel:52, pulo:200,
    anim:{idle:['idle',4,6,1], anda:['walk',4,8,1], pulo:['idle',1,1], dano:['hurt',2,9], ko:['hurt',4,7]},
    golpe:{soco:{anim:['punch',3,11],ativo:[2,3],alc:38,dano:7,atord:.34,emp:70},
           soco2:{anim:['punch',3,9],ativo:[2,3],alc:40,dano:9,atord:.4,emp:95,forte:1},
           chute:{anim:['punch',3,8],ativo:[2,3],alc:40,dano:10,atord:.45,emp:110,forte:1},
           aereo:{anim:['punch',3,10],ativo:[2,3],alc:34,dano:8,atord:.4,emp:80,ar:1},
           esp:{anim:['punch',3,6],ativo:[2,3],alc:44,dano:15,atord:.7,emp:170,forte:1,esp:1,arranque:190}},
    poses:['idle','punch','idle','walk'],
    ficha:{Idade:'31 anos', Altura:'1,85 m', Origem:'Debaixo do Viaduto Norte', Gosta:'Heavy metal, moto barulhenta e... gatinhos', Odeia:'Polícia, segunda-feira e cachorro que late para gato', Segredo:'Tem 7 gatos em casa, todos com nome de banda de metal, e tricota casinhas para eles.'},
    historia:'Ex-segurança de boate, Brutus cobra "pedágio" de quem passa pelo viaduto e já mandou meio bairro para o hospital. É grosso, mau e não tem paciência para ninguém. Ninguém sabe que, em casa, ele faz voz fininha para conversar com os sete gatos. Se alguém descobrir, ele nega até o fim. Na provocação, às vezes a foto de um gato cai do bolso.',
    frases:{intro:['PEDAGIO. AGORA.','VOU TE AMASSAR!'], prov:['VEM, PALITO!','...NAO VIU NADA!','QUE FOTO? NAO TEM FOTO!'], vitoria:['PROXIMO!','HORA DE DAR RACA... DE IR EMBORA.'], agarrao:'ISSO E PELOS MEUS GAT... NADA!'},
    final:{nome:'PANCADARIA TOTAL', cor:'#ff3a2a'},
    passiva:{id:'casca', nome:'Casca Grossa', desc:'A cada 6 segundos ganha uma casca: o próximo golpe recebido tira só metade e não o atordoa.'}},
  kaze:{nome:'KAZE', nomeCompleto:'Kaze Tsukimori', titulo:'O Samurai do Vento', estilo:'SAMURAI', cores:['#ffb0c0','#e8304a'], moldura:'#c8203a',
    pasta:'kaze', fw:200, fh:200, ax:99, ay:122, nat:1, rosto:[90,72], vel:58, pulo:210,
    anim:{idle:['idle',8,10,1], anda:['run',8,12,1], sobe:['jump',2,8,1], desce:['fall',2,8,1], dano:['take_hit',4,12], ko:['death',6,9]},
    golpe:{soco:{anim:['attack1',6,16],ativo:[4,6],alc:60,dano:7,atord:.36,emp:70,corte:1},
           soco2:{anim:['attack2',6,16],ativo:[4,6],alc:62,dano:9,atord:.42,emp:95,forte:1,corte:1},
           chute:{anim:['attack2',6,14],ativo:[4,6],alc:62,dano:10,atord:.45,emp:100,forte:1,corte:1},
           aereo:{anim:['attack1',6,18],ativo:[4,6],alc:56,dano:8,atord:.4,emp:80,ar:1,corte:1},
           esp:{anim:['attack2',6,11],ativo:[3,6],alc:66,dano:15,atord:.7,emp:170,forte:1,esp:1,corte:1,arranque:210}},
    poses:['idle','attack1','idle','attack2','run'],
    ficha:{Idade:'29 anos', Altura:'1,76 m', Origem:'Vila de Tsukimori', Gosta:'Chá verde, meditação e o grupo de idols Estrelinhas Cadentes', Odeia:'Desonra e quem fala durante o show', Segredo:'Guarda um bastão de luz das Estrelinhas Cadentes dentro da bainha da espada.'},
    historia:'Último guardião de uma escola de esgrima esquecida, Kaze viaja desafiando lutadores para provar que a honra ainda existe. Sério, educado e de poucas palavras... até alguém tocar uma música das Estrelinhas Cadentes. Aí ele sabe a coreografia inteira, grita o nome de cada integrante e chora no final.',
    frases:{intro:['HONRA E LAMINA.','QUE VENCA O MAIS DIGNO.'], prov:['RESPIRA. CORTA.','ESTRELINHAS, EU AMO VOCES!','...'], vitoria:['A HONRA PREVALECE.','ESSA VITORIA E PRA VOCES, ESTRELINHAS!'], agarrao:'CORTE DE HONRA!'},
    final:{nome:'VENTO DIVINO', cor:'#c8f0ff'},
    passiva:{id:'vento', nome:'Vento Cortante', desc:'A cada 3 cortes acertados, o próximo golpe solta uma lâmina de vento que voa até o inimigo.'}},
  kage:{nome:'KAGE', nomeCompleto:'Kage (só Kage)', titulo:'A Sombra Atrapalhada', estilo:'NINJA', cores:['#b0c4ff','#4a5ae8'], moldura:'#3a48c8',
    pasta:'kage', fw:200, fh:200, ax:100, ay:128, nat:1, rosto:[93,66], vel:66, pulo:225,
    anim:{idle:['idle',4,8,1], anda:['run',8,13,1], sobe:['jump',2,8,1], desce:['fall',2,8,1], dano:['take_hit',3,10], ko:['death',7,9]},
    golpe:{soco:{anim:['attack1',4,13],ativo:[2,4],alc:56,dano:6,atord:.32,emp:60,corte:1},
           soco2:{anim:['attack2',4,12],ativo:[2,4],alc:58,dano:8,atord:.4,emp:90,forte:1,corte:1},
           chute:{anim:['attack2',4,11],ativo:[2,4],alc:58,dano:9,atord:.44,emp:100,forte:1,corte:1},
           aereo:{anim:['attack1',4,14],ativo:[2,4],alc:52,dano:8,atord:.4,emp:80,ar:1,corte:1},
           esp:{anim:['attack2',4,8],ativo:[1,4],alc:62,dano:14,atord:.7,emp:170,forte:1,esp:1,corte:1,arranque:240}},
    poses:['idle','attack1','idle','attack2','run'],
    ficha:{Idade:'Ninguém sabe (nem ele)', Altura:'1,74 m', Origem:'Clã da Névoa Negra', Gosta:'Bomba de fumaça, entrada dramática e luz noturna', Odeia:'Escuro, galinha e silêncio constrangedor', Segredo:'Tem medo do escuro e dorme com a luz acesa.'},
    historia:'Kage é o ninja mais rápido do Clã da Névoa Negra e também o mais distraído. Já invadiu o castelo errado, já se escondeu atrás de uma vassoura e esqueceu a missão no meio do caminho. Fala sempre em sussurro dramático, some numa nuvem de fumaça... e tropeça logo em seguida. Ninguém sabe o rosto dele por baixo da máscara.',
    frases:{intro:['...','VOCE NAO ME VE...'], prov:['ESPERA, ERA HOJE?','SHHH...','ALGUEM ACENDE A LUZ?'], vitoria:['MISSAO... QUAL ERA MESMO?','SUMI! ...TO AQUI AINDA.'], agarrao:'AGARRAO DAS SOMBR... OPS!'},
    final:{nome:'MIL SOMBRAS', cor:'#a07aff'},
    passiva:{id:'sombra', nome:'Passo das Sombras', desc:'25% de chance de virar fumaça ao levar um golpe e reaparecer nas costas do inimigo.'}},
  tora:{nome:'TORA', nomeCompleto:'Tora Barreto', titulo:'O Tigre Exibido', estilo:'ESPADACHIM', cores:['#ffe08a','#e8a020'], moldura:'#c88a10',
    pasta:'tora', fw:126, fh:126, ax:71, ay:82, nat:1, rosto:[54,40], vel:60, pulo:215,
    anim:{idle:['idle',10,10,1], anda:['run',8,12,1], sobe:['going_up',3,10,1], desce:['going_down',3,10,1], dano:['take_hit',3,10], ko:['death',11,12]},
    golpe:{soco:{anim:['attack1',7,18],ativo:[4,6],alc:50,dano:7,atord:.36,emp:70,corte:1},
           soco2:{anim:['attack2',6,15],ativo:[3,4],alc:50,dano:8,atord:.42,emp:90,forte:1,corte:1},
           chute:{anim:['attack2',6,14],ativo:[3,4],alc:50,dano:9,atord:.44,emp:100,forte:1,corte:1},
           aereo:{anim:['attack1',7,20],ativo:[4,6],alc:46,dano:8,atord:.4,emp:80,ar:1,corte:1},
           esp:{anim:['attack3',9,15],ativo:[6,7],alc:54,dano:16,atord:.7,emp:180,forte:1,esp:1,corte:1,arranque:160}},
    poses:['idle','attack1','attack3','idle','attack2'],
    ficha:{Idade:'27 anos', Altura:'1,80 m', Origem:'Praia do Tigre', Gosta:'Espelho, academia, açaí e elogio', Odeia:'Camisa, gente séria e dia nublado', Segredo:'Escreve poesia (bem ruim) para a Rubi e nunca teve coragem de entregar.'},
    historia:'Campeão de esgrima de praia (ele jura que isso existe), Tora treina sem camisa "para pegar sol" e não perde uma chance de se exibir. Galanteador incorrigível, canta todo mundo e leva fora de todo mundo. Parece só um bobo vaidoso, mas é leal até o osso e fica mais perigoso quanto mais apanha.',
    frases:{intro:['OLHA ESSE ABDOMEN!','PREPARADO PRO SHOW?'], prov:['ME LIGA DEPOIS?','CUIDADO PRA NAO SE APAIXONAR','FLEXIONANDO...'], vitoria:['BONITO E CAMPEAO. INJUSTO, NE?','ALGUEM TIROU FOTO?'], agarrao:'UM ABRACO DO TIGRE!'},
    final:{nome:'GARRA DO TIGRE', cor:'#ffc81a'},
    passiva:{id:'sangue', nome:'Sangue Quente', desc:'Cada golpe recebido aumenta o dano dele em 6% (até +48%) até o fim do round.'}}
};

// ---------- golpes por direção e combos dos 5 lutadores originais
// pose: agacha (abaixa o corpo), estica (sobe no gancho), avanco (inclina para a frente)
// nivel: baixo (só defende agachado), alto (só defende em pé); efeito: lanca, derruba, dobra
const variar=(b,o)=>Object.assign({},b,o);
function golpesDirecionais(id,o){ const g=LUTADORES[id].golpe;
  g.soco_frente=variar(g.soco2,{arranque:160,pose:'avanco',arco:'reto',dano:g.soco2.dano+1,emp:120,forte:1});
  g.soco_baixo=variar(g.soco,{pose:'agacha',nivel:'baixo',arco:'baixo',dano:g.soco.dano-1,alc:g.soco.alc-2});
  g.soco_cima=variar(g.soco2,{pose:'estica',arco:'alto',efeito:'lanca',dano:g.soco2.dano,ar:1,atord:.5});
  g.chute2=variar(g.chute,{pose:'estica',arco:'alto',dano:g.chute.dano-1});
  g.chute_frente=variar(g.chute,{arranque:170,pose:'avanco',arco:'reto',dano:g.chute.dano+1,emp:140});
  g.chute_baixo=variar(g.chute,{pose:'agacha',nivel:'baixo',arco:'baixo',efeito:'derruba',dano:g.chute.dano-2});
  g.chute_cima=variar(g.chute,{pose:'estica',arco:'alto',efeito:'lanca',ar:1,dano:g.chute.dano});
  g.fim=variar(g.soco2,{pose:'avanco',arco:'giro',efeito:'derruba',dano:g.soco2.dano+5,arranque:120,forte:1,fim:1});
  for(const k in o) g[k]=variar(g[k]||g.soco,o[k]);
}
golpesDirecionais('rubi',{chute_frente:{anim:['jump_kick',3,10],ativo:[1,3],salto:[140,-120],ar:1,pose:null,arranque:0},
  fim:{anim:['dive_kick',5,11],ativo:[3,5],salto:[160,-150],ar:1,pose:null,arranque:0,dano:13,nome:'VOADORA RUIVA'}});
// Punk só bate com as mãos: o botão CHUTE vira outros socos
golpesDirecionais('punk',{
  chute:{anim:['punch',3,8],ativo:[2,3],alc:44,dano:10,atord:.45,emp:110,forte:1,pose:'avanco',arco:'reto',nome:'DIRETO'},
  chute2:{anim:['punch',3,10],ativo:[2,3],alc:40,dano:9,atord:.42,emp:90,arco:'giro',pose:'gira',nome:'CRUZADO'},
  chute_frente:{anim:['walk',4,14],ativo:[1,4],alc:30,dano:9,atord:.5,emp:150,arranque:240,pose:'avanco',efeito:'derruba',nome:'OMBRADA'},
  chute_baixo:{anim:['punch',3,9],ativo:[2,3],alc:36,dano:9,atord:.7,emp:60,pose:'agacha',efeito:'dobra',nome:'SOCO NO ESTOMAGO'},
  chute_cima:{anim:['punch',3,7],ativo:[2,3],alc:38,dano:11,atord:.6,emp:80,pose:'estica',nivel:'alto',efeito:'derruba',arco:'alto',nome:'MARTELADA'},
  fim:{anim:['punch',3,6],ativo:[2,3],alc:44,dano:14,atord:.8,emp:200,pose:'avanco',efeito:'derruba',arco:'giro',forte:1,arranque:150,nome:'PANCADA DO VIADUTO'}});
LUTADORES.punk.semChute=1; LUTADORES.punk.rotuloChute='DIRETO';
golpesDirecionais('kaze',{chute_cima:{anim:['attack2',6,14],ativo:[3,6]}, fim:{anim:['attack2',6,12],ativo:[3,6],dano:14,nome:'CORTE DO VENTO'}});
golpesDirecionais('kage',{fim:{anim:['attack2',4,10],ativo:[1,4],dano:13,arranque:220,nome:'SOMBRA CORTANTE'}});
golpesDirecionais('tora',{chute_cima:{anim:['attack3',9,18],ativo:[5,8],efeito:'lanca',ar:1}, fim:{anim:['attack3',9,16],ativo:[5,8],dano:15,nome:'TIGRE GIRATORIO'}});
for(const id of ['rubi','punk','kaze','kage','tora']) LUTADORES[id].agarrao='socos';

const ORDEM=['rubi','punk','kaze','kage','tora'];
const EXTRAS=[]; // lutadores fora da seleção (DLC)
// conversas antes da luta (quem fala primeiro, fala)
const CONVERSAS={
  'rubi|tora':[['tora','OI GATINHA, VEM SEMPRE AQUI?'],['rubi','VENHO. PRA BATER EM VOCE.']],
  'punk|rubi':[['punk','PEDAGIO, RUIVA.'],['rubi','PAGO EM SOCO, SERVE?']],
  'kage|punk':[['kage','...SHHH.'],['punk','FALA ALGUMA COISA, MUDINHO!']],
  'kage|kaze':[['kaze','SUA FAMA TE PRECEDE, NINJA.'],['kage','SERIO? QUAL FAMA? ONDE EU TO?']],
  'kaze|tora':[['tora','BELO CHAPEU, VOVO.'],['kaze','BELA FALTA DE CAMISA, MOLEQUE.']],
  'punk|tora':[['tora','MANO, QUE BRACO! QUAL TREINO?'],['punk','SAI. DAQUI.']],
  'kage|rubi':[['kage','VOCE NAO ME VE...'],['rubi','TO VENDO SIM, TA ATRAS DO POSTE.']],
  'kaze|rubi':[['rubi','CHAPELAO BONITO, TIO.'],['kaze','RESPEITO SE CONQUISTA, JOVEM.']],
  'kage|tora':[['tora','CADE O ROSTO? DEVE SER FEIO.'],['kage','...ISSO DOEU, SABIA?']],
  'kaze|punk':[['punk','TIRA ESSE CHAPEU, PALHACO.'],['kaze','O CHAPEU FICA. VOCE CAI.']]
};
