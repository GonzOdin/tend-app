/* Home: one long landscape you scroll sideways through, with a campsite at every stop.
   A native scroller sits over a canvas; the canvas redraws from the scroll position, far layers slower than near ones. */

const SP = 138, TILE = 480;
let HP = 2.6, panI = 0, lastHome = 0, lastX = -1, walkT = 0;

/* tiny pixel letters for the signs */
const GLY = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111', '-': '000000111000000', '.': '000000000000010', "'": '010010000000000', '+': '000010111010000' };
const inkText = (c, s, x, y, col) => { for (const ch of s) { const g = GLY[ch]; if (g) for (let i = 0; i < 15; i++)if (g[i] === '1') R(c, x + i % 3, y + (i / 3 | 0), 1, 1, col); x += ch === ' ' ? 2 : 4 } };
const signText = n => { const s = n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'").toUpperCase().slice(0, 14); return [...s].every(q => q === ' ' || GLY[q]) ? s : s.replace(/[^A-Z .'-]/g, '') || '...' };
const sign = (c, x, y, text) => { const w = [...text].reduce((n, q) => n + (q === ' ' ? 2 : 4), 0) + 5; x = Math.round(x - w / 2); y = Math.round(y); R(c, x + 1, y + 13, w, 2, '#0000002e'); R(c, x + (w >> 1) - 1, y + 9, 2, 6, '#6b432f'); R(c, x, y, w, 10, '#4a2c22'); R(c, x + 1, y + 1, w - 2, 8, '#a86d45'); R(c, x + 1, y + 1, w - 2, 1, '#d9a86c'); inkText(c, text, x + 3, y + 3, '#fff4dc') };

const farTile = memo2((hz, sn) => { const p = PAL[sn], H = Math.ceil(hz * .4), [v, c] = mk(TILE, H), A = hz * .2; for (let x = 0; x < TILE; x++) { const y = A * tri(x / 80 + .2) * (.75 + .25 * Math.sin(x / TILE * TAU)) + hz * .03 * tri(x / 12), top = Math.round(H - hz * .05 - y); R(c, x, top, 1, H - top, p.m1); const cp = y - A * .5; if (cp > 0) R(c, x, top, 1, cp * .6 + 1 + (x * 7 % 3), p.cap) } return v });
const midTile = memo2((hz, sn) => { const p = PAL[sn], r = rng(9), H = Math.ceil(hz * .24), [v, c] = mk(TILE, H); for (let x = 0; x < TILE; x++) { const y = Math.round(hz * .03 + hz * .07 * tri(x / 60)); R(c, x, H - y, 1, y, p.m2) } for (let x = 0; x < TILE; x += 4 + r() * 5) { const h = Math.round(9 + hz * .05 + r() * hz * .07), X = Math.round(x); for (const o of [0, -TILE]) pine(c, X + o, H, h, p.t1, p.snow ? '#5d6fa8' : p.tl, 0) } return v });
const groundTile = memo2((g, sn) => { const p = PAL[sn], [v, c] = mk(TILE, g), G = p.g.map(rgb), d = c.createImageData(TILE, g), r = rng(4); for (let y = 0; y < g; y++)for (let x = 0; x < TILE; x++) { const q = Math.min(.999, y / g) * 2, i = q | 0, k = G[i + (q - i > BAY[(y & 3) * 4 + (x & 3)] ? 1 : 0)]; d.data.set([...k, 255], (y * TILE + x) * 4) } c.putImageData(d, 0, 0); for (let i = 0; i < TILE * g / 90; i++) { const x = r() * (TILE - 6), y = 3 + r() * (g - 4); R(c, x, y, 2 + r() * 3, 1, p.d); if (p.fl && r() < .35) { R(c, x, y - 2, 1, 2, p.d); R(c, x, y - 3, 1, 1, p.fl[r() * 3 | 0]) } } return v });
const bigPine = memo2((h, sn) => { const p = PAL[sn], [v, c] = mk(40, h + 6); pine(c, 20, h + 2, h, p.t2, p.tl, p.snow); return v });
const tiled = (c, v, off, y, w) => { let x = -(((off % TILE) + TILE) % TILE); for (x = Math.round(x); x < w; x += TILE)c.drawImage(v, x, y) };

const homeGeo = h => { const hz = Math.round(h * .6), g = h - hz; return { hz, g, cy: Math.round(hz + g * .17), fy: Math.round(hz + g * .4), ty: Math.round(hz + g * .62) } };
const campBits = (c, f, cx, h, t) => {
  const g = homeGeo(h), L = lvl(f), sn = season(), fx0 = cx - 26;
  if (f.stage >= 2) cabin(c, cx + 25, g.cy, f.stage, sn, L > 0, t); else for (let i = 0; i < 3; i++)R(c, cx + 16 + i * 9, g.cy + i % 2 * 3, 3, 2, PAL[sn].d);
  if (L > 0) glow(c, fx0, g.fy, [0, 18, 38, 54][L] * (1 + .05 * Math.sin(t * 7 + cx)), [0, .08, .12, .15][L], '#ff9a45');
  f.yard.slice(-6).forEach(q => icon(c, q.g, Math.round(cx + q.x * .95) - 4, Math.round(g.hz + g.g * (.12 + q.y * .5)) - 8));
  seat(c, fx0 - 23, g.fy - 10); if (f.here || f.sat === today()) { seat(c, fx0 + 13, g.fy - 9); person(c, fx0 + 14, g.fy - 11, f.hair, f.skin, f.shirt) }
  if (f.game && f.game.px && f.game.ph !== 'pick') easel(c, cx + 56, g.fy + 4, f);
  ideasHome(c, f, cx, g); fire(c, fx0, g.fy, L, t, sn, 0); sign(c, cx + 24, g.cy + 8, signText(f.name))
};
const washCv = mkLazy();
const paintHome = (c, w, h, sx, t, moving) => {
  const g = homeGeo(h), sn = season(), day = today(), m = Math.max(0, (w - SP) / 2), n = S.f.length;
  c.drawImage(skyBg(w, g.hz, sn), 0, 0); dust(c, w, g.hz, w / 2 - sx * .04, g.hz, g.hz * 1.1, rot(day), .85, t);
  const at = i => Math.round(m + SP * (i + .5) - sx);
  for (let i = 0; i < n; i++) { const x = at(i); if (x < -SP || x > w + SP) continue; const f = S.f[i], P = {}, px = x - 4, py = g.hz * .98, U = g.hz * .7; for (const s of f.stars) { const X = s.r * Math.sin(s.a + rot(day)) * U * 1.25; if (Math.abs(X) < SP * .47) P[s.id] = [px + X, py - s.r * Math.cos(s.a + rot(day)) * U] } for (const [a, b] of f.links) P[a] && P[b] && dots(c, P[a], P[b], .55); for (const s of f.stars) P[s.id] && drawStar(c, s, ...P[s.id], t, 1, 0) }
  const far = farTile(g.hz, sn), mid = midTile(g.hz, sn); tiled(c, far, sx * .22, g.hz - far.height, w); tiled(c, mid, sx * .5, g.hz + 2 - mid.height, w); tiled(c, groundTile(g.g, sn), sx, g.hz, w);
  /* the trail that joins the camps */
  const wy = X => g.ty + Math.round(Math.sin(X / 23) * 2); c.globalAlpha = .45; for (let x = 0; x < w; x++) { const X = x + Math.round(sx); R(c, x, wy(X), 1, 6, PAL[sn].d) } c.globalAlpha = 1; for (let X = Math.floor(sx / 9) * 9; X < sx + w; X += 9) R(c, X - sx, wy(X) + (X / 9 & 1 ? 1 : 4), 2, 1, PAL[sn].g[2]);
  for (let i = 0; i <= n + 1; i++) { const x = at(i) - SP / 2; if (x < -40 || x > w + 40) continue; const A = Math.round(g.hz * .3), B = Math.round(g.hz * .2); c.drawImage(bigPine(A, sn), x - 24, g.hz + 8 - A - 2); c.drawImage(bigPine(B, sn), x - 6 + i % 2 * 4, g.hz + 15 - B - 2) }
  for (let i = 0; i < n; i++) {
    const x = at(i), f = S.f[i]; if (x < -SP * .75 || x > w + SP * .75) continue;
    if (f.mutual && !drift(f)) { campBits(c, f, x, h, t); continue }
    const [v, k] = washCv(SP + 20, h); k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1; k.clearRect(0, 0, v.width, h); campBits(k, f, SP / 2 + 10, h, t); k.globalCompositeOperation = 'source-atop'; k.globalAlpha = f.mutual ? .42 : .3; k.fillStyle = f.mutual ? '#6d7390' : '#efe6d6'; k.fillRect(0, 0, v.width, h); k.globalAlpha = 1; c.globalAlpha = f.mutual ? 1 : .8; c.drawImage(v, x - SP / 2 - 10, 0); c.globalAlpha = 1
  }
  const X = at(n); if (X < w + SP) { seat(c, X - 27, g.fy - 10); fire(c, X, g.fy, -1, t, sn, 0); sign(c, X + 34, g.cy + 8, '+ NEW FIRE') }
  const bob = moving && !still ? (t * 7 | 0) % 2 : 0, yx = Math.round(w / 2) - 3; R(c, yx - 1, wy(sx + w / 2) + 3, 9, 1, '#0000003a'); { const m = (S.me || {}).look || LOOK; person(c, yx, wy(sx + w / 2) - 10 - bob, m.hair, m.skin, m.shirt) } if (moving) R(c, yx + (bob ? 0 : 4), wy(sx + w / 2) + 1, 3, 1, PAL[sn].g[1]);
  air(c, w, h, sn, t)
};

const homeFit = () => { const v = $('#cvHome'), W = v.clientWidth, H = v.clientHeight, p = Math.max(1.8, Math.min(W / 150, H / 236)), w = Math.round(W / p), h = Math.round(H / p); if (v.width !== w || v.height !== h || HP !== W / w) { v.width = w; v.height = h; HP = W / w; layHome() } return v };
const layHome = () => { const w = $('#cvHome').width, m = Math.max(0, (w - SP) / 2) * HP, s = $('#strip'); s.style.width = m * 2 + SP * HP * (S.f.length + 1) + 'px'; [...s.children].forEach((b, i) => { b.style.left = m + SP * HP * i + 'px'; b.style.width = SP * HP + 'px' }) };
const homeFrame = (n, t) => {
  const v = homeFit(), pan = $('#pan'), x = pan.scrollLeft, mv = Math.abs(x - lastX) > .5; if (mv) walkT = n; if (!mv && n - lastHome < 95) return; lastHome = n; lastX = x;
  paintHome(v.getContext('2d'), v.width, v.height, x / HP, t, n - walkT < 160); const i = clamp(Math.round(x / (SP * HP)), 0, S.f.length); if (i !== panI) { panI = i; markMini() }
};
const markMini = () => [...$('#mini').children].forEach((b, i) => { b.setAttribute('aria-current', i === panI); if (i === panI && $('#mini').scrollWidth > $('#mini').clientWidth) $('#mini').scrollLeft = b.offsetLeft - $('#mini').clientWidth / 2 + 22 });
const miniC = {}; const miniFire = L => { if (!miniC[L]) { const [v, c] = mk(24, 28); fire(c, 12, 21, L, 1.3, 'winter', 0); miniC[L] = v.toDataURL() } return miniC[L] };
const goCamp = (i, soft = true) => { const p = $('#pan'); i = clamp(i, 0, S.f.length); p.scrollTo({ left: i * SP * HP, behavior: soft && !still ? 'smooth' : 'instant' }) };
const buildHome = () => {
  $('#strip').innerHTML = S.f.map(f => `<button data-a="open" data-id="${f.id}" aria-label="${esc(f.name)}’s campsite. ${MOOD(f)}"></button>`).join('') + '<button data-a="add" aria-label="Light a new fire"></button>';
  $('#mini').innerHTML = S.f.map((f, i) => `<button data-a="tocamp" data-i="${i}" aria-label="Go to ${esc(f.name)}"><img alt="" src="${miniFire(lvl(f))}">${esc(f.name[0].toUpperCase())}</button>`).join('') + `<button data-a="tocamp" data-i="${S.f.length}" aria-label="Go to the empty spot"><b>+</b></button>`;
  const k = panI; homeFit(); layHome(); goCamp(k, false); panI = k; markMini(); lastX = -1
};
const homeHands = () => {
  const p = $('#pan'); let d = null, moved = 0;
  p.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); p.scrollLeft += e.deltaY } }, { passive: false });
  p.addEventListener('pointerdown', e => { moved = 0; if (e.pointerType === 'mouse') d = { x: e.clientX, s: p.scrollLeft } });
  addEventListener('pointermove', e => { if (!d) return; const q = e.clientX - d.x; if (Math.abs(q) > 6) { moved = 1; p.style.scrollSnapType = 'none' } if (moved) p.scrollLeft = d.s - q });
  addEventListener('pointerup', () => { if (d) { d = null; p.style.scrollSnapType = '' } });
  p.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = 0 } }, true);
  p.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); goCamp(panI + k) } })
};
