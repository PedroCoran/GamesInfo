/** GamesInfo - Service Worker
 * Cache automático para funcionamento offline e carregamento rápido
 */

const CACHE_NAME = 'gamesinfo-v1';
const STATIC_ASSETS = [
    '/',
    '/static/css/main.css',
    '/static/css/components.css',
    '/static/js/api.js',
    '/static/js/search.js',
    '/static/js/library.js',
    '/static/js/main.js',
    '/static/js/game.js',
    '/static/js/achievements.js',
    '/static/js/bosses.js',
    '/static/js/progress.js',
    '/static/js/sw.js',
    '/static/images/placeholder.svg',
];

// Instala o Service Worker e faz cache dos assets estáticos
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(STATIC_ASSETS))
            .then(() => self.skipWaiting())
    );
});

// Ativa o Service Worker e remove caches antigos
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(
                keys.filter((key) => key !== CACHE_NAME)
                    .map((key) => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

// Intercepta requisições: serve do cache quando possível, senão busca na rede
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Só aplica a requisições da mesma origem
    if (url.origin !== self.location.origin) return;

    // Para assets estáticos, tenta o cache primeiro
    if (request.method === 'GET' && (
        url.pathname.startsWith('/static/') ||
        url.pathname === '/' ||
        url.pathname.endsWith('.html')
    )) {
        event.respondWith(
            caches.match(request)
                .then((cached) => {
                    if (cached) return cached;
                    return fetch(request)
                        .then((response) => {
                            // Clona a resposta para guardar no cache
                            const clone = response.clone();
                            caches.open(CACHE_NAME)
                                .then((cache) => cache.put(request, clone));
                            return response;
                        });
                })
        );
    }

    // Para requisições de API, tenta a rede primeiro, depois o cache
    if (request.method === 'GET' && url.pathname.startsWith('/api/')) {
        event.respondWith(
            fetch(request)
                .catch(() => caches.match(request))
        );
    }
});