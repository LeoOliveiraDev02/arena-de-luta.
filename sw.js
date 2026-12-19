// Service worker: guarda todos os arquivos para o app abrir sem internet.
// Ao mudar qualquer arquivo do jogo, aumente a VERSAO para os celulares baixarem a nova.
const VERSAO = 'arena-v1.1.0';
const ARQUIVOS = [
  './', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png',
  './fonts/fonts.css',
  './fonts/cinzel-latin-600-normal.woff2', './fonts/cinzel-latin-800-normal.woff2',
  './fonts/ibm-plex-sans-condensed-latin-500-normal.woff2', './fonts/ibm-plex-sans-condensed-latin-600-normal.woff2',
  './lib/three/three.module.js',
  './lib/three/addons/controls/OrbitControls.js',
  './lib/three/addons/postprocessing/EffectComposer.js', './lib/three/addons/postprocessing/RenderPass.js',
  './lib/three/addons/postprocessing/UnrealBloomPass.js', './lib/three/addons/postprocessing/OutputPass.js',
  './lib/three/addons/postprocessing/ShaderPass.js', './lib/three/addons/postprocessing/MaskPass.js',
  './lib/three/addons/postprocessing/Pass.js',
  './lib/three/addons/shaders/CopyShader.js', './lib/three/addons/shaders/LuminosityHighPassShader.js',
  './lib/three/addons/shaders/OutputShader.js'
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
