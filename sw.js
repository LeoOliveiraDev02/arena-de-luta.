// Service worker: guarda todos os arquivos para o app abrir sem internet.
// Ao mudar qualquer arquivo do jogo, aumente a VERSAO para os celulares baixarem a nova.
const VERSAO = 'arena-v4.1.1';
const ARQUIVOS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './js/cabecas.js',
  './js/boneco.js',
  './js/lutadores.js',
  './js/novos.js',
  './js/arenas.js',
  './js/motor.js',
  './js/interface.js',
  './fonts/fonts.css',
  './fonts/silkscreen-latin-400-normal.woff2',
  './fonts/silkscreen-latin-700-normal.woff2',
  './fonts/vt323-latin-400-normal.woff2',
  './assets/sprites/sombra.png',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './assets/sprites/rubi/dive_kick.png',
  './assets/sprites/rubi/hurt.png',
  './assets/sprites/rubi/idle.png',
  './assets/sprites/rubi/jab.png',
  './assets/sprites/rubi/jump.png',
  './assets/sprites/rubi/jump_kick.png',
  './assets/sprites/rubi/kick.png',
  './assets/sprites/rubi/punch.png',
  './assets/sprites/rubi/walk.png',
  './assets/sprites/punk/hurt.png',
  './assets/sprites/punk/idle.png',
  './assets/sprites/punk/punch.png',
  './assets/sprites/punk/walk.png',
  './assets/sprites/kaze/attack1.png',
  './assets/sprites/kaze/attack2.png',
  './assets/sprites/kaze/death.png',
  './assets/sprites/kaze/fall.png',
  './assets/sprites/kaze/idle.png',
  './assets/sprites/kaze/jump.png',
  './assets/sprites/kaze/run.png',
  './assets/sprites/kaze/take_hit.png',
  './assets/sprites/kage/attack1.png',
  './assets/sprites/kage/attack2.png',
  './assets/sprites/kage/death.png',
  './assets/sprites/kage/fall.png',
  './assets/sprites/kage/idle.png',
  './assets/sprites/kage/jump.png',
  './assets/sprites/kage/run.png',
  './assets/sprites/kage/take_hit.png',
  './assets/sprites/tora/attack1.png',
  './assets/sprites/tora/attack2.png',
  './assets/sprites/tora/attack3.png',
  './assets/sprites/tora/death.png',
  './assets/sprites/tora/going_down.png',
  './assets/sprites/tora/going_up.png',
  './assets/sprites/tora/idle.png',
  './assets/sprites/tora/run.png',
  './assets/sprites/tora/take_hit.png',
  './assets/cenarios/rua.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request)));
});
