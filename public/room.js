/* Isometric cabin: the items, how they are drawn, and how they are placed.
   Loaded before the script in index.html, whose helpers it uses once running.
   Units are "axis pixels": x runs down-right, y runs down-left, z goes up.
   Every item is a list of boxes [x, y, z, width, depth, height, colour]. */

const WALLH = 64;
const W1 = '#a86d45', W2 = '#754a33', W3 = '#cf9463', WW = '#e8dcc8', CR = '#fff4dc', INK = '#1d1420', GR = '#8b8c9c', YL = '#ffd35c', G1 = '#4f9468', G2 = '#3f7d56', G3 = '#6fb07a';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const snap = (v, s) => Math.round(v / s) * s;
const shadeC = new Map();
const shade = (hex, k) => { const key = hex + k; if (!shadeC.has(key)) shadeC.set(key, 'rgb(' + [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).map(v => clamp(Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)), 0, 255)) + ')'); return shadeC.get(key) };

/* ---------- items ----------
   k: floor, small (floor or on top of things), wall, rug
   sf: surfaces small things can sit on: [z, x, y, w, d, headroom]
   c: colour choices; b(main, second, state): boxes
   cost: [pine, stardust, embers]; q: [test, how to unlock it] */
const legs = (w, d, h, m, i = 0) => [[i, i, 0, 2, 2, h, m], [w - 2 - i, i, 0, 2, 2, h, m], [i, d - 2 - i, 0, 2, 2, h, m], [w - 2 - i, d - 2 - i, 0, 2, 2, h, m]];
const cnt = (f, ty) => f.stars.filter(s => s.ty === ty).length;
const woods = [[W1, '#8e3b3a'], [WW, '#3f7d6c'], [W2, '#33559f'], [W3, '#d9a13f']];
const cloth = [['#b0483f', '#e0a83c'], ['#3f7d6c', '#e8dcc8'], ['#33559f', '#8fb0e8'], ['#d9a13f', '#8e3b3a'], ['#b8707a', '#fff4dc']];
const disc = (n, rings) => rings.flatMap(([r, col]) => { const o = []; for (let v = 0; v < n; v++) { const q = r * r - (v + .5 - n / 2) ** 2; if (q > 0) { const h = Math.round(Math.sqrt(q)); o.push([n / 2 - h, v, 0, h * 2, 1, 0, col]) } } return o });

const IT = {
  /* furniture */
  bed: { n: 'Bed', g: 'big', k: 'floor', w: 22, d: 34, h: 18, mat: 'soft', cost: [4, 1, 0], c: woods, sf: [[10, 1, 14, 20, 17, 22]], b: (m, s) => [[0, 0, 0, 22, 2, 18, m], [0, 2, 0, 22, 30, 5, m], [0, 32, 0, 22, 2, 9, m], [1, 2, 5, 20, 30, 4, '#efe6d6'], [4, 3, 9, 14, 7, 3, '#fffaf0'], [1, 13, 9, 20, 19, 1, s], [1, 17, 10, 20, 2, 0, CR], [1, 27, 10, 20, 2, 0, CR]] },
  desk: { n: 'Writing desk', g: 'big', k: 'floor', w: 28, d: 13, h: 15, mat: 'wood', cost: [4, 0, 0], c: woods, sf: [[15, 0, 0, 28, 13, 30]], b: m => [...legs(28, 13, 13, m), [17, 1, 5, 8, 11, 8, m], [19, 12, 9, 4, 0, 1, YL], [0, 0, 13, 28, 13, 2, m]] },
  chair: { n: 'Chair', g: 'big', k: 'floor', w: 10, d: 10, h: 18, mat: 'wood', cost: [2, 0, 0], c: woods, sf: [[10, 1, 2, 8, 8, 14]], b: (m, s) => [...legs(10, 10, 7, m), [0, 0, 7, 10, 10, 2, m], [0, 0, 9, 2, 2, 9, m], [8, 0, 9, 2, 2, 9, m], [0, 0, 14, 10, 2, 3, m], [1, 2, 9, 8, 7, 1, s]] },
  arm: { n: 'Armchair', g: 'big', k: 'floor', w: 18, d: 17, h: 17, mat: 'soft', cost: [2, 0, 2], c: cloth, sf: [[8, 4, 6, 10, 11, 16]], b: (m, s) => [[0, 0, 0, 18, 17, 6, m], [0, 0, 6, 18, 5, 11, m], [0, 5, 6, 4, 12, 5, m], [14, 5, 6, 4, 12, 5, m], [4, 5, 6, 10, 12, 2, s]] },
  shelf: { n: 'Open shelf', g: 'big', k: 'floor', w: 24, d: 10, h: 42, mat: 'wood', cost: [5, 0, 1], c: woods, sf: [[3, 2, 1, 20, 9, 12], [16, 2, 1, 20, 9, 12], [29, 2, 1, 20, 9, 12], [42, 0, 0, 24, 10, 12]], b: m => [[0, 0, 0, 24, 1, 41, W2], [0, 1, 2, 24, 9, 1, m]], over: [0, 13, 26].map(z => m => [[0, 8, z, 2, 2, 15, m], [22, 8, z, 2, 2, 15, m], [0, 1, z + 15, 24, 9, 1, m]]) },
  table: { n: 'Low table', g: 'big', k: 'floor', w: 20, d: 14, h: 8, mat: 'wood', cost: [2, 0, 0], c: woods, sf: [[8, 0, 0, 20, 14, 30]], b: m => [...legs(20, 14, 6, m, 1), [0, 0, 6, 20, 14, 2, m]] },
  stool: { n: 'Stool', g: 'big', k: 'floor', w: 10, d: 10, h: 9, mat: 'wood', cost: [1, 0, 0], c: woods, sf: [[9, 0, 0, 10, 10, 30]], b: m => [...legs(10, 10, 7, m, 1), [0, 0, 7, 10, 10, 2, m]] },
  chest: { n: 'Trunk', g: 'big', k: 'floor', w: 20, d: 12, h: 11, mat: 'wood', cost: [3, 0, 0], c: woods, sf: [[11, 0, 0, 20, 12, 30]], b: m => [[0, 0, 0, 20, 12, 7, m], [0, 0, 7, 20, 12, 4, m], [3, 12, 0, 2, 0, 11, GR], [15, 12, 0, 2, 0, 11, GR], [3, 0, 11, 2, 12, 0, GR], [15, 0, 11, 2, 12, 0, GR], [9, 12, 5, 2, 0, 3, YL], [0, 12, 7, 20, 0, 1, INK]] },
  pouf: { n: 'Pouf', g: 'big', k: 'floor', w: 14, d: 14, h: 7, mat: 'soft', cost: [1, 1, 0], c: cloth, sf: [[7, 1, 1, 12, 12, 30]], b: (m, s) => [[1, 0, 1, 12, 14, 5, m], [0, 1, 1, 14, 12, 5, m], [1, 1, 6, 12, 12, 1, m], [6, 1, 7, 2, 12, 0, s], [1, 6, 7, 12, 2, 0, s]] },
  stove: { n: 'Wood stove', g: 'big', k: 'floor', w: 14, d: 14, h: WALLH - 1, mat: 'metal', cost: [2, 0, 1], hearth: 1, c: [['#565b7c', 0], ['#7a3b34', 0], ['#3f6b5c', 0]], sf: [[21, 1, 5, 12, 8, 14]], b: (m, s, o) => [...legs(14, 13, 3, INK), [0, 0, 3, 14, 13, 17, m], [0, 0, 20, 14, 13, 1, m], [5, 1, 21, 4, 3, WALLH - 22, '#3a3d55'], [3, 13, 6, 8, 0, 9, INK], ...(o[0] > 0 ? [[4, 13, 6, 6, 0, 2 + +o[0] * 1.6 | 0, '#e2542b'], [5 + (+o[1] || 0), 13, 6, 3, 0, 1 + +o[0], '#ffb14a']] : []), [12, 13, 9, 1, 0, 3, YL]] },
  hearth: { n: 'Stone fireplace', g: 'big', k: 'floor', w: 28, d: 10, h: 36, mat: 'stone', cost: [4, 0, 3], hearth: 1, q: [f => f.stage > 3, 'Comes with the well-worn cabin'], c: [['#85809a', W1], ['#a5705c', W2], ['#6f8479', WW]], sf: [[36, 0, 0, 28, 10, 18]], b: (m, s, o) => [[0, 0, 0, 28, 9, 34, m], ...[[2, 4], [21, 8], [3, 14], [22, 20], [2, 24], [11, 27], [18, 30], [22, 1], [4, 30]].map(([u, z], i) => [u, 9, z, 4, 0, 2, i % 2 ? '#6a6580' : '#9a96ad']), [7, 9, 1, 14, 0, 17, INK], [8, 9, 18, 12, 0, 2, '#9a96ad'], ...(o[0] > 0 ? [[8, 9, 1, 12, 0, 3 + +o[0] * 2, '#d8432a'], [10 - (+o[1] || 0), 9, 1, 8, 0, 3 + o[0] * 3, '#ff8a2f'], [12 + (+o[1] || 0), 9, 1, 4, 0, 2 + o[0] * 2, YL]] : [[9, 9, 1, 10, 0, 2, W2]]), [0, 0, 34, 28, 10, 2, s]] },
  lamp: { n: 'Floor lamp', g: 'big', k: 'floor', w: 8, d: 8, h: 34, mat: 'metal', act: 'light', lz: 27, cost: [1, 1, 0], c: [['#e8b45a', W2], ['#d9573f', INK], ['#6fa58f', W2], ['#fff4dc', INK]], b: (m, s, o) => [[1, 1, 0, 6, 6, 1, s], [3, 3, 1, 2, 2, 24, s], [1, 1, 24, 6, 6, 9, o === '1' ? '#ffe9b0' : m], [0, 0, 24, 8, 8, 5, o === '1' ? '#ffdf94' : m]] },
  plant: { n: 'Big plant', g: 'big', k: 'floor', w: 10, d: 10, h: 26, mat: 'clink', cost: [1, 1, 0], c: [['#c8694a', 0], [CR, 0], ['#33559f', 0]], b: m => [[2, 2, 0, 6, 6, 5, m], [1, 1, 5, 8, 8, 2, m], [4, 4, 7, 2, 2, 8, G2], [0, 3, 11, 5, 4, 2, G1], [5, 1, 13, 5, 4, 2, G3], [2, 5, 15, 5, 5, 2, G1], [1, 1, 17, 4, 5, 2, G3], [4, 3, 19, 5, 5, 3, G1], [3, 3, 22, 4, 4, 3, G3]] },
  tele: { n: 'Telescope', g: 'big', k: 'floor', w: 11, d: 12, h: 24, mat: 'metal', cost: [2, 3, 2], q: [f => f.links.length > 2, 'Draw 3 lines between stars'], c: [['#d9a13f', W2], ['#5b86ff', INK], ['#d9573f', INK]], b: (m, s) => [[0, 2, 0, 1, 1, 12, s], [10, 2, 0, 1, 1, 12, s], [5, 11, 0, 1, 1, 12, s], [1, 3, 5, 9, 1, 1, s], [4, 5, 11, 3, 3, 3, s], [4, 8, 13, 3, 4, 3, INK], [4, 5, 15, 3, 4, 3, m], [4, 2, 17, 3, 4, 4, m], [3, 0, 19, 5, 3, 5, m]] },
  /* small things */
  tlamp: { n: 'Table lamp', g: 'small', k: 'small', w: 6, d: 6, h: 11, mat: 'clink', act: 'light', lz: 8, cost: [0, 1, 0], c: [['#e8b45a', '#33559f'], ['#d9573f', CR], ['#6fa58f', W2]], b: (m, s, o) => [[1, 1, 0, 4, 4, 1, s], [2, 2, 1, 2, 2, 4, s], [0, 0, 5, 6, 6, 5, o === '1' ? '#ffe9b0' : m]] },
  lantern: { n: 'Lantern', g: 'small', k: 'small', w: 6, d: 6, h: 10, mat: 'metal', act: 'light', lz: 4, cost: [1, 0, 1], c: [['#59608a', 0], ['#b0483f', 0], ['#3f7d6c', 0]], b: (m, s, o) => [[0, 0, 0, 6, 6, 2, m], [1, 1, 2, 4, 4, 4, o === '1' ? '#ffe08a' : '#6d7596'], [0, 0, 6, 6, 6, 1, m], [1, 1, 7, 4, 4, 1, m], [2, 2, 8, 2, 2, 2, GR]] },
  candle: { n: 'Candle', g: 'small', k: 'small', w: 5, d: 5, h: 8, mat: 'clink', act: 'light', lz: 6, lr: 26, cost: [0, 1, 0], c: [['#b9c6e8', CR], ['#d9a13f', '#f3a6c0'], ['#6fa58f', '#e8dcc8']], b: (m, s, o) => [[0, 0, 0, 5, 5, 1, m], [1, 1, 1, 3, 3, 4, s], ...(o === '1' ? [[2, 2, 5, 1, 1, 3, '#ffb14a']] : [[2, 2, 5, 1, 1, 1, INK]])] },
  mug: { n: 'Mug', g: 'small', k: 'small', w: 5, d: 4, h: 4, mat: 'clink', cost: [0, 1, 0], c: [['#d9573f', 0], [CR, 0], ['#5b86ff', 0], ['#6fa58f', 0]], b: m => [[0, 0, 0, 4, 4, 4, m], [1, 1, 4, 2, 2, 0, '#5b3526'], [4, 1, 1, 1, 2, 2, m]] },
  kettle: { n: 'Kettle', g: 'small', k: 'small', w: 9, d: 6, h: 9, mat: 'metal', act: 'steam', cost: [1, 0, 1], c: [['#3f8f9a', 0], ['#d9573f', 0], ['#d9a13f', 0]], b: m => [[0, 0, 0, 6, 6, 5, m], [1, 1, 5, 4, 4, 1, m], [2, 2, 6, 2, 2, 2, INK], [6, 2, 3, 2, 2, 2, m], [8, 2, 4, 1, 2, 2, m]] },
  books: { n: 'Stack of books', g: 'small', k: 'small', w: 9, d: 7, h: 6, mat: 'paper', cost: [0, 1, 0], c: [['#33559f', '#d9573f'], ['#3f7d6c', '#d9a13f'], ['#8e3b3a', '#b9c6e8']], b: (m, s) => [[0, 0, 0, 9, 7, 2, m], [9, 1, 0, 0, 6, 1, CR], [1, 1, 2, 8, 6, 2, s], [0, 1, 4, 7, 5, 2, '#fff4dc']] },
  row: { n: 'Row of books', g: 'small', k: 'small', w: 13, d: 6, h: 9, mat: 'paper', cost: [0, 2, 0], c: [['#d9573f', '#33559f'], ['#6fa58f', '#d9a13f'], ['#b8707a', '#85809a']], b: (m, s) => [[0, 0, 0, 3, 6, 9, m], [3, 0, 0, 2, 6, 7, CR], [5, 0, 0, 3, 6, 8, s], [8, 0, 0, 2, 6, 9, YL], [10, 0, 0, 3, 6, 7, m], [1, 6, 5, 1, 0, 2, YL], [6, 6, 2, 1, 0, 4, CR]] },
  fern: { n: 'Little fern', g: 'small', k: 'small', w: 6, d: 6, h: 9, mat: 'clink', cost: [1, 0, 0], c: [['#c8694a', 0], [CR, 0], ['#5b86ff', 0]], b: m => [[1, 1, 0, 4, 4, 4, m], [0, 2, 4, 3, 3, 2, G1], [3, 0, 4, 3, 4, 2, G3], [1, 3, 5, 4, 3, 2, G3], [2, 2, 7, 2, 2, 2, G1]] },
  bear: { n: 'Old bear', g: 'small', k: 'small', w: 7, d: 7, h: 11, mat: 'soft', cost: [0, 2, 1], c: [['#a5703f', '#e0b98a'], ['#d9cbb5', '#fff4dc'], ['#8f86b5', '#d8d2ee']], b: (m, s) => [[1, 1, 0, 5, 4, 5, m], [0, 4, 0, 2, 3, 2, m], [5, 4, 0, 2, 3, 2, m], [2, 5, 1, 3, 0, 3, s], [1, 0, 5, 5, 5, 4, m], [0, 1, 8, 2, 2, 2, m], [5, 1, 8, 2, 2, 2, m], [2, 5, 5, 3, 1, 2, s], [2, 5, 7, 1, 0, 1, INK], [4, 5, 7, 1, 0, 1, INK]] },
  crate: { n: 'Record crate', g: 'small', k: 'small', w: 12, d: 9, h: 9, mat: 'wood', cost: [2, 1, 0], c: woods, b: m => [[0, 0, 0, 12, 9, 5, m], [0, 9, 2, 12, 0, 1, W2], ...['#d9573f', YL, '#5b86ff', CR, '#6fa58f'].map((q, i) => [1 + i * 2, 1, 5, 2, 7, 2 + i % 2, q])] },
  turn: { n: 'Turntable', g: 'small', k: 'small', w: 13, d: 10, h: 6, mat: 'wood', act: 'music', cost: [2, 2, 3], q: [f => cnt(f, 'fun') > 1, 'Add 2 funny memories'], c: [[W1, '#d9573f'], ['#3a3d55', '#5b86ff'], [WW, '#3f7d6c']], b: (m, s, o) => [[0, 0, 0, 13, 10, 3, m], [2, 1, 3, 6, 8, 1, INK], [1, 2, 3, 8, 6, 1, INK], [4, 4, 4, 2, 2, 0, s], [10, 1, 3, 2, 2, 2, '#b9c6e8'], ...(o === '1' ? [[8, 6, 5, 3, 1, 1, '#b9c6e8'], [10, 3, 5, 1, 4, 1, '#b9c6e8']] : [[10, 3, 4, 1, 6, 1, '#b9c6e8']])] },
  cat: { n: 'Visiting cat', g: 'small', k: 'small', w: 12, d: 7, h: 8, mat: 'soft', act: 'cat', cost: [0, 2, 2], q: [f => cnt(f, 'pet') > 0, 'Add a pet memory'], c: [['#d98a4a', '#fff4dc'], ['#4a4658', '#8b8c9c'], ['#efe6d6', '#d98a4a'], ['#8b8c9c', '#efe6d6']], b: (m, s) => [[0, 0, 0, 9, 6, 4, m], [1, 1, 4, 7, 4, 1, m], [2, 1, 5, 1, 4, 0, s], [5, 1, 5, 1, 4, 0, s], [7, 1, 2, 4, 5, 4, m], [8, 1, 6, 1, 1, 2, m], [8, 5, 6, 1, 1, 2, m], [11, 2, 4, 0, 1, 1, INK], [11, 4, 4, 0, 1, 1, INK], [11, 3, 3, 0, 1, 1, '#f3a6c0'], [0, 6, 0, 6, 1, 2, m], [5, 6, 0, 2, 1, 2, s]] },
  globe: { n: 'Snow globe', g: 'small', k: 'small', w: 6, d: 6, h: 9, mat: 'clink', cost: [0, 3, 0], c: [[W2, 0], ['#8e3b3a', 0], ['#33559f', 0]], b: m => [[0, 0, 0, 6, 6, 2, m], [1, 0, 2, 4, 6, 4, '#a9c4f0'], [0, 1, 2, 6, 4, 4, '#a9c4f0'], [1, 1, 6, 4, 4, 1, '#d5e2fb'], [2, 6, 2, 2, 0, 3, G2], [1, 6, 2, 4, 0, 1, '#ffffff'], [6, 2, 3, 0, 1, 1, '#ffffff'], [6, 3, 5, 0, 1, 1, '#ffffff']] },
  /* walls and rugs */
  window: { n: 'Window', g: 'wall', k: 'wall', w: 20, d: 4, h: 22, mat: 'wood', act: 'curtain', cost: [3, 1, 0], c: [[W3, '#a8443c'], [WW, '#3f7d6c'], [W2, '#d9a13f'], [W1, '#33559f']], b: (m, s, o) => [[0, 0, 0, 20, 2, 22, m], [2, 2, 2, 16, 0, 18, '#1f2f6e'], [2, 2, 2, 16, 0, 7, '#4a5b98'], [2, 2, 2, 16, 0, 3, '#c6d1f0'], ...[[4, 15], [7, 12], [13, 17], [15, 11], [12, 13]].map(([u, z]) => [u, 2, z, 1, 0, 1, '#ffffff']), [9, 2, 2, 2, 0, 18, m], [2, 2, 11, 16, 0, 1, m], [0, 2, 0, 20, 2, 1, m], ...(o === '1' ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [i * 2, 2, 1, 2, 1 + i % 2, 20, s]) : [[0, 2, 1, 2, 2, 20, s], [2, 2, 3, 1, 1, 18, s], [18, 2, 1, 2, 2, 20, s], [17, 2, 3, 1, 1, 18, s]]), [0, 2, 21, 20, 2, 1, m]] },
  wshelf: { n: 'Wall shelf', g: 'wall', k: 'wall', w: 24, d: 9, h: 5, mat: 'wood', cost: [2, 0, 0], c: woods, sf: [[5, 0, 0, 24, 9, 14]], b: m => [[3, 0, 0, 1, 5, 3, INK], [20, 0, 0, 1, 5, 3, INK], [0, 0, 3, 24, 9, 2, m]] },
  pic: { n: 'Painting', g: 'wall', k: 'wall', w: 14, d: 1, h: 11, mat: 'wood', cost: [1, 2, 0], c: [[W3, '#7aa7c7'], [INK, '#e0a27a'], [WW, '#8f86b5']], b: (m, s) => [[0, 0, 0, 14, 1, 11, m], [1, 1, 1, 12, 0, 9, s], [1, 1, 1, 12, 0, 3, G2], [3, 1, 4, 5, 0, 2, '#59708f'], [4, 1, 6, 3, 0, 1, '#59708f'], [10, 1, 7, 2, 0, 2, YL]] },
  chart: { n: 'Star chart', g: 'wall', k: 'wall', w: 15, d: 1, h: 18, mat: 'paper', cost: [0, 3, 0], c: [['#22306b', CR], ['#40264f', '#f3c6a0'], ['#1f4a4a', '#bfe6c8']], b: (m, s) => [[0, 0, 0, 15, 1, 18, s], [1, 1, 1, 13, 0, 16, m], ...[[3, 5], [5, 9], [8, 8], [11, 12], [9, 14], [4, 13], [12, 4]].map(([u, z]) => [u, 1, z, 1, 0, 1, YL]), ...[[4, 7], [6, 8], [7, 9], [9, 9], [10, 11], [10, 13]].map(([u, z]) => [u, 1, z, 1, 0, 1, '#8fa0d8'])] },
  clock: { n: 'Clock', g: 'wall', k: 'wall', w: 10, d: 2, h: 10, mat: 'clink', cost: [1, 0, 1], c: [[W2, 0], ['#d9573f', 0], ['#3f7d6c', 0]], b: m => [[1, 0, 0, 8, 1, 10, m], [0, 0, 1, 10, 1, 8, m], [2, 1, 1, 6, 0, 8, CR], [1, 1, 2, 8, 0, 6, CR], [5, 1, 5, 1, 0, 3, INK], [5, 1, 5, 3, 0, 1, INK]] },
  lights: { n: 'String lights', g: 'wall', k: 'wall', w: 36, d: 1, h: 8, mat: 'clink', act: 'light', lz: 3, lr: 34, cost: [0, 3, 1], q: [f => f.stars.length > 4, 'Add 5 memories'], c: [[0, 0], [1, 0], [2, 0]], b: (m, s, o) => { const P = [[YL, '#ff7a5c', '#8fd0a0', '#7fb0ff'], ['#ffe9b0', '#ffe9b0'], ['#ff9fbd', '#fff4dc']][m], r = []; for (let i = 0; i < 12; i++) { const z = 6 - Math.round(Math.sin((i % 6) / 6 * Math.PI) * 3); r.push([i * 3, 0, z, 3, 0, 1, INK], [i * 3 + 1, 0, z - 2, 1, 1, 2, o === '1' ? P[i % P.length] : '#6d7596']) } return r } },
  flags: { n: 'Bunting', g: 'wall', k: 'wall', w: 35, d: 1, h: 7, mat: 'soft', cost: [0, 2, 0], c: cloth, b: (m, s) => { const r = []; for (let i = 0; i < 7; i++) { const q = [m, CR, s][i % 3]; r.push([i * 5, 0, 6, 5, 0, 1, INK], [i * 5, 0, 4, 4, 0, 2, q], [i * 5 + 1, 0, 2, 2, 0, 2, q]) } return r } },
  rug: { n: 'Woven rug', g: 'wall', k: 'rug', w: 36, d: 24, h: 0, mat: 'soft', cost: [0, 2, 0], c: cloth, b: (m, s) => [[0, 0, 0, 36, 24, 0, CR], [1, 0, 0, 34, 24, 0, m], [4, 3, 0, 28, 18, 0, s], [6, 5, 0, 24, 14, 0, m], [14, 8, 0, 8, 8, 0, CR], [16, 10, 0, 4, 4, 0, s]] },
  round: { n: 'Round rug', g: 'wall', k: 'rug', w: 34, d: 34, h: 0, mat: 'soft', cost: [0, 3, 0], c: cloth, b: (m, s) => disc(34, [[17, m], [14, s], [12, m], [7, CR], [5, s]]) },
  runner: { n: 'Runner', g: 'wall', k: 'rug', w: 44, d: 12, h: 0, mat: 'soft', cost: [0, 2, 0], c: cloth, b: (m, s) => [[0, 0, 0, 44, 12, 0, m], ...[2, 10, 18, 26, 34, 40].map(u => [u, 0, 0, 2, 12, 0, s]), [0, 0, 0, 44, 1, 0, CR], [0, 11, 0, 44, 1, 0, CR]] },
  /* keepsakes, one kind for each kind of memory */
  k_tri: { n: 'Trophy', g: 'keep', k: 'small', w: 6, d: 6, h: 9, mat: 'metal', c: [[YL, W2], ['#cdd6ea', W2]], b: (m, s) => [[1, 1, 0, 4, 4, 2, s], [2, 2, 2, 2, 2, 2, m], [1, 1, 4, 4, 4, 5, m], [0, 2, 5, 1, 2, 3, m], [5, 2, 5, 1, 2, 3, m], [2, 5, 6, 2, 0, 2, '#ffffff']] },
  k_unr: { n: 'Unsent letter', g: 'keep', k: 'small', w: 10, d: 7, h: 1, mat: 'paper', c: [['#e6dcff', '#8a5fc4'], [CR, '#b0483f']], b: (m, s) => [[0, 0, 0, 10, 7, 1, m], [4, 2, 1, 3, 3, 0, s], [1, 1, 1, 2, 1, 0, GR]] },
  k_fun: { n: 'Rubber duck', g: 'keep', k: 'small', w: 8, d: 6, h: 8, mat: 'soft', c: [[YL, '#ff7a35'], ['#ff9fbd', '#d9573f'], ['#8fd0a0', '#ff7a35']], b: (m, s) => [[0, 0, 0, 7, 6, 3, m], [0, 1, 3, 2, 4, 1, m], [3, 1, 3, 4, 4, 4, m], [7, 2, 4, 1, 2, 1, s], [7, 1, 5, 0, 1, 1, INK], [7, 4, 5, 0, 1, 1, INK]] },
  k_sec: { n: 'Lockbox', g: 'keep', k: 'small', w: 10, d: 7, h: 6, mat: 'metal', c: [['#33559f', YL], ['#3f7d6c', YL], ['#6b3a5c', YL]], b: (m, s) => [[0, 0, 0, 10, 7, 4, m], [0, 0, 4, 10, 7, 2, m], [0, 7, 4, 10, 0, 1, INK], [4, 7, 2, 2, 0, 3, s]] },
  k_mil: { n: 'Framed photo', g: 'keep', k: 'wall', w: 13, d: 1, h: 14, mat: 'wood', c: [[W3, '#7aa7c7'], [INK, '#e0a27a'], [CR, '#8fb59a']], b: (m, s) => [[0, 0, 0, 13, 1, 14, m], [1, 1, 1, 11, 0, 12, CR], [2, 1, 3, 9, 0, 9, s], [2, 1, 3, 9, 0, 2, G2], [3, 1, 4, 3, 0, 4, '#d9573f'], [3, 1, 8, 3, 0, 2, '#e9b48c'], [7, 1, 4, 3, 0, 4, '#4c6fc4'], [7, 1, 8, 3, 0, 2, '#8a5a3c']] },
  k_pet: { n: 'Pet bowl', g: 'keep', k: 'small', w: 8, d: 8, h: 3, mat: 'clink', c: [['#ff9fbd', 0], ['#7fb0ff', 0], [YL, 0]], b: m => [[0, 1, 0, 8, 6, 3, m], [1, 0, 0, 6, 8, 3, m], [1, 1, 3, 6, 6, 0, '#754a33'], [3, 8, 1, 2, 0, 1, CR]] },
  parcel: { n: 'Moving box', g: '', k: 'floor', w: 16, d: 14, h: 12, mat: 'paper', c: [['#c9985f', 0]], b: (m, s, o) => o === '1' ? [[0, 0, 0, 16, 14, 9, m], [1, 1, 9, 14, 12, 0, '#5b3a22'], [0, 0, 9, 16, 1, 3, '#dcb07a'], [0, 1, 9, 1, 13, 3, '#dcb07a'], [4, 3, 9, 5, 5, 2, CR], [9, 6, 9, 4, 4, 1, '#d9573f'], [7, 14, 0, 2, 0, 9, '#ead2a0']] : [[0, 0, 0, 16, 14, 10, m], [7, 0, 10, 2, 14, 0, '#ead2a0'], [7, 14, 3, 2, 0, 7, '#ead2a0'], [11, 14, 2, 3, 0, 2, W2]] }
};
const KEEP = [1, 1, 0];
const speck = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v) };
const WALLS = [['Log', (s, z) => z % 8 === 0 ? '#573427' : z % 8 === 7 ? '#a87150' : (s * 7 + (z >> 3) * 31) % 53 === 0 ? '#744830' : '#8d5b3f'],
['Cream boards', (s, z) => z < 3 ? '#b9a184' : s % 7 === 0 ? '#c9b597' : '#e6d6bb'],
['Sage', (s, z) => z < 16 ? (z === 15 ? '#cfae85' : s % 6 === 0 ? '#80583c' : '#96694a') : (s % 8 === 3 && z % 8 === 4) || (s % 8 === 7 && z % 8 === 0) ? '#9dbda6' : '#6c9079'],
['Midnight', (s, z) => z < 3 ? '#1a2148' : speck(s, z) > .988 ? '#ffd35c' : speck(s, z) < .012 ? '#8fa0d8' : '#2f3c78'],
['Rose stripe', (s, z) => z < 14 ? (z === 13 ? '#fff4dc' : '#e6d6bb') : (s % 10) < 5 ? '#c07c80' : '#b06a70']];
const FLOORS = [['Oak', (x, y) => y % 7 === 0 ? '#7d5137' : (x + (y / 7 | 0) * 17) % 30 === 0 ? '#85573b' : '#a56f4b'],
['Dark pine', (x, y) => x % 7 === 0 ? '#40281f' : (y + (x / 7 | 0) * 13) % 26 === 0 ? '#462c22' : '#5f3d2d'],
['Checker', (x, y) => ((x / 10 | 0) + (y / 10 | 0)) % 2 ? '#e2d5c0' : '#6d8a86'],
['Slate', (x, y) => x % 12 === 0 || (y + ((x / 12 | 0) % 2) * 6) % 12 === 0 ? '#4b5170' : ((x / 12 | 0) * 5 + (y / 12 | 0) * 3) % 4 ? '#69708f' : '#757c9b']];

/* ---------- drawing ---------- */
const isoBox = (c, ox, oy, [u, v, z, a, b, h, col]) => {
  const sx = ox + u - v, sy = oy + (u + v) / 2 - z, tp = shade(col, .2), rt = shade(col, -.22);
  for (let x = -b; x < a; x++) {
    const X = x + .5, yb = X < a - b ? b + X / 2 : a - X / 2, t = Math.floor(sy + Math.abs(X) / 2 - h), m = Math.floor(sy + yb - h), e = Math.floor(sy + yb);
    if (m > t) { c.fillStyle = tp; c.fillRect(sx + x, t, 1, m - t) }
    if (e > m) { c.fillStyle = X < a - b ? col : rt; c.fillRect(sx + x, m, 1, e - m) }
  }
};
const flat = (c, sx, sy, a, b, col) => { c.fillStyle = col; for (let x = -b; x < a; x++) { const X = x + .5, t = Math.floor(sy + Math.abs(X) / 2), m = Math.floor(sy + (X < a - b ? b + X / 2 : a - X / 2)); if (m > t) c.fillRect(Math.round(sx + x), t, 1, m - t) } };
const spin = (u, v, a, b, W, D, r) => r === 1 ? [D - v - b, u, b, a] : r === 2 ? [W - u - a, D - v - b, a, b] : r === 3 ? [v, W - u - a, b, a] : r === 4 ? [v, u, b, a] : [u, v, a, b];
/* back-to-front order for boxes that do not overlap */
/* only boxes that cover each other on screen need an order */
const order = (L, g) => {
  const n = L.length, B = L.map(g), S2 = B.map(([x, y, z, a, b, h]) => [x - y - b, x + a - y, (x + y) / 2 - z - h, (x + y + a + b) / 2 - z]), inn = new Array(n).fill(0), next = L.map(() => []), done = new Array(n).fill(false), out = [];
  const bf = (p, q) => p[0] + p[3] <= q[0] || p[1] + p[4] <= q[1] || p[2] + p[5] <= q[2];
  for (let i = 0; i < n; i++)for (let j = i + 1; j < n; j++) { const a = S2[i], b = S2[j]; if (a[1] <= b[0] || b[1] <= a[0] || a[3] < b[2] || b[3] < a[2]) continue; const p = bf(B[i], B[j]), q = bf(B[j], B[i]); if (p && !q) { next[i].push(j); inn[j]++ } else if (q && !p) { next[j].push(i); inn[i]++ } }
  for (let k = 0; k < n; k++) { let pick = -1; for (let i = 0; i < n; i++)if (!done[i] && (pick < 0 || inn[i] < inn[pick])) { pick = i; if (!inn[i]) break } done[pick] = true; out.push(L[pick]); for (const j of next[pick]) inn[j]-- }
  return out
};
const sprites = new Map();
const sprite = (id, r, ci, st, part) => {
  const key = [id, r, ci, st, part].join(); if (sprites.has(key)) return sprites.get(key);
  const d = IT[id], col = d.c[ci % d.c.length], away = d.op && (r === 1 || r === 2), raw = typeof part === 'string' ? d.out[+part[1]](col[0], col[1], st) : part === undefined ? [...d.b(col[0], col[1], st), ...(away ? (d.over || []).flatMap(f => f(col[0], col[1], st)) : [])] : away ? [] : d.over[part](col[0], col[1], st);
  let B = raw.map(([u, v, z, a, b, h, q]) => { if (d.op && r === 3) u = d.w - u - a; const n = spin(u, v, a, b, d.w, d.d, r); return [n[0], n[1], z, n[2], n[3], h, q] });
  if (d.k !== 'rug' && !d.raw) B = order(B, b => b);
  const sw = r === 1 || r > 2, W = sw ? d.d : d.w, D = sw ? d.w : d.d, H = Math.max(1, ...B.map(b => b[2] + b[5])), xl = Math.max(0, ...B.map(b => b[1] - b[0] + b[4] - D), ...B.map(b => b[1] + b[4] - b[0] - D)), xr = Math.max(0, ...B.map(b => b[0] + b[3] - b[1] - W)), yt = Math.max(0, ...B.map(b => b[2] + b[5] - (b[0] + b[1]) / 2 - H)), yb = Math.max(0, ...B.map(b => (b[0] + b[3] + b[1] + b[4] - W - D) / 2 - b[2])), ax = D + 2 + Math.ceil(xl), ay = H + 2 + Math.ceil(yt), [v, c] = mk(W + D + 4 + Math.ceil(xl + xr), Math.ceil((W + D) / 2) + H + 5 + Math.ceil(yt + yb));
  B.forEach(b => isoBox(c, ax, ay, b));
  if (d.k !== 'rug' && part === undefined) {
    const m = c.getImageData(0, 0, v.width, v.height), w = v.width, A = i => m.data[i * 4 + 3];
    c.fillStyle = '#1d1420'; for (let y = 0; y < v.height; y++)for (let x = 0; x < w; x++) { const i = y * w + x; if (!A(i) && ((x && A(i - 1)) || (x < w - 1 && A(i + 1)) || (y && A(i - w)) || (y < v.height - 1 && A(i + w)))) c.fillRect(x, y, 1, 1) }
  }
  const px = c.getImageData(0, 0, v.width, v.height).data, [mv, mc] = mk(v.width, v.height); mc.drawImage(v, 0, 0); mc.globalCompositeOperation = 'source-in'; mc.fillStyle = '#fff'; mc.fillRect(0, 0, v.width, v.height);
  const o = { v, ax, ay, mv, tint: null, hit: (x, y) => x >= 0 && y >= 0 && x < v.width && y < v.height && px[((y | 0) * v.width + (x | 0)) * 4 + 3] > 0 };
  sprites.set(key, o); return o
};
const thumbs = new Map();
const thumb = (id, ci = 0, art) => { const k = id + ci + (art || ''); if (thumbs.has(k)) return thumbs.get(k); const st = art || (IT[id].act === 'light' ? '1' : IT[id].hearth ? '200' : '0'), s = sprite(id, 0, ci, st), [v, c] = mk(s.v.width, s.v.height + 2); c.drawImage(s.v, 0, 2); (IT[id].over || []).forEach((_, i) => { const o = sprite(id, 0, ci, st, i); c.drawImage(o.v, s.ax - o.ax, 2 + s.ay - o.ay) }); const u = { src: v.toDataURL(), w: v.width, h: v.height }; thumbs.set(k, u); return u };
const thumbImg = (id, ci, max, art) => { const t = thumb(id, ci, art), k = Math.min(3, max / t.w, max / t.h); return `<img alt="" src="${t.src}" width="${Math.round(t.w * k)}" height="${Math.round(t.h * k)}">` };

const shell = memo2((N, wi, fi) => {
  const [v, c] = mk(N * 2 + 12, WALLH + N + 16), ox = N + 6, oy = WALLH + 5, wf = WALLS[wi][1], ff = FLOORS[fi][1], dot = (x, y, q) => { c.fillStyle = q; c.fillRect(x, y, 1, 1) };
  for (let s = 0; s < N; s++)for (let z = 0; z < WALLH; z++) { const q = wf(s, z), y = Math.floor(oy + s / 2) - z - 1; dot(ox + s, y, q); dot(ox - s - 1, y, shade(q, -.16)) }
  for (let py = 0; py < N; py++)for (let px = -N; px < N; px++) { const X = px + .5, Y = (py + .5) * 2, x = (Y + X) / 2, y = (Y - X) / 2; if (x >= 0 && y >= 0 && x < N && y < N) dot(ox + px, oy + py, ff(x | 0, y | 0)) }
  for (let s = 0; s < N; s++) { const y = Math.floor(oy + s / 2); for (const x of [ox + s, ox - s - 1]) { dot(x, y - 1, '#4a2c22'); dot(x, y - 2, '#8a5a3c') } }
  for (let s = 0; s < N + 3; s++) { const y = Math.floor(oy + s / 2) - WALLH; for (const x of [ox + s, ox - s - 1]) { c.fillStyle = s % 9 === 8 ? '#a57651' : '#cf9463'; c.fillRect(x, y - 3, 1, 3) } }
  for (const x of [ox + N, ox - N - 1]) { const y = Math.floor(oy + N / 2) - WALLH; c.fillStyle = '#8a5a3c'; c.fillRect(x > ox ? x : x - 2, y, 3, WALLH + 5) }
  for (let x = -N; x < N; x++) { const X = x + .5, y = Math.floor(oy + N - Math.abs(X) / 2); c.fillStyle = X < 0 ? '#8a5a3c' : '#6b432f'; c.fillRect(ox + x, y, 1, 6); dot(ox + x, y, '#cf9463'); if ((x + N) % 13 === 0) { c.fillStyle = '#4a2c22'; c.fillRect(ox + x, y + 1, 1, 5) } }
  return { v, ax: ox, ay: oy }
});
function memo2(fn) { const m = new Map(); return (...a) => { const k = a.join(); if (!m.has(k)) m.set(k, fn(...a)); return m.get(k) } }

/* ---------- the room as data ---------- */
let RG = { ox: 0, oy: 0, N: 60, p: 3 }, sel = null, held = null, drawn = [], hist = [], bounce = {}, puffs = [], tipOn = 0;
const RM = () => F().room;
const roomN = f => (f.stage > 3 ? 96 : 72) + (f.ext || 0) * 12;
const EXT = [6, 0, 2], EXTMAX = 3;
const newRoom = () => ({ w: 0, f: 0, it: [], inv: [], n: 1 });
const dims = it => { const d = IT[it.d]; return it.r === 1 || it.r > 2 ? [d.d, d.w] : [d.w, d.d] };
const bb = it => { const d = IT[it.d], [w, b] = dims(it); return [it.x, it.y, it.z, w, b, d.k === 'rug' ? 1 : it.o && d.ho || d.h] };
/* surfaces: which exist right now, where they are, and what is inside something shut */
const sfOf = it => IT[it.d].sf || [], live = (q, it) => q[6] === undefined || (q[6] ? !!it.o && (it.r === 0 || it.r === 3) : !it.o);
const surf = (o, lv) => { const d = IT[o.d], q = sfOf(o)[lv], [u, v, a, b] = spin(d.op && o.r === 3 ? d.w - q[1] - q[3] : q[1], q[2], q[3], q[4], d.w, d.d, o.r); return { X0: o.x + u, Y0: o.y + v, a, b, z: o.z + q[0], top: o.z + q[0] + q[5] } };
/* remembered only for lists marked frozen, since the room's own list changes in place */
const froze = L => { const q = [...L]; q.memo = fact(q); return q }, fact = L => { if (L.memo) return L.memo; const by = new Map(L.map(o => [o.i, o])), hid = new Set(), anc = new Map(), top = new Map(); for (const it of L) { const A = []; let k = it, h = false, cap = WALLH; while (k.on) { const p = by.get(k.on); if (!p || A.includes(p.i)) break; const f = sfOf(p)[k.lv]; if (f) { if (!live(f, p)) h = true; cap = Math.min(cap, p.z + f[0] + f[5]) } A.push(p.i); k = p } anc.set(it.i, A); top.set(it.i, cap); if (h) hid.add(it.i) } return { by, hid, anc, top } };
const under = (it, L) => { const q = fact(L), A = []; let i = it.on; while (i) { A.push(i); const o = q.by.get(i); i = o && !A.includes(o.on) ? o.on : null } return A };
const clash = (a, b) => a[0] < b[0] + b[3] && b[0] < a[0] + a[3] && a[1] < b[1] + b[4] && b[1] < a[1] + a[4] && a[2] < b[2] + b[5] && b[2] < a[2] + a[5];
/* the room an open drawer takes up in front of its furniture */
const exOf = it => { const d = IT[it.d]; if (!d.ex || !it.o) return null; const [u, v, z, a, b, h] = d.ex, q = spin(it.r === 3 ? d.w - u - a : u, v, a, b, d.w, d.d, it.r); return [it.x + q[0], it.y + q[1], it.z + z, q[2], q[3], h] };
const free = (it, others, hh) => { const a = bb(it), ax = exOf(it), rug = IT[it.d].k === 'rug', q = fact(others), A = under(it, others); if (hh) a[5] = hh; return others.every(o => o.i === it.i || A.includes(o.i) || q.anc.get(o.i).includes(it.i) || (IT[o.d].k === 'rug') !== rug || q.hid.has(o.i) || !(clash(a, bb(o)) || ax && clash(ax, bb(o)) || o.o && IT[o.d].ex && clash(a, exOf(o)))) };
const kidsOf = (it, L) => { const out = [], q = [it.i]; while (q.length) { const i = q.shift(); for (const k of L) if (k.on === i && !out.includes(k)) { out.push(k); q.push(k.i) } } return out };
const NEAR = (() => { const a = []; for (let i = -6; i < 7; i++)for (let j = -6; j < 7; j++)a.push([i, j]); return a.sort((p, q) => p[0] ** 2 + p[1] ** 2 - q[0] ** 2 - q[1] ** 2) })();

/* what the finger is over: a wall, the top of something, or the floor, with the item's outline there */
const aim = (it, px, py, others, hh) => {
  const d = IT[it.d], N = RG.N, [w, dd] = dims(it);
  if (d.k === 'wall') { const L = px < RG.ox, o = Math.abs(px - RG.ox), s = clamp(snap(o - d.w / 2, 4), 0, N - d.w), z = clamp(snap(RG.oy + o / 2 - py - d.h / 2, 4), 4, WALLH - d.h); if (o > N + 24) return null; return { k: 'wall', cell: 4, L, s, z, raw: { ...it, on: null, lv: 0, r: L ? 4 : 0, x: L ? 0 : s, y: L ? s : 0, z } } }
  const inv = z => { const X = px - RG.ox, Y = (py + z - RG.oy) * 2; return [(Y + X) / 2, (Y - X) / 2] };
  if (d.k === 'small') {
    let best = null; const q = fact(others);
    for (const o of others) { if (q.hid.has(o.i)) continue; sfOf(o).forEach((f, lv) => { if (!live(f, o)) return; const g = surf(o, lv), [x, y] = inv(g.z), m = IT[o.d].k === 'small' ? 1 : 2, fits = w <= g.a && dd <= g.b, turn = !fits && !(held && held.kids.length) && dd <= g.a && w <= g.b; if (!fits && !turn || g.z + hh > Math.min(g.top, q.top.get(o.i))) return; if (x < g.X0 - m || y < g.Y0 - m || x > g.X0 + g.a + m || y > g.Y0 + g.b + m) return; if (!best || g.z > best.z) best = { ...g, x, y, o, lv, turn } }) }
    /* a book that only fits sideways turns itself */
    if (best) { const g = best, [W, D] = g.turn ? [dd, w] : [w, dd], x = clamp(g.X0 + snap(g.x - W / 2 - g.X0, 3), g.X0, g.X0 + g.a - W), y = clamp(g.Y0 + snap(g.y - D / 2 - g.Y0, 3), g.Y0, g.Y0 + g.b - D); return { k: 'surf', cell: 3, X0: g.X0, Y0: g.Y0, a: g.a, b: g.b, z: g.z, raw: { ...it, r: g.turn ? (it.r + 1) % 4 : it.r, on: g.o.i, lv: g.lv, x, y, z: g.z } } }
  }
  const [x, y] = inv(0), c = d.k === 'small' ? 3 : 4; if (x < -26 || y < -26 || x > N + 28 || y > N + 28) return null;
  return { k: 'floor', cell: c, X0: 0, Y0: 0, a: N, b: N, z: 0, raw: { ...it, on: null, lv: 0, z: 0, x: clamp(snap(x - w / 2, c), 0, N - w), y: clamp(snap(y - dd / 2, c), 0, N - dd) } }
};
/* the nearest clear place to that, or null */
const land1 = (it, p, others, hh, reach) => { const q = p.raw, d = IT[it.d], [w, dd] = dims(q); for (const [i, j] of NEAR.slice(0, reach || (p.k === 'wall' ? 90 : p.k === 'surf' ? 60 : 26))) { const t = p.k === 'wall' ? (() => { const a = clamp(p.s + i * 4, 0, RG.N - d.w); return { ...q, x: p.L ? 0 : a, y: p.L ? a : 0, z: clamp(p.z + j * 4, 4, WALLH - d.h) } })() : { ...q, x: clamp(q.x + i * p.cell, p.X0, p.X0 + p.a - w), y: clamp(q.y + j * p.cell, p.Y0, p.Y0 + p.b - dd) }; if (free(t, others, hh)) return t } return null };
/* a sensible home for something you tapped instead of dragged: furniture goes to the walls, small things onto surfaces */
const anywhere = (it, others) => {
  others = froze(others);
  const d = IT[it.d], N = RG.N, seq = (max, mid) => { const a = []; for (let i = 0; i <= max; i += 2)a.push(i); return mid ? a.sort((p, q) => Math.abs(p - max / 2) - Math.abs(q - max / 2)) : a }, ok = q => free(q, others) ? q : null, F0 = fact(others);
  if (d.k === 'wall') { for (const z of [26, 36, 16, 44, 8]) for (const s of seq(N - d.w, 1)) for (const r of [0, 4]) { const q = ok({ ...it, r, x: r ? 0 : s, y: r ? s : 0, z: Math.min(z, WALLH - d.h), on: null, lv: 0 }); if (q) return q } return null }
  if (d.k === 'small') for (const o of others) { if (IT[o.d].k === 'small' || F0.hid.has(o.i)) continue; for (let lv = 0; lv < sfOf(o).length; lv++) { if (!live(sfOf(o)[lv], o)) continue; const g = surf(o, lv); if (d.w > g.a || d.d > g.b || g.z + d.h > g.top) continue; for (const x of seq(g.a - d.w)) for (const y of seq(g.b - d.d, 1)) { const q = ok({ ...it, r: 0, x: g.X0 + x, y: g.Y0 + y, z: g.z, on: o.i, lv }); if (q) return q } } }
  if (d.k === 'floor') for (const s of seq(N - d.w)) for (const r of [0, 3]) { const q = ok({ ...it, r, x: r ? 0 : s, y: r ? s : 0, z: 0, on: null, lv: 0 }); if (q) return q }
  const mid = d.k === 'rug', back = a => mid ? seq(a, 1) : d.k === 'small' ? seq(a).reverse() : seq(a);
  for (const r of d.k === 'floor' ? [0, 3] : [0]) { const [w, dd] = r ? [d.d, d.w] : [d.w, d.d]; for (const y of back(N - dd)) for (const x of back(N - w)) { const q = ok({ ...it, r, x, y, z: 0, on: null, lv: 0 }); if (q) return q } }
  return null
};
const change = fn => { const r = RM(); hist.push(JSON.stringify(r)); if (hist.length > 40) hist.shift(); fn(r); save(); panel() };
const takeAway = (r, it) => { for (const q of [it, ...kidsOf(it, r.it)]) { r.it = r.it.filter(o => o.i !== q.i); r.inv.unshift({ d: q.d, c: q.c, m: q.m, s: q.s, a: q.a }) } };
/* keep a saved room legal: nothing outside the walls */
const tidy = f => { const N = roomN(f), r = f.room; for (const it of [...r.it]) { const [x, y, , w, d] = bb(it); if (x + w > N || y + d > N) { if (it.d === 'parcel') { it.x = Math.min(it.x, N - w); it.y = Math.min(it.y, N - d) } else takeAway(r, it) } } };
const BOXES = { 3: ['window', 'bed', 'rug', 'lamp', 'table', 'mug', 'books', 'chair', 'fern', 'stove', 'candle'], 4: ['desk', 'shelf', 'round', 'row', 'tlamp', 'lights', 'pic', 'kettle', 'plant', 'bear'] };
const putParcel = (f, id, items) => { const r = f.room, N = roomN(f), it = { i: id, d: 'parcel', c: 0, r: 0, z: 0, x: 0, y: 0, on: null, lv: 0, items }; const c = []; for (let x = 0; x <= N - 16; x += 4)for (let y = 0; y <= N - 14; y += 4)c.push([x, y]); c.sort((a, b) => Math.hypot(a[0] - N * .62, a[1] - N * .62) - Math.hypot(b[0] - N * .62, b[1] - N * .62)); const L = froze(r.it); for (const [x, y] of c) { it.x = x; it.y = y; if (free(it, L)) break } r.it.push(it) };
const deliver = f => { f.room = f.room || newRoom(); f.got = f.got || {}; for (const s of [3, 4]) if (f.stage >= s && !f.got[s]) { f.got[s] = 1; putParcel(f, 'p' + s, [...BOXES[s]]) } if (f.stage > 2 && !f.got.x1) { f.got.x1 = 1; putParcel(f, 'px1', [...XBOX]) } };
const fixLevels = f => { const by = new Map(f.room.it.map(o => [o.i, o])); for (const k of f.room.it) { const p = k.on && by.get(k.on); if (!p) continue; const i = sfOf(p).findIndex(q => Math.abs(p.z + q[0] - k.z) < 1); if (i >= 0) k.lv = i; if (!sfOf(p)[k.lv]) continue; const g = surf(p, k.lv), [w, d] = dims(k), dx = clamp(k.x, g.X0, Math.max(g.X0, g.X0 + g.a - w)) - k.x, dy = clamp(k.y, g.Y0, Math.max(g.Y0, g.Y0 + g.b - d)) - k.y, dz = g.z - k.z; if (dx || dy || dz) for (const q of [k, ...kidsOf(k, f.room.it)]) { q.x += dx; q.y += dy; q.z += dz } } };

/* ---------- painting the room ---------- */
/* the camera looks at a point in the room (x, y from the back corner) at a zoom of z screen pixels per art pixel */
let CAM = { z: 0, x: 0, y: 0, f: '' }, goal = null, gestT = 0, lastPt = null;
const camBox = (v, f) => { const W = v.clientWidth, H = v.clientHeight, N = roomN(f), top = 70, av = Math.max(80, H - $('#cabPanel').offsetHeight - top), fit = Math.max(.8, Math.min(W / (N * 2 + 12), av / (WALLH + N + 16))); return { W, N, top, av, fit, max: Math.max(6, fit * 2.5), mid: (N - WALLH + 4) / 2, home: clamp(av / (WALLH + N + 18), fit, fit * 1.5), cx: W / 2, cy: top + av / 2 } };
const camClamp = (c, b) => { c.z = clamp(c.z, b.fit, b.max); const hx = Math.max(0, b.N + 10 - b.W / 2 / c.z), hy = Math.max(0, (b.N + WALLH + 20) / 2 - b.av / 2 / c.z); c.x = clamp(c.x, -hx, hx); c.y = clamp(c.y, b.mid - hy, b.mid + hy); return c };
const zoomAt = (z, px, py, soft) => { const b = camBox($('#cvCab'), F()), c = { ...(goal && soft ? goal : CAM) }, z0 = c.z; z = clamp(z, b.fit, b.max); c.x += (px - b.cx) / z0 - (px - b.cx) / z; c.y += (py - b.cy) / z0 - (py - b.cy) / z; c.z = z; camClamp(c, b); gestT = performance.now(); if (soft && !still) goal = c; else { goal = null; Object.assign(CAM, c) } };
const panBy = (dx, dy) => { goal = null; CAM.x -= dx / CAM.z; CAM.y -= dy / CAM.z; camClamp(CAM, camBox($('#cvCab'), F())); gestT = performance.now() };
const zoomBtn = k => { const b = camBox($('#cvCab'), F()), z = (goal || CAM).z; if (k) zoomAt(z * k, b.cx, b.cy, 1); else { goal = { ...CAM, z: z > b.fit * 1.05 ? b.fit : b.home, x: 0, y: b.mid }; if (still) { Object.assign(CAM, goal); goal = null } gestT = performance.now() } };
/* bring something that just landed off screen into view */
const lookAt = it => { const b = camBox($('#cvCab'), F()), [w, d] = dims(it), x = it.x - it.y + (w - d) / 2, y = (it.x + it.y) / 2 - it.z + (w + d) / 4 - 6; if (Math.abs(x - CAM.x) * CAM.z > b.W / 2 - 40 || Math.abs(y - CAM.y) * CAM.z > b.av / 2 - 30) { goal = camClamp({ ...CAM, x, y }, b); gestT = performance.now() } };
const fitRoom = (v, f) => {
  const b = camBox(v, f), key = f.id + b.N;
  if (CAM.f !== key) { CAM = { z: b.home, x: 0, y: b.mid, f: key }; goal = null }
  if (goal) { const k = .28; CAM.x += (goal.x - CAM.x) * k; CAM.y += (goal.y - CAM.y) * k; CAM.z += (goal.z - CAM.z) * k; gestT = performance.now(); if (Math.abs(goal.z - CAM.z) < .01 && Math.hypot(goal.x - CAM.x, goal.y - CAM.y) < .3) { Object.assign(CAM, goal); goal = null } }
  if (held && lastPt) { const r = v.getBoundingClientRect(), x = held.rel ? held.px * RG.p : lastPt[0] - r.left, y = held.rel ? held.py * RG.p : lastPt[1] - r.top, m = 44, s = 5, dx = x < m ? s : x > b.W - m ? -s : 0, dy = y < b.top + 24 ? s : y > b.top + b.av - 34 && y < b.top + b.av ? -s : 0; if (dx || dy) { panBy(dx, dy) } }
  camClamp(CAM, b); const w = Math.max(40, Math.round(b.W / CAM.z)), p = b.W / w, h = Math.round(v.clientHeight / p); if (v.width !== w || v.height !== h) { v.width = w; v.height = h }
  RG = { p, N: b.N, ox: Math.round(w / 2 - CAM.x), oy: Math.round(b.cy / p - CAM.y) };
  if (held && lastPt) { const r = v.getBoundingClientRect(); carry((lastPt[0] - r.left) / p, (lastPt[1] - r.top) / p) }
};
const lightCv = mkLazy();
function mkLazy() { let q; return (w, h) => { if (!q) { const v = document.createElement('canvas'); q = [v, v.getContext('2d')] } if (q[0].width !== w || q[0].height !== h) { q[0].width = w; q[0].height = h } return q } }
const isoAt = (x, y, z) => [Math.round(RG.ox + x - y), Math.round(RG.oy + (x + y) / 2 - z)];
const stateOf = (it, L, t) => { const d = IT[it.d]; return d.pic ? it.a : d.hearth ? `${Math.max(0, L)}${t * 6 & 1}${it.o ? 1 : 0}` : it.d === 'parcel' ? (it.open ? '1' : '0') : d.op ? (it.o ? '1' : '0') : d.act === 'light' ? (it.s === 0 ? '0' : '1') : String(it.s || 0) };
const paintRoom = (c, w, h, f, t) => {
  const r = f.room, L = lvl(f), N = RG.N;
  const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#060a22'); bg.addColorStop(1, '#141d4c'); c.fillStyle = bg; c.fillRect(0, 0, w, h); dust(c, w, h, RG.ox, RG.oy + N, 260, rot(today()), .5, t);
  const sh = shell(N, r.w, r.f); c.drawImage(sh.v, RG.ox - sh.ax, RG.oy - sh.ay);
  const L0 = froze(held ? r.it.filter(o => o.i !== held.it.i && !held.ids.has(o.i)) : r.it), F0 = fact(L0);
  drawn = []; const lights = [];
  const one = (it, part) => {
    const d = IT[it.d], st = stateOf(it, L, t), s = sprite(it.d, it.r, it.c || 0, st, part), b = bounce[it.i], k = b && !still ? Math.max(0, 1 - (t - b) / .28) : 0, [x, y] = isoAt(it.x, it.y, it.z), dy = Math.round(-Math.abs(Math.sin(k * 7)) * k * 4);
    if (part === undefined && sel === it.i && !held) for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.drawImage(s.mv, x - s.ax + i, y - s.ay + dy + j);
    c.drawImage(s.v, x - s.ax, y - s.ay + dy); drawn.push([it, x - s.ax, y - s.ay + dy, s]);
    if (part === undefined) { const [W, D] = dims(it); if (d.act === 'light' && it.s !== 0 || d.ol && it.o) lights.push([x + (W - D) / 2, y + (W + D) / 4 - (d.lz || 6) + dy, d.lr || 46, it.d === 'candle' ? .8 + .1 * Math.sin(t * 9 + it.x) : .9]); if (d.hearth && L > 0) lights.push([x + (W - D) / 2 + (it.r === 0 ? -6 : it.r === 3 ? 8 : 0), y + (W + D) / 4 - 4, 30 + L * 12 + (it.o ? 16 : 0), .75 + .08 * Math.sin(t * 8)]) }
  };
  const shadow = (it, m) => { const [W, D] = dims(it), [x, y] = isoAt(it.x - m, it.y - m, it.z); flat(c, x, y, W + m * 2, D + m * 2, '#0000002e') };
  /* things inside others are drawn with them; everything else, open drawers and doors too, is sorted on its own */
  const nest = new Map(), isIn = it => { if (nest.has(it.i)) return nest.get(it.i); const p = it.on && F0.by.get(it.on); let v = false; if (p) { const q = sfOf(p)[it.lv]; v = isIn(p) || !!(q && q[6]) || it.z < p.z + bb(p)[5] } nest.set(it.i, v); return v };
  const kidsIn = (it, out) => L0.filter(o => o.on === it.i && !F0.hid.has(o.i) && isIn(o) && (IT[it.d].exLv !== undefined && o.lv === IT[it.d].exLv) === !!out);
  const each = K => order(K, bb).forEach(k => { shadow(k, 0); one(k); inside(k) });
  const inside = it => { const K = kidsIn(it), ov = IT[it.d].over || [], n = Math.max(ov.length, ...K.map(k => k.lv + 1), 0); for (let l = 0; l < n; l++) { each(K.filter(k => k.lv === l)); if (ov[l]) one(it, l) } };
  L0.filter(o => IT[o.d].k === 'rug').forEach(o => one(o));
  const units = []; for (const it of L0) { if (IT[it.d].k === 'rug' || F0.hid.has(it.i) || isIn(it)) continue; units.push({ it, box: bb(it) }); const e = exOf(it); if (e) units.push({ it, box: e, ex: 1 }) }
  order(units, u => u.box).forEach(({ it, ex }) => { if (ex) { one(it, 'o0'); each(kidsIn(it, 1)); one(it, 'o1') } else { if (IT[it.d].k !== 'wall') shadow(it, it.on ? 0 : 1); one(it); inside(it) } });
  /* light: a dark blue room, opened up by whatever is lit */
  const [lv, lc] = lightCv(w, h); lc.globalCompositeOperation = 'source-over'; lc.fillStyle = '#a3a9dc'; lc.fillRect(0, 0, w, h); lc.globalCompositeOperation = 'lighter';
  for (const [x, y, R0, a] of lights) { const g = lc.createRadialGradient(x, y, 1, x, y, R0); g.addColorStop(0, `rgba(255,205,130,${a})`); g.addColorStop(.45, `rgba(200,140,70,${a * .6})`); g.addColorStop(1, 'rgba(120,70,20,0)'); lc.fillStyle = g; lc.fillRect(x - R0, y - R0, R0 * 2, R0 * 2) }
  c.globalCompositeOperation = 'multiply'; c.drawImage(lv, 0, 0); c.globalCompositeOperation = 'source-over';
  for (const [x, y, R0, a] of lights) { const g = c.createRadialGradient(x, y, 0, x, y, R0 * .5); g.addColorStop(0, `rgba(255,200,110,${a * .28})`); g.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = g; c.fillRect(x - R0, y - R0, R0 * 2, R0 * 2) }
  if (held) { paintGrid(c, L0); paintHeld(c, L, t) }
  for (const it of L0) if (it.d === 'window' && it.s === 2 && Math.random() < .09) puffs.push({ k: 'w', x: it.x, y: it.y, z: it.z + 8, l: it.r === 4, t, q: Math.random() * 14 });
  for (const it of L0) if (IT[it.d].act === 'music' && it.s && Math.random() < .05) puffs.push({ k: 'n', x: it.x, y: it.y, z: it.z + 8, t, q: Math.random() * 9 });
  puffs = puffs.filter(p => t - p.t < 1.8 && t >= p.t - 1); for (const p of puffs) { const a = (t - p.t) / 1.8; if (a < 0) continue; let [x, y] = p.k === 'w' ? isoAt(p.x + (p.l ? 4 + a * 14 : p.q + 2), p.y + (p.l ? p.q + 2 : 4 + a * 14), p.z - a * p.z * .8) : isoAt(p.x + 3, p.y + 3, p.z + a * 18); x += Math.round(Math.sin(a * 6 + p.q) * 3); c.globalAlpha = 1 - a; if (p.k === 'h') { R(c, x - 2, y, 2, 2, '#ff8fb0'); R(c, x + 1, y, 2, 2, '#ff8fb0'); R(c, x - 1, y + 1, 3, 2, '#ff8fb0'); R(c, x, y + 3, 1, 1, '#ff8fb0') } else if (p.k === 'n') { R(c, x, y - 4, 1, 5, YL); R(c, x + 1, y - 4, 2, 1, YL); R(c, x - 2, y, 3, 2, YL) } else if (p.k === 's') R(c, x, y, 2, 2, '#e6ecfb'); else if (p.k === 'w') R(c, x, y, 1, 1, '#ffffff'); else { R(c, x - 1, y, 3, 1, YL); R(c, x, y - 1, 1, 3, YL) } c.globalAlpha = 1 }
  air(c, w, 0, season(), t)
};
/* the patch of grid under your finger, filled edge to edge like tiles: pale is open, red is taken, green is where it lands */
const TONE = { free: ['255,244,220', .2, .52], bad: ['255,62,42', .42, .78], good: ['120,255,165', .56, .96], part: ['255,195,75', .55, .92], hit: ['255,52,34', .62, .98] };
const paintGrid = (c, L0) => {
  const p = held.pl; if (!p) return; const it = held.to || p.raw, good = !!held.to, d = IT[it.d], q = fact(L0), A = under(p.raw, L0), rug = d.k === 'rug', C = p.cell, hh = held.hh, seen = new Map();
  const block = L0.filter(o => !A.includes(o.i) && !q.hid.has(o.i) && (IT[o.d].k === 'rug') === rug).flatMap(o => rug || !exOf(o) ? [bb(o)] : [bb(o), exOf(o)]);
  const tile = (i, j, box, foot, f) => { const k = i * 1000 + j; let v = seen.get(k); if (v === undefined) { const bad = block.some(b => clash(box, b)), [rgb, a, b] = TONE[foot ? good ? 'good' : bad ? 'hit' : 'part' : bad ? 'bad' : 'free'], n = ((i + j) & 1 ? b : a) * (foot ? 1 : f); v = n < .04 ? '' : `rgba(${rgb},${n.toFixed(2)})`; seen.set(k, v) } return v };
  /* paint in runs of one colour, so tiles meet exactly */
  const run = (x, y, n, v, down) => { if (v) { c.fillStyle = v; down ? c.fillRect(x, y, 1, n) : c.fillRect(x, y, n, 1) } };
  if (p.k === 'wall') {
    const s0 = p.L ? it.y : it.x, R0 = 20, N = RG.N, cs = s0 + d.w / 2, cz = it.z + d.h / 2;
    for (let s = Math.max(0, s0 - R0); s < Math.min(N, s0 + d.w + R0); s++) {
      const base = Math.floor(RG.oy + (s + .5) / 2), x = p.L ? RG.ox - s - 1 : RG.ox + s, i = Math.floor(s / C), S = i * C;
      for (let j = Math.max(0, Math.floor((it.z - R0) / C)); j * C < Math.min(WALLH, it.z + d.h + R0); j++) { const z = j * C, f = clamp(1.15 - Math.max(Math.abs(S + C / 2 - cs) - d.w / 2, Math.abs(z + C / 2 - cz) - d.h / 2) / R0, 0, 1); run(x, base - Math.min(WALLH, z + C), Math.min(WALLH, z + C) - z, tile(i, j, p.L ? [0, S, z, d.d, C, C] : [S, 0, z, C, d.d, C], S < s0 + d.w && S + C > s0 && z < it.z + d.h && z + C > it.z, f), 1) }
    } return
  }
  const [w, dd] = dims(it), R0 = p.k === 'floor' ? 26 : 15, cx = it.x + w / 2, cy = it.y + dd / 2, X1 = p.X0 + p.a, Y1 = p.Y0 + p.b, ax = Math.max(p.X0, it.x - R0), bx = Math.min(X1, it.x + w + R0), ay = Math.max(p.Y0, it.y - R0), by = Math.min(Y1, it.y + dd + R0);
  const at = (px, py) => { const X = px + .5 - RG.ox, Y = (py + .5 + p.z - RG.oy) * 2, x = (Y + X) / 2, y = (Y - X) / 2; if (x < ax || y < ay || x >= bx || y >= by) return ''; const i = Math.floor((x - p.X0) / C), j = Math.floor((y - p.Y0) / C), u = p.X0 + i * C, v = p.Y0 + j * C, a = Math.min(C, X1 - u), b = Math.min(C, Y1 - v); return tile(i, j, [u, v, p.z, a, b, rug ? 1 : hh], u < it.x + w && u + a > it.x && v < it.y + dd && v + b > it.y, clamp(1.15 - Math.max(Math.abs(u + a / 2 - cx) - w / 2, Math.abs(v + b / 2 - cy) - dd / 2) / R0, 0, 1)) };
  const l = Math.floor(RG.ox + ax - by) - 1, r = Math.ceil(RG.ox + bx - ay) + 1, t = Math.floor(RG.oy + (ax + ay) / 2 - p.z) - 1, b = Math.ceil(RG.oy + (bx + by) / 2 - p.z) + 1;
  for (let y = t; y <= b; y++) { let from = l, v = ''; for (let x = l; x <= r + 1; x++) { const n = x > r ? '' : at(x, y); if (n !== v) { run(from, y, x - from, v); from = x; v = n } } }
};
const redOf = s => { if (!s.tint) { const [v, c] = mk(s.v.width, s.v.height); c.drawImage(s.v, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#ff4a3588'; c.fillRect(0, 0, v.width, v.height); s.tint = v } return s.tint };
/* what you carry is drawn see-through, as one piece, so the grid shows behind it */
const heldCv = mkLazy(), edgeCv = mkLazy(), HELD = .5;
const paintHeld = (main, L, t) => {
  const [hv, c] = heldCv(main.canvas.width, main.canvas.height); c.clearRect(0, 0, hv.width, hv.height);
  const b = held.to || held.pl && held.pl.raw, base = b ? b : held.it, K = held.kids.map(k => ({ ...k, x: k.x + base.x - held.it.x, y: k.y + base.y - held.it.y, z: k.z + base.z - held.it.z })), all = [base, ...K], q = fact(all); const wall = IT[held.it.d].k === 'wall'; let ox = 0, oy = wall ? 0 : -3;
  if (!b) { const [W, D] = dims(base), [x, y] = isoAt(base.x, base.y, base.z); ox = Math.round(held.px - x - (W - D) / 2); oy = Math.round(held.py - y - (W + D) / 4) }
  const one = (it, part) => { const s = sprite(it.d, it.r, it.c || 0, stateOf(it, L, t), part), [x, y] = isoAt(it.x, it.y, it.z); c.drawImage(held.to ? s.v : redOf(s), x - s.ax + ox, y - s.ay + oy) };
  const go = it => { one(it); const k = all.filter(o => o.on === it.i && !q.hid.has(o.i)), ov = IT[it.d].over || [], n = Math.max(ov.length, ...k.map(o => o.lv + 1), 0); for (let l = 0; l < n; l++) { order(k.filter(o => o.lv === l), bb).forEach(go); if (ov[l]) one(it, l) } }; go(base);
  main.globalAlpha = HELD; main.drawImage(hv, 0, 0); main.globalAlpha = 1;
  const [ev, e] = edgeCv(hv.width, hv.height); e.globalCompositeOperation = 'source-over'; e.clearRect(0, 0, ev.width, ev.height); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) e.drawImage(hv, i, j); e.globalCompositeOperation = 'source-in'; e.fillStyle = held.to ? '#fff4dc' : '#ff6a55'; e.fillRect(0, 0, ev.width, ev.height); e.globalCompositeOperation = 'destination-out'; e.drawImage(hv, 0, 0); main.drawImage(ev, 0, 0)
};
const puff = (k, it, n = 5) => { for (let i = 0; i < n; i++)puffs.push({ k, x: it.x + (i * 5) % 7, y: it.y + (i * 3) % 5, z: it.z + IT[it.d].h, t: clock() + i * .12, q: i * 2 }) };
const pickAt = (x, y) => { for (let i = drawn.length - 1; i >= 0; i--) { const [it, a, b, s] = drawn[i]; if (s.hit(x - a, y - b)) return it } for (let i = drawn.length - 1; i >= 0; i--) { const [it, a, b, s] = drawn[i]; if (IT[it.d].k !== 'rug') for (const [p, q] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) if (s.hit(x - a + p, y - b + q)) return it } return null };

/* ---------- the panel under the room ---------- */
const matHTML = () => S.mat.map((n, i) => `<span>${matImg(i)}${n}<i class="sr"> ${MATN[i]}</i></span>`).join('');
const panel = () => {
  const f = F(); if (!f || !f.room) return; const r = f.room, it = r.it.find(o => o.i === sel), m = it && it.m && f.stars.find(s => s.id === it.m);
  $('#cabP').innerHTML = matHTML(); $('#undo').disabled = !hist.length;
  if (it && it.d !== 'parcel') { const d = IT[it.d]; $('#tray').className = 'tools'; $('#tray').innerHTML = `<p>${m ? esc(say(m, f.name)) + '. <small>' + ym(m.day, 1) + '</small>' : d.pic && artOf(it.a) ? `“${esc(artOf(it.a).w)},” drawn by ${artOf(it.a).by === 'me' ? 'you' : esc(f.name)}. <small>${ym(artOf(it.a).day, 1)}</small>` : d.n} <small>${moveOn ? 'Drag any empty spot to move it.' : d.op ? `Tap to ${it.o ? 'close' : 'open'}.` : d.act === 'light' ? `Tap to turn ${it.s === 0 ? 'on' : 'off'}.` : d.act === 'music' ? `Tap to turn ${it.s ? 'off' : 'on'}.` : ''}</small></p><div>${!moveOn ? `${it.d === 'tele' ? '<button data-a="sky">Look up</button>' : ''}<button data-a="moveit">Move it</button><button data-a="desel">Done</button></div>` : `${d.k === 'wall' ? '' : '<button data-a="turnit">Turn</button>'}<button data-a="paint">Color</button><button data-a="away">Put away</button><button data-a="desel">Done</button></div>`}` }
  else { const box = r.it.find(o => o.d === 'parcel'); $('#tray').className = r.inv.length ? 'has' : ''; $('#tray').innerHTML = r.inv.length ? r.inv.map((q, n) => `<button data-n="${n}" aria-label="Place ${IT[q.d].n}">${thumbImg(q.d, q.c || 0, 72, q.a)}</button>`).join('') : `<p>${box ? 'There’s a box to unpack. Tap it, or drag something out.' : r.it.length ? 'Everything has a place. Craft something new?' : 'Empty room. Craft something to put in it.'}</p>` }
};

/* ---------- hands ---------- */
const lift = (it, src, px, py, off, touch) => { const r = RM(), K = src === 'room' ? kidsOf(it, r.it) : [], d = IT[it.d]; if (d.ex && it.o) it = { ...it, o: 0 }; held = { it, kids: K, ids: new Set(K.map(k => k.i)), src, off, touch, px, py, to: null, pl: null, hh: d.k === 'small' ? Math.max(bb(it)[5], ...K.map(k => k.z + bb(k)[5] - it.z)) : bb(it)[5] }; sel = null; fx(d.mat, 1) };
const carry = (px, py) => { const L = froze(RM().it.filter(o => o.i !== held.it.i && !held.ids.has(o.i))); held.px = px + held.off[0]; held.py = py + held.off[1] - (held.touch && !held.rel ? Math.round(Math.min(56, (held.far || 0) * 1.4) / RG.p) : 0); held.pl = aim(held.it, held.px, held.py, L, held.hh); const to = held.pl && land1(held.it, held.pl, L, held.hh), k = to && [to.x, to.y, to.z, to.on].join(); if (k && k !== held.key && held.key) fx('tick'); held.key = k; held.to = to };
const drop = away => {
  const h = held; held = null; if (!h) return; const mat = IT[h.it.d].mat;
  if (away && h.src === 'room') { change(r => takeAway(r, r.it.find(o => o.i === h.it.i))); fx('paper'); return }
  if (!h.to || away) { if (h.src === 'parcel') { change(r => { popParcel(r, h.pid); r.inv.unshift({ d: h.it.d, c: h.it.c }) }) } panel(); fx('paper', 1); if (!away) toast(IT[h.it.d].k === 'wall' ? 'No space there. Try a clear bit of wall.' : 'No space there.'); return }
  change(r => {
    const to = { ...h.to }; if (h.src === 'tray') r.inv.splice(h.n, 1); if (h.src === 'parcel') popParcel(r, h.pid);
    if (h.src === 'room') { const o = r.it.find(q => q.i === h.it.i), dx = to.x - o.x, dy = to.y - o.y, dz = to.z - o.z; for (const k of kidsOf(o, r.it)) { k.x += dx; k.y += dy; k.z += dz; bounce[k.i] = clock() } Object.assign(o, to) } else { to.i = 'i' + r.n++; r.it.push(to); h.it.i = to.i }
    bounce[to.i] = clock()
  }); fx(mat); try { navigator.vibrate?.(8) } catch { }
};
const popParcel = (r, id) => { const p = r.it.find(o => o.d === 'parcel' && (!id || o.i === id)); if (!p) return null; const d = p.items.shift(); p.open = 1; bounce[p.i] = clock(); if (!p.items.length) { r.it = r.it.filter(o => o !== p); later(500, () => { fx('chime'); toast('That box is empty. Nice place.') }) } return d };
const nudgeSel = (dx, dy, dz) => { const r = RM(), it = r.it.find(o => o.i === sel); if (!it) return; const wall = IT[it.d].k === 'wall', K = kidsOf(it, r.it), N = RG.N, [w, d] = dims(it), p = it.on && r.it.find(o => o.i === it.on), g = p ? surf(p, it.lv) : { X0: 0, Y0: 0, a: N, b: N }; const q = { ...it, x: it.x + (wall && it.r === 4 ? 0 : dx), y: it.y + (wall ? (it.r === 4 ? dx : 0) : dy), z: it.z + (wall ? dz : 0) }; if (q.x < g.X0 || q.y < g.Y0 || q.x + w > g.X0 + g.a || q.y + d > g.Y0 + g.b || q.z < 0 || q.z + IT[it.d].h > WALLH || !free(q, r.it)) { fx('paper', 1); return } change(() => { K.forEach(k => { k.x += q.x - it.x; k.y += q.y - it.y; k.z += q.z - it.z }); Object.assign(it, q); bounce[it.i] = clock() }); fx(IT[it.d].mat, 1) };
/* what a tap does: open, shut, switch, steam, purr */
/* two modes. Move off: taps use things and nothing can shift. Move on: taps select, drags rearrange, nothing gets used. */
let moveOn = false, toldMove = false, lastUse = { i: '', t: 0 };
const setMove = (on, keep) => { moveOn = !!on; if (!keep) sel = null; const b = $('#moveT'); b.setAttribute('aria-pressed', moveOn); b.textContent = moveOn ? 'Move: on' : 'Move: off'; if (F() && view === 'cabin') panel() };
const useItem = it => {
  const d = IT[it.d], r = RM(); bounce[it.i] = clock();
  if (d.op) { if (!it.o && r.it.some(k => k.on === it.i && (sfOf(it)[k.lv] || [])[6] === 0)) { toast('Take things off the top first.'); fx('wood', 1); return } if (!it.o && d.ex && !free({ ...it, o: 1 }, r.it)) { toast(`Something’s in the way of the ${d.op === 'door' ? 'door' : 'drawer'}.`); fx('wood', 1); return } it.o = it.o ? 0 : 1; fx(d.op, !it.o); if (it.m && it.o) puff('x', it, 6) }
  else if (d.act === 'light') { it.s = it.s === 0 ? 1 : 0; fx('click') } else if (d.act === 'curtain') { it.s = ((it.s || 0) + 1) % 3; fx(it.s === 2 ? 'slide' : 'soft') } else if (d.act === 'music') { it.s = it.s ? 0 : 1; fx('click'); music() }
  else if (d.act === 'steam') { puff('s', it, it.d === 'kettle' ? 10 : 5); fx(it.d === 'kettle' ? 'kettle' : 'soft', 1) } else if (d.act === 'shake') { puff('s', it, 12); fx('chime') } else if (d.act === 'squeak') { puff('h', it, 2); fx('squeak') } else if (d.act === 'chime') fx('chime'); else if (d.act === 'cat') { puff('h', it, 4); fx('purr') } else if (it.m) { puff('x', it, 6); fx('chime') } else fx(d.mat, 1)
};
const roomTap = it => {
  if (!it) { sel = null; panel(); return }
  if (it.d === 'parcel') { change(r => { const d = popParcel(r, it.i); r.inv.unshift({ d, c: r.n % 3 }) }); fx('paper'); sel = null; panel(); $('#tray').scrollLeft = 0; return }
  sel = it.i; if (moveOn) { bounce[it.i] = clock(); fx(IT[it.d].mat, 1) } else { /* a quick double tap counts once, or it would open and shut in one go */ const n = performance.now(); if (lastUse.i === it.i && n - lastUse.t < 380) { lastUse.t = n; return } lastUse = { i: it.i, t: n }; useItem(it) } save(); panel()
};
const roomHands = () => {
  const v = $('#cvCab'), tray = $('#tray'); let g = null;
  const at = e => { const q = v.getBoundingClientRect(); return [(e.clientX - q.left) / RG.p, (e.clientY - q.top) / RG.p] }, over = e => !(held && held.rel) && e.clientY > $('#cabPanel').getBoundingClientRect().top + (e.pointerType === 'mouse' ? 6 : 58);
  /* one finger moves things, or the view if it starts on empty space; two fingers zoom and pan.
     Only with Move on: drags pick things up, and with something selected a drag on any empty spot steers it. */
  const pts = new Map(); let pinch = null; const two = () => { const [a, b] = [...pts.values()]; return { d: Math.max(12, Math.hypot(a[0] - b[0], a[1] - b[1])), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 } };
  const loc = (x, y) => { const q = v.getBoundingClientRect(); return [x - q.left, y - q.top] };
  v.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); try { v.setPointerCapture(e.pointerId) } catch { } if (held) return; if (pts.size === 2) { g = null; pinch = two(); return } if (pts.size > 2) return; const [x, y] = at(e); g = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, it: pickAt(x, y), px: x, py: y } });
  v.addEventListener('pointermove', e => {
    if (pts.has(e.pointerId)) pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch) { if (pts.size < 2) return; const n = two(), [mx, my] = loc(n.x, n.y); panBy(n.x - pinch.x, n.y - pinch.y); zoomAt(CAM.z * n.d / pinch.d, mx, my); pinch = n; return }
    if (!g) { if (e.pointerType === 'mouse' && !held) { const [x, y] = at(e), o = pickAt(x, y); v.style.cursor = !o ? 'default' : moveOn || o.d === 'parcel' ? 'grab' : 'pointer' } return } if (e.pointerId !== g.id) return; const [x, y] = at(e);
    if (!held && !g.pan && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 6) {
      const touch = e.pointerType !== 'mouse', box = g.it && g.it.d === 'parcel', s = moveOn && sel && RM().it.find(o => o.i === sel), own = g.it && (box || moveOn && IT[g.it.d].k !== 'rug') && !(s && g.it.i === s.i) ? g.it : null, it = own || s || null; if (!moveOn && g.it && !box && IT[g.it.d].k !== 'rug' && !toldMove) { toldMove = true; toast('Turn on Move to rearrange things.') }
      if (!it) g.pan = 1;
      else if (it.d === 'parcel') lift({ i: 'new', d: it.items[0], c: 0, r: 0, x: 0, y: 0, z: 0 }, 'parcel', x, y, [0, 0], touch), held.pid = it.i;
      else { const o = RM().it.find(q => q.i === it.i); if (!o) { g = null; return } const [W, D] = dims(o), [sx, sy] = isoAt(o.x, o.y, o.z), cx = IT[o.d].k === 'wall' ? [sx + (o.r === 4 ? -1 : 1) * IT[o.d].w / 2, sy + IT[o.d].w / 4 - IT[o.d].h / 2] : [sx + (W - D) / 2, sy + (W + D) / 4]; lift(o, 'room', x, y, [cx[0] - g.px, cx[1] - g.py], touch); if (it === s) { held.rel = 1; held.keep = s.i } } v.style.cursor = 'grabbing'
    }
    if (g.pan) panBy(e.clientX - g.lx, e.clientY - g.ly); g.lx = e.clientX; g.ly = e.clientY;
    if (held) { held.far = Math.max(held.far || 0, Math.hypot(e.clientX - g.x, e.clientY - g.y)); lastPt = [e.clientX, e.clientY]; carry(x, y) }
  });
  const up = e => { pts.delete(e.pointerId); if (pinch) { if (pts.size < 2) pinch = null; g = null; return } if (g && e.pointerId !== g.id) return; const q = g; g = null; v.style.cursor = ''; lastPt = null; if (held) { const k = held.keep; drop(over(e)); if (k) { sel = k; panel() } } else if (q && !q.pan) { const now = q.it && RM().it.find(o => o.i === q.it.i); roomTap(now || null) } };
  v.addEventListener('pointerup', up); v.addEventListener('pointercancel', e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; g = null; lastPt = null; if (held) { held = null; panel() } });
  v.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = loc(e.clientX, e.clientY); if (e.shiftKey) panBy(-(e.deltaX || e.deltaY), 0); else zoomAt(CAM.z * Math.exp(-clamp(e.deltaY, -120, 120) * (e.ctrlKey ? .012 : .0022)), x, y) }, { passive: false });
  /* tray: sideways scrolls, upwards picks up */
  let k = null;
  tray.addEventListener('pointerdown', e => { const b = e.target.closest('[data-n]'); if (!b) return; k = { b, n: +b.dataset.n, x: e.clientX, y: e.clientY }; if (e.pointerType === 'mouse') try { b.setPointerCapture(e.pointerId) } catch { } });
  tray.addEventListener('pointermove', e => {
    if (!k) return; const dx = e.clientX - k.x, dy = e.clientY - k.y;
    if (!held && (dy < -9 && -dy > Math.abs(dx) * .6 || e.pointerType === 'mouse' && Math.hypot(dx, dy) > 8)) { const q = RM().inv[k.n]; if (!q) { k = null; return } const [x, y] = at(e); lift({ ...q, i: 'new', r: 0, x: 0, y: 0, z: 0 }, 'tray', x, y, [0, 0], e.pointerType !== 'mouse'); held.n = k.n; k.b.style.opacity = .2 }
    if (held) { held.far = 99; lastPt = over(e) ? null : [e.clientX, e.clientY]; const [x, y] = at(e); carry(x, y) }
  });
  tray.addEventListener('pointerup', e => { lastPt = null; if (held) { drop(over(e)); k = null; e.preventDefault(); skipClick = 1; setTimeout(() => skipClick = 0, 60) } k = null });
  tray.addEventListener('pointercancel', () => { k = null; lastPt = null; if (held) { held = null; panel() } });
  tray.addEventListener('dragstart', e => e.preventDefault());
  let skipClick = 0;
  tray.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b || skipClick) return; const n = +b.dataset.n, q = RM().inv[n], to = anywhere({ ...q, i: 'new', r: 0, x: 0, y: 0, z: 0 }, RM().it); if (!to) { toast('No room left for that. Move something first.'); return } change(r => { r.inv.splice(n, 1); to.i = 'i' + r.n++; r.it.push(to); bounce[to.i] = clock() }); lookAt(to); fx(IT[to.d].mat) });
  addEventListener('keydown', e => { if (view !== 'cabin' || D.open) return; if (e.key === 'm' && !e.ctrlKey && !e.metaKey) { setMove(!moveOn, 1); return } const zk = { '+': 1.35, '=': 1.35, '-': 1 / 1.35, '0': 0 }[e.key]; if (zk !== undefined && !e.ctrlKey && !e.metaKey) { zoomBtn(zk); return } if (!sel || !moveOn && e.key !== 'Escape') return; const s = { ArrowRight: [2, 0, 0], ArrowLeft: [-2, 0, 0], ArrowDown: [0, 2, -2], ArrowUp: [0, -2, 2] }[e.key]; if (s) { e.preventDefault(); nudgeSel(...s) } else if (e.key === 'r') A.turnit(); else if (e.key === 'Delete' || e.key === 'Backspace') A.away(); else if (e.key === 'Escape') A.desel() })
};
const turnSel = () => {
  const r = RM(), it = r.it.find(o => o.i === sel); if (!it) return; const d = IT[it.d], [w0, d0] = dims(it), r2 = (it.r + 1) % 4, K = kidsOf(it, r.it), rest = r.it.filter(o => o !== it && !K.includes(o));
  const base = { ...it, r: r2 }, [w, dd] = dims(base), par = it.on && r.it.find(o => o.i === it.on); let X0 = 0, Y0 = 0, X1 = RG.N, Y1 = RG.N;
  if (par) { const g = surf(par, it.lv); X0 = g.X0; Y0 = g.Y0; X1 = X0 + g.a; Y1 = Y0 + g.b }
  if (w > X1 - X0 || dd > Y1 - Y0) { toast('No room to turn it there.'); return }
  for (const [i, j] of NEAR) { const q = { ...base, x: clamp(it.x + snap((w0 - w) / 2, 2) + i * 2, X0, X1 - w), y: clamp(it.y + snap((d0 - dd) / 2, 2) + j * 2, Y0, Y1 - dd) }; if (free(q, rest)) { change(() => { for (const k of K) { const [kw, kd] = dims(k), n = spin(k.x - it.x, k.y - it.y, kw, kd, w0, d0, 1); k.x = q.x + n[0]; k.y = q.y + n[1]; if (IT[k.d].k !== 'wall') k.r = (k.r + 1) % 4 } Object.assign(it, q); for (const k of K) { const o = r.it.find(p => p.i === k.on), g = surf(o, k.lv), [kw, kd] = dims(k); k.x = clamp(k.x, g.X0, Math.max(g.X0, g.X0 + g.a - kw)); k.y = clamp(k.y, g.Y0, Math.max(g.Y0, g.Y0 + g.b - kd)) } bounce[it.i] = clock() }); fx(d.mat); return } }
  toast('No room to turn it there.')
};

/* ---------- sound: every material lands differently ---------- */
let AC = null, nb = null;
const audio = () => { if (!AC) { AC = new AudioContext(); nb = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++)d[i] = Math.random() * 2 - 1 } AC.resume(); return AC };
const tone = (f0, f1, len, vol, type = 'sine', at = 0) => { const a = AC, o = a.createOscillator(), g = a.createGain(), n = a.currentTime + at; o.type = type; o.frequency.setValueAtTime(f0, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), n + len); g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(vol, n + .004); g.gain.exponentialRampToValueAtTime(.0001, n + len); o.connect(g).connect(a.destination); o.start(n); o.stop(n + len + .02) };
const hiss = (type, f, len, vol, at = 0) => { const a = AC, s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(), n = a.currentTime + at; s.buffer = nb; b.type = type; b.frequency.value = f; g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(vol, n + .008); g.gain.exponentialRampToValueAtTime(.0001, n + len); s.connect(b).connect(g).connect(a.destination); s.start(n, Math.random() * .5, len + .05) };
const fx = (m, soft) => {
  if (S.mute) return; try {
    audio(); const j = .92 + Math.random() * .16, v = soft ? .4 : 1;
    if (m === 'wood') { tone(190 * j, 85, .09, .3 * v); hiss('lowpass', 900, .05, .25 * v) } else if (m === 'soft') hiss('lowpass', 380 * j, .16, .4 * v); else if (m === 'clink') { tone(1750 * j, 1700, .16, .06 * v); tone(2620 * j, 2600, .1, .035 * v); tone(240, 160, .04, .12 * v) } else if (m === 'metal') { tone(620 * j, 600, .2, .07 * v, 'triangle'); tone(1480 * j, 1470, .14, .03 * v); tone(150, 90, .06, .2 * v) } else if (m === 'paper') { hiss('highpass', 2600, .05, .09 * v); hiss('highpass', 1900, .06, .07 * v, .05) } else if (m === 'stone') { tone(110 * j, 55, .14, .4 * v); hiss('lowpass', 500, .09, .35 * v) } else if (m === 'tick') { if (navigator.vibrate) try { navigator.vibrate(3) } catch { } hiss('bandpass', 1800, .015, .05) } else if (m === 'lid') { tone(soft ? 260 : 150, soft ? 150 : 270, .15, .022, 'sawtooth'); tone(170 * j, 80, .09, soft ? .28 : .1, 'sine', soft ? .13 : .02) } else if (m === 'slide') { hiss('bandpass', soft ? 700 : 1100, .2, .22); tone(180 * j, 90, .06, .2, 'sine', .17) } else if (m === 'door') { tone(soft ? 210 : 120, soft ? 130 : 220, .2, .02, 'sawtooth'); tone(700, 500, .03, .05, 'square', soft ? .18 : 0); tone(150, 80, .08, soft ? .25 : .06, 'sine', .18) } else if (m === 'page') { hiss('highpass', 2200, .12, .08); hiss('highpass', 3200, .08, .06, .09) } else if (m === 'squeak') { tone(700, 1300, .08, .06, 'triangle'); tone(1300, 800, .1, .05, 'triangle', .09) } else if (m === 'click') tone(1100, 700, .03, .08, 'square'); else if (m === 'kettle') { tone(1250, 1500, .5, .025); hiss('highpass', 3500, .6, .03) } else if (m === 'purr') { for (let i = 0; i < 12; i++)hiss('lowpass', 170, .05, .3, i * .055) } else if (m === 'chime') [523, 659, 784, 1047].forEach((q, i) => tone(q, q, .5, .05, 'triangle', i * .08)); else if (m === 'craft') { for (const k of [0, .16, .32]) { tone(230, 110, .07, .25, 'sine', k); hiss('lowpass', 1400, .04, .2, k) } [659, 880].forEach((q, i) => tone(q, q, .5, .05, 'triangle', .52 + i * .09)) }
  } catch { }
};
let mus = 0; const music = () => { clearInterval(mus); mus = 0; const f = F(); if (view !== 'cabin' || S.mute || !f?.room.it.some(o => o.d === 'turn' && o.s)) return; try { audio(); let n = 0; const CH = [[196, 247, 294, 370], [165, 247, 294, 392], [131, 247, 330, 392], [147, 220, 294, 370]]; mus = setInterval(() => { if (document.hidden) return; const c = CH[(n >> 3) % 4], b = n % 8; if (b === 0) { tone(c[0] / 2, c[0] / 2, 1.5, .11, 'triangle'); c.forEach((q, i) => tone(q, q, 1.7, .016, 'triangle', i * .03)) } if (b % 4 === 0) tone(95, 45, .12, .16); if (b % 4 === 2) hiss('highpass', 5000, .05, .022); if (Math.random() < .5) { const q = c[1 + (Math.random() * 3 | 0)] * 2; tone(q, q, .5, .02, 'sine', Math.random() * .05) } hiss('highpass', 6500, .012, .012, Math.random() * .3); n++ }, 340) } catch { } };
