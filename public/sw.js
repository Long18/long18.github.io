// Clears legacy PWA caches and unregisters after v4 cutover; delete once old installs expire.
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
      .then(() => self.registration.unregister())
      .then(() =>
        clients.matchAll({ type: 'window' }).then((clientList) =>
          Promise.all(clientList.map((client) => client.navigate(client.url))),
        ),
      ),
  );
});