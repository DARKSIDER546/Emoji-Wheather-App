const CACHE_NAME = 'emoji-weather-v2';

const urlsToCache = [
    '/',
    'index.html',
    'style.css',
    'script.js',
    'images/icon-192.png',
    'images/icon-512.png'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
        .then(cache => {
            console.log('Opened cache and added files');
            return cache.addAll(urlsToCache);
        })
    );
    self.skipWaiting();
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
        .then(response => {

            if (response) {
                return response;
            }
            return fetch(event.request);
        })
    );
});
self.addEventListener('push', event => {
    const options = {
        body: event.data ? event.data.text() : 'Weather update available',
        icon: '/images/icon-192.png',
        badge: '/images/icon-192.png',
        vibrate: [200, 100, 200],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 1
        },
        actions: [
            {
                action: 'explore',
                title: 'View Weather',
                icon: '/images/checkmark.png'
            },
            {
                action: 'close',
                title: 'Close notification',
                icon: '/images/xmark.png'
            }
        ]
    };
    
    event.waitUntil(
        self.registration.showNotification('Weather Alert', options)
    );
});

self.addEventListener('notificationclick', event => {
    event.notification.close();
    
    if (event.action === 'explore') {
        event.waitUntil(
            clients.openWindow('/?fullscreen=true')
        );
    }
});

print("Step-by-step guide created successfully!")
print("Length:", len(guide_content), "characters")