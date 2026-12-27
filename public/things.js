/* Things that open, slide, switch and stack. Loaded after room.js, which draws and places them.
   op: how it opens (also its sound): lid, slide, door or page
   A surface's 7th value: 1 = only there while open, 0 = only there while closed.
   over[level]: the parts drawn in front of whatever sits on that level, such as a drawer front. */

const dk = (hex, k = .28) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('');
const isO = o => o === '1', none = () => [];
const DARK = '#2e1b16', FLOORC = '#5f3d2d';
/* Seen from this angle a front wall hides twice its own height of floor behind it.
   So open drawers come out a long way with low sides, and trunks and boxes have a raised floor inside.
   ex: the space an open drawer or door takes up, so nothing else can be there.
   out: that part's own pictures (behind and in front of what it holds), sorted apart from the furniture.
   exLv: the surface that travels with it. */

Object.assign(IT.desk, {
  op: 'slide', ex: [13, 13, 5, 13, 13, 5], exLv: 1, sf: [[15, 0, 0, 28, 13, 30], [8, 14, 13, 11, 11, 8, 1]],
  b: (m, s, o) => [...legs(28, 13, 13, m), [13, 1, 5, 13, 11, 8, m], [0, 0, 13, 28, 13, 2, m], ...(isO(o) ? [[14, 12, 6, 11, 0, 6, DARK], [13, 12, 6, 13, 1, 2, FLOORC], [13, 12, 8, 1, 1, 2, m], [25, 12, 8, 1, 1, 2, m]] : [[14, 12, 6, 11, 0, 6, dk(m, .16)], [18, 12, 9, 3, 0, 1, YL]])],
  out: [m => [[13, 13, 6, 13, 12, 2, FLOORC], [13, 13, 8, 1, 12, 2, m]], m => [[25, 13, 8, 1, 12, 2, m], [13, 25, 5, 13, 1, 5, m], [18, 26, 7, 3, 0, 1, YL]]]
});
Object.assign(IT.chest, {
  op: 'lid', sf: [[5, 2, 2, 16, 8, 9, 1], [11, 0, 0, 20, 12, 30, 0]],
  b: (m, s, o) => isO(o) ? [[0, 0, 0, 20, 2, 7, m], [0, 2, 0, 2, 8, 7, m], [2, 2, 0, 16, 8, 5, FLOORC], [0, 0, 7, 20, 2, 11, m], [2, 2, 8, 16, 0, 9, dk(m)], [4, 2, 7, 2, 0, 11, GR], [14, 2, 7, 2, 0, 11, GR]]
    : [[0, 0, 0, 20, 12, 7, m], [0, 0, 7, 20, 12, 4, m], [3, 12, 0, 2, 0, 11, GR], [15, 12, 0, 2, 0, 11, GR], [3, 0, 11, 2, 12, 0, GR], [15, 0, 11, 2, 12, 0, GR], [9, 12, 5, 2, 0, 3, YL], [0, 12, 7, 20, 0, 1, INK]],
  over: [(m, s, o) => isO(o) ? [[18, 0, 0, 2, 12, 7, m], [0, 10, 0, 18, 2, 7, m], [3, 12, 0, 2, 0, 7, GR], [15, 12, 0, 2, 0, 7, GR], [9, 12, 4, 2, 0, 2, YL]] : []]
});
Object.assign(IT.stove, {
  op: 'door', ex: [2, 13, 5, 1, 8, 11], out: [m => [[2, 13, 5, 1, 8, 11, m]], none],
  b: (m, s, o) => { const L = +o[0] || 0, k = +o[1] || 0, open = o[2] === '1', F = L > 0 ? [[4, 13, 6, 6, 0, (2 + L * 1.6 | 0) + (open ? 2 : 0), '#e2542b'], [5 + k, 13, 6, 3, 0, 1 + L + (open ? 2 : 0), '#ffb14a'], ...(open ? [[6, 13, 6, 1, 0, 1 + L, CR]] : [])] : open ? [[4, 13, 6, 6, 0, 1, GR]] : []; return [...legs(14, 13, 3, INK), [0, 0, 3, 14, 13, 17, m], [0, 0, 20, 14, 13, 1, m], [5, 1, 21, 4, 3, WALLH - 22, '#3a3d55'], [3, 13, 5, 8, 0, 11, INK], ...F, ...(open ? [] : [[3, 13, 15, 8, 0, 1, dk(m)], [3, 13, 5, 8, 0, 1, dk(m)], [6, 13, 5, 1, 0, 11, dk(m)], [11, 13, 9, 1, 0, 3, YL]])] }
});
Object.assign(IT.window, {
  b: (m, s, o) => [[0, 0, 0, 20, 2, 22, m], [2, 2, 2, 16, 0, 18, '#1f2f6e'],
  ...(o === '2' ? [[2, 2, 2, 16, 0, 10, '#101a48'], [2, 2, 2, 16, 0, 2, '#c6d1f0'], [2, 2, 12, 16, 0, 8, '#3d529c'], [2, 2, 12, 16, 0, 1, m], [2, 2, 14, 16, 0, 1, '#8fa6de'], [9, 2, 12, 2, 0, 8, m], [5, 2, 7, 1, 0, 1, '#ffffff'], [12, 2, 9, 1, 0, 1, '#ffffff']]
    : [[2, 2, 2, 16, 0, 7, '#4a5b98'], [2, 2, 2, 16, 0, 3, '#c6d1f0'], ...[[4, 15], [7, 12], [13, 17], [15, 11], [12, 13]].map(([u, z]) => [u, 2, z, 1, 0, 1, '#ffffff']), [9, 2, 2, 2, 0, 18, m], [2, 2, 11, 16, 0, 1, m]]),
  [0, 2, 0, 20, 2, 1, m], ...(o === '1' ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [i * 2, 2, 1, 2, 1 + i % 2, 20, s]) : [[0, 2, 1, 2, 2, 20, s], [2, 2, 3, 1, 1, 18, s], [18, 2, 1, 2, 2, 20, s], [17, 2, 3, 1, 1, 18, s]]), [0, 2, 21, 20, 2, 1, m]]
});
Object.assign(IT.k_sec, {
  op: 'lid', ho: 9, sf: [[6, 0, 0, 10, 7, 30, 0]],
  b: (m, s, o) => isO(o) ? [[0, 0, 0, 10, 7, 4, m], [1, 1, 4, 8, 5, 0, '#ffe08a'], [3, 2, 4, 2, 2, 0, CR], [0, 0, 4, 10, 1, 5, m], [1, 1, 5, 8, 0, 3, dk(m)], [4, 7, 1, 2, 0, 2, s]] : [[0, 0, 0, 10, 7, 4, m], [0, 0, 4, 10, 7, 2, m], [0, 7, 4, 10, 0, 1, INK], [4, 7, 2, 2, 0, 3, s]]
});
/* flat-topped small things can carry others */
IT.mug.sf = [[4, 0, 0, 5, 4, 30]]; IT.mug.act = 'steam'; IT.books.sf = [[6, 0, 0, 9, 7, 30]]; IT.k_unr.sf = [[1, 0, 0, 10, 7, 30]];
IT.globe.act = 'shake'; IT.bear.act = IT.k_fun.act = 'squeak'; IT.clock.act = 'chime';

const NEWT = {
  cup: { n: 'Tall cupboard', g: 'big', k: 'floor', w: 20, d: 12, h: 46, mat: 'wood', op: 'door', ex: [0, 12, 2, 1, 17, 42], out: [m => [[0, 12, 2, 1, 17, 42, m]], none], cost: [5, 1, 1], c: [[W1, 0], [WW, 0], ['#6fa58f', 0], [W2, 0]], sf: [[2, 1, 1, 17, 10, 13, 1], [17, 1, 1, 17, 10, 13, 1], [32, 1, 1, 17, 10, 11, 1], [46, 0, 0, 20, 12, 16]],
    b: (m, s, o) => isO(o) ? [[0, 0, 0, 20, 1, 46, dk(m, .45)], [0, 1, 0, 1, 11, 46, m], [1, 1, 0, 19, 11, 2, m]] : [[0, 0, 0, 20, 12, 46, m], [1, 12, 2, 18, 0, 42, dk(m, .16)], [2, 12, 3, 16, 0, 40, m], [4, 12, 6, 12, 0, 14, dk(m, .1)], [4, 12, 24, 12, 0, 16, dk(m, .1)], [16, 12, 21, 1, 0, 3, YL]],
    over: [(m, s, o) => isO(o) ? [[19, 1, 2, 1, 11, 15, m], [1, 1, 16, 18, 11, 1, m]] : [], (m, s, o) => isO(o) ? [[19, 1, 17, 1, 11, 15, m], [1, 1, 31, 18, 11, 1, m]] : [], (m, s, o) => isO(o) ? [[19, 1, 32, 1, 11, 12, m], [0, 0, 44, 20, 12, 2, m]] : []] },
  fridge: { n: 'Little fridge', g: 'big', k: 'floor', w: 15, d: 13, h: 32, mat: 'metal', op: 'door', ex: [0, 13, 1, 1, 14, 30], out: [m => [[0, 13, 1, 1, 14, 30, m], [1, 14, 8, 0, 11, 1, GR], [1, 14, 18, 0, 11, 1, GR]], none], ol: 1, lz: 16, lr: 40, cost: [2, 1, 2], c: [['#8fc4b4', 0], ['#c8534a', 0], ['#f0e4cc', 0], ['#7f95c8', 0]], sf: [[3, 1, 1, 13, 11, 12, 1], [16, 1, 1, 13, 11, 13, 1], [32, 0, 0, 15, 13, 20]],
    b: (m, s, o) => isO(o) ? [[0, 0, 0, 15, 1, 32, '#eef3fb'], [0, 1, 0, 1, 12, 32, m], [1, 1, 0, 14, 12, 3, m]] : [[0, 0, 0, 15, 13, 32, m], [0, 13, 22, 15, 0, 1, dk(m)], [12, 13, 13, 1, 0, 7, CR], [12, 13, 25, 1, 0, 3, CR], [0, 13, 0, 15, 0, 2, dk(m, .5)]],
    over: [(m, s, o) => isO(o) ? [[14, 1, 3, 1, 12, 13, m], [1, 1, 15, 13, 11, 1, '#cfd9ea']] : [], (m, s, o) => isO(o) ? [[14, 1, 16, 1, 12, 14, m], [0, 0, 30, 15, 13, 2, m]] : []] },
  side: { n: 'Record cabinet', g: 'big', k: 'floor', w: 32, d: 12, h: 17, mat: 'wood', op: 'slide', cost: [4, 0, 1], c: [[W1, '#d9a86c'], [W2, '#8e3b3a'], [WW, '#6fa58f'], ['#3a3d55', '#7f95c8']], sf: [[2, 1, 1, 14, 10, 12, 1], [17, 0, 0, 32, 12, 24]],
    b: (m, s, o) => isO(o) ? [[0, 0, 0, 32, 1, 15, dk(m, .5)], [0, 1, 0, 1, 11, 15, m], [1, 1, 0, 31, 11, 2, m]] : [[0, 0, 0, 32, 12, 17, m], [1, 12, 2, 15, 0, 13, s], [16, 12, 2, 15, 0, 13, dk(s, .12)], [13, 12, 7, 1, 0, 3, INK], [18, 12, 7, 1, 0, 3, INK]],
    over: [(m, s, o) => isO(o) ? [[16, 1, 2, 1, 10, 13, m], [17, 1, 2, 14, 10, 13, dk(m)], [16, 11, 2, 15, 1, 13, dk(s, .12)], [18, 12, 7, 1, 0, 3, INK], [31, 1, 0, 1, 11, 15, m], [0, 0, 15, 32, 12, 2, m]] : []] },
  nstand: { n: 'Nightstand', g: 'big', k: 'floor', w: 12, d: 12, h: 13, mat: 'wood', op: 'slide', cost: [2, 0, 0], c: woods.map(q => [q[0], 0]), ex: [1, 12, 8, 10, 12, 4], exLv: 1, sf: [[13, 0, 0, 12, 12, 30], [10, 2, 12, 8, 10, 7, 1]],
    b: (m, s, o) => [...legs(12, 12, 2, m), [0, 0, 2, 12, 12, 11, m], [1, 12, 3, 10, 0, 4, dk(m, .16)], [5, 12, 5, 2, 0, 1, YL], ...(isO(o) ? [[1, 12, 8, 10, 0, 4, DARK]] : [[1, 12, 8, 10, 0, 4, dk(m, .16)], [5, 12, 10, 2, 0, 1, YL]])],
    out: [m => [[1, 12, 8, 10, 11, 2, FLOORC], [1, 12, 10, 1, 11, 2, m]], m => [[10, 12, 10, 1, 11, 2, m], [1, 23, 8, 10, 1, 4, m], [5, 24, 9, 2, 0, 1, YL]]] },
  laptop: { n: 'Laptop', g: 'small', k: 'small', w: 11, d: 8, h: 2, ho: 9, mat: 'metal', op: 'lid', ol: 1, lz: 5, lr: 24, cost: [0, 1, 2], c: [['#aeb6cc', '#7fb8e8'], ['#4a4f6c', '#8fd0a0'], ['#e6c6b0', '#f3a6c0']], sf: [[2, 0, 0, 11, 8, 30, 0]],
    b: (m, s, o) => isO(o) ? [[0, 0, 0, 11, 8, 1, m], [1, 2, 1, 9, 3, 0, INK], [4, 6, 1, 3, 1, 0, dk(m)], [0, 0, 1, 11, 1, 8, m], [1, 1, 2, 9, 0, 6, s], [2, 1, 6, 4, 0, 1, '#ffffff'], [2, 1, 4, 6, 0, 1, '#ffffff']] : [[0, 0, 0, 11, 8, 2, m], [5, 3, 2, 2, 2, 0, '#ffffff']] },
  novel: { n: 'Paperback', g: 'small', k: 'small', w: 9, d: 7, h: 2, mat: 'paper', op: 'page', cost: [0, 1, 0], c: [['#d9573f', YL], ['#3f7d6c', CR], ['#33559f', '#f3a6c0'], ['#d9a13f', INK], ['#8a5fc4', CR]], sf: [[2, 0, 0, 9, 7, 30, 0]],
    b: (m, s, o) => isO(o) ? [[0, 0, 0, 9, 7, 1, m], [0, 0, 1, 9, 7, 0, CR], [4, 0, 1, 1, 7, 0, '#d2b98f'], ...[1, 3, 5].flatMap(v => [[1, v, 1, 2, 1, 0, GR], [6, v, 1, 2, 1, 0, GR]])] : [[0, 0, 0, 9, 7, 2, m], [0, 7, 0, 9, 0, 1, CR], [2, 2, 2, 5, 1, 0, s], [3, 4, 2, 3, 1, 0, s]] },
  box: { n: 'Little box', g: 'small', k: 'small', w: 9, d: 9, h: 7, ho: 10, mat: 'paper', op: 'lid', cost: [1, 0, 0], c: [['#e0a27a', '#d9573f'], ['#8fc4b4', '#3f7d6c'], ['#b9c6e8', '#33559f'], ['#f3c6a0', '#d9a13f'], ['#f0b8cc', '#b8707a']], sf: [[3, 1, 1, 7, 7, 5, 1], [7, 0, 0, 9, 9, 30, 0]],
    b: (m, s, o) => isO(o) ? [[0, 0, 0, 9, 1, 5, m], [0, 1, 0, 1, 8, 5, m], [1, 1, 0, 7, 7, 3, dk(m, .4)], [0, 0, 5, 9, 1, 5, s]] : [[0, 0, 0, 9, 9, 5, m], [0, 0, 5, 9, 9, 2, s], [4, 0, 7, 1, 9, 0, CR], [0, 4, 7, 9, 1, 0, CR]],
    over: [(m, s, o) => isO(o) ? [[8, 1, 0, 1, 8, 5, m], [1, 8, 0, 7, 1, 5, m]] : []] },
  dish: { n: 'Bowl', g: 'small', k: 'small', w: 7, d: 7, h: 3, mat: 'clink', cost: [1, 0, 0], c: [['#7fb8e8', 0], [CR, 0], ['#e0a27a', 0], ['#8fc4b4', 0]], sf: [[1, 0, 0, 7, 7, 30]], b: m => [[2, 2, 0, 3, 3, 1, m], [1, 0, 1, 5, 7, 2, m], [0, 1, 1, 7, 5, 2, m], [1, 1, 3, 5, 5, 0, dk(m)]] },
  cushion: { n: 'Floor cushion', g: 'small', k: 'small', w: 11, d: 11, h: 4, mat: 'soft', cost: [0, 1, 0], c: cloth, sf: [[4, 0, 0, 11, 11, 30]], b: (m, s) => [[1, 0, 0, 9, 11, 3, m], [0, 1, 0, 11, 9, 3, m], [1, 1, 3, 9, 9, 1, m], [5, 5, 4, 1, 1, 0, s], [2, 2, 4, 1, 1, 0, s], [8, 2, 4, 1, 1, 0, s], [2, 8, 4, 1, 1, 0, s], [8, 8, 4, 1, 1, 0, s]] },
  pie: { n: 'Pie', g: 'small', k: 'small', w: 8, d: 8, h: 3, mat: 'clink', act: 'steam', cost: [0, 0, 1], c: [['#e0a24f', '#b0483f'], ['#e0a24f', '#5b4a9f'], ['#d9a86c', '#d98a3a']], b: (m, s) => [[1, 0, 0, 6, 8, 2, GR], [0, 1, 0, 8, 6, 2, GR], [1, 1, 2, 6, 6, 1, m], [2, 2, 3, 1, 4, 0, s], [4, 2, 3, 1, 4, 0, s], [2, 3, 3, 4, 1, 0, m]] }
};
Object.assign(IT, NEWT);
/* one surprise box for every cabin, so there is something to open and stack */
const XBOX = ['chest', 'box', 'box', 'box', 'novel', 'novel', 'dish', 'dish', 'dish', 'mug', 'fridge', 'pie', 'side', 'cup', 'nstand', 'laptop', 'cushion', 'cushion'];
