const CACHE_NAME = 'civisense-v1';
const urlsToCache = ['/', '/static/js/bundle.js', '/static/css/main.css'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache)));
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request);
    })
  );
});

// Background sync for offline reports
self.addEventListener('sync', event => {
  if (event.tag === 'background-sync') {
    event.waitUntil(syncOfflineReports());
  }
});

async function syncOfflineReports() {
  const db = await openDB();
  const tx = db.transaction(['reports'], 'readonly');
  const reports = await tx.objectStore('reports').getAll();
  
  for (const report of reports) {
    try {
      await fetch('/api/reports', {
        method: 'POST',
        body: JSON.stringify(report),
        headers: { 'Content-Type': 'application/json' }
      });
      // Remove from offline storage after successful sync
      const deleteTx = db.transaction(['reports'], 'readwrite');
      await deleteTx.objectStore('reports').delete(report.id);
    } catch (err) {
      console.log('Sync failed for report:', report.id);
    }
  }
}

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('CiviSenseDB', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore('reports', { keyPath: 'id' });
    };
  });
}