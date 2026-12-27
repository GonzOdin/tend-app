/* "Your turn" alerts. Standard web push: VAPID (RFC 8292) signs who is sending, aes128gcm (RFC 8291) seals the text so only that phone can read it. */
const enc = new TextEncoder();
export const b64 = b => { let s = ''; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') };
export const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const join = (...parts) => { const n = parts.reduce((t, p) => t + p.length, 0), out = new Uint8Array(n); let i = 0; for (const p of parts) { out.set(p, i); i += p.length } return out };

/* Only the real push services, so nobody can point the server at an address of their choosing. */
const HOSTS = [/(^|\.)push\.apple\.com$/, /^fcm\.googleapis\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)notify\.windows\.com$/];
export const goodSub = s => {
  try {
    const u = new URL(s.endpoint);
    return u.protocol === 'https:' && !u.port && !u.username && HOSTS.some(h => h.test(u.hostname)) && s.endpoint.length < 1024 && unb64(s.p256dh).length === 65 && unb64(s.auth).length === 16;
  } catch { return false }
};

export const newKeys = async () => {
  const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  return { pub: b64(await crypto.subtle.exportKey('raw', k.publicKey)), jwk: await crypto.subtle.exportKey('jwk', k.privateKey) };
};
export const sign = async (keys, aud, sub, exp) => {
  const key = await crypto.subtle.importKey('jwk', keys.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const body = b64(enc.encode('{"typ":"JWT","alg":"ES256"}')) + '.' + b64(enc.encode(JSON.stringify({ aud, exp, sub })));
  return `vapid t=${body}.${b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(body)))}, k=${keys.pub}`;
};
const hkdf = async (salt, ikm, info, len) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), len * 8));
export const seal = async (sub, text) => {
  const theirs = unb64(sub.p256dh), salt = crypto.getRandomValues(new Uint8Array(16)), curve = { name: 'ECDH', namedCurve: 'P-256' };
  const mine = await crypto.subtle.generateKey(curve, true, ['deriveBits']), pub = new Uint8Array(await crypto.subtle.exportKey('raw', mine.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', theirs, curve, false, []) }, mine.privateKey, 256));
  const ikm = await hkdf(unb64(sub.auth), shared, join(enc.encode('WebPush: info\0'), theirs, pub), 32);
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const box = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, join(enc.encode(text), new Uint8Array([2]))));
  return join(salt, new Uint8Array([0, 0, 16, 0, pub.length]), pub, box);
};
/* Says what the push service answered: 201 is on its way, 404 or 410 means that phone is gone. */
export const send = async (sub, auth, note) => {
  try {
    const r = await fetch(sub.endpoint, { method: 'POST', headers: { authorization: auth, ttl: '259200', urgency: 'high', topic: note.topic, 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream' }, body: await seal(sub, JSON.stringify(note)) });
    const why = r.ok ? '' : (await r.text()).slice(0, 120);
    console.log({ push: r.status, why, to: new URL(sub.endpoint).hostname });
    return { status: r.status, why };
  } catch (e) { console.log({ push: 0, why: String(e) }); return { status: 0, why: 'unreachable' } }
};
