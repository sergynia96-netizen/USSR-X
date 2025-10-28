/**
 * Service Worker для USSR X PWA
 * Обеспечивает offline функционал, кэширование и push уведомления
 */

const CACHE_VERSION = 'ussrx-v1.0.0';
const CACHE_STATIC = 'ussrx-static-v1';
const CACHE_DYNAMIC = 'ussrx-dynamic-v1';

// Файлы для кэширования при установке
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png'
];

// Install event - кэшировать статические файлы
self.addEventListener('install', (event) => {
  console.log('[SW] Installing Service Worker...', CACHE_VERSION);
  
  event.waitUntil(
    caches.open(CACHE_STATIC).then((cache) => {
      console.log('[SW] Caching static assets');
      return cache.addAll(STATIC_ASSETS.map(url => new Request(url, { cache: 'reload' })));
    }).catch(err => {
      console.error('[SW] Cache error:', err);
    })
  );
  
  // Активировать новый SW немедленно
  self.skipWaiting();
});

// Activate event - очистить старые кэши
self.addEventListener('activate', (event) => {
  console.log('[SW] Service Worker activated');
  
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_STATIC && key !== CACHE_DYNAMIC)
          .map((key) => {
            console.log('[SW] Removing old cache:', key);
            return caches.delete(key);
          })
      );
    })
  );
  
  // Захватить контроль немедленно
  return self.clients.claim();
});

// Fetch event - Network First с fallback на Cache
self.addEventListener('fetch', (event) => {
  const { request } = event;
  
  // Пропустить non-GET запросы
  if (request.method !== 'GET') {
    return;
  }
  
  // Пропустить chrome extensions и external URLs
  if (!request.url.startsWith(self.location.origin)) {
    return;
  }
  
  event.respondWith(
    fetch(request)
      .then((response) => {
        // Проверить что ответ валидный
        if (!response || response.status !== 200 || response.type === 'error') {
          return response;
        }
        
        // Клонировать ответ для кэша
        const responseClone = response.clone();
        
        // Кэшировать только успешные GET запросы
        caches.open(CACHE_DYNAMIC).then((cache) => {
          cache.put(request, responseClone);
        });
        
        return response;
      })
      .catch(() => {
        // Network failed, попробовать кэш
        return caches.match(request).then((cachedResponse) => {
          if (cachedResponse) {
            console.log('[SW] Serving from cache:', request.url);
            return cachedResponse;
          }
          
          // Вернуть offline страницу для навигации
          if (request.mode === 'navigate') {
            return caches.match('/').then(response => {
              return response || new Response(
                '<html><body><h1>☭ СССР X</h1><p>Offline mode. Нет подключения к сети.</p></body></html>',
                { headers: { 'Content-Type': 'text/html' } }
              );
            });
          }
          
          // Для других ресурсов вернуть пустой ответ
          return new Response('', { status: 404 });
        });
      })
  );
});

// Background Sync - синхронизация постов
self.addEventListener('sync', (event) => {
  console.log('[SW] Background sync:', event.tag);
  
  if (event.tag === 'sync-posts') {
    event.waitUntil(syncPendingPosts());
  }
});

async function syncPendingPosts() {
  try {
    // Получить pending посты из IndexedDB
    const db = await openIndexedDB();
    const pendingPosts = await db.getAll('pending-posts');
    
    console.log('[SW] Syncing pending posts:', pendingPosts.length);
    
    for (const post of pendingPosts) {
      try {
        const response = await fetch('/api/posts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(post)
        });
        
        if (response.ok) {
          await db.delete('pending-posts', post.id);
          console.log('[SW] Post synced:', post.id);
        }
      } catch (error) {
        console.error('[SW] Failed to sync post:', error);
      }
    }
  } catch (error) {
    console.error('[SW] Sync error:', error);
  }
}

// Push Notifications
self.addEventListener('push', (event) => {
  console.log('[SW] Push notification received');
  
  let data = { title: 'СССР X', body: 'Новое уведомление' };
  
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data.body = event.data.text();
    }
  }
  
  const options = {
    body: data.body,
    icon: '/icon-192.png',
    badge: '/icon-96.png',
    vibrate: [200, 100, 200],
    data: {
      url: data.url || '/',
      timestamp: Date.now()
    },
    actions: [
      {
        action: 'open',
        title: 'Открыть',
        icon: '/icon-72.png'
      },
      {
        action: 'close',
        title: 'Закрыть'
      }
    ],
    tag: data.tag || 'default',
    renotify: true,
    requireInteraction: false
  };
  
  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Notification Click
self.addEventListener('notificationclick', (event) => {
  console.log('[SW] Notification click:', event.action);
  
  event.notification.close();
  
  if (event.action === 'close') {
    return;
  }
  
  const urlToOpen = event.notification.data?.url || '/';
  
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // Если есть открытое окно - фокус на него
        for (const client of clientList) {
          if (client.url === urlToOpen && 'focus' in client) {
            return client.focus();
          }
        }
        
        // Иначе открыть новое окно
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      })
  );
});

// Message event - коммуникация с клиентом
self.addEventListener('message', (event) => {
  console.log('[SW] Message received:', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'CLEAR_CACHE') {
    event.waitUntil(
      caches.keys().then((keys) => {
        return Promise.all(keys.map((key) => caches.delete(key)));
      })
    );
  }
});

// Helper: Open IndexedDB
function openIndexedDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('ussrx-db', 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      if (!db.objectStoreNames.contains('pending-posts')) {
        db.createObjectStore('pending-posts', { keyPath: 'id' });
      }
    };
  });
}

console.log('[SW] Service Worker loaded');
