const CACHE_NAME = 'jannah-toolkit-v85';

const ASSETS = [
    './',
    './index.html',
    './manifest.webmanifest',
    './en/index.html',
    './bn/index.html',
    './en/duas/index.html',
    './bn/duas/index.html',
    './en/duas/morning-evening.html',
    './en/duas/prayer.html',
    './en/duas/ramadan.html',
    './en/duas/food-home-travel.html',
    './en/duas/sleep.html',
    './en/duas/small-deeds.html',
    './bn/duas/morning-evening.html',
    './bn/duas/prayer.html',
    './bn/duas/ramadan.html',
    './bn/duas/food-home-travel.html',
    './bn/duas/sleep.html',
    './bn/duas/small-deeds.html',
    './en/quran/index.html',
    './bn/quran/index.html',
    './en/quran/surah.html',
    './bn/quran/surah.html',
    './en/prayer-times/index.html',
    './bn/prayer-times/index.html',
    './en/hadith/index.html',
    './bn/hadith/index.html',
    './en/hadith/book.html',
    './bn/hadith/book.html',
    './en/hadith/read.html',
    './bn/hadith/read.html',
    './en/azkar/index.html',
    './bn/azkar/index.html',
    './en/qibla/index.html',
    './bn/qibla/index.html',
    './en/journey/index.html',
    './bn/journey/index.html',
    './en/ibadat/index.html',
    './bn/ibadat/index.html',
    './en/ibadat/nafal.html',
    './bn/ibadat/nafal.html',
    './en/ibadat/hajj.html',
    './bn/ibadat/hajj.html',
    './en/ibadat/zakat.html',
    './bn/ibadat/zakat.html',
    './en/ibadat/sadaqah.html',
    './bn/ibadat/sadaqah.html',
    './en/hijri-calendar/index.html',
    './bn/hijri-calendar/index.html',
    './en/duas/quranic-duas.html',
    './bn/duas/quranic-duas.html',
    './en/parenting/index.html',
    './bn/parenting/index.html',
    './en/salat/index.html',
    './bn/salat/index.html',
    './en/siyam/index.html',
    './bn/siyam/index.html',
    './en/assets/css/style.css',
    './bn/assets/css/style.css',
    './en/assets/js/main.js',
    './bn/assets/js/main.js',
    './en/assets/js/ambient.js',
    './bn/assets/js/ambient.js',
    './en/assets/icons/icon-192.png',
    './en/assets/icons/icon-512.png',
    './en/assets/icons/favicon-32.png',
    './bn/assets/icons/icon-192.png',
    './bn/assets/icons/icon-512.png',
    './bn/assets/icons/favicon-32.png',
    './favicon.ico',
    'https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@600;700&family=Hind+Siliguri:wght@400;500;600;700&display=swap',
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Merriweather:ital,wght@0,400;0,700;1,400&family=Playfair+Display:wght@700&display=swap',
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,700;1,700&display=swap',
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Playfair+Display:wght@700&family=Merriweather:ital,wght@0,400;1,400&display=swap',
    'https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@600;700&family=Hind+Siliguri:wght@400;600;700&display=swap'
];

// Pre-cache all parenting chapters
const parentingChapters = [
    'chapter-01.html', 'chapter-02.html', 'chapter-03.html', 
    'chapter-04.html', 'chapter-05.html', 'chapter-06.html', 
    'chapter-07.html', 'chapter-08.html', 'toolkit.html', 
    'troubleshooting.html', 'conclusion.html', 'little-steps.html'
];

parentingChapters.forEach(ch => {
    ASSETS.push(`./en/parenting/${ch}`);
    ASSETS.push(`./bn/parenting/${ch}`);
});

// Salat modules
const salatModules = [
    'module-01.html', 'module-02.html', 'module-03.html', 
    'module-04.html', 'module-05.html', 'module-06.html', 
    'module-07.html', 'module-08.html', 'module-09.html', 'module-10.html'
];

salatModules.forEach(mod => {
    // EN salat currently has modules 01-09 only
    if (!(mod === 'module-10.html')) ASSETS.push(`./en/salat/${mod}`);
    ASSETS.push(`./bn/salat/${mod}`);
});

// Siyam modules
// EN siyam currently has modules 01-09 + quick-toolkit + tracker.
// BN siyam has modules 01-10 + quick-toolkit + tracker + template-siyam.
const siyamModules = [
    'module-01.html', 'module-02.html', 'module-03.html', 
    'module-04.html', 'module-05.html', 'module-06.html', 
    'module-07.html', 'module-08.html', 'module-09.html', 'module-10.html',
    'quick-toolkit.html', 'tracker.html'
];

siyamModules.forEach(mod => {
    if (!(mod === 'module-10.html')) ASSETS.push(`./en/siyam/${mod}`);
    ASSETS.push(`./bn/siyam/${mod}`);
});

// BN-only siyam extras
ASSETS.push('./bn/siyam/template-siyam.html');

// Install: precache all assets and surface failures instead of swallowing them.
// No install-time skipWaiting: an updated worker waits until the page asks it to activate.
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(async cache => {
            const results = await Promise.allSettled(
                ASSETS.map(async url => {
                    const response = await fetch(url, { cache: 'reload' });
                    if (!response || !(response.ok || response.type === 'opaque')) {
                        throw new Error(`HTTP ${response ? response.status : 'no response'}`);
                    }
                    await cache.put(url, response);
                })
            );
            const failures = [];
            results.forEach((result, index) => {
                if (result.status === 'rejected') {
                    const reason = result.reason && result.reason.message ? result.reason.message : String(result.reason);
                    failures.push(`${ASSETS[index]} (${reason})`);
                }
            });
            if (failures.length) {
                console.error('[SW] Precache failed for', failures.length, 'asset(s):', failures.join(' | '));
                const localFailures = failures.filter(item => !item.startsWith('http'));
                if (localFailures.length) {
                    throw new Error(`Precache failed for ${localFailures.length} local asset(s): ${localFailures.join(' | ')}`);
                }
            }
        })
    );
});

// Explicit update strategy: the page sends 'skipWaiting' only when the user clicks Refresh Now.
self.addEventListener('message', event => {
    if (event.data === 'skipWaiting' || (event.data && event.data.type === 'SKIP_WAITING')) {
        self.skipWaiting();
    }
});

// Clean up old caches and claim clients on activation.
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys
                    .filter(key => key.startsWith('jannah-toolkit-') && key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

function getOfflineFallback(requestUrl) {
    const { pathname } = new URL(requestUrl);
    if (pathname.includes('/bn/')) return './bn/index.html';
    if (pathname.includes('/en/')) return './en/index.html';
    return './index.html';
}

self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;
    const url = new URL(event.request.url);
    const isSameOrigin = url.origin === self.location.origin;
    const isFont = url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com';
    const isQuranData = url.origin === 'https://api.quran.com' || url.origin === 'https://api.alquran.cloud' || url.origin === 'https://cdn.islamic.network' || url.origin === 'https://api.aladhan.com' || url.origin === 'https://cdn.jsdelivr.net';
    // Skip unrelated cross-origin requests
    if (!isSameOrigin && !isFont && !isQuranData) return;

    // EXCLUDE version.json from cache - always Network First
    if (event.request.url.includes('version.json')) {
        event.respondWith(
            fetch(event.request).catch(async () => {
                const cached = await caches.match(event.request);
                return cached || new Response('', { status: 503, statusText: 'Offline' });
            })
        );
        return;
    }

    const isNavigation = event.request.mode === 'navigate';

    // Stale-While-Revalidate Strategy for other assets
    event.respondWith(
        caches.open(CACHE_NAME).then(cache => {
            return cache.match(event.request).then(cachedResponse => {
                const fetchedResponse = fetch(event.request).then(networkResponse => {
                    // Never let an error or opaque-invalid response overwrite a good cached entry.
                    if (networkResponse && (networkResponse.ok || networkResponse.type === 'opaque')) {
                        cache.put(event.request, networkResponse.clone());
                    }
                    return networkResponse;
                }).catch(async () => {
                    // Fallback to cache if network fails
                    if (cachedResponse) return cachedResponse;
                    if (isNavigation) {
                        const fallback = await cache.match(getOfflineFallback(event.request.url));
                        if (fallback) return fallback;
                    }
                    return new Response('Offline', { status: 503, statusText: 'Offline' });
                });

                return cachedResponse || fetchedResponse;
            });
        })
    );
});
