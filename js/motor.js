// ================= MOTOR DA LUTA (simulação + desenho no canvas) =================
'use strict';
const cv=document.getElementById('tela'), ctx=cv.getContext('2d');
const H=160, Y0=26, CHAO=133, PALCO=1200, PODER_MAX=300, NIVEL=100;
let ESC_DANO=0.5; // vida efetiva = 100/ESC_DANO = 2x (a barra continua do mesmo tamanho)
const TEMPO_ROUND=90;
// ---------- dificuldade da CPU: cada nível melhora tudo junto, não só o parry
// parry: chance de aparar um golpe quando está livre | defesa: chance de segurar | altura: acerta alto/baixo
// reacao: segundos para decidir | cd: pausa entre ataques | combo: emendar golpes | punir: atacar nas brechas
// antiAereo: golpe pra cima em quem pula | erro: chance de fazer besteira | aprende: peso do estilo do jogador
const DIF={
  facil:     {nome:'Fácil',      parry:.12, defesa:.15, altura:.50, reacao:.42, cd:[.80,.90], combo:.25, punir:.08, antiAereo:.10, esp:.006, final:.008, agarra:.18, erro:.25, aprende:0},
  medio:     {nome:'Médio',      parry:.30, defesa:.35, altura:.70, reacao:.30, cd:[.50,.60], combo:.50, punir:.30, antiAereo:.35, esp:.015, final:.02,  agarra:.28, erro:.12, aprende:0},
  dificil:   {nome:'Difícil',    parry:.50, defesa:.55, altura:.85, reacao:.22, cd:[.35,.40], combo:.75, punir:.60, antiAereo:.60, esp:.025, final:.04,  agarra:.34, erro:.05, aprende:.5},
  aprimorado:{nome:'Aprimorado', parry:.80, defesa:.70, altura:.95, reacao:.17, cd:[.25,.30], combo:.90, punir:.85, antiAereo:.80, esp:.03,  final:.06,  agarra:.40, erro:.02, aprende:1}
};
// reação mínima de gente (0,17 s) e erro de 2% mesmo no Aprimorado: muito difícil, mas dá pra vencer
function dif(){ return DIF[CONFIG.dificuldade]||DIF.medio; }
// ---------- perfil do jogador: a CPU guarda o que você mais faz (fica salvo no aparelho)
const PERFIL_VAZIO={soco:0,chute:0,alto:0,baixo:0,pulo:0,agarra:0,esp:0,defende:0,parry:0,longe:0,perto:0};
let PERFIL=Object.assign({},PERFIL_VAZIO);
try{ const pf=JSON.parse(localStorage.getItem('arena.perfil')||'null'); if(pf) PERFIL=Object.assign({},PERFIL_VAZIO,pf); }catch(e){}
let perfilSujo=0;
function anotar(k,q=1){ if(!(k in PERFIL)) return; for(const c in PERFIL) PERFIL[c]*=0.995; PERFIL[k]+=q; perfilSujo++; }
function salvarPerfil(){ if(!perfilSujo) return; perfilSujo=0; try{ localStorage.setItem('arena.perfil',JSON.stringify(PERFIL)); }catch(e){} }
function parte(k,grupo){ let t=0; for(const c of grupo) t+=PERFIL[c]; return t>4 ? PERFIL[k]/t : 1/grupo.length; }
let W=340, RES=1; // RES 2 = tela com o dobro de pixels (DLC em HD)
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const sorteia=a=>a[Math.floor(Math.random()*a.length)];

// ---------- fonte em pixel 5x7
const F={A:".###.#...##...#######...##...##...#",B:"####.#...##...#####.#...##...#####.",C:".###.#...##....#....#....#...#.###.",D:"####.#...##...##...##...##...#####.",E:"######....#....####.#....#....#####",F:"######....#....####.#....#....#....",G:".###.#...##....#.####...##...#.####",H:"#...##...##...#######...##...##...#",I:".###...#....#....#....#....#...###.",J:"..###...#....#....#....#.#..#..##..",K:"#...##..#.#.#..##...#.#..#..#.#...#",L:"#....#....#....#....#....#....#####",M:"#...###.###.#.##.#.##...##...##...#",N:"#...##...###..##.#.##..###...##...#",O:".###.#...##...##...##...##...#.###.",P:"####.#...##...#####.#....#....#....",Q:".###.#...##...##...##.#.##..#..##.#",R:"####.#...##...#####.#.#..#..#.#...#",S:".#####....#.....###.....#....#####.",T:"#####..#....#....#....#....#....#..",U:"#...##...##...##...##...##...#.###.",V:"#...##...##...##...##...#.#.#...#..",W:"#...##...##...##.#.##.#.##.#.#.#.#.",X:"#...##...#.#.#...#...#.#.#...##...#",Y:"#...##...#.#.#...#....#....#....#..",Z:"#####....#...#...#...#...#....#####",
"0":".###.#...##..###.#.###..##...#.###.","1":"..#...##....#....#....#....#...###.","2":".###.#...#....#...#...#...#...#####","3":"####.....#....#.###.....#....#####.","4":"...#...##..#.#.#..#.#####...#....#.","5":"######....####.....#....##...#.###.","6":".###.#....#....####.#...##...#.###.","7":"#####....#...#...#...#....#....#...","8":".###.#...##...#.###.#...##...#.###.","9":".###.#...##...#.####....#....#.###.","!":"..#....#....#....#....#.........#..",".":"................................#..",":":".......#..............#............","-":"...............###.................","<":"...#...#...#...#.....#.....#.....#.",">":".#.....#.....#.....#...#...#...#...","?":".###.#...#....#...#...#.........#..",",":"...........................#...#...","/":"....#...#...#...#...#...#...#......","+":".......#....#..#####..#....#.......","(":"...#...#...#....#....#.....#.....#.",")":".#.....#.....#....#....#...#...#..."};
function texto(s,x,y,esc,cores,borda='#0a0610'){
  const lw=6*esc, larg=s.length*lw-esc; x=Math.round(x==='c'?(W-larg)/2:x);
  const pinta=(ox,oy,cor)=>{ for(let k=0;k<s.length;k++){ const g=F[s[k]]; if(!g) continue;
    for(let j=0;j<7;j++){ ctx.fillStyle=Array.isArray(cor)?cor[Math.min(cor.length-1,Math.floor(j*cor.length/7))]:cor;
      for(let i=0;i<5;i++) if(g[j*5+i]==='#') ctx.fillRect(x+k*lw+i*esc+ox,y+j*esc+oy,esc,esc); } } };
  if(borda) for(const [ox,oy] of [[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,1],[1,-1],[-1,-1],[0,2],[1,2]]) pinta(ox,oy,borda);
  pinta(0,0,cores); return larg;
}
const FOGO=['#ffffff','#fff27a','#ffd21a','#ffb01e','#ff7a1e','#e8401e','#b02010'];

// ---------- som sintetizado
let actx=null;
const CONFIG={som:true, volume:0.8, estilo:'arcade', tamanho:1, opacidade:0.85, pos:null, dificuldade:'medio'};
function audio(){ if(!actx){ try{ actx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } if(actx&&actx.state==='suspended') actx.resume(); }
function bip(tipo){
  if(!actx||!CONFIG.som||CONFIG.volume<=0) return; const t=actx.currentTime, V=CONFIG.volume;
  const ruido=(dur,freq,vol,tipoF='lowpass')=>{ const b=actx.createBuffer(1,Math.max(1,actx.sampleRate*dur|0),actx.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length)**2;
    const s=actx.createBufferSource(); s.buffer=b; const f=actx.createBiquadFilter(); f.type=tipoF; f.frequency.value=freq; const g=actx.createGain(); g.gain.value=vol*V; s.connect(f).connect(g).connect(actx.destination); s.start(t); };
  const tom=(f0,f1,dur,vol,onda='sine',atraso=0)=>{ const o=actx.createOscillator(), g=actx.createGain(); o.type=onda; o.frequency.setValueAtTime(f0,t+atraso); o.frequency.exponentialRampToValueAtTime(f1,t+atraso+dur); g.gain.setValueAtTime(vol*V,t+atraso); g.gain.exponentialRampToValueAtTime(0.001,t+atraso+dur); o.connect(g).connect(actx.destination); o.start(t+atraso); o.stop(t+atraso+dur); };
  if(tipo==='vento') ruido(0.12,1800,0.12);
  else if(tipo==='lamina'){ ruido(0.16,5000,0.18,'highpass'); tom(1400,500,0.12,0.06,'sawtooth'); }
  else if(tipo==='acerto'){ ruido(0.14,2600,0.5); tom(180,50,0.16,0.6); }
  else if(tipo==='corte'){ ruido(0.18,4200,0.5); tom(220,60,0.18,0.5,'triangle'); }
  else if(tipo==='forte'){ ruido(0.22,3200,0.7); tom(140,35,0.25,0.8,'triangle'); }
  else if(tipo==='defesa'){ tom(900,500,0.08,0.25,'square'); ruido(0.05,5000,0.15); }
  else if(tipo==='ko'){ ruido(0.6,1500,0.8); tom(120,30,0.8,0.9,'sawtooth'); }
  else if(tipo==='sino'){ tom(660,660,0.5,0.3,'square'); tom(990,990,0.5,0.15,'square'); }
  else if(tipo==='cursor'){ tom(520,520,0.05,0.15,'square'); }
  else if(tipo==='escolhe'){ tom(520,1040,0.18,0.25,'square'); }
  else if(tipo==='final'){ tom(110,880,0.6,0.35,'sawtooth'); ruido(0.5,900,0.4); tom(1320,1320,0.25,0.12,'square',0.45); }
  else if(tipo==='agarra'){ ruido(0.08,800,0.4); tom(300,120,0.1,0.3,'square'); }
  else if(tipo==='arremesso'){ ruido(0.3,600,0.6); tom(90,30,0.3,0.7,'triangle'); }
  else if(tipo==='fala'){ tom(700,760,0.04,0.08,'square'); tom(620,600,0.04,0.08,'square',0.06); }
  else if(tipo==='nivel'){ tom(660,990,0.12,0.18,'square'); }
  else if(tipo==='fumaca'){ ruido(0.25,2400,0.35,'bandpass'); }
  else if(tipo==='parry'){ tom(1800,2400,0.12,0.3,'square'); tom(2600,1200,0.25,0.18,'triangle',0.05); ruido(0.08,6000,0.3,'highpass'); }
  else if(tipo==='parryTenta'){ tom(1200,1400,0.05,0.08,'square'); }
  else if(tipo==='quebra'){ ruido(0.4,1200,0.8); tom(400,60,0.4,0.6,'sawtooth'); }
  else if(tipo==='critico'){ tom(300,80,0.3,0.7,'sawtooth'); ruido(0.25,2400,0.7); }
  else if(tipo==='tiro'){ ruido(0.12,3000,0.7); tom(900,90,0.12,0.4,'square'); }
  else if(tipo==='laser'){ tom(1600,300,0.25,0.25,'sawtooth'); }
  else if(tipo==='agua'){ ruido(0.35,1800,0.4,'bandpass'); }
  else if(tipo==='nota'){ tom(880,880,0.08,0.2,'square'); tom(1320,1320,0.12,0.15,'square',0.08); }
  else if(tipo==='coracao'){ tom(660,990,0.15,0.2,'sine'); tom(990,1320,0.15,0.15,'sine',0.1); }
  else if(tipo==='queda'){ ruido(0.25,500,0.7); tom(90,40,0.25,0.6,'triangle'); }
}


// ---------- imagens (originais por arquivo; novos gerados por código em BONECO)
const IMG={comum:{}}; let faltam=0, aoCarregar=null;
// animações do lutador (listas como as provocações sorteadas entram uma a uma)
function animsDe(d){ const r=[]; for(const a of Object.values(d.anim)) if(Array.isArray(a[0])) r.push(...a); else r.push(a); return r; }
function carrega(alvo,nome,src){ src=(window.EMBUTIDO&&window.EMBUTIDO[src])||src; const im=new Image(); faltam++; im.onload=im.onerror=()=>{ if(--faltam===0&&aoCarregar) aoCarregar(); }; im.src=src; alvo[nome]=im; }
for(const id of ORDEM.concat(EXTRAS)){ const d=LUTADORES[id]; if(d.gerado) continue; IMG[id]={}; const arqs=new Set();
  for(const a of animsDe(d)) arqs.add(a[0]); for(const g of Object.values(d.golpe)) arqs.add(g.anim[0]);
  for(const a of arqs) carrega(IMG[id],a,'assets/sprites/'+d.pasta+'/'+a+'.png');
  if(d.arqTraje) for(const t in d.arqTraje){ IMG[id+'#'+t]={}; const so=d.arqTrajeSo&&d.arqTrajeSo[t];
    for(const a of arqs){ if(so&&!so.includes(a)) IMG[id+'#'+t][a]=IMG[id][a]; else carrega(IMG[id+'#'+t],a,'assets/sprites/'+d.pasta+'/'+d.arqTraje[t]+a+'.png'); } } }
carrega(IMG.comum,'rua','assets/cenarios/rua.png'); carrega(IMG.comum,'sombra','assets/sprites/sombra.png'); carrega(IMG.comum,'faiscaHD','assets/sprites/faisca_hd.png');
function specPorArquivo(d,arq){ for(const a of animsDe(d)) if(a[0]===arq) return a; for(const g of Object.values(d.golpe)) if(g.anim[0]===arq) return g.anim; return d.anim.idle; }
// folhas dos lutadores gerados (traje: 0, 'traje2', 'intro', 'sucubo')
function imgsDe(id,traje){ const k=traje?id+'#'+traje:id; if(!IMG[k]) IMG[k]=BONECO.gerar(trajeDe(id,traje||null)).folhas; return k; }
// mede o quadril dos sprites originais (para agachar sem desenho novo)
function medirCorpos(){
  for(const id of ORDEM.concat(EXTRAS)){ const d=LUTADORES[id]; if(d.gerado){ IMG[id]=IMG[id]||BONECO.gerar(NOVOS[id].ap).folhas; continue; }
    let topo=d.ay-Math.min(d.fh,70);
    try{ const im=IMG[id][d.anim.idle[0]], c=document.createElement('canvas'); c.width=d.fw; c.height=d.fh; const x=c.getContext('2d'); x.drawImage(im,0,0,d.fw,d.fh,0,0,d.fw,d.fh);
      const px=x.getImageData(0,0,d.fw,d.fh).data; achou: for(let y=0;y<d.fh;y++) for(let i=0;i<d.fw;i++) if(px[(y*d.fw+i)*4+3]>40){ topo=y; break achou; } }catch(e){}
    d.topo=topo; d.quadril=Math.round(d.ay-(d.ay-topo)*0.44); }
}

// ---------- estado global
const JOGO={ tela:'menu', modo:'arcade', p1:'rubi', escolha:'final', fila:[], luta:0, sequencia:0, recorde:0, pausado:false, ultimoBotao:null, ultimoBotaoT:0, arena:'rua', arenaEscolhida:'rua' };
let P1=null, P2=null, faiscas=[], tremor=0, pausa=0, lento=1, estado='menu', estT=0, round=1, relogio=60, textoGrande=null, camX=600, flash=0, fim=null;
let baloes=[], projeteis=[], rastros=[], cine=null, cursor=0, escolhaCPU=null, galeriaIdx=0, galeriaT=0, flutuantes=[], armadilhas=[], poeira=[], tempoBatida=0;
const entrada={x:0,y:0,puloAntes:false};
const tec={esq:false,dir:false,baixo:false,cima:false};
const tras=()=> P1 && ((P1.face>0&&(tec.esq||entrada.x<-0.35))||(P1.face<0&&(tec.dir||entrada.x>0.35)));
const frenteP1=()=> P1 && ((P1.face>0&&(tec.dir||entrada.x>0.5))||(P1.face<0&&(tec.esq||entrada.x<-0.5)));
const baixoP1=()=> tec.baixo||entrada.y>0.55;
const cimaP1=()=> tec.cima||entrada.y<-0.55;
function dirP1(){ if(baixoP1()) return 'baixo'; if(cimaP1()) return 'cima'; if(frenteP1()) return 'frente'; return 'neutro'; }

function lutador(id,x,face,escolha){
  return {id,def:LUTADORES[id],img:id,traje:0,x,y:0,vx:0,vy:0,face,vida:100,rastro:100,poder:0,est:'idle',t:0,golpe:null,acertou:false,stun:0,combo:0,comboT:0,vitorias:0,
    escolha, fila:null, cadeia:[], cadeiaT:0, agachado:false, guarda:100, guardaT:0, parryT:0, parryCd:0, vulneravel:0, invT:0, caidoT:0, lancado:false, danoBaixo:false,
    hitT:9, recuo:0, rot:0, gp:0, prop:null, propT:0, reacao:null, sangraT:0, queimaT:0, flashT:0, puloPendente:0,
    _gp:0, casca:false, cascaT:0, cortes:0, ventoPronto:false, pilhas:0, oculto:false, p:{}, ia:{t:0,cd:0,defT:0,defBaixa:false,acao:'para',parryCd:0}};
}
function fala(f,s,dur=1.6){ baloes=baloes.filter(b=>b.f!==f); baloes.push({f,s,t:0,dur:Math.max(dur,0.9+s.length*0.035)}); bip('fala'); }
function flut(x,y,s,cor,esc=1,dur=0.9){ flutuantes.push({x,y,s,cor,esc,t:0,dur}); }
function flutSobre(f,s,cor,esc=1){ flut(f.x,CHAO-f.y-(f.def.gerado?62:(f.def.ay-(f.def.topo||0))/(f.def.res||1)+6),s,cor,esc); }
function trocarTraje(f,traje,efeito){ if(!f.def.gerado&&!f.def.arqTraje) return; f.traje=traje; f.img=f.def.gerado?imgsDe(f.id,traje):(traje&&f.def.arqTraje[traje]?f.id+'#'+traje:f.id);
  if(efeito){ for(let i=0;i<10;i++) poeira.push({x:f.x+(Math.random()-0.5)*28,y:CHAO-f.y-Math.random()*50,vx:(Math.random()-0.5)*40,vy:-20-Math.random()*30,t:0,dur:0.6,cor:'#e8e0f0'}); bip('fumaca'); flash=Math.max(flash,0.1); } }

// ---------- sessão (modos de jogo)
function comecarSessao(modo,p1,escolha){
  const r=modo==='dlc'?2:1; if(r!==RES){ RES=r; redimensionar(); }
  JOGO.modo=modo; JOGO.p1=p1; JOGO.escolha=escolha; JOGO.luta=0; JOGO.sequencia=0;
  const outros=ORDEM.filter(k=>k!==p1);
  JOGO.fila = modo==='arcade' ? outros.slice().sort(()=>Math.random()-0.5).slice(0,8) : [];
  proximaLuta(true);
}
function sortearArena(){ JOGO.arena = JOGO.arenaEscolhida==='aleatoria' ? sorteia(ARENAS.lista.map(a=>a.id)) : JOGO.arenaEscolhida; }
function proximaLuta(primeira){
  if(!primeira) JOGO.luta++;
  if(JOGO.modo==='arcade') escolhaCPU=JOGO.fila[JOGO.luta];
  else if(JOGO.modo==='infinito'){ const outros=ORDEM.filter(k=>k!==JOGO.p1&&k!==escolhaCPU); escolhaCPU=sorteia(outros.length?outros:ORDEM.filter(k=>k!==JOGO.p1)); }
  else if(JOGO.modo==='dlc') escolhaCPU=JOGO.p1;
  else if(JOGO.modo==='arauto') escolhaCPU = JOGO.rival || sorteia(ORDEM.filter(k=>k!==JOGO.p1));
  else escolhaCPU=ORDEM[(ORDEM.indexOf(JOGO.p1)+1)%ORDEM.length];
  sortearArena();
  P1=null; P2=null; round=1;
  if(JOGO.modo==='treino'||JOGO.modo==='teste'){ novoRound(); estado='luta'; textoGrande=null; for(const f of [P1,P2]) if(f.traje==='intro') trocarTraje(f,0); }
  else { estado='vs'; estT=0; bip('escolhe'); }
}
function novoRound(){
  const v1=P1?P1.vitorias:0, v2=P2?P2.vitorias:0;
  P1=lutador(JOGO.p1,560,1,JOGO.escolha); P2=lutador(escolhaCPU,640,-1,Math.random()<0.5?'final':'passiva');
  P1.vitorias=v1; P2.vitorias=v2;
  for(const f of [P1,P2]){ const d=f.def; if(!d.gerado&&!d.arqTraje) continue;
    const t = d.intro&&round===1 ? 'intro' : (round>=2&&d.traje2 ? 'traje2' : 0); trocarTraje(f,t,false); iniciarPassiva(f); }
  for(const f of [P1,P2]) if(!f.def.gerado) iniciarPassiva(f);
  if(JOGO.modo==='dlc' && P2.def.traje2) trocarTraje(P2,'traje2',false);
  if(JOGO.modo==='teste'){ P2.oculto=true; P2.x=2000; }
  if(JOGO.modo==='treino'||JOGO.modo==='teste'){ P1.poder=PODER_MAX; }
  salvarPerfil(); estado='intro'; estT=0; relogio=TEMPO_ROUND; camX=600; faiscas=[]; lento=1; textoGrande=null; baloes=[]; projeteis=[]; rastros=[]; cine=null; flutuantes=[]; armadilhas=[]; poeira=[];
  if(round===1 && JOGO.modo!=='treino' && JOGO.modo!=='teste'){
    const chave=[P1.id,P2.id].sort().join('|'), conv=CONVERSAS[chave];
    JOGO.conversa = conv ? conv.map(([q,s,r])=>[q===P1.id?P1:P2,s,r]) : [[P1,sorteia(P1.def.frases.intro)],[P2,sorteia(P2.def.frases.intro)]];
  } else JOGO.conversa=[];
}

// ---------- animação
function specDe(f){
  const d=f.def, A=d.anim;
  if(f.parryT>0 && A.parry && ['idle','anda','agacha','defesa'].includes(f.est)) return A.parry;
  switch(f.est){
    case 'golpe': case 'final': return (d.golpe[f.golpe]||d.golpe.soco).anim;
    case 'agarra': return f.agAnim ? (d.golpe[f.agAnim]?d.golpe[f.agAnim].anim:(A[f.agAnim]||A.idle)) : (A.agarra||d.golpe.soco.anim);
    case 'ko': return A.ko;
    case 'caido': return A.caido || (d.koGira ? A.dano : A.ko);
    case 'levanta': return A.levanta || A.idle;
    case 'tonto': return A.tonto || A.dano;
    case 'agacha': return A.agacha || A.idle;
    case 'defesa': return f.agachado ? (A.defesaBaixa||A.idle) : (A.defesa||A.idle);
    case 'dano': case 'preso': case 'arremessado': return (f.danoBaixo&&A.danoBaixo) || A.dano;
    case 'reza': if(A.reza) return A.reza;
    case 'provoca': case 'reza': return (f.est==='provoca'&&f.provAnim) || A.prov || A.idle;
    case 'vitoria': return A.vitoria || A.idle;
    case 'derrota': return A.derrota || A.caido || A.ko;
    case 'ar': return A.sobe ? (f.vy<0?A.sobe:A.desce) : A.pulo;
    case 'anda': return (A.andaTras && f.vx*f.face<0) ? A.andaTras : A.anda;
  }
  return A.idle;
}
// quadro da animação no tempo t; o 5º item (opcional) dá o peso de cada quadro: o impacto pode ficar mais tempo na tela
function qAnim(spec,t){ const n=spec[1], fps=spec[2], w=spec[4];
  if(!w) return Math.floor(t*fps);
  const tot=n/fps, ciclos=Math.floor(t/tot), r=(t-ciclos*tot)/tot*w.reduce((a,b)=>a+b,0); let acc=0;
  for(let i=0;i<n;i++){ acc+=w[i]||1; if(r<acc) return ciclos*n+i; } return ciclos*n+n-1; }
function quadroDe(f){
  const spec=specDe(f), [arq,n,fps,repete]=spec, d=f.def; let q=qAnim(spec,f.t);
  switch(f.est){
    case 'ko': q = d.koGira ? 1 : Math.min(n-1,q); break;
    case 'caido': q = d.anim.caido ? 0 : (d.koGira ? 1 : n-1); break;
    case 'defesa': q = d.anim.defesa ? Math.min(n-1,q) : 0; break;
    case 'agacha': q = d.anim.agacha ? q%n : 0; break;
    case 'preso': case 'arremessado': q = Math.min(n-1,Math.floor(f.hitT*fps)); break;
    case 'agarra': q = f.agAnim ? Math.min(n-1,Math.floor((f.agT||0)/0.26*n)) : Math.min(n-1,Math.floor(f.t*fps)); break;
    case 'final': q = (f.golpe==='final') ? Math.min(n-1,f.finalQ||0) : Math.floor(f.t*fps*1.6)%n; break;
    case 'provoca': case 'reza': q = d.anim.prov ? q%n : Math.floor(f.t*fps*1.8)%n; break;
    case 'tonto': q = Math.floor(f.t*(d.anim.tonto?fps:3))%n; break;
    case 'ar': if(d.puloPorVel) q = f.vy<-60?1:(f.vy<60?2:3); else q = repete ? q%n : Math.min(n-1,q); break;
    default: q = repete ? q%n : Math.min(n-1,q);
  }
  return {arq,q};
}
// deformações para sprites originais (agachar, gancho, avanço) e para todos (giro do arremesso)
function poseDe(f){
  const d=f.def, g=f.est==='golpe'&&d.golpe[f.golpe]; const p={agacha:0,dy:0,skew:0,rot:0,dx:0};
  if(f.est==='arremessado') p.rot=f.rot;
  if(g && g.pose==='avanco'){ const q=qAnim(g.anim,f.t); if(q>=g.ativo[0]-1) p.dx=3; }
  if(d.gerado) return p;
  if(f.est==='agacha'||(f.est==='defesa'&&f.agachado)||f.est==='levanta'||(f.est==='dano'&&f.danoBaixo)) p.agacha=0.36;
  if(g){ const k=Math.min(1,f.t/((g.anim[1]/g.anim[2])||0.2));
    if(g.pose==='agacha') p.agacha=0.38;
    if(g.pose==='estica') p.dy=-Math.round(Math.sin(k*Math.PI)*8);
    if(g.pose==='avanco') p.skew=0.16*Math.sin(Math.min(1,k*1.4)*Math.PI);
    if(g.pose==='gira') p.skew=-0.14*Math.sin(k*Math.PI); }
  if(f.est==='defesa') p.skew-=0.1;
  if(f.est==='reza') p.agacha=0.3;
  return p;
}
const duracao=(f)=>{ const g=f.def.golpe[f.golpe]; if(!g) return 0; const [,n,fps]=g.anim; return n/fps+0.06; };
const livre=f=>f.est==='idle'||f.est==='anda'||f.est==='ar'||f.est==='agacha';
function mult(f){ let m=1, P=f.p;
  if(f.escolha==='passiva'){ const id=f.def.passiva.id;
    if(id==='furia'&&f.vida<35) m*=1.3; if(id==='sangue') m*=1+0.06*f.pilhas;
    if(id==='rock'&&P.rockT>0) m*=1.35; if(id==='coracoes'&&P.sucubo) m*=1.1; }
  return m; }
function velocidade(f){ let v=f.def.vel, P=f.p; if(f.fiosT>0) v*=0.7;
  if(f.escolha==='passiva'){ const id=f.def.passiva.id;
    if(id==='furia'&&f.vida<35) v*=1.15; if(id==='coracoes'&&P.sucubo) v*=1.22; if(id==='fantasia'&&P.fantasia<=0) v*=1.15;
    if(id==='engajamento'&&P.buffT>0) v*=1.25; if(id==='invencao'&&P.molaT>0) v*=1.2; if(id==='axe') v*=1+0.02*(P.axe||0); }
  return v; }
const alcExtra=f=> f.escolha==='passiva'&&f.def.passiva.id==='tentaculos' ? (f.p.tent||0)*5 : 0;

// ---------- passivas: estado inicial por round
function iniciarPassiva(f){ const P=f.p;
  P.notas=0; P.rockT=0; P.cor=0; P.provJanela=0; P.provHits=0; P.sucubo=false; P.insig=0; P.hits=0; P.imuneT=0; P.feUsada=false; P.balas=6; P.ingr=new Set();
  P.copia=false; P.blocos=0; P.tent=0; P.tentT=0; P.axe=0; P.axeT=0; P.fantasia=30; P.prevT=4; P.adrenUsada=false; P.likes=0; P.buffT=0; P.gadget=null; P.gadT=8; P.molaT=0; P.escudo=false; P.notaCombo=false; }
function ganhaNota(f,motivo){ const P=f.p; if(f.escolha!=='passiva'||f.def.passiva.id!=='rock'||P.rockT>0) return;
  P.notas=Math.min(5,P.notas+1); flutSobre(f,'NOTA! '+P.notas+'/5','#ff8ac8'); bip('nota');
  if(P.notas>=5){ P.notas=0; P.rockT=8; textoGrande={s:'MODO ROCK!',t:0}; bip('final'); flash=0.2; } }

// ---------- ações
function nomeGolpe(f,botao,dir){
  if(f.est==='ar'||f.y>0) return f.def.golpe['aereo_'+botao] ? 'aereo_'+botao : 'aereo';
  if(dir==='baixo') return botao+'_baixo';
  if(dir==='cima') return botao+'_cima';
  if(dir==='frente') return botao+'_frente';
  const c=f.cadeia; if(!c.length) return botao;
  let alt=0; for(let i=1;i<c.length;i++) if(c[i]!==c[i-1]) alt++;
  if(c[c.length-1]!==botao){ alt++; if(alt>=3) return 'fim'; return alt===1 ? botao : botao+'2'; }
  let seg=0; for(let i=c.length-1;i>=0&&c[i]===botao;i--) seg++;
  if(seg===1) return botao+'2'; if(seg===2) return botao+'_cima'; return botao;
}
function golpear(f,botao,dir='neutro'){
  if(estado!=='luta') return false;
  if(f.est==='golpe'){ f.fila={botao,dir}; return true; }
  if(!livre(f)) return false;
  if(f.puloPendente>0 && dir==='cima'){ f.puloPendente=0; }
  const o=f===P1?P2:P1, dist=Math.abs(o.x-f.x), P=f.p, pass=f.escolha==='passiva'?f.def.passiva.id:null;
  let nome=nomeGolpe(f,botao,dir); if(!f.def.golpe[nome]) nome=botao;
  if(f===P1){ anotar(botao); const nv=(f.def.golpe[nome]||{}).nivel; anotar(nv==='baixo'?'baixo':'alto'); anotar(dist>70?'longe':'perto',0.5); }
  // passivas que trocam o golpe por tiro
  f.tiro=null;
  if(pass==='balas' && botao==='chute' && dir==='neutro' && f.y===0 && dist>70 && P.balas>0){ P.balas--; nome='soco'; f.tiro={forma:'bala',cor:'#ffd21a',vel:420,dano:5,atord:.35}; }
  if(pass==='coracoes' && P.sucubo && botao==='soco' && dist>56 && f.y===0){ f.tiro={forma:'coracao',cor:'#ff3a6a',vel:220,dano:5,atord:.4,pequeno:1}; }
  return iniciarGolpe(f,nome);
}
function iniciarGolpe(f,nome){
  const g=f.def.golpe[nome];
  if(g.salto){ f.vx=f.face*g.salto[0]; f.vy=g.salto[1]; f.y=Math.max(f.y,1); }
  f.est='golpe'; f.golpe=nome; f.t=0; f.acertou=false; f.disparou=false; f.agachado=false; f.t0id=(f.t0id||0)+1;
  bip(g.corte?'lamina':'vento'); return true;
}
function atacar(f,tipo){ if(tipo==='esp') return especial(f); return golpear(f,tipo,f===P1?dirP1():'neutro'); }
function especial(f){
  if(estado!=='luta'||!livre(f)) return false;
  if(f===P1) anotar('esp');
  const gratis = f.escolha==='passiva'&&f.def.passiva.id==='copia'&&f.p.copia;
  if(!gratis){ if(f.poder<NIVEL) return false; f.poder-=NIVEL; } else { f.p.copia=false; f.p.copiaForte=true; flutSobre(f,'COPIADO!','#3af0ff'); }
  f.tiro=null;
  // segundo especial: baixo + especial (a CPU sorteia)
  if(f.def.golpe.esp2 && (f===P1 ? dirP1()==='baixo' : Math.random()<0.35)){ flutSobre(f,f.def.golpe.esp2.nome,'#ffd21a'); return iniciarGolpe(f,'esp2'); }
  return iniciarGolpe(f,'esp');
}
function especialFinal(f){
  if(estado!=='luta'||f.escolha!=='final'||f.poder<PODER_MAX||!(f.est==='idle'||f.est==='anda'||f.est==='agacha')) return false;
  const o=f===P1?P2:P1; if(o.oculto) { f.poder=0; fala(f,f.def.final.nome); return true; }
  f.poder=0; f.est='final'; f.golpe=f.def.golpe.final?'final':'soco'; f.finalQ=0; f.t=0; f.vx=0;
  cine={f, o, t:0, golpes:0}; bip('final'); flash=0.15; return true;
}
const TEMA_ANIM={socos:['soco','soco2','chute'], padrao:['soco','soco2','chute']};
function agarrar(f){
  if(estado!=='luta'||!(f.est==='idle'||f.est==='anda'||f.est==='agacha')) return false;
  const o=f===P1?P2:P1, dist=Math.abs(o.x-f.x); if(f===P1) anotar('agarra');
  if(o.oculto||dist>36||o.y>0||['ko','agarra','preso','caido','levanta','arremessado'].includes(o.est)){ f.est='golpe'; f.golpe='soco'; f.t=0; f.acertou=true; fala(f,'?',0.6); return false; }
  f.est='agarra'; f.t=0; f.vx=0; f.gp=0; f.agAnim=null; f.agT=0; o.est='preso'; o.t=0; o.hitT=0; o.vx=0; o.golpe=null; o.fila=null; o.parryT=0;
  f.face=o.x>f.x?1:-1; o.face=-f.face; f.prop=f.def.agarrao||'socos'; o.propDe=f; o.propT=0;
  bip('agarra'); fala(f,f.def.frases.agarrao,1.4); return true;
}
function provocar(f){
  if(estado!=='luta'||!(f.est==='idle'||f.est==='anda'||f.est==='agacha')) return false;
  f.est='provoca'; f.t=0; f.vx=0; f.provAnim=f.def.anim.provs?sorteia(f.def.anim.provs):null; fala(f,sorteia(f.def.frases.prov),1.3);
  if(f.escolha==='passiva'){ const id=f.def.passiva.id, P=f.p;
    if(id==='banana' && armadilhas.filter(a=>a.tipo==='banana').length<2){ armadilhas.push({tipo:'banana',x:f.x-f.face*12,dono:f,t:0}); }
    if(id==='balas'){ P.balas=6; flutSobre(f,'RECARREGOU','#ffd21a'); } }
  return true;
}
function aparar(f){
  if(estado!=='luta'||f.parryCd>0||f.oculto) return false;
  if(!['idle','anda','agacha','defesa','dano','ar'].includes(f.est)) return false;
  if(f===P1) anotar('parry'); f.parryT=0.2; f.parryCd=0.75; f.flashT=0.2; bip('parryTenta'); return true;
}
function pular(f,dir){ if(estado==='luta'&&(f.est==='idle'||f.est==='anda'||f.est==='agacha')){ if(f===P1) anotar('pulo'); f.est='ar'; const mola=f.p.molaT>0?1.18:1; f.vy=-f.def.pulo*mola; f.y=1; f.t=0; f.vx=dir*70; } }

// ---------- projéteis
function dispararProj(f,e){
  const forte=f.p.copiaForte; f.p.copiaForte=false;
  const p={forma:e.forma,cor:e.cor,x:f.x+f.face*20,y:CHAO-(e.chao?6:30),vx:f.face*(e.vel||200),vy:e.arco?-190:0,grav:e.arco?560:0,dono:f,t:0,img:e.img,imgId:f.img,
    vida:e.alcance? Math.max(0.2,e.alcance) : 2.6, dano:(e.dano||8)*(forte?1.3:1)*(f.def.esp&&f.def.esp===e?1:1), atord:e.atord||0.5, efeito:e.efeito, empurra:e.empurra, volta:e.volta, voltou:false, chao:e.chao, pequeno:e.pequeno, aleatorio:e.aleatorio};
  if(e.forma==='flash'){ p.x=f.x+f.face*26; p.vx=0; p.vida=0.25; }
  if(e.forma==='raio'){ p.y=CHAO-40; }
  if(f.traje==='traje2'&&e.cor2) p.cor=e.cor2;
  projeteis.push(p); bip(e.forma==='bala'?'tiro':(e.forma==='laser'?'laser':(e.forma==='agua'?'agua':'lamina')));
}
function passoProjeteis(d){
  for(const p of projeteis){ p.t+=d; p.vy+=p.grav*d; p.x+=p.vx*d; p.y+=p.vy*d; p.vida-=d;
    if(p.volta && !p.voltou && p.t>0.6){ p.vx=-p.vx; p.voltou=true; }
    if(p.grav && p.y>=CHAO-4){ p.vida=0; explosao(p); continue; }
    const alvo=p.dono===P1?P2:P1;
    if(alvo.oculto||alvo.est==='ko'||alvo.est==='caido'||alvo.est==='derrota'||alvo.invT>0) continue;
    const raio = p.forma==='flash'?30:(p.forma==='raio'?12:(p.forma==='onda'?14:11));
    if(Math.abs(alvo.x-p.x)<raio && (p.chao ? alvo.y<10 : alvo.y<40) && Math.abs((CHAO-alvo.y-26)-p.y)<44){ p.vida=0; acertoProj(p,alvo); }
  }
  // projéteis se anulam
  for(const a of projeteis) for(const b of projeteis) if(a!==b&&a.dono!==b.dono&&a.vida>0&&b.vida>0&&Math.abs(a.x-b.x)<10&&Math.abs(a.y-b.y)<16){ a.vida=0; b.vida=0; faiscas.push({x:a.x,y:a.y,t:0,tipo:'normal'}); bip('defesa'); }
  projeteis=projeteis.filter(p=>p.vida>0);
}
function explosao(p){ faiscas.push({x:p.x,y:CHAO-8,t:0,tipo:'forte'}); tremor=0.2; bip('forte');
  for(let i=0;i<12;i++) poeira.push({x:p.x,y:CHAO-6,vx:(Math.random()-0.5)*120,vy:-40-Math.random()*90,t:0,dur:0.6,cor:p.cor});
  const alvo=p.dono===P1?P2:P1; if(!alvo.oculto&&alvo.est!=='ko'&&alvo.est!=='caido'&&alvo.est!=='derrota'&&Math.abs(alvo.x-p.x)<26&&alvo.y<30) acertoProj(p,alvo); }
function acertoProj(p,d){
  const a=p.dono, px=p.x, py=p.y;
  if(d!==P1 && iaReage(d,a,{nivel:'meio',proj:1})){ parry(d,a,px,py,true); return; }
  if(d.parryT>0){ parry(d,a,px,py,true); return; }
  const segura = d===P1 ? tras() : d.ia.defT>0;
  if(segura && d.y===0 && ['idle','anda','defesa','agacha'].includes(d.est)){ defender(d,a,{dano:p.dano,emp:60,esp:1},px,py,d===P1?baixoP1():d.ia.defBaixa); return; }
  let ef=p.efeito; if(p.aleatorio) ef=sorteia(['derruba','lanca','tonto',null]);
  const g={dano:p.dano,atord:p.atord,emp:p.empurra||90,efeito:ef==='puxa'?null:ef,esp:1};
  aplicarDano(a,d,g.dano,g.atord,g.emp,'normal',px,py,ef?1:0,g);
  if(ef==='puxa' && d.est!=='ko'){ d.vx=-a.face*230; d.est='dano'; d.stun=0.55; }
  if(ef==='tonto' && d.est!=='ko'){ d.est='tonto'; d.stun=1.0; d.t=0; }
}
function passoArmadilhas(d){
  for(const t of armadilhas){ t.t+=d; const alvo=t.dono===P1?P2:P1;
    if(t.t>0.5 && !alvo.oculto && alvo.y===0 && Math.abs(alvo.x-t.x)<9 && ['idle','anda','agacha'].includes(alvo.est)){ t.fora=true;
      if(t.tipo==='banana'){ derrubar(alvo,t.dono,40); flutSobre(alvo,'ESCORREGOU!','#ffd21a'); bip('queda'); }
      else { aplicarDano(t.dono,alvo,8,0.5,60,'forte',t.x,CHAO-8,1,{efeito:'lanca'}); explosao({x:t.x,cor:'#ff6a1e',dono:t.dono}); } } }
  armadilhas=armadilhas.filter(t=>!t.fora&&t.t<20);
}

// ---------- acerto, defesa, parry
function acerto(a,d,g){
  if(d.oculto) return;
  const dist=(d.x-a.x)*a.face;
  if(dist<=-6||dist>g.alc+alcExtra(a)+8) return;
  if(!g.ar && d.y>34) return;
  if(['ko','caido','levanta'].includes(d.est)||d.invT>0) return;
  a.acertou=true;
  const px=a.x+a.face*Math.max(8,Math.min(dist,g.alc-4)), py=CHAO-d.y-(g.nivel==='baixo'?10:(g.ar?30:26));
  // previsão (Madame Lua): desvia sozinha
  if(d.escolha==='passiva'&&d.def.passiva.id==='previsao'&&d.p.prevT<=0&&d.y===0&&!['preso','agarra'].includes(d.est)){ d.p.prevT=10; d.x=clamp(d.x-a.face*16,20,PALCO-20); flutSobre(d,'EU PREVI!','#c88aff'); bip('fumaca'); return; }
  if(d!==P1 && iaReage(d,a,g)){ parry(d,a,px,py,false); return; }
  if(d.parryT>0 && d.est!=='preso'){ parry(d,a,px,py,false); return; }
  const segurando = d===P1 ? tras() : d.ia.defT>0;
  if(segurando && d.y===0 && ['idle','anda','defesa','agacha'].includes(d.est)){
    const agach = d===P1 ? baixoP1() : d.ia.defBaixa;
    const ok = g.nivel==='baixo' ? agach : (g.nivel==='alto' ? !agach : true);
    if(ok){ defender(d,a,g,px,py,agach); a.cadeia.push(botaoDe(a.golpe)); a.cadeiaT=0.9; return; } }
  let m=1, atord=g.atord;
  if(d.vulneravel>0){ m=1.8; atord*=1.4; d.vulneravel=0; flut(px,py-14,'CRITICO!','#ff3a3a',2); bip('critico'); flash=0.12; }
  // batida perfeita (MC)
  if(a.escolha==='passiva'&&a.def.passiva.id==='batida'){ const fase=(tempoBatida%0.6); if(fase<0.11||fase>0.55){ m*=2; flut(px,py-20,'NA BATIDA!','#ff2a8a'); } }
  if(a.escolha==='passiva'&&a.def.passiva.id==='axe'&&a.golpe&&a.golpe.startsWith('chute')) m*=1+0.1*(a.p.axe||0);
  aplicarDano(a,d,g.dano*m,atord,g.emp,g.corte?'corte':(g.forte?'forte':'normal'),px,py,g.forte?(g.esp?'lanca':1):0,g);
  if(a.golpe){ a.cadeia.push(botaoDe(a.golpe)); a.cadeiaT=0.9; if(g.fim){ a.cadeia=[]; } }
  if(g.fim||a.golpe==='fim'){ flut(a.x+a.face*10,CHAO-70,g.nome||'COMBO!','#ffd21a',2,1.2); a.cadeia=[]; }
  // missões e contadores de quem bate
  if(a.escolha==='passiva'){ const id=a.def.passiva.id, P=a.p;
    if(id==='rock'){ const ch=a.cadeia.filter(b=>b==='chute').length; if(ch>=2&&!P.notaCombo){ P.notaCombo=true; ganhaNota(a,'chutes'); } if(a.combo>=4&&!P.notaC4){ P.notaC4=true; ganhaNota(a,'combo'); } if(P.rockT>0) P.rockT=Math.min(10,P.rockT+1.2); }
    if(id==='ingredientes'&&a.golpe){ P.ingr.add(a.golpe); flutSobre(a,'INGREDIENTE '+Math.min(3,P.ingr.size)+'/3','#ffd8a0');
      if(P.ingr.size>=3){ P.ingr=new Set(); if(a.vida<50){ a.vida=Math.min(100,a.vida+15); flutSobre(a,'DELICIA! +15','#8aff8a'); } else { d.queimaT=4; flutSobre(d,'MOLHO APIMENTADO!','#ff6a1e'); } } }
    if(id==='coracoes'&&P.provJanela>0){ P.provHits++; if(P.provHits>=3){ P.provJanela=0; P.provHits=0; P.cor++; flutSobre(a,'CORACAO '+P.cor+'/3','#ff3a6a'); bip('coracao');
      if(P.cor>=3&&!P.sucubo){ P.sucubo=true; trocarTraje(a,'sucubo',true); textoGrande={s:'SUCUBO!',t:0}; flash=0.2; } } }
    if(id==='insignias'){ P.hits++; if(P.hits>=8){ P.hits=0; P.insig++; flutSobre(a,'INSIGNIA '+P.insig+'/3','#c8d89a'); if(P.insig>=3){ P.insig=0; P.imuneT=6; flutSobre(a,'ORDEM UNIDA!','#ffd21a'); } } }
    if(id==='engajamento'){ P.likes+=100*Math.max(1,a.combo); if(P.likes>=1000){ P.likes=0; P.buffT=6; flutSobre(a,'PATROCINIO!','#ff4a9a'); } }
    if(id==='coracoes'&&P.sucubo&&d.est!=='ko'){ d.sangraT=3; } }
}
const botaoDe=n=> n&&n.startsWith('chute') ? 'chute' : 'soco';
function defender(d,a,g,px,py,agach){
  if(d===P1) anotar('defende');
  d.est='defesa'; d.agachado=!!agach; d.stun=0.16+(g.dano||6)*0.012; d.t=0; d.vx=a.face*(g.emp||60)*0.5;
  const chip=(g.dano||6)*(g.esp?0.25:0.12)*ESC_DANO; d.vida=Math.max(0,d.vida-chip);
  d.guarda-=(g.dano||6)*2.4*(g.forte?1.3:1)*(g.esp?1.5:1); d.guardaT=1.1; d.poder=Math.min(PODER_MAX,d.poder+8);
  faiscas.push({x:px,y:py,t:0,tipo:'defesa'}); bip('defesa'); pausa=0.04;
  if(d.escolha==='passiva'){ const P=d.p; P.blocos=(P.blocos||0)+1;
    if(d.def.passiva.id==='objecao'&&P.blocos>=3){ P.blocos=0; a.est='dano'; a.stun=1.0; a.t=0; a.vx=0; a.golpe=null; a.fila=null; flut(d.x,CHAO-70,'OBJECAO!','#ffd21a',2); bip('critico'); }
    if(d.def.passiva.id==='rock'&&P.blocos>=3){ P.blocos=0; ganhaNota(d,'defesas'); } }
  if(d.vida<=0) nocaute(a,d);
  else if(d.guarda<=0) quebrarGuarda(d);
}
function quebrarGuarda(d){ d.est='tonto'; d.stun=1.3; d.t=0; d.guarda=0; d.quebrou=true; d.vx=0;
  flut(d.x,CHAO-72,'GUARDA QUEBRADA!','#ff8a3a',1,1.2); bip('quebra'); tremor=0.3; flash=0.1; }
function parry(d,a,px,py,proj){
  d.parryT=0; d.vulneravel=0; d.est='idle'; d.stun=0; d.vx=0; d.t=0; d.invT=0.2; d.lancado=false; if(d.y>0) d.est='ar';
  if(!proj){ a.est='dano'; a.stun=0.6; a.t=0; a.vx=-a.face*90; a.golpe=null; a.fila=null; }
  a.combo=0; a.cadeia=[]; d.poder=Math.min(PODER_MAX,d.poder+30);
  faiscas.push({x:px,y:py,t:0,tipo:'parry'}); flut(d.x,CHAO-74,'PARRY!','#9af0ff',2); bip('parry'); pausa=0.14; flash=0.12;
}

// ---------- dano
function aplicarDano(a,d,dano,atord,emp,tipoFaisca,px,py,forte,g){
  g=g||{};
  if(d.escolha==='passiva'){ const p=d.def.passiva.id, P=d.p;
    if(p==='sombra' && Math.random()<0.25 && d.est!=='preso' && d.y===0){
      rastros.push({id:d.img,...quadroDe(d),x:d.x,y:d.y,face:d.face,t:0,cor:'#a07aff'}); bip('fumaca');
      d.x=clamp(a.x-a.face*30,20,PALCO-20); d.face=a.face; d.est='idle'; d.t=0; fala(d,'POF!',0.6); return false; }
    if(p==='casca' && d.casca){ d.casca=false; d.cascaT=0; dano*=0.5; atord=0; fala(d,'CASCA GROSSA!',0.7); }
    if(p==='sangue') d.pilhas=Math.min(8,d.pilhas+1);
    if(p==='fantasia' && P.fantasia>0){ const abs=Math.min(P.fantasia,dano*0.8); P.fantasia-=abs; dano-=abs; if(P.fantasia<=0){ flutSobre(d,'A FANTASIA RASGOU!','#ffb01e'); trocarTraje(d,'traje2',true); } }
    if(p==='invencao' && P.escudo){ P.escudo=false; dano=0; atord=0; flutSobre(d,'ESCUDO!','#3af0ff'); faiscas.push({x:px,y:py,t:0,tipo:'defesa'}); bip('defesa'); return false; }
    if((p==='insignias'||p==='adrenalina') && P.imuneT>0) atord=Math.min(atord,0.05);
    if(p==='copia' && g.esp){ P.copia=true; }
    if(p==='axe'){ P.axe=0; P.axeT=0; }
    if(p==='fe' && d.est==='reza'){ flutSobre(d,'A REZA FOI INTERROMPIDA','#c8c8d8'); }
  }
  const esc = a.comboT>0 ? Math.max(0.45,1-0.1*Math.max(0,a.combo-1)) : 1;
  dano*=mult(a)*esc;
  a.combo=(a.comboT>0?a.combo+1:1); a.comboT=1.1; if(a.combo<2){ a.p.notaCombo=false; a.p.notaC4=false; }
  dano*=ESC_DANO; const golpeAntes=d.golpe; d.vida=Math.max(0,d.vida-dano); d.golpe=null; d.fila=null; d.cadeia=[]; d.p.blocos=0; d.agachado=false;
  const ef=g.efeito;
  if(d.est!=='preso' && d.est!=='arremessado'){
    if(d.lancado && d.y>0){ d.vy=Math.min(d.vy,-130); d.vx=a.face*50; d.est='dano'; d.stun=9; }
    else if(ef==='lanca'){ d.est='dano'; d.lancado=true; d.vy=-235; d.y=Math.max(d.y,1); d.vx=a.face*45; d.stun=9; d.t=0; }
    else if(ef==='derruba'){ derrubar(d,a,emp); }
    else if(ef==='dobra'){ d.est='dano'; d.danoBaixo=true; d.stun=atord*1.6; d.t=0; d.vx=a.face*emp*0.4; }
    else if(atord>0){ d.est='dano'; d.danoBaixo=g.nivel==='baixo'; d.t=0; d.stun=atord; d.vx=a.face*emp; if(d.y>0||forte==='lanca'){ d.lancado=true; d.vy=-150; d.y=Math.max(d.y,1); } }
  }
  if((d.est==='golpe'||d.est==='final')&&!d.golpe) d.golpe=golpeAntes||'soco'; // não foi atordoado: continua o golpe
  a.poder=Math.min(PODER_MAX,a.poder+18); d.poder=Math.min(PODER_MAX,d.poder+8);
  if(a.escolha==='passiva' && a.def.passiva.id==='fios'){ if(!(d.fiosT>0)) flutSobre(d,'PRESO NOS FIOS','#ff2838'); d.fiosT=2; }
  faiscas.push({x:px,y:py,t:0,tipo:tipoFaisca,dir:a.face});
  pausa=forte?0.1:0.06; tremor=forte?0.22:0.12; bip(tipoFaisca==='corte'?'corte':(forte?'forte':'acerto'));
  if(a.escolha==='passiva' && a.def.passiva.id==='vento' && tipoFaisca==='corte'){ a.cortes++; if(a.cortes>=3){ a.cortes=0; a.ventoPronto=true; } }
  if(d.vida<=0) nocaute(a,d);
  return true;
}
function derrubar(d,a,emp){
  if(d.y>0){ d.est='dano'; d.lancado=true; d.stun=9; d.vx=a.face*60; return; }
  d.est='caido'; d.caidoT=0.75; d.t=0; d.vx=a.face*(emp||80)*0.6; d.lancado=false; tremor=Math.max(tremor,0.2); bip('queda'); poeiraChao(d.x);
}
function poeiraChao(x){ for(let i=0;i<8;i++) poeira.push({x:x+(Math.random()-0.5)*20,y:CHAO-2,vx:(Math.random()-0.5)*80,vy:-10-Math.random()*30,t:0,dur:0.45,cor:'#c8b8a0'}); }
function nocaute(a,d){
  d.est='ko'; d.t=0; d.vx=a.face*120; d.vy=-160; d.y=Math.max(d.y,1); cine=null; d.lancado=false;
  if(JOGO.modo==='treino'){ d.vida=100; d.rastro=100; d.est='dano'; d.stun=0.8; return; }
  estado='ko'; estT=0; lento=0.35; flash=0.25; bip('ko'); textoGrande={s:'K.O.',t:0};
}

// ---------- física e regras por lutador
const PARADOS=['golpe','dano','ko','defesa','agarra','preso','final','caido','levanta','arremessado','tonto','reza','provoca','vitoria','derrota'];
function fisica(f,o,dt){
  if(f.oculto) return;
  if(!PARADOS.includes(f.est) && !o.oculto) f.face = o.x>f.x?1:-1;
  f.t+=dt; f.hitT+=dt;
  if(f.est!=='preso'&&f.est!=='arremessado'&&(f.y>0||f.vy<0)){ f.vy+=640*dt; f.y-=f.vy*dt;
    if(f.y<=0){ f.y=0; f.vy=0;
      if(f.lancado){ f.lancado=false; if(f.est!=='ko'){ f.est='caido'; f.caidoT=0.55; f.t=0; tremor=Math.max(tremor,0.15); bip('queda'); poeiraChao(f.x); } }
      else if(f.est==='ar') f.est='idle';
      if(f.est==='golpe'){ const g=f.def.golpe[f.golpe]; if(g.ar||g.salto){ f.est='idle'; f.vx=0; } }
      if(f.est==='dano'&&f.stun>5) f.stun=0.2; } }
  if(f.est!=='preso'&&f.est!=='arremessado') f.x+=f.vx*dt;
  if(f.est==='golpe'&&!f.def.golpe[f.golpe]){ f.est='idle'; f.golpe=null; }
  if(f.est==='golpe'){ const g=f.def.golpe[f.golpe], q=qAnim(g.anim,f.t);
    if(g.arranque && f.y===0) f.vx = q<g.ativo[1] ? f.face*g.arranque*(q<g.ativo[0]?0.35:1) : f.vx;
    if(q>=g.ativo[0] && q<g.ativo[1]){
      if(g.proj && !f.disparou){ f.disparou=true; dispararProj(f,g.proj); f.acertou=true; }
      else if(f.tiro && !f.disparou){ f.disparou=true; dispararProj(f,f.tiro); f.acertou=true; }
      else if(!f.acertou && !g.proj && !f.tiro) acerto(f,o,g); }
    const fimAnim=f.t>=duracao(f) && !((g.ar||g.salto)&&f.y>0);
    if(f.fila && f.acertou && q>=g.ativo[1]){ const fl=f.fila; f.fila=null; f.est='idle'; golpear(f,fl.botao,fl.dir); }
    else if(fimAnim){ f.est='idle'; f.t=0; f.tiro=null; if(f.fila){ const fl=f.fila; f.fila=null; golpear(f,fl.botao,fl.dir); } else if(!f.acertou) f.cadeia=[]; } }
  if(f.est==='agarra') passoAgarrao(f,o,dt); else f.gp=0;
  if(f.est==='preso' && o.est!=='agarra'){ f.est='idle'; f.t=0; }
  if(f.est==='arremessado' && o.est!=='agarra'){ f.est='caido'; f.caidoT=0.6; f.y=0; f.rot=0; }
  if(f.est==='provoca'){ if(f.escolha==='passiva'&&f.def.passiva.id==='cafune') f.vida=Math.min(100,f.vida+dt*4);
    if(f.t>1.2){ f.est='idle'; f.t=0; f.poder=Math.min(PODER_MAX,f.poder+25); if(f.escolha==='passiva'){ if(f.def.passiva.id==='rock') ganhaNota(f,'prov'); if(f.def.passiva.id==='coracoes'){ f.p.provJanela=3.5; f.p.provHits=0; } } } }
  if(f.est==='reza'){ if(f.t>1.6){ f.est='idle'; f.t=0; f.vida=Math.min(100,f.vida+25); flutSobre(f,'AMEM! +25','#ffe08a'); flash=0.12; bip('nivel'); } }
  if(f.y===0 && !['anda','ar'].includes(f.est) && !(f.est==='golpe'&&f.def.golpe[f.golpe].arranque)) f.vx*=Math.pow(0.0008,dt);
  if(f.est==='dano'||f.est==='defesa'||f.est==='tonto'){ f.stun-=dt; if(f.stun<=0&&f.y===0&&!f.lancado){ f.est='idle'; f.t=0; f.danoBaixo=false; if(f.quebrou){ f.quebrou=false; f.guarda=60; } } }
  if(f.est==='caido'){ f.caidoT-=dt; if(f.caidoT<=0){ f.est='levanta'; f.t=0; f.invT=0.35; } }
  if(f.est==='levanta' && f.t>0.3){ f.est='idle'; f.t=0; }
  if(f.comboT>0) f.comboT-=dt;
  if(f.cadeiaT>0){ f.cadeiaT-=dt; if(f.cadeiaT<=0&&f.est!=='golpe') f.cadeia=[]; }
  if(f.rastro>f.vida) f.rastro-=dt*(f.est==='dano'?6:22); if(f.rastro<f.vida) f.rastro=f.vida;
  // guarda, parry, crítico
  if(f.guardaT>0) f.guardaT-=dt; else if(f.est!=='tonto') f.guarda=Math.min(100,f.guarda+24*dt);
  if(f.parryCd>0) f.parryCd-=dt; if(f.flashT>0) f.flashT-=dt; if(f.invT>0) f.invT-=dt;
  if(f.parryT>0){ f.parryT-=dt; if(f.parryT<=0){ f.vulneravel=0.6; flutSobre(f,'ERROU!','#ff6a6a'); } }
  if(f.vulneravel>0) f.vulneravel-=dt;
  if(f.recuo>0) f.recuo=Math.max(0,f.recuo-dt*30);
  if(f.reacao){ f.reacao.t+=dt; if(f.reacao.t>3) f.reacao=null; }
  // danos contínuos
  if(f.fiosT>0) f.fiosT-=dt;
  if(f.sangraT>0){ f.sangraT-=dt; f.vida=Math.max(1,f.vida-dt*1.5); if(Math.random()<dt*8) poeira.push({x:f.x+(Math.random()-0.5)*10,y:CHAO-f.y-30,vx:(Math.random()-0.5)*20,vy:20,t:0,dur:0.5,cor:'#d81020'}); }
  if(f.queimaT>0){ f.queimaT-=dt; f.vida=Math.max(1,f.vida-dt*2); if(Math.random()<dt*10) poeira.push({x:f.x+(Math.random()-0.5)*14,y:CHAO-f.y-Math.random()*40,vx:0,vy:-30,t:0,dur:0.4,cor:Math.random()<0.5?'#ff6a1e':'#ffd21a'}); }
  passoPassivas(f,o,dt);
  if(JOGO.modo==='treino' && f===P2 && f.est!=='dano'){ f.vida=Math.min(100,f.vida+dt*30); }
  if((JOGO.modo==='treino'||JOGO.modo==='teste') && f===P1) f.poder=PODER_MAX;
}
function passoPassivas(f,o,dt){
  if(f.escolha!=='passiva') return; const id=f.def.passiva.id, P=f.p;
  if(id==='casca' && !f.casca){ f.cascaT+=dt; if(f.cascaT>=6){ f.casca=true; f.cascaT=0; } }
  if(id==='rock' && P.rockT>0){ P.rockT-=dt*1.0; if(P.rockT<=0) flutSobre(f,'FIM DO SHOW','#c8c0d8'); }
  if(id==='coracoes' && P.provJanela>0) P.provJanela-=dt;
  if((id==='insignias'||id==='adrenalina') && P.imuneT>0) P.imuneT-=dt;
  if(id==='adrenalina' && !P.adrenUsada && f.vida<50 && f.est!=='ko'){ P.adrenUsada=true; P.imuneT=6; flutSobre(f,'ADRENALINA!','#ff6a1e'); }
  if(id==='fe' && !P.feUsada && f.vida<=25 && f.vida>0 && ['idle','anda','agacha'].includes(f.est) && estado==='luta'){ P.feUsada=true; f.est='reza'; f.t=0; f.vx=0; fala(f,'SENHOR, ME DA FORCA...',1.4); }
  if(id==='tentaculos' && P.tent<4){ P.tentT+=dt; if(P.tentT>=15){ P.tentT=0; P.tent++; flutSobre(f,'+1 TENTACULO','#9aff6a'); } }
  if(id==='axe' && !['dano','tonto','caido'].includes(f.est)){ P.axeT+=dt; if(P.axeT>=3 && P.axe<5){ P.axeT=0; P.axe++; flutSobre(f,'AXE '+P.axe,'#ffd21a'); } }
  if(id==='previsao' && P.prevT>0) P.prevT-=dt;
  if(id==='engajamento' && P.buffT>0) P.buffT-=dt;
  if(id==='invencao'){ if(P.molaT>0) P.molaT-=dt; P.gadT-=dt; if(P.gadT<=0){ P.gadT=20; const g=sorteia(['escudo','mola','mina']);
      if(g==='escudo'){ P.escudo=true; flutSobre(f,'INVENCAO: ESCUDO','#3af0ff'); } else if(g==='mola'){ P.molaT=6; flutSobre(f,'INVENCAO: MOLA','#3af0ff'); }
      else { armadilhas.push({tipo:'mina',x:f.x-f.face*18,dono:f,t:0}); flutSobre(f,'INVENCAO: MINA','#3af0ff'); } bip('nivel'); } }
  // Vlad desmaia perto de sangue
  if(f.def===LUTADORES.vlad||f.id==='vlad'){ const sangue=[P1,P2].some(x=>x.sangraT>0); if(sangue && !P.desmaiou && ['idle','anda'].includes(f.est)){ P.desmaiou=true; f.est='tonto'; f.stun=1.2; f.t=0; fala(f,'SANGUE... *DESMAIA*',1.2); } }
  // Lili: troca no meio da vida
  if(f.def.trocaNoMeio && f.traje!=='traje2' && f.vida<=50 && f.est!=='ko'){ trocarTraje(f,'traje2',true); flutSobre(f,f.def.nomeTroca||'!','#c81e5a'); }
}
// Lili troca no meio da vida mesmo sem passiva
function passoTrocas(f){ if(f.def.trocaNoMeio && f.escolha!=='passiva' && f.traje!=='traje2' && f.vida<=50 && f.est!=='ko'){ trocarTraje(f,'traje2',true); flutSobre(f,f.def.nomeTroca||'!','#c81e5a'); } }

// ---------- agarrão animado: puxa, 3 golpes de verdade, arremesso por cima do ombro
function passoAgarrao(f,o,dt){
  const T=f.t, seq=f.def.agSeq||(f.def.gerado?['soco','soco2','gancho']:['soco','soco2','chute']);
  const alvoX=f.x+f.face*(f.def.gerado?22:24);
  if(T<0.25){ o.x+=(alvoX-o.x)*Math.min(1,dt*14); f.agAnim=null; return; }
  if(T<1.0){ const i=Math.min(2,Math.floor((T-0.25)/0.25)), ini=0.25+i*0.25;
    f.agAnim=seq[i]; f.agT=T-ini; o.x=alvoX+f.face*o.recuo;
    if(i>=f.gp){ f.gp=i+1; const px=o.x-f.face*4, py=CHAO-28+(i===2?-4:0);
      const dano=(i<2?3:4)*mult(f)*ESC_DANO; o.vida=Math.max(0,o.vida-dano); o.hitT=0; o.recuo=6; o.propT=0;
      faiscas.push({x:px,y:py,t:0,tipo:i===2?'forte':'normal',dir:f.face}); pausa=0.05; tremor=0.12; bip(i===2?'forte':'acerto');
      if(o.vida<=0){ nocaute(f,o); f.est='idle'; return; } }
    return; }
  if(T<1.5){ // arremesso
    f.agAnim=f.def.agJoga||(f.def.gerado?'arremessa':'chute'); f.agT=T-1.0;
    if(o.est!=='arremessado'){ o.est='arremessado'; o.hitT=0; bip('arremesso'); }
    const k=(T-1.0)/0.5, ini=f.x+f.face*22, fimX=f.x-f.face*36;
    o.x=ini+(fimX-ini)*k; o.y=Math.sin(k*Math.PI)*44; o.rot=-f.face*k*Math.PI*0.95; return; }
  // pancada no chão
  if(o.est==='arremessado'){ o.y=0; o.rot=0; o.est='caido'; o.caidoT=0.8; o.t=0; o.face=-o.face;
    o.vida=Math.max(0,o.vida-9*mult(f)*ESC_DANO); tremor=0.32; flash=0.08; bip('forte'); poeiraChao(o.x); faiscas.push({x:o.x,y:CHAO-6,t:0,tipo:'forte'});
    if(f.escolha==='passiva'){ const id=f.def.passiva.id;
      if(id==='rock') ganhaNota(f,'agarrao');
      if(id==='saque'){ const r=Math.min(o.poder,33); o.poder-=r; f.poder=Math.min(PODER_MAX,f.poder+r); flutSobre(f,'SAQUE! +'+Math.round(r),'#ffd21a'); }
      if(id==='sede'){ f.vida=Math.min(100,f.vida+6); flutSobre(f,'*SUCO DE TOMATE* +6','#ff4a5a'); }
      if(id==='coracoes'&&f.p.sucubo) o.sangraT=4; }
    if(o.vida<=0){ nocaute(f,o); } }
  if(f.def.agFim){ f.agAnim=f.def.agFim; f.agT=T-1.5; }
  if(T>1.75){ f.est='idle'; f.t=0; f.gp=0; f.agAnim=null; f.prop=null; }
}

// ---------- especial final (cena)
function passoFinal(dt){
  const c=cine, f=c.f, o=c.o; c.t+=dt; f.t+=dt;
  const FT=f.def.finalTempo&&f.def.golpe.final; if(FT) f.finalQ=Math.min(FT.anim[1]-1,Math.floor(c.t/2.1*FT.anim[1]));
  if(c.t<0.9) return;
  if(c.t<1.05){ const alvo=o.x-f.face*28; f.x+= (alvo-f.x)*Math.min(1,dt*18); rastros.push({id:f.img,...quadroDe(f),x:f.x,y:f.y,face:f.face,t:0,cor:f.def.final.cor}); return; }
  const n=Math.floor((c.t-1.05)/0.13);
  if(n>c.golpes && c.golpes<6){ c.golpes=n; const ult=c.golpes>=6; f.golpe=ult?'chute':(c.golpes%2?'soco2':'soco'); if(f.def.golpe.final){ f.golpe='final'; if(!FT) f.finalQ=ult?2:1; } f.t=0;
    rastros.push({id:f.img,...quadroDe(f),x:f.x,y:f.y,face:f.face,t:0,cor:f.def.final.cor});
    const px=o.x-f.face*6, py=CHAO-26-Math.random()*10;
    if(o.est!=='ko'){ o.est='dano'; o.stun=ult?1.0:0.5; o.t=0; o.vx=0; }
    aplicarDano(f,o,ult?12:4,ult?1.0:0.5,ult?230:0,f.def.golpe.soco.corte?'corte':'forte',px,py,ult?'lanca':1,ult?{efeito:'derruba'}:{});
    if(ult){ tremor=0.4; flash=0.2; } }
  if(c.t>2.1 || o.est==='ko'){ cine=null; f.est='idle'; f.t=0; }
}

// ---------- inteligência do rival (níveis em DIF, estilo do jogador em PERFIL)
// Chamada quando um golpe vai acertar a CPU. Devolve true se ela apara (parry); senão pode segurar a defesa.
function iaReage(d,a,g){
  if(!d.ia || JOGO.modo==='treino' || d.oculto) return false;
  const D=dif(), m=d.ia;
  if(!['idle','anda','agacha','defesa'].includes(d.est) || d.y>0) return false; // atacando ou no ar: não dá
  if(m.parryCd>0) return false;
  // aprende: quanto mais você repete o mesmo tipo de golpe, mais ela espera por ele
  const bot = a.golpe ? botaoDe(a.golpe) : 'soco';
  const vicio = g.proj ? parte('esp',['soco','chute','esp']) : parte(bot,['soco','chute']);
  const bonus = D.aprende * Math.max(0, vicio-0.5) * 0.4;
  if(Math.random() < Math.min(0.85, D.parry + bonus)){ m.parryCd=0.6; d.parryCd=0; return true; }
  if(Math.random() < Math.min(0.95, D.defesa + bonus)){
    m.defT=0.35;
    const certo = g.nivel==='baixo';
    m.defBaixa = Math.random() < Math.min(0.99, D.altura + bonus) ? certo : !certo;
  }
  return false;
}
function ia(f,o,dt){
  if(f.oculto) return;
  if(JOGO.modo==='treino'){ if(f.est==='anda') f.est='idle'; f.vx=0; return; }
  const D=dif(), m=f.ia, g=f.def.golpe; m.t-=dt; m.cd-=dt; m.defT-=dt; m.parryCd-=dt;
  if(m.brecha===undefined){ m.brecha=null; m.puniu=0; }
  // escapar de combo com parry (mais fraco que o parry normal)
  m.escCd=(m.escCd||0)-dt;
  if(f.est==='dano' && o.combo>=2 && m.escCd<=0 && o.est==='golpe'){ m.escCd=1.2; if(Math.random()<D.parry*0.4) aparar(f); }
  if(!['idle','anda','agacha'].includes(f.est)) return;
  const dist=Math.abs(o.x-f.x), alc=g.soco.alc;
  for(const p of projeteis) if(p.dono===o && Math.abs(p.x-f.x)<90 && m.defT<=0 && Math.random()<D.defesa*0.12){ if(Math.random()<0.5){ pular(f,f.face); return; } m.defT=0.5; m.defBaixa=false; }
  if(m.defT>0){ f.est=m.defBaixa?'agacha':'idle'; f.vx=0; return; }
  if(f.est==='agacha') f.est='idle';
  // ---- punir brechas: golpe errado, parry errado, caindo do pulo
  const errou = (o.est==='golpe' && !o.acertou && o.t>0.18) || o.vulneravel>0 || (o.est==='levanta');
  const chave=o.est+':'+(o.t0id||0);
  if(errou && m.brecha!==chave){ m.brecha=chave; m.puniu = Math.random()<D.punir; }
  if(!errou) m.brecha=null;
  if(errou && m.puniu && dist<alc+14){
    m.puniu=false;
    if(f.poder>=NIVEL && Math.random()<0.4) especial(f);
    else { golpear(f,'chute','frente'); if(Math.random()<D.combo) f.fila={botao:'soco',dir:'neutro'}; }
    m.cd=D.cd[0]; return; }
  // ---- anti-aéreo: quem pula muito leva golpe pra cima
  const pulador = D.aprende*Math.max(0,parte('pulo',['pulo','soco','chute'])-0.2);
  if(o.y>8 && dist<alc+22 && m.cd<=0 && Math.random() < (D.antiAereo+pulador)*0.25){ golpear(f,'soco','cima'); m.cd=D.cd[0]; return; }
  // ---- especiais
  if(f.escolha==='final' && f.poder>=PODER_MAX && dist<120 && Math.random()<D.final){ especialFinal(f); return; }
  if(g.esp.proj && f.poder>=NIVEL && dist>90 && m.cd<=0 && Math.random()<D.esp){ especial(f); m.cd=1.2; return; }
  // ---- decisão (o tempo de reação muda com o nível)
  if(m.t<=0){ m.t=D.reacao*(0.7+Math.random()*0.6);
    const fogeAgarrao = D.aprende*parte('agarra',['agarra','soco','chute'])*1.5; // você agarra muito: ela não fica colada
    const defensor = D.aprende*parte('defende',['defende','soco','chute']); // você defende muito: ela agarra mais
    if(Math.random()<D.erro){ m.acao=sorteia(['para','vai','provoca','vem']); }
    else if(dist>alc){ m.acao = Math.random()<0.85?'vem':(Math.random()<0.5?'pula':(Math.random()<0.4*(1-D.aprende)?'provoca':'para')); }
    else if(dist<24){ m.acao = Math.random()<0.2+fogeAgarrao ? 'vai' : (Math.random()<D.agarra+defensor*0.4?'agarra':'bate'); }
    else m.acao = (m.cd<=0 && Math.random()<0.6+D.combo*0.3) ? 'bate' : (Math.random()<0.3?'vai':'para');
  }
  if(m.acao==='pula'){ pular(f,f.face); m.acao='para'; return; }
  if(m.acao==='provoca'){ provocar(f); m.acao='para'; m.cd=0.6; return; }
  if(m.acao==='agarra' && m.cd<=0){ agarrar(f); m.cd=1.2; m.acao='para'; return; }
  if(m.acao==='bate' && m.cd<=0 && dist<alc+6){
    if(f.poder>=NIVEL && Math.random()<0.1+D.combo*0.1){ especial(f); }
    else {
      // aprende: se você se agacha/defende baixo muito, ela ataca por cima, e vice-versa
      const baixoDele = D.aprende*(parte('baixo',['baixo','alto'])-0.5);
      const botao=Math.random()<0.55?'soco':'chute', r=Math.random();
      let dir = o.y>10&&r<0.4 ? 'cima' : (r<0.55?'neutro':sorteia(['frente','baixo','cima','neutro']));
      if(baixoDele>0.1 && dir==='baixo') dir='frente';
      golpear(f,botao,dir);
      if(Math.random()<D.combo) f.fila={botao:botao==='soco'?'chute':'soco',dir:Math.random()<D.combo*0.5?'frente':'neutro'}; }
    m.cd=D.cd[0]+Math.random()*D.cd[1]; m.acao='para'; return; }
  const sp = m.acao==='vem' ? f.face*velocidade(f)*(0.7+D.combo*0.15) : m.acao==='vai' ? -f.face*velocidade(f)*0.6 : 0;
  f.vx=sp; f.est = sp ? 'anda' : 'idle';
}

// ---------- passo da simulação
function passo(dt){
  if(JOGO.pausado) return;
  estT+=dt; galeriaT+=dt; tempoBatida+=dt;
  for(const s of faiscas) s.t+=dt; faiscas=faiscas.filter(s=>s.t<0.32);
  for(const b of baloes) b.t+=dt; baloes=baloes.filter(b=>b.t<b.dur);
  for(const r of rastros) r.t+=dt; rastros=rastros.filter(r=>r.t<0.35);
  for(const s of flutuantes) s.t+=dt; flutuantes=flutuantes.filter(s=>s.t<s.dur);
  for(const p of poeira){ p.t+=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=120*dt; } poeira=poeira.filter(p=>p.t<p.dur);
  if(textoGrande) textoGrande.t+=dt;
  if(tremor>0) tremor-=dt; if(flash>0) flash-=dt; if(JOGO.ultimoBotaoT>0) JOGO.ultimoBotaoT-=dt;
  if(['menu','selecao','escolha','galeria','fim','campeao','arena'].includes(estado)) return;
  if(estado==='vs'){ if(estT>1.9) novoRound(); return; }
  if(estado==='intro'){
    const conv=JOGO.conversa||[], passoConv=1.9, tConv=conv.length*passoConv;
    const i=Math.floor(estT/passoConv); if(i<conv.length && !conv[i].dito){ conv[i].dito=true; fala(conv[i][0],conv[i][1],passoConv-0.05);
      const r=conv[i][2]; if(r){ const q=r.q===P1.id?P1:P2; q.reacao={tipo:r.r,t:0}; } }
    if(estT>tConv && !textoGrande) textoGrande={s:'ROUND '+round,t:0};
    if(estT>tConv+1.2 && textoGrande && textoGrande.s!=='FIGHT!'){ textoGrande={s:'FIGHT!',t:0}; bip('sino');
      for(const f of [P1,P2]) if(f.traje==='intro'){ trocarTraje(f,round>=2&&f.def.traje2?'traje2':0,true); fala(f,'*ARRANCA A BATINA*',0.9); } }
    if(estT>tConv+2){ estado='luta'; textoGrande=null; }
    for(const f of [P1,P2]) if(f.reacao) f.reacao.t+=dt*0.3;
  }
  if(pausa>0){ pausa-=dt; return; }
  if(cine){ passoFinal(dt); return; }
  const d=dt*lento;
  if(estado==='luta'){
    if(JOGO.modo!=='treino'&&JOGO.modo!=='teste') relogio-=d;
    const q0=(tec.dir?1:0)-(tec.esq?1:0); let q=q0; if(Math.abs(entrada.x)>0.35) q=Math.sign(entrada.x);
    if(P1.est==='idle'||P1.est==='anda'||P1.est==='agacha'){
      if(baixoP1() && P1.y===0){ P1.est='agacha'; P1.vx=0; if(JOGO.modo==='teste'&&q) P1.face=q; }
      else { if(JOGO.modo==='teste'&&q) P1.face=q;
        const tr=(q!==0&&q!==P1.face); P1.vx=q*velocidade(P1)*(tr?0.78:1); P1.est=q?'anda':'idle'; } }
    if(cimaP1() && !entrada.puloAntes && P1.puloPendente<=0 && livre(P1)) P1.puloPendente=0.07;
    if(P1.puloPendente>0){ P1.puloPendente-=d; if(P1.puloPendente<=0 && livre(P1)) pular(P1,q); }
    entrada.puloAntes = cimaP1();
    ia(P2,P1,d);
    if(relogio<=0){ relogio=0; estado='ko'; estT=0; textoGrande={s:'TIME',t:0}; }
  }
  if(!['fim','campeao'].includes(estado)){ fisica(P1,P2,d); fisica(P2,P1,d); passoTrocas(P1); passoTrocas(P2); }
  passoProjeteis(d); passoArmadilhas(d);
  if(!P2.oculto){ const dx=P2.x-P1.x; if(Math.abs(dx)<24 && P1.y<20 && P2.y<20 && !['agarra','preso','arremessado','caido'].includes(P1.est) && !['agarra','preso','arremessado','caido'].includes(P2.est)){ const m=(24-Math.abs(dx))/2*Math.sign(dx||1); P1.x-=m; P2.x+=m; } }
  const alvoCam = P2.oculto ? P1.x : (P1.x+P2.x)/2;
  camX += (clamp(alvoCam, W/2, PALCO-W/2)-camX)*Math.min(1,dt*6);
  for(const f of [P1,P2]) if(!f.oculto && f.est!=='arremessado') f.x=clamp(f.x, Math.max(16,camX-W/2+14), Math.min(PALCO-16,camX+W/2-14));
  if(estado==='ko'){
    if(estT>1.0) lento=1;
    if(estT>1.6 && !JOGO.vitoriaDita){ JOGO.vitoriaDita=true; const v=P1.vida>P2.vida?P1:(P2.vida>P1.vida?P2:null); if(v&&v.est!=='ko'){ fala(v,sorteia(v.def.frases.vitoria),1.4); if(v.def.anim.vitoria){ v.est='vitoria'; v.t=0; v.vx=0; } }
      const per=v?(v===P1?P2:P1):null; if(per&&per.def.anim.derrota&&['ko','caido'].includes(per.est)&&per.y<=0){ per.est='derrota'; per.t=0; per.vx=0; per.rot=0; } }
    if(estT>3.0){
      JOGO.vitoriaDita=false;
      const v = P1.vida>P2.vida ? P1 : (P2.vida>P1.vida ? P2 : null);
      if(v) v.vitorias++;
      if(P1.vitorias>=2||P2.vitorias>=2) terminarLuta(P1.vitorias>=2);
      else { round++; novoRound(); }
    }
  }
}
function terminarLuta(venceu){
  estT=0; textoGrande=null;
  if(JOGO.modo==='arcade'){
    if(venceu && JOGO.luta>=JOGO.fila.length-1){ estado='campeao'; fim='CAMPEAO!'; }
    else { estado='fim'; fim = venceu?'VITORIA!':'DERROTA'; }
  } else if(JOGO.modo==='infinito'){
    if(venceu){ JOGO.sequencia++; } else { JOGO.recorde=Math.max(JOGO.recorde,JOGO.sequencia); salvarRecorde(); }
    estado='fim'; fim = venceu?'VITORIA!':'DERROTA';
  } else { estado='fim'; fim = venceu?'VITORIA!':'DERROTA'; }
  JOGO.venceu=venceu;
  if(window.aoFimDaLuta) window.aoFimDaLuta();
}
function salvarRecorde(){ try{ localStorage.setItem('arena.recorde',String(JOGO.recorde)); }catch(e){} }
try{ JOGO.recorde=parseInt(localStorage.getItem('arena.recorde')||'0',10)||0; }catch(e){}

// ================= DESENHO =================
function sprite(key,arq,q,x,y,face,extra,pose){
  const id=key.split('#')[0], d=LUTADORES[id], img=IMG[key]&&IMG[key][arq]; if(!img||!img.width) return;
  ctx.save(); ctx.translate(Math.round(x+(pose&&pose.dx?pose.dx*face:0)),Math.round(y+(pose&&pose.dy||0))); if(extra) extra();
  if(pose&&pose.rot) ctx.rotate(pose.rot);
  if(pose&&pose.skew) ctx.transform(1,0,-pose.skew*face,1,0,0);
  if(face!==d.nat) ctx.scale(-1,1);
  if(d.res) ctx.scale(1/d.res,1/d.res);
  if(pose&&pose.agacha&&d.quadril){ const hip=d.quadril, Lg=d.ay-hip, dh=Math.round(Lg*pose.agacha);
    ctx.drawImage(img, q*d.fw, 0, d.fw, hip, -d.ax, -d.ay+dh, d.fw, hip);
    ctx.drawImage(img, q*d.fw, hip, d.fw, Lg, -d.ax, hip-d.ay+dh, d.fw, Lg-dh); }
  else ctx.drawImage(img, q*d.fw, 0, d.fw, d.fh, -d.ax, -d.ay, d.fw, d.fh);
  ctx.restore();
}
const telaX = x => x-camX+W/2;
// posição da cabeça na tela (para reações e objetos do agarrão)
function cabecaTela(f){ const d=f.def, r=d.res||1, rx=(d.rosto[0]+10*r-d.ax)/r, ry=(d.rosto[1]+10*r-d.ay)/r, vira=f.face!==d.nat;
  return [telaX(f.x)+(vira?-rx:rx), CHAO-Y0-f.y+ry]; }
function desenhaLutador(f){
  if(f.oculto) return;
  const {arq,q}=quadroDe(f), pose=poseDe(f), sx=telaX(f.x), sy=CHAO-Y0-Math.round(f.y);
  const esp=1-Math.min(0.5,f.y/120); ctx.globalAlpha=0.6; if(IMG.comum.sombra.width) ctx.drawImage(IMG.comum.sombra, Math.round(sx-10*esp), CHAO-Y0-4, Math.round(20*esp), 8); ctx.globalAlpha=1;
  const P=f.p, pid=f.escolha==='passiva'?f.def.passiva.id:'';
  const furia = pid==='furia' && f.vida<35;
  const aura = furia ? '#ff5a1a' : (pid==='sangue'&&f.pilhas>=4 ? '#ffc81a' : (P.rockT>0 ? '#ff4a9a' : (P.sucubo ? '#c81e5a' : (P.imuneT>0 ? '#ffd21a' : (P.buffT>0||P.molaT>0 ? '#3af0ff' : null)))));
  if(aura){ const t=performance.now()/90; ctx.fillStyle=aura;
    for(let i=0;i<8;i++){ const a=t*0.7+i; ctx.globalAlpha=0.55; ctx.fillRect(Math.round(sx+Math.sin(a)*10),Math.round(sy-46+((t*3+i*9)%46)),1,2); } ctx.globalAlpha=1; }
  sprite(f.img,arq,q,sx,sy,f.face,()=>{
    if(f.est==='ko' && f.def.koGira && f.y===0 && f.t>0.4){ ctx.rotate(-f.face*Math.PI/2); ctx.translate(0,8); }
    if(f.est==='caido' && f.def.koGira){ ctx.rotate(-f.face*Math.PI/2); ctx.translate(0,8); }
    if((f.est==='dano'||f.est==='preso') && Math.floor(f.hitT*30)%2===0 && f.hitT<0.2) ctx.filter='brightness(2.2)';
    else if((f.est==='dano') && Math.floor(f.t*30)%2===0 && f.t<0.15) ctx.filter='brightness(2.2)';
    else if(f.flashT>0) ctx.filter='brightness(2.6) saturate(0.3)';
    else if(f.vulneravel>0 && Math.floor(f.vulneravel*20)%2) ctx.filter='sepia(1) saturate(4) hue-rotate(-40deg)';
    else if(f.queimaT>0 && Math.floor(f.queimaT*12)%2) ctx.filter='sepia(1) saturate(3)';
    else if(furia) ctx.filter='saturate(1.6) brightness(1.15)';
    else if(f.invT>0 && Math.floor(f.invT*30)%2) ctx.globalAlpha=0.5;
  },pose);
  if(pid==='casca' && f.casca){ ctx.fillStyle='#c8c8d8'; const x=Math.round(sx)-3, y=sy-58; ctx.fillRect(x,y,7,2); ctx.fillRect(x+1,y+2,5,2); ctx.fillRect(x+2,y+4,3,2); }
  if(f.est==='tonto') estrelas(f);
  if(f.reacao) desenhaReacao(f);
  if(f.est==='preso'||f.est==='arremessado') desenhaProp(f);
  if(f.est==='reza'){ ctx.fillStyle='#fff6b0'; const [hx,hy]=cabecaTela(f); ctx.globalAlpha=0.6+Math.sin(performance.now()/120)*0.3; ctx.fillRect(hx-6,hy-12,13,1); ctx.fillRect(hx-7,hy-11,1,1); ctx.fillRect(hx+7,hy-11,1,1); ctx.globalAlpha=1; }
}
function estrelas(f){ const [hx,hy]=cabecaTela(f), t=performance.now()/200;
  for(let i=0;i<3;i++){ const a=t+i*2.1, x=Math.round(hx+Math.cos(a)*9), y=Math.round(hy-12+Math.sin(a)*3); ctx.fillStyle='#ffd21a'; ctx.fillRect(x,y-1,1,3); ctx.fillRect(x-1,y,3,1); } }
function coracaoPx(x,y,cor,esc=1){ ctx.fillStyle=cor; const m=["01010","11111","11111","01110","00100"]; for(let j=0;j<5;j++) for(let i=0;i<5;i++) if(m[j][i]==='1') ctx.fillRect(Math.round(x+(i-2)*esc),Math.round(y+(j-2)*esc),esc,esc); }
function desenhaReacao(f){ const r=f.reacao, [hx,hy]=cabecaTela(f), t=r.t, lado=f.face*(f.def.nat===1?1:1);
  if(r.tipo==='sangra'){ ctx.fillStyle='#e8101e'; const nx=Math.round(hx+f.face*4), ny=Math.round(hy+2); ctx.fillRect(nx,ny,1,3+Math.min(5,Math.floor(t*6)));
    for(let i=0;i<3;i++){ const k=((t*1.6+i*0.33)%1); ctx.fillRect(nx+(i%2),Math.round(ny+4+k*30),1,2); } }
  if(r.tipo==='brava'){ ctx.fillStyle='#ff2a2a'; const x=Math.round(hx-f.face*2), y=Math.round(hy-12); const p=["10100","11111","00100","11111","00101"]; for(let j=0;j<5;j++) for(let i=0;i<5;i++) if(p[j][i]==='1'&&Math.floor(t*4)%2===0) ctx.fillRect(x+i,y+j,1,1);
    ctx.globalAlpha=0.5; ctx.fillStyle='#ffffff'; ctx.fillRect(Math.round(hx+f.face*8+Math.sin(t*9)*2),Math.round(hy-8-t*6%8),2,2); ctx.globalAlpha=1; }
  if(r.tipo==='vermelha'){ ctx.fillStyle='rgba(255,70,110,.85)'; ctx.fillRect(Math.round(hx+f.face*2-1),Math.round(hy+1),3,1); ctx.fillRect(Math.round(hx-f.face*2-1),Math.round(hy+1),2,1); }
  if(r.tipo==='coracoes') for(let i=0;i<3;i++){ const k=((t*0.8+i*0.33)%1); coracaoPx(hx+(i-1)*7+Math.sin(t*5+i)*2,hy-8-k*18,'#ff3a6a'); }
  if(r.tipo==='suor'){ ctx.fillStyle='#8ad8ff'; for(let i=0;i<2;i++){ const k=((t*1.2+i*0.5)%1); ctx.fillRect(Math.round(hx-f.face*6+i*3),Math.round(hy-4+k*10),1,2); } }
}
// objetos do agarrão desenhados sobre quem apanha
function desenhaProp(o){ const f=o.propDe; if(!f||!f.prop) return; const tema=f.prop, [hx,hy]=cabecaTela(o), t=f.t, k=Math.max(0,t-0.25);
  ctx.save();
  switch(tema){
    case 'bolo': if(k>0){ ctx.fillStyle='#f4ecd8'; ctx.fillRect(Math.round(hx-5),Math.round(hy-4),10,8); ctx.fillStyle='#ff9ac8'; ctx.fillRect(Math.round(hx-5),Math.round(hy-4),10,2); ctx.fillStyle='#c81e2a'; ctx.fillRect(Math.round(hx),Math.round(hy-6),2,2);
      for(let i=0;i<4;i++){ ctx.fillStyle='#f4ecd8'; ctx.fillRect(Math.round(hx-7+i*4),Math.round(hy+4+((t*20+i*3)%6)),2,2); } } break;
    case 'grito': for(let i=0;i<3;i++){ const r=((t*40+i*8)%24)+4; ctx.strokeStyle='rgba(255,120,200,.8)'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(Math.round(hx-o.face*16),Math.round(hy),r,-0.6,0.6); ctx.stroke(); }
      ctx.fillStyle='#ffffff'; for(let i=0;i<4;i++) ctx.fillRect(Math.round(hx-3+i*2),Math.round(hy-10-(i%2)*2),1,4); break;
    case 'laco': ctx.strokeStyle='#c8a05a'; ctx.lineWidth=1; for(let i=0;i<3;i++){ ctx.beginPath(); ctx.ellipse(Math.round(telaX(o.x)),Math.round(CHAO-Y0-o.y-14-i*7),9,3,0,0,Math.PI*2); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(Math.round(telaX(o.x)),Math.round(CHAO-Y0-o.y-20)); ctx.lineTo(Math.round(telaX(f.x)+f.face*8),Math.round(CHAO-Y0-f.y-26)); ctx.stroke(); break;
    case 'beijo': for(let i=0;i<4;i++){ const q=((t*0.9+i*0.25)%1); coracaoPx(hx+Math.sin(t*4+i)*6,hy-6-q*20,'#ff3a6a'); } break;
    case 'flexao': if(k>0) texto(String(1+Math.floor(k*6)%20)+'!',Math.round(hx-6),Math.round(hy-24),1,'#ffd21a'); break;
    case 'cruz': if(t>0.75){ const x=Math.round(hx), y=Math.round(hy-24+Math.min(1,(t-0.75)*6)*10); ctx.fillStyle='#e8c050'; ctx.fillRect(x-1,y-8,4,26); ctx.fillRect(x-7,y-2,16,4); ctx.fillStyle='#fff6b0'; ctx.fillRect(x,y-7,1,24); }
      if(t>1.0){ ctx.fillStyle='#fff6b0'; for(let i=0;i<5;i++) ctx.fillRect(Math.round(hx+Math.cos(t*6+i)*12),Math.round(hy+Math.sin(t*6+i)*8),1,1); } break;
    case 'abraco': ctx.fillStyle='#ffffff'; for(let i=0;i<4;i++){ const s=i%2?1:-1; ctx.fillRect(Math.round(telaX(o.x)+s*(10+Math.sin(t*20)*2)),Math.round(CHAO-Y0-o.y-30+i*6),3,1); } break;
    case 'choque': ctx.strokeStyle='#3af0ff'; ctx.lineWidth=1; for(let i=0;i<3;i++){ ctx.beginPath(); let x=telaX(o.x)-10+i*10, y=CHAO-Y0-o.y-44; ctx.moveTo(x,y); for(let j=0;j<5;j++){ x+=(Math.random()-0.5)*8; y+=8; ctx.lineTo(Math.round(x),Math.round(y)); } ctx.stroke(); } break;
    case 'contrato': for(let i=0;i<3;i++){ const q=((t*0.8+i*0.33)%1); ctx.fillStyle='#f2ead8'; ctx.fillRect(Math.round(hx-8+i*7),Math.round(hy-4-q*20),5,6); ctx.fillStyle='#8a8a9a'; ctx.fillRect(Math.round(hx-7+i*7),Math.round(hy-2-q*20),3,1); }
      if(t>0.6) texto('ZZZ',Math.round(hx+4),Math.round(hy-20),1,'#c8c8ff'); break;
    case 'tentaculo': ctx.strokeStyle='#6ad86a'; ctx.lineWidth=2; for(let i=0;i<2;i++){ ctx.beginPath(); ctx.ellipse(Math.round(telaX(o.x)),Math.round(CHAO-Y0-o.y-18-i*10),9,3,Math.sin(t*6)*0.2,0,Math.PI*2); ctx.stroke(); } break;
    case 'bochecha': ctx.fillStyle='rgba(255,90,140,.9)'; ctx.fillRect(Math.round(hx-3),Math.round(hy+1),3,2); ctx.fillRect(Math.round(hx+2),Math.round(hy+1),3,2); if(t>0.5) coracaoPx(hx,hy-12-((t*20)%8),'#ff6a9a'); break;
    case 'fone': ctx.fillStyle='#2a2a34'; ctx.fillRect(Math.round(hx-6),Math.round(hy-2),3,5); ctx.fillRect(Math.round(hx+4),Math.round(hy-2),3,5); ctx.fillRect(Math.round(hx-5),Math.round(hy-6),11,2);
      for(let i=0;i<3;i++){ const q=((t+i*0.3)%1); ctx.fillStyle=i%2?'#ff2a8a':'#c84aff'; ctx.fillRect(Math.round(hx-10+i*9+Math.sin(t*8+i)*2),Math.round(hy-10-q*16),2,3); } break;
    case 'mordida': if(k>0) texto(f.def.nome==='VLAD'?'NHA...':'NHAC!',Math.round(hx-12),Math.round(hy-22),1,'#ffffff'); break;
    case 'tapa': if(t>0.75&&t<1.0) texto('PAH!',Math.round(hx-10),Math.round(hy-22),2,['#ffffff','#ffd21a']); break;
    case 'papagaio': { const x=Math.round(hx+Math.sin(t*10)*4), y=Math.round(hy-10+Math.abs(Math.sin(t*14))*4); ctx.fillStyle='#2ac85a'; ctx.fillRect(x-3,y-2,6,4); ctx.fillStyle='#e8302a'; ctx.fillRect(x+3,y-1,2,1); ctx.fillStyle='#ffd21a'; ctx.fillRect(x-4,y-3,2,2); if(t>0.5) texto('#@!',x-8,y-12,1,'#ffffff'); break; }
    case 'selfie': if(Math.floor(t*4)%2===0 && k>0){ ctx.fillStyle='rgba(255,255,255,.7)'; ctx.fillRect(0,0,W,H); } break;
    case 'pocao': for(let i=0;i<5;i++){ const q=((t*1.4+i*0.2)%1); ctx.fillStyle='#6aff4a'; ctx.fillRect(Math.round(hx-8+i*4),Math.round(hy+4-q*20),2,2); } break;
    case 'rasteira': case 'ombro': default: break;
  }
  ctx.restore();
}
function desenhaRastros(){
  for(const r of rastros){ ctx.globalAlpha=0.45*(1-r.t/0.35); sprite(r.id,r.arq,r.q,telaX(r.x),CHAO-Y0-Math.round(r.y),r.face,()=>{ ctx.filter='brightness(0) saturate(100%)'; }); }
  ctx.globalAlpha=1;
  for(const r of rastros){ ctx.globalAlpha=0.35*(1-r.t/0.35); ctx.globalCompositeOperation='lighter'; sprite(r.id,r.arq,r.q,telaX(r.x),CHAO-Y0-Math.round(r.y),r.face); ctx.globalCompositeOperation='source-over'; }
  ctx.globalAlpha=1;
}
// arco do golpe (rastro do movimento)
function desenhaArco(f){ if(f.est!=='golpe'||f.oculto) return; const g=f.def.golpe[f.golpe]; if(!g.arco||g.proj) return;
  const q=qAnim(g.anim,f.t); if(q<g.ativo[0]||q>=g.ativo[1]+1) return;
  const k=clamp((f.t*g.anim[2]-g.ativo[0])/Math.max(1,g.ativo[1]-g.ativo[0]),0,1), cx=telaX(f.x), cy=CHAO-Y0-f.y, R=g.alc*0.75, cor=(f.def.cores&&f.def.cores[0])||'#ffffff';
  ctx.globalAlpha=0.8*(1-k*0.6); ctx.fillStyle=cor;
  const desenhaPonto=(x,y,w)=>ctx.fillRect(Math.round(x),Math.round(y),w,1);
  if(g.arco==='reto') for(let i=0;i<10;i++){ const x=cx+f.face*(R*0.35+i*R*0.065), y=cy-26+Math.sin(i/9*Math.PI)*1; desenhaPonto(x,y-1,2); if(i%2) desenhaPonto(x,y+1,1); }
  if(g.arco==='baixo') for(let i=0;i<12;i++){ const a=i/11; desenhaPonto(cx+f.face*(8+a*R),cy-4-Math.sin(a*Math.PI)*4,2); }
  if(g.arco==='alto') for(let i=0;i<12;i++){ const a=-0.2+i/11*1.4; desenhaPonto(cx+f.face*Math.cos(a)*R*0.6,cy-24-Math.sin(a)*R*0.6,2); }
  if(g.arco==='giro') for(let i=0;i<16;i++){ const a=i/15*Math.PI*1.2-0.3; desenhaPonto(cx+f.face*Math.cos(a)*R*0.7,cy-28+Math.sin(a)*14,2); }
  ctx.globalAlpha=1;
}
function desenhaFaisca(s){
  const x=Math.round(telaX(s.x)), y=Math.round(s.y-Y0), k=s.t/0.32;
  if(s.tipo==='parry'){ ctx.strokeStyle='#9af0ff'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(x,y,4+k*22,0,Math.PI*2); ctx.stroke(); ctx.strokeStyle='#ffffff'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(x,y,2+k*14,0,Math.PI*2); ctx.stroke(); return; }
  if(RES>1 && IMG.comum.faiscaHD && IMG.comum.faiscaHD.width && ['normal','forte','critico'].includes(s.tipo)){ const q=Math.min(11,Math.floor(k*12)), sz=s.tipo==='normal'?34:50;
    ctx.drawImage(IMG.comum.faiscaHD,q*96,0,96,96,x-sz/2,y-sz/2,sz,sz); return; }
  if(s.tipo==='corte'){ const L=Math.round(10+k*26), cores=['#e8304a','#ffb0c0','#ffffff'];
    for(let c=0;c<3;c++){ ctx.fillStyle=cores[c]; const w=3-c; for(let i=-L;i<=L;i++){ const fade=Math.abs(i)/L; if(fade>1-k*0.5) continue; ctx.fillRect(x+i-(w>>1), y-Math.round(i*0.55)*(s.dir||1)-(w>>1), w, w); } } }
  const r=Math.round((s.tipo==='normal'?5:7)+k*(s.tipo==='normal'?9:14));
  const cores = s.tipo==='defesa' ? ['#ffffff','#9ae6ff','#2a8cff'] : ['#ffffff','#fff27a','#ff9a1e','#e8301e'];
  const pontas = s.tipo==='normal'?8:10;
  for(let c=cores.length-1;c>=0;c--){ ctx.fillStyle=cores[c]; const rr=r*(1-c*0.22)*(k<0.5?1:1.5-k);
    for(let a=0;a<pontas;a++){ const an=a/pontas*Math.PI*2+s.x, comp=rr*(a%2?0.55:1);
      for(let t=0;t<comp;t++){ const w=Math.max(1,Math.round((1-t/comp)*(3-c*0.6))); ctx.fillRect(Math.round(x+Math.cos(an)*t)-(w>>1),Math.round(y+Math.sin(an)*t)-(w>>1),w,w); } } }
  if(k<0.35){ ctx.fillStyle='#ffffff'; ctx.fillRect(x-3,y-3,7,7); }
}
function desenhaProjeteis(){
  const t=performance.now()/1000;
  for(const p of projeteis){ const x=Math.round(telaX(p.x)), y=Math.round(p.y-Y0), dir=Math.sign(p.vx)||1;
    switch(p.forma){
      case 'vento': for(let i=0;i<14;i++){ const yy=i-7, xx=Math.round(Math.sqrt(Math.max(0,49-yy*yy))*0.9)*dir; ctx.fillStyle=i%3?'#ffffff':'#c8f0ff'; ctx.fillRect(x+xx,y+yy,2,1); ctx.fillStyle='rgba(200,240,255,.5)'; ctx.fillRect(x+xx-dir*3,y+yy,3,1); } break;
      case 'onda': for(let i=0;i<3;i++){ const r=6+i*4+Math.sin(t*20)*1; ctx.strokeStyle=p.cor; ctx.globalAlpha=0.9-i*0.25; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(x-dir*i*4,y,r,dir>0?-0.9:Math.PI-0.9,dir>0?0.9:Math.PI+0.9); ctx.stroke(); } ctx.globalAlpha=1; break;
      case 'coracao': coracaoPx(x,y,p.cor,p.pequeno?1:2); ctx.fillStyle='#ffd0e0'; ctx.fillRect(x-dir*6,y,2,1); break;
      case 'laser': ctx.fillStyle=p.cor; ctx.fillRect(Math.min(x,x-dir*30),y-1,30,3); ctx.fillStyle='#ffffff'; ctx.fillRect(Math.min(x,x-dir*30),y,30,1); break;
      case 'agulhas': for(let i=0;i<7;i++){ const yy=y+((i*5)%13)-6+Math.round(Math.sin(t*30+i)*1), xx=x-dir*((i*7)%17); ctx.fillStyle='#e2e4f0'; ctx.fillRect(Math.min(xx,xx-dir*6),yy,6,1); ctx.fillStyle='#ff2838'; ctx.fillRect(xx-dir*6,yy,1,1); } break;
      case 'bala': ctx.fillStyle='#ffd21a'; ctx.fillRect(x-1,y-1,3,2); ctx.fillStyle='rgba(255,255,255,.6)'; ctx.fillRect(Math.min(x,x-dir*10),y,10,1); break;
      case 'laco': ctx.strokeStyle=p.cor; ctx.lineWidth=1; ctx.beginPath(); ctx.ellipse(x,y,6,4,t*8,0,Math.PI*2); ctx.stroke(); { const d=p.dono; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(Math.round(telaX(d.x)+d.face*10),Math.round(CHAO-Y0-d.y-28)); ctx.stroke(); } break;
      case 'granada': ctx.fillStyle='#3a5a2a'; ctx.fillRect(x-2,y-2,5,5); ctx.fillStyle=p.cor; ctx.fillRect(x-1,y-3,2,1); break;
      case 'papel': for(let i=0;i<3;i++){ ctx.fillStyle='#f2ead8'; ctx.fillRect(x-i*5*dir-2,y-3+Math.round(Math.sin(t*12+i)*3),5,6); ctx.fillStyle='#8a8a9a'; ctx.fillRect(x-i*5*dir-1,y-1+Math.round(Math.sin(t*12+i)*3),3,1); } break;
      case 'raio': ctx.globalAlpha=0.55; ctx.fillStyle=p.cor; ctx.fillRect(x-6,0,13,CHAO-Y0); ctx.globalAlpha=0.9; ctx.fillStyle='#ffffff'; ctx.fillRect(x-1,0,3,CHAO-Y0); ctx.globalAlpha=1; ctx.fillStyle='#8a8aa0'; ctx.fillRect(x-12,2,25,5); ctx.fillStyle='#c8c8e0'; ctx.fillRect(x-6,0,13,3); break;
      case 'chinelo': ctx.save(); ctx.translate(x,y); ctx.rotate(t*18); ctx.fillStyle=p.cor; ctx.fillRect(-5,-2,10,4); ctx.fillStyle='#ffffff'; ctx.fillRect(-1,-2,2,4); ctx.restore(); break;
      case 'bola': ctx.fillStyle=p.cor; ctx.beginPath(); ctx.arc(x,y,4,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#ffffff'; ctx.fillRect(x-2,y-2,2,2); break;
      case 'agua': for(let i=0;i<6;i++){ ctx.fillStyle=i%2?'#ffffff':p.cor; ctx.fillRect(x-dir*i*5,y-2+Math.round(Math.sin(t*30+i)*2),5,3); } break;
      case 'ancora': ctx.fillStyle=p.cor; ctx.save(); ctx.translate(x,y); ctx.rotate(t*10); ctx.fillRect(-1,-6,3,12); ctx.fillRect(-5,4,11,2); ctx.fillRect(-4,-6,9,2); ctx.restore(); break;
      case 'flash': ctx.fillStyle='rgba(255,255,255,'+(1-p.t*3)+')'; ctx.beginPath(); ctx.arc(x,y,10+p.t*80,0,Math.PI*2); ctx.fill(); break;
      case 'morcegos': for(let i=0;i<4;i++){ const bx=x-dir*i*7, by=y-6+i%2*8+Math.round(Math.sin(t*20+i)*3); ctx.fillStyle='#2a1420'; ctx.fillRect(bx-3,by,7,2); ctx.fillRect(bx-4+(Math.floor(t*16+i)%2),by-1,2,1); ctx.fillRect(bx+3-(Math.floor(t*16+i)%2),by-1,2,1); ctx.fillStyle='#ff2a2a'; ctx.fillRect(bx,by,1,1); } break;
      case 'img': { const im=IMG[p.imgId]&&IMG[p.imgId][p.img]; if(im&&im.width){ ctx.save(); ctx.translate(x,y); ctx.rotate(t*14*dir); ctx.drawImage(im,-im.width/2,-im.height/2); ctx.restore(); } else { ctx.fillStyle=p.cor; ctx.fillRect(x-3,y-3,7,7); } break; }
      case 'faisca': { const r=3+Math.round(Math.sin(t*30)); ctx.globalAlpha=0.35; ctx.fillStyle=p.cor; ctx.beginPath(); ctx.arc(x,y,r+3,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
        for(let i=1;i<6;i++){ ctx.fillStyle=i%2?p.cor:'#ffd0ea'; ctx.fillRect(x-dir*i*4,y+Math.round(Math.sin(t*25+i)*2),2,2); }
        ctx.fillStyle=p.cor; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#ffffff'; ctx.fillRect(x-1,y-1,2,2); break; }
      case 'pocao': ctx.fillStyle='#c8c8d8'; ctx.fillRect(x-1,y-5,2,2); ctx.fillStyle=p.cor; ctx.fillRect(x-3,y-3,6,6); ctx.fillStyle='#ffffff'; ctx.fillRect(x-2,y-2,1,1); break;
      default: ctx.fillStyle=p.cor||'#ffffff'; ctx.fillRect(x-2,y-2,5,5);
    } }
}
function desenhaArmadilhas(){ for(const a of armadilhas){ const x=Math.round(telaX(a.x)), y=CHAO-Y0-3;
  if(a.tipo==='banana'){ ctx.fillStyle='#ffd21a'; ctx.fillRect(x-3,y,7,2); ctx.fillRect(x-4,y-1,2,1); ctx.fillRect(x+3,y-1,2,1); ctx.fillStyle='#8a6a10'; ctx.fillRect(x,y-1,1,1); }
  else { ctx.fillStyle='#3a3a46'; ctx.fillRect(x-4,y,9,3); ctx.fillStyle=Math.floor(performance.now()/250)%2?'#ff2a2a':'#5a1010'; ctx.fillRect(x,y-1,1,1); } } }
function desenhaPoeira(){ for(const p of poeira){ ctx.globalAlpha=1-p.t/p.dur; ctx.fillStyle=p.cor; ctx.fillRect(Math.round(telaX(p.x)),Math.round(p.y-Y0),2,2); } ctx.globalAlpha=1; }
function desenhaFlutuantes(){ for(const s of flutuantes){ const k=s.t/s.dur, y=Math.round(s.y-Y0-k*14); if(k>0.85&&Math.floor(s.t*20)%2) continue;
  const w=s.s.length*6*s.esc; texto(s.s, Math.round(clamp(telaX(s.x)-w/2,2,W-w-2)), y, s.esc, s.cor); } }
// balões com quebra de linha
function quebrar(s,max){ const pal=s.split(' '), lin=[]; let a=''; for(const p of pal){ if((a+' '+p).trim().length>max){ if(a) lin.push(a); a=p; } else a=(a+' '+p).trim(); } if(a) lin.push(a); return lin; }
function desenhaBaloes(){
  for(const b of baloes){ const f=b.f; if(f.oculto) continue;
    const lin=quebrar(b.s, Math.max(14,Math.floor((W*0.48)/6))), w=Math.max(...lin.map(l=>l.length))*6+5, h=lin.length*9+2;
    const [hx,hy]=cabecaTela(f), x=Math.round(clamp(hx-w/2,2,W-w-2)), y=Math.round(Math.max(2,hy-16-h)), k=Math.min(1,b.t*8);
    if(k<1&&b.t<0.05) continue;
    ctx.fillStyle='#0a0610'; ctx.fillRect(x-1,y-1,w+2,h+2); ctx.fillStyle='#f2ead8'; ctx.fillRect(x,y,w,h);
    const tx=Math.round(clamp(hx,x+3,x+w-4)); ctx.fillStyle='#0a0610'; ctx.fillRect(tx-2,y+h,5,2); ctx.fillStyle='#f2ead8'; ctx.fillRect(tx-1,y+h,3,1); ctx.fillRect(tx,y+h+1,1,1); ctx.fillStyle='#0a0610'; ctx.fillRect(tx,y+h+2,1,1);
    lin.forEach((l,i)=>texto(l,x+3,y+2+i*9,1,'#14182c',null)); }
}
function rosto(id,x,y,lado,tam=22,key){
  const d=LUTADORES[id], img=IMG[key||id]&&IMG[key||id][d.anim.idle[0]], [sx,sy]=d.rosto, n=tam-2;
  ctx.fillStyle='#0a0610'; ctx.fillRect(x-1,y-1,tam+2,tam+2); ctx.fillStyle=d.moldura; ctx.fillRect(x,y,tam,tam); ctx.fillStyle='#14182c'; ctx.fillRect(x+1,y+1,n,n);
  if(!img) return;
  ctx.save(); ctx.beginPath(); ctx.rect(x+1,y+1,n,n); ctx.clip();
  const r=d.res||1, ox=sx-(n-20)/2*r, oy=sy-(n-20)/2*r, vira=(lado<0)!==(d.nat<0);
  if(vira){ ctx.translate(x+1+n,y+1); ctx.scale(-1,1); ctx.drawImage(img,ox,oy,n*r,n*r,0,0,n,n); } else ctx.drawImage(img,ox,oy,n*r,n*r,x+1,y+1,n,n);
  ctx.restore();
}
function barraVida(f,x,y,w,lado){
  ctx.fillStyle='#0a0610'; ctx.fillRect(x-1,y-1,w+2,9); ctx.fillStyle='#f2ead8'; ctx.fillRect(x,y,w,7); ctx.fillStyle='#280c10'; ctx.fillRect(x+1,y+1,w-2,5);
  const vw=Math.round((w-2)*f.vida/100), rw=Math.round((w-2)*f.rastro/100);
  const desenha=(larg,cores)=>{ for(let j=0;j<5;j++){ ctx.fillStyle=cores[j]; ctx.fillRect(lado>0?x+1:x+w-1-larg, y+1+j, larg, 1); } };
  desenha(rw,['#ff7a6a','#e8301e','#c41e14','#a01410','#7a0c0a']);
  desenha(vw, f.vida>30 ? ['#d8ff8a','#9aee2a','#62c81a','#3e9a10','#2a700a'] : ['#fff08a','#ffd21a','#f0a010','#c87008','#8a4a04']);
  // guarda
  const gw=Math.round((w-2)*f.guarda/100); ctx.fillStyle='#0a0610'; ctx.fillRect(x-1,y+8,w+2,4); ctx.fillStyle='#1a2440'; ctx.fillRect(x,y+9,w,2);
  ctx.fillStyle = f.guarda<30 ? (Math.floor(performance.now()/120)%2?'#ff6a3a':'#c83a1a') : '#5ab8ff'; ctx.fillRect(lado>0?x:x+w-gw, y+9, gw, 2);
}
const COR_NIVEL=[['#b8ff7a','#5ad82a','#2e9a10'],['#9ae0ff','#2a9aff','#1a5ad8'],['#e0a8ff','#a04aff','#6a1ad8']];
function textoPassiva(f){ const p=f.def.passiva.id, P=f.p;
  switch(p){
    case 'vento': return 'VENTO '+'+'.repeat(f.cortes)+(f.ventoPronto?' PRONTO':''); case 'casca': return f.casca?'CASCA OK':'CASCA...'; case 'sangue': return 'SANGUE x'+f.pilhas;
    case 'furia': return f.vida<35?'FURIA!':'FURIA'; case 'sombra': return 'SOMBRA';
    case 'rock': return P.rockT>0?'MODO ROCK!':'NOTAS '+P.notas+'/5'; case 'ingredientes': return 'INGREDIENTES '+P.ingr.size+'/3'; case 'balas': return 'BALAS '+P.balas;
    case 'coracoes': return P.sucubo?'SUCUBO!':'CORACOES '+P.cor+'/3'+(P.provJanela>0?' !':''); case 'insignias': return P.imuneT>0?'ORDEM UNIDA!':'INSIGNIAS '+P.insig+'/3';
    case 'fe': return P.feUsada?'FE USADA':'FE'; case 'banana': return 'BANANA'; case 'copia': return P.copia?'COPIA PRONTA':'COPIA'; case 'objecao': return 'OBJECAO '+(P.blocos||0)+'/3';
    case 'tentaculos': return 'TENTACULOS '+P.tent; case 'cafune': return 'CAFUNE'; case 'axe': return 'AXE '+P.axe+'/5'; case 'batida': return 'BATIDA';
    case 'fantasia': return P.fantasia>0?'FANTASIA '+Math.ceil(P.fantasia):'RASGOU!'; case 'previsao': return P.prevT<=0?'PREVISAO OK':'PREVISAO...';
    case 'adrenalina': return P.imuneT>0?'ADRENALINA!':(P.adrenUsada?'USADA':'ADRENALINA'); case 'saque': return 'SAQUE'; case 'engajamento': return P.buffT>0?'PATROCINIO!':'LIKES '+P.likes;
    case 'sede': return 'SEDE'; case 'invencao': return P.escudo?'ESCUDO':(P.molaT>0?'MOLA':'INVENCAO '+Math.ceil(P.gadT)); }
  return ''; }
function barraPoder(f,x,y,w,lado){
  ctx.fillStyle='#0a0610'; ctx.fillRect(x-1,y-1,w+2,8); ctx.fillStyle='#f2ead8'; ctx.fillRect(x,y,w,6); ctx.fillStyle='#14182c'; ctx.fillRect(x+1,y+1,w-2,4);
  const seg=(w-2)/3, nivel=Math.floor(f.poder/NIVEL), t=performance.now();
  for(let i=0;i<3;i++){ const ch=clamp((f.poder-i*NIVEL)/NIVEL,0,1); if(ch<=0) continue; const larg=Math.round(seg*ch), c=COR_NIVEL[i];
    const bx = lado>0 ? x+1+Math.round(seg*i) : x+w-1-Math.round(seg*i)-larg;
    for(let j=0;j<4;j++){ ctx.fillStyle=c[j<1?0:(j<3?1:2)]; ctx.fillRect(bx,y+1+j,larg,1); } }
  for(let i=1;i<3;i++){ ctx.fillStyle='#0a0610'; ctx.fillRect(x+Math.round(seg*i)+(lado>0?1:0),y,1,6); }
  const cheio=nivel>=3, piscar=cheio&&Math.floor(t/120)%2;
  const rot = nivel>=3&&f.escolha==='final' ? 'MAX' : String(nivel);
  const cor = piscar?'#ffffff':(nivel>0?COR_NIVEL[nivel-1][0]:'#8a8aa0');
  texto(rot, lado>0?x+w+4:x-4-(rot.length*6-1), y-1, 1, cor);
  if(f.escolha==='passiva'){ const s=textoPassiva(f); texto(s, lado>0?x:x+w-(s.length*6-1), y-9, 1, f.def.cores, '#0a0610');
    if(f.def.passiva.id==='batida'){ const fase=tempoBatida%0.6, on=fase<0.11||fase>0.55; ctx.fillStyle=on?'#ff2a8a':'#3a1428'; ctx.fillRect(lado>0?x+s.length*6+3:x+w-s.length*6-9,y-8,5,5); } }
}
function hud(){
  const bw=Math.floor(W/2)-46;
  rosto(P1.id,4,4,1,22,P1.img);
  barraVida(P1,30,6,bw,-1); texto(P1.def.nome,30,19,1,P1.def.cores);
  if(!P2.oculto){ rosto(P2.id,W-26,4,-1,22,P2.img); barraVida(P2,W-30-bw,6,bw,1); texto(P2.def.nome,W-30-(P2.def.nome.length*6-1),19,1,P2.def.cores); }
  if(JOGO.modo!=='treino'&&JOGO.modo!=='teste') for(let i=0;i<2;i++){ ctx.fillStyle=i<P1.vitorias?'#ffd21a':'#3a3a4a'; ctx.fillRect(30+bw-10-i*7,19,5,5); ctx.fillStyle=i<P2.vitorias?'#ffd21a':'#3a3a4a'; ctx.fillRect(W-30-bw+5+i*7,19,5,5); }
  const cx=Math.floor(W/2); ctx.fillStyle='#0a0610'; ctx.fillRect(cx-15,2,30,21); ctx.fillStyle='#c9a24a'; ctx.fillRect(cx-14,3,28,19); ctx.fillStyle='#14182c'; ctx.fillRect(cx-13,4,26,17);
  if(JOGO.modo==='treino'||JOGO.modo==='teste'){ ctx.fillStyle='#ffd21a'; const inf=["0110110","1001001","1001001","0110110"]; for(let j=0;j<4;j++) for(let i=0;i<7;i++) if(inf[j][i]==='1') ctx.fillRect(cx-7+i*2,9+j*2,2,2); }
  else texto(String(Math.ceil(relogio)).padStart(2,'0'),cx-11,6,2,['#fff6a0','#ffd21a','#ff9a1e','#ff6a1e'],null);
  const pw=Math.min(105,bw); barraPoder(P1,12,H-12,pw,1); if(!P2.oculto) barraPoder(P2,W-12-pw,H-12,pw,-1);
  for(const [f,x,lado] of [[P1,10,1],[P2,W-10,-1]]) if(f.comboT>0&&f.combo>=2){ const s=f.combo+' HITS', w=s.length*12-2; texto(s, lado>0?x:x-w, 36, 2, ['#ffffff','#fff27a','#ffb01e','#ff6a1e']); }
  if(JOGO.modo==='arcade') texto('LUTA '+(JOGO.luta+1)+'/'+JOGO.fila.length,'c',25,1,'#c8c0d8');
  if(JOGO.modo==='infinito') texto('SEQUENCIA '+JOGO.sequencia,'c',25,1,'#c8c0d8');
  if(JOGO.modo==='treino') texto('TREINO','c',25,1,'#c8c0d8');
}
function arenaAtual(){ return (P1&&P1.p.rockT>0)||(P2&&P2.p.rockT>0) ? 'rock' : JOGO.arena; }
function fundoRua(x){ ARENAS.fundo(ctx,'rua',x); }
const COLS=13;
function posRetrato(k){ const linha=Math.floor(k/COLS), col=k%COLS, n=Math.min(COLS,ORDEM.length-linha*COLS); return [Math.round((W-n*24+2)/2)+col*24, H-53+linha*25]; }
function telaSelecao(){
  ARENAS.fundo(ctx,'rua',300); ctx.fillStyle='rgba(5,6,12,.7)'; ctx.fillRect(0,0,W,H);
  texto('ESCOLHA SEU LUTADOR','c',3,1,FOGO);
  const id=ORDEM[cursor], d=LUTADORES[id], t=performance.now()/1000;
  ctx.globalAlpha=0.6; if(IMG.comum.sombra.width) ctx.drawImage(IMG.comum.sombra, 30, 96, 32, 9); ctx.globalAlpha=1;
  const [arq,n,fps]=d.anim.idle; sprite(id,arq,Math.floor(t*fps)%n,46,100,1);
  texto(d.nome,82,16,2,d.cores); texto(d.estilo,83,33,1,'#c8c0d8');
  const sem=s=>s.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  texto('FINAL: '+d.final.nome,83,44,1,'#c8a8ff',null);
  texto('PASSIVA: '+sem(d.passiva.nome).replace(/[^A-Z0-9 !?.,:-]/g,''),83,53,1,'#a8e8c8',null);
  texto('ESP: '+sem(d.esp?d.esp.nome:'ESPECIAL').replace(/[^A-Z0-9 !?.,:-]/g,''),83,62,1,'#ffd88a',null);
  for(let k=0;k<ORDEM.length;k++){ const [x,y]=posRetrato(k); rosto(ORDEM[k],x,y,1,22);
    if(k===cursor && Math.floor(t*6)%2){ ctx.strokeStyle='#ffd21a'; ctx.lineWidth=2; ctx.strokeRect(x-2,y-2,26,26); } }
  if(Math.floor(t*2)%2) texto('TOQUE DUAS VEZES PARA ESCOLHER','c',H-4-1,1,'#f2ead8',null);
}
function telaVS(){
  ARENAS.fundo(ctx,JOGO.arena,300); ctx.fillStyle='rgba(5,6,12,.55)'; ctx.fillRect(0,0,W,H);
  const k=Math.min(1,estT*3), a=JOGO.p1, b=escolhaCPU, t=performance.now()/1000;
  const xa=Math.round(-40+k*(W*0.28+40)), xb=Math.round(W+40-k*(W*0.28+40));
  for(const [id,x,face] of [[a,xa,1],[b,xb,-1]]){ const d=LUTADORES[id], [arq,n,fps]=d.anim.idle; ctx.globalAlpha=0.6; if(IMG.comum.sombra.width) ctx.drawImage(IMG.comum.sombra,x-16,112,32,9); ctx.globalAlpha=1; sprite(id,arq,Math.floor(t*fps)%n,x,116,face); }
  texto(LUTADORES[a].nome, Math.round(W*0.28-LUTADORES[a].nome.length*6), 128, 2, LUTADORES[a].cores);
  texto(LUTADORES[b].nome, Math.round(W*0.72-LUTADORES[b].nome.length*6), 128, 2, LUTADORES[b].cores);
  if(JOGO.modo==='arcade') texto('LUTA '+(JOGO.luta+1)+' DE '+JOGO.fila.length,'c',12,1,'#f2ead8');
  if(JOGO.modo==='infinito') texto('SEQUENCIA: '+JOGO.sequencia+'   RECORDE: '+JOGO.recorde,'c',12,1,'#f2ead8');
  const an=ARENAS.lista.find(x=>x.id===JOGO.arena); if(an) texto(an.nome,'c',24,1,'#c8c0d8');
  if(estT>0.35) texto('VS','c',44,5,FOGO);
}
function telaFundoMenu(){ const t=performance.now()/1000; ARENAS.fundo(ctx,'rua',300+Math.sin(t*0.08)*280); ctx.fillStyle='rgba(5,6,12,.5)'; ctx.fillRect(0,0,W,H); }
function telaGaleria(){
  const id=ORDEM[galeriaIdx], d=LUTADORES[id];
  ARENAS.fundo(ctx,'rua',420); ctx.fillStyle='rgba(5,6,12,.35)'; ctx.fillRect(0,0,W,H);
  const poses=d.poses, dur=1.1, i=Math.floor(galeriaT/dur)%poses.length, tl=galeriaT%dur, spec=specPorArquivo(d,poses[i]);
  const q = spec[3] ? Math.floor(tl*spec[2])%spec[1] : Math.min(spec[1]-1,Math.floor(tl*spec[2]));
  const x=Math.round(W*0.24);
  ctx.globalAlpha=0.6; if(IMG.comum.sombra.width) ctx.drawImage(IMG.comum.sombra,x-16,CHAO-Y0-4,32,9); ctx.globalAlpha=1;
  sprite(id,spec[0],q,x,CHAO-Y0,1);
}
function desenhar(){
  ctx.setTransform(RES,0,0,RES,0,0); ctx.imageSmoothingEnabled=false;
  if(estado==='menu'||estado==='escolha'||estado==='arena'){ telaFundoMenu(); return; }
  if(estado==='galeria'){ telaGaleria(); return; }
  if(estado==='selecao'){ telaSelecao(); return; }
  if(estado==='vs'){ telaVS(); return; }
  ctx.save();
  if(tremor>0) ctx.translate(Math.round((Math.random()-0.5)*4*tremor/0.11), Math.round((Math.random()-0.5)*3));
  const ar=arenaAtual();
  ARENAS.fundo(ctx,ar,camX-W/2);
  if(cine && cine.t<0.9){ ctx.fillStyle=`rgba(5,6,12,${Math.min(0.75,cine.t*3)})`; ctx.fillRect(0,0,W,H); }
  desenhaArmadilhas();
  desenhaRastros();
  const ord=[P1,P2].sort((a,b)=>(['golpe','agarra','final'].includes(a.est))-(['golpe','agarra','final'].includes(b.est)));
  for(const f of ord) desenhaLutador(f);
  for(const f of ord) desenhaArco(f);
  desenhaProjeteis(); desenhaPoeira();
  for(const s of faiscas) desenhaFaisca(s);
  ARENAS.frente(ctx,ar,camX-W/2);
  ctx.restore();
  if(flash>0){ ctx.fillStyle=`rgba(255,255,255,${flash*2})`; ctx.fillRect(0,0,W,H); }
  if(JOGO.modo!=='teste') hud(); else { texto('TESTE DOS CONTROLES','c',6,1,'#f2ead8'); barraPoder(P1,12,H-12,Math.min(105,W/2-46),1); }
  desenhaFlutuantes();
  desenhaBaloes();
  if(cine && cine.t<0.9){ const f=cine.f, k=Math.min(1,cine.t*4);
    ctx.fillStyle=f.def.final.cor; ctx.fillRect(0,Math.round(H*0.36),Math.round(W*k),3); ctx.fillRect(Math.round(W*(1-k)),Math.round(H*0.62),W,3);
    rosto(f.id,Math.round(W/2-20),Math.round(H*0.38),f===P1?1:-1,40,f.img);
    texto(f.def.final.nome,'c',Math.round(H*0.66),2,['#ffffff',f.def.final.cor,f.def.final.cor]); }
  if(textoGrande){ const k=Math.min(1,textoGrande.t*6), esc=textoGrande.s==='K.O.'?5:(textoGrande.s.length>8?3:4); if(k>0.3) texto(textoGrande.s,'c',58-esc*2,esc,FOGO); }
  if(JOGO.modo==='teste' && JOGO.ultimoBotaoT>0) texto(JOGO.ultimoBotao,'c',40,3,FOGO);
  if(estado==='fim'||estado==='campeao'){ ctx.fillStyle='rgba(5,6,12,.55)'; ctx.fillRect(0,0,W,H);
    texto(fim,'c',30,4, fim==='DERROTA'?['#ffffff','#c8c8d8','#8a8aa8','#5a5a78']:FOGO);
    if(JOGO.modo==='infinito') texto('SEQUENCIA: '+JOGO.sequencia+'   RECORDE: '+JOGO.recorde,'c',66,1,'#f2ead8');
    if(estado==='campeao') texto('VOCE VENCEU TODO MUNDO!','c',66,1,'#f2ead8'); }
}

// ---------- tela e laço
function redimensionar(){
  const w=innerWidth, h=innerHeight, esc=Math.max(1,h/H);
  W=clamp(Math.round(w/esc),240,420); cv.width=W*RES; cv.height=H*RES;
  const e2=Math.min(w/W,h/H); cv.style.width=Math.round(W*e2)+'px'; cv.style.height=Math.round(H*e2)+'px';
  ctx.setTransform(RES,0,0,RES,0,0); ctx.imageSmoothingEnabled=false;
  if(window.aoRedimensionar) window.aoRedimensionar();
}
addEventListener('resize',redimensionar);
let ultimo=0, acum=0;
let ultimoErro=null;
function quadro(agora){ requestAnimationFrame(quadro); // agenda antes: um erro nunca mais congela o jogo
  const dt=Math.min(0.05,(agora-(ultimo||agora))/1000); ultimo=agora; acum+=dt;
  try{ while(acum>=1/60){ passo(1/60); acum-=1/60; } desenhar(); }
  catch(e){ acum=0; ctx.restore(); if(!ultimoErro) console.error(e); ultimoErro=String(e&&e.message||e).toUpperCase().replace(/[^A-Z0-9 .:,()\/+?!-]/g,' ').slice(0,60); }
  if(ultimoErro){ ctx.fillStyle='rgba(120,0,0,.8)'; ctx.fillRect(0,H-9,W,9); texto('ERRO: '+ultimoErro,2,H-8,1,'#ffffff'); } }
aoCarregar=()=>{ redimensionar(); ctx.fillStyle='#05060c'; ctx.fillRect(0,0,W,H); texto('PREPARANDO OS LUTADORES...','c',H/2-4,1,'#f2ead8');
  setTimeout(()=>{ medirCorpos(); ARENAS.preparar(IMG.comum.rua); requestAnimationFrame(quadro); if(window.aoIniciar) window.aoIniciar(); },30); };
