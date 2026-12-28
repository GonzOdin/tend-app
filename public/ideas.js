/* New ideas, behind one switch in Settings (S.lab). Off, the game plays as it did before.
   1. A visitor: the night after you two play, an animal comes by and leaves each of you a different find.
   2. A little something: a one-tap hello when drawing feels like too much. Anyone can receive one; sending needs the switch.
   3. Seasonal words. They come back every year, so nobody misses out.
   4. Tending the fire alone no longer pays. Time together does.
   5. A 12 x 12 drawing board, so each square is easier to hit with a thumb (boardN in play.js). */

/* ---------- finds: small things for the cabin that can't be crafted ---------- */
const find = (n, w, d, h, c, b, x = {}) => ({ n, g: 'find', k: 'small', w, d, h, mat: 'clink', c, b, ...x });
Object.assign(IT, {
  f_stone: find('River stone', 7, 5, 3, [['#7f8fa8', '#c9d3e4'], ['#6f8479', '#b9cdbf'], ['#9a7f8a', '#dcc6cf']], (m, s) => [[1, 0, 0, 5, 5, 2, m], [0, 1, 0, 1, 3, 1, m], [6, 1, 0, 1, 3, 1, m], [2, 1, 2, 3, 3, 1, m], [2, 2, 3, 2, 1, 0, s]]),
  f_feather: find('Owl feather', 8, 4, 13, [['#b98a5a', '#5b3a26'], ['#e8dcc8', '#8b8c9c'], ['#8a6f9c', '#4b3b58']], (m, s) => [[2, 0, 0, 4, 4, 2, '#cf9463'], [3, 2, 2, 1, 0, 2, CR], [2, 2, 4, 4, 0, 1, m], [1, 2, 5, 6, 0, 5, m], [2, 2, 10, 5, 0, 1, m], [4, 2, 11, 3, 0, 1, m], [1, 2, 6, 6, 0, 1, s], [1, 2, 8, 6, 0, 1, s], [3, 2, 10, 4, 0, 1, s]]),
  f_key: find('Old key', 10, 5, 2, [['#d9a13f', 0], ['#8b8c9c', 0], ['#a5705c', 0]], m => [[0, 0, 0, 4, 1, 1, m], [0, 4, 0, 4, 1, 1, m], [0, 1, 0, 1, 3, 1, m], [3, 1, 0, 1, 3, 1, m], [4, 2, 0, 6, 1, 1, m], [7, 3, 0, 1, 1, 1, m], [9, 3, 0, 1, 1, 1, m]]),
  f_snail: find('Snail shell', 9, 5, 8, [['#d9a86c', '#8a5a3c'], ['#e6c6b0', '#b3604f'], ['#a9b98a', '#5f7a52']], (m, s) => [[1, 0, 0, 7, 5, 1, m], [0, 0, 1, 9, 5, 4, m], [1, 0, 5, 7, 5, 1, m], [2, 0, 6, 5, 5, 1, m], [1, 5, 1, 7, 0, 1, s], [7, 5, 2, 1, 0, 3, s], [2, 5, 5, 5, 0, 1, s], [2, 5, 3, 1, 0, 2, s], [3, 5, 3, 3, 0, 1, s]]),
  f_bell: find('Little bell', 5, 5, 7, [['#ffd35c', '#8a5a3c'], ['#c9d3e4', '#5f6078'], ['#d9906c', '#6b432f']], (m, s) => [[0, 0, 0, 5, 5, 1, m], [1, 0, 1, 3, 5, 2, m], [0, 1, 1, 1, 3, 2, m], [4, 1, 1, 1, 3, 2, m], [1, 1, 3, 3, 3, 2, m], [2, 2, 5, 1, 1, 2, s]], { act: 'chime' }),
  f_marble: find('Glass marble', 5, 5, 6, [['#5b86ff', '#ffd35c'], ['#6fb07a', '#fff4dc'], ['#d9573f', '#8fd0e8']], (m, s) => [[0, 0, 0, 5, 5, 1, W2], [1, 1, 1, 3, 3, 4, m], [0, 1, 2, 1, 3, 2, m], [1, 4, 2, 3, 1, 2, m], [2, 5, 2, 1, 0, 2, s], [1, 4, 4, 1, 1, 0, '#ffffff']]),
  f_cone: find('Pinecone', 6, 6, 9, [['#a5703f', '#4a2c22'], ['#c08a55', '#5b3526']], (m, s) => [[1, 1, 0, 4, 4, 1, s], [0, 0, 1, 6, 6, 1, m], [1, 1, 2, 4, 4, 1, s], [0, 0, 3, 6, 6, 1, m], [1, 1, 4, 4, 4, 1, s], [1, 1, 5, 4, 4, 1, m], [2, 2, 6, 2, 2, 1, s], [2, 2, 7, 2, 2, 1, m]]),
  f_sled: find('Tiny sled', 11, 6, 4, [['#d9573f', '#cf9463'], ['#33559f', '#e8dcc8'], ['#3f7d6c', '#cf9463']], (m, s) => [[0, 0, 0, 10, 1, 1, m], [0, 5, 0, 10, 1, 1, m], [2, 0, 1, 1, 6, 1, m], [7, 0, 1, 1, 6, 1, m], [0, 0, 2, 10, 6, 1, s], [10, 0, 1, 1, 1, 3, m], [10, 5, 1, 1, 1, 3, m]]),
  f_egg: find('Robin’s egg', 8, 8, 5, [['#7fd0d8', '#8a5a3c'], ['#a9dbe0', '#a5703f']], (m, s) => [[0, 0, 0, 8, 8, 1, s], [0, 0, 1, 8, 1, 2, s], [0, 1, 1, 1, 7, 2, s], [2, 2, 1, 3, 3, 3, m], [4, 4, 1, 3, 3, 2, m], [7, 1, 1, 1, 7, 1, s], [1, 7, 1, 6, 1, 1, s]]),
  f_clover: find('Four-leaf clover', 9, 5, 13, [['#c8694a', G3], [CR, G3], ['#5b86ff', G3]], (m, s) => [[2, 0, 0, 5, 5, 3, m], [1, 0, 3, 7, 5, 1, m], [4, 3, 4, 1, 0, 4, G2], [0, 3, 5, 3, 0, 3, s], [6, 3, 5, 3, 0, 3, '#8fd08a'], [0, 3, 10, 3, 0, 3, '#8fd08a'], [6, 3, 10, 3, 0, 3, s], [3, 3, 7, 1, 0, 1, G2], [5, 3, 7, 1, 0, 1, G2], [4, 3, 8, 1, 0, 2, G2], [3, 3, 10, 1, 0, 1, G2], [5, 3, 10, 1, 0, 1, G2]]),
  f_jar: find('Jar of fireflies', 6, 6, 9, [['#a8d4d8', '#d9a13f'], ['#c3cbe8', '#d9573f']], (m, s, o) => [[0, 0, 0, 6, 6, 7, o === '1' ? '#cfe07a' : m], [1, 1, 7, 4, 4, 2, s], [1, 6, 2, 1, 0, 1, o === '1' ? '#ffffff' : '#f4ffd0'], [4, 6, 4, 1, 0, 1, o === '1' ? '#ffffff' : '#f4ffd0'], [6, 2, 3, 0, 1, 1, o === '1' ? '#ffffff' : '#f4ffd0']], { act: 'light', lz: 5, lr: 30 }),
  f_shell: find('Seashell', 8, 5, 5, [['#f3c6b8', '#d9907c'], ['#fff4dc', '#d9a86c'], ['#c9b6e8', '#8a6fc4']], (m, s) => [[0, 1, 0, 8, 4, 1, m], [1, 1, 1, 6, 3, 1, m], [2, 1, 2, 4, 2, 2, m], [2, 5, 0, 1, 0, 1, s], [5, 5, 0, 1, 0, 1, s], [2, 4, 1, 1, 0, 1, s], [5, 4, 1, 1, 0, 1, s]]),
  f_acorn: find('Acorn', 5, 5, 7, [['#c98a4a', '#6b432f'], ['#a9a24a', '#5b3a26']], (m, s) => [[1, 1, 0, 3, 3, 1, m], [0, 1, 1, 5, 3, 2, m], [1, 0, 1, 3, 5, 2, m], [0, 0, 3, 5, 5, 2, s], [2, 2, 5, 1, 1, 2, s]]),
  f_leaf: find('Red leaf', 9, 3, 10, [['#d9573f', '#8a2f2a'], ['#ff9d45', '#b3542a'], ['#d9a13f', '#8a5a3c']], (m, s) => [[2, 0, 0, 5, 3, 1, W2], [4, 1, 1, 1, 0, 2, s], [2, 1, 3, 5, 0, 2, m], [0, 1, 5, 9, 0, 2, m], [2, 1, 7, 5, 0, 1, m], [3, 1, 8, 3, 0, 1, m], [4, 1, 9, 1, 0, 1, m], [4, 1, 3, 1, 0, 5, s]])
});
const EVER = ['f_stone', 'f_feather', 'f_key', 'f_snail', 'f_bell', 'f_marble'], INSEASON = { winter: ['f_cone', 'f_sled'], spring: ['f_egg', 'f_clover'], summer: ['f_jar', 'f_shell'], fall: ['f_acorn', 'f_leaf'] };

/* ---------- the animals ---------- */
const AK = { o: '#e08a45', O: '#b3602f', w: '#fff4dc', k: '#241820', g: '#9a9bb0', G: '#686a86', b: '#a5764c', B: '#6b4630', t: '#e0bb8a', y: '#ffd35c', p: '#f3a6c0', s: '#dfe7fb', S: '#aebbdc' };
const ANIMAL = {
  fox: ['A fox', 'o...o........./oo.oo........./ooooo........./okoko........./wwooo........./kwwooo......../..wooo...oo.../..woooo.oooO../..woooooooOww./..woooooooOww./..kO.kOooOOw../'],
  owl: ['An owl', 'b.....b/bbbbbbb/byybyyb/bykbkyb/bbtytbb/.bttttb/BbtBtbB/BbttBtB/BBtBtBB/.BbbbB./..y.y../'],
  rabbit: ['A rabbit', '.s..s....../.sp.sp...../.sp.sp...../.ssss....../sksss....../pssss....../.ssssSss.../..sssssSs../..ssssssSw./..ssssssSw./.sssSssss../'],
  raccoon: ['A raccoon', 'g...g........./gg.gg........./ggggg........./kkgkkg......../wkwkwg......../kwwwgg......../..ggggg..gG../..gggggggGkk./..ggggggGGgG../..gggggg.kkG../..kG.kG..gG.../'],
  hedgehog: ['A hedgehog', '....B.B.B..../..BbBbBbBb.../..bBbBbBbBb../.tBbBbBbBbB../ktbBbBbBbBb../tttBbBbBbBB../.tttttttttt../..t.t..t.t.../']
};
const WHO = { winter: ['fox', 'owl', 'rabbit'], spring: ['rabbit', 'owl', 'fox'], summer: ['raccoon', 'fox', 'owl'], fall: ['hedgehog', 'raccoon', 'owl'] };
const beast = (c, k, x, y) => { const rows = ANIMAL[k][1].split('/').filter(Boolean); x = Math.round(x); y = Math.round(y) - rows.length; R(c, x + 1, y + rows.length, rows[0].length - 2, 1, '#0000002e'); rows.forEach((r, j) => [...r].forEach((q, i) => AK[q] && R(c, x + i, y + j, 1, 1, AK[q]))) };

/* the night turns over at five in the morning, so playing past midnight still counts as tonight */
const nightOf = ms => dayOf(ms - 5 * 36e5);
const mark = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return (h ^ h >>> 13) >>> 0 };
/* one visit per night of playing. They wait; nothing is lost by not looking. */
const played = (f, v) => { const L = f.visits = f.visits || [], q = L[L.length - 1]; if (q && q.d === v.d) L[L.length - 1] = v; else L.push(v); if (L.length > 3) L.shift() };
/* worked out the same way on both phones, so each can say what the other one got */
const visitor = f => {
  if (!S.lab) return null; const v = (f.visits || [])[0]; if (!v || nightOf(Date.now()) <= v.d) return null;
  const h = mark((f.net ? f.net.id : f.id) + '|' + v.n), sn = season(v.d), pool = [...INSEASON[sn], ...INSEASON[sn], ...EVER], i = h % pool.length, a = pool[i], rest = pool.filter(q => q !== a), b = rest[(h >>> 7) % rest.length], me = v.by === 'me';
  return { v, h, who: WHO[sn][(h >>> 4) % 3], mine: me ? a : b, theirs: me ? b : a, c: (h >>> 11) % IT[me ? a : b].c.length }
};
const TALES = [(n, w) => `It stopped at the easel and looked at “${w}” for a while.`, () => 'It warmed its paws on what was left of the fire.', n => `It sat in ${possess(n)} seat until the stars went out.`, (n, w) => `It seems to have liked “${w}.”`, () => 'It walked twice around the fire and left tracks everywhere.', () => 'It stayed just long enough to leave something.'];

/* ---------- a little something ---------- */
const HI = {
  marsh: ['a marshmallow', 'Golden on every side. Perfect.', '....www./....www./....www./...b..../..b...../.b....../b......./........'],
  cocoa: ['a mug of cocoa', 'Still warm.', '..w.w.../...w.w../......../.uuuuu../.ubbbuu./.uuuuu.u/.uuuuuu./.uuuuu..'],
  fly: ['a firefly', 'It blinks twice and drifts off.', '......../..s..s../...ss.../...dd.../...yy.../..yyyy../...yy.../........'],
  wrap: ['a warm blanket', 'It smells like campfire.', '......../......../.rrrrrr./.rwrwrr./.rrrrrr./.rwrwrr./.rrrrrr./..w.w.w.']
};
const hiPix = (c, k, x, y) => HI[k][2].split('/').forEach((r, j) => [...r].forEach((q, i) => K[q] && R(c, Math.round(x) + i, Math.round(y) + j, 1, 1, K[q])));
const hiImg = (k, n = 48) => { const [v, c] = mk(8, 8); hiPix(c, k, 0, 0); return `<img alt="" src="${v.toDataURL()}" width="${n}" height="${n}" style="image-rendering:pixelated">` };

/* always offered; when there's no one on the other end yet, it says so and leads to the invite */
const littleRow = f => { const on = f.net && f.net.with; return `<button data-a="${on ? 'little' : 'invite'}"><span>Leave a little something<small>${on ? 'One tap, no words needed' : f.net ? esc(f.name) + ' hasn’t opened your invite yet. Send it again?' : esc(f.name) + ' isn’t at this camp yet. Invite them first.'}</small></span></button>` };

/* ---------- where they sit in the scene ---------- */
let bye = null;   // the animal on its way out
const spotV = (w, h) => { const g = geo(w, h); return [w / 2 + Math.min(22, w * .16), g.hz + (h - g.hz) * .73] }, spotH = (w, h) => { const g = geo(w, h); return [Math.max(5, g.fx - 40), g.hz + (h - g.hz) * .73] };
const ideasDraw = (c, w, h, f, t) => {
  const V = visitor(f); if (V) { const [x, y] = spotV(w, h); beast(c, V.who, x, y + ((t * 1.3 | 0) % 5 === 0 ? -1 : 0)) }
  if (bye && bye.f === f.id) { const p = t - bye.t; if (p > 2.6 || still) bye = null; else { const [x, y] = spotV(w, h); c.globalAlpha = Math.max(0, 1 - Math.max(0, p - 1.6)); beast(c, bye.who, x + p * p * 14, y - ((p * 9 | 0) % 2)); c.globalAlpha = 1 } }
  if (f.hi && HI[f.hi.k]) { const [x, y] = spotH(w, h); glow(c, x + 4, y - 3, 11, .1, '#ffd35c'); R(c, x, y + 1, 9, 1, '#0000002e'); hiPix(c, f.hi.k, x, y - 7 - ((t * 2 | 0) % 2)) }
};
const ideasSpots = (w, h, f, p) => {
  const V = visitor(f), a = $('#hVis'), b = $('#hHi'); a.hidden = !V; if (V) { const [x, y] = spotV(w, h); put('#hVis', x + 6, y - 10, p, 84, 76); a.firstElementChild.textContent = ANIMAL[V.who][0].replace(/^An? ./, q => q.at(-1).toUpperCase()) }
  b.hidden = !(f.hi && HI[f.hi.k]); if (!b.hidden) { const [x, y] = spotH(w, h); put('#hHi', x + 5, y - 9, p, 76, 70) }
};
const ideasHome = (c, f, cx, g) => { const V = visitor(f); if (V) beast(c, V.who, cx + 14, g.fy + 16); if (f.hi && HI[f.hi.k]) hiPix(c, f.hi.k, cx - 48, g.fy + 6) };

/* ---------- seasonal words ---------- */
const SWORDS = {
  winter: 'mitten,icicle,snowflake,sled,penguin,igloo,scarf,snow globe,reindeer,ice skate,gingerbread man,hot cocoa',
  spring: 'tulip,umbrella,nest,ladybug,rain boots,tadpole,watering can,bumblebee,egg,kite,chick,puddle',
  summer: 'popsicle,sandcastle,sunglasses,watermelon,beach ball,flip flops,lemonade,firefly,hammock,seashell,ice cream,surfboard',
  fall: 'pumpkin,acorn,scarecrow,rake,owl,maple leaf,apple pie,corn,squirrel,sweater,mushroom,jack o lantern'
};
const seasonal = used => { const sn = season(), L = SWORDS[sn].split(','), W = mix(L.filter(w => !used.has(w))); return { w: W[0] || mix(L)[0], s: `A ${sn} word` } };
/* what a finished round pays: with the chores no longer paying, playing brings the wood */
const roundPay = () => S.lab ? [2, 1, 1] : [0, 1, 1];

/* ---------- taps ---------- */
const IDEAS = {
  visit() {
    const f = F(), V = visitor(f); if (!V) return; const n = f.name, d = IT[V.mine];
    sheet(`<h2 id="dT">${ANIMAL[V.who][0]} came by last night</h2><p>${esc(TALES[V.h % TALES.length](n, V.v.w || 'your drawing'))}</p><div class="quote" style="text-align:center;padding:18px 14px"><div style="height:84px;display:grid;place-items:center">${thumbImg(V.mine, V.c, 84)}</div>It left you ${/^[aeiou]/i.test(d.n) ? 'an' : 'a'} ${esc(d.n.toLowerCase())}.${f.net ? `<small style="margin-top:4px">${esc(n)} got something different: ${/^[aeiou]/i.test(IT[V.theirs].n) ? 'an' : 'a'} ${esc(IT[V.theirs].n.toLowerCase())}.</small>` : ''}</div><div class="rows"><button class="go" data-a="keepfind"><span>${f.stage > 2 ? 'Take it to the cabin' : 'Keep it'}${f.stage > 2 ? '' : '<small style="color:#5b2f14">It’ll be waiting when there’s a cabin</small>'}</span></button></div>`)
  },
  keepfind() { const f = F(), V = visitor(f); if (!V) return; f.visits.shift(); f.room.inv.unshift({ d: V.mine, c: V.c }); bye = { f: f.id, who: V.who, t: clock() }; save(); shut(); fx('craft'); if (f.stage > 2) { hist = []; go('cabin'); toast(IT[V.mine].n + ' is in your tray. Drag it into the room.') } else toast(IT[V.mine].n + ' kept.') },
  little() { const f = F(); sheet(`<h2 id="dT">Leave a little something</h2><p>It’ll be by the fire when ${esc(f.name)} comes by. No words needed.</p><div class="cards" style="grid-template-columns:repeat(2,minmax(0,1fr))">${Object.entries(HI).map(([k, h]) => `<button class="card" data-a="leavehi" data-k="${k}"><span>${hiImg(k)}</span><span>${h[0][0].toUpperCase() + h[0].slice(1)}</span></button>`).join('')}</div><div class="two"><button data-a="reach" style="grid-column:1/-1">Back</button></div>`) },
  leavehi(b) { return once(async () => { const f = F(); try { const d = await op(f, { op: 'hello', k: b.dataset.k }); shut(); if (d.plenty) { toast('That’s plenty for today. They’ll love it.'); return } f.last = today(); save(); fx('soft'); toast(`Left ${HI[b.dataset.k][0]} for ${f.name}.`) } catch (e) { sorry(e) } }) },
  takehi() { const f = F(), k = f.hi && f.hi.k; if (!HI[k]) return; f.hi = null; f.last = today(); burst = clock(); save(); fx('chime'); toast(`${f.name} left you ${HI[k][0]}. ${HI[k][1]}`); sync(); op(f, { op: 'took' }).catch(() => { }) },
  lab() { S.lab = S.lab ? 0 : 1; picks = []; save(); fx('click'); settings(); $('[data-a=lab]').scrollIntoView({ block: 'center' }) },
  /* for testing: tonight is over, whatever the clock says */
  dawn() {
    const yes = nightOf(Date.now()) - 1; let to = null;
    for (const f of S.f) { const L = f.visits = f.visits || []; for (const v of L) v.d = Math.min(v.d, yes); if (!L.length && f.art.length) { const a = f.art[f.art.length - 1]; L.push({ d: yes, n: 't' + (Math.random() * 1e6 | 0), by: 'me', w: a.word || a.w }) } if (!to && L.length) to = f }
    if (!to) { toast('Finish a drawing with someone first.'); return } save(); shut(); A.open({ dataset: { id: to.id } }); toast('Morning. Someone’s by the fire.')
  }
};
