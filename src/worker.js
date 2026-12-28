/* Tend's server. Each friendship is one Camp: a small private store that wakes up when someone plays and sleeps the rest of the time.
   What lives here: two first names and looks, the drawings, whose turn it is, and when the fire was last fed.
   What never comes here: memories, the sky, the cabin, and how often anyone wants to talk. Those stay on each phone. */
import { DurableObject } from 'cloudflare:workers';
import { matches, letters, mask, cleanWord } from './words.js';
import { goodSub, newKeys, sign, send, b64 } from './push.js';

const DAY = 864e5, AB = 'abcdefghjkmnpqrstuvwxyz23456789';
const code = n => { let s = ''; while (s.length < n) for (const x of crypto.getRandomValues(new Uint8Array(n))) if (x < 248 && s.length < n) s += AB[x % 31]; return s };
const hash = async s => b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const other = s => s === 'a' ? 'b' : 'a';
const cleanName = s => String(s ?? '').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24).trim();
const cleanLook = l => { const o = {}; for (const [k, d] of [['hair', '#4a2c22'], ['skin', '#d49a6c'], ['shirt', '#5b86c9']]) o[k] = /^#[0-9a-f]{6}$/.test(l?.[k]) ? l[k] : d; return o };
const HELLOS = { marsh: 'a marshmallow', cocoa: 'a mug of cocoa', fly: 'a firefly', wrap: 'a warm blanket' };
const no = (status, error) => ({ status, body: { error } }), yes = body => ({ status: 200, body });

export class Camp extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.c = undefined;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  /* look before touching: a made-up address must not create a camp */
  load() {
    if (this.c === undefined) this.c = this.sql.exec("SELECT 1 FROM sqlite_master WHERE name = 'camp'").toArray().length ? JSON.parse(this.sql.exec('SELECT v FROM camp WHERE id = 1').toArray()[0]?.v ?? 'null') : null;
    return this.c;
  }
  save() { this.sql.exec('INSERT INTO camp (id, v) VALUES (1, ?) ON CONFLICT (id) DO UPDATE SET v = excluded.v', JSON.stringify(this.c)) }

  async make(id, origin, me) {
    const key = code(26), invite = code(20), [h, i] = await Promise.all([hash(key), hash(invite)]);
    if (this.load()) return no(409, 'busy');
    this.sql.exec('CREATE TABLE camp (id INTEGER PRIMARY KEY, v TEXT NOT NULL)');
    this.sql.exec('CREATE TABLE round (n INTEGER PRIMARY KEY, who TEXT, word TEXT, px TEXT, ok INTEGER, tries TEXT, at INTEGER)');
    this.c = { id, origin, made: Date.now(), last: null, seats: { a: { name: cleanName(me?.name) || 'A friend', look: cleanLook(me?.look), h, subs: [] }, b: null }, invite: { h: i, seat: 'b' }, cur: { n: 1, by: 'a', ph: 'pick' } };
    this.save();
    return yes({ key, invite, camp: this.view('a', 0) });
  }
  async peek(invite) {
    const h = await hash(String(invite ?? '')), c = this.load();
    if (!c || c.closed) return no(410, 'gone');
    if (c.invite?.h !== h) return no(403, 'used');
    const host = c.seats[other(c.invite.seat)], was = c.seats[c.invite.seat];
    return yes({ name: host.name, look: host.look, waiting: c.cur.ph === 'guess' && c.cur.by !== c.invite.seat, you: was?.name || '' });
  }
  async join(invite, me) {
    const key = code(26), [h, i] = await Promise.all([hash(key), hash(String(invite ?? ''))]), c = this.load();
    if (!c || c.closed) return no(410, 'gone');
    if (c.invite?.h !== i) return no(403, 'used');
    const s = c.invite.seat, back = !!c.seats[s];
    for (const w of this.ctx.getWebSockets(s)) w.close(4001, 'moved');
    c.seats[s] = { name: cleanName(me?.name) || c.seats[s]?.name || 'A friend', look: cleanLook(me?.look), h, subs: [] }; c.invite = null; this.save();
    this.tell(other(s)); if (!back) this.alert(other(s), { title: `${c.seats[s].name} is at your campsite`, body: 'Come say hello by the fire.' });
    return yes({ key, camp: this.view(s, 0) });
  }

  seat(h) { const c = this.load(); return !c ? null : c.seats.a?.h === h ? 'a' : c.seats.b?.h === h ? 'b' : null }
  /* here: the camp is open on their screen. looking: and it's the window they're using. */
  open(s) { const now = Date.now(); return this.ctx.getWebSockets(s).filter(w => w.readyState === 1 && now - Math.max(w.deserializeAttachment()?.t || 0, +(this.ctx.getWebSocketAutoResponseTimestamp(w) || 0)) < 7e4) }
  live(s) { return this.open(s).length > 0 }
  looking(s) { return this.open(s).some(w => !w.deserializeAttachment()?.away) }
  view(s, since) {
    const c = this.c, o = other(s); if (c.closed) return { id: c.id, closed: true };
    const g = c.cur, mine = g.by === s;
    const rounds = this.sql.exec('SELECT * FROM (SELECT * FROM round WHERE n > ? ORDER BY n DESC LIMIT 60) ORDER BY n', since).toArray().map(r => ({ n: r.n, by: r.who === s ? 'me' : 'them', word: r.word, px: r.px, ok: !!r.ok, tries: JSON.parse(r.tries), at: r.at }));
    return {
      id: c.id, last: c.last, here: this.live(o), me: { name: c.seats[s].name, look: c.seats[s].look }, alerts: c.seats[s].subs.length, invite: !!c.invite, hi: c.hi?.[s] || null, them: c.seats[o] && { name: c.seats[o].name, look: c.seats[o].look }, rounds,
      cur: { n: g.n, by: mine ? 'me' : 'them', ph: g.ph, ...(g.ph === 'guess' ? { px: g.px, hint: g.hint, tries: g.tries, ...(mine ? { word: g.word } : { blanks: mask(g.word, g.hint) }) } : {}) }
    };
  }
  async look(key, since) {
    const h = await hash(key), s = this.seat(h); if (!s) return this.load() ? no(401, 'key') : no(410, 'gone');
    return yes(this.view(s, Math.max(0, +since || 0)));
  }

  async act(key, d, origin) {
    const h = await hash(key), fresh = d.op === 'invite' ? code(20) : '', fh = fresh && await hash(fresh), s = this.seat(h);
    if (!s) return this.load() ? no(401, 'key') : no(410, 'gone');
    const c = this.c, o = other(s), me = c.seats[s], g = c.cur, since = Math.max(0, +d.since || 0), now = Date.now(), done = extra => yes({ ...extra, camp: this.view(s, since) });
    if (c.closed) return done();
    if (origin && c.origin !== origin) c.origin = origin;
    const turn = 'n' in d && d.n !== g.n;                                       // a tap from an old screen: just send back how things stand
    if (turn) return done({ stale: true });
    switch (d.op) {
      case 'draw': {
        const word = cleanWord(d.word); if (!word) return no(400, 'word');
        if (!/^(?:[0-9a-d]{144}|[0-9a-d]{256})$/.test(d.px) || d.px.replace(/0/g, '').length < 5) return no(400, 'drawing');
        if (g.by !== s || g.ph !== 'pick') return done({ stale: true });
        c.cur = { n: g.n, by: s, ph: 'guess', word, px: d.px, hint: 0, tries: [] }; this.save(); this.tell(o);
        this.alert(o, { title: `${me.name} left a drawing by the fire`, body: 'Can you guess it?' }); return done();
      }
      case 'guess': {
        const t = String(d.t ?? '').replace(/[\p{C}]/gu, '').trim().slice(0, 24); if (!t) return no(400, 'guess');
        if (g.by === s || g.ph !== 'guess') return done({ stale: true });
        if (matches(t, g.word)) return this.finish(s, true, done);
        if (g.tries.length < 40) g.tries.push(t); this.save(); this.tell(o); return done({ miss: true });
      }
      case 'hint': case 'show':
        if (g.by === s || g.ph !== 'guess') return done({ stale: true });
        if (d.op === 'hint' && ++g.hint < letters(g.word)) { this.save(); this.tell(o); return done() }
        return this.finish(s, false, done);
      case 'warm': c.last = now; this.save(); this.tell(o); return done();        // "we talked": feeds the fire on both phones
      case 'hello': {                                                            // a one-tap hello: the newest one waits, three a day at most, and nobody is told if it was seen
        const what = Object.hasOwn(HELLOS, d.k) ? HELLOS[d.k] : null; if (!what) return no(400, 'hello');
        const n = c.hiN?.[s] && now - c.hiN[s].t < 20 * 36e5 ? c.hiN[s] : { t: now, n: 0 }; if (n.n >= 3) return done({ plenty: true });
        c.hiN = { ...c.hiN, [s]: { t: n.t, n: n.n + 1 } }; c.hi = { ...c.hi, [o]: { k: d.k, at: now } }; this.save(); this.tell(o); this.alert(o, { title: `${me.name} left you ${what}`, body: 'It’s by the fire. Nothing to do.' }); return done();
      }
      case 'took': if (c.hi?.[s]) { delete c.hi[s]; this.save() } return done();
      case 'me': me.name = cleanName(d.name) || me.name; me.look = cleanLook(d.look); this.save(); this.tell(o); return done();
      case 'sub': if (!goodSub(d.sub)) return no(400, 'sub'); me.subs = [...me.subs.filter(q => q.endpoint !== d.sub.endpoint), { endpoint: d.sub.endpoint, p256dh: d.sub.p256dh, auth: d.sub.auth }].slice(-4); this.save(); return done();
      case 'unsub': me.subs = me.subs.filter(q => q.endpoint !== d.endpoint); this.save(); return done();
      case 'try': if (now - (this.tried || 0) < 4000) return no(429, 'busy'); this.tried = now; return done({ said: await this.ring(s, { title: 'Alerts are working', body: 'This is how it looks when it’s your turn.' }) });
      case 'invite': c.invite = { h: fh, seat: o }; this.save(); return done({ invite: fresh });
      case 'leave':                                                              // drawings go now; the empty shell stays a while so the other phone finds out
        this.sql.exec('DELETE FROM round'); this.c = { id: c.id, closed: now, seats: { a: c.seats.a && { h: c.seats.a.h }, b: c.seats.b && { h: c.seats.b.h } } }; this.save();
        this.tell(o); await this.ctx.storage.setAlarm(now + 90 * DAY); return yes({ camp: { id: c.id, closed: true } });
    }
    return no(400, 'op');
  }
  finish(s, ok, done) {
    const c = this.c, g = c.cur, now = Date.now();
    this.sql.exec('INSERT INTO round (n, who, word, px, ok, tries, at) VALUES (?, ?, ?, ?, ?, ?, ?)', g.n, g.by, g.word, g.px, ok ? 1 : 0, JSON.stringify(g.tries.slice(-6)), now);
    c.last = now; c.cur = { n: g.n + 1, by: s, ph: 'pick' }; this.save(); this.tell(g.by);
    this.alert(g.by, { title: ok ? `${c.seats[s].name} guessed your drawing` : `${c.seats[s].name} looked at your drawing`, body: 'They draw next.' });
    return done();
  }

  tell(s) { for (const w of this.ctx.getWebSockets(s)) try { w.send('look') } catch { } }
  /* one alert when something arrives, none if they are looking right at it, and never a reminder */
  alert(s, note) { if (this.c.seats[s]?.subs?.length && !this.looking(s)) this.ctx.waitUntil(this.ring(s, note).catch(e => console.log('alert', String(e)))) }
  async ring(s, note) {
    const { id, origin, seats } = this.c, full = { ...note, camp: id, topic: id }, hub = this.env.HUB.getByName('hub'), gone = [];
    const said = await Promise.all(seats[s].subs.map(async q => { const r = await send(q, await hub.auth(new URL(q.endpoint).origin, origin), full); if (r.status === 404 || r.status === 410) gone.push(q.endpoint); return r }));
    const now = this.c?.seats?.[s]; if (gone.length && now?.subs) { now.subs = now.subs.filter(q => !gone.includes(q.endpoint)); this.save() }
    return said;
  }

  /* an open line while someone is looking at the camp, so the other phone updates by itself */
  async fetch(req) {
    const s = this.seat(await hash((req.headers.get('sec-websocket-protocol') || '').split(',')[1]?.trim() || '')); if (!s || this.c.closed) return new Response(null, { status: 401 });
    const [mine, theirs] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(theirs, [s]); theirs.serializeAttachment({ t: Date.now() }); this.tell(other(s));
    return new Response(null, { status: 101, webSocket: mine, headers: { 'sec-websocket-protocol': 'tend' } });
  }
  webSocketMessage(w, m) { if (m === 'away' || m === 'back') w.serializeAttachment({ t: Date.now(), away: m === 'away' }) }
  webSocketClose(w, c) { try { w.close(c === 1005 || c === 1006 ? 1000 : c) } catch { } this.left(w) }
  webSocketError(w) { this.left(w) }
  left(w) { const c = this.load(), s = this.ctx.getTags(w)[0]; if (c && !c.closed && s) this.tell(other(s)) }
  async alarm() { if (this.load()?.closed) { await this.ctx.storage.deleteAll(); this.c = null } }
}

/* One shared desk for everything that isn't a friendship: the alert signing key, moving to a new phone, and a limit on how fast camps are made. */
export class Hub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.made = new Map(); this.sent = new Map();
    this.sql.exec('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)'); this.sql.exec('CREATE TABLE IF NOT EXISTS moving (id TEXT PRIMARY KEY, box TEXT, till INTEGER)');
  }
  keys() { return this.k ??= (async () => { const r = this.sql.exec("SELECT v FROM meta WHERE k = 'push'").toArray()[0]; if (r) return JSON.parse(r.v); const k = await newKeys(); this.sql.exec("INSERT OR IGNORE INTO meta (k, v) VALUES ('push', ?)", JSON.stringify(k)); return k })() }
  async pub() { return (await this.keys()).pub }
  async auth(aud, sub) {
    const now = Date.now() / 1000 | 0, had = this.sent.get(aud + sub); if (had && had.exp - now > 3600) return had.v;
    const exp = now + 12 * 3600, v = await sign(await this.keys(), aud, sub, exp); this.sent.set(aud + sub, { v, exp }); return v;
  }
  gate(ip, most) { const h = Date.now() / 36e5 | 0; if (this.hour !== h) { this.hour = h; this.made.clear() } const n = (this.made.get(ip) || 0) + 1, all = (this.made.get('*') || 0) + 1; if (n > most || all > 300) return false; this.made.set(ip, n); this.made.set('*', all); return true }
  async put(id, box) { const now = Date.now(); this.sql.exec('DELETE FROM moving WHERE till < ?', now); this.sql.exec('INSERT OR REPLACE INTO moving (id, box, till) VALUES (?, ?, ?)', id, box, now + 36e5); await this.ctx.storage.setAlarm(now + 37e5) }
  take(id) { return this.sql.exec('SELECT box FROM moving WHERE id = ? AND till > ?', id, Date.now()).toArray()[0]?.box ?? null }
  alarm() { this.sql.exec('DELETE FROM moving WHERE till < ?', Date.now()) }
}

/* ---------- the front door ---------- */
const reply = ({ status, body }, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers } });
const ID = /^[a-z2-9]{16}$/;
/* Safari forgets what a page saved if you don't visit for a week. This cookie doesn't get forgotten, so a friend who goes quiet can still get back in. */
const jar = req => ((req.headers.get('cookie') || '').match(/(?:^|; )tend=([a-z0-9.~]*)/)?.[1] || '').split('~').filter(q => /^[a-z2-9]{16}\.[a-z2-9]{26}$/.test(q));
const bake = (list, secure) => ({ 'set-cookie': `tend=${list.slice(-20).join('~')}; Path=/api; Max-Age=34560000; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}` });

export default {
  async fetch(req, env) {
    const u = new URL(req.url), [api, what, id, sub] = u.pathname.split('/').filter(Boolean), post = req.method === 'POST', secure = u.protocol === 'https:';
    if (api !== 'api') return env.ASSETS.fetch(req);
    const from = req.headers.get('origin'); if (from && new URL(from).host !== u.host) return reply(no(403, 'origin'));
    if (!post && req.method !== 'GET') return reply(no(405, 'method'));
    try {
      let d = {}; if (post) { const most = what === 'move' ? 18e5 : 8e3; if (+req.headers.get('content-length') > most) return reply(no(413, 'big')); const t = await req.text(); if (t.length > most) return reply(no(413, 'big')); try { d = JSON.parse(t) } catch { d = null } if (!d || typeof d !== 'object' || Array.isArray(d)) return reply(no(400, 'json')) }
      const hub = () => env.HUB.getByName('hub'), ip = req.headers.get('cf-connecting-ip') || 'here', key = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
      if (what === 'key') return reply(yes({ key: await hub().pub() }));
      if (what === 'me') return reply(yes({ keys: jar(req).map(q => { const [id, key] = q.split('.'); return { id, key } }) }));
      if (what === 'move' && post) { if (!/^[\w-]{43}$/.test(d.id) || typeof d.box !== 'string') return reply(no(400, 'move')); if (!await hub().gate('m' + ip, 20)) return reply(no(429, 'busy')); await hub().put(d.id, d.box); return reply(yes({ ok: true })) }
      if (what === 'move') { const box = /^[\w-]{43}$/.test(id || '') && await hub().take(id); return reply(box ? yes({ box }) : no(404, 'code')) }
      if (what === 'camps' && post) {
        if (!await hub().gate(ip, 12)) return reply(no(429, 'busy'));
        const fresh = code(16), r = await env.CAMP.getByName(fresh).make(fresh, u.origin, d.me);
        return reply(r, r.status === 200 ? bake([...jar(req), `${fresh}.${r.body.key}`], secure) : {});
      }
      if (what === 'camp' && ID.test(id || '')) {
        const camp = env.CAMP.getByName(id);
        if (sub === 'live' && req.headers.get('upgrade') === 'websocket') return camp.fetch(req);
        if (sub === 'peek' && post) return reply(await camp.peek(d.invite));
        if (sub === 'join' && post) { const r = await camp.join(d.invite, d.me); return reply(r, r.status === 200 ? bake([...jar(req).filter(q => !q.startsWith(id)), `${id}.${r.body.key}`], secure) : {}) }
        if (!sub && post) { const r = await camp.act(key, d, u.origin); return reply(r, d.op === 'leave' && r.status === 200 ? bake(jar(req).filter(q => !q.startsWith(id)), secure) : {}) }
        if (!sub) return reply(await camp.look(key, u.searchParams.get('since')));
      }
      return reply(no(404, 'path'));
    } catch (e) { console.log('error', u.pathname, String(e?.stack || e)); return reply(no(500, 'server')) }
  }
};
