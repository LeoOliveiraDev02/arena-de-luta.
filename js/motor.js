// ================= MOTOR DA LUTA (simulação + desenho no canvas) =================
'use strict';
const cv=document.getElementById('tela'), ctx=cv.getContext('2d');
const H=160, Y0=26, CHAO=133, PALCO=1200, PODER_MAX=300, NIVEL=100;
let W=340;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const sorteia=a=>a[Math.floor(Math.random()*a.length)];

// ---------- imagens
const IMG={comum:{}}; let faltam=0, aoCarregar=null;
function carrega(alvo,nome,src){ src=(window.EMBUTIDO&&window.EMBUTIDO[src])||src; const im=new Image(); faltam++; im.onload=im.onerror=()=>{ if(--faltam===0&&aoCarregar) aoCarregar(); }; im.src=src; alvo[nome]=im; }
for(const id of ORDEM){ const d=LUTADORES[id]; IMG[id]={}; const arqs=new Set();
  for(const a of Object.values(d.anim)) arqs.add(a[0]); for(const g of Object.values(d.golpe)) arqs.add(g.anim[0]);
  for(const a of arqs) carrega(IMG[id],a,'assets/sprites/'+d.pasta+'/'+a+'.png'); }
carrega(IMG.comum,'rua','assets/cenarios/rua.png'); carrega(IMG.comum,'sombra','assets/sprites/sombra.png');
function specPorArquivo(d,arq){ for(const a of Object.values(d.anim)) if(a[0]===arq) return a; for(const g of Object.values(d.golpe)) if(g.anim[0]===arq) return g.anim; return d.anim.idle; }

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
const CONFIG={som:true, volume:0.8, estilo:'arcade', tamanho:1, opacidade:0.85, pos:null};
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
}

// ---------- estado global
const JOGO={ tela:'menu', modo:'arcade', p1:'rubi', escolha:'final', fila:[], luta:0, sequencia:0, recorde:0, pausado:false, ultimoBotao:null, ultimoBotaoT:0 };
let P1=null, P2=null, faiscas=[], tremor=0, pausa=0, lento=1, estado='menu', estT=0, round=1, relogio=60, textoGrande=null, camX=600, flash=0, fim=null;
let baloes=[], projeteis=[], rastros=[], cine=null, cursor=0, escolhaCPU=null, galeriaIdx=0, galeriaT=0;
const entrada={x:0,y:0,puloAntes:false};
const tec={esq:false,dir:false};
const tras=()=> P1 && ((P1.face>0&&(tec.esq||entrada.x<-0.35))||(P1.face<0&&(tec.dir||entrada.x>0.35)));

function lutador(id,x,face,escolha){
  return {id,def:LUTADORES[id],x,y:0,vx:0,vy:0,face,vida:100,rastro:100,poder:0,est:'idle',t:0,golpe:null,acertou:false,stun:0,combo:0,comboT:0,vitorias:0,
    escolha, fila:null, _gp:0, casca:false, cascaT:0, cortes:0, ventoPronto:false, pilhas:0, oculto:false, ia:{t:0,cd:0,defT:0,acao:'para'}};
}
function fala(f,s,dur=1.6){ baloes=baloes.filter(b=>b.f!==f); baloes.push({f,s,t:0,dur}); bip('fala'); }

// ---------- sessão (modos de jogo)
function comecarSessao(modo,p1,escolha){
  JOGO.modo=modo; JOGO.p1=p1; JOGO.escolha=escolha; JOGO.luta=0; JOGO.sequencia=0;
  const outros=ORDEM.filter(k=>k!==p1);
  JOGO.fila = modo==='arcade' ? outros.slice().sort(()=>Math.random()-0.5) : [];
  proximaLuta(true);
}
function proximaLuta(primeira){
  if(!primeira) JOGO.luta++;
  if(JOGO.modo==='arcade') escolhaCPU=JOGO.fila[JOGO.luta];
  else if(JOGO.modo==='infinito'){ const outros=ORDEM.filter(k=>k!==JOGO.p1&&k!==escolhaCPU); escolhaCPU=sorteia(outros.length?outros:ORDEM.filter(k=>k!==JOGO.p1)); }
  else escolhaCPU=ORDEM[(ORDEM.indexOf(JOGO.p1)+1)%ORDEM.length];
  P1=null; P2=null; round=1;
  if(JOGO.modo==='treino'||JOGO.modo==='teste'){ novoRound(); estado='luta'; textoGrande=null; }
  else { estado='vs'; estT=0; bip('escolhe'); }
}
function novoRound(){
  const v1=P1?P1.vitorias:0, v2=P2?P2.vitorias:0;
  P1=lutador(JOGO.p1,560,1,JOGO.escolha); P2=lutador(escolhaCPU,640,-1,Math.random()<0.5?'final':'passiva');
  P1.vitorias=v1; P2.vitorias=v2;
  if(JOGO.modo==='teste'){ P2.oculto=true; P2.x=2000; }
  if(JOGO.modo==='treino'||JOGO.modo==='teste'){ P1.poder=PODER_MAX; }
  estado='intro'; estT=0; relogio=60; camX=600; faiscas=[]; lento=1; textoGrande=null; baloes=[]; projeteis=[]; rastros=[]; cine=null;
  if(round===1 && JOGO.modo!=='treino' && JOGO.modo!=='teste'){
    const chave=[P1.id,P2.id].sort().join('|'), conv=CONVERSAS[chave];
    JOGO.conversa = conv ? conv.map(([q,s])=>[q===P1.id?P1:P2,s]) : [[P1,sorteia(P1.def.frases.intro)],[P2,sorteia(P2.def.frases.intro)]];
  } else JOGO.conversa=[];
}

// ---------- animação
function specDe(f){
  const d=f.def, A=d.anim;
  if(f.est==='golpe'||f.est==='final') return d.golpe[f.golpe].anim;
  if(f.est==='agarra') return f.t<0.95 ? d.golpe.soco.anim : d.golpe.chute.anim;
  if(f.est==='ko') return A.ko;
  if(f.est==='dano'||f.est==='defesa'||f.est==='preso') return A.dano;
  if(f.est==='ar') return A.sobe ? (f.vy<0?A.sobe:A.desce) : A.pulo;
  if(f.est==='anda') return A.anda;
  return A.idle;
}
function quadroDe(f){
  const spec=specDe(f), [arq,n,fps,repete]=spec, d=f.def; let q=Math.floor(f.t*fps);
  if(f.est==='ko') q = d.koGira ? 1 : Math.min(n-1,q);
  else if(f.est==='defesa'||f.est==='preso') q=f.est==='preso'?Math.min(1,n-1):0;
  else if(f.est==='agarra'){ q=Math.floor((f.t%0.3)/0.3*n); }
  else if(f.est==='final'){ q=Math.floor(f.t*fps*1.6)%n; }
  else if(f.est==='provoca'){ q=Math.floor(f.t*fps*1.8)%n; }
  else if(f.est==='ar' && d.puloPorVel) q = f.vy<-60?1:(f.vy<60?2:3);
  else q = repete ? q%n : Math.min(n-1,q);
  return {arq,q};
}
const duracao=(f)=>{ const [,n,fps]=f.def.golpe[f.golpe].anim; return n/fps+0.06; };
const livre=f=>f.est==='idle'||f.est==='anda'||f.est==='ar';
function mult(f){ let m=1; if(f.escolha==='passiva'){ const p=f.def.passiva.id; if(p==='furia'&&f.vida<35) m*=1.3; if(p==='sangue') m*=1+0.06*f.pilhas; } return m; }

// ---------- ações
function atacar(f,tipo){
  if(!livre(f)||(estado!=='luta')) return false;
  const g=f.def.golpe;
  if(f.est==='ar' && tipo!=='esp') tipo='aereo';
  if(tipo==='esp'){ if(f.poder<NIVEL) return false; f.poder-=NIVEL; const e=g.esp; if(e.salto){ f.vx=f.face*e.salto[0]; f.vy=e.salto[1]; f.y=Math.max(f.y,1); } }
  f.est='golpe'; f.golpe=tipo; f.t=0; f.acertou=false; bip(g[tipo].corte?'lamina':'vento'); return true;
}
function especialFinal(f){
  if(estado!=='luta'||f.escolha!=='final'||f.poder<PODER_MAX||!(f.est==='idle'||f.est==='anda')) return false;
  const o=f===P1?P2:P1; if(o.oculto) { f.poder=0; fala(f,f.def.final.nome); return true; }
  f.poder=0; f.est='final'; f.golpe='soco'; f.t=0; f.vx=0;
  cine={f, o, t:0, golpes:0}; bip('final'); flash=0.15; return true;
}
function agarrar(f){
  if(estado!=='luta'||!(f.est==='idle'||f.est==='anda')) return false;
  const o=f===P1?P2:P1, dist=Math.abs(o.x-f.x);
  if(o.oculto||dist>34||o.y>0||o.est==='ko'||o.est==='agarra'||o.est==='preso'){ f.est='golpe'; f.golpe='soco'; f.t=0; f.acertou=true; fala(f,'?',0.6); return false; }
  f.est='agarra'; f.t=0; f.vx=0; o.est='preso'; o.t=0; o.vx=0; o.golpe=null; f.face=o.x>f.x?1:-1; o.face=-f.face;
  bip('agarra'); fala(f,f.def.frases.agarrao,1.4); return true;
}
function provocar(f){
  if(estado!=='luta'||!(f.est==='idle'||f.est==='anda')) return false;
  f.est='provoca'; f.t=0; f.vx=0; fala(f,sorteia(f.def.frases.prov),1.3); return true;
}
function pular(f,dir){ if(estado==='luta'&&(f.est==='idle'||f.est==='anda')){ f.est='ar'; f.vy=-f.def.pulo; f.y=1; f.t=0; f.vx=dir*70; } }

// ---------- acerto
function aplicarDano(a,d,dano,atord,emp,tipoFaisca,px,py,forte){
  // passivas de quem apanha
  if(d.escolha==='passiva'){
    const p=d.def.passiva.id;
    if(p==='sombra' && Math.random()<0.25 && d.est!=='preso' && d.y===0){
      rastros.push({id:d.id,...quadroDe(d),x:d.x,y:d.y,face:d.face,t:0,cor:'#a07aff'}); bip('fumaca');
      d.x=clamp(a.x-a.face*30,20,PALCO-20); d.face=a.face; d.est='idle'; d.t=0; fala(d,'POF!',0.6); return false; }
    if(p==='casca' && d.casca){ d.casca=false; d.cascaT=0; dano*=0.5; atord=0; fala(d,'CASCA GROSSA!',0.7); }
    if(p==='sangue') d.pilhas=Math.min(8,d.pilhas+1);
  }
  dano*=mult(a);
  a.combo=(a.comboT>0?a.combo+1:1); a.comboT=1.1;
  d.vida=Math.max(0,d.vida-dano); d.golpe=null;
  if(atord>0){ d.est='dano'; d.t=0; d.stun=atord; d.vx=a.face*emp; if(d.y>0||forte==='lanca'){ d.vy=-150; d.y=Math.max(d.y,1); } }
  a.poder=Math.min(PODER_MAX,a.poder+18); d.poder=Math.min(PODER_MAX,d.poder+8);
  faiscas.push({x:px,y:py,t:0,tipo:tipoFaisca,dir:a.face});
  pausa=forte?0.1:0.06; tremor=forte?0.22:0.12; bip(tipoFaisca==='corte'?'corte':(forte?'forte':'acerto'));
  if(a.escolha==='passiva' && a.def.passiva.id==='vento' && tipoFaisca==='corte'){ a.cortes++; if(a.cortes>=3){ a.cortes=0; a.ventoPronto=true; } }
  if(d.vida<=0) nocaute(a,d);
  return true;
}
function nocaute(a,d){
  d.est='ko'; d.t=0; d.vx=a.face*120; d.vy=-160; d.y=Math.max(d.y,1); cine=null;
  if(JOGO.modo==='treino'){ d.vida=100; d.rastro=100; d.est='dano'; d.stun=0.8; return; }
  estado='ko'; estT=0; lento=0.35; flash=0.25; bip('ko'); textoGrande={s:'K.O.',t:0};
}
function acerto(a,d,g){
  if(d.oculto) return;
  const dist=(d.x-a.x)*a.face;
  if(dist<=-6||dist>g.alc+8) return;
  if(!g.ar && d.y>34) return;
  if(d.est==='ko') return;
  a.acertou=true;
  const segurandoTras = d===P1 ? tras() : d.ia.defT>0;
  const px=a.x+a.face*Math.max(8,Math.min(dist,g.alc-4)), py=CHAO-d.y-(g.ar?30:26);
  if(segurandoTras && d.y===0 && (d.est==='idle'||d.est==='anda'||d.est==='defesa') && !g.esp){
    d.est='defesa'; d.stun=0.2; d.t=0; d.vx=a.face*g.emp*0.6; d.vida=Math.max(1,d.vida-g.dano*0.12); d.poder=Math.min(PODER_MAX,d.poder+10);
    faiscas.push({x:px,y:py,t:0,tipo:'defesa'}); bip('defesa'); pausa=0.04; return;
  }
  aplicarDano(a,d,g.dano,g.atord,g.emp,g.corte?'corte':(g.forte?'forte':'normal'),px,py,g.forte?(g.esp?'lanca':1):0);
  if(a.ventoPronto && !g.esp){ a.ventoPronto=false; projeteis.push({x:a.x+a.face*20,y:CHAO-30,vx:a.face*230,dono:a,vida:1.4,tipo:'vento'}); bip('lamina'); }
}

// ---------- física e regras por lutador
function fisica(f,o,dt){
  if(f.oculto) return;
  const virado=['golpe','dano','ko','defesa','agarra','preso','final'].includes(f.est);
  if(!virado && !o.oculto) f.face = o.x>f.x?1:-1;
  f.t+=dt;
  if(f.y>0||f.vy<0){ f.vy+=640*dt; f.y-=f.vy*dt;
    if(f.y<=0){ f.y=0; f.vy=0; if(f.est==='ar') f.est='idle';
      if(f.est==='golpe'){ const g=f.def.golpe[f.golpe]; if(g.ar||g.salto){ f.est='idle'; f.vx=0; } } } }
  f.x+=f.vx*dt;
  if(f.est==='golpe'){ const g=f.def.golpe[f.golpe], q=Math.floor(f.t*g.anim[2]);
    if(g.arranque && f.y===0) f.vx = q<g.ativo[1] ? f.face*g.arranque*(q<g.ativo[0]?0.35:1) : f.vx;
    if(!f.acertou && q>=g.ativo[0] && q<g.ativo[1]) acerto(f,o,g);
    if(f.t>=duracao(f) && !((g.ar||g.salto)&&f.y>0)){ f.est='idle'; f.t=0;
      if(f.fila){ const prox=f.fila; f.fila=null; atacar(f,prox); } } }
  if(f.est==='agarra'){ // 3 golpes rápidos e arremesso
    const passo=Math.floor(f.t/0.3);
    if(passo>f._gp && passo<=3){ f._gp=passo; const px=o.x-o.face*0, py=CHAO-24;
      if(passo<3) aplicarDano(f,o,3,0,0,'normal',px,py,0);
      else { aplicarDano(f,o,9,0.9,0,'forte',px,py,1); if(o.est!=='ko'){ o.est='dano'; o.stun=0.9; o.t=0; o.vx=f.face*190; o.vy=-190; o.y=1; } bip('arremesso'); tremor=0.25; } }
    if(f.t>1.15){ f.est='idle'; f.t=0; f._gp=0; }
  } else f._gp=0;
  if(f.est==='preso' && o.est!=='agarra'){ f.est='idle'; f.t=0; }
  if(f.est==='provoca' && f.t>1.2){ f.est='idle'; f.t=0; f.poder=Math.min(PODER_MAX,f.poder+25); }
  if(f.y===0 && !['anda','ar'].includes(f.est) && !(f.est==='golpe'&&f.def.golpe[f.golpe].arranque)) f.vx*=Math.pow(0.0008,dt);
  if(f.est==='dano'||f.est==='defesa'){ f.stun-=dt; if(f.stun<=0&&f.y===0){ f.est='idle'; f.t=0; } }
  if(f.comboT>0) f.comboT-=dt;
  if(f.rastro>f.vida) f.rastro-=dt*(f.est==='dano'?6:22); if(f.rastro<f.vida) f.rastro=f.vida;
  // passivas contínuas
  if(f.escolha==='passiva'){ const p=f.def.passiva.id;
    if(p==='casca' && !f.casca){ f.cascaT+=dt; if(f.cascaT>=6){ f.casca=true; f.cascaT=0; } } }
  // treino: rival se recupera
  if(JOGO.modo==='treino' && f===P2 && f.est!=='dano'){ f.vida=Math.min(100,f.vida+dt*30); }
  if((JOGO.modo==='treino'||JOGO.modo==='teste') && f===P1) f.poder=PODER_MAX;
}
function velocidade(f){ let v=f.def.vel; if(f.escolha==='passiva'&&f.def.passiva.id==='furia'&&f.vida<35) v*=1.15; return v; }

// ---------- especial final (cena)
function passoFinal(dt){
  const c=cine, f=c.f, o=c.o; c.t+=dt; f.t+=dt;
  if(c.t<0.9) return; // corte de cena: tempo parado
  if(c.t<1.05){ const alvo=o.x-f.face*28; f.x+= (alvo-f.x)*Math.min(1,dt*18); rastros.push({id:f.id,...quadroDe(f),x:f.x,y:f.y,face:f.face,t:0,cor:f.def.final.cor}); return; }
  const n=Math.floor((c.t-1.05)/0.13);
  if(n>c.golpes && c.golpes<6){ c.golpes=n; const ult=c.golpes>=6; f.golpe=ult?'chute':(c.golpes%2?'soco2':'soco'); f.t=0;
    rastros.push({id:f.id,...quadroDe(f),x:f.x,y:f.y,face:f.face,t:0,cor:f.def.final.cor});
    const px=o.x-f.face*6, py=CHAO-26-Math.random()*10;
    if(o.est!=='ko'){ o.est='dano'; o.stun=ult?1.0:0.5; o.t=0; o.vx=0; }
    aplicarDano(f,o,ult?12:4,ult?1.0:0.5,ult?230:0,f.def.golpe.soco.corte?'corte':'forte',px,py,ult?'lanca':1);
    if(ult){ tremor=0.4; flash=0.2; } }
  if(c.t>2.1 || o.est==='ko'){ cine=null; f.est='idle'; f.t=0; }
}

// ---------- inteligência do rival
function ia(f,o,dt){
  if(f.oculto) return;
  if(JOGO.modo==='treino'){ if(f.est==='anda') f.est='idle'; f.vx=0; return; }
  const m=f.ia, g=f.def.golpe; m.t-=dt; m.cd-=dt; m.defT-=dt;
  if(!(f.est==='idle'||f.est==='anda')) return;
  const dist=Math.abs(o.x-f.x), alc=g.soco.alc;
  if(o.est==='golpe' && dist<(o.def.golpe[o.golpe].alc+14) && m.defT<=0 && Math.random()<0.045) m.defT=0.45;
  if(m.defT>0){ f.est='idle'; f.vx=0; return; }
  if(f.escolha==='final' && f.poder>=PODER_MAX && dist<120 && Math.random()<0.02){ especialFinal(f); return; }
  if(m.t<=0){ m.t=0.12+Math.random()*0.3;
    if(dist>alc){ m.acao = Math.random()<0.85?'vem':(Math.random()<0.5?'pula':(Math.random()<0.4?'provoca':'para')); }
    else if(dist<24){ m.acao = Math.random()<0.3?'vai':(Math.random()<0.4?'agarra':'bate'); }
    else m.acao = (m.cd<=0 && Math.random()<0.75) ? 'bate' : (Math.random()<0.3?'vai':'para');
  }
  if(m.acao==='pula'){ pular(f,f.face); m.acao='para'; return; }
  if(m.acao==='provoca'){ provocar(f); m.acao='para'; m.cd=0.6; return; }
  if(m.acao==='agarra' && m.cd<=0){ agarrar(f); m.cd=1.2; m.acao='para'; return; }
  if(m.acao==='bate' && m.cd<=0 && dist<alc+4){
    const r=Math.random(), tipo = f.poder>=NIVEL&&r<0.22 ? 'esp' : (r<0.6?'soco':'chute');
    atacar(f,tipo); if(tipo==='soco'&&Math.random()<0.5) f.fila='soco2';
    m.cd=0.5+Math.random()*0.7; m.acao='para'; return; }
  const sp = m.acao==='vem' ? f.face*velocidade(f)*0.78 : m.acao==='vai' ? -f.face*velocidade(f)*0.6 : 0;
  f.vx=sp; f.est = sp ? 'anda' : 'idle';
}

// ---------- passo da simulação
function passo(dt){
  if(JOGO.pausado) return;
  estT+=dt; galeriaT+=dt;
  for(const s of faiscas) s.t+=dt; faiscas=faiscas.filter(s=>s.t<0.32);
  for(const b of baloes) b.t+=dt; baloes=baloes.filter(b=>b.t<b.dur);
  for(const r of rastros) r.t+=dt; rastros=rastros.filter(r=>r.t<0.35);
  if(textoGrande) textoGrande.t+=dt;
  if(tremor>0) tremor-=dt; if(flash>0) flash-=dt; if(JOGO.ultimoBotaoT>0) JOGO.ultimoBotaoT-=dt;
  if(['menu','selecao','escolha','galeria','fim','campeao'].includes(estado)) return;
  if(estado==='vs'){ if(estT>1.9) novoRound(); return; }
  if(estado==='intro'){
    const conv=JOGO.conversa||[], tConv=conv.length*1.5;
    const i=Math.floor(estT/1.5); if(i<conv.length && !conv[i].dito){ conv[i].dito=true; fala(conv[i][0],conv[i][1],1.45); }
    if(estT>tConv && !textoGrande) textoGrande={s:'ROUND '+round,t:0};
    if(estT>tConv+1.2 && textoGrande && textoGrande.s!=='FIGHT!'){ textoGrande={s:'FIGHT!',t:0}; bip('sino'); }
    if(estT>tConv+2){ estado='luta'; textoGrande=null; }
  }
  if(pausa>0){ pausa-=dt; return; }
  if(cine){ passoFinal(dt); return; }
  const d=dt*lento;
  if(estado==='luta'){
    if(JOGO.modo!=='treino'&&JOGO.modo!=='teste') relogio-=d;
    if(P1.est==='idle'||P1.est==='anda'){ let q=(tec.dir?1:0)-(tec.esq?1:0); if(Math.abs(entrada.x)>0.35) q=Math.sign(entrada.x);
      if(JOGO.modo==='teste'&&q) P1.face=q;
      const tr=(q!==0&&q!==P1.face); P1.vx=q*velocidade(P1)*(tr?0.78:1); P1.est=q?'anda':'idle'; }
    if(entrada.y<-0.55 && !entrada.puloAntes){ let q=Math.abs(entrada.x)>0.35?Math.sign(entrada.x):0; pular(P1,q); }
    entrada.puloAntes = entrada.y<-0.55;
    ia(P2,P1,d);
    if(relogio<=0){ relogio=0; estado='ko'; estT=0; textoGrande={s:'TIME',t:0}; }
  }
  if(!['fim','campeao'].includes(estado)){ fisica(P1,P2,d); fisica(P2,P1,d); }
  for(const p of projeteis){ p.x+=p.vx*d; p.vida-=d; const alvo=p.dono===P1?P2:P1;
    if(!alvo.oculto && alvo.est!=='ko' && Math.abs(alvo.x-p.x)<14 && alvo.y<30){ p.vida=0; aplicarDano(p.dono,alvo,8,0.4,90,'corte',p.x,p.y,1); } }
  projeteis=projeteis.filter(p=>p.vida>0);
  if(!P2.oculto){ const dx=P2.x-P1.x; if(Math.abs(dx)<24 && P1.y<20 && P2.y<20 && P1.est!=='agarra' && P2.est!=='agarra'){ const m=(24-Math.abs(dx))/2*Math.sign(dx||1); P1.x-=m; P2.x+=m; } }
  const alvoCam = P2.oculto ? P1.x : (P1.x+P2.x)/2;
  camX += (clamp(alvoCam, W/2, PALCO-W/2)-camX)*Math.min(1,dt*6);
  for(const f of [P1,P2]) if(!f.oculto) f.x=clamp(f.x, Math.max(16,camX-W/2+14), Math.min(PALCO-16,camX+W/2-14));
  if(estado==='ko'){
    if(estT>1.0) lento=1;
    if(estT>1.6 && !JOGO.vitoriaDita){ JOGO.vitoriaDita=true; const v=P1.vida>P2.vida?P1:(P2.vida>P1.vida?P2:null); if(v&&v.est!=='ko') fala(v,sorteia(v.def.frases.vitoria),1.4); }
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
function sprite(id,arq,q,x,y,face,extra){
  const d=LUTADORES[id], img=IMG[id][arq]; if(!img||!img.width) return;
  ctx.save(); ctx.translate(Math.round(x),Math.round(y)); if(extra) extra();
  if(face!==d.nat) ctx.scale(-1,1);
  ctx.drawImage(img, q*d.fw, 0, d.fw, d.fh, -d.ax, -d.ay, d.fw, d.fh); ctx.restore();
}
const telaX = x => x-camX+W/2;
function desenhaLutador(f){
  if(f.oculto) return;
  const {arq,q}=quadroDe(f), sx=telaX(f.x), sy=CHAO-Y0-Math.round(f.y);
  const esp=1-Math.min(0.5,f.y/120); ctx.globalAlpha=0.6; if(IMG.comum.sombra.width) ctx.drawImage(IMG.comum.sombra, Math.round(sx-10*esp), CHAO-Y0-4, Math.round(20*esp), 8); ctx.globalAlpha=1;
  const furia = f.escolha==='passiva' && f.def.passiva.id==='furia' && f.vida<35;
  if(furia||(f.escolha==='passiva'&&f.def.passiva.id==='sangue'&&f.pilhas>=4)){ // aura
    const t=performance.now()/90; ctx.fillStyle=furia?'#ff5a1a':'#ffc81a';
    for(let i=0;i<6;i++){ const a=t*0.7+i; ctx.globalAlpha=0.5; ctx.fillRect(Math.round(sx+Math.sin(a)*9),Math.round(sy-40+((t*3+i*9)%40)),1,2); } ctx.globalAlpha=1; }
  sprite(f.id,arq,q,sx,sy,f.face,()=>{
    if(f.est==='ko' && f.def.koGira && f.y===0 && f.t>0.4){ ctx.rotate(-f.face*Math.PI/2); ctx.translate(0,8); }
    if((f.est==='dano'||f.est==='preso') && Math.floor(f.t*30)%2===0) ctx.filter='brightness(2.2)';
    else if(furia) ctx.filter='saturate(1.6) brightness(1.15)';
  });
  if(f.escolha==='passiva' && f.def.passiva.id==='casca' && f.casca){ ctx.fillStyle='#c8c8d8'; const x=Math.round(sx)-3, y=sy-58; ctx.fillRect(x,y,7,2); ctx.fillRect(x+1,y+2,5,2); ctx.fillRect(x+2,y+4,3,2); }
}
function desenhaRastros(){
  for(const r of rastros){ ctx.globalAlpha=0.45*(1-r.t/0.35); sprite(r.id,r.arq,r.q,telaX(r.x),CHAO-Y0-Math.round(r.y),r.face,()=>{ ctx.filter='brightness(0) saturate(100%)'; }); }
  ctx.globalAlpha=1;
  for(const r of rastros){ ctx.globalAlpha=0.35*(1-r.t/0.35); ctx.globalCompositeOperation='lighter'; sprite(r.id,r.arq,r.q,telaX(r.x),CHAO-Y0-Math.round(r.y),r.face); ctx.globalCompositeOperation='source-over'; }
  ctx.globalAlpha=1;
}
function desenhaFaisca(s){
  const x=Math.round(telaX(s.x)), y=Math.round(s.y-Y0), k=s.t/0.32;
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
  for(const p of projeteis){ const x=Math.round(telaX(p.x)), y=Math.round(p.y-Y0), dir=Math.sign(p.vx);
    for(let i=0;i<14;i++){ const yy=i-7, xx=Math.round(Math.sqrt(Math.max(0,49-yy*yy))*0.9)*dir; ctx.fillStyle=i%3?'#ffffff':'#c8f0ff'; ctx.fillRect(x+xx,y+yy,2,1); ctx.fillStyle='rgba(200,240,255,.5)'; ctx.fillRect(x+xx-dir*3,y+yy,3,1); } }
}
function desenhaBaloes(){
  for(const b of baloes){ const f=b.f; if(f.oculto) continue;
    const s=b.s, w=s.length*6+5, x=Math.round(clamp(telaX(f.x)-w/2,2,W-w-2)), y=Math.round(CHAO-Y0-f.y-(f.def.fh>100?74:72)), k=Math.min(1,b.t*8);
    if(k<1&&b.t<0.05) continue;
    ctx.fillStyle='#0a0610'; ctx.fillRect(x-1,y-1,w+2,13); ctx.fillStyle='#f2ead8'; ctx.fillRect(x,y,w,11);
    const tx=Math.round(clamp(telaX(f.x),x+3,x+w-4)); ctx.fillStyle='#0a0610'; ctx.fillRect(tx-2,y+11,5,2); ctx.fillStyle='#f2ead8'; ctx.fillRect(tx-1,y+11,3,1); ctx.fillRect(tx,y+12,1,1); ctx.fillStyle='#0a0610'; ctx.fillRect(tx,y+13,1,1);
    texto(s,x+3,y+2,1,'#14182c',null); }
}
function rosto(id,x,y,lado,tam=22){
  const d=LUTADORES[id], img=IMG[id].idle, [sx,sy]=d.rosto, n=tam-2;
  ctx.fillStyle='#0a0610'; ctx.fillRect(x-1,y-1,tam+2,tam+2); ctx.fillStyle=d.moldura; ctx.fillRect(x,y,tam,tam); ctx.fillStyle='#14182c'; ctx.fillRect(x+1,y+1,n,n);
  ctx.save(); ctx.beginPath(); ctx.rect(x+1,y+1,n,n); ctx.clip();
  const ox=sx-(n-20)/2, oy=sy-(n-20)/2, vira=(lado<0)!==(d.nat<0);
  if(vira){ ctx.translate(x+1+n,y+1); ctx.scale(-1,1); ctx.drawImage(img,ox,oy,n,n,0,0,n,n); } else ctx.drawImage(img,ox,oy,n,n,x+1,y+1,n,n);
  ctx.restore();
}
function barraVida(f,x,y,w,lado){
  ctx.fillStyle='#0a0610'; ctx.fillRect(x-1,y-1,w+2,9); ctx.fillStyle='#f2ead8'; ctx.fillRect(x,y,w,7); ctx.fillStyle='#280c10'; ctx.fillRect(x+1,y+1,w-2,5);
  const vw=Math.round((w-2)*f.vida/100), rw=Math.round((w-2)*f.rastro/100);
  const desenha=(larg,cores)=>{ for(let j=0;j<5;j++){ ctx.fillStyle=cores[j]; ctx.fillRect(lado>0?x+1:x+w-1-larg, y+1+j, larg, 1); } };
  desenha(rw,['#ff7a6a','#e8301e','#c41e14','#a01410','#7a0c0a']);
  desenha(vw, f.vida>30 ? ['#d8ff8a','#9aee2a','#62c81a','#3e9a10','#2a700a'] : ['#fff08a','#ffd21a','#f0a010','#c87008','#8a4a04']);
}
const COR_NIVEL=[['#b8ff7a','#5ad82a','#2e9a10'],['#9ae0ff','#2a9aff','#1a5ad8'],['#e0a8ff','#a04aff','#6a1ad8']];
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
  // indicador da passiva
  if(f.escolha==='passiva'){ const p=f.def.passiva.id; let s='';
    if(p==='vento') s='VENTO '+'+'.repeat(f.cortes)+(f.ventoPronto?' PRONTO':''); else if(p==='casca') s=f.casca?'CASCA OK':'CASCA...'; else if(p==='sangue') s='SANGUE x'+f.pilhas; else if(p==='furia') s=f.vida<35?'FURIA!':'FURIA'; else if(p==='sombra') s='SOMBRA';
    texto(s, lado>0?x:x+w-(s.length*6-1), y-9, 1, f.def.cores, '#0a0610'); }
}
function hud(){
  const bw=Math.floor(W/2)-46;
  rosto(P1.id,4,4,1);
  barraVida(P1,30,6,bw,-1); texto(P1.def.nome,30,16,1,P1.def.cores);
  if(!P2.oculto){ rosto(P2.id,W-26,4,-1); barraVida(P2,W-30-bw,6,bw,1); texto(P2.def.nome,W-30-(P2.def.nome.length*6-1),16,1,P2.def.cores); }
  if(JOGO.modo!=='treino'&&JOGO.modo!=='teste') for(let i=0;i<2;i++){ ctx.fillStyle=i<P1.vitorias?'#ffd21a':'#3a3a4a'; ctx.fillRect(60+i*7,17,5,5); ctx.fillStyle=i<P2.vitorias?'#ffd21a':'#3a3a4a'; ctx.fillRect(W-65-i*7,17,5,5); }
  const cx=Math.floor(W/2); ctx.fillStyle='#0a0610'; ctx.fillRect(cx-15,2,30,21); ctx.fillStyle='#c9a24a'; ctx.fillRect(cx-14,3,28,19); ctx.fillStyle='#14182c'; ctx.fillRect(cx-13,4,26,17);
  if(JOGO.modo==='treino'||JOGO.modo==='teste'){ ctx.fillStyle='#ffd21a'; const inf=["0110110","1001001","1001001","0110110"]; for(let j=0;j<4;j++) for(let i=0;i<7;i++) if(inf[j][i]==='1') ctx.fillRect(cx-7+i*2,9+j*2,2,2); }
  else texto(String(Math.ceil(relogio)).padStart(2,'0'),cx-11,6,2,['#fff6a0','#ffd21a','#ff9a1e','#ff6a1e'],null);
  const pw=Math.min(105,bw); barraPoder(P1,12,H-12,pw,1); if(!P2.oculto) barraPoder(P2,W-12-pw,H-12,pw,-1);
  for(const [f,x,lado] of [[P1,10,1],[P2,W-10,-1]]) if(f.comboT>0&&f.combo>=2){ const s=f.combo+' HITS', w=s.length*12-2; texto(s, lado>0?x:x-w, 34, 2, ['#ffffff','#fff27a','#ffb01e','#ff6a1e']); }
  if(JOGO.modo==='arcade') texto('LUTA '+(JOGO.luta+1)+'/'+JOGO.fila.length,'c',25,1,'#c8c0d8');
  if(JOGO.modo==='infinito') texto('SEQUENCIA '+JOGO.sequencia,'c',25,1,'#c8c0d8');
  if(JOGO.modo==='treino') texto('TREINO','c',25,1,'#c8c0d8');
}
function fundoRua(x){ ctx.drawImage(IMG.comum.rua, Math.round(clamp(x,0,PALCO-W)), Y0, W, H, 0, 0, W, H); }
function posRetrato(k){ const tot=ORDEM.length*32-2; return [Math.round((W-tot)/2)+k*32, H-40]; }
function telaSelecao(){
  fundoRua(300); ctx.fillStyle='rgba(5,6,12,.62)'; ctx.fillRect(0,0,W,H);
  texto('ESCOLHA SEU LUTADOR','c',8,2,FOGO);
  const id=ORDEM[cursor], d=LUTADORES[id], t=performance.now()/1000;
  ctx.globalAlpha=0.6; ctx.drawImage(IMG.comum.sombra, 52, 106, 32, 9); ctx.globalAlpha=1;
  const [arq,n,fps]=d.anim.idle; sprite(id,arq,Math.floor(t*fps)%n,68,110,1);
  texto(d.nome,96,40,3,d.cores); texto(d.estilo,97,66,1,'#c8c0d8');
  texto('FINAL: '+d.final.nome,97,78,1,'#c8a8ff',null);
  texto('PASSIVA: '+d.passiva.nome.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),97,88,1,'#a8e8c8',null);
  for(let k=0;k<ORDEM.length;k++){ const [x,y]=posRetrato(k); rosto(ORDEM[k],x,y,1,28);
    if(k===cursor && Math.floor(t*6)%2){ ctx.strokeStyle='#ffd21a'; ctx.lineWidth=2; ctx.strokeRect(x-2,y-2,32,32); } }
  if(Math.floor(t*2)%2) texto('TOQUE NO RETRATO PARA VER','c',H-8,1,'#f2ead8');
}
function telaVS(){
  fundoRua(300); ctx.fillStyle='rgba(5,6,12,.55)'; ctx.fillRect(0,0,W,H);
  const k=Math.min(1,estT*3), a=JOGO.p1, b=escolhaCPU, t=performance.now()/1000;
  const xa=Math.round(-40+k*(W*0.28+40)), xb=Math.round(W+40-k*(W*0.28+40));
  for(const [id,x,face] of [[a,xa,1],[b,xb,-1]]){ const d=LUTADORES[id], [arq,n,fps]=d.anim.idle; ctx.globalAlpha=0.6; if(IMG.comum.sombra.width) ctx.drawImage(IMG.comum.sombra,x-16,112,32,9); ctx.globalAlpha=1; sprite(id,arq,Math.floor(t*fps)%n,x,116,face); }
  texto(LUTADORES[a].nome, Math.round(W*0.28-LUTADORES[a].nome.length*6), 128, 2, LUTADORES[a].cores);
  texto(LUTADORES[b].nome, Math.round(W*0.72-LUTADORES[b].nome.length*6), 128, 2, LUTADORES[b].cores);
  if(JOGO.modo==='arcade') texto('LUTA '+(JOGO.luta+1)+' DE '+JOGO.fila.length,'c',12,1,'#f2ead8');
  if(JOGO.modo==='infinito') texto('SEQUENCIA: '+JOGO.sequencia+'   RECORDE: '+JOGO.recorde,'c',12,1,'#f2ead8');
  if(estT>0.35) texto('VS','c',44,5,FOGO);
}
function telaFundoMenu(){ const t=performance.now()/1000; fundoRua(300+Math.sin(t*0.08)*280); ctx.fillStyle='rgba(5,6,12,.5)'; ctx.fillRect(0,0,W,H); }
function telaGaleria(){
  const id=ORDEM[galeriaIdx], d=LUTADORES[id];
  fundoRua(420); ctx.fillStyle='rgba(5,6,12,.35)'; ctx.fillRect(0,0,W,H);
  const poses=d.poses, dur=1.1, i=Math.floor(galeriaT/dur)%poses.length, tl=galeriaT%dur, spec=specPorArquivo(d,poses[i]);
  const q = spec[3] ? Math.floor(tl*spec[2])%spec[1] : Math.min(spec[1]-1,Math.floor(tl*spec[2]));
  const x=Math.round(W*0.24);
  ctx.globalAlpha=0.6; if(IMG.comum.sombra.width) ctx.drawImage(IMG.comum.sombra,x-16,CHAO-Y0-4,32,9); ctx.globalAlpha=1;
  sprite(id,spec[0],q,x,CHAO-Y0,1);
}
function desenhar(){
  if(estado==='menu'||estado==='escolha'){ telaFundoMenu(); return; }
  if(estado==='galeria'){ telaGaleria(); return; }
  if(estado==='selecao'){ telaSelecao(); return; }
  if(estado==='vs'){ telaVS(); return; }
  ctx.save();
  if(tremor>0) ctx.translate(Math.round((Math.random()-0.5)*4*tremor/0.11), Math.round((Math.random()-0.5)*3));
  fundoRua(camX-W/2);
  if(cine && cine.t<0.9){ ctx.fillStyle=`rgba(5,6,12,${Math.min(0.75,cine.t*3)})`; ctx.fillRect(0,0,W,H); }
  desenhaRastros();
  const ord=[P1,P2].sort((a,b)=>(['golpe','agarra','final'].includes(a.est))-(['golpe','agarra','final'].includes(b.est)));
  for(const f of ord) desenhaLutador(f);
  desenhaProjeteis();
  for(const s of faiscas) desenhaFaisca(s);
  ctx.restore();
  if(flash>0){ ctx.fillStyle=`rgba(255,255,255,${flash*2})`; ctx.fillRect(0,0,W,H); }
  if(JOGO.modo!=='teste') hud(); else { texto('TESTE DOS CONTROLES','c',6,1,'#f2ead8'); barraPoder(P1,12,H-12,Math.min(105,W/2-46),1); }
  desenhaBaloes();
  if(cine && cine.t<0.9){ const f=cine.f, k=Math.min(1,cine.t*4); // corte de cena do especial final
    ctx.fillStyle=f.def.final.cor; ctx.fillRect(0,Math.round(H*0.36),Math.round(W*k),3); ctx.fillRect(Math.round(W*(1-k)),Math.round(H*0.62),W,3);
    rosto(f.id,Math.round(W/2-20),Math.round(H*0.38),f===P1?1:-1,40);
    texto(f.def.final.nome,'c',Math.round(H*0.66),2,['#ffffff',f.def.final.cor,f.def.final.cor]); }
  if(textoGrande){ const k=Math.min(1,textoGrande.t*6), esc=textoGrande.s==='K.O.'?5:4; if(k>0.3) texto(textoGrande.s,'c',58-esc*2,esc,FOGO); }
  if(JOGO.modo==='teste' && JOGO.ultimoBotaoT>0) texto(JOGO.ultimoBotao,'c',40,3,FOGO);
  if(estado==='fim'||estado==='campeao'){ ctx.fillStyle='rgba(5,6,12,.55)'; ctx.fillRect(0,0,W,H);
    texto(fim,'c',30,4, fim==='DERROTA'?['#ffffff','#c8c8d8','#8a8aa8','#5a5a78']:FOGO);
    if(JOGO.modo==='infinito') texto('SEQUENCIA: '+JOGO.sequencia+'   RECORDE: '+JOGO.recorde,'c',66,1,'#f2ead8');
    if(estado==='campeao') texto('VOCE VENCEU TODO MUNDO!','c',66,1,'#f2ead8'); }
}

// ---------- tela e laço
function redimensionar(){
  const w=innerWidth, h=innerHeight, esc=Math.max(1,h/H);
  W=clamp(Math.round(w/esc),240,420); cv.width=W; cv.height=H;
  const e2=Math.min(w/W,h/H); cv.style.width=Math.round(W*e2)+'px'; cv.style.height=Math.round(H*e2)+'px';
  ctx.imageSmoothingEnabled=false;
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
aoCarregar=()=>{ redimensionar(); requestAnimationFrame(quadro); if(window.aoIniciar) window.aoIniciar(); };
