// ================= ARENAS: a rua (arte CC0) e 5 palcos desenhados por código =================
// Cada palco novo é pintado uma vez num canvas de 1200x240 (mesmo tamanho da rua).
// fundo() desenha o pedaço visível e os efeitos atrás dos lutadores; frente() os efeitos na frente.
'use strict';
const ARENAS=(()=>{
const LISTA=[
  {id:'rua', nome:'RUA DO VIADUTO', desc:'A rua de sempre, debaixo do viaduto.'},
  {id:'rock', nome:'SHOW DE ROCK', desc:'Palco, telão, fumaça e plateia. Casa da Lili.'},
  {id:'cantina', nome:'CANTINA DO BARTO', desc:'Cozinha italiana na hora do rush.'},
  {id:'quermesse', nome:'QUERMESSE DA PAROQUIA', desc:'Festa da igreja com ringue de luta livre.'},
  {id:'pelourinho', nome:'PELOURINHO AO ENTARDECER', desc:'Ladeira colorida e roda de capoeira.'},
  {id:'lab', nome:'LABORATORIO DA DRA FAISCA', desc:'Tubos borbulhando e bobinas soltando faísca.'},
];
const C={}; let rua=null;
const LARG=1200, ALT=240, PISO=120; // linha onde o chão começa (os pés ficam em 133)
function rnd(seed){ let s=seed; return ()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff; }; }
function novo(){ const c=document.createElement('canvas'); c.width=LARG; c.height=ALT; const x=c.getContext('2d'); x.imageSmoothingEnabled=false; return [c,x]; }
const R=(x,cor,a,b,w,h)=>{ x.fillStyle=cor; x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h)); };
function faixa(x,y0,y1,cores){ const n=cores.length; for(let y=y0;y<y1;y++){ const k=(y-y0)/(y1-y0)*(n-1), i=Math.floor(k), f=k-i; // degradê em faixas com linha pontilhada na transição
    x.fillStyle=cores[Math.min(n-1,f>0.5?i+1:i)]; x.fillRect(0,y,LARG,1);
    if(Math.abs(f-0.5)<0.12){ x.fillStyle=cores[Math.min(n-1,f>0.5?i:i+1)]; for(let xx=(y&1);xx<LARG;xx+=2) x.fillRect(xx,y,1,1); } } }
function escreve(x,s,px,py,esc,cor){ for(let k=0;k<s.length;k++){ const g=F[s[k]]; if(!g) continue; for(let j=0;j<7;j++) for(let i=0;i<5;i++) if(g[j*5+i]==='#') R(x,cor,px+k*6*esc+i*esc,py+j*esc,esc,esc); } }
// chão com linhas de perspectiva
function chaoPerspectiva(x,base,linhas,corLinha){ for(let i=0;i<=24;i++){ const xb=i*50; x.strokeStyle=corLinha; x.lineWidth=1; x.beginPath(); x.moveTo(600+(xb-600)*0.55,PISO); x.lineTo(xb+(xb-600)*0.35,ALT); x.stroke(); }
  for(let j=0;j<linhas;j++){ const y=Math.round(PISO+Math.pow(j/linhas,1.6)*(ALT-PISO)); R(x,corLinha,0,y,LARG,1); } }

// ---------- 1. SHOW DE ROCK
function pintaRock(){ const [c,x]=novo(), r=rnd(7);
  faixa(x,0,PISO,['#05030a','#120820','#1e0c30','#2a0e3a']);
  // telão de LED
  R(x,'#0a0a12',330,40,540,64); R(x,'#1a1a28',334,44,532,56);
  for(let i=0;i<532;i+=4) for(let j=0;j<56;j+=4) R(x,(i+j)%8?'#2a1030':'#3a1440',334+i,44+j,3,3);
  escreve(x,'LILI CORVO',410,56,4,'#ff4a9a'); escreve(x,'TURNE DOS URSINHOS DO INFERNO',428,90,1,'#c88aff');
  // treliça
  for(const yy of [26,34]) R(x,'#6a6a7a',0,yy,LARG,2);
  for(let i=0;i<LARG;i+=12){ x.strokeStyle='#4a4a5a'; x.beginPath(); x.moveTo(i,27); x.lineTo(i+6,35); x.lineTo(i+12,27); x.stroke(); }
  for(let i=40;i<LARG;i+=70){ R(x,'#24242e',i,36,10,8); R(x,'#ffd21a',i+2,43,6,2); }
  // caixas de som
  const caixa=(a,b,w,h)=>{ R(x,'#0a0a10',a,b,w,h); R(x,'#1a1a24',a+2,b+2,w-4,h-4); for(let i=a+5;i<a+w-4;i+=4) for(let j=b+8;j<b+h-4;j+=4) R(x,'#2e2e3a',i,j,2,2); R(x,'#c8c8d8',a+w/2-8,b+3,16,2); };
  for(const [a,n] of [[40,3],[1040,3]]) for(let k=0;k<n;k++){ caixa(a,PISO-30-k*28,60,28); caixa(a+62,PISO-30-k*28,60,28); }
  caixa(240,PISO-36,44,36); caixa(916,PISO-36,44,36);
  // bateria
  R(x,'#2a1e2a',540,PISO-10,120,10); x.fillStyle='#e8e0f0'; x.beginPath(); x.arc(600,PISO-24,18,0,Math.PI*2); x.fill(); x.fillStyle='#14101a'; x.beginPath(); x.arc(600,PISO-24,15,0,Math.PI*2); x.fill();
  escreve(x,'LC',590,PISO-30,2,'#ff4a9a');
  for(const [a,b] of [[560,PISO-40],[640,PISO-44]]){ R(x,'#8a8a9a',a,b,2,30); x.fillStyle='#ffd21a'; x.beginPath(); x.ellipse(a+1,b,12,2,0,0,Math.PI*2); x.fill(); }
  R(x,'#c8c8d8',575,PISO-22,10,8); R(x,'#c8c8d8',618,PISO-22,10,8);
  // pedestais de microfone
  for(const a of [450,760]){ R(x,'#8a8a9a',a,PISO-34,1,34); R(x,'#24242e',a-2,PISO-36,4,3); }
  // palco (tábuas)
  for(let y=PISO;y<ALT;y++){ const k=(y-PISO)/(ALT-PISO); R(x,k<0.5?'#2a1e1a':'#24181a',0,y,LARG,1); }
  for(let j=0;j<10;j++){ const y=Math.round(PISO+Math.pow(j/10,1.5)*60); R(x,'#140c0e',0,y,LARG,1); }
  for(let i=0;i<LARG;i+=37) R(x,'#1a1012',i+(i%74?0:18),PISO,1,60);
  R(x,'#0a0608',0,PISO+60,LARG,3); for(let i=8;i<LARG;i+=26) R(x,['#ff4a9a','#3af0ff','#ffd21a','#a04aff'][(i/26|0)%4],i,PISO+61,3,2);
  // plateia
  R(x,'#0a0610',0,PISO+63,LARG,ALT); for(let i=0;i<LARG;i+=9){ const h=6+r()*6; x.fillStyle='#1a0e24'; x.beginPath(); x.arc(i+4,PISO+70-h*0.2+r()*4,5,0,Math.PI*2); x.fill(); if(r()<0.35){ R(x,'#1a0e24',i+2,PISO+54-r()*6,2,12); if(r()<0.5) R(x,'#c8f0ff',i+1,PISO+52,3,2); } }
  C.rock=c; }
// ---------- 2. CANTINA DO BARTO
function pintaCantina(){ const [c,x]=novo(), r=rnd(11);
  faixa(x,0,PISO,['#c89a5a','#e0b878','#e8c890','#e8c890']);
  R(x,'#7a4a2a',0,PISO-22,LARG,22); R(x,'#5a3418',0,PISO-23,LARG,2); for(let i=0;i<LARG;i+=40) R(x,'#6a3e22',i,PISO-21,2,21);
  // azulejos atrás do fogão
  for(let i=680;i<1020;i+=8) for(let j=40;j<PISO-23;j+=8) R(x,((i+j)/8)%2?'#f4f0e8':'#5a8ad8',i,j,7,7);
  // fogão e forno com fogo
  R(x,'#3a3a46',760,PISO-48,180,48); R(x,'#24242e',770,PISO-38,70,30); R(x,'#1a0a04',776,PISO-32,58,22);
  R(x,'#5a5a6a',850,PISO-46,84,6); for(const a of [862,900]){ R(x,'#7a7a8a',a-10,PISO-54,24,8); R(x,'#a0a0b0',a-12,PISO-56,28,3); }
  // janela com lua
  R(x,'#3a2414',170,40,90,56); R(x,'#0a1030',176,46,78,44); x.fillStyle='#f4f0c8'; x.beginPath(); x.arc(230,58,7,0,Math.PI*2); x.fill(); x.fillStyle='#0a1030'; x.beginPath(); x.arc(233,56,6,0,Math.PI*2); x.fill(); R(x,'#3a2414',213,46,4,44); R(x,'#3a2414',176,66,78,3);
  for(let i=0;i<14;i++) R(x,'#f4f0c8',180+r()*70,48+r()*36,1,1);
  // quadro da mamma
  R(x,'#c89020',420,42,60,46); R(x,'#7a4a2a',424,46,52,38); x.fillStyle='#f0c090'; x.beginPath(); x.arc(450,62,9,0,Math.PI*2); x.fill(); R(x,'#e8e8f0',441,52,18,5); R(x,'#2a1a3a',440,72,20,12); escreve(x,'MAMMA',435,90,1,'#7a3a1a');
  // prateleiras com potes e garrafas
  for(const [a,b,w] of [[40,50,110],[520,46,140],[1060,50,120]]){ R(x,'#5a3418',a,b+20,w,3); for(let i=a+4;i<a+w-6;i+=10){ const h=10+r()*8, cor=['#3a8a3a','#8a1a1a','#c8a040','#2a5a8a','#f4f0e8'][Math.floor(r()*5)]; R(x,cor,i,b+20-h,6,h); R(x,'#141018',i+2,b+18-h,2,3); } }
  // réstias de alho e pimenta
  for(const a of [300,640,1000]){ R(x,'#8a6a3a',a,30,1,30); for(let j=0;j<6;j++){ x.fillStyle=j%2?'#f4f0e8':'#e8e0c8'; x.beginPath(); x.arc(a+(j%2?3:-2),36+j*4,3,0,Math.PI*2); x.fill(); } }
  for(const a of [340,960]){ R(x,'#5a3a1a',a,30,1,26); for(let j=0;j<5;j++) R(x,'#d81e1e',a-1+(j%2)*2,34+j*5,3,5); }
  // luminárias
  for(const a of [140,600,1120]){ R(x,'#2a1a10',a,26,1,10); x.fillStyle='#3a6a3a'; x.beginPath(); x.moveTo(a-10,44); x.lineTo(a+10,44); x.lineTo(a+5,36); x.lineTo(a-5,36); x.fill(); R(x,'#fff6b0',a-4,44,9,2); }
  // mesinhas ao fundo
  for(const a of [60,1080]){ R(x,'#f4f0e8',a,PISO-30,70,6); for(let i=a;i<a+70;i+=6) R(x,'#d82a2a',i,PISO-30,3,3); R(x,'#5a3418',a+8,PISO-24,3,24); R(x,'#5a3418',a+58,PISO-24,3,24); R(x,'#c81e2a',a+30,PISO-40,6,10); }
  // piso xadrez em perspectiva
  for(let j=0;j<14;j++){ const y0=Math.round(PISO+Math.pow(j/14,1.5)*(ALT-PISO)), y1=Math.round(PISO+Math.pow((j+1)/14,1.5)*(ALT-PISO));
    for(let i=-12;i<36;i++){ const xa=600+(i*50-600)*(0.55+0.45*j/14), xb=600+((i+1)*50-600)*(0.55+0.45*j/14); R(x,(i+j)&1?'#e8e0d0':'#b8282a',xa,y0,xb-xa+1,y1-y0); } }
  C.cantina=c; }
// ---------- 3. QUERMESSE DA PARÓQUIA
function pintaQuermesse(){ const [c,x]=novo(), r=rnd(23);
  faixa(x,0,PISO,['#05061a','#0a0c2a','#14143a','#24184a','#3a1e4a']);
  for(let i=0;i<120;i++) R(x,r()<0.2?'#ffffff':'#a8a8d8',r()*LARG,r()*70,1,1);
  // igreja
  R(x,'#e8e4d8',470,52,260,PISO-52); R(x,'#c8c0b0',470,52,260,3);
  x.fillStyle='#e8e4d8'; x.beginPath(); x.moveTo(460,54); x.lineTo(600,30); x.lineTo(740,54); x.fill();
  R(x,'#e8e4d8',575,6,50,48); x.fillStyle='#c8482a'; x.beginPath(); x.moveTo(570,8); x.lineTo(600,-12); x.lineTo(630,8); x.fill(); R(x,'#c8a040',599,-4,2,10); R(x,'#c8a040',595,0,10,2);
  R(x,'#3a2a1a',588,22,24,20); x.fillStyle='#c8a040'; x.beginPath(); x.arc(600,32,6,0,Math.PI*2); x.fill();
  for(const a of [500,540,640,680]){ R(x,'#3a2a3a',a,66,18,26); R(x,'#ffd86a',a+2,68,14,22); R(x,'#c8902a',a+8,68,2,22); }
  R(x,'#5a3a22',582,80,36,PISO-80); R(x,'#7a4a2a',584,82,15,PISO-82); R(x,'#ffd86a',599,82,1,PISO-82);
  // barracas
  const barraca=(a,w,cor,nome)=>{ R(x,'#7a5a3a',a,PISO-44,3,44); R(x,'#7a5a3a',a+w-3,PISO-44,3,44); for(let i=0;i<w;i+=8) R(x,(i/8)%2?cor:'#f4f0e8',a+i,PISO-52,8,10); for(let i=0;i<w;i+=8){ x.fillStyle=(i/8)%2?cor:'#f4f0e8'; x.beginPath(); x.moveTo(a+i,PISO-42); x.lineTo(a+i+8,PISO-42); x.lineTo(a+i+4,PISO-38); x.fill(); }
    R(x,'#5a3a22',a,PISO-22,w,22); R(x,'#f4f0e8',a+w/2-nome.length*3-3,PISO-64,nome.length*6+4,10); escreve(x,nome,a+w/2-nome.length*3-1,PISO-63,1,'#c81e2a'); R(x,'#ffd86a',a+6,PISO-28,8,6); };
  barraca(60,130,'#c81e2a','PASTEL'); barraca(250,120,'#2a5ad8','QUENTAO'); barraca(820,120,'#2a9a3a','PESCARIA'); barraca(990,140,'#c8a020','CORREIO ELEGANTE');
  // bandeirinhas
  for(const [y0,cor] of [[30,0],[44,1],[58,2]]) for(let i=0;i<LARG;i+=10){ const y=y0+Math.sin(i/120)*6; x.fillStyle=['#e8302a','#2a8cff','#ffd21a','#2ac85a','#ff6ad8','#f4f0e8'][(i/10+cor)%6|0]; x.beginPath(); x.moveTo(i,y); x.lineTo(i+9,y); x.lineTo(i+4.5,y+7); x.fill(); }
  // ringue: cordas e postes
  for(const a of [120,1080]){ R(x,'#c8c8d8',a-3,PISO-40,6,46); R(x,'#c81e2a',a-4,PISO-38,8,8); R(x,'#2a5ad8',a-4,PISO-24,8,8); }
  for(const [y,cor] of [[PISO-34,'#e8302a'],[PISO-22,'#f4f0e8'],[PISO-10,'#2a5ad8']]) R(x,cor,120,y,960,2);
  // lona do ringue
  for(let y=PISO;y<ALT;y++){ const k=(y-PISO)/(ALT-PISO); R(x,k<0.45?'#d8d4e8':'#c8c4dc',0,y,LARG,1); }
  for(let i=0;i<LARG;i+=60) R(x,'#c0bcd4',i,PISO,1,60); R(x,'#b0acc8',0,PISO+1,LARG,1);
  R(x,'#1a3a9a',0,PISO+58,LARG,ALT); R(x,'#ffd21a',0,PISO+58,LARG,2); for(let i=40;i<LARG;i+=300) escreve(x,'QUERMESSE SAO JUDAS',i,PISO+64,1,'#f4f0e8');
  C.quermesse=c; }
// ---------- 4. PELOURINHO AO ENTARDECER
function pintaPelourinho(){ const [c,x]=novo(), r=rnd(31);
  faixa(x,0,PISO,['#3a1e5a','#7a2a6a','#c84a5a','#f07a3a','#ffb04a','#ffd07a']);
  x.fillStyle='#fff0b0'; x.beginPath(); x.arc(930,70,16,0,Math.PI*2); x.fill(); x.fillStyle='#ffe08a'; x.beginPath(); x.arc(930,70,22,0,Math.PI*2); x.globalAlpha=0.3; x.fill(); x.globalAlpha=1;
  // igreja azul ao fundo
  R(x,'#3a7ac8',540,22,120,PISO-22); R(x,'#2a5a9a',540,22,120,3); R(x,'#3a7ac8',548,4,26,20); R(x,'#3a7ac8',626,4,26,20); R(x,'#f4f0e8',552,8,18,8); R(x,'#f4f0e8',630,8,18,8);
  for(const a of [556,596,630]) { R(x,'#f4f0e8',a,40,14,20); R(x,'#2a3a5a',a+2,42,10,16); }
  // casarões coloridos
  const cores=['#f0c83a','#4ab0d8','#ff7aa8','#6ac85a','#c89ae8','#ff9a3a','#f4f0e8','#3ac8b8'];
  let a=0, k=0; while(a<LARG){ const w=86+Math.floor(r()*44); if(a+w>530&&a<670){ a=670; continue; } const cor=cores[k++%cores.length], topo=26+Math.floor(r()*14);
    R(x,cor,a,topo,w,PISO-topo); R(x,'#c85a2a',a-2,topo-4,w+4,5); R(x,'#8a3a1a',a-2,topo,w+4,1);
    for(let fl=0;fl<2;fl++){ const y=topo+10+fl*36; for(let i=a+10;i<a+w-16;i+=26){ R(x,'#f4f0e8',i-1,y-1,16,26); R(x,fl?'#5a3a22':'#2a4a7a',i+1,y+1,12,22); x.fillStyle='#f4f0e8'; x.beginPath(); x.arc(i+7,y,8,Math.PI,0); x.fill(); x.fillStyle=fl?'#5a3a22':'#2a4a7a'; x.beginPath(); x.arc(i+7,y+1,6,Math.PI,0); x.fill();
        if(fl===0){ R(x,'#24242e',i-3,y+22,20,2); for(let b=i-3;b<i+17;b+=3) R(x,'#24242e',b,y+18,1,5); } } }
    R(x,'rgba(0,0,0,.15)',a+w-6,topo,6,PISO-topo); a+=w; }
  // roda de capoeira (silhuetas)
  for(let i=0;i<9;i++){ const px=330+i*12, py=PISO-2; R(x,'#2a1a2a',px-2,py-16,5,16); x.fillStyle='#2a1a2a'; x.beginPath(); x.arc(px,py-19,3,0,Math.PI*2); x.fill(); if(i===0){ R(x,'#5a3a1a',px+3,py-30,1,24); x.fillStyle='#c8a040'; x.beginPath(); x.arc(px+4,py-12,3,0,Math.PI*2); x.fill(); } if(i%3===1) R(x,'#2a1a2a',px-4,py-22,2,6); }
  // calçamento de pedras (pé de moleque)
  R(x,'#8a7a6a',0,PISO,LARG,ALT-PISO);
  for(let j=0;j<16;j++){ const y=Math.round(PISO+Math.pow(j/16,1.4)*(ALT-PISO)), h=Math.max(3,Math.round(3+j*0.7)), w=Math.max(6,Math.round(8+j*1.4));
    for(let i=(j%2)*w/2-w;i<LARG;i+=w+1){ const cor=['#a08a70','#8a7460','#b09a80','#7a6a58'][Math.floor(r()*4)]; R(x,cor,i,y,w,h); R(x,'#5a4a3a',i,y+h-1,w,1); } }
  x.globalAlpha=0.18; R(x,'#ff9a3a',0,0,LARG,ALT); x.globalAlpha=1;
  C.pelourinho=c; }
// ---------- 5. LABORATÓRIO
function pintaLab(){ const [c,x]=novo(), r=rnd(43);
  faixa(x,0,PISO,['#0a0e16','#121a26','#18222e']);
  for(let i=0;i<LARG;i+=60) for(let j=26;j<PISO;j+=30){ R(x,'#1e2a38',i+1,j+1,58,28); R(x,'#141c28',i,j,60,1); R(x,'#141c28',i,j,1,30); R(x,'#3a4a5a',i+4,j+4,1,1); R(x,'#3a4a5a',i+55,j+4,1,1); }
  for(const y of [32,40]) R(x,'#3a4a5a',0,y,LARG,4); R(x,'#5a6a7a',0,32,LARG,1);
  // tubos de vidro
  const tubo=(a,conteudo)=>{ R(x,'#3a4a5a',a-4,30,40,8); R(x,'#3a4a5a',a-4,PISO-14,40,14); R(x,'#0e2a1a',a,38,32,PISO-52); R(x,'#2aa86a',a,60,32,PISO-74);
    R(x,'rgba(200,255,220,.25)',a+3,38,3,PISO-52); if(conteudo){ x.fillStyle='#1a5a3a'; x.beginPath(); x.arc(a+16,64,6,0,Math.PI*2); x.fill(); R(x,'#1a5a3a',a+12,70,8,22); R(x,'#1a5a3a',a+10,92,4,12); R(x,'#1a5a3a',a+18,92,4,12); R(x,'#ff2a2a',a+18,63,2,1); } };
  tubo(140,1); tubo(320,0); tubo(880,0); tubo(1050,1);
  // monitores
  for(let i=0;i<3;i++) for(let j=0;j<2;j++){ const a=480+i*62, b=46+j*34; R(x,'#2a3442',a,b,58,30); R(x,'#04140c',a+3,b+3,52,24); }
  // painel de controle
  R(x,'#2a3442',470,PISO-30,200,30); R(x,'#3a4a5a',470,PISO-32,200,3); for(let i=480;i<660;i+=10) R(x,['#ff2a2a','#2aff6a','#ffd21a','#2a8cff'][(i/10)%4|0],i,PISO-24,4,4);
  // bobina de tesla
  R(x,'#3a4a5a',742,PISO-12,36,12); R(x,'#c87a2a',752,50,16,PISO-62); for(let y=52;y<PISO-12;y+=3) R(x,'#e8a05a',752,y,16,1); x.fillStyle='#8a9aaa'; x.beginPath(); x.ellipse(760,46,16,7,0,0,Math.PI*2); x.fill(); x.fillStyle='#c8d4e0'; x.beginPath(); x.ellipse(760,44,14,5,0,0,Math.PI*2); x.fill();
  // faixas de perigo
  for(let i=0;i<LARG;i+=12){ x.fillStyle='#ffd21a'; x.beginPath(); x.moveTo(i,PISO-4); x.lineTo(i+6,PISO-4); x.lineTo(i+2,PISO); x.lineTo(i-4,PISO); x.fill(); } R(x,'#141010',0,PISO-4,LARG,0.01);
  escreve(x,'PERIGO: EXPERIMENTO 404',230,96,1,'#ffd21a');
  // piso de grade
  for(let y=PISO;y<ALT;y++) R(x,(y-PISO)%9===0?'#2a3442':'#1a222e',0,y,LARG,1);
  for(let i=0;i<LARG;i+=16) R(x,'#2a3442',i,PISO,1,ALT-PISO);
  for(let k=0;k<6;k++){ let px=r()*LARG, py=PISO+8+r()*50; x.strokeStyle=['#c81e2a','#2a8cff','#2a2a34'][k%3]; x.lineWidth=2; x.beginPath(); x.moveTo(px,py); for(let s=0;s<6;s++){ px+=20+r()*20; py+=(r()-0.5)*10; x.lineTo(px,py); } x.stroke(); }
  C.lab=c; }

function preparar(imgRua){ rua=imgRua; try{ pintaRock(); pintaCantina(); pintaQuermesse(); pintaPelourinho(); pintaLab(); }catch(e){ console.error(e); } }
function fundo(cx,id,x0){
  const fonte = id==='rua'||!C[id] ? rua : C[id]; const x=Math.round(clamp(x0,0,PALCO-W));
  if(fonte&&fonte.width) cx.drawImage(fonte, x, Y0, W, H, 0, 0, W, H); else { cx.fillStyle='#14182c'; cx.fillRect(0,0,W,H); }
  const t=performance.now()/1000, sx=v=>Math.round(v-x-0), sy=v=>Math.round(v-Y0);
  if(id==='rock'){ // telão piscando e luzes
    cx.globalAlpha=0.1+0.08*Math.sin(t*4); cx.fillStyle=['#ff4a9a','#a04aff','#3af0ff'][Math.floor(t*1.5)%3]; cx.fillRect(sx(334),sy(44),532,56); cx.globalAlpha=1; }
  if(id==='cantina'){ for(const a of [790,812]){ const h=4+Math.sin(t*20+a)*2; cx.fillStyle='#ff6a1e'; cx.fillRect(sx(a),sy(PISO-16-h),6,h+4); cx.fillStyle='#ffd21a'; cx.fillRect(sx(a+2),sy(PISO-14-h/2),2,h/2+2); } }
  if(id==='quermesse'){ for(let i=10;i<LARG;i+=40){ const on=Math.floor(t*3+i)%3!==0; cx.fillStyle=on?'#fff6b0':'#6a5a3a'; cx.fillRect(sx(i),sy(66+Math.sin(i/90)*4),2,2); }
    const fw=(Math.floor(t/3))%4, k=(t%3)/1.2; if(k<1){ const fx=200+fw*260, fy=30; for(let a=0;a<12;a++){ const an=a/12*Math.PI*2; cx.fillStyle=['#ff4a4a','#ffd21a','#4aff8a','#4ab0ff'][fw]; cx.fillRect(sx(fx+Math.cos(an)*k*22),sy(fy+Math.sin(an)*k*22+k*k*6),2,2); } } }
  if(id==='pelourinho'){ for(let i=0;i<4;i++){ const bx=((t*30+i*300)%1400)-100, by=40+i*7+Math.sin(t*3+i)*3; cx.fillStyle='#2a1a2a'; cx.fillRect(sx(bx),sy(by),3,1); cx.fillRect(sx(bx-2+(Math.floor(t*8+i)%2)),sy(by-1),2,1); cx.fillRect(sx(bx+3-(Math.floor(t*8+i)%2)),sy(by-1),2,1); } }
  if(id==='lab'){ for(const a of [140,320,880,1050]) for(let i=0;i<5;i++){ const k=(t*0.6+i*0.2+a)%1; cx.fillStyle='#8affc0'; cx.fillRect(sx(a+6+((i*7+a)%20)),sy(PISO-16-k*(PISO-76)),2,2); }
    for(let i=0;i<3;i++) for(let j=0;j<2;j++){ const a=480+i*62, b=46+j*34; cx.fillStyle='#2aff6a'; for(let p=0;p<50;p+=2){ const v=Math.sin(p*0.3+t*(3+i)+j)*8*Math.sin(t+i); cx.fillRect(sx(a+4+p),sy(b+15+v),2,1); } }
    if(Math.floor(t*2)%2){ cx.fillStyle='rgba(255,40,40,.12)'; cx.fillRect(0,0,W,H); } }
}
function frente(cx,id,x0){
  const x=Math.round(clamp(x0,0,PALCO-W)), t=performance.now()/1000, sx=v=>Math.round(v-x), sy=v=>Math.round(v-Y0);
  if(id==='rock'){ cx.globalAlpha=0.13; for(let i=0;i<5;i++){ const a=200+i*200, ang=Math.sin(t*0.8+i)*0.5; cx.fillStyle=['#ff4a9a','#a04aff','#3af0ff','#ffd21a','#ff4a9a'][i];
      cx.beginPath(); cx.moveTo(sx(a),sy(40)); cx.lineTo(sx(a+Math.sin(ang)*200-30),H); cx.lineTo(sx(a+Math.sin(ang)*200+30),H); cx.fill(); } cx.globalAlpha=1;
    cx.globalAlpha=0.25; cx.fillStyle='#c8b8e8'; for(let i=0;i<8;i++){ const fx=((t*12+i*170)%(W+80))-40; cx.fillRect(Math.round(fx),sy(PISO+8+Math.sin(t+i)*3),40,4); } cx.globalAlpha=1; }
  if(id==='cantina'){ cx.globalAlpha=0.35; cx.fillStyle='#ffffff'; for(const a of [862,900]) for(let i=0;i<3;i++){ const k=(t*0.5+i*0.33)%1; cx.fillRect(sx(a-2+Math.sin(t*2+i)*4),sy(PISO-58-k*30),4+k*4,3); } cx.globalAlpha=1; }
  if(id==='lab'){ if(Math.random()<0.25){ cx.strokeStyle='#bff4ff'; cx.lineWidth=1; cx.beginPath(); let px=sx(760), py=sy(44); cx.moveTo(px,py); for(let s=0;s<6;s++){ px+=(Math.random()-0.5)*24; py+=-6+Math.random()*12; cx.lineTo(px,py); } cx.stroke(); } }
  if(id==='pelourinho'){ cx.globalAlpha=0.08; cx.fillStyle='#ff9a3a'; cx.fillRect(0,0,W,H); cx.globalAlpha=1; }
}
// miniatura para a tela de escolha
function miniatura(id,w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.imageSmoothingEnabled=false;
  const fonte=id==='rua'?rua:C[id]; if(fonte&&fonte.width) x.drawImage(fonte,id==='rua'?300:380,Y0,w*2,h*2,0,0,w,h); return c; }
return {lista:LISTA,preparar,fundo,frente,miniatura};
})();
