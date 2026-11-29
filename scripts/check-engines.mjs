// Engine self-check for both demo courses, running the app's own model code. `npm run check-engines`. Exits 1 on any failure.
import { replayStudent, slimState, studentState, bank, CLASS_N, COURSES, Check, current, dayLabel, E, levelOf, nextClassItem, practiceItems, revisionItems, revisionState, seed, topicName, TODAY, warmupItems } from '../src/model.js';

let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.log('  FAIL', msg); } };
const L = ['-', 'Emerging', 'Developing', 'Proficient', 'Mastered★'];
ok(dayLabel(TODAY) === 'Fri 11 Sep', 'today is Fri 11 Sep, got ' + dayLabel(TODAY));

for (const id of Object.keys(COURSES)) {
  const c = COURSES[id], { ix, items, plan } = bank(id), cur = current(id);
  console.log(`\n${c.code} (${c.bank}): ${items.length} items, ${ix.topics.length} topics, ${Object.keys(ix.kcs).length} skills, ${plan.length} sessions`);
  // 1. every item is answerable: the key scores 1
  const bad = items.filter(it => { try { return Check.check(it, Check.correctResponse(it)).score !== 1; } catch { return true; } });
  ok(!bad.length, `${bad.length} items don't score 1 on their own key: ${bad.slice(0, 5).map(i => i.id)}`);
  ok(!Object.keys(ix.kcs).filter(k => !ix.byKc[k]?.length).length, 'every skill has items');
  // 2. the plan: one session per topic, every topic once
  ok(plan.length === ix.topics.length && new Set(plan.map(p => p.topic)).size === ix.topics.length, 'one session per topic');
  console.log(`  current session ${cur.n}: ${cur.label} · ${topicName(id, cur.topic)}${cur.isToday ? ' (today)' : ''}`);
  // 3. the replayed term: one done quiz per earlier session, levels by unit
  const s = seed(id), held = plan.filter(p => p.day < cur.day);
  ok(held.every(p => s.sessions[p.n]?.done && s.sessions[p.n].total === CLASS_N), 'every earlier session has its one quiz');
  ok(!plan.filter(p => p.day >= cur.day).some(p => s.sessions[p.n]), 'no quiz recorded for the current or later sessions');
  for (const u of ix.units) console.log(`  Unit ${u.n}: ` + ix.topics.filter(t => t.unit === u.n).map(t => L[levelOf(s, t.n)]).join(' '));
  console.log(`  quizzes: ${held.map(p => s.sessions[p.n].score).join(' ')} (of ${CLASS_N})`);
  // 4. today's quiz: 8 distinct items on the session's topic (or routed back to an earlier one)
  let q = s; const asked = [];
  for (let i = 0; i < CLASS_N; i++) {
    const p = nextClassItem(id, q, asked);
    ok(p.item, `class item ${i} undefined`); if (!p.item) break;
    ok(ix.kcs[p.item.kc].topic === cur.topic || p.routed, `item ${i} off-topic without a routing reason`);
    const res = Check.check(p.item, Check.correctResponse(p.item));
    q = E.record(ix, q, p.item, res, { why: p.why }).state;
    asked.push({ item: p.item.id, kc: p.item.kc, ok: true, routed: p.routed });
  }
  ok(new Set(asked.map(a => a.item)).size === CLASS_N, 'class quiz repeated an item');
  ok(levelOf(q, cur.topic) >= 3, 'an all-right quiz reaches Proficient');
  // 5. revisions due today → all right → Mastered
  const rev = revisionState({ [id]: s });
  console.log(`  revision due: ${rev.due.map(d => topicName(id, d.n)).join(', ') || 'none'} | mastered: ${rev.mastered.length} | coming up: ${rev.soon.length}`);
  for (const d of rev.due) {
    let r = s; const res = revisionItems(id, r, d.n).map(x => { const z = Check.check(x.item, Check.correctResponse(x.item)); r = E.record(ix, r, x.item, z, {}).state; return { ok: z.ok }; });
    ok(E.topicState(E.closeRecheck(r, d.n, res).state, d.n).shown === 4, `revision on ${d.n} gives Mastered`);
  }
  // 6. warm-up and practice
  console.log('  warm-up for this session:', warmupItems(id, s).length, 'questions');
  ok(warmupItems(id, s).length >= 1, "the current session's readiness check has a question");
  for (const r of [1, 38, c.students]) ok(JSON.stringify(studentState(id, r)) === JSON.stringify(slimState(replayStudent(id, r))), `src/classData.js is stale for roll ${r}: run npm run class-data`);
  for (const t of ix.topics) { const p = practiceItems(id, s, t.n); ok(p.length === 3 && p.every(x => x.item), `practice on topic ${t.n}`); }
}
const rv = revisionState(Object.fromEntries(Object.keys(COURSES).map(id => [id, seed(id)])));
ok(rv.due.length > 0, 'at least one revision due today across courses');
console.log(fail ? `\n${fail} FAILED` : '\nALL ENGINE CHECKS PASS');
process.exit(fail ? 1 : 0);
