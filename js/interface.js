// ================= INTERFACE: menus, configurações, pausa, galeria e controles de toque =================
'use strict';
const $=s=>document.querySelector(s);
const SECOES={menu:'mMenu',jogar:'mJogar',dlc:'mDLC',selecao:'mSelecao',escolha:'mEscolha',arena:'mArena',galeria:'mGaleria',config:'mConfig',editar:'mEditar',pausa:'mPausa',comandos:'mComandos',fim:'mFim',luta:null};
let ui='menu', modoEscolhido='arcade', configDe='menu', posBackup=null;
const controles=$('#controles');

// ---------- configuração salva no aparelho
const POS_PADRAO={joy:[.14,.74], soco:[.73,.87], chute:[.835,.87], esp:[.94,.87], pega:[.73,.645], prov:[.835,.645], final:[.94,.645], parry:[.62,.87], pausa:[.5,.93]};
function carregarConfig(){ try{ const c=JSON.parse(localStorage.getItem('arena.config')||'null'); if(c) Object.assign(CONFIG,c); }catch(e){} if(!CONFIG.pos) CONFIG.pos=JSON.parse(JSON.stringify(POS_PADRAO)); for(const k in POS_PADRAO) if(!CONFIG.pos[k]) CONFIG.pos[k]=POS_PADRAO[k].slice(); }
function salvarConfig(){ try{ localStorage.setItem('arena.config',JSON.stringify(CONFIG)); }catch(e){} }
function aplicarConfig(){
  controles.className = 'estilo-'+CONFIG.estilo + (controles.classList.contains('ativo')?' ativo':'') + (ui==='editar'?' editando':'');
  document.documentElement.style.setProperty('--tam',CONFIG.tamanho); document.documentElement.style.setProperty('--opac',CONFIG.opacidade);
  for(const el of controles.querySelectorAll('.ctl')){ const p=CONFIG.pos[el.dataset.id]; el.style.left=(p[0]*100)+'%'; el.style.top=(p[1]*100)+'%'; }
  $('#cfgSomOn').classList.toggle('on',CONFIG.som); $('#cfgSomOff').classList.toggle('on',!CONFIG.som);
  $('#cfgVolume').value=CONFIG.volume; $('#cfgTam').value=CONFIG.tamanho; $('#cfgOpac').value=CONFIG.opacidade;
  for(const b of $('#cfgEstilo').children) b.classList.toggle('on',b.dataset.v===CONFIG.estilo);
  for(const id of ['#cfgDif','#cfgDif2']) for(const b of $(id).children) b.classList.toggle('on',b.dataset.v===CONFIG.dificuldade);
  const DT={facil:'CPU erra bastante e quase não apara',medio:'CPU equilibrada',dificil:'CPU pune seus erros e apara metade dos golpes',aprimorado:'CPU apara quase tudo e aprende seu estilo'};
  $('#difTxt').textContent=DT[CONFIG.dificuldade]||'';
}
for(const id of ['#cfgDif','#cfgDif2']) for(const b of $(id).children) b.addEventListener('click',()=>{ audio(); bip('cursor'); CONFIG.dificuldade=b.dataset.v; salvarConfig(); aplicarConfig(); });
$('#cfgEsquecer').addEventListener('click',()=>{ audio(); bip('escolhe'); PERFIL=Object.assign({},PERFIL_VAZIO); perfilSujo=1; salvarPerfil(); $('#cfgEsquecer').querySelector('small').textContent='apagado'; });

// ---------- troca de telas
function irPara(novo){
  ui=novo;
  for(const [k,id] of Object.entries(SECOES)) if(id) document.getElementById(id).classList.toggle('ativa',k===novo);
  const mostra = novo==='luta'||novo==='editar';
  controles.classList.toggle('ativo',mostra); controles.classList.toggle('editando',novo==='editar');
  for(const el of controles.querySelectorAll('.ctl')) el.hidden = novo==='selecao' && el.dataset.id!=='joy';
  if(novo==='jogar') $('#recordeTxt').textContent='recorde: '+JOGO.recorde;
  if(novo==='luta'&&P1){ $('#bChute').textContent=P1.def.rotuloChute||'CHUTE'; }
  if(novo==='arena') montarArenas();
}
for(const b of document.querySelectorAll('[data-ir]')) b.addEventListener('click',()=>{ audio(); bip('cursor'); const alvo=b.dataset.ir;
  if(alvo==='mGaleria'){ estado='galeria'; galeriaT=0; preencherGaleria(); irPara('galeria'); return; }
  if(alvo==='mConfig'){ configDe='menu'; estado='menu'; irPara('config'); return; }
  if(alvo==='mJogar'){ estado='menu'; irPara('jogar'); return; }
  if(alvo==='mDLC'){ estado='menu'; irPara('dlc'); return; }
  estado='menu'; irPara('menu'); });
for(const b of document.querySelectorAll('[data-modo]')) b.addEventListener('click',()=>{ audio(); bip('escolhe'); modoEscolhido=b.dataset.modo; JOGO.rival=null; cursor=Math.max(0,ORDEM.indexOf(JOGO.p1)); estado='selecao'; irPara('selecao'); });

// ---------- seleção e escolha final/passiva
function confirmarSelecao(){ const d=LUTADORES[ORDEM[cursor]]; bip('escolhe'); estado='escolha';
  $('#escolhaCab').textContent=d.nomeCompleto+': escolha o estilo'; $('#cFinalNome').textContent=d.final.nome;
  $('#cPassNome').textContent=d.passiva.nome; $('#cPassDesc').textContent=d.passiva.desc; irPara('escolha'); }
let escolhaFeita='final';
for(const c of document.querySelectorAll('[data-escolha]')) c.addEventListener('click',()=>{ audio(); bip('escolhe'); escolhaFeita=c.dataset.escolha; estado='arena'; irPara('arena'); });
function montarArenas(){ const box=$('#arenasLista'); if(box.dataset.pronto) return; box.dataset.pronto=1;
  const todas=[...ARENAS.lista,{id:'aleatoria',nome:'ALEATORIA',desc:'Sorteia uma arena a cada luta.'}];
  for(const a of todas){ const b=document.createElement('button'); b.className='cartaArena'; b.dataset.arena=a.id;
    let mini=null; try{ mini=a.id==='aleatoria'?null:ARENAS.miniatura(a.id,160,80); }catch(e){}
    if(mini){ const i=document.createElement('img'); try{ i.src=mini.toDataURL(); }catch(e){} i.alt=''; b.append(i); } else { const q=document.createElement('div'); q.className='interrog'; q.textContent='?'; b.append(q); }
    const n=document.createElement('strong'); n.textContent=a.nome.charAt(0)+a.nome.slice(1).toLowerCase(); const d=document.createElement('span'); d.textContent=a.desc; b.append(n,d);
    b.onclick=()=>{ audio(); bip('escolhe'); JOGO.arenaEscolhida=a.id; comecarSessao(modoEscolhido,ORDEM[cursor],escolhaFeita); irPara('luta'); };
    box.append(b); } }
$('[data-voltar-escolha]').addEventListener('click',()=>{ estado='escolha'; irPara('escolha'); });
$('#selOk').addEventListener('click',()=>{ audio(); confirmarSelecao(); });
$('[data-voltar-selecao]').addEventListener('click',()=>{ estado='selecao'; irPara('selecao'); });
cv.addEventListener('pointerdown',e=>{ audio(); if(estado!=='selecao') return;
  const r=cv.getBoundingClientRect(), x=(e.clientX-r.left)*W/r.width, y=(e.clientY-r.top)*H/r.height;
  const i=ORDEM.findIndex((_,k)=>{ const [bx,by]=posRetrato(k); return x>=bx&&x<bx+30&&y>=by&&y<by+30; });
  if(i>=0){ if(i===cursor) confirmarSelecao(); else { cursor=i; bip('cursor'); } } });
function moverCursor(d){ if(estado==='selecao'){ cursor=(cursor+d+ORDEM.length)%ORDEM.length; bip('cursor'); } }
function moverLinha(d){ if(estado==='selecao'){ const n=cursor+d*COLS; if(n>=0&&n<ORDEM.length){ cursor=n; bip('cursor'); } } }

// ---------- galeria de personagens
function preencherGaleria(){ const id=ORDEM[galeriaIdx], d=LUTADORES[id];
  $('#gNome').textContent=d.nomeCompleto; $('#gNome').style.color=d.cores[0]; $('#gTitulo').textContent=d.titulo+' · '+d.estilo;
  const dl=$('#gFicha'); dl.replaceChildren(); for(const [k,v] of Object.entries(d.ficha)){ const dt=document.createElement('dt'), dd=document.createElement('dd'); dt.textContent=k; dd.textContent=v; dl.append(dt,dd); }
  $('#gHist').textContent=d.historia; $('#gFinal').textContent='Especial final: '+d.final.nome; $('#gPass').textContent='Passiva: '+d.passiva.nome; $('#gPassDesc').textContent=d.passiva.desc; }
$('#gAnt').addEventListener('click',()=>{ galeriaIdx=(galeriaIdx+ORDEM.length-1)%ORDEM.length; galeriaT=0; bip('cursor'); preencherGaleria(); });
$('#gProx').addEventListener('click',()=>{ galeriaIdx=(galeriaIdx+1)%ORDEM.length; galeriaT=0; bip('cursor'); preencherGaleria(); });

// ---------- configurações
$('#cfgSomOn').onclick=()=>{ CONFIG.som=true; audio(); bip('cursor'); salvarConfig(); aplicarConfig(); };
$('#cfgSomOff').onclick=()=>{ CONFIG.som=false; salvarConfig(); aplicarConfig(); };
$('#cfgVolume').oninput=e=>{ CONFIG.volume=+e.target.value; salvarConfig(); };
$('#cfgVolume').onchange=()=>{ audio(); bip('acerto'); };
for(const b of $('#cfgEstilo').children) b.onclick=()=>{ CONFIG.estilo=b.dataset.v; salvarConfig(); aplicarConfig(); bip('cursor'); };
$('#cfgTam').oninput=e=>{ CONFIG.tamanho=+e.target.value; salvarConfig(); aplicarConfig(); };
$('#cfgOpac').oninput=e=>{ CONFIG.opacidade=+e.target.value; salvarConfig(); aplicarConfig(); };
$('#cfgPadrao').onclick=()=>{ Object.assign(CONFIG,{som:true,volume:0.8,estilo:'arcade',tamanho:1,opacidade:0.85,pos:JSON.parse(JSON.stringify(POS_PADRAO))}); salvarConfig(); aplicarConfig(); bip('escolhe'); };
$('#cfgVoltar').onclick=()=>{ bip('cursor'); if(configDe==='pausa'){ irPara('pausa'); } else { estado='menu'; irPara('menu'); } };
$('#cfgTestar').onclick=()=>{ audio(); configDe='menu'; JOGO.pausado=false; comecarSessao('teste',JOGO.p1||'rubi','final'); irPara('luta'); };
$('#cfgPosicao').onclick=()=>{ audio(); posBackup=JSON.parse(JSON.stringify(CONFIG.pos)); comecarSessao('teste',JOGO.p1||'rubi','final'); JOGO.pausado=true; irPara('editar'); aplicarConfig(); };
$('#edSalvar').onclick=()=>{ salvarConfig(); sairDoTeste(); bip('escolhe'); };
$('#edPadrao').onclick=()=>{ CONFIG.pos=JSON.parse(JSON.stringify(POS_PADRAO)); aplicarConfig(); };
$('#edCancelar').onclick=()=>{ CONFIG.pos=posBackup; aplicarConfig(); sairDoTeste(); };
function sairDoTeste(){ JOGO.pausado=false; estado='menu'; configDe='menu'; irPara('config'); aplicarConfig(); }

// ---------- pausa
function pausar(){ if(ui!=='luta') return; JOGO.pausado=true; const teste=JOGO.modo==='teste';
  $('#pRecomecar').hidden=teste; $('#pConfig').hidden=teste; $('#pSair').textContent=teste?'Sair do teste':'Sair para o menu'; irPara('pausa'); bip('cursor'); }
$('#pContinuar').onclick=()=>{ JOGO.pausado=false; irPara('luta'); };
$('#pRecomecar').onclick=()=>{ JOGO.pausado=false; recomecarLuta(); irPara('luta'); };
$('#pComandos').onclick=()=>irPara('comandos');
$('#cmdVoltar').onclick=()=>irPara('pausa');
$('#pConfig').onclick=()=>{ configDe='pausa'; irPara('config'); };
$('#pSair').onclick=()=>{ if(JOGO.modo==='teste'){ sairDoTeste(); return; } JOGO.pausado=false; estado='menu'; irPara('menu'); };
function recomecarLuta(){ P1=null; P2=null; round=1; if(JOGO.modo==='treino'||JOGO.modo==='teste'){ novoRound(); estado='luta'; } else { estado='vs'; estT=0; } }

// ---------- fim da luta
window.aoFimDaLuta=()=>{ setTimeout(()=>{ if(!['fim','campeao'].includes(estado)) return;
  const acoes=$('#fimAcoes'); acoes.replaceChildren();
  const add=(txt,fn)=>{ const b=document.createElement('button'); b.className='op'; b.textContent=txt; b.onclick=()=>{ audio(); bip('escolhe'); fn(); }; acoes.append(b); };
  if(estado==='campeao') add('Jogar de novo',()=>{ comecarSessao('arcade',JOGO.p1,JOGO.escolha); irPara('luta'); });
  else if(JOGO.venceu) add('Próxima luta',()=>{ proximaLuta(false); irPara('luta'); });
  else if(JOGO.modo==='infinito') add('Recomeçar',()=>{ comecarSessao('infinito',JOGO.p1,JOGO.escolha); irPara('luta'); });
  else add('Tentar de novo',()=>{ recomecarLuta(); irPara('luta'); });
  add('Trocar lutador',()=>{ estado='selecao'; irPara('selecao'); });
  add('Menu',()=>{ estado='menu'; irPara('menu'); });
  irPara('fim'); },1300); };

// ---------- controles de toque: joystick
const joy=$('#joy'), bola=$('#bola'); let joyId=null, joyFlick=0;
function lerJoy(e){ const r=joy.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2, raio=r.width*0.36;
  let dx=e.clientX-cx, dy=e.clientY-cy; const d=Math.hypot(dx,dy); if(d>raio){ dx*=raio/d; dy*=raio/d; }
  entrada.x=dx/raio; entrada.y=dy/raio; const s=CONFIG.tamanho; bola.style.transform=`translate(${dx/s}px,${dy/s}px)`;
  if(estado==='selecao'){ const f=Math.abs(entrada.x)>0.6?Math.sign(entrada.x):0, v=Math.abs(entrada.y)>0.6?Math.sign(entrada.y)*10:0, k=f||v; if(k&&k!==joyFlick){ if(f) moverCursor(f); else moverLinha(Math.sign(v)); } joyFlick=k; } }
joy.addEventListener('pointerdown',e=>{ e.preventDefault(); audio(); if(ui==='editar') return arrastar(e,joy); joyId=e.pointerId; joy.setPointerCapture(e.pointerId); lerJoy(e); });
joy.addEventListener('pointermove',e=>{ if(e.pointerId===joyId) lerJoy(e); });
for(const ev of ['pointerup','pointercancel','lostpointercapture']) joy.addEventListener(ev,e=>{ if(e.pointerId!==joyId) return; joyId=null; entrada.x=0; entrada.y=0; joyFlick=0; bola.style.transform=''; });

// ---------- botões de ação
const ACOES={
  soco:()=>{ if(estado==='selecao') return confirmarSelecao(); if(P1) golpear(P1,'soco',dirP1()); },
  chute:()=>{ if(P1) golpear(P1,'chute',dirP1()); },
  esp:()=>{ if(P1) especial(P1); },
  parry:()=>{ if(P1) aparar(P1); },
  final:()=>{ if(P1) especialFinal(P1); },
  pega:()=>{ if(P1) agarrar(P1); },
  prov:()=>{ if(P1) provocar(P1); },
  pausa:()=>pausar()
};
const ROTULO={soco:'SOCO!',chute:'CHUTE!',esp:'ESPECIAL!',final:'FINAL!',pega:'AGARRAO!',prov:'PROVOCA!',parry:'PARRY!',pausa:'PAUSA'};
for(const el of controles.querySelectorAll('.bt')){
  el.addEventListener('pointerdown',e=>{ e.preventDefault(); audio(); if(ui==='editar') return arrastar(e,el);
    el.setPointerCapture(e.pointerId); el.classList.add('press'); const id=el.dataset.id; JOGO.ultimoBotao=ROTULO[id]; JOGO.ultimoBotaoT=0.7; ACOES[id](); });
  for(const ev of ['pointerup','pointercancel','lostpointercapture']) el.addEventListener(ev,()=>el.classList.remove('press'));
}
// arrastar no modo de edição
function arrastar(e,el){ el.setPointerCapture(e.pointerId); const id=el.dataset.id;
  const mover=ev=>{ CONFIG.pos[id]=[clamp(ev.clientX/innerWidth,0.04,0.96),clamp(ev.clientY/innerHeight,0.06,0.95)]; aplicarConfig(); };
  const soltar=()=>{ el.removeEventListener('pointermove',mover); el.removeEventListener('pointerup',soltar); el.removeEventListener('pointercancel',soltar); };
  el.addEventListener('pointermove',mover); el.addEventListener('pointerup',soltar); el.addEventListener('pointercancel',soltar); }

// botão FINAL apagado (passiva) ou brilhando (barra no nível 3)
setInterval(()=>{ const bp=$('#bParry'); bp.classList.toggle('off',!!(P1&&P1.parryCd>0)); bp.classList.toggle('pronto',!!(P1&&P1.parryT>0));
  const b=$('#bFinal'); const temFinal=P1&&P1.escolha==='final';
  b.classList.toggle('off',!!P1&&!temFinal); b.classList.toggle('pronto',!!(temFinal&&P1.poder>=PODER_MAX&&estado==='luta')); },120);

// ---------- teclado
addEventListener('keydown',e=>{ if(e.repeat) return; audio(); const k=e.key.toLowerCase();
  if(k==='escape'||k==='p'){ if(ui==='luta') pausar(); else if(ui==='pausa'){ JOGO.pausado=false; irPara('luta'); } return; }
  if(ui!=='luta'&&ui!=='selecao') return;
  if(k==='arrowleft'||k==='a'){ tec.esq=true; moverCursor(-1); } if(k==='arrowright'||k==='d'){ tec.dir=true; moverCursor(1); }
  if(k==='arrowup'||k==='w'||k===' '){ tec.cima=true; moverLinha(-1); } if(k==='arrowdown'||k==='s'){ tec.baixo=true; moverLinha(1); }
  const mapa={z:'soco',j:'soco',enter:'soco',x:'chute',k:'chute',c:'esp',l:'esp',v:'final',f:'pega',g:'prov',h:'parry',e:'parry'};
  if(mapa[k]){ JOGO.ultimoBotao=ROTULO[mapa[k]]; JOGO.ultimoBotaoT=0.7; ACOES[mapa[k]](); } });
addEventListener('keyup',e=>{ const k=e.key.toLowerCase(); if(k==='arrowleft'||k==='a') tec.esq=false; if(k==='arrowright'||k==='d') tec.dir=false; if(k==='arrowup'||k==='w'||k===' ') tec.cima=false; if(k==='arrowdown'||k==='s') tec.baixo=false; });

// ---------- início
window.aoRedimensionar=()=>{ $('#gire').hidden = innerWidth>=innerHeight; };
window.aoIniciar=()=>{ carregarConfig(); aplicarConfig(); estado='menu'; irPara('menu'); };
document.addEventListener('visibilitychange',()=>{ if(document.hidden && ui==='luta') pausar(); });
// DLC: Lili HD contra a Lili gótica HD, arena sorteada
$('#dlcVesperJoga').addEventListener('click',()=>{ audio(); bip('escolhe'); JOGO.rival=null; JOGO.arenaEscolhida='aleatoria'; comecarSessao('arauto','vesper','final'); irPara('luta'); });
$('#dlcVesperEnfrenta').addEventListener('click',()=>{ audio(); bip('escolhe'); JOGO.rival='vesper'; modoEscolhido='arauto'; cursor=Math.max(0,ORDEM.indexOf(JOGO.p1)); estado='selecao'; irPara('selecao'); });
$('#dlcLili').addEventListener('click',()=>{ audio(); bip('escolhe'); JOGO.arenaEscolhida='aleatoria'; comecarSessao('dlc','lili_hd','final'); irPara('luta'); });
