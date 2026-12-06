'use strict';

const CACHE_NAME = 'alone-pairing-shell-v4';
const APP_SHELL = ['/pair', '/pairing.css', '/pairing.js?v=3', '/manifest.webmanifest', '/alone-md-logo.png', '/menu.jpg'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then((response) => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put('/pair', copy));
      return response;
    }).catch(() => caches.match('/pair')));
    return;
  }
  event.respondWith(caches.match(request).then((cached) => cached || fetch(request)));
});
