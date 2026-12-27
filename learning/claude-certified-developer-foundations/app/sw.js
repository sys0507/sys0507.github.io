'use strict';
// Serves the signed-in owner's downloaded study pages. They are never published on the site itself.
const STUDY = 'learning-ccdv-f-study', SHELL = 'learning-ccdv-f-shell';
const base = new URL('./', self.location).pathname;
self.addEventListener('install', e => e.waitUntil(
  caches.open(SHELL).then(c => c.addAll(['./', 'app.js', 'config.js', 'supabase.js', 'sync.js', 'app.css', 'mark.svg'].map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(base)) return;
  if (url.pathname.startsWith(base + 'study/')) e.respondWith(study(url, e.request));
  else e.respondWith(shell(e.request));
});
async function study(url, request) {
  const hit = await (await caches.open(STUDY)).match(url.origin + url.pathname);
  if (hit) return hit;
  return request.mode === 'navigate' ? Response.redirect(base, 302) : new Response('Not found', { status: 404 });
}
async function shell(request) {
  const cache = await caches.open(SHELL);
  try {
    const fresh = await fetch(request);
    if (fresh.ok && !fresh.redirected) await cache.put(request.url.split(/[?#]/)[0], fresh.clone());
    return fresh;
  } catch (err) {
    const hit = await cache.match(request.url.split(/[?#]/)[0]);
    if (hit) return hit;
    throw err;
  }
}
