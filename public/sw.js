/* Keeps a copy of the game for when there's no signal, and shows "your turn" alerts. Always tries for the newest version first. */
const BOX = 'tend-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith((async () => {
    const box = await caches.open(BOX);
    try { const r = await fetch(e.request); if (r.ok) await box.put(e.request, r.clone()); return r } catch (x) { const r = await box.match(e.request, { ignoreSearch: true }) || e.request.mode === 'navigate' && await box.match('/'); if (r) return r; throw x }
  })())
});
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json() } catch { }
  /* clear the last one from this camp first: reusing its tag would swap the words without popping up again */
  const tag = d.camp || 'tend', show = async () => { for (const n of await self.registration.getNotifications().catch(() => [])) if (n.tag.startsWith(tag)) n.close(); await self.registration.showNotification(d.title || 'Something’s by the fire', { body: d.body || '', tag: `${tag}-${Date.now()}`, icon: 'icon-192.png', data: { camp: d.camp } }) };
  e.waitUntil(Promise.all([show(), self.navigator.setAppBadge ? self.navigator.setAppBadge(1).catch(() => { }) : 0]))
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const camp = e.notification.data && e.notification.data.camp;
  e.waitUntil((async () => { const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); if (all[0]) { await all[0].focus(); if (camp) all[0].postMessage({ camp }) } else await self.clients.openWindow(camp ? '/#camp=' + camp : '/') })())
});
