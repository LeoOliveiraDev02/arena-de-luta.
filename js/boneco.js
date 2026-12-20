// ================= BONECO: lutadores desenhados por código em pixel art =================
// Um esqueleto 2D (de lado, olhando para a direita) recebe poses quadro a quadro.
// Cada parte do corpo é uma "cápsula" rasterizada pixel a pixel com luz de cima à esquerda,
// borda escura por parte e contorno geral. Roupa, cabelo, chapéu e arma vêm da "aparência".
'use strict';
const BONECO=(()=>{
const FW=96, FH=84, CX=48, CHAO_Q=80;           // tamanho do quadro e linha do chão dentro dele
const rad=a=>a*Math.PI/180, dir=a=>[Math.sin(rad(a)),Math.cos(rad(a))], cima=a=>[Math.sin(rad(a)),-Math.cos(rad(a))];
function hex(c){ c=c.replace('#',''); if(c.length===3) c=c.split('').map(x=>x+x).join(''); return [parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]; }
function mistura(a,b,k){ return a.map((v,i)=>Math.round(v+(b[i]-v)*k)); }
function u32(rgb,al=255){ return ((al<<24)|(rgb[2]<<16)|(rgb[1]<<8)|rgb[0])>>>0; }
const PRETO=[18,10,22];
const cachePal={};
function paleta(cor,escurece=0){ const k=cor+'|'+escurece; if(cachePal[k]) return cachePal[k];
  let b=hex(cor); if(escurece) b=mistura(b,[20,14,34],escurece);
  const lum=(b[0]*0.3+b[1]*0.59+b[2]*0.11)/255;
  const sombra=mistura(b,[58,22,70],0.38+0.12*lum), borda=mistura(b,[38,12,40],0.66), luz=mistura(b,[255,236,170],0.34-0.12*lum);
  return cachePal[k]=[u32(borda), u32(sombra), u32(b), u32(luz)]; }

// ---------- superfície de pixels
function Sup(){ this.d=new Uint32Array(FW*FH); }
Sup.prototype.px=function(x,y,c){ x=Math.round(x); y=Math.round(y); if(x>=0&&y>=0&&x<FW&&y<FH) this.d[y*FW+x]=c; };
// cápsula afinada com sombreamento
Sup.prototype.cap=function(a,b,r1,r2,cor,esc=0,semBorda=false){
  const pal=paleta(cor,esc), dx=b[0]-a[0], dy=b[1]-a[1], L2=dx*dx+dy*dy||1e-6, R=Math.max(r1,r2);
  const x0=Math.floor(Math.min(a[0],b[0])-R-1), x1=Math.ceil(Math.max(a[0],b[0])+R+1), y0=Math.floor(Math.min(a[1],b[1])-R-1), y1=Math.ceil(Math.max(a[1],b[1])+R+1);
  for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const px=x+0.5, py=y+0.5; let t=((px-a[0])*dx+(py-a[1])*dy)/L2; t=t<0?0:t>1?1:t;
    const cx=a[0]+dx*t, cy=a[1]+dy*t, ex=px-cx, ey=py-cy, d=Math.hypot(ex,ey), r=r1+(r2-r1)*t;
    if(d>r) continue; let c;
    if(!semBorda && d>r-1 && r>1.2) c=pal[0];
    else { const nx=d<0.01?0:ex/d, ny=d<0.01?0:ey/d, k=d/(r||1), l=(nx*0.75-ny*0.55)*k;
      c = (l>0.34) ? pal[3] : ((l<-0.3||ny*k>0.62) ? pal[1] : pal[2]); }
    this.px(x,y,c); } };
Sup.prototype.bola=function(p,r,cor,esc=0,semBorda=false){ this.cap(p,p,r,r,cor,esc,semBorda); };
Sup.prototype.liso=function(x,y,w,h,cor){ const c=u32(hex(cor)); for(let j=0;j<h;j++) for(let i=0;i<w;i++) this.px(x+i,y+j,c); };
Sup.prototype.ponto=function(p,cor){ this.px(p[0],p[1],u32(hex(cor))); };
Sup.prototype.linha=function(a,b,cor,esp=1){ const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]))*2+1, c=u32(hex(cor));
  for(let i=0;i<=n;i++){ const x=a[0]+(b[0]-a[0])*i/n, y=a[1]+(b[1]-a[1])*i/n; for(let j=0;j<esp;j++) for(let k=0;k<esp;k++) this.px(x+j-(esp>>1),y+k-(esp>>1),c); } };
Sup.prototype.poligono=function(pts,cor,esc=0){ // preenchido + borda
  const pal=paleta(cor,esc); let y0=1e9,y1=-1e9; for(const p of pts){ y0=Math.min(y0,p[1]); y1=Math.max(y1,p[1]); }
  for(let y=Math.floor(y0);y<=Math.ceil(y1);y++){ const xs=[]; const py=y+0.5;
    for(let i=0;i<pts.length;i++){ const a=pts[i], b=pts[(i+1)%pts.length]; if((a[1]<=py&&b[1]>py)||(b[1]<=py&&a[1]>py)) xs.push(a[0]+(py-a[1])/(b[1]-a[1])*(b[0]-a[0])); }
    xs.sort((p,q)=>p-q); for(let i=0;i+1<xs.length;i+=2){ const xa=Math.round(xs[i]), xb=Math.round(xs[i+1])-1; for(let x=xa;x<=xb;x++) this.px(x,y,(x===xa||x===xb)?pal[0]:((x-xa)<(xb-xa)*0.3?pal[3]:pal[2])); } }
  for(let i=0;i<pts.length;i++) this.linha(pts[i],pts[(i+1)%pts.length],'#000000',1), this.recolore(pts[i],pts[(i+1)%pts.length],pal[0]); };
Sup.prototype.recolore=function(a,b,c){ const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]))*2+1; for(let i=0;i<=n;i++) this.px(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,c); };
Sup.prototype.contorno=function(){ // limpa pixel solto e escurece a borda externa com o tom do próprio material
  const d=this.d, o=new Uint32Array(d), vaz=(x,y)=>x<0||y<0||x>=FW||y>=FH||!d[y*FW+x];
  for(let y=0;y<FH;y++) for(let x=0;x<FW;x++){ const i=y*FW+x, c=d[i]; if(!c) continue;
    const n=vaz(x-1,y)+vaz(x+1,y)+vaz(x,y-1)+vaz(x,y+1); if(n>=3){ o[i]=0; continue; }
    if(n>=1){ const r=c&255, g=(c>>8)&255, b=(c>>16)&255, lum=r*0.3+g*0.59+b*0.11; if(lum>70){ o[i]=u32([Math.round(r*0.42+38*0.58),Math.round(g*0.42+12*0.58),Math.round(b*0.42+40*0.58)]); } } }
  this.d=o; };


// ---------- cabeças pixel a pixel (js/cabecas.js): monta, amplia com Scale2x e gira sem estragar o pixel
function corCab(ap,ch){ const pe=paleta(ap.pele), ca=paleta(ap.cabeloCor||'#3a2a20'), ac=paleta((ap.cores&&ap.cores.chapeu)||'#8a5a2a'), a2=paleta((ap.cores&&ap.cores.acc2)||'#c81e2a'), bi=paleta(ap.bigode||ap.cabeloCor||'#3a2a20');
  switch(ch){ case 'h':return ca[1]; case 'H':return ca[2]; case 'I':return ca[3]; case 's':return pe[1]; case 'S':return pe[2]; case 'L':return pe[3];
    case 'e':return u32(hex(ap.olhoBrilho||ap.olho||'#2a2030')); case 'w':return u32([244,240,232]); case 'm':return u32(hex(ap.batom||'#8a3a3a')); case 'o':return pe[0];
    case 'a':return ac[1]; case 'A':return ac[2]; case 'x':return ac[3]; case 'b':return a2[1]; case 'B':return a2[2]; case 'y':return a2[3]; case 'k':return bi[2]; case 'K':return bi[1]; }
  return 0; }
const cacheCab={};
function pixmapCab(ap,dor){ const id=ap.cabecaId||ap.id, def=CABECAS[id]; if(!def) return null;
  const chave=id+'|'+ap.pele+'|'+ap.cabeloCor+'|'+JSON.stringify(ap.cores)+'|'+ap.batom+'|'+ap.olho+'|'+ap.olhoBrilho+'|'+ap.bigode+'|'+(dor?1:0); if(cacheCab[chave]) return cacheCab[chave];
  const h=def.mapa.length, w=Math.max(...def.mapa.map(l=>l.length)), d=new Uint32Array(w*h);
  for(let y=0;y<h;y++) for(let x=0;x<def.mapa[y].length;x++){ let ch=def.mapa[y][x]; if(ch==='.') continue; if(dor&&ch==='e') ch='s'; d[y*w+x]=corCab(ap,ch); }
  return cacheCab[chave]={w,h,d,ax:def.pescoco[0],ay:def.pescoco[1]}; }
function scale2x(pm){ const {w,h,d}=pm, W2=w*2, o=new Uint32Array(W2*h*2), at=(x,y)=>(x<0||y<0||x>=w||y>=h)?0:d[y*w+x];
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const P=at(x,y), A=at(x,y-1), B=at(x+1,y), C=at(x-1,y), D=at(x,y+1);
    const e0=(C===A&&C!==D&&A!==B)?A:P, e1=(A===B&&A!==C&&B!==D)?B:P, e2=(D===C&&D!==B&&C!==A)?C:P, e3=(B===D&&B!==A&&D!==C)?D:P;
    o[(2*y)*W2+2*x]=e0; o[(2*y)*W2+2*x+1]=e1; o[(2*y+1)*W2+2*x]=e2; o[(2*y+1)*W2+2*x+1]=e3; }
  return {w:W2,h:h*2,d:o}; }
const cache8={};
Sup.prototype.carimbo=function(pm,px,py,ang,chave){ // desenha com o "pescoço" em (px,py), girando ang graus
  const a=((ang%360)+360)%360; if(Math.abs(ang)<6||a<6||a>354){ for(let y=0;y<pm.h;y++) for(let x=0;x<pm.w;x++){ const c=pm.d[y*pm.w+x]; if(c) this.px(px-pm.ax+x,py-pm.ay+y,c); } return; }
  let g=cache8[chave]; if(!g){ g=scale2x(scale2x(scale2x(pm))); cache8[chave]=g; }
  const r=rad(ang), co=Math.cos(r), si=Math.sin(r), R=Math.ceil(Math.hypot(pm.w,pm.h))+1;
  for(let y=-R;y<=R;y++) for(let x=-R;x<=R;x++){ // posição relativa ao pescoço, gira de volta e amostra na imagem 8x
    const sx=x*co+y*si, sy=-x*si+y*co, ix=Math.floor((sx+pm.ax+0.5)*8), iy=Math.floor((sy+pm.ay+0.5)*8);
    if(ix<0||iy<0||ix>=g.w||iy>=g.h) continue; const c=g.d[iy*g.w+ix]; if(c) this.px(px+x,py+y,c); } };

// ---------- esqueleto
const PADRAO={lean:4, head:0, dx:0, sobe:0, rot:0, a1:[32,162], a2:[46,172], l1:[30,0], l2:[-24,-34], punho1:1, punho2:1, boca:0, olho:0};
function P(o){ return Object.assign({},PADRAO,o); }
function esqueleto(ap,p){
  const A=ap.altura, L={cab:A*0.13*ap.cabeca, tor:A*0.25*ap.tronco, cox:A*0.215*ap.pernas, can:A*0.205*ap.pernas, bra:A*0.165*ap.bracos, ant:A*0.155*ap.bracos, pe:Math.max(3,A*0.072)};
  const lean=p.lean+(ap.postura||0);
  const perna=(g)=>{ const k=dir(g[0]).map(v=>v*L.cox), a=k.map((v,i)=>v+dir(g[1])[i]*L.can); return {k,a,ang:g[1]}; };
  const l1=perna(p.l1), l2=perna(p.l2);
  const pr=Math.max(2,A*0.05);
  const py=CHAO_Q-pr-Math.max(l1.a[1],l2.a[1])-p.sobe, P0=[CX+p.dx,py];
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k];
  const larg=A*0.14*(ap.largura||1), H1=add(P0,[larg*0.38,0]), H2=add(P0,[-larg*0.42,0]);
  const u=cima(lean), T=add(P0,u,L.tor), M=add(P0,u,L.tor*0.45);
  const hd=cima(lean*0.6+p.head), Hc=add(T,hd,L.cab+1.5);
  const S1=add(add(T,u,-2.4),[larg*0.5,0]), S2=add(add(T,u,-2.4),[-larg*0.62,0]);
  const braco=(S,g)=>{ const E=add(S,dir(g[0]),L.bra), M2=add(E,dir(g[1]),L.ant); return {E,M:M2,ang:g[1]}; };
  const b1=braco(S1,p.a1), b2=braco(S2,p.a2);
  const J={P:P0,T,M,Hc,S1,S2,H1,H2,E1:b1.E,M1:b1.M,E2:b2.E,M2:b2.M,K1:add(H1,l1.k),A1:add(H1,l1.a),K2:add(H2,l2.k),A2:add(H2,l2.a),
    an1:l1.ang, an2:l2.ang, fa1:b1.ang, fa2:b2.ang, lean, hang:lean*0.6+p.head, L};
  if(p.rot){ const c=Math.cos(rad(p.rot)), s=Math.sin(rad(p.rot)), ox=CX, oy=CHAO_Q;
    for(const k in J){ const v=J[k]; if(Array.isArray(v)) J[k]=[ox+(v[0]-ox)*c-(v[1]-oy)*s+(p.rotDx||0), oy+(v[0]-ox)*s+(v[1]-oy)*c+(p.rotDy||0)]; }
    J.an1+=p.rot; J.an2+=p.rot; J.fa1+=p.rot; J.fa2+=p.rot; J.hang+=p.rot; J.lean+=p.rot; }
  return J;
}

// ---------- desenho de um quadro
function quadro(ap,p,ex){
  const S=new Sup(), J=esqueleto(ap,p), L=J.L, A=ap.altura, R=x=>Math.max(1.4,x);
  const rTor=R(A*0.14*ap.largura), rMem=R(A*0.064*ap.largura*(ap.membros||1)), rPer=R(A*0.078*ap.largura*(ap.membros||1));
  const pele=ap.pele, c=ap.cores;
  const corBraco=(parte)=> parte==='sup' ? (ap.mangas==='sem'?pele:c.manga||c.camisa) : (ap.mangas==='longa'?c.manga||c.camisa:pele);
  const corPerna=(parte)=> parte==='sup' ? (ap.calca==='saia'||ap.calca==='vestido'||ap.calca==='shorts'&&false?pele:c.calca) : (ap.calca==='longa'?c.calca:(ap.meia||pele));
  const local=(o,u,v)=>{ const f=dir(J.hang+90), up=cima(J.hang); return [o[0]+f[0]*u+up[0]*v, o[1]+f[1]*u+up[1]*v]; };
  const r=L.cab;
  const desenhaPerna=(K,Aa,H,an,esc)=>{ if(ap.semPernas) return; const pp=ap.pernaPau&&esc;
    S.cap(H,K,rPer*1.05,rPer*0.9,corPerna('sup'),esc);
    if(ap.calca==='longa'||ap.calca===undefined){ const pal=paleta(corPerna('sup'),esc); const a=[H[0]+(K[0]-H[0])*0.35,H[1]+(K[1]-H[1])*0.35], b=[H[0]+(K[0]-H[0])*0.8-0.8,H[1]+(K[1]-H[1])*0.8];
      S.recolore([a[0]+1,a[1]],b,pal[1]); S.px(K[0]-1.5,K[1]-0.5,pal[0]); }
    if(pp) S.cap(K,Aa,1.4,1.2,'#8a5a2a',esc); else { S.cap(K,Aa,rPer*0.92,rPer*0.74,corPerna('inf'),esc);
      if(ap.botas!==false){ const meio=[K[0]+(Aa[0]-K[0])*0.45,K[1]+(Aa[1]-K[1])*0.45]; S.cap(meio,Aa,rPer*0.84,rPer*0.8,ap.cores.bota||c.sapato,esc); } }
    const fd=dir(an+90), ponta=[Aa[0]+fd[0]*L.pe,Aa[1]+fd[1]*L.pe];
    if(!pp) S.cap([Aa[0]-fd[0]*0.5,Aa[1]-fd[1]*0.5],ponta,R(A*0.05),R(A*0.044),c.sapato,esc); };
  const desenhaBraco=(Sh,E,M,ang,esc,punho,lado)=>{ if(ap.semBracos) return;
    S.cap(Sh,E,rMem*1.1,rMem*0.88,corBraco('sup'),esc); S.bola(Sh,rMem*1.22,corBraco('sup'),esc); S.cap(E,M,rMem*1.0,rMem*0.92,corBraco('inf'),esc);
    S.bola(M,R(A*0.072*(ap.maos||1))*(punho?1:0.9),c.luva||pele,esc); };
  // atrás de tudo
  if(ex.asas) desenhaAsas(S,J,ap,ex);
  if(ap.capa) { const t=J.T, ba=[J.P[0]-6-(p.capaVento||0),J.P[1]+8], ca=[t[0]-9-(p.capaVento||0)*1.4,J.P[1]+10]; S.poligono([[t[0]-1,t[1]-1],[t[0]-4,t[1]],ca,ba,[J.P[0]-1,J.P[1]+2]],ap.capa); }
  if(ap.cauda){ const b=[J.P[0]-2,J.P[1]+2], m=[b[0]-9,b[1]+4+(p.cauda||0)], e=[m[0]-8,CHAO_Q-3]; S.cap(b,m,4,3,ap.cauda,0); S.cap(m,e,3,1.5,ap.cauda,0); }
  if(ap.cabeloLongo) { const nuca=local(J.Hc,-r*0.5,-r*0.2), fim=[nuca[0]-2-(p.cabeloVento||0),nuca[1]+r*2.2]; S.cap(nuca,fim,r*0.75,r*0.45,ap.cabeloCor,0.15); }
  if(ap.caixaSom){ const t=local(J.T,-rTor-3,-3); S.poligono([[t[0]-4,t[1]-6],[t[0]+3,t[1]-6],[t[0]+3,t[1]+8],[t[0]-4,t[1]+8]],'#2a2a34'); S.bola([t[0]-0.5,t[1]-1],2.2,'#6a6a7a'); S.bola([t[0]-0.5,t[1]+5],1.6,'#6a6a7a'); }
  if(ex.tentaculos) for(let i=0;i<ex.tentaculos;i++){ const b=[J.T[0]-2,J.T[1]+3+i*3], w=Math.sin((p.t||0)*6+i)*4, m=[b[0]-7-i*2,b[1]-6+w], e=[m[0]-6,m[1]+8-w]; S.cap(b,m,2.6,2,ap.tentaculoCor||'#6ad86a',0.1); S.cap(m,e,2,1,ap.tentaculoCor||'#6ad86a',0.1); }
  // membros de trás
  desenhaBraco(J.S2,J.E2,J.M2,J.fa2,0.28,p.punho2,-1);
  if(ex.itemTras) desenhaItem(S,ex.itemTras,J.M2,J.fa2,0.25,p);
  desenhaPerna(J.K2,J.A2,J.H2,J.an2,0.28);
  // tronco
  const quadril=R(rTor*(ap.corpo==='f'?1.05:0.92)), cintura=R(rTor*(ap.corpo==='f'?0.72:0.88)), peito=R(rTor*(ap.corpo==='f'?0.95:1.05)*(ap.peito||1));
  S.cap(J.P,J.M,quadril,cintura,c.calcaTopo||c.calca,0);
  S.cap(J.M,J.T,cintura,peito,c.camisa,0);
  if(ap.barriga) S.bola(local(J.M,rTor*0.45,0.5),rTor*ap.barriga,c.barriga||c.camisa);
  detalheTronco(S,J,ap,local,rTor);
  if(ap.calca==='saia'||ap.calca==='vestido'){ const comp=ap.calca==='vestido'?L.cox*1.05:L.cox*0.55, larg=rTor*1.5, b=J.P, ab=cima(J.lean+180);
    const p1=[b[0]-rTor*0.9,b[1]-1], p2=[b[0]+rTor*0.9,b[1]-1], p3=[b[0]+larg+(p.saia||0)+ab[0]*comp*0.2,b[1]+comp], p4=[b[0]-larg+(p.saia||0)-2,b[1]+comp];
    S.poligono([p1,p2,p3,p4],c.saia||c.calca);
    if(ap.babados) for(let i=0;i<=8;i++){ const x=p4[0]+(p3[0]-p4[0])*i/8, y=p4[1]-(i%2?0.7:0); S.bola([x,y],1.25,ap.babados,0,true); if(i<8) S.linha([x,y-1],[x+0.5,y-2], '#fff0fa',1); }
    if(ap.id==='lili'){
      // Painel frontal e pequenos brilhos no vestido, legíveis mesmo em escala baixa.
      const mid=[(p1[0]+p2[0])*0.5,(p1[1]+p2[1])*0.5];
      S.linha([mid[0]-1,p1[1]+2],[mid[0]-2,p4[1]-2],'#ffe8f5',1);
      S.linha([mid[0]+1,p1[1]+2],[mid[0]+2,p3[1]-2],'#d84a91',1);
      for(let i=0;i<3;i++) S.ponto([mid[0],p1[1]+4+i*3], '#fff4fb');
      const la=[mid[0]+2,p1[1]+4]; S.bola([la[0]-1,la[1]],1.1,'#fff4fb',0,true); S.bola([la[0]+1,la[1]],1.1,'#fff4fb',0,true); S.ponto([la[0],la[1]+1],'#c81e5a');
    }
  }
  if(ap.cinto) S.cap(local(J.P,-rTor*0.9,2.5),local(J.P,rTor*0.9,2.5),1.2,1.2,ap.cinto,0);
  // perna da frente
  desenhaPerna(J.K1,J.A1,J.H1,J.an1,0);
  if(ap.avental){ const a=local(J.M,rTor*0.3,2), b=[J.P[0]+rTor*0.6,J.P[1]+L.cox*0.75]; S.poligono([[a[0]-2,a[1]],[a[0]+rTor*0.9,a[1]],[b[0]+2,b[1]],[b[0]-rTor*1.2,b[1]]],ap.avental); }
  if(ap.casaco){ const t=local(J.T,-rTor*0.2,0), b1=[J.P[0]-rTor*1.3,J.P[1]+L.cox*0.95], b2=[J.P[0]+rTor*1.1,J.P[1]+L.cox*0.95];
    S.poligono([[t[0]-rTor,t[1]+1],[t[0]+rTor*0.7,t[1]+1],b2,b1],ap.casaco); }
  // cabeça
  const pmc=pixmapCab(ap,!!ex.dor);
  if(pmc){ const u2=cima(J.lean), N=[J.T[0]+u2[0]*1.5,J.T[1]+u2[1]*1.5];
    S.cap([N[0]-u2[0]*2,N[1]-u2[1]*2],N,r*0.42,r*0.42,ap.pele,0.1);
    if(ap.id==='lili'){
      // Mechas traseiras animadas: dão leitura de movimento ao cabelo sem deformar o rosto pixelado.
      const vento=p.cabeloVento||0, H=J.Hc, base=local(H,-r*0.38,r*0.42), c1=local(H,-r*1.0,r*0.55+vento*0.18), fim1=local(H,-r*(1.85+vento*0.05),r*0.1+vento*0.28);
      const base2=local(H,-r*0.28,-r*0.05), c2=local(H,-r*0.95,-r*0.15-vento*0.12), fim2=local(H,-r*(1.55+vento*0.04),-r*0.65+vento*0.22);
      S.cap(base,c1,r*0.36,r*0.31,ap.cabeloCor,0.08); S.cap(c1,fim1,r*0.31,r*0.12,ap.cabeloCor,0.08);
      S.cap(base2,c2,r*0.29,r*0.25,ap.cabeloCor,0.04); S.cap(c2,fim2,r*0.25,r*0.1,ap.cabeloCor,0.04);
      const brilho=paleta(ap.cabeloCor)[3]; S.px(c1[0],c1[1]-1,brilho); S.px(c2[0],c2[1]-1,brilho);
    }
    S.carimbo(pmc,N[0],N[1],J.hang,(ap.cabecaId||ap.id)+(ex.dor?'d':'')+JSON.stringify(ap.cores)+ap.pele+ap.cabeloCor);
    if(ex.sangue){ const n=local(J.Hc,r*0.85,-r*0.15); S.ponto(n,'#e8101e'); }
  }
  else desenhaCabeca(S,J,ap,p,ex,local,r);
  // braço da frente e arma
  if(ex.itemCorpo) desenhaItem(S,ex.itemCorpo,J.M1,J.fa1,0,p,J);
  desenhaBraco(J.S1,J.E1,J.M1,J.fa1,0,p.punho1,1);
  if(ex.item) desenhaItem(S,ex.item,J.M1,J.fa1,0,p,J);
  if(ap.papagaio){ const o=local(J.S2,-1,3); S.bola([o[0],o[1]-3],2.6,'#2ac85a'); S.bola([o[0]+1.5,o[1]-6],2,'#2ac85a'); S.ponto([o[0]+3.4,o[1]-6],'#ffd21a'); S.ponto([o[0]+2,o[1]-6.6],'#14141e'); S.cap([o[0]-1,o[1]-1],[o[0]-4,o[1]+3],1.4,0.8,'#e8302a'); }
  S.contorno();
  if(ex.brilho) for(const q of ex.brilho) S.ponto(q,'#ffffff');
  return S;
}
function detalheTronco(S,J,ap,local,rT){
  const d=ap.detalhe||''; { const pal=paleta(ap.cores.camisa); const T=J.T; S.recolore([T[0]-rT*0.3,T[1]+1],[T[0]+rT*0.5,T[1]+1.5],pal[1]); } const pt=(u,v)=>{ const ang=J.lean, f=dir(ang+90), up=cima(ang); return [J.P[0]+f[0]*u+up[0]*v, J.P[1]+f[1]*u+up[1]*v]; }, Lt=J.L.tor;
  if(d.includes('gravata')){ S.cap(pt(rT*0.55,Lt*0.92),pt(rT*0.7,Lt*0.45),1.2,1.6,ap.cores.gravata||'#c81e2a'); }
  if(d.includes('botoes')) for(let i=1;i<4;i++) S.ponto(pt(rT*0.75,Lt*(0.3+i*0.17)),'#f2ead8');
  if(d.includes('decote')) { S.cap(pt(rT*0.45,Lt*0.95),pt(rT*0.75,Lt*0.72),1.2,0.8,ap.pele,0,true); }
  if(d.includes('listras')) for(let i=0;i<3;i++) S.cap(pt(-rT*0.6,Lt*(0.35+i*0.2)),pt(rT*0.8,Lt*(0.35+i*0.2)),0.6,0.6,ap.cores.listra||'#f2ead8',0,true);
  if(d.includes('cruz')) { S.linha(pt(rT*0.35,Lt*0.8),pt(rT*0.35,Lt*0.45),'#ffd21a'); S.linha(pt(rT*0.1,Lt*0.68),pt(rT*0.6,Lt*0.68),'#ffd21a'); }
  if(d.includes('painel')) { S.linha(pt(-rT*0.2,Lt*0.9),pt(-rT*0.2,Lt*0.3),'#5a8ab8'); S.bola(pt(rT*0.45,Lt*0.75),1.3,'#3af0ff',0,true); }
  if(d.includes('medalhas')) { S.ponto(pt(rT*0.4,Lt*0.78),'#ffd21a'); S.ponto(pt(rT*0.2,Lt*0.78),'#e8302a'); S.ponto(pt(rT*0.6,Lt*0.78),'#2a8cff'); }
  if(d.includes('coracao')) { const o=pt(rT*0.35,Lt*0.7); S.ponto(o,'#ff4a8a'); S.ponto([o[0]+1,o[1]],'#ff4a8a'); S.ponto([o[0],o[1]+1],'#ff4a8a'); }
  if(d.includes('caveira')) { const o=pt(rT*0.3,Lt*0.7); S.bola(o,1.6,'#f2ead8',0,true); S.ponto([o[0]-0.5,o[1]],'#14141e'); S.ponto([o[0]+1,o[1]],'#14141e'); }
  if(d.includes('ziper')) S.linha(pt(rT*0.8,Lt*0.95),pt(rT*0.8,Lt*0.2),'#c8c8d8');
  if(d.includes('suspensorio')) { S.linha(pt(rT*0.6,Lt*0.98),pt(rT*0.5,Lt*0.05),'#c81e2a'); S.linha(pt(-rT*0.5,Lt*0.98),pt(-rT*0.4,Lt*0.05),'#a01416'); }
  if(d.includes('faixa')) S.cap(pt(-rT,Lt*0.9),pt(rT,Lt*0.3),1.1,1.1,ap.cores.faixa||'#ffd21a');
  if(d.includes('lili')){
    // Gola escura, corpete com costura, laço e pequenos botões perolados.
    const gola=ap.cores.gola||'#7a2456', linha='#fff0fa', sombra='#a83270';
    S.cap(pt(-rT*0.52,Lt*0.96),pt(rT*0.48,Lt*0.96),1.25,1.25,gola,0,true);
    S.ponto(pt(rT*0.03,Lt*0.92),'#ffffff');
    S.linha(pt(-rT*0.58,Lt*0.78),pt(-rT*0.28,Lt*0.18),sombra,1);
    S.linha(pt(rT*0.58,Lt*0.78),pt(rT*0.28,Lt*0.18),sombra,1);
    S.linha(pt(-rT*0.18,Lt*0.65),pt(rT*0.18,Lt*0.65),linha,1);
    S.linha(pt(-rT*0.16,Lt*0.48),pt(rT*0.16,Lt*0.48),linha,1);
    S.linha(pt(-rT*0.12,Lt*0.31),pt(rT*0.12,Lt*0.31),linha,1);
    const la=pt(-rT*0.72,Lt*0.9);
    S.bola([la[0]-1.4,la[1]],1.25,'#fff0fa',0,true); S.bola([la[0]+1.4,la[1]],1.25,'#fff0fa',0,true); S.ponto(la,'#c81e5a');
    // punhos rendados e pequenos reflexos no tecido
    S.cap(pt(-rT*0.9,Lt*0.16),pt(-rT*0.68,Lt*0.12),0.8,0.8,'#fff0fa',0,true);
    S.cap(pt(rT*0.68,Lt*0.12),pt(rT*0.9,Lt*0.16),0.8,0.8,'#fff0fa',0,true);
    S.ponto(pt(-rT*0.35,Lt*0.56),'#ffd8ed'); S.ponto(pt(rT*0.35,Lt*0.56),'#ffd8ed');
  }
}
function desenhaCabeca(S,J,ap,p,ex,local,r){
  const H=J.Hc, h=ap.cabeloCor, tipo=ap.tipo||'';
  // pescoço
  S.cap(local(H,-r*0.15,-r*0.7),J.T,r*0.38,r*0.42,ap.pele,0);
  if(tipo==='dino'){ // cabeça de fantasia
    S.bola(H,r*1.15,ap.cores.camisa); S.cap(local(H,r*0.3,-r*0.2),local(H,r*1.9,-r*0.45),r*0.75,r*0.6,ap.cores.camisa);
    for(let i=0;i<4;i++) S.ponto(local(H,r*(1+i*0.25),-r*0.95),'#f2ead8');
    S.bola(local(H,r*0.35,r*0.45),r*0.42,'#ffffff',0); S.ponto(local(H,r*0.5,r*0.45),'#14141e');
    for(let i=0;i<3;i++) S.cap(local(H,-r*(0.2+i*0.55),r*(1.0-i*0.25)),local(H,-r*(0.5+i*0.55),r*(1.5-i*0.25)),1.4,0.6,ap.cores.detalhe||'#ffb01e');
    return; }
  if(tipo==='galinha'){ S.bola(H,r*1.1,'#f4f0e8'); S.cap(local(H,r*0.6,-r*0.1),local(H,r*1.35,-r*0.2),r*0.35,r*0.15,'#ffb01e'); S.ponto(local(H,r*0.45,r*0.25),'#14141e');
    for(let i=0;i<3;i++) S.bola(local(H,-r*0.3+i*r*0.35,r*1.05+(i%2)*r*0.2),r*0.28,'#e8202a'); S.cap(local(H,r*0.7,-r*0.45),local(H,r*0.7,-r*0.85),r*0.2,r*0.2,'#e8202a'); return; }
  const rosto = ex.mascara ? ex.mascara : ap.pele;
  S.bola(H,r*0.96,rosto); if(!ex.mascara&&tipo!=='gorila') S.cap(local(H,r*0.15,-r*0.15),local(H,r*0.5,-r*0.72),r*0.62,r*0.42,rosto);
  if(!ex.mascara&&tipo!=='gorila'){ const ore=local(H,-r*0.2,-r*0.08); S.bola(ore,r*0.24,rosto,0.15,true); S.ponto(local(H,r*1.0,-r*0.2),ap.pele); }
  if(ap.focinho){ S.bola(local(H,r*0.3,-r*0.05),r*0.72,ap.focinho); S.cap(local(H,r*0.45,-r*0.4),local(H,r*0.9,-r*0.45),r*0.5,r*0.45,ap.focinho); S.cap(local(H,r*0.1,r*0.35),local(H,r*0.85,r*0.3),r*0.28,r*0.22,ap.cabeloCor,0,true); }
  // olhos e boca (olhando para a frente)
  const olho=local(H,r*0.45,r*0.08), corOlho=ap.olho||'#14141e';
  if(ex.olhosFechados) S.linha(olho,[olho[0]+1,olho[1]],'#14141e');
  else if(ap.olhoBrilho) { S.ponto(olho,ap.olhoBrilho); S.ponto([olho[0]+1,olho[1]],ap.olhoBrilho); }
  else { const o2=local(H,r*0.02,r*0.08); S.ponto(olho,corOlho); S.ponto([olho[0],olho[1]-1],corOlho); S.ponto(o2,corOlho); S.ponto([o2[0],o2[1]-1],corOlho);
    const sob=ap.cabeloCor||'#2a1424'; S.ponto([olho[0]-0.5,olho[1]-2.4],sob); S.ponto([olho[0]+0.6,olho[1]-2.4],sob); S.ponto([o2[0],o2[1]-2.4],sob);
    if(ap.cilios){ S.ponto([olho[0]+1,olho[1]-1.4],'#14141e'); } S.ponto(local(H,r*0.85,-r*0.12),'#2a1424'); }
  if(ex.dor) { S.ponto(local(H,r*0.35,r*0.4),'#14141e'); S.ponto(local(H,r*0.6,r*0.32),'#14141e'); }
  const boca=local(H,r*0.6,-r*0.45);
  if(p.boca===1||ex.grito) { S.ponto(boca,'#5a1020'); S.ponto([boca[0],boca[1]+1],'#5a1020'); S.ponto([boca[0]-1,boca[1]],'#5a1020'); }
  else if(ap.batom) { S.ponto(boca,ap.batom); S.ponto([boca[0]-1,boca[1]],ap.batom); }
  else S.ponto(boca,'#7a3a3a');
  if(ap.bigode) S.cap(local(H,r*0.35,-r*0.3),local(H,r*0.95,-r*0.35),0.9,0.9,ap.bigode,0,true);
  if(ap.barba) S.cap(local(H,-r*0.1,-r*0.6),local(H,r*0.55,-r*0.75),r*0.45,r*0.35,ap.barba);
  if(ex.mascara){ S.ponto(olho,'#ffffff'); S.ponto([olho[0]-1,olho[1]],'#ffffff'); const cz=local(H,-r*0.1,r*0.55); S.linha(cz,local(H,-r*0.1,-r*0.1),ex.mascaraDet||'#ffd21a'); S.linha(local(H,-r*0.45,r*0.3),local(H,r*0.25,r*0.3),ex.mascaraDet||'#ffd21a'); }
  // cabelo
  const est=ap.cabelo||'curto';
  if(!ex.mascara && est!=='careca'){
    if(est==='afro') S.bola(local(H,-r*0.25,r*0.35),r*1.35,h);
    else { S.cap(local(H,-r*0.55,r*0.2),local(H,-r*0.05,r*0.7),r*0.74,r*0.5,h); S.cap(local(H,-r*0.62,r*0.1),local(H,-r*0.7,-r*0.45),r*0.45,r*0.35,h); }
    { const pal=paleta(h); for(let i=0;i<3;i++) S.px(...local(H,-r*0.35+i*r*0.3,r*(0.95-Math.abs(i-1)*0.12)),pal[3]); S.px(...local(H,-r*0.75,r*0.55),pal[3]); }
    if(est==='espetado'||est==='moicano'){ const n=est==='moicano'?5:4; for(let i=0;i<n;i++){ const b=local(H,-r*0.6+i*r*0.38,r*0.6); S.cap(b,local(H,-r*0.9+i*r*0.3,r*(1.5+(i%2)*0.35)),r*0.32,0.6,h); } }
    if(est==='franja'||est==='gotico'||est==='twintails') S.cap(local(H,r*0.15,r*0.75),local(H,r*0.65,r*0.25),r*0.45,r*0.25,h);
    if(est==='rabo') S.cap(local(H,-r*0.8,r*0.4),local(H,-r*1.9-(p.cabeloVento||0),-r*0.5),r*0.45,r*0.3,h);
    if(est==='coque') S.bola(local(H,-r*0.4,r*1.05),r*0.5,h);
    if(est==='twintails'){ for(const s of [-1,1]){ const b=local(H,-r*0.4+s*0.2,r*0.3), vento=(p.cabeloVento||0)*(s===-1?1:-0.65); const fim=[b[0]-2+s+vento,b[1]+r*1.8+Math.abs(vento)*0.25]; S.cap(b,[b[0]-1+s*0.4,b[1]+r*0.75],r*0.43,r*0.38,h,s<0?0.2:0); S.cap([b[0]-1+s*0.4,b[1]+r*0.75],fim,r*0.38,r*0.22,h,s<0?0.2:0); const pal=paleta(h); S.ponto([fim[0]+0.2,fim[1]-1],pal[3]); } }
    if(est==='longo'||est==='gotico') S.cap(local(H,-r*0.7,r*0.1),local(H,-r*0.95,-r*1.7),r*0.6,r*0.5,h);
  }
  if(ap.laco) { const o=local(H,-r*0.1,r*1.0); S.bola([o[0]-2,o[1]],1.7,ap.laco); S.bola([o[0]+2,o[1]],1.7,ap.laco); S.bola(o,1,ap.laco,0.3); }
  // chapéus e acessórios de cabeça
  const ch=ex.chapeu!==undefined?ex.chapeu:ap.chapeu;
  if(ch==='cowboy'){ S.cap(local(H,-r*1.5,r*0.86),local(H,r*1.45,r*0.86),1.1,1.1,'#7a4a22'); S.cap(local(H,-r*0.45,r*1.3),local(H,r*0.45,r*1.3),r*0.6,r*0.5,'#8a5a2a'); S.cap(local(H,-r*0.55,r*1.0),local(H,r*0.55,r*1.0),0.7,0.7,'#3a2414',0,true); }
  if(ch==='chef'){ S.cap(local(H,-r*0.15,r*0.95),local(H,-r*0.3,r*1.8),r*0.8,r*0.95,'#f4f0e8'); S.cap(local(H,-r*0.85,r*0.78),local(H,r*0.6,r*0.78),0.9,0.9,'#d8d4cc',0,true); }
  if(ch==='boina'){ S.cap(local(H,-r*0.8,r*0.75),local(H,r*0.6,r*0.85),r*0.45,r*0.35,'#3a5a2a'); S.ponto(local(H,r*0.35,r*0.85),'#ffd21a'); }
  if(ch==='capacete'){ S.cap(local(H,-r*0.55,r*0.62),local(H,r*0.35,r*0.72),r*0.55,r*0.45,'#d82a1e'); S.cap(local(H,-r*1.25,r*0.3),local(H,r*0.85,r*0.45),0.9,0.9,'#b81e14'); S.ponto(local(H,r*0.05,r*1.1),'#ffd21a'); }
  if(ch==='tricornio'){ S.poligono([local(H,-r*1.5,r*0.6),local(H,r*1.4,r*0.6),local(H,r*0.7,r*1.6),local(H,-r*0.8,r*1.6)],'#2a1e24'); S.cap(local(H,-r*0.3,r*1.25),local(H,r*0.3,r*1.25),0.8,0.8,'#f2ead8',0,true); }
  if(ch==='turbante'){ S.cap(local(H,-r*0.7,r*0.7),local(H,r*0.5,r*0.75),r*0.75,r*0.6,'#8a2ac8'); S.bola(local(H,r*0.45,r*0.9),1.3,'#ffd21a'); }
  if(ch==='turbanteOuro'){ S.cap(local(H,-r*0.7,r*0.7),local(H,r*0.5,r*0.75),r*0.75,r*0.6,'#e8b81e'); S.bola(local(H,r*0.45,r*0.9),1.4,'#ff3a6a'); }
  if(ch==='bone'){ S.cap(local(H,-r*0.6,r*0.65),local(H,r*0.5,r*0.7),r*0.62,r*0.5,ap.cores.detalhe||'#2a8cff'); S.cap(local(H,-r*0.6,r*0.5),local(H,-r*1.6,r*0.4),0.9,0.7,ap.cores.detalhe||'#2a8cff'); }
  if(ch==='antenas'){ for(const s of [0,1]){ const b=local(H,-r*0.2+s*r*0.5,r*0.9), e=local(H,-r*0.5+s*r*0.9,r*1.9); S.linha(b,e,ap.pele); S.bola(e,1.3,'#ff4aff'); } }
  if(ch==='chifres'){ for(const s of [0,1]) S.cap(local(H,-r*0.1+s*r*0.55,r*0.8),local(H,-r*0.5+s*r*0.6,r*1.6),1.3,0.4,'#c81e2a'); }
  if(ch==='cartola'){ S.cap(local(H,-r*1.1,r*0.55),local(H,r*1.0,r*0.55),0.9,0.9,'#141018'); S.poligono([local(H,-r*0.7,r*0.6),local(H,r*0.6,r*0.6),local(H,r*0.6,r*1.9),local(H,-r*0.7,r*1.9)],'#1a1420'); }
  if(ch==='disfarce'){ S.cap(local(H,-r*1.3,r*0.55),local(H,r*1.3,r*0.55),1,1,'#5a4a3a'); S.cap(local(H,-r*0.6,r*0.85),local(H,r*0.6,r*0.85),r*0.55,r*0.5,'#6a5a46'); }
  if(ch==='faixaTesta'){ S.cap(local(H,-r*0.95,r*0.45),local(H,r*0.85,r*0.45),1.3,1.3,ap.cores.faixa||'#c81e2a'); S.cap(local(H,-r*0.95,r*0.45),local(H,-r*1.9,r*0.0),0.9,0.6,ap.cores.faixa||'#c81e2a'); }
  if(ap.oculos) { const o=local(H,r*0.5,r*0.15); S.cap([o[0]-1.5,o[1]],[o[0]+1.5,o[1]],1.4,1.4,ap.oculos,0,true); }
  if(ap.tapaOlho) { const o=local(H,r*0.45,r*0.1); S.bola(o,1.6,'#141018',0,true); S.linha(o,local(H,-r*0.8,r*0.6),'#141018'); }
  if(ap.fone) { S.bola(local(H,-r*0.1,0),r*0.42,'#2a2a34'); S.linha(local(H,-r*0.1,r*0.4),local(H,0,r*1.05),'#2a2a34'); }
  if(ex.sangue) { const n=local(H,r*0.85,-r*0.15); S.ponto(n,'#e8101e'); S.ponto([n[0],n[1]+1],'#e8101e'); S.ponto([n[0],n[1]+2],'#b00a14'); }
}
function desenhaAsas(S,J,ap,ex){ const b=[J.T[0]-2,J.T[1]+3], cor=ex.asas;
  S.poligono([b,[b[0]-16,b[1]-14],[b[0]-12,b[1]-4],[b[0]-17,b[1]+2],[b[0]-9,b[1]+3],[b[0]-11,b[1]+10]],cor,0.15); }
// itens na mão: o (ponta da mão), ang (direção do antebraço)
function desenhaItem(S,item,o,ang,esc,p,J){
  const f=dir(ang), n=[f[1],-f[0]], at=(a,b)=>[o[0]+f[0]*a+n[0]*b, o[1]+f[1]*a+n[1]*b];
  switch(item){
    case 'frigideira': S.cap(at(0,0),at(7,0),0.9,0.9,'#5a3a1e',esc); S.bola(at(11,0),4.2,'#3a3a46',esc); S.bola(at(11,0),2.6,'#24242e',esc,true); break;
    case 'frigideiraFogo': S.cap(at(0,0),at(7,0),0.9,0.9,'#5a3a1e',esc); S.bola(at(11,0),4.2,'#3a3a46',esc); for(let i=0;i<5;i++){ const q=at(9+i,-3-(i%2)*2); S.cap(q,[q[0],q[1]-3],1.2,0.4,i%2?'#ffd21a':'#ff6a1e',0,true); } break;
    case 'revolver': S.cap(at(1,0),at(8,0),1.2,1.1,'#5a5a6a',esc); S.cap(at(1,0),at(0,-3),1.1,1,'#6a3a1a',esc); break;
    case 'laco': S.cap(at(0,0),at(4,2),0.7,0.7,'#c8a05a',esc); for(let i=0;i<10;i++){ const a=i/10*Math.PI*2; S.ponto(at(9+Math.cos(a)*4,2+Math.sin(a)*3),'#c8a05a'); } break;
    case 'leque': for(let i=-3;i<=3;i++){ const d=dir(ang+i*14); S.linha(o,[o[0]+d[0]*7,o[1]+d[1]*7],i%2?'#e8303a':'#141018'); } break;
    case 'cassetete': S.cap(at(-2,0),at(10,0),1.2,1.2,'#24242e',esc); break;
    case 'cruz': S.cap(at(-4,0),at(16,0),1.6,1.6,'#c8a040',esc); S.cap(at(10,-4.5),at(10,4.5),1.5,1.5,'#c8a040',esc); break;
    case 'maleta': { const b=[o[0],o[1]+2]; S.poligono([[b[0]-4,b[1]],[b[0]+4,b[1]],[b[0]+4,b[1]+6],[b[0]-4,b[1]+6]],'#5a3a1e',esc); S.linha([b[0]-1,b[1]-1],[b[0]+1,b[1]-1],'#2a1a10'); break; }
    case 'martelo': S.cap(at(0,0),at(10,0),1,1,'#7a4a22',esc); S.cap(at(10,-4),at(10,4),2.4,2.4,'#6a4022',esc); break;
    case 'guitarra': { const c=J?[J.P[0]+3,J.P[1]-3]:o; S.bola(c,4.5,'#c81e3a'); S.bola([c[0]+2.5,c[1]-3],3.4,'#c81e3a'); S.cap([c[0]+2,c[1]-2],[c[0]+12,c[1]-12],0.9,0.9,'#2a1a10'); S.bola([c[0]+12,c[1]-12],1.3,'#141018'); S.ponto(c,'#141018'); break; }
    case 'bolsinha': S.linha(o,[o[0],o[1]+3],'#ffb0d0'); S.bola([o[0],o[1]+6],3,'#ff9ac8',esc); S.ponto([o[0]+1,o[1]+5],'#14141e'); break;
    case 'bengala': S.cap(at(-6,0),at(10,0),0.9,0.9,'#7a4a22',esc); S.cap(at(10,0),at(10,-3),0.9,0.9,'#7a4a22',esc); break;
    case 'agulhas': S.linha(at(0,0),at(8,1),'#c8c8d8'); S.linha(at(0,1),at(8,-1),'#c8c8d8'); break;
    case 'machado': S.cap(at(-2,0),at(11,0),1,1,'#7a4a22',esc); S.poligono([at(8,-1),at(12,-1),at(13,-6),at(7,-5)],'#c8c8d8',esc); break;
    case 'mangueira': S.cap(at(0,0),at(6,0),1.4,1.6,'#e8b81e',esc); S.cap(at(-2,1),at(-8,8),1.6,1.6,'#c81e1e',esc); break;
    case 'sabre': for(let i=0;i<13;i++){ const k=i/12; S.ponto(at(2+k*13,-k*k*3),'#e0e0ee'); S.ponto(at(2+k*13,-k*k*3+0.8),'#a0a0b8'); } S.cap(at(-1,0),at(2,0),1.3,1.3,'#ffd21a',esc); break;
    case 'ancora': S.cap(at(0,0),at(12,0),1,1,'#4a4a5a',esc); S.cap(at(12,-4),at(12,4),1.2,1.2,'#4a4a5a',esc); break;
    case 'bola': S.bola(at(3,0),3.6,'#9ae0ff',esc); S.ponto(at(2,1),'#ffffff'); break;
    case 'carta': S.poligono([at(1,-2),at(7,-2),at(7,2),at(1,2)],'#f2ead8',esc); S.ponto(at(4,0),'#c81e2a'); break;
    case 'celular': S.poligono([at(0,-1.5),at(5,-1.5),at(5,1.5),at(0,1.5)],'#24242e',esc); S.ponto(at(3,0),'#9ae0ff'); break;
    case 'pocao': S.bola(at(4,0),2.8,'#6aff4a',esc); S.cap(at(1,0),at(-1,0),1,1,'#c8c8d8',esc); break;
    case 'chave': S.cap(at(0,0),at(9,0),1.1,1.1,'#a0a0b8',esc); S.cap(at(9,-2.5),at(9,2.5),1.2,1.2,'#a0a0b8',esc); break;
    case 'microfone': S.cap(at(0,0),at(4,0),0.9,0.9,'#24242e',esc); S.bola(at(5,0),1.8,'#a0a0b8',esc); break;
    case 'violino': S.bola(at(2,2),3,'#8a4a1a',esc); S.linha(at(2,2),at(9,-2),'#2a1a10'); break;
    case 'tomate': S.cap(at(1,0),at(1,-4),1.6,1.6,'#c81e2a',esc); S.linha(at(1,-4),at(2,-7),'#f2ead8'); break;
    case 'balde': S.poligono([at(-1,-3),at(5,-3),at(4,3),at(0,3)],'#a0a0b8',esc); break;
  }
}

// ---------- animações (quadros de pose). Todas olhando para a direita.
function anda(i,n){ const a=i/n*Math.PI*2, s=Math.sin(a), c=Math.cos(a);
  return P({lean:8, sobe:Math.abs(s)*1.2, l1:[s*26, s*26-14-Math.max(0,c)*28], l2:[-s*26, -s*26-14-Math.max(0,-c)*28], a1:[30-s*12,140-s*10], a2:[20+s*14,130+s*10]}); }
const ANIM={
  idle:{fps:6,rep:1, q:[0,1,2,1].map(i=>P({sobe:-i*0.5, a1:[32-i*2,162-i*2], a2:[46-i*2,172-i*2], l1:[30+i,-i], l2:[-24-i*0.5,-34-i]}))},
  anda:{fps:11,rep:1, q:[0,1,2,3,4,5].map(i=>anda(i,6))},
  sobe:{fps:8,rep:1, q:[P({lean:0, l1:[60,-20], l2:[30,-60], a1:[110,170], a2:[-30,40], sobe:0}),P({lean:0, l1:[70,-10], l2:[40,-50], a1:[120,175], a2:[-35,30], sobe:0})]},
  desce:{fps:8,rep:1, q:[P({lean:-4, l1:[25,-5], l2:[-10,-35], a1:[80,120], a2:[-60,-10]}),P({lean:-4, l1:[20,0], l2:[-12,-30], a1:[85,115], a2:[-65,-15]})]},
  agacha:{fps:4,rep:1, q:[P({lean:18, l1:[85,-15], l2:[60,-60], a1:[55,155], a2:[40,145]}),P({lean:18, l1:[85,-15], l2:[60,-60], a1:[55,158], a2:[40,148], sobe:-0.6})]},
  defesa:{fps:4, q:[P({lean:-6, a1:[70,175], a2:[60,180], head:-8, l1:[18,8], l2:[-22,-26]})]},
  defesaBaixa:{fps:4, q:[P({lean:10, l1:[85,-15], l2:[60,-60], a1:[80,178], a2:[70,182], head:-6})]},
  soco:{fps:16, q:[P({a1:[45,110]}), P({lean:14, a1:[90,90], l1:[26,10], l2:[-24,-24], dx:2}), P({lean:10, a1:[70,95], dx:1})]},
  soco2:{fps:13, q:[P({lean:2, a2:[10,120], a1:[45,160]}), P({lean:22, a2:[88,88], a1:[30,150], dx:3, l2:[-28,-30]}), P({lean:14, a2:[60,100], dx:2})]},
  gancho:{fps:12, q:[P({lean:20, l1:[60,-10], l2:[30,-50], a1:[20,80]}), P({lean:4, a1:[120,175], sobe:2, l1:[10,4], l2:[-10,-10]}), P({lean:-6, a1:[160,185], sobe:4, l1:[8,4], l2:[-14,-14], head:-10}), P({lean:2, a1:[100,160], sobe:1})]},
  socoBaixo:{fps:15, q:[P({lean:22, l1:[85,-15], l2:[60,-60], a1:[60,120]}), P({lean:28, l1:[88,-12], l2:[60,-60], a1:[92,92], dx:3}), P({lean:22, l1:[85,-15], l2:[60,-60], a1:[75,110], dx:1})]},
  chute:{fps:14, q:[P({lean:0, l1:[70,-40], a1:[50,140]}), P({lean:-18, l1:[92,92], l2:[-12,-14], a1:[20,90], a2:[-20,60]}), P({lean:-18, l1:[95,95], l2:[-12,-14], a1:[20,90], a2:[-20,60]}), P({lean:-4, l1:[60,-30]})]},
  chuteAlto:{fps:13, q:[P({lean:-4, l1:[80,-30]}), P({lean:-30, l1:[140,140], l2:[-8,-10], a1:[10,70], a2:[-30,40], head:-6}), P({lean:-30, l1:[145,145], l2:[-8,-10], a1:[10,70], a2:[-30,40]}), P({lean:-6, l1:[70,-20]})]},
  rasteira:{fps:14, q:[P({lean:20, l1:[85,-15], l2:[60,-60]}), P({lean:30, l1:[88,90], l2:[70,-70], a1:[30,30], a2:[10,10], sobe:-6}), P({lean:30, l1:[92,92], l2:[72,-70], a1:[30,30], a2:[10,10], sobe:-6}), P({lean:20, l1:[85,-15], l2:[60,-60]})]},
  voadora:{fps:10, q:[P({lean:-10, l1:[60,-20], l2:[20,-60], a1:[60,120], a2:[-30,30]}), P({lean:-16, l1:[95,95], l2:[30,-70], a1:[20,80], a2:[-40,20]}), P({lean:-16, l1:[98,98], l2:[30,-70], a1:[20,80], a2:[-40,20]})]},
  especial:{fps:12, q:[P({lean:-6, a1:[20,60], a2:[10,50]}), P({lean:14, a1:[90,90], a2:[85,88], dx:2, boca:1}), P({lean:16, a1:[92,92], a2:[88,90], dx:3, boca:1}), P({lean:8, a1:[70,110], a2:[60,110]})]},
  arremessa:{fps:12, q:[P({lean:-10, a1:[150,200], l1:[24,6]}), P({lean:18, a1:[95,90], dx:2}), P({lean:12, a1:[70,90], dx:2})]},
  dano:{fps:9, q:[P({lean:-18, head:-16, a1:[-20,30], a2:[-30,20], dx:-2}), P({lean:-12, head:-10, a1:[0,60], a2:[-10,50], dx:-1})]},
  danoBaixo:{fps:9, q:[P({lean:34, head:10, a1:[50,10], a2:[40,10], l1:[20,-10], l2:[-14,-30]}), P({lean:28, head:8, a1:[45,20], a2:[35,15]})]},
  caido:{fps:4, q:[P({rot:-86, rotDx:26, lean:0, l1:[6,2], l2:[-6,-4], a1:[150,190], a2:[200,170], head:0})]},
  levanta:{fps:8, q:[P({lean:40, l1:[95,-40], l2:[80,-90], a1:[90,60], a2:[70,40], sobe:-10}), P({lean:22, l1:[60,-30], l2:[40,-60], a1:[60,120], sobe:-4})]},
  tonto:{fps:5,rep:1, q:[P({lean:-8, head:12, a1:[10,30], a2:[0,20], dx:-1}), P({lean:6, head:-12, a1:[20,40], a2:[10,30], dx:1})]},
  ko:{fps:8, q:[P({lean:-20, head:-20, a1:[-30,10], a2:[-40,0]}), P({rot:-30, rotDx:6, lean:-10, a1:[-40,0], a2:[-60,0]}), P({rot:-60, rotDx:16, a1:[160,190], a2:[200,170]}), P({rot:-86, rotDx:26, a1:[150,190], a2:[200,170], l1:[6,2], l2:[-6,-4]})]},
  agarra:{fps:10, q:[P({lean:16, a1:[85,95], a2:[80,95], dx:2}), P({lean:18, a1:[80,70], a2:[75,70], dx:2})]},
  vitoria:{fps:4,rep:1, q:[P({lean:-4, a1:[175,180], a2:[20,130], l1:[10,0], l2:[-10,-10]}), P({lean:-4, a1:[178,182], a2:[24,134], sobe:1, l1:[10,0], l2:[-10,-10]})]},
  // provocações por personalidade
  prov_chama:{fps:6, q:[P({lean:-4, a1:[80,150]}), P({lean:-4, a1:[80,190]}), P({lean:-4, a1:[80,150]}), P({lean:-4, a1:[80,190]})]},
  prov_flexiona:{fps:5, q:[P({lean:0, a1:[90,170], a2:[-90,-170], l1:[16,0], l2:[-16,0]}), P({lean:0, a1:[95,175], a2:[-95,-175], l1:[16,0], l2:[-16,0], sobe:1}), P({lean:0, a1:[90,170], a2:[-90,-170], l1:[16,0], l2:[-16,0]})]},
  prov_risada:{fps:6, q:[P({lean:-14, head:-14, boca:1, a1:[40,10], a2:[30,10]}), P({lean:-18, head:-18, boca:1, a1:[44,14], a2:[34,14], sobe:1})]},
  prov_beijo:{fps:5, q:[P({lean:-6, a1:[50,170], a2:[-40,-10], l1:[8,0], l2:[14,-10]}), P({lean:-4, a1:[100,100], a2:[-40,-10], l1:[8,0], l2:[14,-10]}), P({lean:-8, a1:[150,170], a2:[-40,-10], l1:[8,0], l2:[14,-10]})]},
  prov_reza:{fps:4, q:[P({lean:12, head:12, a1:[60,170], a2:[55,168], l1:[90,0], l2:[-20,-80], sobe:-8}), P({lean:12, head:14, a1:[62,172], a2:[57,170], l1:[90,0], l2:[-20,-80], sobe:-8})]},
  prov_danca:{fps:7, q:[P({lean:-8, a1:[150,170], a2:[-60,-100], l1:[30,0], l2:[-10,-30], dx:-2}), P({lean:8, a1:[-60,-100], a2:[150,170], l1:[10,-30], l2:[-30,0], dx:2})]},
  prov_aceno:{fps:6, q:[P({lean:0, a1:[160,140]}), P({lean:0, a1:[160,200]}), P({lean:0, a1:[160,140]})]},
  prov_tiro:{fps:6, q:[P({lean:-6, a1:[160,175], l1:[14,0], l2:[-14,-6]}), P({lean:-6, a1:[165,178], l1:[14,0], l2:[-14,-6], sobe:1})]},
  prov_toca:{fps:8, q:[P({lean:-6, head:-10, a1:[60,110], a2:[40,120], boca:1}), P({lean:-10, head:-14, a1:[64,120], a2:[44,126], boca:1, sobe:1})]},
 };
// Animações autorais da Lili: mais antecipação, balanço de cabelo e movimento de saia.
// Mantêm as contagens dos golpes compatíveis com os intervalos ativos do combate.
const ANIM_LILI={
  idle:{fps:7,rep:1,q:[
    P({lean:2,head:1,a1:[34,158],a2:[48,170],l1:[27,-2],l2:[-26,-34],cabeloVento:-1,saia:0}),
    P({lean:1,head:0,a1:[31,154],a2:[46,168],l1:[28,-1],l2:[-25,-33],cabeloVento:0,saia:1}),
    P({lean:-1,head:-1,a1:[28,150],a2:[44,164],l1:[29,0],l2:[-24,-32],cabeloVento:1,saia:2}),
    P({lean:0,head:0,a1:[31,154],a2:[46,168],l1:[28,-1],l2:[-25,-33],cabeloVento:0,saia:1}),
    P({lean:2,head:1,a1:[34,158],a2:[48,170],l1:[27,-2],l2:[-26,-34],cabeloVento:-1,saia:0}),
    P({lean:3,head:2,a1:[36,160],a2:[50,172],l1:[26,-2],l2:[-27,-34],cabeloVento:-2,saia:-1})
  ]},
  anda:{fps:12,rep:1,q:[
    P({lean:7,dx:-1,sobe:0,l1:[24,2],l2:[-22,-30],a1:[24,145],a2:[54,178],cabeloVento:-2,saia:-1}),
    P({lean:8,dx:0,sobe:-1,l1:[12,-18],l2:[-18,-8],a1:[28,140],a2:[50,174],cabeloVento:1,saia:2}),
    P({lean:7,dx:1,sobe:-2,l1:[-2,-32],l2:[8,0],a1:[34,136],a2:[44,170],cabeloVento:3,saia:3}),
    P({lean:5,dx:1,sobe:-1,l1:[-18,-10],l2:[24,-2],a1:[42,138],a2:[36,166],cabeloVento:2,saia:2}),
    P({lean:7,dx:0,sobe:0,l1:[-24,0],l2:[22,2],a1:[48,142],a2:[30,162],cabeloVento:-1,saia:-1}),
    P({lean:8,dx:-1,sobe:-1,l1:[-10,-26],l2:[10,-12],a1:[44,148],a2:[34,166],cabeloVento:-3,saia:-2})
  ]},
  soco:{fps:17,q:[P({lean:2,a1:[38,120],a2:[42,160],cabeloVento:-1}),P({lean:18,dx:2,a1:[92,92],a2:[22,150],l1:[28,8],l2:[-24,-26],cabeloVento:4,saia:2}),P({lean:10,dx:1,a1:[68,100],a2:[34,154],cabeloVento:2,saia:1})]},
  soco2:{fps:15,q:[P({lean:2,a2:[12,122],a1:[40,158],cabeloVento:-1}),P({lean:20,dx:3,a2:[90,88],a1:[30,148],l2:[-28,-30],cabeloVento:5,saia:3}),P({lean:12,dx:2,a2:[62,100],a1:[34,150],cabeloVento:2,saia:1})]},
  gancho:{fps:13,q:[P({lean:18,l1:[60,-10],l2:[30,-50],a1:[20,80],cabeloVento:-2}),P({lean:4,a1:[120,175],sobe:2,l1:[10,4],l2:[-10,-10],cabeloVento:2}),P({lean:-8,a1:[160,185],sobe:5,l1:[8,4],l2:[-14,-14],head:-10,cabeloVento:5,saia:4}),P({lean:2,a1:[100,160],sobe:1,cabeloVento:1})]},
  chute:{fps:15,q:[P({lean:0,l1:[70,-40],a1:[50,140],cabeloVento:-1}),P({lean:-18,l1:[92,92],l2:[-12,-14],a1:[20,90],a2:[-20,60],cabeloVento:4,saia:3}),P({lean:-18,l1:[95,95],l2:[-12,-14],a1:[20,90],a2:[-20,60],cabeloVento:5,saia:4}),P({lean:-4,l1:[60,-30],cabeloVento:2})]},
  especial:{fps:13,q:[P({lean:-6,a1:[20,60],a2:[10,50],cabeloVento:-1}),P({lean:8,a1:[55,95],a2:[48,92],dx:1,boca:1,cabeloVento:2}),P({lean:14,a1:[90,90],a2:[85,88],dx:2,boca:1,cabeloVento:5,saia:3}),P({lean:16,a1:[92,92],a2:[88,90],dx:3,boca:1,cabeloVento:6,saia:4}),P({lean:8,a1:[70,110],a2:[60,110],cabeloVento:2})]},
  vitoria:{fps:5,rep:1,q:[P({lean:-4,a1:[175,180],a2:[20,130],l1:[10,0],l2:[-10,-10],cabeloVento:-1}),P({lean:-6,a1:[178,182],a2:[24,134],sobe:1,l1:[10,0],l2:[-10,-10],cabeloVento:2}),P({lean:-2,a1:[170,176],a2:[32,142],sobe:2,cabeloVento:4,saia:2}),P({lean:-4,a1:[178,182],a2:[24,134],sobe:1,cabeloVento:1})]},
  prov_aceno:{fps:7,q:[P({lean:0,a1:[160,140],cabeloVento:-1}),P({lean:0,a1:[160,200],cabeloVento:2}),P({lean:0,a1:[160,140],cabeloVento:1}),P({lean:0,a1:[160,200],cabeloVento:-1})]}
};
const animacoes=ap=>ap&&ap.id==='lili'?Object.assign({},ANIM,ANIM_LILI):ANIM;
// quais animações cada folha ganha e o nome do arquivo virtual
const FOLHAS=['idle','anda','sobe','desce','agacha','defesa','defesaBaixa','soco','soco2','gancho','socoBaixo','chute','chuteAlto','rasteira','voadora','especial','arremessa','dano','danoBaixo','caido','levanta','tonto','ko','agarra','vitoria'];

// gera todas as folhas de um traje: {nome: canvas}, cada canvas com os quadros lado a lado
function gerar(ap){
  const folhas={}, nq={};
  const nomes=FOLHAS.concat(['prov_'+(ap.provoca||'chama')]);
  const tabela=animacoes(ap);
  for(const nome of nomes){ const an=tabela[nome]; if(!an) continue; const n=an.q.length;
    const cv=document.createElement('canvas'); cv.width=FW*n; cv.height=FH; const c=cv.getContext('2d'); const img=c.createImageData(FW*n,FH); const dst=new Uint32Array(img.data.buffer);
    for(let i=0;i<n;i++){ const p=Object.assign({t:i/n},an.q[i]); const ex=Object.assign({}, ap.extra||{}, (ap.porAnim&&ap.porAnim[nome])||{});
      if(nome==='dano'||nome==='danoBaixo'||nome==='tonto'||nome==='ko'||nome==='caido') ex.dor=true;
      if(ap.id==='lili'&&nome==='especial'&&i>0&&i<n-1) ex.brilho=[[65+i,39-i],[69+i,35+i%2],[61+i,43]];
      if(nome.startsWith('prov_')&&ap.itemProv) ex.item=ap.itemProv;
      if((nome==='especial'||nome==='arremessa')&&ap.itemEsp!==undefined) ex.item=ap.itemEsp;
      const S=quadro(ap,p,ex); for(let y=0;y<FH;y++) for(let x=0;x<FW;x++) dst[y*FW*n+i*FW+x]=S.d[y*FW+x]; }
    c.putImageData(img,0,0); folhas[nome]=cv; nq[nome]=n; }
  return {folhas,nq};
}
function cabeca(ap){ const J=esqueleto(ap,ANIM.idle.q[0]), pm=pixmapCab(ap,false);
  if(pm){ const u2=cima(J.lean), N=[J.T[0]+u2[0]*1.5,J.T[1]+u2[1]*1.5]; return {x:N[0]-pm.ax+pm.w*0.55,y:N[1]-pm.ay+pm.h*0.5,r:J.L.cab}; }
  return {x:J.Hc[0],y:J.Hc[1],r:J.L.cab}; }
return {FW,FH,CX,CHAO_Q,ANIM,FOLHAS,gerar,cabeca,animacoes};
})();
