// COPIED from engine/src/engine.js by scripts/sync-engine.js. Do not edit here.
// LevelUp student engine. Pure functions over (course, items, state); no DOM, no React.
//
// Two layers, on purpose:
//  1. Skill model (hidden): Bayesian knowledge tracing per skill (KC). Drives every choice the engine makes:
//     which skill next, which depth and difficulty, when to route back to a prerequisite.
//  2. Topic level (what the student sees): the agreed rule. Under 3 answers = Not enough answers; then share right
//     over the last WINDOW answers: <40% Emerging, 40-69% Developing, 70%+ Proficient. Mastered only after a recheck
//     days later with new questions. The shown level never drops; a failed later recheck = Refresh due.

export const LEVELS = ['Not enough answers', 'Emerging', 'Developing', 'Proficient', 'Mastered'];
export const DEPTHS = ['recall', 'do', 'why', 'new'];
export const DEPTH_NAME = { recall: 'Remember', do: 'Apply', why: 'Explain', new: 'Transfer' };
const WINDOW = 8;            // ponytail: fixed window for the share-right rule; make it recency-weighted if it feels jumpy
const RECHECK_AFTER = 7;     // days after first Proficient before the mastery recheck
const RECHECK_RETRY = 3;     // days before a failed first recheck can be tried again
const REFRESH_AFTER = 21;    // days after Mastered before the keep-it recheck
const PROVEN = 0.7;          // skill estimate a prerequisite needs to skip the pre-check
const WEAK = 0.5;            // below this a prerequisite is worth routing back to

// BKT parameters. Guess comes from the format: picking 1 of 3 is easy to guess, typing a number is not.
const P0 = 0.15, LEARN = 0.08;
// Floors sit above pure chance: students eliminate options and half-know things.
const GUESS = { mcq: 0.33, predict: 0.33, nextstep: 0.33, multi: 0.15, number: 0.06, cloze: 0.15, sort: 0.15, match: 0.15,
  order: 0.15, hotspot: 0.18, spot: 0.15, slider: 0.15, arrow: 0.15, tap: 0.18, output: 0.04, trace: 0.06, result: 0.3 };
const SLIP = { easy: 0.08, std: 0.12, hard: 0.18 };

// ------------------------------------------------------------------ course index
export function indexCourse(course, items) {
  const kcs = {}, topics = [], byKc = {}, order = {};
  for (const u of course.units) for (const t of u.topics) { order[t.n] = topics.length; topics.push({ n: t.n, name: t.name, unit: u.n, unitName: u.name, co: t.co, kcs: t.kcs.map(k => k.id) }); }
  const topicOfKc = Object.fromEntries(course.units.flatMap(u => u.topics.flatMap(t => t.kcs.map(k => [k.id, t.n]))));
  // Prereqs: course skills only (school S* have no items: assumed), and only ones taught in an earlier topic
  // (a few syllabus links point forward, e.g. Python Functions → a Lists skill).
  for (const u of course.units) for (const t of u.topics) for (const k of t.kcs)
    kcs[k.id] = { ...k, topic: t.n, pre: k.pre.filter(p => topicOfKc[p] != null && order[topicOfKc[p]] <= order[t.n]) };
  // A question's "look": same wording with the numbers blanked. The bank repeats a look across difficulties
  // (e.g. all 9 recall items of K4.1 read the same), so freshness is judged by look, not by item id.
  for (const it of items) {
    it.look = (it.stem + '|' + (it.ask.text || '') + '|' + (it.ask.options || []).map(o => o.html).join('|') + '|' + JSON.stringify(it.blocks || [])).replace(/\d+(\.\d+)?/g, '#');
    (byKc[it.kc] ||= []).push(it);
  }
  const byId = Object.fromEntries(items.map(i => [i.id, i]));
  const topic = Object.fromEntries(topics.map(t => [t.n, t]));
  return { course, kcs, topics, topic, byKc, byId, units: course.units.map(u => ({ n: u.n, name: u.name, hours: u.hours })) };
}

// Lesson plan: one lecture per topic in syllabus order, Mon/Wed/Fri from Mon 3 Aug 2026.
export const START = Date.UTC(2026, 7, 3);
export function lessonPlan(ix) {
  const days = []; for (let d = 0; days.length < ix.topics.length; d++) if ([0, 2, 4].includes(d % 7)) days.push(d);
  return ix.topics.map((t, i) => ({ n: i + 1, topic: t.n, day: days[i], unit: t.unit }));
}
export const dateOf = day => new Date(START + day * 864e5);
export const fmtDay = day => dateOf(day).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

// ------------------------------------------------------------------ state
export function freshState() {
  return { v: 1, today: 0, kc: {}, topic: {}, sessions: {}, seen: {}, log: [], answers: [] };
}
const kcOf = (s, id) => s.kc[id] || { p: P0, n: 0, sum: 0, lastOk: null, best: -1, mistakes: {} };
const topicOf = (s, n) => s.topic[n] || { shown: 0, recent: [], n: 0, proficientDay: null, recheckDue: null, mastered: null, refresh: false };
export const kcP = (s, id) => kcOf(s, id).p;

// One BKT step. score in 0..1 (partial credit blends the right and wrong posteriors).
export function bkt(p, score, guess, slip) {
  const right = p * (1 - slip) / (p * (1 - slip) + (1 - p) * guess);
  const wrong = p * slip / (p * slip + (1 - p) * (1 - guess));
  const post = score * right + (1 - score) * wrong;
  return post + (1 - post) * LEARN;
}

export function levelFromRecent(recent) {
  if (recent.length < 3) return 0;
  const share = recent.reduce((a, b) => a + b, 0) / recent.length;
  return share < 0.4 ? 1 : share < 0.7 ? 2 : 3;
}

// Progress toward the next level for the bar, 0..1. Never used to lower anything.
export function barOf(t) {
  if (t.shown >= 4) return 1;
  if (t.recent.length < 3) return t.recent.length / 3;
  const share = t.recent.reduce((a, b) => a + b, 0) / t.recent.length;
  const [lo, hi] = [[0, 0.4], [0, 0.4], [0.4, 0.7], [0.7, 1]][t.shown];
  return t.shown === 3 ? 1 : Math.max(0, Math.min(1, (share - lo) / (hi - lo)));
}

// Record one answer. Returns { state, events } where events describe what changed (for the UI and the engine log).
export function record(ix, s0, item, result, ctx = {}) {
  const s = structuredClone(s0);
  const kc = kcOf(s, item.kc), before = kc.p;
  const score = result.score ?? (result.ok ? 1 : 0);
  const guess = GUESS[item.format] ?? 0.1;
  const slip = SLIP[item.level] + (item.depth === 'new' ? 0.04 : 0);
  kc.p = bkt(kc.p, score, guess, slip);
  kc.n++; kc.sum += score; kc.lastOk = result.ok;
  if (result.ok) kc.best = Math.max(kc.best ?? -1, DEPTHS.indexOf(item.depth));
  for (const m of result.mistakes || []) if (m !== 'no-pattern') kc.mistakes[m] = (kc.mistakes[m] || 0) + 1;
  s.kc[item.kc] = kc;
  s.seen[item.id] = s.today;

  const tn = ix.kcs[item.kc].topic, t = topicOf(s, tn), was = t.shown;
  t.recent = [...t.recent, score >= 0.999 ? 1 : score].slice(-WINDOW);
  t.n++;
  const calc = levelFromRecent(t.recent);
  if (t.shown < 4 && calc > t.shown) t.shown = calc;
  if (t.shown >= 3 && t.proficientDay == null) { t.proficientDay = s.today; t.recheckDue = s.today + RECHECK_AFTER; }
  s.topic[tn] = t;

  const repeated = (result.mistakes || []).filter(m => m !== 'no-pattern' && kc.mistakes[m] === 2);
  const entry = { day: s.today, item: item.id, kc: item.kc, topic: tn, ok: result.ok, score, mode: ctx.mode || 'quiz',
    pBefore: +before.toFixed(3), pAfter: +kc.p.toFixed(3), mistakes: result.mistakes || [], why: ctx.why || '' };
  s.answers.push(entry);
  s.log.push({ day: s.today, kind: 'answer', ...entry });
  return { state: s, events: { topic: tn, from: was, to: t.shown, bar: barOf(t), repeated, pBefore: before, pAfter: kc.p } };
}

// ------------------------------------------------------------------ choosing items
const lvlFor = (k) => k.lastOk === false ? 'easy' : k.p >= 0.7 ? 'hard' : 'std';
const depthByP = (p) => p < 0.3 ? 0 : p < 0.55 ? 1 : p < 0.8 ? 2 : 3;
// Depth ladder: the estimate says how deep to go, but never more than one rung above the deepest right answer.
const depthFor = (k) => DEPTHS[Math.min(depthByP(k.p), (k.best ?? -1) + 1)];

export function pickItem(ix, s, kcId, depth, level, avoid = new Set()) {
  const all = ix.byKc[kcId];
  const lookOf = id => ix.byId[id]?.look;
  const seenLooks = new Set(Object.keys(s.seen).map(lookOf));
  // Never the same look as any of the last 12 answers or anything already in this sitting.
  const recent = new Set([...s.answers.slice(-12).map(a => lookOf(a.item)), ...[...avoid].map(lookOf)]);
  const fresh = all.filter(i => s.seen[i.id] == null && !recent.has(i.look) && !avoid.has(i.id));
  const want = DEPTHS.indexOf(depth);
  const byDist = [...DEPTHS].sort((a, b) => Math.abs(DEPTHS.indexOf(a) - want) - Math.abs(DEPTHS.indexOf(b) - want) || DEPTHS.indexOf(a) - DEPTHS.indexOf(b));
  const tries = [];
  for (const d of byDist) {
    tries.push(i => i.depth === d && !seenLooks.has(i.look) && i.level === level, i => i.depth === d && !seenLooks.has(i.look));
    if (d === depth) tries.push(i => i.depth === d && i.level === level, i => i.depth === d);   // a numeric variant of a seen look, but not a recent one
  }
  tries.push(() => true);
  for (const f of tries) { const c = fresh.filter(f); if (c.length) return c[0]; }
  // whole skill used up: least recently seen, never a recent look if avoidable
  const old = all.filter(i => !avoid.has(i.id)).sort((a, b) => (recent.has(a.look) - recent.has(b.look)) || ((s.seen[a.id] ?? -1) - (s.seen[b.id] ?? -1)));
  return old[0];
}

// Next question inside a class quiz on topic tn. `asked` = entries already answered in this quiz.
export function nextForTopic(ix, s, tn, asked) {
  const t = ix.topic[tn], used = new Set(asked.map(a => a.item));
  // Route back: a wrong answer here whose skill builds on a weak earlier skill gets one question on that skill (once per quiz).
  const last = asked[asked.length - 1];
  if (last && !last.ok && !asked.some(a => a.routed)) {
    const weak = ix.kcs[last.kc].pre.filter(p => ix.kcs[p].topic !== tn).map(p => [p, kcP(s, p)]).filter(([, p]) => p < WEAK).sort((a, b) => a[1] - b[1])[0];
    if (weak) {
      const k = kcOf(s, weak[0]), d = depthFor(k), l = 'easy';
      const item = pickItem(ix, s, weak[0], d, l, used);
      return { item, routed: true, why: `Wrong on ${last.kc}, which builds on ${weak[0]} (estimate ${pct(weak[1])}). One question from that earlier topic: ${DEPTH_NAME[d]} · ${l}.` };
    }
  }
  // Last question of a class quiz: one spaced question on a skill that is holding back a recheck.
  if (asked.length === 4 && !asked.some(a => a.routed)) {
    const wait = rechecksWaiting(ix, s).filter(n => n !== tn).flatMap(n => missingForRecheck(ix, s, n)).sort((a, b) => kcOf(s, a).n - kcOf(s, b).n)[0];
    if (wait) {
      const k = kcOf(s, wait), d = depthFor(k), l = lvlFor(k);
      return { item: pickItem(ix, s, wait, d, l, used), routed: true, why: `Spaced: ${wait} needs more evidence before topic ${ix.kcs[wait].topic}'s recheck (${k.n} answers, estimate ${pct(k.p)}).` };
    }
  }
  const count = id => asked.filter(a => a.kc === id).length;
  const scored = t.kcs.map(id => { const k = kcOf(s, id); return [id, (1 - k.p) + (k.n === 0 ? 0.5 : 0) - count(id) * 0.45]; })
    .sort((a, b) => b[1] - a[1]);
  const id = scored[0][0], k = kcOf(s, id), d = depthFor(k), l = lvlFor(k);
  const item = pickItem(ix, s, id, d, l, used);
  const reason = k.n === 0 ? 'no answers yet on this skill' : `lowest estimate in the topic (${pct(k.p)})`;
  return { item, why: `${id} · ${reason}. Depth ${DEPTH_NAME[d]} (estimate ${pct(k.p)}, deepest right: ${k.best >= 0 ? DEPTH_NAME[DEPTHS[k.best]] : 'none'}); ${l} because ${k.lastOk === false ? 'last answer was wrong' : k.p >= 0.7 ? 'estimate is high' : 'standard'}.` };
}

// Before-class check: earlier-topic skills this class builds on that are not yet proven. Up to 4, weakest first.
export function prereqsFor(ix, s, tn) {
  const t = ix.topic[tn], set = new Set();
  for (const id of t.kcs) for (const p of ix.kcs[id].pre) if (ix.kcs[p].topic !== tn) set.add(p);
  const all = [...set];
  const open = all.filter(p => kcP(s, p) < PROVEN).sort((a, b) => kcP(s, a) - kcP(s, b)).slice(0, 4);
  return { all, open };
}
export function prereqItems(ix, s, tn) {
  const { open } = prereqsFor(ix, s, tn), used = new Set();
  return open.map(p => { const it = pickItem(ix, s, p, 'do', 'std', used); used.add(it.id);
    return { item: it, why: `${tn === ix.kcs[p].topic ? '' : 'Builds on '}${p} (${ix.kcs[p].name}): estimate ${pct(kcP(s, p))} < ${pct(PROVEN)}, so check it before class.` }; });
}

// Catch-up on given weak skills: easy, lowest depth that fits.
export function catchUpItems(ix, s, kcIds, n = 3) {
  const out = [], used = new Set();
  for (let i = 0; i < n; i++) {
    const id = kcIds[i % kcIds.length], k = kcOf(s, id), d = k.p < 0.3 ? 'recall' : 'do';
    const it = pickItem(ix, s, id, d, 'easy', used); used.add(it.id);
    out.push({ item: it, why: `Catch-up on ${id}: ${DEPTH_NAME[d]} · easy, estimate ${pct(k.p)}.` });
  }
  return out;
}

// Mastery needs evidence on every skill, not just a good topic score: each skill answered at least twice and its
// estimate solid. Until then a due recheck waits, and class quizzes slip in one question on the missing skill.
export function missingForRecheck(ix, s, tn) {
  return ix.topic[tn].kcs.filter(id => { const k = kcOf(s, id); return k.n < 2 || k.p < PROVEN; });
}
const dueDate = (s, n) => { const x = s.topic[n]; return x && x.recheckDue != null && x.recheckDue <= s.today; };
export const rechecksDue = (ix, s) => ix.topics.filter(t => dueDate(s, t.n) && !missingForRecheck(ix, s, t.n).length).map(t => t.n);
export const rechecksWaiting = (ix, s) => ix.topics.filter(t => dueDate(s, t.n) && missingForRecheck(ix, s, t.n).length).map(t => t.n);

// Recheck: one unseen Explain question per skill (weakest first) plus one Transfer on the weakest.
export function recheckItems(ix, s, tn) {
  const t = ix.topic[tn], used = new Set(), out = [];
  const kcs = [...t.kcs].sort((a, b) => kcP(s, a) - kcP(s, b));
  const plan = [...kcs.map(id => [id, 'why']), [kcs[0], 'new']];
  const days = s.today - (topicOf(s, tn).proficientDay ?? s.today);
  for (const [id, d] of plan) {
    const it = pickItem(ix, s, id, d, 'std', used); used.add(it.id);
    out.push({ item: it, why: `Recheck ${days} days after Proficient: unseen ${DEPTH_NAME[d]} question on ${id}.` });
  }
  return out;
}

// Close a recheck: at most one miss, and never on the weakest skill (asked first) = Mastered (or keeps it).
export function closeRecheck(s0, tn, results) {
  const s = structuredClone(s0), t = topicOf(s, tn);
  const pass = results.filter(r => !r.ok).length <= 1 && !!results[0]?.ok;
  let ev;
  if (pass) {
    const first = t.mastered == null;
    if (first) t.mastered = s.today;
    t.shown = 4; t.refresh = false; t.recheckDue = s.today + REFRESH_AFTER;
    ev = { mastered: first, kept: !first, after: s.today - (t.proficientDay ?? s.today) };
  } else if (t.mastered != null) { t.refresh = true; t.recheckDue = s.today + RECHECK_RETRY; ev = { refresh: true }; }
  else { t.recheckDue = s.today + RECHECK_RETRY; ev = { notYet: true }; }
  s.topic[tn] = t;
  s.log.push({ day: s.today, kind: 'recheck', topic: tn, pass, ...ev });
  return { state: s, event: ev };
}

export function weakPrereqs(ix, s, tn) {
  return prereqsFor(ix, s, tn).all.filter(p => (s.kc[p]?.n ?? 0) > 0 && kcP(s, p) < WEAK);
}

export function summary(ix, s, plan) {
  const counts = [0, 0, 0, 0, 0];
  for (const t of ix.topics) counts[s.topic[t.n]?.shown ?? 0]++;
  const done = plan.filter(x => s.sessions[x.n]?.done).length;
  const taught = plan.filter(x => x.day <= s.today).length;
  const right = s.answers.filter(a => a.ok).length;
  return { counts, done, taught, total: plan.length, answers: s.answers.length, right,
    mastered: ix.topics.filter(t => s.topic[t.n]?.mastered != null).map(t => ({ ...t, day: s.topic[t.n].mastered, refresh: s.topic[t.n].refresh })) };
}

export const pct = p => Math.round(p * 100) + '%';
export const topicState = (s, n) => topicOf(s, n);
export const kcState = (s, id) => kcOf(s, id);
