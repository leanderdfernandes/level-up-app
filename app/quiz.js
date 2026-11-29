// Every quiz runs on the real engine: class quiz (nextForTopic), readiness check (prereqItems), practice (catchUpItems),
// revision (recheckItems → closeRecheck). The kit renders; scoring stays here, as in engine/src/Run.jsx.
import React, { useMemo, useRef, useState } from 'react';
import { Animated, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { bank, Check, CLASS_N, COURSES, current, E, levelOf, nextClassItem, practiceItems, revisionItems, revisionState, setCourse, topicName, useStore, warmupItems } from '../src/store';
import { alignKey } from '../src/engine/swap';
import QuestionView from '../src/QuestionView';
import { useTheme } from '../src/theme';
import { H } from '../src/haptics';
import { Bar, Btn, EASE, Icon, Nav, Pill, Row, Txt } from '../src/ui';

const strip = ({ key, solution, ...rest }) => rest; // the renderer never sees the answer
const RIGHT = ['Right', 'Nice', 'Spot on'];
// For "Before you go": what she answered vs the answer, in plain words (choice and number formats; others say "see why").
const plain = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\[\[\w+\]\]/g, '___').replace(/\s+/g, ' ').trim();
function explain(item, key, resp) {
  const opt = id => plain(item.ask?.options?.find(o => o.id === id)?.html);
  const cut = (t, n) => (t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t); // no words cut mid-way without a mark
  const stem = cut(plain(item.stem), 70);
  if (item.ask?.type === 'choice' && !item.ask.multi && !item.ask.reason) return { stem, mine: resp ? opt(resp) : 'No answer', right: opt(key.answer) };
  if (item.ask?.type === 'number') return { stem, mine: resp?.v != null && resp.v !== '' ? `${resp.v} ${resp.unit || ''}`.trim() : 'No answer', right: `${key.answer} ${key.unit || ''}`.trim() };
  return { stem, mine: null, right: cut(plain(item.solution?.html), 90) };
}

export default function Quiz() {
  const { get, update } = useStore(), c = useTheme(), ins = useSafeAreaInsets();
  const { c: id0 = 'mec', mode = 'class', topic } = useLocalSearchParams();
  // A fixed list for readiness check / practice / revision; the class quiz asks the engine one question at a time.
  const list = useMemo(() => {
    const st = get();
    if (mode === 'warmup') return warmupItems(id0, st.courses[id0].s, topic ? +topic : undefined).map(x => ({ ...x, id: id0 }));
    if (mode === 'practice') return practiceItems(id0, st.courses[id0].s, +topic).map(x => ({ ...x, id: id0, topic: +topic }));
    if (mode === 'revision') {
      const due = revisionState(Object.fromEntries(Object.entries(st.courses).map(([k, v]) => [k, v.s]))).due;
      return due.flatMap(d => revisionItems(d.id, st.courses[d.id].s, d.n).map(x => ({ ...x, id: d.id })));
    }
    return null;
  }, []);
  const total = list ? list.length : CLASS_N;
  const before = useMemo(() => Object.fromEntries(Object.entries(get().courses).map(([k, v]) => [k, v.s])), []); // levels before this quiz
  const [answers, setAnswers] = useState([]);
  const pick = ans => list ? list[ans.length] : { ...nextClassItem(id0, get().courses[id0].s, ans), id: id0 };
  const [cur, setCur] = useState(() => (total ? pick([]) : null));
  const [ready, setReady] = useState(false), [done, setDone] = useState(null);
  const qv = useRef(null), banner = useRef(new Animated.Value(0)).current;
  if (!cur) return <View style={{ flex: 1, backgroundColor: c.canvas }}><Nav title="Nothing to do" /><Txt dim style={{ padding: 24 }}>You're all caught up here.</Txt></View>;
  const item = cur.item, id = cur.id, { ix, mistakes } = bank(id);
  const qi = answers.length - (done ? 1 : 0);

  const submit = async () => {
    const resp = await qv.current.response();
    const key = alignKey(item, resp);   // parallel blanks accept either order
    const res = Check.check({ ...item, key }, resp);
    qv.current.reveal(res, key, item.solution);
    res.ok ? H.right() : res.score > 0 ? H.nearly() : H.wrong();
    setCourse(update, id, co => ({ ...co, s: E.record(ix, co.s, item, res, { mode: mode === 'revision' ? 'recheck' : mode === 'class' ? 'quiz' : mode, why: cur.why }).state }));
    setDone(res);
    setAnswers(a => [...a, { id, item: item.id, kc: item.kc, ok: res.ok, routed: cur.routed, topic: cur.topic ?? ix.kcs[item.kc].topic, ...(res.ok ? {} : explain(item, key, resp)) }]);
    banner.setValue(0); Animated.timing(banner, { toValue: 1, duration: 320, easing: EASE, useNativeDriver: true }).start();
  };

  const finish = () => {
    const st = get();
    if (mode === 'class') {
      const co = st.courses[id0], s = co.s, score = answers.filter(a => a.ok).length;
      const byTopic = COURSES[id0].quizTopics.map(n => { const a = answers.filter(x => x.topic === n); return { n, right: a.filter(x => x.ok).length, of: a.length }; });
      const ups = ix.topics.filter(t => E.topicState(s, t.n).shown > (co.start[t.n] ?? 0)).length;
      setCourse(update, id0, x => ({ ...x, stu: { ...x.stu, phase: 'done', quiz: { score, total, byTopic, ups, missed: answers.map((a, i) => ({ ...a, q: i + 1 })).filter(a => !a.ok).map(({ q, stem, mine, right }) => ({ q, stem, mine, right })) } } }));
      return router.replace({ pathname: '/levelup', params: { c: id0 } });
    }
    if (mode === 'revision') {
      // Close each revised topic in the engine, then play the same level-up moment: Proficient → Mastered (or holding).
      const rows = [];
      const groups = [...new Set(answers.map(a => a.id + ':' + a.topic))];
      for (const g of groups) {
        const [gid, n] = g.split(':'), results = answers.filter(a => a.id + ':' + a.topic === g);
        const from = levelOf(get().courses[gid].s, +n);
        setCourse(update, gid, co => ({ ...co, s: E.closeRecheck(co.s, +n, results).state }));
        rows.push(`${gid}:${n}:${from}:${levelOf(get().courses[gid].s, +n)}`);
      }
      return router.replace({ pathname: '/levelup', params: { c: groups[0].split(':')[0], mode: 'revision', rows: rows.join(',') } });
    }
    if (mode === 'warmup' && (!topic || +topic === current(id0).topic)) setCourse(update, id0, x => ({ ...x, stu: { ...x.stu, warm: true, phase: 'before' } }));
    if (mode === 'warmup') return router.replace({ pathname: '/warmdone', params: { c: id0, topic: topic ?? '', right: answers.filter(a => a.ok).length, of: answers.length, checked: [...new Set(answers.map(a => a.topic))].join(',') } });
    // practice: the same level-up moment for the topics it touched, then back to the schedule
    const touched = [...new Set(answers.map(a => a.id + ':' + a.topic))].map(g => { const [gid, n] = g.split(':'); return `${gid}:${n}:${levelOf(before[gid], +n)}:${levelOf(get().courses[gid].s, +n)}`; });
    router.replace({ pathname: '/levelup', params: { c: id0, mode: 'practice', rows: touched.join(',') } });
  };
  const next = () => {
    if (answers.length < total) { H.select(); setDone(null); setReady(false); setCur(pick(answers)); return; }
    finish();
  };

  const tag = mode === 'revision' ? 'Revision' : mode === 'warmup' ? 'Readiness check' : mode === 'practice' ? 'Practice' : null;
  const earlier = mode === 'class' && !COURSES[id0].quizTopics.includes(ix.kcs[item.kc].topic);
  const word = done ? (done.ok ? RIGHT[answers.length % 3] : done.score > 0 ? 'Nearly' : 'Not quite') : null;
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav icon="close" small={mode === 'class' ? `${COURSES[id0].session.label} quiz` : tag} title={`Question ${qi + 1} of ${total}`} />
      <View style={{ paddingHorizontal: 16, gap: 8, paddingBottom: 4 }}>
        <Bar value={(qi + (done ? 1 : 0)) / total} h={6} />
        <Row gap={6}>
          {tag === 'Revision' ? <Pill tone="honey" icon="star" text={`Revision · ${topicName(id, cur.topic)}`} /> : null}
          {tag !== 'Revision' ? <Txt size={13} dim>{earlier ? 'From an earlier topic · ' : ''}{topicName(id, ix.kcs[item.kc].topic)}</Txt> : null}
        </Row>
      </View>
      <View style={{ flex: 1 }}>
        <QuestionView ref={qv} item={strip(item)} mistakes={mistakes} dark={c.dark} onReady={setReady} />
      </View>
      <Animated.View style={{ padding: 16, paddingBottom: 16 + ins.bottom, gap: 10, backgroundColor: done ? (done.ok ? c.greenZone : c.cautionBg) : c.canvas, borderTopWidth: done ? 0 : 1, borderColor: c.hair,
        transform: [{ translateY: done ? banner.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) : 0 }] }}>
        {done ? <Row gap={8}><Icon name={done.ok ? 'check-circle' : 'info'} size={24} color={done.ok ? c.greenText : c.caution} /><Txt w="s" size={19} color={done.ok ? c.greenText : c.caution}>{word}</Txt></Row> : null}
        {done ? <Btn title={answers.length < total ? 'Continue' : mode === 'class' ? 'Finish quiz' : 'Done'} onPress={next} />
          : <Btn title="Check answer" disabled={!ready} onPress={submit} />}
      </Animated.View>
    </View>
  );
}
