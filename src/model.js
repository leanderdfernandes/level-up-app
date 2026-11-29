// LevelUp demo model. Pure JS (no React Native) so scripts/check-engines.mjs runs exactly this code in Node.
// The schedule IS the engine's lesson plan: one session per topic, one quiz per session. Every level comes from
// replaying a term of quizzes and revisions through the real engine (./engine/engine.js, copied as-is).
import * as E from './engine/engine.js';
import Check from './engine/check.js';
import DATA from './data.js';
import CLASS from './classData.js';

if (!globalThis.structuredClone) globalThis.structuredClone = o => JSON.parse(JSON.stringify(o)); // engine state is plain JSON
export { E, Check };

// ------------------------------------------------------------------ dates (no Intl: Hermes timeZone support is shaky)
const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const dayLabel = d => { const t = E.dateOf(d); return `${WD[((d % 7) + 7) % 7]} ${t.getUTCDate()} ${MO[t.getUTCMonth()]}`; }; // engine day 0 = Mon 3 Aug 2026
export const TODAY = 39; // Fri 11 Sep 2026
export const CLASS_N = 8; // questions in a class quiz

// ------------------------------------------------------------------ the two engine courses
export const COURSES = {
  mec: { id: 'mec', bank: 'mec100', code: 'MEC-100', name: 'Engineering Mechanics', glyph: 'precision-manufacturing', students: 60,
    days: [0, 2, 4], time: '9:00', ends: '10:00', range: '9–10 am', room: 'Room 204', kind: 'Lecture',
    ability: { default: 0.8, 16: 0.35, 17: 0.5, 12: 0.62, 6: 0.6 }, seed: 11, start: { fac: 'before', stu: 'before' } },
  ith: { id: 'ith', bank: 'ith100', code: 'PRG-201', name: 'Python Programming', glyph: 'code', students: 54,
    days: [1, 3], time: '11:00', ends: '12:00', range: '11 am–12 pm', room: 'Lab 2', kind: 'Lab',
    ability: { default: 0.78, 8: 0.55, 5: 0.6 }, seed: 7, start: { fac: 'quiz', stu: 'quiz' } },
};
// A third course, set up through the new-course flow. No engine behind it in the demo (shown as just set up).
export const NEW_COURSE = { id: 'mos', code: 'MEC-201', name: 'Mechanics of Solids', glyph: 'architecture', students: 58,
  units: [['Stress and strain', 9, 'CO1 CO2'], ['Shear force and bending moment', 8, 'CO2 CO3'], ['Bending stresses', 6, 'CO3'], ['Torsion of shafts', 5, 'CO4'], ['Deflection of beams', 6, 'CO4 CO5']],
  firstClass: 'Mon 14 Sep · 11 am · Room 105' };

// ------------------------------------------------------------------ banks + plan (built lazily, once per course)
const cache = {};
const HEAD = { 'Careless mistake': 'Easy slip', 'Wrong idea': 'Common mix-up', 'Not learned yet': 'Good to know' }; // student voice, as engine/src/App.jsx
export function bank(id) {
  if (cache[id]) return cache[id];
  const cfg = COURSES[id], { course, items, mistakes } = DATA[cfg.bank]();
  const ix = E.indexCourse(course, items);
  // MEC uses E.lessonPlan as-is (Mon/Wed/Fri from Mon 3 Aug). Python meets Tue/Thu: same rule, one topic per session in syllabus order.
  const plan = String(cfg.days) === '0,2,4' ? E.lessonPlan(ix) : (() => {
    const days = []; for (let d = 0; days.length < ix.topics.length; d++) if (cfg.days.includes(d % 7)) days.push(d);
    return ix.topics.map((t, i) => ({ n: i + 1, topic: t.n, day: days[i], unit: t.unit }));
  })();
  const tips = Object.fromEntries(Object.entries(mistakes).filter(([, v]) => HEAD[v.kind]).map(([k, v]) => [k, { kind: v.kind, name: HEAD[v.kind], fix: v.fix }]));
  return (cache[id] = { ix, plan, mistakes: tips, items });
}
export const topicName = (id, n) => bank(id).ix.topic[n].name;
export const levelOf = (s, n) => E.topicState(s, n).shown;

// The session the demo is about: today's, else the latest one held.
export function current(id) {
  const { plan } = bank(id), cfg = COURSES[id];
  const p = plan.find(x => x.day === TODAY) || [...plan].reverse().find(x => x.day <= TODAY) || plan[0];
  return { ...p, label: dayLabel(p.day), time: cfg.time, ends: cfg.ends, range: cfg.range, room: cfg.room, kind: cfg.kind, isToday: p.day === TODAY };
}
export const sessionOfTopic = (id, n) => bank(id).plan.find(p => p.topic === n);

// ------------------------------------------------------------------ the term, replayed through the engine
const rng = seed => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const answer = (ix, s, item, ok, why, mode) => {
  const res = ok ? Check.check(item, Check.correctResponse(item)) : Check.check(item, null);
  return { s: E.record(ix, s, item, res, { mode, why }).state, ok: res.ok };
};
// Riya's term: every earlier session's quiz (8 questions the engine picks), and every revision on the day it falls due.
// Whether she gets a question right is a fixed-seed draw against her ability on that topic; the engine does the rest.
export function seed(id) {
  const { ix, plan } = bank(id), cfg = COURSES[id], r = rng(cfg.seed), cur = current(id);
  const ab = tn => cfg.ability[tn] ?? cfg.ability.default;
  let s = E.freshState();
  for (const p of plan.filter(x => x.day < cur.day)) {
    s = { ...s, today: p.day };
    for (const tn of E.rechecksDue(ix, s)) {
      const res = E.recheckItems(ix, s, tn).map(x => { const a = answer(ix, s, x.item, r() < ab(tn) + 0.12, x.why, 'recheck'); s = a.s; return { ok: a.ok }; });
      s = E.closeRecheck(s, tn, res).state;
    }
    const asked = [];
    for (let i = 0; i < CLASS_N; i++) {
      const q = E.nextForTopic(ix, s, p.topic, asked);
      const a = answer(ix, s, q.item, r() < ab(ix.kcs[q.item.kc].topic), q.why, 'quiz'); s = a.s;
      asked.push({ item: q.item.id, kc: q.item.kc, ok: a.ok, routed: q.routed });
    }
    s.sessions = { ...s.sessions, [p.n]: { done: true, score: asked.filter(a => a.ok).length, total: CLASS_N, day: p.day } };
  }
  return { ...s, today: TODAY };
}
export const snapshot = (id, s) => Object.fromEntries(bank(id).ix.topics.map(t => [t.n, levelOf(s, t.n)]));

// ------------------------------------------------------------------ what to ask
// Class quiz = the session's one topic; the engine picks each question from everything answered so far in this quiz.
export const nextClassItem = (id, s, asked) => { const tn = current(id).topic; return { ...E.nextForTopic(bank(id).ix, s, tn, asked), topic: tn }; };
// Readiness check before a session: the engine's before-class check on the earlier skills that topic builds on (prereqs < 70%).
export const warmupItems = (id, s, tn = current(id).topic) => {
  const w = E.prereqItems(bank(id).ix, s, tn);
  if (w.length || tn !== current(id).topic) return w;
  // The replayed term proves the current session's prerequisites, so the engine would ask nothing and the demo's
  // readiness check would be empty. Ask 1 question on what it builds on: MEC's story says Second moment of area
  // (topic 16, fac.js STORY.ready); other courses take their weakest prerequisite skill, else the previous session's topic.
  const { ix, plan } = bank(id), pre = E.prereqsFor(ix, s, tn).all, prev = plan[plan.findIndex(p => p.topic === tn) - 1];
  const kcs = id === 'mec' ? ix.topic[16].kcs : pre.length ? [...pre].sort((a, b) => E.kcP(s, a) - E.kcP(s, b)).slice(0, 1) : prev ? ix.topic[prev.topic].kcs : [];
  return kcs.length ? E.catchUpItems(ix, s, kcs, 1) : [];
};
export const buildsOn = (id, s, tn = current(id).topic) => E.prereqsFor(bank(id).ix, s, tn).all.map(k => bank(id).ix.kcs[k].topic).filter((t, i, a) => a.indexOf(t) === i);
export const practiceItems = (id, s, tn) => E.catchUpItems(bank(id).ix, s, bank(id).ix.topic[tn].kcs, 3);

// Revision (the engine's recheck): due topics across both courses, and what comes next.
export function revisionState(states) {
  const due = [], soon = [], mastered = [];
  for (const id of Object.keys(COURSES)) {
    const s = states[id]; if (!s) continue;
    const { ix } = bank(id);
    for (const n of E.rechecksDue(ix, s)) due.push({ id, n });
    for (const t of ix.topics) {
      const x = E.topicState(s, t.n);
      if (x.mastered != null) mastered.push({ id, n: t.n, day: x.mastered });
      if (x.recheckDue != null && x.recheckDue > s.today) soon.push({ id, n: t.n, day: x.recheckDue, label: dayLabel(x.recheckDue) });
    }
    for (const n of E.rechecksWaiting(ix, s)) soon.push({ id, n, day: s.today, label: 'More answers first' });
  }
  soon.sort((a, b) => a.day - b.day);
  return { due, soon, mastered };
}
export const revisionItems = (id, s, tn) => E.recheckItems(bank(id).ix, s, tn).map(x => ({ ...x, topic: tn }));

// Screens read the current session through the course: cfg.session, cfg.planned (its one topic), cfg.quizTopics.
for (const id of Object.keys(COURSES)) Object.defineProperties(COURSES[id], {
  session: { get: () => current(id) },
  planned: { get: () => [{ name: topicName(id, current(id).topic), n: current(id).topic }] },
  quizTopics: { get: () => [current(id).topic] },
});

// ------------------------------------------------------------------ the rest of the class (faculty views)
// Each student is their own replay through the engine: same plan, their own fixed ability and seed. Riya (roll 23) is the live phone state.
const hash = n => ((n * 2654435761) >>> 0) % 1000;
const others = {};
const WEAK = { 38: 0.38, 11: 0.42, 19: 0.5, 22: 0.52 }; // the students the brief says need help
export function replayStudent(id, roll) {
  const cfg = COURSES[id], base = WEAK[roll] ?? 0.42 + (hash(roll) % 48) / 100;
  const saved = { ability: cfg.ability, seed: cfg.seed };
  cfg.ability = { default: base }; cfg.seed = roll * 31 + 7;
  try { return seed(id); } finally { Object.assign(cfg, saved); }
}
// What the faculty screens read from a classmate's state: levels, skills, quizzes, last 3 answers per topic.
export function slimState(s) {
  const last = {}; for (const a of s.answers) (last[a.topic] = last[a.topic] || []).push({ topic: a.topic, kc: a.kc, ok: a.ok });
  const slim = { v: s.v, today: s.today, kc: s.kc, topic: s.topic, sessions: s.sessions, seen: {}, log: [], answers: Object.values(last).flatMap(x => x.slice(-3)) };
  return JSON.parse(JSON.stringify(slim, (k, v) => (typeof v === 'number' && !Number.isInteger(v) ? +v.toFixed(4) : v))); // 4 decimals: half the size
}
// Precomputed (src/classData.js): replaying 60 students on the phone froze the app. Replays only as a fallback.
export function studentState(id, roll) {
  const k = id + ':' + roll; if (others[k]) return others[k];
  return (others[k] = CLASS[id]?.[roll] ?? slimState(replayStudent(id, roll)));
}
const STORY_ATT = { 23: 84, 38: 68, 11: 74, 4: 71, 19: 71 };
export const attendanceOf = roll => STORY_ATT[roll] ?? 76 + (hash(roll + 5) % 22);

// Streak: the days this week (Mon–Sun) with any answer in any course, straight from the engine's answer log.
export function weekActivity(states) {
  const mon = TODAY - (TODAY % 7);
  return Array.from({ length: 7 }, (_, i) => Object.values(states).some(s => s.answers.some(a => a.day === mon + i)));
}
