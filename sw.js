self.addEventListener('install', event => {
    event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
    event.waitUntil(self.clients.claim());
});

const CACHE_NAME = 'strangermeet-network-v1';

self.addEventListener('fetch', event => {
    const requestUrl = new URL(event.request.url);
    if (event.request.method !== 'GET' || requestUrl.origin !== self.location.origin || requestUrl.pathname === '/ads.txt') return;

    event.respondWith((async () => {
        let response;
        try {
            response = await fetch(event.request);
        } catch (error) {
            const cache = await caches.open(CACHE_NAME);
            const cachedResponse = await cache.match(event.request);
            if (cachedResponse) return cachedResponse;
            throw error;
        }

        if (response.status === 200) {
            try {
                const cache = await caches.open(CACHE_NAME);
                await cache.put(event.request, response.clone());
            } catch (error) {
                console.error('Service worker cache update failed:', error);
            }
        }
        return response;
    })());
});
