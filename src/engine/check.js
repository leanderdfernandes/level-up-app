// COPIED from engine/public/kit/check.js by scripts/sync-engine.js. Do not edit here.
// LevelUp item checker. Pure JS, no DOM: runs in the browser, in a WebView and in Node on a server.
//   check(item, response) → { ok, score 0..1, mistakes: [id], parts: { partId: true|false } }
//   correctResponse(item) → the response check() must score 1 (used by the validator and the gallery)
// Responses always use the stable ids written in the item, never display positions.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.HiveQCheck = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const NO_PATTERN = 'no-pattern';

  const close = (a, b, k) => Math.abs(a - b) <= Math.max(Math.abs(b) * (k.tol != null ? k.tol : 0.02), k.atol != null ? k.atol : 1e-9);
  // what the student typed for "what does this print?": ignore trailing spaces on each line and blank lines at the end
  const normOut = s => String(s == null ? '' : s).replace(/\r\n?/g, '\n').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');
  // a trace cell: spacing around punctuation and the quote style don't count ([6,2,4] = [6, 2, 4]; "a" = 'a')
  const normCell = s => String(s == null ? '' : s).trim().replace(/\s+/g, ' ').replace(/\s*([,:\[\](){}])\s*/g, '$1').replace(/"/g, "'");

  function out(ok, score, mistakes, parts) {
    const ms = [...new Set(mistakes.filter(Boolean))];
    return { ok, score: ok ? 1 : Math.max(0, Math.min(1, score || 0)), mistakes: ok ? [] : (ms.length ? ms : [NO_PATTERN]), parts: parts || {} };
  }

  // per-part scorer for "map" answers (sort, match, cloze, trace): answer { partId: value }
  function byPart(k, r, eq, wrongFor) {
    const parts = {}, ms = []; let right = 0; const ids = Object.keys(k.answer);
    ids.forEach(p => {
      const good = r && r[p] != null && eq(r[p], k.answer[p]);
      parts[p] = good;
      if (good) right++; else ms.push(r && r[p] != null ? wrongFor(p, r[p]) : (k.missM || null));
    });
    return out(right === ids.length, right / ids.length, ms, parts);
  }

  function check(item, r) {
    const k = item.key, a = item.ask;
    switch (a.type) {
      case 'choice': {
        if (a.reason) { // two-tier: pick an answer, then the reason for it → { pick, reason }
          const p = r && r.pick === k.answer, q = r && r.reason === k.reason;
          return out(p && q, (p ? .5 : 0) + (q ? .5 : 0), [p ? null : ((k.why || {})[r && r.pick] || {}).m, q ? null : ((k.reasonWhy || {})[r && r.reason] || {}).m], { pick: p, reason: q });
        }
        if (!a.multi) {
          const ok = r === k.answer, w = (k.why || {})[r] || {};
          return out(ok, 0, [w.m], { [r]: ok });
        }
        const sel = new Set(r || []), want = new Set(k.answer), parts = {}, ms = []; let right = 0;
        a.options.forEach(o => {
          const s = sel.has(o.id), good = s === want.has(o.id);
          if (s || want.has(o.id)) parts[o.id] = good;
          if (good) right++; else ms.push(s ? ((k.why || {})[o.id] || {}).m : ((k.why || {})[o.id] || {}).missM);
        });
        return out(right === a.options.length, right / a.options.length, ms, parts);
      }
      case 'number': {
        const v = Number(r && r.v);
        if (r == null || r.v === '' || !isFinite(v)) return out(false, 0, []);
        if (close(v, k.answer, k)) {
          if (k.unit && a.units && r.unit !== k.unit) return out(false, 0.5, ['unit-slip'], { value: true, unit: false });
          return out(true, 1, [], { value: true, unit: true });
        }
        const w = (k.wrong || []).find(w => close(v, w.v, k));
        if (w) return out(false, 0, [w.m], { value: false });
        if (k.answer !== 0) {
          const q = v / k.answer;
          if ([10, 100, 1000, 0.1, 0.01, 0.001].some(f => Math.abs(q - f) <= f * 0.02)) return out(false, 0, ['decimal-shift'], { value: false });
          if (Math.abs(q + 1) <= 0.02) return out(false, 0, ['sign-slip'], { value: false });
        }
        return out(false, 0, [], { value: false });
      }
      case 'output': {
        const got = normOut(r);
        if (got === normOut(k.answer)) return out(true, 1, []);
        const w = (k.wrong || []).find(w => normOut(w.v) === got);
        return out(false, 0, [w && w.m]);
      }
      case 'tap': {
        if (!a.many) { const ok = r === k.answer; return out(ok, 0, [(k.wrong || {})[r]], { [r]: ok }); }
        const sel = new Set(r || []), want = new Set(k.answer), parts = {}, ms = [];
        let hit = 0, extra = 0;
        sel.forEach(id => { const g = want.has(id); parts[id] = g; if (g) hit++; else { extra++; ms.push((k.wrong || {})[id] || k.extraM); } });
        want.forEach(id => { if (!sel.has(id)) { parts[id] = false; ms.push(k.missM); } });
        const ok = hit === want.size && extra === 0;
        return out(ok, hit / (want.size + extra), ms, parts);
      }
      case 'order': {
        const seq = (r || []).slice(), ms = [], parts = {};
        seq.forEach(id => { if (k.decoys && k.decoys[id]) ms.push(k.decoys[id]); });
        const s = seq.filter(id => !(k.decoys && k.decoys[id]));
        (k.rules || []).forEach(rule => { if (s.indexOf(rule.before) > s.indexOf(rule.after)) ms.push(rule.m); });
        let pairs = 0;
        for (let i = 0; i + 1 < s.length; i++) if (k.answer.indexOf(s[i + 1]) === k.answer.indexOf(s[i]) + 1 && k.answer.indexOf(s[i]) >= 0) pairs++;
        seq.forEach((id, i) => parts[id] = k.answer[i] === id);
        const ok = seq.length === k.answer.length && seq.every((id, i) => id === k.answer[i]);
        return out(ok, k.answer.length > 1 ? pairs / (k.answer.length - 1) : 0, ms, parts);
      }
      case 'sort':  return byPart(k, r, (x, y) => x === y, p => (k.why || {})[p]);
      case 'match': return byPart(k, r, (x, y) => x === y, (p, v) => { const w = (k.wrong || []).find(w => w.l === p && w.r === v); return w && w.m; });
      case 'cloze': return byPart(k, r, (x, y) => x === y, (p, v) => { const w = (k.wrong || []).find(w => w.blank === p && w.tile === v); return w && w.m; });
      case 'trace': return byPart(k, r, (x, y) => normCell(x) === normCell(y), (p, v) => { const w = (k.wrong || []).find(w => w.cell === p && normCell(w.v) === normCell(v)); return w && w.m; });
      case 'spot': {
        const lineOk = r && r.line === k.answer.line;
        if (!lineOk) return out(false, 0, [k.lineM], { line: false });
        const fixOk = r.fix === k.answer.fix;
        return out(fixOk, 0.5, [fixOk ? null : ((k.why || {})[r.fix] || {}).m], { line: true, fix: fixOk });
      }
      case 'slider': {
        const v = Number(r);
        if (Math.abs(v - k.answer) <= k.tol) return out(true, 1, []);
        const b = (k.bands || []).find(b => v >= b.lo && v <= b.hi);
        return out(false, 0, [b && b.m]);
      }
      case 'arrow': {
        const parts = {}, ms = []; let right = 0;
        k.need.forEach(n => {
          const p = r && r[n.label];
          const good = !!p && p.dir === n.dir && (n.anchor == null || p.anchor === n.anchor);
          parts[n.label] = good;
          if (good) { right++; return; }
          if (!p) { ms.push(n.missM); return; }
          const w = (k.wrong || []).find(w => w.label === n.label && (w.dir == null || w.dir === p.dir) && (w.anchor == null || w.anchor === p.anchor));
          ms.push(w && w.m);
        });
        return out(right === k.need.length, right / k.need.length, ms, parts);
      }
    }
    throw new Error('Unknown ask type ' + a.type);
  }

  function correctResponse(item) {
    const k = item.key, a = item.ask;
    switch (a.type) {
      case 'choice': if (a.reason) return { pick: k.answer, reason: k.reason }; // falls through
      case 'tap': case 'output': case 'slider': case 'spot':
        return Array.isArray(k.answer) ? k.answer.slice() : (typeof k.answer === 'object' ? Object.assign({}, k.answer) : k.answer);
      case 'number': return { v: k.answer, unit: k.unit };
      case 'order': return k.answer.slice();
      case 'sort': case 'match': case 'cloze': case 'trace': return Object.assign({}, k.answer);
      case 'arrow': { const r = {}; k.need.forEach(n => r[n.label] = { anchor: n.anchor != null ? n.anchor : a.anchors[0].id, dir: n.dir }); return r; }
    }
  }

  return { check, correctResponse, normOut, NO_PATTERN };
});
