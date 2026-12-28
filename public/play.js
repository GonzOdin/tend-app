/* Draw and guess: one of you draws, the other guesses, then you switch.
   No timer, no score, no streak. Every finished drawing can hang in the cabin.
   Uses helpers from index.html once running. A drawing is a square string of palette characters: 16 x 16, or 12 x 12 with the new ideas on (whoever draws sets it for that round). The first ones made were 24 x 24 and still load. */

const blank = n => '0'.repeat(n * n), boardN = () => S.lab ? 12 : 16, side = px => Math.round(Math.sqrt(px.length)), INKS = '0123456789abcd';
const PALC = ['#fff4dc', '#2b2024', '#8b8c9c', '#8a5a3c', '#d9a86c', '#d9573f', '#ff9b3d', '#ffd35c', '#6fb07a', '#3f7d56', '#7fb8e8', '#33559f', '#8a5fc4', '#f3a6c0'];
const PALN = ['Eraser', 'Black', 'Grey', 'Brown', 'Tan', 'Red', 'Orange', 'Yellow', 'Light green', 'Dark green', 'Sky blue', 'Blue', 'Purple', 'Pink'];
const WORDS = 'campfire,guitar,pizza,snail,umbrella,moon,lighthouse,sock,whale,turntable,coffee,ghost,kite,rainbow,robot,sandwich,snowman,teapot,turtle,volcano,owl,pineapple,train,headphones,disco ball,dog,goat,canoe,backpack,octopus,sunflower,bridge,ladder,key,jellyfish,taco,candle,telescope,spider,piano,frog,anchor,skateboard,cloud,cheese,rocket,glasses'.split(',');

const paintPx = (c, px, x0 = 0, y0 = 0, size) => { const n = side(px), m = size || n; for (let y = 0; y < m; y++)for (let x = 0; x < m; x++) { c.fillStyle = PALC[INKS.indexOf(px[(y * n / m | 0) * n + (x * n / m | 0)])] || PALC[0]; c.fillRect(x0 + x, y0 + y, 1, 1) } };
const pxURL = px => { const [v, c] = mk(side(px), side(px)); paintPx(c, px); return v.toDataURL() };
const artOf = id => { for (const f of S.f) { const a = (f.art || []).find(q => q.id === id); if (a) return a } return null };
/* the drawing as a framed thing for the wall */
const artItem = N => ({
  n: 'Drawing', g: '', k: 'wall', w: N + 2, d: 1, h: N + 2, mat: 'wood', raw: 1, pic: 1, c: [[W3, 0], [INK, 0], [WW, 0], ['#8e3b3a', 0], ['#3f7d6c', 0]],
  b: (m, s, id) => { let px = (artOf(id) || {}).px || ''; if (px.length !== N * N) px = '0'.repeat(N * N); const r = [[0, 0, 0, N + 2, 1, N + 2, m], [1, 1, 1, N, 0, N, PALC[0]]]; for (let y = 0; y < N; y++)for (let x = 0; x < N;) { const k = px[y * N + x]; let n = 1; while (x + n < N && px[y * N + x + n] === k) n++; if (k !== '0') r.push([1 + x, 1, N - y, n, 0, 1, PALC[INKS.indexOf(k)]]); x += n } return r }
});
IT.art = artItem(24); IT.art16 = artItem(16); IT.art12 = artItem(12);
const artKind = px => ({ 12: 'art12', 16: 'art16' })[side(px)] || 'art';

/* the easel by the fire */
const easel = (c, x, y, f) => {
  const g = f.game || {}, px = g.px && g.ph !== 'pick' ? g.px : null; x = Math.round(x); y = Math.round(y);
  R(c, x - 9, y, 19, 2, '#0000002e'); R(c, x - 7, y - 16, 1, 17, '#8a5a3c'); R(c, x + 7, y - 16, 1, 17, '#8a5a3c'); R(c, x, y - 25, 1, 24, '#6b432f');
  R(c, x - 9, y - 23, 18, 18, '#cf9463'); R(c, x - 8, y - 22, 16, 16, PALC[0]); if (px) { const n = Math.min(16, side(px)), o = 16 - n >> 1; paintPx(c, px, x - 8 + o, y - 22 + o, n) } R(c, x - 10, y - 5, 20, 2, '#a5703f'); R(c, x - 5, y - 6, 2, 1, '#d9573f'); R(c, x - 1, y - 6, 2, 1, '#5b86ff')
};
const easelAt = (w, h) => { const g = geo(w, h); return [w / 2 + Math.min(47, w * .39), g.hz + (h - g.hz) * .66] };

/* ---------- the game ---------- */
let ink = '1', brush = 1, fillOn = false, undoPx = [], picks = [], guessed = [], opts = [];
const G = () => { const f = F(); f.art = f.art || []; return f.game = f.game || { who: 'me', ph: 'pick' } };
const themName = () => F().name, drawer = g => g.who === 'me' ? 'You' : themName();
const plain = s => s.toLowerCase().replace(/^(a|an|the|some)\s+/, '').replace(/[^a-z]/g, '').replace(/s$/, '');
const near = (a, b) => { const m = [...Array(a.length + 1)].map((_, i) => [i]); for (let j = 1; j <= b.length; j++)m[0][j] = j; for (let i = 1; i <= a.length; i++)for (let j = 1; j <= b.length; j++)m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return m[a.length][b.length] };
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]] } return a };
const shareable = f => f.stars.filter(s => !s.quiet && s.ty !== 'sec' && s.ty !== 'unr');
const newPicks = () => { const f = F(), used = new Set((f.art || []).map(a => a.word)), W = mix(WORDS.filter(w => !used.has(w))), M = shareable(f); picks = M.length > 2 ? [{ w: W[0] }, { w: W[1] }, { m: mix(M)[0].id }] : W.slice(0, 3).map(w => ({ w })); if (S.lab) picks[1] = seasonal(used) };
const memText = id => { const f = F(), s = f.stars.find(q => q.id === id); return s ? say(s, f.name) : 'a memory' };
const label = g => g.m ? memText(g.m) : g.word;
const blanks = g => { const ch = [...g.word], ls = ch.map((c, i) => i).filter(i => ch[i] !== ' '), o = [...ls.filter((_, i) => i % 3 === 0), ...ls.filter((_, i) => i % 3 === 1), ...ls.filter((_, i) => i % 3 === 2)].slice(0, g.hint || 0); return ch.map((c, i) => c === ' ' ? '<i></i>' : `<b>${o.includes(i) ? c : ''}</b>`).join('') };

/* two ways to play: with a friend on their own phone (net.js), or passing this one back and forth */
const playUI = () => F().net ? netUI() : soloUI();
const bigRow = (a, t, s, go, x = '') => `<button${go ? ' class="go"' : ''} data-a="${a}" ${x}><span>${t}${s ? `<small${go ? ' style="color:#5b2f14"' : ''}>${s}</small>` : ''}</span></button>`;
const inkTools = () => `<div class="inks" role="radiogroup" aria-label="Color">${PALC.map((c, i) => `<button role="radio" data-a="pink" data-k="${INKS[i]}" aria-checked="${INKS[i] === ink}" aria-label="${PALN[i]}" style="background:${c}">${i ? '' : '<u></u>'}</button>`).join('')}</div><div class="ptools"><button data-a="psize" aria-label="Brush size ${brush}"><s style="width:${brush * 6}px;height:${brush * 6}px"></s></button><button data-a="pfill" aria-pressed="${fillOn}">Fill</button><button data-a="pundo"${undoPx.length ? '' : ' disabled'}>Undo</button><button data-a="pclear">Clear</button><button class="go" data-a="psend">Done</button></div>`;
const soloUI = () => {
  const g = G(), f = F(), n = esc(f.name), mine = g.who === 'me', actor = g.pass ? n : 'you', B = $('#pBoard'), U = $('#pUI'), M = $('#pMsg'), I = $('#pIn'), sub = t => $('#pSub').textContent = t;
  $('#pBook').hidden = !f.art.length; $('#pMain').className = g.ph === 'pick' || g.ph === 'sent' && !mine ? 'mid' : ''; M.className = g.m && (g.ph === 'draw' || g.ph === 'done') ? 'long' : ''; if (g.ph !== 'guess' || g.m) I.innerHTML = ''; B.hidden = g.ph === 'pick' || g.ph === 'sent' && !mine; $('#pPad').className = g.ph === 'draw' ? 'live' : '';
  const row = bigRow;
  if (g.ph === 'pick' && !mine && !g.pass) { sub(f.name + '’s turn to draw'); M.innerHTML = ''; U.innerHTML = `<div class="rows">${row('phand', 'Hand ' + n + ' your phone', 'Play in the same room, taking turns', 1)}</div>` }
  else if (g.ph === 'pick') { sub(g.pass ? f.name + ' draws' : 'You draw, ' + f.name + ' guesses'); if (!picks.length) newPicks(); M.innerHTML = g.pass ? `${n}, pick one. Don’t say it out loud.` : `Pick something to draw for ${n}`; U.innerHTML = `<div class="rows">${picks.map((p, i) => row('pw', p.m ? esc(memText(p.m)) : p.w, p.m ? 'One only you two would know' : p.s || '', 0, `data-i="${i}"`)).join('')}${row('pshuf', 'Different ones', '')}</div>` }
  else if (g.ph === 'draw') { sub((g.pass ? f.name + ' is' : 'You’re') + ' drawing. No rush.'); M.innerHTML = `<small>${g.pass ? n + ', draw' : 'Draw'}</small>${esc(label(g))}`; U.innerHTML = inkTools() }
  else if (g.ph === 'sent' && mine) { sub('Waiting on ' + f.name); M.innerHTML = `Show ${n} next time you’re together.`; U.innerHTML = `<div class="rows">${row('phand', 'Hand ' + n + ' your phone', 'They can guess right now', 1)}</div>` }
  else if (g.ph === 'sent') { sub('Your turn to guess'); M.innerHTML = 'Hand the phone back.'; U.innerHTML = `<div class="rows">${row('pback', 'I’m ready to guess', 'No peeking until now', 1)}</div>` }
  else if (g.ph === 'guess') {
    sub(guessed.length ? 'Not that. Keep looking.' : g.pass ? f.name + ' guesses' : f.name + ' drew this for you'); if (g.m) { if (!opts.length || !opts.includes(g.m)) opts = mix([g.m, ...mix(shareable(f).map(s => s.id).filter(i => i !== g.m)).slice(0, 3)]) }
    M.innerHTML = g.m ? 'Which memory is this?' : `<div class="blanks" role="img" aria-label="${g.word.replace(/ /g, '').length} letters">${blanks(g)}</div>`;
    U.innerHTML = g.m ? `<div class="rows">${opts.map(i => row('popt', esc(memText(i)), '', 0, `data-id="${i}"${guessed.includes(i) ? ' disabled' : ''}`)).join('')}</div>` : ''; if (!g.m) { I.innerHTML = `<div class="tried">${guessed.map(t => `<span>${esc(t)}</span>`).join('')}</div><div class="gs"><input id="gu" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="24" aria-label="Your guess" placeholder="${g.pass ? n + '’s guess' : 'Your guess'}"><button class="go" data-a="pguess">Guess</button></div>`; U.innerHTML = `<div class="two" style="margin:0"><button data-a="phint">Give me a letter</button><button data-a="pshow">Just show me</button></div>` }
  } else {
    const won = g.ok, him = mine ? n : 'You'; sub(won ? 'Got it' : 'Now you know'); M.innerHTML = `<small>${won ? him + ' guessed it' : 'It was'}</small>${esc(label(g))}${g.tries && g.tries.length ? `<small>after ${g.tries.map(t => '“' + esc(t) + '”').join(' and ')}</small>` : ''}${g.prize ? `<small>${gain(roundPay())}</small>` : ''}`;
    U.innerHTML = `<div class="rows">${row('pnext', mine ? 'Switch: ' + n + ' draws' : 'Switch: you draw', '', 1)}${row('phang', f.stage > 2 ? 'Hang it in the cabin' : 'Keep it in the sketchbook', f.stage > 2 ? 'Framed, wherever you like' : 'You can hang it once there’s a cabin')}</div>`
  }
  board()
};
const board = () => { const px = G().px || blank(boardN()), v = $('#cvDraw'), n = side(px); if (v.width !== n) v.width = v.height = n; $('#pPad').style.setProperty('--n', n); paintPx(v.getContext('2d'), px) };
const finish = ok => { const f = F(), g = G(); g.ph = 'done'; g.ok = ok; g.art = 'a' + S.n++; f.art.push({ id: g.art, px: g.px, w: label(g), word: g.word || '', by: g.who, day: today() }); if (f.art.length > 40) { const hung = new Set([...f.room.it, ...f.room.inv].map(o => o.a)), i = f.art.findIndex(a => !hung.has(a.id)); if (i >= 0) f.art.splice(i, 1) } const first = f.done.play !== today(); f.done.play = today(); f.talk = f.last = f.sat = today(); f.hold = 0; played(f, { d: nightOf(Date.now()), n: f.art.length, by: g.who, w: label(g) }); if (first) earn(roundPay()); g.prize = first; fx('chime'); grow(f, first ? 1 : 0, ''); playUI() };
const wrong = t => { guessed.push(t); fx('paper', 1); playUI() };
const setTurn = (who, pass) => { F().game = { who, ph: 'pick', pass }; picks = []; guessed = []; opts = []; undoPx = []; save(); playUI() };

const PLAY = {
  play() { const f = F(); G(); if (f.net) { picks = []; undoPx = []; go('draw'); playUI(); pull(f); return } guessed = []; opts = []; undoPx = []; go('draw'); playUI() },
  pw(b) { const p = b.dataset ? picks[+b.dataset.i] : b, g = G(); g.word = p.w || ''; g.m = p.m || null; g.px = blank(boardN()); g.ph = 'draw'; picks = []; undoPx = []; save(); playUI() },
  pshuf() { newPicks(); playUI() },
  pink(b) { ink = b.dataset.k; playUI() }, psize() { brush = brush % 3 + 1; playUI() }, pfill() { fillOn = !fillOn; playUI() },
  pundo() { const u = undoPx.pop(); if (u) { G().px = u; save(); playUI() } }, pclear() { const g = G(); undoPx.push(g.px); g.px = blank(side(g.px)); save(); playUI() },
  psend() { const g = G(); if ([...g.px].filter(c => c !== '0').length < 5) { toast('Draw a little something first.'); return } if (F().net) { netSend(); return } g.ph = 'sent'; guessed = []; opts = []; save(); fx('paper'); playUI() },
  phand() { const g = G(); g.pass = 1; if (g.ph === 'sent') { g.ph = 'guess'; g.hint = 0 } guessed = []; opts = []; picks = []; save(); playUI() },
  pback() { const g = G(); g.pass = 0; g.ph = 'guess'; g.hint = 0; guessed = []; opts = []; save(); playUI() },
  pguess() { if (F().net) { netGuess(); return } const g = G(), v = $('#gu').value.trim(); if (!v) { $('#gu').focus(); return } const a = plain(v), b = plain(g.word); if (a === b || b.length > 4 && near(a, b) < 2) finish(true); else { wrong(v); $('#gu').focus() } },
  popt(b) { const g = G(), id = b.dataset.id; if (id === g.m) finish(true); else wrong(id) },
  phint() { if (F().net) { netOp('hint'); return } const g = G(), n = g.word.replace(/ /g, '').length; g.hint = Math.min(n, (g.hint || 0) + 1); fx('click'); save(); if (g.hint >= n) finish(false); else playUI() },
  pshow() { F().net ? netOp('show') : finish(false) },
  pnext() { if (F().net) { netNext(); return } const g = G(); setTurn(g.who === 'me' ? 'them' : 'me', g.pass ? 1 : 0) },
  phang() { const g = G(), f = F(); if (f.stage > 2) hangArt(g.art); else if (f.net) { toast('Kept in your sketchbook.'); netNext() } else { toast('Kept in your sketchbook.'); setTurn(g.who === 'me' ? 'them' : 'me', g.pass ? 1 : 0) } },
  hang(b) { shut(); hangArt(b.dataset.id) },
  sketch() { const f = F(), hung = new Set([...f.room.it, ...f.room.inv].map(o => o.a)); sheet(`<h2 id="dT">Sketchbook</h2><p>Everything you and ${esc(f.name)} have drawn.</p><div class="cards book">${[...f.art].reverse().map(a => `<button class="card" data-a="hang" data-id="${a.id}"${f.stage < 3 || hung.has(a.id) ? ' disabled' : ''}><img alt="" src="${pxURL(a.px)}"><span>${esc(a.w)}</span><small>${a.by === 'me' ? 'You' : esc(f.name)}, ${ym(a.day)}${hung.has(a.id) ? '<br>In the cabin' : f.stage > 2 ? '<br>Tap to hang' : ''}</small></button>`).join('')}</div><div class="two"><button data-a="shut" style="grid-column:1/-1">Close</button></div>`) }
};
const hangArt = id => { const f = F(), g = f.game; if (g && g.ph === 'done' && f.net) netNext(1); else if (g && g.ph === 'done') f.game = { who: g.who === 'me' ? 'them' : 'me', ph: 'pick', pass: 0 }; hist = []; f.room.inv.unshift({ d: artKind(artOf(id).px), c: 0, a: id }); save(); go('cabin'); fx('craft'); toast('Framed. Drag it onto a wall.') };

const playHands = () => {
  const v = $('#cvDraw'); let last = null; const N = () => side(G().px);
  const cell = e => { const r = v.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * N()), Math.floor((e.clientY - r.top) / r.height * N())] };
  const stamp = (a, x, y) => { const o = brush >> 1; for (let j = 0; j < brush; j++)for (let i = 0; i < brush; i++) { const X = x + i - o, Y = y + j - o; if (X >= 0 && Y >= 0 && X < N() && Y < N()) a[Y * N() + X] = ink } };
  const flood = (a, x, y) => { const t = a[y * N() + x]; if (t === ink) return; const q = [[x, y]]; while (q.length) { const [X, Y] = q.pop(); if (X < 0 || Y < 0 || X >= N() || Y >= N() || a[Y * N() + X] !== t) continue; a[Y * N() + X] = ink; q.push([X + 1, Y], [X - 1, Y], [X, Y + 1], [X, Y - 1]) } };
  v.addEventListener('pointerdown', e => { const g = G(); if (g.ph !== 'draw') return; try { v.setPointerCapture(e.pointerId) } catch { } undoPx.push(g.px); if (undoPx.length > 60) undoPx.shift(); const [x, y] = cell(e), a = [...g.px]; if (fillOn) { if (x >= 0 && y >= 0 && x < N() && y < N()) flood(a, x, y) } else { stamp(a, x, y); last = [x, y] } g.px = a.join(''); board() });
  v.addEventListener('pointermove', e => { if (!last) return; const g = G(), a = [...g.px], [x, y] = cell(e), n = Math.max(Math.abs(x - last[0]), Math.abs(y - last[1])); for (let i = 1; i <= n; i++)stamp(a, Math.round(last[0] + (x - last[0]) * i / n), Math.round(last[1] + (y - last[1]) * i / n)); last = [x, y]; g.px = a.join(''); board() });
  const end = () => { if (G().ph !== 'draw') return; last = null; save(); const u = document.querySelector('[data-a=pundo]'); if (u) u.disabled = !undoPx.length };
  v.addEventListener('pointerup', end); v.addEventListener('pointercancel', end);
  $('#draw').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'gu') { e.preventDefault(); PLAY.pguess() } })
};
