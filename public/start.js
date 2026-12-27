/* Waking up: load what this phone remembers, then follow whatever link opened it. */
wire();
if (IOS) $('#mani').href = 'ios.webmanifest';  // no start address, so the Home Screen copy opens with the code still in its link
const follow = async () => {
  const h = location.hash, j = h.match(/^#join=([a-z2-9]{16})\.([a-z2-9]{20})$/), m = h.match(/^#move=([a-z0-9]{12})$/), c = h.match(/^#camp=([a-z2-9]{16})$/); if (!h) return false; history.replaceState(null, '', location.pathname);
  if (j) { await joinSheet(j[1], j[2]); return true }
  if (m && !S.f.length) { try { await unpack(m[1]); return true } catch { return false } }
  const f = c && S.f.find(f => f.net && f.net.id === c[1]); if (f) { shut(); A.open({ dataset: { id: f.id } }); if (f.game && f.game.ph !== 'pick') A.play(); return true }
  return false
};
/* this phone forgot, but the cookie didn't */
const wayBack = async () => {
  if (S.f.length) return false; let keys; try { keys = (await api('me')).keys } catch { return false }
  for (const { id, key } of keys) try { const v = await api(`camp/${id}?since=0`, { key }); if (v.closed) continue; const f = newCamp(v.them ? v.them.name : 'Your friend', 30); f.net = { id, key, with: v.them ? v.them.name : '', seen: 0, cur: v.cur }; S.f.push(f); if (!S.me && v.me) S.me = v.me; take(f, v, 1) } catch { }
  if (!S.f.length) return false; save(); drawHome(); toast(S.f.length === 1 ? 'Found your way back to the fire.' : `Found your way back to ${S.f.length} camps.`); return true
};
(async () => {
  let s = null; try { s = JSON.parse(localStorage.getItem(KEY)) } catch { }
  S = s && s.v === 1 && Array.isArray(s.f) ? upgrade(s) : seed(); S.snd = false; for (const f of S.f) f.here = false; go('home'); requestAnimationFrame(frame);
  addEventListener('hashchange', follow); navigator.storage?.persist?.().catch(() => { }); navigator.clearAppBadge?.().catch(() => { });
  if ('serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js').catch(() => { }); navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.camp) { location.hash = '#camp=' + e.data.camp } }) }
  const back = await wayBack(), led = await follow(); if (!led && !S.me) hello(); if (!back) pullAll();
  if (S.alerts && 'serviceWorker' in navigator) { if (Notification.permission === 'granted') subAll().then(ok => { if (ok === false) navigator.serviceWorker.ready.then(r => r.pushManager.getSubscription()).then(q => { if (!q) { S.alerts = 0; save() } }) }); else { S.alerts = 0; save() } }
})();
