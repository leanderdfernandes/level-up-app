// COPIED from engine/src/swap.js by scripts/sync-engine.js. Do not edit here.
// Cloze blanks that sit in parallel phrases ("the sum of the [[b0]] forces", "the sum of the [[b1]] forces") can be
// filled in either order. Found from the text: identical words just before and after the blank.
// ponytail: text heuristic, library should carry an explicit anyOrder group when it grows.
export function swapGroups(item) {
  if (item.ask?.type !== 'cloze') return [];
  const text = item.ask.text.replace(/<[^>]+>/g, ' ');
  const ctx = {};
  const re = /\[\[(\w+)\]\]/g; let m;
  while ((m = re.exec(text))) {
    const before = text.slice(0, m.index).replace(/\[\[\w+\]\]/g, '_').trim().split(/\s+/).slice(-3).join(' ').toLowerCase();
    const after = text.slice(m.index + m[0].length).replace(/\[\[\w+\]\]/g, '_').trim().split(/\s+/).slice(0, 2).join(' ').toLowerCase().replace(/[,.;]$/, '');
    if (before.split(' ').length < 2) continue;
    (ctx[before + '|' + after] ||= []).push(m[1]);
  }
  return Object.values(ctx).filter(g => g.length > 1);
}

// If the student put the right tiles into a swap group in another order, return the key reordered to match them.
export function alignKey(item, resp) {
  const groups = swapGroups(item);
  if (!groups.length || !resp) return item.key;
  const answer = { ...item.key.answer };
  for (const g of groups) {
    const want = g.map(b => answer[b]).sort().join(), got = g.map(b => resp[b]).sort().join();
    if (want === got) for (const b of g) answer[b] = resp[b];
  }
  return { ...item.key, answer };
}
