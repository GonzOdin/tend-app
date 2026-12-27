/* The guessing rules. The server is the only one that knows the word until a round is over. */
export const plain = s => s.toLowerCase().replace(/^(a|an|the|some)\s+/, '').replace(/[^a-z]/g, '').replace(/s$/, '');
const steps = (a, b) => {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
};
/* a typo of one letter is fine in anything longer than four */
export const matches = (guess, word) => { const a = plain(guess), b = plain(word); return !!a && (a === b || b.length > 4 && steps(a, b) < 2) };
export const letters = word => word.replace(/ /g, '').length;
/* "_ai___w": letters given so far, every third one first */
export const mask = (word, hint) => {
  const at = [...word].map((c, i) => c === ' ' ? -1 : i).filter(i => i >= 0), order = [0, 1, 2].flatMap(k => at.filter((_, i) => i % 3 === k)), open = new Set(order.slice(0, hint));
  return [...word].map((c, i) => c === ' ' ? ' ' : open.has(i) ? c : '_').join('');
};
/* a word someone may draw: letters and spaces, 2 to 24 long */
export const cleanWord = s => { const w = String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); return /^[a-z][a-z ]{1,23}$/.test(w) && plain(w).length > 1 ? w : null };
