// ================= CABEÇAS DESENHADAS PIXEL A PIXEL =================
// Cada lutador novo tem a cabeça desenhada à mão aqui, olhando para a direita (três quartos),
// no mesmo padrão da Rubi e do Punk: rosto pequeno sem contorno, olhos de 1 pixel, cabelo grande em 3 tons.
// Letras: h H I = cabelo (sombra, base, luz) · s S L = pele · e = olho · w = branco · m = boca/batom
//         a A x = chapéu/acessório 1 · b B y = acessório 2 · k K = bigode/barba (base, sombra) · o = borda escura
// "pescoco" = [x,y] do ponto que encaixa no topo do tronco.
'use strict';
const CABECAS={
durango:{pescoco:[7,14], cores:{a:'chapeu'}, mapa:[
'.....aaaaa......',
'....aAAxxAa.....',
'....aAAAAAAa....',
'....aAAAAAAa....',
'.aaaaaaaaaaaaa..',
'aAAAAAAAxxxxxAa.',
'..hhhHSSLLLL....',
'..hHhSSLeLLeL...',
'..hhsSSLLLLLLL..',
'...hsSSLkkkkL...',
'....ssSkKkkS....',
'.....ssSSSSs....',
'......ssss......',
'......sSS.......',
'......sSS.......']},
valentina:{pescoco:[8,16], mapa:[
'.....hhHHH......',
'...hhHHIIHHh....',
'..hHHIIHHHHHh...',
'..hHIHHhhHHHh...',
'.hHHHhhSSSLHh...',
'.hHHhhSLeLLeh...',
'.hHHhsSLLLLLL...',
'hHHhhsSSLLLL....',
'hHHhhssSSmmL....',
'hHHhh.ssSSSs....',
'hHhhh..ssss.....',
'hHhh...sSS......',
'hHh....sSS......',
'hh.....sSS......',
'h......sSS......',
'.......sSS......',
'.......sSS......']},
barto:{pescoco:[7,17], cores:{a:'branco'}, mapa:[
'....aaAAAa......',
'...aAAxxAAa.....',
'...aAAxxAAAa....',
'...aAAAAAAAa....',
'...aAAAAAAAa....',
'...aaaaaaaaa....',
'...hhhSSLLL.....',
'..hhhsSLeLLe....',
'..hhhsSLLLLLL...',
'..hhssSSLLLLL...',
'...hssSkkkkkK...',
'...hssKkkKkkkK..',
'....ssSSSSSS....',
'.....sSSSSs.....',
'......ssss......',
'......sSS.......',
'......sSS.......',
'......sSS.......']},

durango2:{pescoco:[7,14], mapa:[
'................','.....hhhHh......','....hHHIIHh.....','...hHHIHHHHh....','...hHhhhHHh.....','..hhhHSSLLLL....','..hHhSSLeLLeL...','..hhsSSLLLLLLL..','...hsSSLkkkkL...','....ssSkKkkS....','.....ssSSSSs....','......ssss......','......sSS.......','......sSS.......','......sSS.......']},
valentina_s:{pescoco:[8,16], mapa:[
'...b.......b....','...bB.hhHHBb....','...hBHHIIBHh....','..hHHIIHHHHHh...','..hHIHHhhHHHh...','.hHHHhhSSSLHh...','.hHHhhSLeLLeh...','.hHHhsSLLLLLL...','hHHhhsSSLLLL....','hHHhhssSSmmL....','hHHhh.ssSSSs....','hHhhh..ssss.....','hHhh...sSS......','hHh....sSS......','hh.....sSS......','h......sSS......','.......sSS......']},
lili:{pescoco:[8,14], mapa:[
'....bB..By......','...bBBbBByB.....','...hHHIIIHHh....','..hHHIIHHHHHh...','..hHHhhSSLLHh...','.hhHhSSLLLLLh...','.hHhhSKLLLKL....','hHHhsSeLLLeL....','hHHhsSeLLLeL....','hHHhsSSLLLLL....','hHHh.sSSLmLL....','hHHh..ssSSs.....','hHh....sSS......','hHh....sSS......','.hh....sSS......']},
muralha:{pescoco:[7,14], mapa:[
'....aaaaaa......','..aAAAAAxxAa....','.aAAAAAAAAAAa...','..aaaaAAAaaa....','...hhSSSLLLL....','...hSSKLLLKLL...','...hsSeLLLeLL...','...hsSSLLLLLLL..','...ssSSLLLLLL...','...ssSSmmmLL....','...sssSSSSSs....','....sssSSSs.....','.....ssSSs......','.....sSSSS......','.....sSSSS......']},
muralha2:{pescoco:[7,14], mapa:[
'................','....hhhhhh......','...hHHHHHHh.....','.bbbbbbbbbbb....','..bBBBByBBBb....','...hSSKLLLKLL...','...hsSeLLLeLL...','...hsSSLLLLLLL..','...ssSSLLLLLL...','...ssSSmmmLL....','...sssSSSSSs....','....sssSSSs.....','.....ssSSs......','.....sSSSS......','.....sSSSS......']},
padre:{pescoco:[7,13], mapa:[
'.....aAAAa......','...aAAAyAAAa....','..aAAAAyAAAAa...','..aAAyyyyyAAa...','..aAAAAyAAAAa...','..aAAAwwAwwAa...','..aAAAweAweA....','..aAAAAAAAAAa...','..aAAAAAAAAA....','...aAAASmmSA....','....aAASSSSa....','.....aaAAAa.....','......sSS.......','......sSS.......']},
padre_i:{pescoco:[7,13], mapa:[
'......hhHH......','....hHHIIHHh....','...hHHHHHHHh....','...hHhhSSLLh....','..hhhSSLLLLL....','..hHsSbbLbbL....','..hhsSbeLbeLL...','...hsSSLLLLLLL..','...ssSSLLLLL....','....sSSSmmL.....','.....ssSSSs.....','......ssss......','......wwww......','......sSS.......']},
bongo:{pescoco:[6,13], mapa:[
'.....hhhhh......','...hhHHHHHhh....','..hHHHIIHHHHh...','..hHHhhhhhhHh...','.hHHHbBBBBBBh...','.hHHbBaaBaaBh...','.hHHbBaeBaeBB...','.hHHhbBBBBBByB..','.hHHhbBByyyyBB..','..hHhbBBkkkBB...','..hHHhbBBBBb....','...hHHhhbbb.....','....hHHHh.......','.....hHHh.......']},
bongo2:{pescoco:[6,13], mapa:[
'.....hhhhh......','...hhHHHHHhh....','..hHHHIIHHHHh...','..hHHhhhhhhHh...','.hHHHbBBBBBBh...','.hHHbBBBBBBBh...','.hHHbBBeBBeBB...','.hHHhbBBBBBByB..','.hHHhbBByyyyBB..','..hHhbBBkkkBB...','..hHHhbBBBBb....','...hHHhhbbb.....','....hHHHh.......','.....hHHh.......']},
k1na:{pescoco:[8,12], mapa:[
'....hhHHHh......','...hHHIIIHh.....','..hHHIHHHHHh....','.hhHHhhSSLLh....','hHHhhSSLLLLLa...','hHhhsSLeLLeLa...','hHh.sSSLLLLL....','hh..sSSLLmLL....','h....ssSSSSs....','h.....ssss......','.......aSS......','.......sSS......','.......sSS......']},
otavio:{pescoco:[7,13], mapa:[
'....hhhhhh......','...hHHHIIIhh....','..hHHHHHHHHh....','..hHhhhhhhhh....','..hhhSSLLLLL....','..hhsbbbLbbbL...','..hhsbeSLbeLL...','...hsSSLLLLLLL..','...ssSSLLLLL....','....ssSSmmL.....','.....ssSSSs.....','......ssss......','......sSS.......','......sSS.......']},
otavio2:{pescoco:[7,13], mapa:[
'....hhhhhh......','...hHHHIIIhh....','..hHHHHHHHHh....','.aaaaaaaaaaa....','aAaAAAAAAAxA....','..hhsbbbLbbbL...','..hhsbeSLbeLL...','...hsSSLLLLLLL..','...ssSSLLLLL....','....ssSSmmL.....','.....ssSSSs.....','......ssss......','......sSS.......','......sSS.......']},
zorg:{pescoco:[7,13], mapa:[
'.....aaaaa......','....aAAAAAa.....','....aAAxxAAa....','.aaaaaaaaaaaaa..','aAAAAAAAAAAAAAa.','...sSSSLLLL.....','...sSSLeLLeL....','...sSSLLLLLLL...','...sSSLkkkkkk...','....sSSLmLLL....','.....ssSSSs.....','......ssss......','......sSS.......','......sSS.......']},
zorg2:{pescoco:[7,13], mapa:[
'.....b....b.....','.....s....s.....','......s..s......','....sSSSSLLL....','...sSSSLLLLLL...','..sSSSLLLLLLLL..','..sSSSeeLLeeLL..','..sSSSeeLLeeLL..','..sSSSSLLLLLL...','...sSSSSLmmL....','....sSSSSSS.....','.....ssSSs......','......sSS.......','......sSS.......']},
dita:{pescoco:[7,13], mapa:[
'.....hHHh.......','....hHIIHh......','....hHHHHh......','...hhHHIIHh.....','..hHHHHHHHHh....','..hHHhhSSLLL....','..hHhsSbbLbbL...','..hhhsSbeLbeL...','...hsSSLLLLLL...','....ssSLsLLL....','....sSSSmmS.....','.....ssSSSs.....','......sSS.......','......sSS.......']},
dita2:{pescoco:[8,13], mapa:[
'....hhHHHh......','...hHHIIIHh.....','..hHHIHHHHHh....','.hhHHhhSSLLh....','hHHhhSSLLLLL....','hHhhsSKLLLKL....','hHh.sSeLLLeL....','hHh.sSSLLLLLL...','hHh..sSSLsLL....','hHh..sSSSmmS....','hhh...ssSSSs....','hh......sSS.....','h.......sSS.....','........sSS.....']},
jaguar:{pescoco:[7,13], mapa:[
'...h.h.hh.......','..hhhhhhhhh.....','.hHhHhHhHhHh....','.hhHhHhHhHhh....','..hhhhSSLLLL....','..hhsSKLLLKL....','..hhsSeLLLeLL...','...hsSSLLLLLLL..','...ssSSLLLLL....','....sSSKmmK.....','.....ssKKKs.....','......ssss......','......sSS.......','......sSS.......']},
jaguar2:{pescoco:[7,13], mapa:[
'...h.h.hh.......','..hhhhhhhhh.....','.hHhHhHhHhHh....','bbbbbbbbbbbb....','.bBBBBBByBBb....','..hhsSKLLLKL....','..hhsSeLLLeLL...','...hsSSLLLLLLL..','...ssSSLLLLL....','....sSSKmmK.....','.....ssKKKs.....','......ssss......','......sSS.......','......sSS.......']},
mc:{pescoco:[7,13], mapa:[
'....aaaaaa......','...aAAAAxxa.....','..aAAAAAAAAa....','..aAAAAAAAAAaaa.','..hhhSSLLLLL....','..hhsSKLLLKL....','..hhsSeLLLeLL...','...hsSSLLLLLLL..','...ssSSLLLLL....','....sSSSmmL.....','.....ssSSSs.....','....bbBssBbb....','.....bsSSb......','......sSS.......']},
mc2:{pescoco:[7,13], mapa:[
'....hhhhhh......','...hHHIIIHh.....','..hHHHHHHHHh....','..hHHhhhhhh.....','..hhhSSLLLLL....','..hhsSKLLLKL....','..hhsSeLLLeLL...','...hsSSLLLLLLL..','...ssSSLLLLL....','....sSSSmmL.....','.....ssSSSs.....','......ssss......','......sSS.......','......sSS.......']},
dino:{pescoco:[6,13], mapa:[
'....b.b.b.......','...bBbBbBhh.....','..hHHHHHHHHhh...','.hHHIIIHHHHHHh..','.hHHIwwHHHHHHHh.','.hHHwweHHHHHHHHh','.hHHHwwHHHHHHHHh','.hHHHHHHHHHHHHh.','.hHHHHhhhhhhhhh.','.hhHHHwhwhwhwhw.','..hhHHHHHHHHHh..','...hhhhhhhhhh...','.....hHHh.......','.....hHHh.......']},
dino2:{pescoco:[6,13], mapa:[
'....b.b.........','...bBbBb........','..bBBhhhh.......','.hhHHHHHHh......','.hHHIIHHHHh.....','.hHHHHeHHHhaa...','.hHHHHHHHHaAAx..','.hHHHHHHHhaAA...','..hHHHHHHhbb....','..hHHHHHHHbB....','...hHHHHHHb.....','....hHHHHh......','.....hHHh.......','.....hHHh.......']},
lua:{pescoco:[8,13], mapa:[
'.....aaaaa......','...aAAAxxAAa....','..aAAAAAAAAAa...','..aAAAAAbAAAa...','..aaAAAAAAAa....','.hhhhSSLLLLL....','.hHhsSKLLLKL....','.hHhsSeLLLeL....','hHHhsSSLLLLLL...','hHHh.sSSLmLL....','hHHh..ssSSs.....','hHh..b.sSS......','hHh....sSS......','hh.....sSS......']},
brasa:{pescoco:[7,14], mapa:[
'.....aaaaa......','...aAAAxxAAa....','..aAAAAAAAAAa...','..aAAAAAAbAAa...','.aaaaaaaaaaaaa..','...hhSSSLLLL....','...hsSKLLLKLL...','...hsSeLLLeLL...','...hsSSLLLLLLL..','...ssSSLLLLLL...','...ssSSSmmLL....','....sssSSSSs....','.....ssSSs......','.....sSSSS......','.....sSSSS......']},
brasa2:{pescoco:[7,14], mapa:[
'.....h.hh.......','...hhHhHHhh.....','..hHHIIIHHHh....','..hHHHIHHHHh....','..hHhhhhhhh.....','...hhSSSLLLL....','...hsSKLLLKLL...','...hsSeLLLeLL...','...hsSSLLLLLLL..','...ssSSLLLLLL...','...ssSSSmmLL....','....sssSSSSs....','.....ssSSs......','.....sSSSS......','.....sSSSS......']},
mare:{pescoco:[8,13], mapa:[
'..aaaaaaaaaaa...','.aAAAAAwAAAAAa..','..aAAAAAAAAAa...','...aaaaaaaaa....','.hhhhSSLLLLL....','.hHhsSKLLLKL....','.hHhsSeLLaaa....','hHHhsSSLLaaL....','hHHhssSLLLLLL...','hHHh.sSSLmLL....','hHHh..ssSSs.....','hHh...bsSS......','hHh....sSS......','hh.....sSS......']},
mare2:{pescoco:[8,13], mapa:[
'....hhHHHh......','...hHHIIIHh.....','..hHHIHHHHHh....','.hhHHhhHHhh.....','.hhhhSSLLLLL....','.hHhsSKLLLKL....','.hHhsSeLLaaa....','hHHhsSSLLaaL....','hHHhssSLLLLLL...','hHHh.sSSLmLL....','hHHh..ssSSs.....','hHh...bsSS......','hHh....sSS......','hh.....sSS......']},
bella:{pescoco:[8,13], mapa:[
'.......hh.......','..hh..hHHh......','.hHIh.hHHh......','hHHIhhHIIHh.....','hHhhHHHHHHHh....','hhh.hHhSSLLh....','h...hSSLLLLL....','....hSKLLLKL....','....hSeLLLeL....','....sSSLLLLLL...','.....sSSLmLL....','......ssSSs.....','.......sSS......','.......sSS......']},
vlad:{pescoco:[7,13], mapa:[
'....hhhhhh......','...hHHIIHHh.....','..hHHHHHHHHh....','..hHHHhhHhh.....','..hhhSShLLLL....','..hhsSKLLLKL....','..hhsSeLLLeLL...','...hsSSLLLLLLL..','...ssSSLLLLL....','....ssSmwmL.....','.....ssSSSs.....','......ssss......','....bbbSSbb.....','...bb.sSS.bb....']},
faisca:{pescoco:[7,13], mapa:[
'..h..h.h..h.....','..hh.hHh.hh.....','.hHHhHIHhHHh....','.hHHHIIIHHHh....','.hHbbBBbbBBh....','.hhbyBbyBBb.....','..hhsSKLLLKL....','..hhsSeLLLeL....','...hsSSLLLLLL...','....sSSLLmLL....','.....ssSSSs.....','......ssss......','......sSS.......','......sSS.......']},
faisca2:{pescoco:[7,13], mapa:[
'...hhhhhhh......','.hhHHHIIHHhh....','hHHHHIIIHHHHh...','hHHHHHHHHHHHHh..','hHHbbBBbbBBHHh..','hHHbyBbyBBbHh...','hHhhsSKLLLKLh...','.hhhsSeLLLeL....','..hhsSSLLLLLL...','....sSSLLmLL....','.....ssSSSs.....','......ssss......','......sSS.......','......sSS.......']},
};
