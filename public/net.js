/* Playing with a real friend: invites, turns, the shared fire, alerts, and moving to the Home Screen.
   f.net = { id, key, invite, with, seen, cur }. The server holds the drawings and whose turn it is; everything else stays on this phone. */

const HAIR = ['#2b2024', '#6b2f2a', '#8a5a3c', '#d9a86c', '#c9c3cf', '#8a5fc4'], SKIN = ['#f3d3b3', '#e9b48c', '#d49a6c', '#a8714c', '#7b4a33', '#54301f'], SHIRT = ['#4c6fc4', '#d9573f', '#3f8f7a', '#e0a83c', '#c85a86', '#e9e2d3'];
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
const APP = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const dayOf = ms => { const d = new Date(ms); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) };
const possess = n => n + (/s$/i.test(n) ? '’' : '’s');

/* ---------- talking to the server ---------- */
const SAY = { word: 'Letters and spaces only, two or more.', drawing: 'Draw a little something first.', used: 'That invite has already been used. Ask for a new one.', gone: 'That campsite isn’t there anymore.', busy: 'Too many at once. Try again in a while.', code: 'That code didn’t work. They last one hour.' };
const api = async (path, { key, body } = {}) => {
  let r; try { r = await fetch('/api/' + path, { method: body ? 'POST' : 'GET', headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(key ? { authorization: 'Bearer ' + key } : {}) }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(15000) }) } catch { throw { error: 'offline' } }
  const d = await r.json().catch(() => ({ error: 'server' })); if (!r.ok) throw d; return d
};
const sorry = (e, keep = '') => toast(SAY[e?.error] || (keep ? 'Couldn’t reach the campsite. ' + keep : 'Couldn’t reach the campsite. Try again.'));
/* one thing at a time, so a double tap can't send twice */
let busy = false; const once = async fn => { if (busy) return; busy = true; try { return await fn() } finally { busy = false } };

const fromCur = f => {
  const c = f.net.cur, g = f.game; if (!c) return { net: 1, n: 0, who: 'them', ph: 'pick' };
  if (c.by === 'me' && c.ph === 'pick') return g && g.net && g.ph === 'draw' && g.n === c.n ? g : { net: 1, n: c.n, who: 'me', ph: 'pick' };
  if (c.ph === 'pick') return { net: 1, n: c.n, who: 'them', ph: 'pick' };
  return { net: 1, n: c.n, who: c.by, ph: c.by === 'me' ? 'sent' : 'guess', px: c.px, word: c.word || '', blanks: c.blanks || '', hint: c.hint, tries: c.tries }
};
/* fold what the server says into this phone */
const take = (f, v, quiet) => {
  const N = f.net; if (!N || N.id !== v.id) return;
  if (v.closed) { part(f, 'This campsite is just yours now. Your drawings are still in the sketchbook.'); return }
  const sig = () => JSON.stringify([f.game, N.with, f.here, f.hi, f.hair, f.skin, f.shirt, f.talk, f.stage]), was = sig(), came = v.them && !N.with && !quiet, had = N.cur;
  if (v.them) { N.with = v.them.name; f.hair = v.them.look.hair; f.skin = v.them.look.skin; f.shirt = v.them.look.shirt; if (!v.invite) delete N.invite }
  f.here = !!v.here; f.hi = v.hi || null; f.mutual = 1; N.cur = v.cur; let n = 0, last = null;
  for (const r of v.rounds) {
    if (r.n <= N.seen) continue; const d = dayOf(r.at), first = f.done.play !== d; N.seen = r.n; n++;
    f.art.push({ id: N.id.slice(0, 6) + r.n, px: r.px, w: r.word, word: r.word, by: r.by, day: d }); if (first) { f.done.play = d; earn(roundPay()) } if (!quiet) played(f, { d: nightOf(r.at), n: r.n, by: r.by, w: r.word });
    last = { net: 1, n: r.n, who: r.by, ph: 'done', px: r.px, word: r.word, ok: r.ok, tries: r.tries, prize: first }
  }
  if (f.art.length > 60) { const hung = new Set([...f.room.it, ...f.room.inv].map(o => o.a)); f.art = f.art.filter((a, i, l) => hung.has(a.id) || i >= l.length - 60) }
  if (v.last) { const d = dayOf(v.last); if (f.talk == null || d >= f.talk) { if (f.talk == null || d > f.talk) f.hold = 0; f.talk = d } f.last = Math.max(f.last ?? 0, d); if (d === today()) f.sat = d }
  if (last && !quiet) f.game = last; else if (!(f.game && f.game.net && f.game.ph === 'done')) f.game = fromCur(f);
  if (!f.stage) { f.stage = 1; f.acts = Math.max(1, f.acts); f.lit = today() }
  const here = cur === f.id && view !== 'home'; if (n && here && !quiet) { fx('chime'); grow(f, n, '') } else if (n) { f.acts += n; while (f.stage < 4 && f.acts >= NEED[f.stage + 1]) f.stage++; deliver(f) }
  save(); if (came) toast(`${N.with} found the campsite.`);
  else if (!quiet && had && view !== 'draw' && v.cur.by === 'them' && v.cur.ph === 'guess' && !(had.n === v.cur.n && had.ph === 'guess')) { fx('chime'); toast(`${f.name} left a drawing by the fire.`) }
  if (sig() !== was || n) { if (view === 'home') drawHome(); else if (here) { if (view === 'draw') playUI(); sync() } }
};
/* the camp is no longer shared: keep everything here, as a camp of your own */
const part = (f, msg) => { f.net = null; f.here = false; f.hi = null; f.mutual = 0; if (f.game && f.game.net) f.game = null; save(); if (msg) toast(msg); if (view === 'home') drawHome(); else if (cur === f.id) { if (view === 'draw') go('camp'); else sync() } };
const pull = async (f, quiet) => { const N = f.net; if (!N) return; try { take(f, await api(`camp/${N.id}?since=${N.seen}`, { key: N.key }), quiet); N.off = 0 } catch (e) { if (f.net !== N) return; if (e.error === 'gone') part(f, 'This campsite is just yours now.'); else if (e.error === 'key') part(f, 'This campsite was opened on another phone.'); else N.off = 1 } };
const op = async (f, body) => { const N = f.net, d = await api('camp/' + N.id, { key: N.key, body: { since: N.seen, ...body } }); take(f, d.camp); return d };
const pullAll = () => S.f.filter(f => f.net).forEach(f => pull(f));

/* an open line while you're at a camp; on the home trail, a look every minute */
let line = null, lineFor = '', lineN = 0, lineT = 0;
const hangUp = () => { clearTimeout(lineT); if (line) { const w = line; line = null; lineFor = ''; w.onclose = w.onmessage = w.onopen = null; try { w.close(1000) } catch { } } };
const listen = () => {
  const f = S && F(), id = !document.hidden && view !== 'home' && f && f.net ? f.net.id : ''; if (id === lineFor && line && line.readyState < 2) return; hangUp(); if (!id) return;
  lineFor = id; let w; try { w = new WebSocket(location.origin.replace(/^http/, 'ws') + `/api/camp/${id}/live`, ['tend', f.net.key]) } catch { return } line = w;
  w.onopen = () => { lineN = 0; pull(f); if (!document.hasFocus()) w.send('away') }; w.onmessage = e => { if (e.data === 'look') pull(f) };
  w.onclose = () => { if (line !== w) return; line = null; lineFor = ''; lineT = setTimeout(listen, Math.min(60000, 2000 * 2 ** lineN++)) }
};
setInterval(() => { if (document.hidden) return; if (line && line.readyState === 1) line.send('ping') }, 25000);
setInterval(() => { if (!document.hidden && S && view === 'home') pullAll() }, 60000);
document.addEventListener('visibilitychange', () => { if (!S) return; if (document.hidden) hangUp(); else { pullAll(); listen(); navigator.clearAppBadge?.().catch(() => { }) } });
/* open but not the window you're using: an alert still helps */
for (const [ev, m] of [['blur', 'away'], ['focus', 'back']]) addEventListener(ev, () => { if (line && line.readyState === 1) line.send(m) });
addEventListener('pagehide', hangUp); addEventListener('online', () => { if (S) { pullAll(); listen() } });

/* ---------- draw and guess, on two phones ---------- */
const netUI = () => {
  const f = F(), g = G(), N = f.net, n = esc(f.name), mine = g.who === 'me', B = $('#pBoard'), U = $('#pUI'), M = $('#pMsg'), I = $('#pIn'), sub = t => $('#pSub').textContent = t, row = bigRow, wait = g.ph === 'pick' || g.ph === 'sent';
  $('#pBook').hidden = !f.art.length; $('#pMain').className = g.ph === 'pick' ? 'mid' : ''; M.className = ''; B.hidden = g.ph === 'pick'; $('#pPad').className = g.ph === 'draw' ? 'live' : ''; if (g.ph !== 'guess') { I.innerHTML = ''; I.dataset.n = '' }
  const bell = !S.alerts && !(typeof Notification === 'undefined' && !IOS) ? row('alerts', 'Tell me when it’s my turn', 'One alert when a drawing arrives. Never a reminder.') : '';
  if (g.ph === 'pick' && !mine) { sub(f.name + '’s turn to draw'); M.innerHTML = `${n} draws next<small>It’ll show up on the easel by the fire.</small>`; U.innerHTML = `<div class="rows">${bell}${f.art.length ? row('sketch', 'Look through the sketchbook', '') : ''}${row('camp', 'Back to the fire', '')}</div>` }
  else if (g.ph === 'pick') { sub('You draw, ' + f.name + ' guesses'); if (!picks.length || picks.some(p => p.m)) newPicks(); const own = $('#ownW')?.value || '', on = document.activeElement?.id === 'ownW'; M.innerHTML = `Pick something to draw for ${n}`; U.innerHTML = `<div class="rows">${picks.map((p, i) => row('pw', p.w, p.s || '', 0, `data-i="${i}"`)).join('')}${row('pshuf', 'Different ones', '')}<div id="own"><input id="ownW" data-enter="pown" autocomplete="off" autocapitalize="off" maxlength="24" aria-label="Your own word" placeholder="Or your own, an inside joke"><button data-a="pown">Draw it</button></div></div>`; $('#ownW').value = own; if (on) $('#ownW').focus() }
  else if (g.ph === 'draw') { sub('You’re drawing. No rush.'); M.innerHTML = `<small>Draw</small>${esc(g.word)}`; U.innerHTML = inkTools() }
  else if (g.ph === 'sent') { sub(N.with ? 'On the easel for ' + f.name : 'Waiting by the fire'); const t = g.tries || []; M.innerHTML = N.with ? `${esc(g.word)}<small>${t.length ? `So far: ${t.slice(-4).map(q => '“' + esc(q) + '”').join(', ')}` : `${n} guesses whenever they like.`}</small>` : `${esc(g.word)}<small>${n} will see it when they open your invite.</small>`; U.innerHTML = `<div class="rows">${N.with ? '' : row('invite', 'Send ' + n + ' the invite', 'Your drawing is waiting for them', 1)}${bell}${row('camp', 'Back to the fire', '')}</div>` }
  else if (g.ph === 'guess') {
    const t = g.tries || [], cnt = g.blanks.replace(/ /g, '').length; sub(t.length ? 'Not that. Keep looking.' : f.name + ' drew this for you'); M.innerHTML = `<div class="blanks" role="img" aria-label="${cnt} letters">${[...g.blanks].map(c => c === ' ' ? '<i></i>' : `<b>${c === '_' ? '' : esc(c)}</b>`).join('')}</div>`;
    if (I.dataset.n !== '' + g.n || !$('#gu')) { I.innerHTML = `<div class="tried"></div><div class="gs"><input id="gu" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="24" enterkeyhint="go" aria-label="Your guess" placeholder="Your guess"><button class="go" data-a="pguess">Guess</button></div>`; I.dataset.n = g.n }
    I.firstChild.innerHTML = t.slice(-6).map(q => `<span>${esc(q)}</span>`).join(''); U.innerHTML = `<div class="two" style="margin:0"><button data-a="phint">Give me a letter</button><button data-a="pshow">Just show me</button></div>`
  } else {
    sub(g.ok ? 'Got it' : 'Now you know'); M.innerHTML = `<small>${g.ok ? (mine ? n : 'You') + ' guessed it' : 'It was'}</small>${esc(g.word)}${g.tries && g.tries.length ? `<small>after ${g.tries.slice(-3).map(q => '“' + esc(q) + '”').join(' and ')}</small>` : ''}${g.prize ? `<small>${gain(roundPay())}. The fire takes it.</small>` : ''}`;
    U.innerHTML = `<div class="rows">${N.cur && N.cur.by === 'me' && N.cur.ph === 'pick' ? row('pnext', 'Your turn to draw', '', 1) : row('pnext', N.cur && N.cur.ph === 'guess' ? 'See the next drawing' : 'Next', N.cur && N.cur.ph === 'guess' ? '' : n + ' draws', 1)}${row('phang', f.stage > 2 ? 'Hang it in the cabin' : 'Keep it in the sketchbook', f.stage > 2 ? 'Framed, wherever you like' : 'You can hang it once there’s a cabin')}</div>`
  }
  board()
};
const netSend = () => once(async () => { const f = F(), g = f.game, b = $('[data-a=psend]'); if (b) b.disabled = true; try { await op(f, { op: 'draw', n: g.n, word: g.word, px: g.px }); undoPx = []; fx('paper') } catch (e) { sorry(e, 'Your drawing is safe. Try again.') } if (cur === f.id && view === 'draw') playUI() });
const netGuess = () => once(async () => { const f = F(), i = $('#gu'), t = i.value.trim(); if (!t) { i.focus(); return } try { const d = await op(f, { op: 'guess', n: f.game.n, t }); if (d.miss) { fx('paper', 1); const q = $('#gu'); if (q) q.value = '' } } catch (e) { sorry(e) } });
const netOp = k => once(async () => { const f = F(); try { await op(f, { op: k, n: f.game.n }); fx('click') } catch (e) { sorry(e) } });
const netNext = still => { const f = F(); f.game = null; f.game = fromCur(f); picks = []; undoPx = []; save(); if (!still) playUI(); pull(f) };
const warm = f => { op(f, { op: 'warm' }).catch(() => { }) };
const leave = f => { const N = f.net; f.net = null; hangUp(); api('camp/' + N.id, { key: N.key, body: { op: 'leave' } }).catch(() => { }) };

/* ---------- who you are ---------- */
let me = null, then = null;
const looks = () => { const p = (k, L, l) => `<small id="l_${k}">${l}</small><div class="dots" role="radiogroup" aria-labelledby="l_${k}">${L.map((c, i) => `<button role="radio" data-a="look" data-k="${k}" data-c="${c}" aria-checked="${me.look[k] === c}" aria-label="${l} ${i + 1}" style="background:${c}"></button>`).join('')}</div>`; return `<div class="looks"><canvas id="lk" width="11" height="19" role="img" aria-label="How you look"></canvas><div>${p('hair', HAIR, 'Hair')}${p('skin', SKIN, 'Skin')}${p('shirt', SHIRT, 'Shirt')}</div></div>` };
const drawMe = () => { const c = $('#lk')?.getContext('2d'); if (!c) return; c.clearRect(0, 0, 11, 19); R(c, 1, 16, 9, 2, '#0000003a'); person(c, 2, 2, me.look.hair, me.look.skin, me.look.shirt) };
const startMe = () => me = S.me ? { name: S.me.name, look: { ...S.me.look } } : me || { name: '', look: { ...LOOK } };
const nameBox = (go = '') => `<label><span>Your first name</span><input id="mn"${go ? ` data-enter="${go}"` : ''} autocomplete="given-name" maxlength="24"></label>`;
const keepMe = () => { const n = ($('#mn')?.value ?? me.name).replace(/\s+/g, ' ').trim(); if (!n) { $('#mn')?.focus(); toast('Your friend will want to know who you are.'); return false } const was = JSON.stringify(S.me); S.me = { name: n, look: { ...me.look } }; save(); if (was !== JSON.stringify(S.me)) for (const f of S.f) if (f.net) op(f, { op: 'me', ...S.me }).catch(() => { }); return true };
const hello = () => { startMe(); then = 'add'; sheet(`<h2 id="dT">Welcome to Tend</h2><p>A campsite for you and each friend. Take turns drawing by the fire, and it stays lit.</p>${looks()}${nameBox('meok')}<div class="two"><button data-a="paste">I have a code</button><button class="go" data-a="meok">Light a fire</button></div>`); $('#mn').value = me.name; drawMe() };

/* ---------- invites ---------- */
const inviteURL = f => `${location.origin}/#join=${f.net.id}.${f.net.invite}`;
const share = async (f, copy) => {
  const url = inviteURL(f), text = f.game && f.game.ph === 'sent' ? 'I left you a drawing by the fire. Can you guess it?' : 'I lit a campfire for us. Come sit?';
  if (!copy && navigator.share) { try { await navigator.share({ text, url }); shut(); return } catch (e) { if (e.name === 'AbortError') return } }
  try { await navigator.clipboard.writeText(url); toast('Link copied. Send it to ' + f.name + '.') } catch { $('#lnk').hidden = false }
};
const inviteSheet = f => {
  const n = esc(f.name), w = f.net.with; sheet(`<h2 id="dT">${w ? 'A new link for ' + n : 'Invite ' + n}</h2><p>${w ? `For a new phone, or if they can’t get back in. Once they open it, their old way in stops working.` : 'A link just for them. It works once, and it opens in their browser with nothing to install.'}</p><div class="codebox" id="lnk" hidden style="font:500 15px/1.4 Nunito,sans-serif;overflow-wrap:anywhere">${esc(inviteURL(f))}</div><div class="rows"><button class="go" data-a="send"><span>Send the link</span></button><button data-a="copylink"><span>Copy the link</span></button>${!w && f.game && f.game.who === 'me' && f.game.ph !== 'sent' ? `<button data-a="first"><span>Draw something first<small>So there’s a surprise waiting</small></span></button>` : ''}</div><div class="two"><button data-a="shut" style="grid-column:1/-1">Not now</button></div>`)
};
const openShared = async f => { const d = await api('camps', { body: { me: S.me } }); f.net = { id: d.camp.id, key: d.key, invite: d.invite, with: '', seen: 0, cur: d.camp.cur }; f.game = null; take(f, d.camp); if (S.alerts) subAll() };
const whoNet = f => f.net ? `<div class="rows" style="margin-bottom:8px"><button data-a="invite"><span>${f.net.with ? 'Send them a new link' : 'Send the invite'}<small>${f.net.with ? 'New phone, or they can’t get in' : 'They haven’t opened it yet'}</small></span></button></div><p class="fine" style="margin:0 0 14px">${esc(f.name)} sees the drawings, the fire, and when you’re here. How often you talk, your memories, sky and cabin stay on this phone.</p>` : `<div class="rows" style="margin-bottom:8px"><button data-a="invite"><span>Invite them to this campsite<small>Draw and guess on your own phones</small></span></button></div>`;
let asked = null;
/* camps their invite could belong to: ones kept alone, and ones they were invited to but never opened */
const alone = () => S.f.filter(f => !f.net || !f.net.with);
const sameName = (a, b) => { const [p, q] = [a, b].map(s => s.toLowerCase().trim()); return p === q || p.split(/\s+/)[0] === q.split(/\s+/)[0] };
const holdBox = name => { const L = alone(); if (!L.length) return ''; const m = L.find(f => sameName(f.name, name)); return `<label><span>Already keeping a camp for them?</span><select id="hold"><option value="">No, start a new one</option>${L.map(f => `<option value="${f.id}"${f === m ? ' selected' : ''}>Yes, use ${esc(possess(f.name))} camp</option>`).join('')}</select></label><p class="fine" style="margin:-6px 0 14px">A camp you already have keeps its memories, sky, cabin and drawings.</p>` };
/* sit down with them at a camp this phone already had */
const settle = f => { cur = f.id; const g = f.game; if (g && g.px && g.ph === 'sent' && g.who === 'me') f.art.push({ id: 'a' + S.n++, px: g.px, w: label(g), word: g.word || '', by: 'me', day: today() }); if (f.net) leave(f); f.game = null };
const joinSheet = async (id, secret) => {
  if (S.f.some(f => f.net && f.net.id === id)) { toast('You’re already at this campsite.'); A.open({ dataset: { id: S.f.find(f => f.net && f.net.id === id).id } }); return }
  let d; try { d = await api(`camp/${id}/peek`, { body: { invite: secret } }) } catch (e) { sorry(e); if (!S.me) hello(); return }
  asked = { id, secret, ...d }; startMe(); if (!me.name && d.you) me.name = d.you; const n = esc(d.name);
  sheet(`<h2 id="dT">${n} lit a fire for you two</h2><p>${d.waiting ? 'There’s a drawing waiting for you to guess.' : 'Pull up a seat. You take turns drawing, and the fire stays lit.'}</p>${S.me ? '' : looks() + nameBox('sit')}${holdBox(d.name)}<div class="rows"><button class="go" data-a="sit"><span>${d.waiting ? 'See the drawing' : 'Sit by the fire'}</span></button></div>${IOS && !APP ? '<p class="fine">Already have Tend on your Home Screen? <button data-a="keeplink" style="background:none;clip-path:none;padding:0;min-height:0;font:inherit;text-decoration:underline">Copy this invite</button>, open Tend there, and paste it under the + spot.</p>' : ''}`); if (!S.me) { $('#mn').value = me.name; drawMe() }
};

/* ---------- alerts ---------- */
let vapid = null; const getKey = async () => vapid = vapid || (await api('key')).key;
const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), b64 = b => { let s = ''; b = new Uint8Array(b); for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') };
const subAll = async () => { const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (!s) return false; const j = s.toJSON(); let ok = 0, all = 0; for (const f of S.f) if (f.net) { all++; try { await op(f, { op: 'sub', sub: { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth } }); ok++ } catch { } } return ok === all };
const alertsOn = async () => {
  if (IOS && !APP) { A.homescreen(); return } if (!('serviceWorker' in navigator && 'PushManager' in window)) { toast('This browser can’t show alerts.'); return }
  if (await Notification.requestPermission() !== 'granted') { toast('Alerts are off for Tend in your phone’s settings.'); return }
  try { const r = await navigator.serviceWorker.ready, k = await getKey(); if (!await r.pushManager.getSubscription()) await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(k) }); S.alerts = 1; save(); toast(await subAll() ? 'You’ll get one alert when it’s your turn.' : 'Alerts are on. Some camps couldn’t be reached, so open Tend again later.') } catch { toast('This browser wouldn’t turn alerts on. Private windows can’t get them.') }
};
const tryAlert = async () => {
  const f = S.f.find(f => f.net); if (!f) { toast('Invite a friend first, then try it.'); return }
  try { await subAll(); const r = (await op(f, { op: 'try' })).said, good = r.some(q => q.status >= 200 && q.status < 300); toast(good ? 'Sent. If nothing pops up, check Focus and your notification settings.' : r.length ? `The alert service said no (${r[0].status} ${r[0].why}).` : 'This browser isn’t signed up for alerts. Turn them off and on again.') } catch (e) { sorry(e) }
};
const alertsOff = async () => { S.alerts = 0; save(); try { const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (s) { for (const f of S.f) if (f.net) op(f, { op: 'unsub', endpoint: s.endpoint }).catch(() => { }); await s.unsubscribe() } } catch { } toast('No more alerts.') };

/* ---------- Home Screen, or another phone ----------
   On an iPhone the Home Screen copy starts empty, so everything travels in a sealed box. The code opens it; the server only ever holds the closed box, for an hour. */
const AB = 'abcdefghjkmnpqrtuvwxy346789', sha = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))), tidyCode = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const boxKey = async c => crypto.subtle.importKey('raw', await sha('tend-key:' + c), 'AES-GCM', false, ['encrypt', 'decrypt']);
const pack = async () => { let c = ''; while (c.length < 12) for (const x of crypto.getRandomValues(new Uint8Array(12))) if (x < 243 && c.length < 12) c += AB[x % 27]; const iv = crypto.getRandomValues(new Uint8Array(12)), z = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await boxKey(c), new TextEncoder().encode(JSON.stringify(S)))), b = new Uint8Array(12 + z.length); b.set(iv); b.set(z, 12); await api('move', { body: { id: b64(await sha('tend-id:' + c)), box: b64(b) } }); return c };
const unpack = async raw => { const c = tidyCode(raw), d = await api('move/' + b64(await sha('tend-id:' + c))), b = bytes(d.box), s = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, await boxKey(c), b.subarray(12)))); if (s.v !== 1 || !Array.isArray(s.f)) throw { error: 'code' }; hangUp(); s.alerts = 0; S = upgrade(s); S.snd = false; cur = null; save(); shut(); go('home'); pullAll(); toast('Everything’s here.') };
const showCode = c => c.match(/.{4}/g).join('-').toUpperCase();
let prompt0 = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt0 = e });
const homeSheet = async other => {
  if (!other && prompt0) { const p = prompt0; prompt0 = null; p.prompt(); return }
  if (!other && !IOS) { sheet(`<h2 id="dT">Put Tend on your Home Screen</h2><p>Open your browser’s menu and choose Install or Add to Home Screen. It opens full screen after that.</p><div class="two"><button class="go" data-a="shut" style="grid-column:1/-1">Done</button></div>`); return }
  sheet('<h2 id="dT">One moment</h2><p>Packing up your camps.</p>'); let c; try { c = await pack() } catch (e) { shut(); sorry(e); return }
  if (!other) history.replaceState(null, '', '#move=' + c);
  sheet(other ? `<h2 id="dT">Move to another phone</h2><ol class="steps"><li><span>On the other phone, open <b>${esc(location.host)}</b></span></li><li><span>Tap “I have a code” and type this in:</span></li></ol><div class="codebox">${showCode(c)}</div><p class="fine">It carries everything: camps, memories, skies and cabins. The code lasts an hour.</p><div class="two"><button class="go" data-a="shut" style="grid-column:1/-1">Done</button></div>`
    : `<h2 id="dT">Put Tend on your Home Screen</h2><p>It opens full screen, it can tell you when it’s your turn, and Safari won’t clear your cabin after a quiet week.</p><ol class="steps"><li><span>Tap Safari’s Share button. If you don’t see it, look behind the ••• button.</span></li><li><span>Choose Add to Home Screen, then Add.</span></li><li><span>Open Tend from its new icon. If it looks empty, tap “I have a code” and type this in:</span></li></ol><div class="codebox">${showCode(c)}</div><p class="fine">The code lasts an hour. From then on, use the icon.</p><div class="two"><button class="go" data-a="shut" style="grid-column:1/-1">Done</button></div>`)
};
D.addEventListener('close', () => { if (TO.parentNode === D) document.body.append(TO); if (location.hash.startsWith('#move=')) history.replaceState(null, '', location.pathname) });

const settings = () => { startMe(); const on = S.alerts; getKey().catch(() => { });
  sheet(`<h2 id="dT">Settings</h2><p>You, as your friends see you.</p>${looks()}${nameBox()}<div class="rows">${APP ? '' : '<button class="go" data-a="homescreen"><span>Put Tend on your Home Screen<small style="color:#5b2f14">Full screen, with alerts, and it won’t get cleared</small></span></button>'}<button data-a="${on ? 'alertsoff' : 'alerts'}"><span>Tell me when it’s my turn: ${on ? 'on' : 'off'}<small>One alert when something arrives. Never a reminder.</small></span></button>${on ? '<button data-a="tryalert"><span>Send me a test alert</span></button>' : ''}<button data-a="snd"><span>Fire sound: ${S.snd ? 'on' : 'off'}</span></button><button data-a="moving"><span>Move to another phone</span></button><button data-a="paste"><span>I have an invite or a code</span></button></div><label style="margin-top:14px"><span>Season</span><select id="sea">${[['', 'Follow the calendar'], ['winter', 'Winter'], ['spring', 'Spring'], ['summer', 'Summer'], ['fall', 'Fall']].map(([v, l]) => `<option value="${v}"${v === S.season ? ' selected' : ''}>${l}</option>`).join('')}</select></label><div class="rows"><button data-a="lab" aria-pressed="${!!S.lab}"><span>Try new ideas: ${S.lab ? 'on' : 'off'}<small>A visitor the night after you play, one-tap hellos, seasonal words, a drawing board with bigger squares, and no pay for tending alone</small></span></button>${S.lab ? '<button data-a="dawn"><span>Skip to morning<small>For testing. Brings the visitor now.</small></span></button>' : ''}</div><div class="two"><button class="go" data-a="meok" style="grid-column:1/-1">Done</button></div><p class="fine">Shared with a friend: your name and look, the drawings, the fire, and when you’re at their camp. Only on this phone: memories, skies, cabins, and how often you like to talk.</p>`); $('#mn').value = me.name; drawMe(); then = null };

const NET = {
  look(b) { me.look[b.dataset.k] = b.dataset.c; b.parentNode.querySelectorAll('button').forEach(q => q.setAttribute('aria-checked', q === b)); drawMe() },
  meok() { if (!keepMe()) return; const t = then; then = null; shut(); if (view === 'home') drawHome(); else sync(); if (t) A[t]() },
  settings, homescreen() { homeSheet() }, moving() { homeSheet(1) }, alerts() { alertsOn().then(() => { if (D.open && S.alerts && document.querySelector('dialog [data-a=alerts]')) settings() }) }, tryalert() { tryAlert() }, alertsoff() { alertsOff(); settings() },
  snd() { S.snd = !S.snd; S.snd ? sound() : hush(); settings() },
  add() { if (!S.me) { hello(); return } sheet(`<h2 id="dT">Light a new fire</h2><p>Someone you’d like to keep close.</p><label><span>Their name</span><input id="nm" data-enter="make" autocomplete="off" maxlength="24"></label><label><span>How often you two usually talk</span><select id="nc">${CAD.map(([v, l]) => `<option value="${v}"${v === 30 ? ' selected' : ''}>${l}</option>`).join('')}</select></label><p class="fine" style="margin:-6px 0 14px">Only you see this. It sets how slowly the fire burns down.</p><div class="rows"><button class="go" data-a="make"><span>Invite them to play<small style="color:#5b2f14">Draw and guess, each on your own phone</small></span></button><button data-a="makesolo"><span>Keep it just for me<small>You can invite them later</small></span></button><button data-a="paste"><span>I have an invite or a code</span></button></div>`) },
  makesolo() { const n = $('#nm').value.trim(); if (!n) { $('#nm').focus(); return } const f = newCamp(n, +$('#nc').value); S.f.push(f); save(); shut(); cur = f.id; go('camp') },
  make() { return once(async () => { const n = $('#nm').value.trim(); if (!n) { $('#nm').focus(); return } const f = newCamp(n, +$('#nc').value); try { await openShared(f) } catch (e) { sorry(e); return } S.f.push(f); save(); shut(); cur = f.id; panI = S.f.length - 1; go('camp'); inviteSheet(f) }) },
  invite() { return once(async () => { const f = F(); if (!S.me) { hello(); then = 'invite'; return } try { if (!f.net) { await openShared(f); listen() } else if (!f.net.invite) { const d = await op(f, { op: 'invite' }); f.net.invite = d.invite; save() } } catch (e) { sorry(e); return } sync(); inviteSheet(f) }) },
  send() { share(F()) }, copylink() { share(F(), 1) }, first() { shut(); A.play() }, keeplink() { navigator.clipboard.writeText(`${location.origin}/#join=${asked.id}.${asked.secret}`).then(() => toast('Copied. Paste it in Tend.'), () => toast('Couldn’t copy. Open the link again from your messages.')) },
  sit() { return once(async () => { if (!S.me && !keepMe()) return; const { id, secret, name, waiting } = asked, had = alone().find(f => f.id === $('#hold')?.value); let d; try { d = await api(`camp/${id}/join`, { body: { invite: secret, me: S.me } }) } catch (e) { sorry(e); return } const f = had || newCamp(name, 30); if (had) settle(f); else S.f.push(f); f.net = { id, key: d.key, with: name, seen: 0, cur: d.camp.cur }; take(f, d.camp, 1); save(); shut(); if (S.alerts) subAll(); cur = f.id; panI = S.f.indexOf(f); back = 0; mode = 'look'; go('camp'); if (waiting) A.play() }) },
  pown() { const w = $('#ownW').value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); if (!/^[a-z][a-z ]{1,23}$/.test(w) || plain(w).length < 2) { toast(SAY.word); $('#ownW').focus(); return } $('#ownW').blur(); PLAY.pw({ w }) },
  paste() { sheet(`<h2 id="dT">Invite or code</h2><p>Paste a friend’s invite link, or type the code from your other phone.</p><label><span>Link or code</span><input id="pc" data-enter="open1" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><div class="two"><button data-a="${S.me ? 'shut' : 'welcome'}">Back</button><button class="go" data-a="open1">Open</button></div>`) }, welcome() { hello() },
  open1(b) { return once(async () => { const v = $('#pc').value.trim(), j = v.match(/#join=([a-z2-9]{16})\.([a-z2-9]{20})/); if (j) { shut(); await joinSheet(j[1], j[2]); return } if (tidyCode(v).length !== 12) { toast('That doesn’t look like a link or a code.'); return } if (S.f.length && !(b && b.dataset && b.dataset.sure)) { const q = $('[data-a=open1]'); q.dataset.sure = 1; q.textContent = 'Replace this phone'; toast(`This replaces the ${S.f.length === 1 ? 'camp' : S.f.length + ' camps'} on this phone.`); return } try { await unpack(v) } catch (e) { sorry(e?.error ? e : { error: 'code' }) } }) }
};
